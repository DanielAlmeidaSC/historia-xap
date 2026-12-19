import Link from 'next/link';
import { db } from '@/lib/db';
import { Photo, SubscribeForm, ThemeToggle } from './components';

export const dynamic = 'force-dynamic';
const fmt = (d) => new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });

export default async function Home({ searchParams }) {
  const { cat } = await searchParams;
  const q = await db();
  const all = await q`SELECT * FROM articles ORDER BY published_at DESC`;
  const cats = [...new Set(all.map((a) => a.category))];
  const [feat, ...rest] = all;
  const list = cat ? all.filter((a) => a.category === cat) : rest;

  return (
    <>
      <nav className="nav">
        <Link href="/" className="logo">História<span>.Xap</span></Link>
        <div className="nav-r">
          <a href="#artigos">Artigos</a>
          <a href="#avisos" className="btn sm">Receber avisos</a>
          <ThemeToggle />
        </div>
      </nav>

      <header className="hero">
        <p className="badge"><i />Um artigo novo a cada dia</p>
        <h1>Os fatos que moldaram o mundo, contados com clareza.</h1>
        <p className="sub-h">Segunda Guerra, escravidão no Brasil e outros capítulos essenciais da história.</p>
        <SubscribeForm />
      </header>

      {feat && !cat && (
        <Link href={`/artigos/${feat.slug}`} className="feature">
          <Photo src={feat.image_url} alt={feat.title} />
          <div className="feature-body glass">
            <span className="chip">{feat.category} · {feat.era}</span>
            <h2>{feat.title}</h2>
            <p>{feat.subtitle}</p>
            <span className="more">Ler artigo</span>
          </div>
        </Link>
      )}

      <section id="artigos" className="wrap">
        <div className="chips" role="navigation" aria-label="Assuntos">
          <Link href="/" className={!cat ? 'on' : ''}>Tudo</Link>
          {cats.map((c) => <Link key={c} href={`/?cat=${encodeURIComponent(c)}`} className={cat === c ? 'on' : ''}>{c}</Link>)}
        </div>
        <div className="grid">
          {list.map((a) => (
            <article key={a.id} className="card">
              <Link href={`/artigos/${a.slug}`}>
                <div className="frame"><Photo src={a.image_url} alt={a.title} /></div>
                <div className="card-body">
                  <span className="chip">{a.category} · {a.era}</span>
                  <h3>{a.title}</h3>
                  <p>{a.subtitle}</p>
                  <time>{fmt(a.published_at)}</time>
                </div>
              </Link>
            </article>
          ))}
          {!list.length && <p className="empty">Nenhum artigo nesta categoria ainda.</p>}
        </div>
      </section>

      <section id="avisos" className="wrap">
        <div className="cta">
          <h2>Não perca nenhuma edição</h2>
          <p>Deixe seu e-mail e avisamos quando um novo artigo for publicado.</p>
          <SubscribeForm />
        </div>
      </section>
      <footer>© {new Date().getFullYear()} História.Xap · <Link href="/admin">Administração</Link></footer>
    </>
  );
}
