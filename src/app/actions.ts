'use server';

import {
  determineSafeSequence,
  type SafeSequenceInput,
} from '@/ai/flows/safe-sequence-determination';
import { cookies } from 'next/headers';
import { getCollection, type BankState, type Customer } from '@/lib/mongodb';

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

// Auth/session helpers backed by httpOnly cookie
const LOGIN_COOKIE = 'banksim_login_id';

export async function login(loginId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    if (!loginId || !/^[a-zA-Z\s]+$/.test(loginId)) {
      return { ok: false, error: 'Invalid Login ID' };
    }
    // set httpOnly cookie
    const cookieStore = await cookies();
    (cookieStore as any).set(LOGIN_COOKIE, loginId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Failed to start session' };
  }
}

export async function logout(): Promise<{ ok: true }> {
  const cookieStore = await cookies();
  (cookieStore as any).delete(LOGIN_COOKIE);
  return { ok: true };
}

export async function getSessionUser(): Promise<{ loginId: string } | null> {
  const cookieStore = await cookies();
  const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
  return loginId ? { loginId } : null;
}

// Bank state persistence in MongoDB
export type SaveBankStateInput = {
  config: { numProcesses: number; numResources: number } | null;
  customers: Customer[];
  available: number[];
};

export async function getBankState(): Promise<BankState | null> {
  const cookieStore = await cookies();
  const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
  if (!loginId) return null;
  const col = await getCollection<BankState>('bank_states');
  const doc = await col.findOne({ loginId });
  return doc ?? null;
}

export async function saveBankState(payload: SaveBankStateInput): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const cookieStore = await cookies();
    const loginId = (cookieStore as any).get(LOGIN_COOKIE)?.value as string | undefined;
    if (!loginId) return { ok: false, error: 'Not authenticated' };
    const col = await getCollection<BankState>('bank_states');
    await col.updateOne(
      { loginId },
      {
        $set: {
          loginId,
          config: payload.config,
          customers: payload.customers,
          available: payload.available,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
    return { ok: true };
  } catch (e) {
    console.error('saveBankState failed', e);
    return { ok: false, error: 'Failed to save data' };
  }
}
