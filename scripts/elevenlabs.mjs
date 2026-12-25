// ElevenLabs client for Node scripts (server-side only — never import this into Remotion/browser code).
// Loads ELEVENLABS_API_KEY from the project's .env before the SDK is created.
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';

const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env');
if (!process.env.ELEVENLABS_API_KEY && existsSync(envPath)) process.loadEnvFile(envPath);

export const elevenlabs = new ElevenLabsClient({apiKey: process.env.ELEVENLABS_API_KEY});
