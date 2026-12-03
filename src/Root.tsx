import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import '@fontsource/kalam/700.css';
import '@fontsource/poppins/800.css';
import '@fontsource/inter/500.css';
import {GRACEGLOW_S, GraceGlow} from './GraceGlow';
import {KUCING_S, Kucing} from './Kucing';

// make sure web fonts are loaded before any frame is captured
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all([
    document.fonts.load('700 40px Kalam'),
    document.fonts.load('800 40px Poppins'),
    document.fonts.load('500 40px Inter'),
  ]).then(() => continueRender(h));
}

const common = {fps: 30, width: 1080, height: 1920};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GraceGlow" component={GraceGlow} durationInFrames={Math.round(GRACEGLOW_S * 30)} {...common} defaultProps={{}} />
    <Composition
      id="Kucing"
      component={Kucing}
      durationInFrames={Math.round(KUCING_S * 30)}
      {...common}
      defaultProps={{watermark: '@adamfitri3_'}}
    />
  </>
);
