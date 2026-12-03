import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import '@fontsource/kalam/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/inter/500.css';
import {DURATION_S, Main} from './Main';

// make sure web fonts are loaded before any frame is captured
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all([
    document.fonts.load('700 40px Kalam'),
    document.fonts.load('800 40px Poppins'),
    document.fonts.load('500 40px Inter'),
  ]).then(() => continueRender(h));
}

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Main"
    component={Main}
    durationInFrames={Math.round(DURATION_S * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
);
