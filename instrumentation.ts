// Import localStorage polyfill for Node.js environment before anything else
import './src/lib/localstorage-polyfill';

export async function register() {
  // This runs once when the server starts
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    console.log('✅ Server-side polyfills loaded');
  }
}
