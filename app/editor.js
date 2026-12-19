'use client';
import { useRef, useState } from 'react';
import { renderMarkdown } from '@/lib/markdown';

// Reduz a foto (máx. 1800 px) antes de enviar, para ficar leve e dentro do limite
async function prepare(file) {
  if (file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    return (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85))) || file;
  } catch { return file; }
}

async function uploadImage(file) {
  const blob = await prepare(file);
  const fd = new FormData();
  fd.append('file', blob, file.name);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'Não foi possível enviar a foto.');
  return j.url;
}

export function CoverField({ defaultValue = '' }) {
  const [url, setUrl] = useState(defaultValue);
  const [msg, setMsg] = useState('');
  const pick = useRef(null);
  const onFile = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    setMsg('Enviando…');
    try { setUrl(await uploadImage(f)); setMsg('Foto enviada.'); } catch (err) { setMsg(err.message); }
  };
  return (
    <div className="ed">
      <span className="lbl">Foto de capa</span>
      <div className="cover-row">
        <input name="image_url" type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Cole um link https://… ou envie do computador" />
        <button type="button" className="tb solid" onClick={() => pick.current.click()}>Enviar do PC</button>
      </div>
      <input ref={pick} type="file" accept="image/*" hidden onChange={onFile} />
      {url && <img className="cover-prev" src={url} alt="Pré-visualização da capa" />}
      {msg && <small className="hint" role="status">{msg}</small>}
    </div>
  );
}

export function BodyEditor({ defaultValue = '' }) {
  const [val, setVal] = useState(defaultValue);
  const [tab, setTab] = useState('write');
  const [msg, setMsg] = useState('');
  const [web, setWeb] = useState(false);
  const [wUrl, setWUrl] = useState('');
  const [wCap, setWCap] = useState('');
  const ta = useRef(null);
  const pick = useRef(null);

  const edit = (fn) => {
    const el = ta.current; const t = el.value;
    const { text, from, to } = fn(t, el.selectionStart, el.selectionEnd);
    setVal(text);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(from, to); });
  };
  const wrap = (a, b = a, ph = 'texto') => edit((t, s, e) => {
    const sel = t.slice(s, e) || ph;
    return { text: t.slice(0, s) + a + sel + b + t.slice(e), from: s + a.length, to: s + a.length + sel.length };
  });
  const prefix = (p) => edit((t, s, e) => {
    const st = t.lastIndexOf('\n', s - 1) + 1;
    let en = t.indexOf('\n', e); if (en < 0) en = t.length;
    const out = t.slice(st, en).split('\n').map((l, i) =>
      (p === '1. ' ? `${i + 1}. ` : p) + l.replace(/^(#{1,3} |> |[-*] |\d+\. )/, '')).join('\n');
    return { text: t.slice(0, st) + out + t.slice(en), from: s === e ? st + out.length : st, to: st + out.length };
  });
  const block = (md) => edit((t, s, e) => {
    const before = t.slice(0, e), after = t.slice(e);
    const pre = !before ? '' : before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    const post = !after || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
    const ins = pre + md + post;
    return { text: before + ins + after, from: before.length + ins.length, to: before.length + ins.length };
  });

  const link = () => { const u = window.prompt('Endereço do link (começa com https://)'); if (u) wrap('[', `](${u.trim()})`, 'texto do link'); };
  const send = async (files) => {
    setMsg('Enviando…');
    try {
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        const url = await uploadImage(f);
        block(`![${f.name.replace(/\.[^.]+$/, '').replace(/[-_\[\]]+/g, ' ')}](${url})`);
      }
      setMsg('Foto inserida. O texto entre colchetes é a legenda: edite como quiser.');
    } catch (err) { setMsg(err.message); }
  };
  const addWeb = () => {
    const u = wUrl.trim();
    if (!/^https?:\/\//i.test(u)) { setMsg('Cole um endereço de imagem que comece com https://'); return; }
    block(`![${wCap.replace(/[\[\]]/g, '')}](${u.replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29')})`);
    setWUrl(''); setWCap(''); setWeb(false); setMsg('');
  };
  const onKey = (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === 'b') { e.preventDefault(); wrap('**'); }
    if (e.key === 'i') { e.preventDefault(); wrap('*'); }
  };
  const onPaste = (e) => {
    const files = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/'));
    if (files.length) { e.preventDefault(); send(files); }
  };

  const B = ({ t, on, children }) => <button type="button" className="tb" title={t} onClick={on}>{children}</button>;

  return (
    <div className="ed">
      <span className="lbl">Texto</span>
      <div className="tabs">
        <button type="button" className={tab === 'write' ? 'on' : ''} onClick={() => setTab('write')}>Escrever</button>
        <button type="button" className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>Pré-visualizar</button>
      </div>
      <div hidden={tab !== 'write'}>
        <div className="toolbar">
          <B t="Subtítulo" on={() => prefix('## ')}>Subtítulo</B>
          <B t="Subtítulo menor" on={() => prefix('### ')}>Subtítulo menor</B>
          <B t="Negrito (Ctrl+B)" on={() => wrap('**')}><b>N</b></B>
          <B t="Itálico (Ctrl+I)" on={() => wrap('*')}><i>I</i></B>
          <B t="Citação" on={() => prefix('> ')}>Citação</B>
          <B t="Lista com marcadores" on={() => prefix('- ')}>Lista</B>
          <B t="Lista numerada" on={() => prefix('1. ')}>1. 2. 3.</B>
          <B t="Link" on={link}>Link</B>
          <B t="Linha divisória" on={() => block('---')}>Linha</B>
          <span className="sep" />
          <button type="button" className="tb solid" onClick={() => setWeb((v) => !v)}>Foto da internet</button>
          <button type="button" className="tb solid" onClick={() => pick.current.click()}>Foto do PC</button>
        </div>
        {web && (
          <div className="web-row">
            <input value={wUrl} onChange={(e) => setWUrl(e.target.value)} placeholder="Link da imagem (https://…)" />
            <input value={wCap} onChange={(e) => setWCap(e.target.value)} placeholder="Legenda (opcional)" />
            <button type="button" className="tb solid" onClick={addWeb}>Inserir</button>
          </div>
        )}
        <textarea ref={ta} name="body" className="ed-area" rows={20} value={val}
          onChange={(e) => setVal(e.target.value)} onKeyDown={onKey} onPaste={onPaste}
          placeholder="Escreva o artigo aqui. Use a barra acima para formatar." />
        <input ref={pick} type="file" accept="image/*" multiple hidden
          onChange={(e) => { const f = [...e.target.files]; e.target.value = ''; send(f); }} />
      </div>
      {tab === 'preview' && (val.trim()
        ? <div className="prose preview" dangerouslySetInnerHTML={{ __html: renderMarkdown(val) }} />
        : <p className="hint">Nada para mostrar ainda.</p>)}
      <small className="hint" role="status">{msg || 'Dica: cole uma imagem com Ctrl+V direto no texto. Fotos do PC são reduzidas automaticamente.'}</small>
    </div>
  );
}
