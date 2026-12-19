import { db } from '@/lib/db';

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response('Não encontrada', { status: 404 });
  const q = await db();
  const r = await q`SELECT mime, encode(data, 'base64') AS b FROM images WHERE id = ${id}`;
  if (!r.length) return new Response('Não encontrada', { status: 404 });
  return new Response(Buffer.from(r[0].b, 'base64'), {
    headers: { 'Content-Type': r[0].mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}
