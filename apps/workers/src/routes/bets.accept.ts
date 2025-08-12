import { Hono } from 'hono';
import { z } from 'zod';
import { Connection, PublicKey, TransactionInstruction, TransactionMessage, VersionedTransaction } from '@solana/web3.js';
import { anchorDiscriminator } from '../services/anchor';
import { requireAuth } from './auth';

const schema = z.object({ betPda: z.string() });

function buildAcceptBetIx(programId: PublicKey, bet: PublicKey, executor: PublicKey) {
  const data = Buffer.from(anchorDiscriminator('accept_bet'));
  const keys = [
    { pubkey: executor, isSigner: true, isWritable: false },
    { pubkey: bet, isSigner: false, isWritable: true },
  ];
  return new TransactionInstruction({ programId, keys, data });
}

const route = new Hono()
  .post('/bets/accept', requireAuth, async (c) => {
    const { betPda } = schema.parse(await c.req.json());
    const executor = new PublicKey(c.get('user').wallet);
    const connection = new Connection(c.env.SOLANA_RPC, 'confirmed');
    const programId = new PublicKey(c.env.BETTING_PROGRAM_ID);

    const ix = buildAcceptBetIx(programId, new PublicKey(betPda), executor);
    const { blockhash } = await connection.getLatestBlockhash();
    const msg = new TransactionMessage({ payerKey: executor, recentBlockhash: blockhash, instructions: [ix] }).compileToV0Message();
    const tx = new VersionedTransaction(msg);
    return c.json({ txBase64: Buffer.from(tx.serialize()).toString('base64') });
  });

export default route;
