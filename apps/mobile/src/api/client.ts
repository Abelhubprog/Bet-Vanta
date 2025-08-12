
// apps/mobile/src/api/client.ts
import { wallet } from '../wallet';
const API_BASE = process.env.EXPO_PUBLIC_API_BASE as string;

async function authedFetch(path: string, body?: any) {
  const token = await wallet.getAuthToken?.();
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.message || json?.error || 'request_failed');
  return json;
}

export async function createBet(payload: {
  betId: number; stakeUsdc: number; totalOddsBps: number;
  legs: { pick: string; oddsBps: number; kickoffTs: number }[]; expiresTs: number;
}) {
  const { txBase64 } = await authedFetch('/bets/create', payload);
  const sig = await wallet.signAndSendTx(txBase64);
  return sig;
}

export async function openCashout(kind: 'request'|'offer', payload: { betPda: string; nonce: number; amount: number; expiresTs: number }) {
  const { txBase64 } = await authedFetch('/bets/cashout', { ...payload, kind });
  return wallet.signAndSendTx(txBase64);
}

export async function acceptCashout(payload: { betPda: string; offerPda: string; bettor: string }) {
  const { txBase64 } = await authedFetch('/bets/cashout/accept', payload);
  return wallet.signAndSendTx(txBase64);
}

export async function stakeVanta(amount: number) {
  const { txBase64 } = await authedFetch('/staking/vanta/stake', { amount });
  return wallet.signAndSendTx(txBase64);
}

export async function executorDeposit(amount: number) {
  const { txBase64 } = await authedFetch('/executor/deposit', { amount });
  return wallet.signAndSendTx(txBase64);
}

export async function postPick(oddsBps: number, kickoffTs: number, marketHash: string, nonce: number) {
  const { txBase64 } = await authedFetch('/picks/post', { oddsBps, kickoffTs, marketHash, nonce });
  return wallet.signAndSendTx(txBase64);
}
