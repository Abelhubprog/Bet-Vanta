import { Hono } from 'hono';
import { z } from 'zod';
import { Connection, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { getAtaAddress, anchorDiscriminator, toU64LE, toU16LE } from '../services/anchor';
import { requireAuth } from './auth';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';

type Bindings = {
  SOLANA_RPC: string;
  BETTING_PROGRAM_ID: string;
  USDC_MINT: string;
  PLATFORM_TREASURY_USDC: string;
  TIPSTER_TREASURY_USDC: string;
  EXECUTOR_TREASURY_USDC: string;
};

const schema = z.object({
  betPda: z.string(),
  outcome: z.enum(['Won', 'Lost', 'Void']),
  payoutToBettor: z.number().int().nonnegative(),
  platformFeeBps: z.number().int().min(0).max(10_000),
  tipsterFeeBps: z.number().int().min(0).max(10_000),
  executorFeeBps: z.number().int().min(0).max(10_000),
});

function buildSettleIx(
  programId: PublicKey,
  args: {
    bet: PublicKey;
    authority: PublicKey;
    usdcMint: PublicKey;
    bettorUsdc: PublicKey;
    platformTreasury: PublicKey;
    tipsterTreasury: PublicKey;
    executorTreasury: PublicKey;
    outcome: number;
    payoutToBettor: bigint;
    pf: number; tf: number; ef: number;
  }
): TransactionInstruction {
  const data = Buffer.concat([
    Buffer.from(anchorDiscriminator('settle_bet')),
    Buffer.from([args.outcome]),                 // Outcome enum u8
    toU64LE(args.payoutToBettor),               // u64
    toU16LE(args.pf),                            // u16
    toU16LE(args.tf),
    toU16LE(args.ef),
  ]);

  const keys = [
    { pubkey: args.authority, isSigner: true, isWritable: false },
    { pubkey: args.bet, isSigner: false, isWritable: true },
    { pubkey: getAtaAddress(args.usdcMint, args.bet), isSigner: false, isWritable: true }, // escrow
    { pubkey: args.bettorUsdc, isSigner: false, isWritable: true },
    { pubkey: args.platformTreasury, isSigner: false, isWritable: true },
    { pubkey: args.tipsterTreasury, isSigner: false, isWritable: true },
    { pubkey: args.executorTreasury, isSigner: false, isWritable: true },
    { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
  ];
  return new TransactionInstruction({ programId, keys, data });
}

export const route = new Hono<{ Bindings: Bindings }>()
  .post('/bets/resolve', requireAuth, async (c) => {
    const body = schema.parse(await c.req.json());
    const connection = new Connection(c.env.SOLANA_RPC, 'confirmed');
    const programId = new PublicKey(c.env.BETTING_PROGRAM_ID);
    const authority = new PublicKey(c.get('user').wallet);
    const bet = new PublicKey(body.betPda);

    const usdcMint = new PublicKey(c.env.USDC_MINT);
    // in a real system bettor ATA should be fetched (bettor pubkey is inside bet account; for now pass as param or compute off-chain)
    // expose a helper endpoint to read bet account and return bettor; here we demand client sends bettor ATA:
    const bettorUsdc = await (async () => {
      // you may pass `bettor` in payload; if not, read via RPC + account parsing; kept minimal here
      throw new Error('Provide bettor ATA or extend workers to read bet account and derive it.');
    })();
  });
export default route;
