'use server';

import {
  determineSafeSequence,
  type SafeSequenceInput,
} from '@/ai/flows/safe-sequence-determination';

// Add an explanation field to the output type for errors
export type SafeSequenceOutput = {
  isSafe: boolean;
  safeSequence: number[];
  explanation?: string;
};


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
