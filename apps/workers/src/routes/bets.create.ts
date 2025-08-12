import { Hono } from 'hono';
import { z } from 'zod';
import { Connection, PublicKey, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { buildCreateBetIx, getAtaAddress } from '../services/anchor';
import { requireAuth } from './auth';

const schema = z.object({
  betId: z.number().int().positive(),
  stakeUsdc: z.number().int().positive(),
  totalOddsBps: z.number().int().min(10_000),
  legs: z.array(z.object({
    pick: z.string(),
    oddsBps: z.number().int().positive(),
    kickoffTs: z.number().int().positive()
  })).min(1).max(3),
  expiresTs: z.number().int().positive(),
});

const route = new Hono()
  .post('/bets/create', requireAuth, async (c) => {
    const body = schema.parse(await c.req.json());
    const bettor = new PublicKey(c.get('user').wallet);

    const connection = new Connection(c.env.SOLANA_RPC, 'confirmed');
    const usdcMint = new PublicKey(c.env.USDC_MINT);
    const bettorUsdc = getAtaAddress(usdcMint, bettor);

    const ix = await buildCreateBetIx(c.env, {
      bettor,
      betId: BigInt(body.betId),
      usdcMint,
      bettorUsdc,
      legs: body.legs,
      stakeUsdc: BigInt(body.stakeUsdc),
      totalOddsBps: BigInt(body.totalOddsBps),
      expiresTs: BigInt(body.expiresTs),
    });

    const { blockhash } = await connection.getLatestBlockhash();
    const msg = new TransactionMessage({ payerKey: bettor, recentBlockhash: blockhash, instructions: [ix] }).compileToV0Message();
    const tx = new VersionedTransaction(msg);
    return c.json({ txBase64: Buffer.from(tx.serialize()).toString('base64') });
  });

export default route;
