import { Hono } from 'hono';

const route = new Hono()
  .get('/vanta-picks/active', async (c) => {
    const q = await c.env.DB.prepare(`
      SELECT *
      FROM (
        SELECT p.*, ROW_NUMBER() OVER (PARTITION BY tipster ORDER BY kickoff_ts ASC) rn
        FROM picks p WHERE status='pending'
      ) t
      WHERE rn <= 3
      ORDER BY kickoff_ts ASC
    `).all();
    return c.json({ rows: q.results ?? [] });
  });

export default route;
