import { useEffect, useMemo, useRef } from "react";

const timestamp = /\[(\d+):([0-5]\d)(?:[.:](\d{1,3}))?\]/g;

function readCues(text: string) {
  return text.split(/\r?\n/).flatMap((line) => {
    const content = line.replace(timestamp, "").trim();
    return [...line.matchAll(timestamp)].map(([, minutes, seconds, fraction]) => ({
      start: Number(minutes) * 60 + Number(seconds) + Number(`0.${fraction ?? "0"}`),
      content,
    }));
  }).sort((first, second) => first.start - second.start);
}

export function Lyrics({ text, elapsed, visible }: { text: string; elapsed: number; visible: boolean }) {
  const cues = useMemo(() => readCues(text), [text]);
  const firstUpcoming = cues.findIndex((cue) => cue.start > elapsed);
  const current = (firstUpcoming === -1 ? cues.length : firstUpcoming) - 1;
  const scrollArea = useRef<HTMLDivElement>(null);
  const currentLine = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const area = scrollArea.current;
    if (!visible || !area || !cues.length) return;

    const line = currentLine.current;
    const top = line ? line.offsetTop + (line.offsetHeight - area.clientHeight) / 2 : 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    area.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  }, [current, cues, visible]);

  return (
    <div className="lyrics-scroll" ref={scrollArea} role="region" aria-label="Songtext" tabIndex={visible ? 0 : -1}>
      {cues.length ? cues.map(({ start, content }, index) => (
        <p
          key={`${start}-${index}`}
          ref={index === current ? currentLine : undefined}
          className="lyric-line"
          aria-current={index === current && Boolean(content) ? "true" : undefined}
          aria-hidden={content ? undefined : true}
        >
          {content}
        </p>
      )) : <p className="lyrics-text">{text}</p>}
    </div>
  );
}
