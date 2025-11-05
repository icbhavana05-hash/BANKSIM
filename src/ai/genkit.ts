// Polyfill localStorage for Node.js environment (required by Genkit/Firebase)
import '@/lib/localstorage-polyfill';

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
});
