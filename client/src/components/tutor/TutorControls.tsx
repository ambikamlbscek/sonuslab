type TutorControlsProps = {
  rate: number;
  onRate: (rate: number) => void;
  pauseMs: number;
  onPauseChange: (pauseMs: number) => void;
  handsFree: boolean;
  onHandsFreeChange: (enabled: boolean) => void;
  handsFreeSupported: boolean;
};

export default function TutorControls({
  rate,
  onRate,
  pauseMs,
  onPauseChange,
  handsFree,
  onHandsFreeChange,
  handsFreeSupported,
}: TutorControlsProps) {
  const percent = ((rate - 0.75) / 1) * 100;

  return (
    <section className="panel mt-6 p-6 sm:p-8" aria-labelledby="pace-heading">
      <h2 id="pace-heading" className="font-display text-xl font-semibold">
        Pace
      </h2>

      <div className="mt-6 grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="rate" className="font-display text-sm uppercase tracking-[0.14em] text-amber">
              Speech rate
            </label>
            <output htmlFor="rate" className="font-display text-2xl text-paper">
              {rate.toFixed(2)}×
            </output>
          </div>
          <input
            id="rate"
            type="range"
            min={0.75}
            max={1.75}
            step={0.25}
            value={rate}
            onChange={(event) => onRate(Number(event.target.value))}
            aria-valuetext={`${rate.toFixed(2)} times normal speed`}
            className="mt-4 w-full"
            style={{ background: `linear-gradient(to right, #ffc46b ${percent}%, rgba(255,196,107,0.18) ${percent}%)` }}
          />
          <div className="mt-1 flex justify-between text-[0.95rem] text-muted" aria-hidden="true">
            <span>0.75×</span>
            <span>1.25×</span>
            <span>1.75×</span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-[1.05rem]">
            <input
              type="checkbox"
              checked={pauseMs > 0}
              onChange={(event) => onPauseChange(event.target.checked ? 2000 : 0)}
              className="size-5 accent-[#ffc46b]"
            />
            Two-second pause between sentences
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-[1.05rem]">
            <input
              type="checkbox"
              checked={handsFree}
              onChange={(event) => onHandsFreeChange(event.target.checked)}
              disabled={!handsFreeSupported}
              className="size-5 accent-[#ffc46b]"
            />
            Hands-free voice commands
          </label>
        </div>
      </div>

      <p className="mt-6 text-[1rem] text-muted">
        <span className="key">↑</span> <span className="key">↓</span> change the rate from the
        keyboard. Say “faster” or “slower” when hands-free is on.
      </p>
      {handsFree ? (
        <p className="mt-2 text-[1rem] text-muted">
          Headphones help here: they keep the microphone from hearing the narrator.
        </p>
      ) : null}
    </section>
  );
}
