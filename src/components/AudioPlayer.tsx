"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Pause, Play, Volume2 } from "lucide-react";

interface AudioPlayerProps {
  audioBase64?: string | null;
  fallbackText?: string;
  languageCode?: string;
  label?: string;
  speakerLabel?: string;
  downloadName?: string;
}

const BAR_HEIGHTS = [35, 65, 90, 50, 80, 42, 95, 60, 45, 78, 52, 88, 38, 70, 55, 40];

export function AudioPlayer({
  audioBase64,
  fallbackText,
  languageCode = "hi-IN",
  label = "Voice Postcard",
  speakerLabel,
  downloadName = "gharcall-voice-postcard.wav",
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [usedBrowserPreview, setUsedBrowserPreview] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const audioSrc = audioBase64 ? `data:audio/wav;base64,${audioBase64}` : null;

  const handleToggle = () => {
    if (audioSrc && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        setUsedBrowserPreview(false);
        void audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
      return;
    }

    if (fallbackText && typeof window !== "undefined" && "speechSynthesis" in window) {
      if (playing) {
        window.speechSynthesis.cancel();
        setPlaying(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(fallbackText);
      utter.lang = languageCode;
      utter.rate = 0.96;
      utter.onend = () => setPlaying(false);
      utter.onerror = () => setPlaying(false);
      setUsedBrowserPreview(true);
      setPlaying(true);
      window.speechSynthesis.speak(utter);
    }
  };

  const handleDownload = () => {
    if (!audioSrc) return;
    const link = document.createElement("a");
    link.href = audioSrc;
    link.download = downloadName;
    link.click();
  };

  return (
    <div className="sand-card rounded-2xl p-4 flex flex-col gap-3">
      {audioSrc ? (
        <audio
          ref={audioRef}
          src={audioSrc}
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          preload="auto"
        />
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleToggle}
            className="btn-primary h-11 w-11 shrink-0 rounded-full flex items-center justify-center cursor-pointer"
            aria-label={playing ? "Pause audio" : "Play audio"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1f1916] truncate">{label}</p>
            <p className="text-xs text-[#6f6157] flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5" />
              {audioSrc
                ? speakerLabel ?? "Bulbul Expressive WAV"
                : "Browser preview (add free Sarvam key for Bulbul v4 Flash)"}
            </p>
          </div>
        </div>

        {audioSrc ? (
          <button
            type="button"
            onClick={handleDownload}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            WAV
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-1 h-7 px-1">
        {BAR_HEIGHTS.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-full transition-colors ${
              playing ? "bg-[#c8552e] wave-bar-active" : "bg-[#d4c3af]"
            }`}
            style={{
              height: `${Math.max(22, h * 0.72)}%`,
              animationDelay: `${(i % 5) * 90}ms`,
            }}
          />
        ))}
      </div>

      {usedBrowserPreview && !audioSrc ? (
        <p className="text-[11px] text-[#8a5713]">
          Playing via device speech synthesis preview. Connect your free Sarvam API key for studio-quality Indian persona voices from Bulbul v4 Flash.
        </p>
      ) : null}
    </div>
  );
}
