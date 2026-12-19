// Conversor de texto formatado -> HTML seguro (usado no site e na pré-visualização do editor)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const okUrl = (u) => /^(https?:\/\/|\/api\/img\/)/i.test(u);

function inline(raw) {
  let t = esc(raw);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, u) =>
    okUrl(u) ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${txt}</a>` : txt);
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*(?!\s)([^*]+?)\*(?!\*)/g, '$1<em>$2</em>');
  return t;
}

export function renderMarkdown(src = '') {
  const text = String(src).replace(/\r\n/g, '\n')
    .replace(/^(#{2,3} .*)$/gm, '\n$1\n')
    .replace(/^(!\[[^\]]*\]\([^)\s]+\))$/gm, '\n$1\n');
  return text.split(/\n\s*\n/).map((b) => {
    b = b.trim();
    if (!b) return '';
    let m;
    if ((m = b.match(/^### (.+)$/))) return `<h3>${inline(m[1])}</h3>`;
    if ((m = b.match(/^## (.+)$/))) return `<h2>${inline(m[1])}</h2>`;
    if (/^---+$/.test(b)) return '<hr>';
    if ((m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      if (!okUrl(m[2])) return '';
      const cap = m[1].trim();
      return `<figure><img src="${esc(m[2])}" alt="${esc(cap)}" loading="lazy" referrerpolicy="no-referrer">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
    }
    const lines = b.split('\n');
    if (lines.every((l) => /^>/.test(l))) return `<blockquote>${lines.map((l) => inline(l.replace(/^>\s?/, ''))).join('<br>')}</blockquote>`;
    if (lines.every((l) => /^[-*] /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (lines.every((l) => /^\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('\n');
}
