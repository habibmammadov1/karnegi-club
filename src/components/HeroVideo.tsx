"use client";

import { useEffect, useRef, useState } from "react";
import { ui } from "@/content";
import { useLang } from "@/components/LangProvider";

// Ana səhifədəki video. Brauzerlər səsli avtomatik oxutmanı blokladığı üçün
// video səssiz başlayır, səsi istifadəçi düymə ilə açır.
export default function HeroVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const t = ui[useLang()].video;
  const video = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);
  const userPaused = useRef(false);

  // Video ekrana girəndə oxunur, ekrandan çıxanda dayanır.
  // preload="none": 14 MB-lıq fayl yalnız video ekrana çatanda yüklənir.
  useEffect(() => {
    const v = video.current;
    if (!v || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) {
      // Səs açılanda videonu əvvəldən göstər
      v.currentTime = 0;
      userPaused.current = false;
      v.play().catch(() => {});
    }
    setMuted(v.muted);
  };

  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    userPaused.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="hvideo">
      <video
        ref={video}
        className="hvideo__media"
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onClick={togglePlay}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        {/* AV1 (2.9 MB) dəstəklənirsə onu, yoxsa H.264 (5.2 MB) yüklənir. Fayllar: tanitim-av1.mp4 və tanitim.mp4 */}
        <source src={src.replace(/\.mp4$/, "-av1.mp4")} type='video/mp4; codecs="av01.0.05M.08"' />
        <source src={src} type="video/mp4" />
      </video>
      <div className="hvideo__controls">
        <button type="button" className="hvideo__btn" onClick={togglePlay} aria-label={paused ? t.play : t.pause}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            {paused ? <path fill="currentColor" d="M8 5v14l11-7z" /> : <path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z" />}
          </svg>
        </button>
        <button type="button" className="hvideo__btn hvideo__btn--sound" onClick={toggleSound} aria-pressed={!muted}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z" />
            {muted ? (
              <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M16 8.500a5 5 0 010 7M18.500 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
          {muted ? t.soundOn : t.soundOff}
        </button>
      </div>
    </div>
  );
}
