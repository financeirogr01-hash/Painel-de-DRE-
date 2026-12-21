// Lê ao vivo os dados de CMV (verba, compras e vendas por semana) do BI Teknisa do Grupo Ragga.
// Não guarda cópia: a cada chamada abre a página publicada do BI e devolve só o bloco window.BI_CMVA.
var BI_URL = 'https://teknisa-bi-ragga-kqqyqisx.netlify.app/';

function extrai(html, nome) {
  var marca = 'window.' + nome + '=';
  var i = html.indexOf(marca);
  if (i < 0) return null;
  i += marca.length;
  var d = 0, j = i, q = false, e = false;
  for (; j < html.length; j++) {
    var c = html[j];
    if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') q = false; continue; }
    if (c === '"') q = true;
    else if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') { d--; if (d === 0) { j++; break; } }
  }
  return JSON.parse(html.slice(i, j));
}

async function handler(req, res) {
  try {
    var r = await fetch(BI_URL + '?t=' + Date.now(), { headers: { 'Cache-Control': 'no-cache' } });
    if (!r.ok) throw new Error('BI respondeu HTTP ' + r.status);
    var html = await r.text();
    var cmva = extrai(html, 'BI_CMVA');
    if (!cmva || !cmva.dez || !cmva.lojas) throw new Error('bloco de CMV não encontrado no BI');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
    res.statusCode = 200;
    res.end(JSON.stringify({ fonte: BI_URL, cmva: cmva }));
  } catch (e) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 502;
    res.end(JSON.stringify({ erro: String(e && e.message || e) }));
  }
}
module.exports = handler;
module.exports.extrai = extrai;
