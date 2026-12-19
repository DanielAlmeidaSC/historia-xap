'use server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createHash, timingSafeEqual } from 'crypto';
import { db } from '@/lib/db';
import { createSession, isAdmin, unsubToken, COOKIE } from '@/lib/auth';

const h = (s) => createHash('sha256').update(String(s)).digest();
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export async function subscribe(_prev, fd) {
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, msg: 'Digite um e-mail válido, como nome@exemplo.com.' };
  try {
    const q = await db();
    await q`INSERT INTO subscribers (email) VALUES (${email}) ON CONFLICT (email) DO NOTHING`;
    return { ok: true, msg: 'Pronto! Você receberá um aviso a cada nova edição.' };
  } catch {
    return { ok: false, msg: 'Não foi possível salvar agora. Tente de novo em instantes.' };
  }
}

export async function login(_prev, fd) {
  const okEmail = timingSafeEqual(h(String(fd.get('email')).trim().toLowerCase()), h((process.env.ADMIN_EMAIL || '').toLowerCase()));
  const okPass = timingSafeEqual(h(fd.get('password')), h(process.env.ADMIN_PASSWORD || ''));
  if (!okEmail || !okPass || !process.env.ADMIN_PASSWORD) return { msg: 'E-mail ou senha incorretos.' };
  await createSession();
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect('/admin/login');
}

async function notify(a) {
  if (!process.env.RESEND_API_KEY) return;
  const q = await db();
  const subs = await q`SELECT email FROM subscribers`;
  const base = process.env.NEXT_PUBLIC_SITE_URL || '';
  for (let i = 0; i < subs.length; i += 100) {
    const batch = subs.slice(i, i + 100).map((s) => ({
      from: process.env.EMAIL_FROM, to: [s.email], subject: `Nova edição: ${a.title}`,
      html: `<div style="font-family:Georgia,serif;max-width:560px"><h1>${a.title}</h1><p>${a.subtitle}</p>
        <p><a href="${base}/artigos/${a.slug}">Ler a edição completa</a></p>
        <hr><small><a href="${base}/api/cancelar?e=${encodeURIComponent(s.email)}&t=${unsubToken(s.email)}">Cancelar aviso</a></small></div>`
    }));
    await fetch('https://api.resend.com/emails/batch', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(batch)
    });
  }
}

export async function saveArticle(fd) {
  if (!(await isAdmin())) redirect('/admin/login');
  const id = fd.get('id');
  const f = (k) => String(fd.get(k) || '').trim();
  const a = { title: f('title'), subtitle: f('subtitle'), category: f('category'), era: f('era'), image_url: f('image_url'), image_credit: f('image_credit'), body: f('body') };
  if (!a.title || !a.body || !a.category) redirect(id ? `/admin?id=${id}&erro=1` : '/admin?erro=1');
  const q = await db();
  if (id) {
    await q`UPDATE articles SET title=${a.title}, subtitle=${a.subtitle}, category=${a.category}, era=${a.era},
      image_url=${a.image_url}, image_credit=${a.image_credit}, body=${a.body} WHERE id=${id}`;
  } else {
    let slug = slugify(a.title) || 'edicao', n = 1;
    while ((await q`SELECT 1 FROM articles WHERE slug=${slug}`).length) slug = `${slugify(a.title)}-${++n}`;
    await q`INSERT INTO articles (slug,title,subtitle,category,era,image_url,image_credit,body)
      VALUES (${slug},${a.title},${a.subtitle},${a.category},${a.era},${a.image_url},${a.image_credit},${a.body})`;
    if (fd.get('notify')) await notify({ ...a, slug });
  }
  revalidatePath('/');
  redirect('/admin?salvo=1');
}

export async function deleteArticle(fd) {
  if (!(await isAdmin())) redirect('/admin/login');
  const q = await db();
  await q`DELETE FROM articles WHERE id=${fd.get('id')}`;
  revalidatePath('/');
  redirect('/admin?removido=1');
}
