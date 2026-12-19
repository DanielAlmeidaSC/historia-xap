import Link from 'next/link';
import { db } from '@/lib/db';
import { Photo, SubscribeForm } from './components';

export const dynamic = 'force-dynamic';
const fmt = (d) => new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function Home({ searchParams }) {
  const { cat } = await searchParams;
  const q = await db();
  const all = await q`SELECT * FROM articles ORDER BY published_at DESC`;
  const cats = [...new Set(all.map((a) => a.category))];
  const list = cat ? all.filter((a) => a.category === cat) : all;
  const [hero, ...rest] = all;

  return (
    <>
      <header className="top">
        <Link href="/" className="logo">História<span>.Xap</span></Link>
        <a href="#avisos" className="top-cta">Receber avisos</a>
      </header>

      {hero && (
        <section className="hero">
          <Photo src={hero.image_url} className="hero-img" alt={hero.title} />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="era">{hero.era} · {hero.category}</p>
            <h1><Link href={`/artigos/${hero.slug}`}>{hero.title}</Link></h1>
            <p className="lede">{hero.subtitle}</p>
          </div>
          <div className="ticker" aria-hidden="true"><div>{[...Array(2)].map((_, i) => <span key={i}>{all.map((a) => a.era).join('   —   ')}   —   </span>)}</div></div>
        </section>
      )}

      <nav className="cats" aria-label="Assuntos">
        <Link href="/" className={!cat ? 'on' : ''}>Tudo</Link>
        {cats.map((c) => <Link key={c} href={`/?cat=${encodeURIComponent(c)}`} className={cat === c ? 'on' : ''}>{c}</Link>)}
      </nav>

      <main className="grid">
        {(cat ? list : rest).map((a, i) => (
          <article key={a.id} className={`card c${i % 3}`}>
            <Link href={`/artigos/${a.slug}`}>
              <div className="frame"><Photo src={a.image_url} alt={a.title} /></div>
              <p className="era">{a.era} · {a.category}</p>
              <h2>{a.title}</h2>
              <p>{a.subtitle}</p>
              <time>{fmt(a.published_at)}</time>
            </Link>
          </article>
        ))}
        {!list.length && <p className="empty">Nenhum artigo nesta categoria ainda.</p>}
      </main>

      <section id="avisos" className="avisos"><SubscribeForm /></section>
      <footer>© {new Date().getFullYear()} História.Xap · <Link href="/admin">Administração</Link></footer>
    </>
  );
}
