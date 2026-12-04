// Narrator built from the user's own character art (cut-out PNG poses), for style 2.
// Static images, so "talking" = gentle squash/bob/tilt while a word is being spoken; pose switch = hop.
import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type PoseImg = {
  file: string; // path under public/
  w: number; // rendered width (px)
  aspect: number; // height / width of the PNG
  bottom: number; // how far (px) the image may hang below the frame edge
};

export const ImgNarrator: React.FC<{
  poses: Record<string, PoseImg>;
  schedule: [number, string][]; // [start sec, pose name]
  talking: boolean;
  cx?: number;
}> = ({poses, schedule, talking, cx = 540}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [start, name] = [...schedule].reverse().find(([s]) => t >= s) ?? schedule[0];
  const p = poses[name];
  const h = p.w * p.aspect;
  const since = frame - Math.round(start * fps);
  const pop = spring({frame: since, fps, config: {damping: 10, mass: 0.5}});
  const talk = talking ? Math.sin(frame * 0.55) : 0;
  const breathe = Math.sin(frame * 0.09);
  const sy = 1 + 0.018 * talk + 0.008 * breathe;
  const rot = talking ? Math.sin(frame * 0.22) * 1.6 : breathe * 0.6;
  return (
    <Img
      src={staticFile(p.file)}
      style={{
        position: 'absolute',
        width: p.w,
        left: cx - p.w / 2,
        top: 1920 - h + p.bottom,
        transformOrigin: '50% 100%',
        transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])}) scaleY(${sy}) rotate(${rot}deg)`,
        filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.35))',
      }}
    />
  );
};
