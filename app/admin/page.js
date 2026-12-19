import Link from 'next/link';
import { db } from '@/lib/db';
import { saveArticle, deleteArticle, logout } from '../actions';
import { ThemeToggle } from '../components';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Administração', robots: 'noindex' };

export default async function Admin({ searchParams }) {
  const sp = await searchParams;
  const q = await db();
  const list = await q`SELECT id, slug, title, category, published_at FROM articles ORDER BY published_at DESC`;
  const [{ n }] = await q`SELECT count(*)::int AS n FROM subscribers`;
  const edit = sp.id ? (await q`SELECT * FROM articles WHERE id=${sp.id}`)[0] : null;
  const v = edit || {};

  return (
    <main className="admin">
      <nav className="nav">
        <Link href="/" className="logo">História<span>.Xap</span></Link>
        <div className="nav-r"><ThemeToggle /><form action={logout}><button className="btn sm">Sair</button></form></div>
      </nav>
      {(sp.salvo || sp.removido) && <p className="ok">{sp.salvo ? 'Artigo salvo.' : 'Artigo removido.'}</p>}
      <p className="stat"><b>{n}</b> {n === 1 ? 'leitor aguarda' : 'leitores aguardam'} aviso de novas edições.</p>

      <div className="admin-cols">
        <form action={saveArticle} className="editor">
          <h2>{edit ? 'Editar artigo' : 'Novo artigo'}</h2>
          {edit && <input type="hidden" name="id" value={edit.id} />}
          <label>Título<input name="title" required defaultValue={v.title} /></label>
          <label>Subtítulo<input name="subtitle" defaultValue={v.subtitle} /></label>
          <div className="two">
            <label>Assunto<input name="category" required placeholder="Segunda Guerra" defaultValue={v.category} /></label>
            <label>Período<input name="era" placeholder="1939–1945" defaultValue={v.era} /></label>
          </div>
          <label>URL da foto<input name="image_url" type="url" placeholder="https://commons.wikimedia.org/wiki/Special:FilePath/Arquivo.jpg?width=1800" defaultValue={v.image_url} /></label>
          <label>Crédito da foto<input name="image_credit" defaultValue={v.image_credit} /></label>
          <label>Texto
            <textarea name="body" rows="16" required defaultValue={v.body} />
            <small>Separe parágrafos com uma linha em branco. Use “## ” para subtítulos e “&gt; ” para citações.</small>
          </label>
          {!edit && <label className="check"><input type="checkbox" name="notify" defaultChecked /> Avisar os leitores cadastrados por e-mail</label>}
          <button>{edit ? 'Salvar alterações' : 'Publicar artigo'}</button>
          {edit && <Link href="/admin" className="ghost">Cancelar edição</Link>}
        </form>

        <section>
          <h2>Artigos publicados</h2>
          <ul className="rows">
            {list.map((a) => (
              <li key={a.id}>
                <div><Link href={`/artigos/${a.slug}`}>{a.title}</Link><small>{a.category} · {new Date(a.published_at).toLocaleDateString('pt-BR')}</small></div>
                <div className="acts">
                  <Link href={`/admin?id=${a.id}`}>Editar</Link>
                  <form action={deleteArticle}><input type="hidden" name="id" value={a.id} /><button className="danger">Excluir</button></form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
