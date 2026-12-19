import { neon } from '@neondatabase/serverless';
import { SEED } from './seed';

let ready;
export async function db() {
  const q = neon(process.env.DATABASE_URL);
  if (!ready) {
    ready = (async () => {
      await q`CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL,
        subtitle TEXT DEFAULT '', category TEXT NOT NULL, era TEXT DEFAULT '',
        image_url TEXT DEFAULT '', image_credit TEXT DEFAULT '', body TEXT NOT NULL,
        published_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
      await q`CREATE TABLE IF NOT EXISTS subscribers (
        id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
      await q`CREATE TABLE IF NOT EXISTS images (
        id TEXT PRIMARY KEY, mime TEXT NOT NULL, data BYTEA NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
      const [{ n }] = await q`SELECT count(*)::int AS n FROM articles`;
      if (n === 0) {
        for (const a of SEED) {
          await q`INSERT INTO articles (slug,title,subtitle,category,era,image_url,image_credit,body,published_at)
            VALUES (${a.slug},${a.title},${a.subtitle},${a.category},${a.era},${a.image_url},${a.image_credit},${a.body}, now() - ${a.ago}::interval)
            ON CONFLICT (slug) DO NOTHING`;
        }
      }
    })().catch((e) => { ready = null; throw e; });
  }
  await ready;
  return q;
}
