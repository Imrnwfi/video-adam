import {meryState, MERY_S} from '../../src/Mery';
import {flakeTip} from '../../src/s3/Lips3D';
import {writeFileSync} from 'fs';
const N = Math.round(MERY_S * 30);
const out = [];
for (let f = 0; f < N; f++) { const s = meryState(f / 30) as any; out.push({...s, tip: s.lift !== undefined && s.lift >= 0 ? flakeTip(s.lift) : null}); }
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(N);
