import { useRef, useState, type RefObject } from "react";
import { ArrowDownToLine, ArrowLeft, BookOpen, Pause, Play } from "lucide-react";
import { apiOrigin, recordPlayback } from "./api";
import { Lyrics } from "./Lyrics";
import type { Session } from "./types";

function formatTime(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

export function Player({ session, greeting }: { session: Session; greeting: RefObject<HTMLHeadingElement> }) {
  const audio = useRef<HTMLAudioElement>(null);
  const playbackRecorded = useRef(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");

  async function togglePlayback() {
    const element = audio.current;
    if (!element) return;

    if (!element.paused) {
      element.pause();
      return;
    }

    try {
      setError("");
      await element.play();
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError("Die Wiedergabe konnte nicht gestartet werden. Versuch es bitte noch einmal.");
    }
  }

  function onPlaying() {
    if (playbackRecorded.current) return;
    playbackRecorded.current = true;
    void recordPlayback(session.token).catch(() => {
      playbackRecorded.current = false;
    });
  }

  return (
    <>
      <audio
        ref={audio}
        src={`${apiOrigin}${session.audio}`}
        preload="metadata"
        onDurationChange={({ currentTarget }) => {
          setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0);
        }}
        onTimeUpdate={({ currentTarget }) => setElapsed(currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPlaying={onPlaying}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setError("Die Audiodatei konnte nicht geladen werden.");
        }}
      />
      <div className="panel-heading">
        {showLyrics
          ? <h2 key="lyrics">Songtext</h2>
          : <h2 key="intro" ref={greeting} tabIndex={-1}>{session.greeting}</h2>}
        <button
          className="text-button lyrics-toggle"
          type="button"
          aria-controls="song-lyrics"
          aria-expanded={showLyrics}
          onClick={() => setShowLyrics((visible) => !visible)}
        >
          {showLyrics ? <ArrowLeft size={16} aria-hidden="true" /> : <BookOpen size={16} aria-hidden="true" />}
          {showLyrics ? "Einleitung" : "Songtext"}
        </button>
      </div>
      <div className="panel-notes">
        <p className="panel-copy" aria-hidden={showLyrics}>{session.introduction}</p>
        <div className="lyrics-pane" id="song-lyrics" aria-hidden={!showLyrics}>
          {session.lyrics
            ? <Lyrics text={session.lyrics} elapsed={elapsed} visible={showLyrics} />
            : <p className="panel-copy">Der Songtext ist noch nicht verfügbar.</p>}
        </div>
      </div>
      <div className="player">
        <button
          className="play-button"
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? "Wiedergabe pausieren" : "Wiedergabe starten"}
        >
          {isPlaying ? <Pause aria-hidden="true" size={21} /> : <Play aria-hidden="true" size={21} />}
        </button>
        <div className="player-track">
          <input
            className="seek"
            type="range"
            aria-label="Wiedergabeposition"
            aria-valuetext={`${formatTime(elapsed)} von ${formatTime(duration)}`}
            min={0}
            max={duration || 1}
            step={0.01}
            value={Math.min(elapsed, duration)}
            disabled={!duration}
            onChange={({ currentTarget }) => {
              if (!audio.current) return;
              audio.current.currentTime = currentTarget.valueAsNumber;
              setElapsed(currentTarget.valueAsNumber);
            }}
          />
          <div className="player-times" aria-hidden="true">
            <span>{formatTime(elapsed)}</span>
            <span>{duration ? formatTime(duration) : "–:––"}</span>
          </div>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <a className="download-link" href={`${apiOrigin}${session.download}`}>
        <ArrowDownToLine aria-hidden="true" size={18} />
        Datei herunterladen
      </a>
      {session.isPlaceholder && <p className="muted-note">Zurzeit ist eine Testdatei hinterlegt.</p>}
    </>
  );
}
