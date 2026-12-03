// Render storyboard stills into mockup/<id>/
// Usage: node scripts/stills.mjs <CompositionId> <sec,sec,...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';

const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(shell) ? shell : null;
const id = process.argv[2] ?? 'GraceGlow';
const beats = (process.argv[3] ?? '1.6,7.9,14.2,20.8,25.3,29.8,33.6,40.4,46.5,52.6,58.4,61.5').split(',').map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable});
const dir = id === 'GraceGlow' ? 'mockup' : `mockup/${id}`;
fs.mkdirSync(dir, {recursive: true});
for (const [i, s] of beats.entries()) {
  const out = `${dir}/beat${String(i + 1).padStart(2, '0')}.jpg`;
  await renderStill({composition, serveUrl, frame: Math.round(s * 30), output: out, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, scale: 0.5});
  console.log(out, s);
}
