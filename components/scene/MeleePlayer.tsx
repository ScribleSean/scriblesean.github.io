"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Scene.module.css";

// A trimmed, silent clip served from this site: it starts on the READY screen and loops.
export const MELEE_CLIP = "/scene/melee-loop.mp4";

// No controls and no pointer events: the CRT shows the match like a TV, and the button over it takes the clicks.
export default function MeleePlayer({ playing }: { playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (playing) element.play().catch(() => { /* The poster stays up if the browser refuses. */ });
    else element.pause();
  }, [playing]);

  return (
    <div className={styles.melee} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.videoPoster} src="/scene/melee-poster.jpg" alt="" />
      <video
        ref={video}
        className={styles.clip}
        src={MELEE_CLIP}
        muted
        loop
        playsInline
        autoPlay={playing}
        preload={playing ? "auto" : "metadata"}
        disablePictureInPicture
        disableRemotePlayback
        controls={false}
        tabIndex={-1}
        onPlaying={() => setShown(true)}
        style={{ opacity: shown ? 1 : 0 }}
      />
    </div>
  );
}
