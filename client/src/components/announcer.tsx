import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

/**
 * Live-region plumbing. Everything the app wants a screen reader to hear goes
 * through here, so there is exactly one assertive region and one polite region
 * in the document — duplicated announcements are the usual failure mode.
 */

type Region = { text: string; token: number };

type AnnouncerValue = {
  /** Push a message to a live region and to the visual status console. */
  announce: (text: string, options?: { assertive?: boolean }) => void;
  /** The last message, shown in the bottom status console. */
  status: string;
  /** The current content line (step text, lab result), shown in the curtain. */
  line: string;
  setLine: (text: string) => void;
  assertive: Region;
  polite: Region;
};

const AnnouncerContext = createContext<AnnouncerValue | null>(null);

export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState("");
  const [line, setLineState] = useState("");
  const [assertive, setAssertive] = useState<Region>({ text: "", token: 0 });
  const [polite, setPolite] = useState<Region>({ text: "", token: 0 });
  const counter = useRef(0);

  const announce = useCallback((text: string, options: { assertive?: boolean } = {}) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    counter.current += 1;
    // Alternate an invisible character so identical consecutive messages still
    // count as a DOM change and get announced again.
    const payload = counter.current % 2 === 0 ? `${trimmed}\u200B` : trimmed;
    const region = { text: payload, token: counter.current };
    setStatus(trimmed);
    if (options.assertive === false) setPolite(region);
    else setAssertive(region);
  }, []);

  const setLine = useCallback((text: string) => {
    setLineState(text.trim());
  }, []);

  const value = useMemo(
    () => ({ announce, status, line, setLine, assertive, polite }),
    [announce, status, line, setLine, assertive, polite],
  );

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="assertive" aria-atomic="true" role="status">
        {assertive.text}
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {polite.text}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnouncer(): AnnouncerValue {
  const context = useContext(AnnouncerContext);
  if (!context) throw new Error("useAnnouncer must be used inside AnnouncerProvider");
  return context;
}
