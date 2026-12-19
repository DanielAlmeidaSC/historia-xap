import { db } from '@/lib/db';
import { unsubToken } from '@/lib/auth';

export async function GET(req) {
  const u = new URL(req.url);
  const e = u.searchParams.get('e') || '';
  if (u.searchParams.get('t') !== unsubToken(e)) return new Response('Link inválido.', { status: 400 });
  const q = await db();
  await q`DELETE FROM subscribers WHERE email=${e}`;
  return new Response('<meta charset="utf-8"><body style="font-family:Georgia;padding:4rem"><h1>Aviso cancelado</h1><p>Você não receberá mais e-mails do História.Xap.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
