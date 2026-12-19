import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { Photo, SubscribeForm, ThemeToggle } from '../../components';

export const dynamic = 'force-dynamic';

async function get(slug) { const q = await db(); return (await q`SELECT * FROM articles WHERE slug=${slug}`)[0]; }

export async function generateMetadata({ params }) {
  const a = await get((await params).slug);
  return a ? { title: a.title, description: a.subtitle, openGraph: { images: a.image_url ? [a.image_url] : [] } } : {};
}

function Body({ text }) {
  return text.split(/\n\s*\n/).map((p, i) =>
    p.startsWith('## ') ? <h2 key={i}>{p.slice(3)}</h2>
    : p.startsWith('> ') ? <blockquote key={i}>{p.slice(2)}</blockquote>
    : <p key={i}>{p}</p>);
}

export default async function Artigo({ params }) {
  const a = await get((await params).slug);
  if (!a) notFound();
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <nav className="nav">
        <Link href="/" className="logo">História<span>.Xap</span></Link>
        <div className="nav-r"><Link href="/#artigos" className="btn sm ghost-btn">Todos os artigos</Link><ThemeToggle /></div>
      </nav>
      <article className="post">
        <div className="post-head">
          <span className="chip">{a.category} · {a.era}</span>
          <h1>{a.title}</h1>
          <p className="sub-h">{a.subtitle}</p>
        </div>
        <figure><Photo src={a.image_url} alt={a.title} className="post-img" /><figcaption>{a.image_credit}</figcaption></figure>
        <div className="prose"><Body text={a.body} /></div>
      </article>
      <section className="wrap">
        <div className="cta">
          <h2>Gostou? Receba a próxima</h2>
          <p>Avisamos por e-mail quando uma nova edição sair.</p>
          <SubscribeForm />
        </div>
      </section>
      <footer>© {new Date().getFullYear()} História.Xap</footer>
    </>
  );
}
