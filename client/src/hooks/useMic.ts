import { useEffect, useRef, useState } from "react";
import { Mic, type MicHandlers } from "@/lib/recognition";

/**
 * React wrapper around the recognition controller. Handlers are kept in a ref
 * so changing callbacks never restarts an in-flight listening session.
 */
export function useMic(handlers: MicHandlers) {
  const micRef = useRef<Mic | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const [listening, setListening] = useState(false);

  if (!micRef.current) micRef.current = new Mic();
  const mic = micRef.current;

  useEffect(() => {
    mic.setHandlers({
      onStart: () => {
        setListening(true);
        handlersRef.current.onStart?.();
      },
      onStop: () => {
        setListening(false);
        handlersRef.current.onStop?.();
      },
      onInterim: (text) => handlersRef.current.onInterim?.(text),
      onFinal: (text) => handlersRef.current.onFinal?.(text),
      onError: (message) => {
        setListening(false);
        handlersRef.current.onError?.(message);
      },
    });
  }, [mic]);

  useEffect(
    () => () => {
      mic.abort();
    },
    [mic],
  );

  return { mic, listening, supported: mic.supported };
}
