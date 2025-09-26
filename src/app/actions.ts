'use server';

import {
  determineSafeSequence,
  type SafeSequenceInput,
  type SafeSequenceOutput,
} from '@/ai/flows/safe-sequence-determination';

export async function getSafeSequence(
  input: SafeSequenceInput
): Promise<SafeSequenceOutput> {
  try {
    const result = await determineSafeSequence(input);
    return result;
  } catch (error) {
    console.error('Error in getSafeSequence:', error);
    // Return a structured error to the client
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      isSafe: false,
      safeSequence: [],
      explanation: `An error occurred while processing the request: ${errorMessage}`,
    };
  }
}
