// Lê ao vivo, do estudo "Ritmo da venda e régua de 2027", a venda esperada por loja e mês e o peso de cada dia do 1º trimestre.
// Não guarda cópia: a cada chamada abre o estudo publicado e devolve só o que o CMV | Controle Financeiro usa.
var extrai = require('./bi-cmva.js').extrai;
var URL_RITMO = 'https://ragga-ritmo-2027-ajazyadd.netlify.app/';

async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    var rs = await Promise.all([fetch(URL_RITMO + 'dados.js?t=' + Date.now()), fetch(URL_RITMO + '?t=' + Date.now())]);
    if (!rs[0].ok) throw new Error('estudo respondeu HTTP ' + rs[0].status);
    var D = extrai(await rs[0].text(), 'D'), m = rs[1].ok ? /estudo de (\d\d\/\d\d\/\d{4})/.exec(await rs[1].text()) : null;
    if (!D || !D.esp || !D.br || !D.w || !D.passo) throw new Error('dados do ritmo não encontrados no estudo');
    var w = {}; Object.keys(D.w).forEach(function (k) { w[k] = D.w[k].slice(0, 90); });
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=1800');
    res.statusCode = 200;
    res.end(JSON.stringify({ fonte: URL_RITMO, estudo: m ? m[1] : null, esp: D.esp, br: D.br, w: w, passo: D.passo }));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 502;
    res.end(JSON.stringify({ erro: String(e && e.message || e) }));
  }
}
module.exports = handler;
