import { randomUUID } from 'crypto';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Faça login no painel para enviar fotos.' }, { status: 401 });
  const fd = await req.formData().catch(() => null);
  const f = fd?.get('file');
  if (!f || typeof f === 'string') return Response.json({ error: 'Nenhum arquivo recebido.' }, { status: 400 });
  if (!TIPOS.includes(f.type)) return Response.json({ error: 'Use imagens JPG, PNG, WebP ou GIF.' }, { status: 415 });
  if (f.size > 4 * 1024 * 1024) return Response.json({ error: 'A imagem passa de 4 MB. Escolha uma menor.' }, { status: 413 });
  const id = randomUUID();
  const b64 = Buffer.from(await f.arrayBuffer()).toString('base64');
  const q = await db();
  await q`INSERT INTO images (id, mime, data) VALUES (${id}, ${f.type}, decode(${b64}, 'base64'))`;
  return Response.json({ url: `/api/img/${id}` });
}
