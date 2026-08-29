import React, { useEffect, useState } from 'react';
import type { FocusScene } from '@/styles/DeepStudyTokens';

interface SceneBackgroundProps {
  scene: FocusScene;
}

/**
 * Layer 0 of the room — the study scene (FOCUSROOM_JOIN_UI.md §33).
 *
 * The scene is decorative, never structural: no UI is baked into it, and it stays visually
 * secondary to everything above it. Video scenes are muted, looping and `playsInline` so
 * they cannot trip browser autoplay restrictions and cannot break room entry; the poster
 * image paints first so the room is never a black rectangle while media loads.
 *
 * Media is deliberately loaded after mount (spec §34 puts heavy scene media in the
 * deferred tier) so it can never delay the room becoming interactive.
 */
export const SceneBackground: React.FC<SceneBackgroundProps> = ({ scene }) => {
  const isMotion = scene.type === 'motion';
  const [loadMedia, setLoadMedia] = useState(!isMotion);

  useEffect(() => {
    if (!isMotion) return;
    // One frame after paint: the room shell renders before the video is requested.
    const id = window.requestAnimationFrame(() => setLoadMedia(true));
    return () => window.cancelAnimationFrame(id);
  }, [isMotion, scene.id]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-(--fr-bg)" aria-hidden="true">
      {/* Poster / still. Always painted, so a slow video never leaves the room empty. */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${isMotion ? scene.thumbnail : scene.src})` }}
      />

      {isMotion && loadMedia && (
        <video
          key={scene.id}
          src={scene.src}
          poster={scene.thumbnail}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
    </div>
  );
};
