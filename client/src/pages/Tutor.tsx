import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { buildLesson, evaluateAnswer, type Evaluation, type Lesson } from "@/lib/content";
import { HELP_TEXT, parseCommand, type Command } from "@/lib/commands";
import { earcon } from "@/lib/feedback";
import {
  getProgress,
  markStepHeard,
  recordQuizResult,
  startLesson as startLessonProgress,
} from "@/lib/progress";
import { speech } from "@/lib/speech";
import { useSettings } from "@/lib/settings";
import { useMic } from "@/hooks/useMic";
import { useSpeechSpeaking } from "@/hooks/useSpeechSpeaking";
import { useAnnouncer } from "@/components/announcer";
import Composer from "@/components/tutor/Composer";
import StepReader from "@/components/tutor/StepReader";
import QuizPanel from "@/components/tutor/QuizPanel";
import TutorControls from "@/components/tutor/TutorControls";

type QuizPhase = "asking" | "listening" | "feedback" | "done";

export default function TutorPage() {
  const { settings, update, setRate } = useSettings();
  const { announce, setLine } = useAnnouncer();
  const [, navigate] = useLocation();
  const speaking = useSpeechSpeaking();

  const [input, setInput] = useState("");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [building, setBuilding] = useState(false);
  const [mode, setMode] = useState<"read" | "quiz">("read");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPhase, setQuizPhase] = useState<QuizPhase>("asking");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [answer, setAnswer] = useState("");
  const [interim, setInterim] = useState("");
  const [micError, setMicError] = useState("");
  const [strongCount, setStrongCount] = useState(0);

  const seq = useRef(0);
  const ptt = useRef(false);
  const answered = useRef(false);
  const listenTimer = useRef<number | null>(null);

  const { mic, listening, supported: micSupported } = useMic({
    onInterim: (text) => setInterim(text),
    onFinal: handleFinal,
    onError: handleMicError,
    onStop: handleMicStop,
  });

  /* ----------------------------- narration ----------------------------- */

  function stopListeningTimer() {
    if (listenTimer.current) {
      window.clearTimeout(listenTimer.current);
      listenTimer.current = null;
    }
  }

  function speakText(text: string, onDone?: () => void) {
    const token = ++seq.current;
    setLine(text);
    const finish = () => {
      if (seq.current === token) onDone?.();
    };
    if (settings.narration === "screenreader" || !speech.supported) {
      announce(text, { assertive: true });
      window.setTimeout(finish, 120);
      return;
    }
    void speech.speak(text, {
      rate: settings.rate,
      pauseMs: settings.pauseMs,
      voiceURI: settings.voiceURI,
      onDone: finish,
    });
  }

  function stopSpeech() {
    seq.current += 1;
    speech.cancel();
    earcon("listenEnd");
    announce("Stopped.");
  }

  function say(message: string, assertive = true) {
    announce(message, { assertive });
  }

  /* ------------------------------ steps ------------------------------- */

  function goToStep(index: number, target: Lesson | null = lesson) {
    if (!target) return;
    const clamped = Math.max(0, Math.min(index, target.steps.length - 1));
    seq.current += 1;
    speech.cancel();
    stopListeningTimer();
    setStepIndex(clamped);
    setMode("read");
    setQuizPhase("asking");
    markStepHeard(target.id, clamped);
    const step = target.steps[clamped];
    if (settings.narration === "app") {
      say(`${step.label}. ${step.title}.`);
    }
    speakText(step.text);
  }

  function nextStep() {
    if (!lesson) return;
    if (stepIndex < lesson.steps.length - 1) {
      earcon("step");
      goToStep(stepIndex + 1);
    } else {
      finishSteps();
    }
  }

  function prevStep() {
    if (!lesson || stepIndex === 0) {
      earcon("error");
      say("This is already the first step.", false);
      return;
    }
    earcon("navigate");
    goToStep(stepIndex - 1);
  }

  function repeatStep() {
    if (!lesson) return;
    earcon("navigate");
    speakText(lesson.steps[stepIndex].text);
  }

  function finishSteps() {
    if (!lesson) return;
    seq.current += 1;
    speech.cancel();
    earcon("complete");
    say("That was the last step. Starting the quick quiz.");
    speakText("That was the last step. Let's see what stuck.", () => startQuiz());
  }

  function buildFrom(raw: string) {
    const text = raw.trim();
    if (!text) {
      earcon("error");
      say("Give me a topic or some notes first.");
      return;
    }
    seq.current += 1;
    speech.cancel();
    mic.abort();
    setBuilding(true);
    earcon("process");
    window.setTimeout(() => {
      try {
        const built = buildLesson(text);
        const saved = startLessonProgress({
          id: built.id,
          topic: built.topic,
          source: built.source,
          totalSteps: built.steps.length,
          input: built.input,
        });
        setLesson(built);
        setStepIndex(saved.stepIndex);
        setMode("read");
        setQuizIndex(0);
        setEvaluation(null);
        setAnswer("");
        setStrongCount(0);
        setMicError("");
        setBuilding(false);
        earcon("confirm");
        const resume = saved.completedSteps > 0 && saved.stepIndex > 0;
        say(`${built.topic}. ${built.steps.length} steps.${resume ? ` Resuming at step ${saved.stepIndex + 1}.` : ""}`);
        window.setTimeout(() => goToStep(resume ? saved.stepIndex : 0, built), 450);
      } catch (error) {
        setBuilding(false);
        earcon("error");
        say(error instanceof Error ? error.message : "I could not build that lesson.");
      }
    }, 450);
  }

  function newTopic() {
    seq.current += 1;
    speech.cancel();
    mic.abort();
    setLesson(null);
    setMode("read");
    setInput("");
    setEvaluation(null);
    setAnswer("");
    setLine("");
    earcon("toggleOff");
    say("New topic. Type one, or hold Space and speak.");
  }

  /* ------------------------------- quiz -------------------------------- */

  function startQuiz() {
    if (!lesson || lesson.quiz.length === 0) return;
    setMode("quiz");
    setQuizIndex(0);
    setStrongCount(0);
    askQuestion(0);
  }

  function askQuestion(index: number) {
    if (!lesson) return;
    const question = lesson.quiz[index];
    if (!question) return;
    setQuizIndex(index);
    setQuizPhase("asking");
    setEvaluation(null);
    setAnswer("");
    setMicError("");
    setInterim("");
    say(`Question ${index + 1} of ${lesson.quiz.length}.`);
    speakText(question.prompt, () => beginListening());
  }

  function beginListening() {
    stopListeningTimer();
    setMicError("");
    if (!mic.supported) {
      setQuizPhase("asking");
      setMicError("Speech recognition is not available in this browser. Type your answer and press Enter.");
      say("Type your answer, then press Enter.");
      return;
    }
    answered.current = false;
    setQuizPhase("listening");
    earcon("listen");
    say("Listening for your answer.", false);
    mic.start({ continuous: false });
    listenTimer.current = window.setTimeout(() => {
      mic.stop();
    }, 10000);
  }

  function submitAnswer(raw: string) {
    if (!lesson) return;
    const question = lesson.quiz[quizIndex];
    if (!question) return;
    const text = raw.trim();
    if (!text) {
      earcon("error");
      say("Give me an answer first, or press L to speak one.");
      return;
    }
    stopListeningTimer();
    mic.stop();
    const result = evaluateAnswer(text, question.keywords, question.modelAnswer);
    setEvaluation(result);
    setQuizPhase("feedback");
    setAnswer(text);
    recordQuizResult(lesson.id, result.verdict);
    if (result.verdict === "strong") setStrongCount((count) => count + 1);
    earcon(result.verdict === "miss" ? "error" : "confirm");
    say(result.feedback);
    const nextLine = quizIndex + 1 < lesson.quiz.length ? "Press Enter for the next question." : "Press Enter to finish the quiz.";
    speakText(`${result.feedback} ${nextLine}`);
  }

  function nextQuestion() {
    if (!lesson) return;
    if (quizIndex + 1 < lesson.quiz.length) {
      earcon("step");
      askQuestion(quizIndex + 1);
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    if (!lesson) return;
    setQuizPhase("done");
    const total = lesson.quiz.length;
    earcon("complete");
    const message = `Quiz finished. ${strongCount} of ${total} answers landed the main idea. Progress is saved.`;
    say(message);
    speakText(`${message} Press Enter to go back to the steps.`);
  }

  function exitQuiz() {
    if (!lesson) return;
    setMode("read");
    say("Back to the steps.", false);
    speakText(lesson.steps[stepIndex].text);
  }

  /* ----------------------------- commands ----------------------------- */

  function changeRate(delta: number) {
    const next = Math.min(1.75, Math.max(0.75, Math.round((settings.rate + delta) * 4) / 4));
    setRate(next);
    earcon("step");
    say(`Speech rate ${next.toFixed(2)} times.`, false);
    if (mode === "read" && lesson) speakText(lesson.steps[stepIndex].text);
  }

  function runCommand(command: Command) {
    switch (command.type) {
      case "next":
        nextStep();
        break;
      case "prev":
        prevStep();
        break;
      case "repeat":
        mode === "quiz" && quizPhase !== "feedback" ? speakText(lesson?.quiz[quizIndex]?.prompt ?? "") : repeatStep();
        break;
      case "stop":
        stopSpeech();
        break;
      case "quiz":
        startQuiz();
        break;
      case "rate":
        changeRate(command.delta);
        break;
      case "curtain":
        update({ curtain: !settings.curtain });
        break;
      case "navigate":
        navigate(command.to);
        break;
      case "help":
        speakText(HELP_TEXT);
        break;
      default:
        break;
    }
  }

  function handleFinal(text: string) {
    setInterim("");
    answered.current = true;
    if (mode === "quiz" && quizPhase === "listening") {
      stopListeningTimer();
      submitAnswer(text);
      return;
    }
    const command = parseCommand(text);
    if (command && command.type !== "yes" && command.type !== "no") {
      runCommand(command);
      return;
    }
    if (!lesson) {
      setInput(text);
      earcon("confirm");
      say(`Heard: ${text}. Press Enter to build the lesson.`);
      return;
    }
    setInput(text);
    say(`Heard: ${text}. Say next, back, repeat, quiz or help.`);
  }

  function handleMicError(message: string) {
    setMicError(message);
    earcon("error");
    say(message);
    if (quizPhase === "listening") setQuizPhase("asking");
  }

  function handleMicStop() {
    setInterim("");
    if (mode === "quiz" && quizPhase === "listening" && !answered.current) {
      setQuizPhase("asking");
      setMicError("I did not catch an answer. Press L to try again, or type it below.");
    }
  }

  function toggleMic() {
    if (listening) {
      mic.stop();
      earcon("listenEnd");
      return;
    }
    earcon("listen");
    mic.start({ continuous: false });
  }

  /* ------------------------------ effects ----------------------------- */

  // Hands-free listening only while reading steps; the quiz has its own mic window.
  useEffect(() => {
    if (settings.handsFree && micSupported && mode === "read") {
      mic.start({ continuous: true });
    } else if (!settings.handsFree || mode === "quiz") {
      mic.stop();
    }
  }, [settings.handsFree, mode, micSupported, mic]);

  useEffect(() => {
    say("Voice tutor ready. Type a topic, or hold Space and speak one.", false);
    return () => {
      mic.abort();
      speech.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // /tutor?resume=<lesson id> rebuilds a saved lesson and jumps to its step.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resumeId = params.get("resume");
    if (!resumeId) return;
    const saved = getProgress(resumeId);
    if (!saved?.input) return;
    setInput(saved.input);
    buildFrom(saved.input);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onCurtainNext() {
      if (mode === "read") nextStep();
    }
    window.addEventListener("sonuslab:next", onCurtainNext);
    return () => window.removeEventListener("sonuslab:next", onCurtainNext);
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));
      const onControl = Boolean(target?.closest?.("button, a, [role='button'], summary"));

      if (event.key === " " && !typing && !onControl && !event.repeat) {
        event.preventDefault();
        if (settings.handsFree) {
          say("Hands-free listening is on. Just speak.", false);
          return;
        }
        if (!mic.supported) {
          say("Speech recognition is not available here. Type instead.");
          return;
        }
        ptt.current = true;
        earcon("listen");
        mic.start({ continuous: false });
        return;
      }

      if (event.key === "Enter" && !typing && !onControl) {
        event.preventDefault();
        if (mode === "read") {
          nextStep();
        } else if (quizPhase === "feedback") {
          nextQuestion();
        } else if (quizPhase === "done") {
          exitQuiz();
        } else if (quizPhase === "asking") {
          if (answer.trim()) submitAnswer(answer);
          else beginListening();
        }
        return;
      }

      if (typing) return;

      if (event.key === "ArrowRight" && mode === "read") {
        event.preventDefault();
        nextStep();
      } else if (event.key === "ArrowLeft" && mode === "read") {
        event.preventDefault();
        prevStep();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        changeRate(0.25);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        changeRate(-0.25);
      } else if ((event.key === "r" || event.key === "R") && mode === "read" && lesson) {
        repeatStep();
      } else if ((event.key === "q" || event.key === "Q") && lesson && mode === "read") {
        startQuiz();
      } else if ((event.key === "l" || event.key === "L") && mode === "quiz" && !listening) {
        beginListening();
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.key === " " && ptt.current) {
        ptt.current = false;
        mic.stop();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  /* ------------------------------ render ------------------------------ */

  if (!lesson) {
    return (
      <div>
        <header>
          <p className="eyebrow">Module 01 · Voice tutor</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">Calm steps, one at a time.</h1>
          <p className="mt-5 max-w-2xl text-[1.15rem] text-muted">
            Speak a topic or paste today's notes. SonusLab turns them into four or five short steps
            and reads exactly one of them. Press <span className="key">Enter</span> when you are ready
            for the next.
          </p>
        </header>

        <Composer
          value={input}
          onChange={setInput}
          onSubmit={() => buildFrom(input)}
          listening={listening}
          interim={interim}
          onToggleMic={toggleMic}
          micSupported={micSupported}
          onSuggestion={(suggestion) => {
            setInput(suggestion);
            buildFrom(suggestion);
          }}
          building={building}
        />

        <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="keys-heading">
          <h2 id="keys-heading" className="font-display text-xl font-semibold">
            Three keys are enough
          </h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="font-display text-amber">Space</dt>
              <dd className="text-[1rem] text-muted">Hold it and speak. Release to send.</dd>
            </div>
            <div>
              <dt className="font-display text-amber">Enter</dt>
              <dd className="text-[1rem] text-muted">Build the lesson, then move to the next step.</dd>
            </div>
            <div>
              <dt className="font-display text-amber">Escape</dt>
              <dd className="text-[1rem] text-muted">Stop the voice instantly, mid-sentence.</dd>
            </div>
          </dl>
        </section>
      </div>
    );
  }

  if (mode === "quiz" && lesson.quiz[quizIndex]) {
    return (
      <QuizPanel
        question={lesson.quiz[quizIndex]}
        index={quizIndex}
        total={lesson.quiz.length}
        phase={quizPhase}
        evaluation={evaluation}
        answer={answer}
        onAnswerChange={setAnswer}
        onSubmit={() => submitAnswer(answer)}
        onListen={beginListening}
        onRepeatQuestion={() => speakText(lesson.quiz[quizIndex].prompt)}
        listening={listening}
        interim={interim}
        micError={micError}
        strongCount={strongCount}
        onNext={nextQuestion}
        onExit={exitQuiz}
      />
    );
  }

  return (
    <div>
      <StepReader
        lesson={lesson}
        index={stepIndex}
        speaking={speaking}
        onPrev={prevStep}
        onNext={nextStep}
        onRepeat={repeatStep}
        onStop={stopSpeech}
        onQuiz={startQuiz}
        onNew={newTopic}
      />

      <TutorControls
        rate={settings.rate}
        onRate={(rate) => {
          setRate(rate);
          earcon("step");
          announce(`Speech rate ${rate.toFixed(2)} times.`, { assertive: false });
          if (speaking) speakText(lesson.steps[stepIndex].text);
        }}
        pauseMs={settings.pauseMs}
        onPauseChange={(pauseMs) => {
          update({ pauseMs });
          earcon(pauseMs > 0 ? "toggleOn" : "toggleOff");
          announce(pauseMs > 0 ? "Two second pauses on." : "Pauses off.", { assertive: false });
        }}
        handsFree={settings.handsFree}
        onHandsFreeChange={(enabled) => {
          update({ handsFree: enabled });
          earcon(enabled ? "toggleOn" : "toggleOff");
          announce(
            enabled
              ? "Hands-free on. Say next, back, repeat, quiz or help at any time."
              : "Hands-free off.",
            { assertive: true },
          );
        }}
        handsFreeSupported={micSupported}
      />

      <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="voice-heading">
        <h2 id="voice-heading" className="font-display text-xl font-semibold">
          What you can say
        </h2>
        <p className="mt-3 text-[1rem] text-muted">
          Turn on hands-free above and speak any of these without touching the keyboard.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 text-[0.95rem]">
          {["next", "back", "repeat", "stop", "quiz", "faster", "slower", "curtain", "home", "lab", "progress", "help"].map(
            (word) => (
              <li key={word} className="rounded-full border border-hairline px-3 py-1 text-muted">
                “{word}”
              </li>
            ),
          )}
        </ul>
        {micError ? (
          <p className="mt-5 rounded-xl border border-hairline-strong px-4 py-3 text-[1rem]" role="status">
            {micError}
          </p>
        ) : null}
      </section>
    </div>
  );
}
