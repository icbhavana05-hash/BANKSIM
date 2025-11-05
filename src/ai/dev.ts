// Load localStorage polyfill for Node.js before anything else
import '@/lib/localstorage-polyfill';

import { config } from 'dotenv';
config();

import '@/ai/flows/safe-sequence-determination.ts';