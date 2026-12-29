/* =====================================================================
   BIG COLCHÕES 2027 · analytics.js — camada única de métricas
   Funções puras: recebem os dados (D) e devolvem números. Telas e PDFs
   usam SÓ estas funções (nenhuma fórmula repetida na interface).
   Regras herdadas do sistema atual:
   - custo da venda = custo gravado no dia da venda (não o de hoje)
   - imposto % sobre o faturamento a partir de cfg.impDesde
   - contas: fixa / var / opc (pró-labore) entram no resultado;
     'merc' (pedidos), 'imp' (imposto pago) e 'frete' automático não
     (já estão no CMV, no % de imposto e no frete das vendas)
   ===================================================================== */
(function (G) {
  'use strict';
  const N = x => Number(x) || 0;
  const sum = (L, f) => L.reduce((a, x) => a + (f ? N(f(x)) : N(x)), 0);
  const mm2 = n => String(n).padStart(2, '0');
  const r2 = n => Math.round(N(n) * 100) / 100;
  const ymOf = d => String(d || '').slice(0, 7);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + mm2(d.getMonth() + 1) + '-' + mm2(d.getDate()); };
  const addD = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + mm2(x.getMonth() + 1) + '-' + mm2(x.getDate()); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
  const prevYM = ym => { const a = +ym.slice(0, 4), m = +ym.slice(5, 7); return m === 1 ? (a - 1) + '-12' : a + '-' + mm2(m - 1); };
  const byId = (L, id) => L.find(x => x.id === id);
  /* pedido só chegou quando foi marcado (status Entregue/chegou); cancelado não conta */
  const chegou = p => /^(entregue|chegou|recebido)$/i.test(String(p.status || '')) || /cancel/i.test(String(p.status || ''));

  /* ---------- configuração ---------- */
  function cfg(D) {
    const p = (byId(D.cfg, 'params') || {});
    return Object.assign({ tabela: 2.5, cartao: 2.15, avista: 1.9, comissao: 0, impostos: 4, splitFabrica: 60, impDesde: '2026-11',
      leadTime: 15, coberturaAlvo: 30, metaFat: 0, metaMargem: 0.30 }, p);
  }
  const impOn = (C, d) => !C.impDesde || ymOf(d) >= C.impDesde;

  /* ---------- produto / categoria ---------- */
  function prodDe(D, v) { return byId(D.produtos, v.produtoId) || byId(D.produtos, v.baixaProd) || null; }
  function catDe(D, v) {
    const p = prodDe(D, v); if (p && p.cat) return p.cat;
    const n = String(v.produto || '').toUpperCase();
    if (/TRAVESS|SUAVENCOSTO/.test(n)) return 'travesseiro';
    if (/PROTETOR/.test(n)) return 'protetor';
    if (/CABECEIRA/.test(n)) return 'cabeceira';
    if (/BASE|BAÚ|BAU|BOX/.test(n)) return 'base';
    if (/COLCH|CONJUG|CONJUNTO|MOLA|ESPUMA/.test(n)) return 'colchao';
    return 'outro';
  }
  const medP = p => p && p.larg != null && p.comp != null && p.larg !== '' ? (N(p.larg).toFixed(2).replace('.', ',') + ' × ' + N(p.comp).toFixed(2).replace('.', ',')) : '';
  const ehCB = c => c === 'colchao' || c === 'base' || c === 'conj';
  const grupoCat = c => c === 'colchao' || c === 'conj' ? 'Colchões' : c === 'base' ? 'Bases' : c === 'cabeceira' ? 'Cabeceiras' : c === 'protetor' ? 'Protetores' : /trav/.test(c) ? 'Travesseiros' : 'Outros';

  /* ---------- 1. unit economics por item vendido ---------- */
  function itemEco(D, C, v) {
    const q = N(v.qtd) || 1, fat = N(v.total), cmv = N(v.custo) * q;
    const imp = impOn(C, v.data) ? fat * N(C.impostos) / 100 : 0, com = fat * N(C.comissao) / 100;
    const tx = N(v.taxaMaq), fr = N(v.frete), ou = N(v.outros);
    const mc = fat - imp - tx - com - cmv;              // margem de contribuição
    const lucro = mc - fr - ou;                          // lucro da venda (antes dos custos fixos)
    return { q, fat, cmv, imp, com, tx, fr, ou, mc, lucro, pm: fat ? lucro / fat : 0 };
  }
  /* agrupa itens em pedidos de venda (mesmo critério do sistema atual) */
  const chaveVenda = v => (v.vid || '') + '|' + v.data + '|' + v.cliente;
  function pedidos(D, C, V) {
    const M = new Map();
    V.forEach(v => { const k = chaveVenda(v); let g = M.get(k); if (!g) { g = { k, vid: v.vid || v.id, data: v.data, cliente: v.cliente, itens: [], fat: 0, lucro: 0, mc: 0, tx: 0, cats: new Set(), pags: v.pags && v.pags.length ? v.pags : [], pend: 0 }; M.set(k, g); }
      const e = itemEco(D, C, v), c = catDe(D, v); g.itens.push(v); g.fat += e.fat; g.lucro += e.lucro; g.mc += e.mc; g.tx += e.tx; g.cats.add(c);
      if (v.sit === 'fornecedor' || v.sit === 'posterior') g.pend++; });
    return [...M.values()];
  }
  function stats(D, C, V) {
    const E = V.map(v => itemEco(D, C, v)), P = pedidos(D, C, V);
    const fat = sum(E, e => e.fat), lucro = sum(E, e => e.lucro), itens = sum(E, e => e.q);
    const VCB = V.filter(v => ehCB(catDe(D, v))), fatCB = sum(VCB, v => v.total), pCB = new Set(VCB.map(chaveVenda)).size;
    return { fat, lucro, pm: fat ? lucro / fat : 0, ped: P.length, itens, tk: P.length ? fat / P.length : 0, ipv: P.length ? itens / P.length : 0,
      fatCB, pedCB: pCB, tkCB: pCB ? fatCB / pCB : 0, cmv: sum(E, e => e.cmv), tx: sum(E, e => e.tx), imp: sum(E, e => e.imp) };
  }
  const vendasMes = (D, ym) => D.vendas.filter(v => ymOf(v.data) === ym);

  /* ---------- dias de loja aberta (segunda a sábado, sem feriados) ---------- */
  function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1; return new Date(a, mes - 1, dia); }
  function feriados(C, a) {
    const f = new Set(['01-01', '04-21', '05-01', '07-02', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'].map(x => a + '-' + x)), P = pascoa(a);
    [-48, -47, -2, 60].forEach(n => { const x = new Date(P); x.setDate(x.getDate() + n); f.add(a + '-' + mm2(x.getMonth() + 1) + '-' + mm2(x.getDate())); });
    (C.feriados || []).forEach(x => { if (/^\d{2}-\d{2}$/.test(x)) f.add(a + '-' + x); else if (/^\d{4}-\d{2}-\d{2}$/.test(x)) f.add(x); });
    return f;
  }
  function diasLoja(C, ym) { const a = +ym.slice(0, 4), m = +ym.slice(5, 7), F = feriados(C, a), n = new Date(a, m, 0).getDate(), L = [];
    for (let d = 1; d <= n; d++) { const k = ym + '-' + mm2(d); if (new Date(a, m - 1, d).getDay() !== 0 && !F.has(k)) L.push(k); }
    const man = N((C.diasMes || {})[ym]); return { L, tot: man || L.length, man }; }

  /* ---------- 2. DRE gerencial em cascata ---------- */
  function contasDoMes(D, ym, grupo) {
    const ano = ym.slice(0, 4), mm = ym.slice(5, 7);
    return D.contas.filter(c => String(c.ano) === ano && c.grupo === grupo).filter(c => {
      const x = (c.m && c.m[mm]) || {}; if (x.x) return false; if (N(x.v) > 0 || N(x.p) > 0) return true;
      if (c.inicio && ym < c.inicio) return false; if (c.fim && ym > c.fim) return false; return true; });
  }
  const finDe = c => c.auto === 'frete' ? 'frete' : (c.fin != null && c.fin !== '' ? c.fin : (/IMPOSTO/i.test(c.nome || '') ? 'imp' : ''));
  const valConta = (c, ym) => { const x = (c.m && c.m[ym.slice(5, 7)]) || {}; return x.v != null && x.v !== '' ? r2(x.v) : 0; };
  function custosMes(D, ym) {
    const g = { fixa: 0, var: 0, opc: 0 }, linhas = { fixa: [], var: [], opc: [] };
    ['fixa', 'var', 'opc'].forEach(gr => contasDoMes(D, ym, gr).forEach(c => { const t = finDe(c); if (t === 'frete' || t === 'merc' || t === 'imp') return; const v = valConta(c, ym); if (!v) return; g[gr] += v; linhas[gr].push({ nome: c.nome, v }); }));
    const dc = Object.assign({ ligado: true, grupo: 'var' }, byId(D.cfg, 'diversos') || {});
    if (dc.ligado && g[dc.grupo] != null) { const L = D.diversos.filter(x => ymOf(x.data) === ym && !x.fora), v = sum(L, x => x.valor); if (v) { g[dc.grupo] += v; linhas[dc.grupo].push({ nome: 'Custos diversos', v }); } }
    return { fixa: g.fixa, var: g.var, opc: g.opc, linhas };
  }
  function dre(D, ym) {
    const C = cfg(D), V = vendasMes(D, ym), E = V.map(v => itemEco(D, C, v)), K = custosMes(D, ym);
    const o = { ym, fat: sum(E, e => e.fat), imp: sum(E, e => e.imp), tx: sum(E, e => e.tx), com: sum(E, e => e.com), cmv: sum(E, e => e.cmv), fr: sum(E, e => e.fr), ou: sum(E, e => e.ou) };
    o.mc = o.fat - o.imp - o.tx - o.com - o.cmv - o.fr - o.ou;   // margem de contribuição (mesma conta do Financeiro do sistema atual)
    o.var = K.var; o.fixa = K.fixa;
    o.lop = o.mc - o.var - o.fixa;                               // lucro líquido operacional
    o.pro = K.opc; o.res = o.lop - o.pro;                        // pró-labore à parte
    o.mcP = o.fat ? o.mc / o.fat : 0; o.lopP = o.fat ? o.lop / o.fat : 0; o.linhas = K.linhas;
    o.cascata = [
      { k: 'Faturamento', v: o.fat, t: 'tot' }, { k: 'Imposto (Simples)', v: -o.imp }, { k: 'Taxas de cartão', v: -o.tx },
      ...(o.com ? [{ k: 'Comissão', v: -o.com }] : []), { k: 'CMV Ortobom', v: -o.cmv }, ...(o.fr + o.ou ? [{ k: 'Frete das vendas', v: -(o.fr + o.ou) }] : []), { k: 'Margem de contribuição', v: o.mc, t: 'sub' },
      { k: 'Despesas variáveis', v: -o.var }, { k: 'Custos fixos', v: -o.fixa }, { k: 'Lucro operacional', v: o.lop, t: 'tot' }];
    return o;
  }

  /* ---------- 3. ponto de equilíbrio + projeção (run-rate) ---------- */
  function equilibrio(D, ym) {
    const C = cfg(D), d = dre(D, ym), Dl = diasLoja(C, ym), t = today();
    const pass = ym < t.slice(0, 7) ? Dl.tot : ym > t.slice(0, 7) ? 0 : Math.min(Dl.L.filter(k => k <= t).length, Dl.tot);
    // usa a margem de contribuição do mês; se o mês ainda não tem venda, usa a do mês anterior
    let mcP = d.mcP; if (!d.fat) mcP = dre(D, prevYM(ym)).mcP;
    const fixos = d.fixa + d.var + d.pro;         // o que precisa ser pago no mês
    const pe = mcP > 0 ? fixos / mcP : null;                       // faturamento de equilíbrio
    const med = pass ? d.fat / pass : 0, proj = pass ? med * Dl.tot : 0;
    let diaPE = null, diaPEreal = false;                      // dia do mês em que empata
    if (pe != null) { let acc = 0; const V = vendasMes(D, ym).slice().sort((x, y) => String(x.data) < String(y.data) ? -1 : 1);
      for (const v of V) { acc += N(v.total); if (acc >= pe) { diaPE = +String(v.data).slice(8, 10); diaPEreal = true; break; } }
      if (!diaPEreal && med > 0) { const k = Math.ceil(pe / med) - 1; diaPE = Dl.L[k] ? +Dl.L[k].slice(8, 10) : null; } }
    const projLop = pass ? proj * mcP - d.var - d.fixa : d.lop;
    return { pe, projLop, diaPEreal, fixos, mcP, pass, tot: Dl.tot, falta: Math.max(0, Dl.tot - pass), med, proj, projLucro: proj * mcP - fixos, fat: d.fat, pct: pe ? d.fat / pe : null, diaPE, atingiu: pe != null && d.fat >= pe };
  }

  /* ---------- 4. estoque: ABC × XYZ, GMROI, giro, cobertura, sugestão ---------- */
  function estoque(D, opts) {
    const C = cfg(D), hoje = today(), dias = (opts && opts.dias) || 90, desde = addD(hoje, -dias);
    const qtdEst = id => { const e = byId(D.estoque, id); return e ? N(e.qtd) : 0; };
    const emTransito = {};
    D.pedidos.filter(p => !chegou(p)).forEach(p => (p.itens || []).forEach(i => { if (i.produtoId) emTransito[i.produtoId] = (emTransito[i.produtoId] || 0) + (N(i.qtd) || 1); }));
    const histG = (() => { const ys = D.vendas.map(v => ymOf(v.data)).filter(Boolean).sort(); if (!ys.length) return 0; const a = ys[0], b = ymOf(today()); return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)) + 1; })();
    const L = D.produtos.map(p => {
      const V = D.vendas.filter(v => (v.produtoId === p.id || v.baixaProd === p.id));
      const V90 = V.filter(v => String(v.data) >= desde), q90 = sum(V90, v => N(v.qtd) || 1);
      const marg90 = sum(V90, v => itemEco(D, C, v).mc), fat90 = sum(V90, v => v.total);
      const est = qtdEst(p.id), custoEst = est * N(p.custo), ult = V.map(v => String(v.data)).sort().pop() || '';
      // regularidade mensal (XYZ): coeficiente de variação das quantidades nos últimos 6 meses com histórico
      const nJ = Math.max(1, Math.min(6, histG)), meses = []; for (let i = nJ - 1; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); const ym = d.getFullYear() + '-' + mm2(d.getMonth() + 1); meses.push(sum(V.filter(v => ymOf(v.data) === ym), v => N(v.qtd) || 1)); }
      const primeiro = V.map(v => ymOf(v.data)).sort()[0], nM = meses.length, mu = sum(meses) / nM, sd = Math.sqrt(sum(meses.map(x => (x - mu) ** 2)) / nM), cv = mu ? sd / mu : null;
      const ritmo = q90 / dias; // peças por dia
      const cobertura = est <= 0 ? 0 : ritmo ? est / ritmo : Infinity;
      const alvo = Math.ceil(ritmo * (N(C.leadTime) + N(C.coberturaAlvo)));
      const sugestao = Math.max(0, alvo - est - (emTransito[p.id] || 0));
      return { p, id: p.id, nome: p.nome, med: medP(p), cat: p.cat || '', est, custoEst, q90, fat90, marg90, ult, diasSem: ult ? daysBetween(ult, hoje) : null,
        sellThrough: (q90 + est) ? q90 / (q90 + est) : null, ritmo, cobertura, transito: emTransito[p.id] || 0, sugestao, cv, meses, temHist: !!primeiro };
    });
    // ABC pela margem dos últimos 90 dias
    const tot = sum(L, x => Math.max(0, x.marg90)); let acc = 0;
    L.slice().sort((a, b) => b.marg90 - a.marg90).forEach(x => { acc += Math.max(0, x.marg90); const f = tot ? acc / tot : 1; x.abc = x.marg90 <= 0 ? 'C' : f <= 0.8 ? 'A' : f <= 0.95 ? 'B' : 'C'; });
    const histMeses = histG;
    L.forEach(x => { x.xyz = histMeses < 3 || x.cv == null ? '–' : x.cv < 0.5 ? 'X' : x.cv < 1 ? 'Y' : 'Z'; x.quad = x.abc + x.xyz; x.acao = acaoQuad(x); });
    const custoTotal = sum(L, x => x.custoEst), margTotal = sum(L, x => x.marg90);
    return { L, custoTotal, margTotal, gmroi: custoTotal ? margTotal / custoTotal : null, histMeses, dias };
  }
  function acaoQuad(x) {
    const q = x.abc + x.xyz;
    if (q === 'AX' || q === 'AY') return 'Nunca deixar faltar';
    if (q === 'AZ') return 'Manter pouco e repor rápido';
    if (q[0] === 'B') return 'Repor no ritmo da venda';
    if (q === 'CZ') return 'Sob encomenda ou queima';
    if (x.est && x.diasSem != null && x.diasSem > 60) return 'Parado: promover';
    return x.abc === 'C' ? 'Comprar só sob demanda' : 'Acompanhar';
  }

  /* ---------- 5. venda casada (attach rate) ---------- */
  function attach(D, V) {
    const C = cfg(D), P = pedidos(D, C, V).filter(g => g.cats.has('colchao') || g.cats.has('conj')), n = P.length;
    const tx = k => n ? P.filter(g => [...g.cats].some(c => k(c))).length / n : null;
    return { n, base: tx(c => c === 'base'), cabeceira: tx(c => c === 'cabeceira'), protetor: tx(c => c === 'protetor'), travesseiro: tx(c => /trav/.test(c)) };
  }

  /* ---------- 6. erosão de margem por forma de pagamento ---------- */
  function formaDe(g) {
    const P = g.pags.filter(p => N(p.valor) > 0 && p.forma);
    if (!P.length) { const s = String(g.itens[0].pgto || '').toUpperCase(), m = s.match(/(\d+)\s*X/), n = m ? +m[1] : 0;
      if (/PIX|DINHEIRO/.test(s) && (n || /CART/.test(s))) return 'Misto'; if (n) return n <= 1 ? 'Crédito à vista' : n <= 6 ? 'Crédito 2 a 6x' : 'Crédito 7 a 12x';
      if (/D[ÉE]BITO/.test(s)) return 'Débito'; if (/PIX|DINHEIRO/.test(s)) return 'Pix / dinheiro'; return 'Outros'; }
    const main = P.slice().sort((a, b) => N(b.valor) - N(a.valor))[0], f = String(main.forma || '').toLowerCase(), parc = N(main.parc) || 1;
    if (P.length > 1 && P.some(p => /cred/.test(String(p.forma))) && P.some(p => !/cred/.test(String(p.forma)))) return 'Misto';
    if (/pix|din/.test(f) || main.maqId === 'dinheiro') return 'Pix / dinheiro';
    if (/deb/.test(f)) return 'Débito';
    if (/cred/.test(f)) return parc <= 1 ? 'Crédito à vista' : parc <= 6 ? 'Crédito 2 a 6x' : 'Crédito 7 a 12x';
    return 'Outros';
  }
  function porForma(D, V) {
    const C = cfg(D), M = {};
    pedidos(D, C, V).forEach(g => { const k = formaDe(g), o = M[k] || (M[k] = { k, n: 0, fat: 0, lucro: 0, tx: 0 }); o.n++; o.fat += g.fat; o.lucro += g.lucro; o.tx += g.tx; });
    return Object.values(M).map(o => Object.assign(o, { pm: o.fat ? o.lucro / o.fat : 0, ptx: o.fat ? o.tx / o.fat : 0 })).sort((a, b) => b.fat - a.fat);
  }

  /* ---------- Split Ortobom ---------- */
  function split(D) {
    const C = cfg(D), fs = N(C.splitFabrica) / 100, cred = sum(D.split, x => x.venda) * fs, usado = sum(D.splitped, x => x.valor);
    return { cred, usado, saldo: cred - usado };
  }

  /* ---------- contas abertas (agrupando cartão em fatura) ---------- */
  function contasAbertas(D) {
    const t = today(), o = [];
    D.contas.forEach(c => { const ano = String(c.ano); Object.keys(c.m || {}).forEach(mm => { const ym = ano + '-' + mm; if (ym > t.slice(0, 7) && ym > addD(t, 10).slice(0, 7)) return;
      const x = c.m[mm] || {}, v = N(x.v), p = N(x.p); if (v - p < 0.005 || x.x) return;
      const nx = x.n != null && x.n !== '' ? !!N(x.n) : !!c.seg, mv = new Date(Number(ano), Number(mm) - (nx ? 0 : 1), 1), dia = mv.getFullYear() + '-' + mm2(mv.getMonth() + 1) + '-' + mm2(Math.min(N(x.d) || N(c.venc) || 31, new Date(mv.getFullYear(), mv.getMonth() + 1, 0).getDate())); const card = String(c.cartao || '').trim().toUpperCase();
      if (card) { const k = card + '|' + ym; const ex = o.find(z => z.k === k); if (ex) { ex.v += v - p; ex.n++; return; } o.push({ k, nome: 'Fatura ' + card, dia, v: v - p, n: 1 }); return; }
      o.push({ k: c.id + mm, nome: c.nome, dia, v: v - p, n: 1 }); }); });
    return o.map(x => Object.assign(x, { vencida: x.dia < t, breve: x.dia >= t && x.dia <= addD(t, 7) })).filter(x => x.vencida || x.breve).sort((a, b) => a.dia < b.dia ? -1 : 1);
  }

  /* ---------- 7. Pulso: o que mudou (ranqueado por impacto em R$) ---------- */
  function pulso(D, ym) {
    const C = cfg(D), A = [], t = today(), ymP = prevYM(ym);
    const cur = stats(D, C, vendasMes(D, ym)), ant = stats(D, C, vendasMes(D, ymP)), eq = equilibrio(D, ym);
    // margem
    if (ant.fat && cur.fat && cur.pm < ant.pm - 0.02) A.push({ t: 'bad', ic: 'trending-down', tit: 'Margem caiu ' + Math.round((ant.pm - cur.pm) * 100) + ' pontos', sub: 'de ' + Math.round(ant.pm * 100) + '% para ' + Math.round(cur.pm * 100) + '% sobre o faturamento', imp: (ant.pm - cur.pm) * cur.fat, go: 'vendas' });
    if (ant.fat && cur.fat && cur.pm > ant.pm + 0.02) A.push({ t: 'ok', ic: 'trending-up', tit: 'Margem subiu ' + Math.round((cur.pm - ant.pm) * 100) + ' pontos', sub: 'de ' + Math.round(ant.pm * 100) + '% para ' + Math.round(cur.pm * 100) + '%', imp: (cur.pm - ant.pm) * cur.fat, go: 'vendas' });
    // equilíbrio
    if (eq.pe != null && eq.pass && !eq.atingiu && eq.proj < eq.pe) A.push({ t: 'bad', ic: 'alert-triangle', tit: 'No ritmo atual o mês fecha abaixo do equilíbrio', sub: 'faltam ' + fmtR(eq.pe - eq.proj) + ' para empatar as contas', imp: eq.pe - eq.proj, go: 'pulso' });
    if (eq.atingiu) A.push({ t: 'ok', ic: 'target', tit: 'Ponto de equilíbrio batido', sub: 'daqui pra frente a margem vira lucro', imp: (eq.fat - eq.pe) * eq.mcP, go: 'pulso' });
    // contas
    const CA = contasAbertas(D), venc = CA.filter(x => x.vencida), brev = CA.filter(x => x.breve);
    if (venc.length) A.push({ t: 'bad', ic: 'receipt', tit: venc.length + ' conta' + (venc.length > 1 ? 's vencidas' : ' vencida'), sub: venc.slice(0, 2).map(x => x.nome).join(', '), imp: sum(venc, x => x.v), go: 'v1:contas-' + t.slice(0, 4) });
    if (brev.length) A.push({ t: 'warn', ic: 'calendar', tit: brev.length + ' conta' + (brev.length > 1 ? 's vencem' : ' vence') + ' em 7 dias', sub: brev.slice(0, 2).map(x => x.nome + ' · ' + x.dia.slice(8, 10) + '/' + x.dia.slice(5, 7)).join(', '), imp: sum(brev, x => x.v), go: 'v1:contas-' + t.slice(0, 4) });
    // entregas
    const pend = D.vendas.filter(v => v.sit === 'fornecedor' || v.sit === 'posterior'), atr = pend.filter(v => daysBetween(String(v.data), t) > 7);
    if (pend.length) A.push({ t: atr.length ? 'warn' : 'info', ic: 'truck', tit: pend.length + ' entrega' + (pend.length > 1 ? 's pendentes' : ' pendente'), sub: atr.length ? atr.length + ' há mais de 7 dias' : 'todas dentro do prazo', imp: sum(pend, v => v.total) * 0.05, go: 'v1:vendas' });
    // pedidos atrasados
    const pa = D.pedidos.filter(p => p.prog && p.prog < t && !chegou(p));
    if (pa.length) A.push({ t: 'warn', ic: 'package', tit: pa.length + ' pedido' + (pa.length > 1 ? 's' : '') + ' Ortobom atrasado' + (pa.length > 1 ? 's' : ''), sub: pa.slice(0, 3).map(p => p.numero).join(', '), imp: 0, go: 'v1:pedidos' });
    // estoque
    const ES = estoque(D), rupt = ES.L.filter(x => x.abc === 'A' && x.ritmo > 0 && x.cobertura < N(C.leadTime) && x.sugestao > 0);
    if (rupt.length) A.push({ t: 'bad', ic: 'box-off', tit: rupt.length + (rupt.length > 1 ? ' campeões' : ' campeão') + ' de venda perto de acabar', sub: rupt.slice(0, 3).map(x => x.nome + (x.med ? ' ' + x.med : '')).join(', '), imp: sum(rupt, x => x.marg90 / 90 * N(C.leadTime)), go: 'estoque' });
    const par = ES.L.filter(x => x.est > 0 && x.diasSem != null && x.diasSem > 60);
    if (par.length) A.push({ t: 'warn', ic: 'clock', tit: par.length + ' produto' + (par.length > 1 ? 's parados' : ' parado') + ' há mais de 60 dias', sub: fmtR(sum(par, x => x.custoEst)) + ' de custo parado no estoque', imp: sum(par, x => x.custoEst) * 0.1, go: 'estoque' });
    // split
    const S = split(D); if (S.saldo < 0) A.push({ t: 'bad', ic: 'arrows-split', tit: 'Saldo do Split negativo', sub: fmtR(S.saldo), imp: -S.saldo, go: 'v1:split' });
    // ticket colchão+base
    if (ant.tkCB && cur.tkCB && Math.abs(cur.tkCB - ant.tkCB) / ant.tkCB > 0.1) A.push({ t: cur.tkCB > ant.tkCB ? 'ok' : 'warn', ic: 'bed', tit: 'Ticket de colchão e base ' + (cur.tkCB > ant.tkCB ? 'subiu' : 'caiu') + ' ' + Math.round(Math.abs(cur.tkCB / ant.tkCB - 1) * 100) + '%', sub: fmtR(ant.tkCB) + ' → ' + fmtR(cur.tkCB), imp: Math.abs(cur.tkCB - ant.tkCB) * cur.pedCB, go: 'vendas' });
    const ord = { bad: 0, warn: 1, info: 2, ok: 3 };
    return A.sort((a, b) => (ord[a.t] - ord[b.t]) || (N(b.imp) - N(a.imp)));
  }
  const fmtR = v => 'R$ ' + N(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  /* ---------- 8. simulador "e se" ---------- */
  function simular(D, ym, s) {
    const d = dre(D, ym), C = cfg(D); s = Object.assign({ desconto: 0, pixShare: null, reajuste: 0 }, s || {});
    const fatBase = d.fat * (1 + s.reajuste / 100) * (1 - s.desconto / 100);
    let txP = d.fat ? d.tx / d.fat : 0; if (s.pixShare != null) { const V = vendasMes(D, ym), F = porForma(D, V), cart = F.filter(f => /Cr|Mist|Déb/.test(f.k)), fc = sum(cart, f => f.fat); const txCart = fc ? sum(cart, f => f.tx) / fc : 0; txP = txCart * (1 - s.pixShare / 100); }
    const imp = fatBase * (impOn(C, ym + '-01') ? N(C.impostos) / 100 : 0), tx = fatBase * txP, cmv = d.cmv;
    const mc = fatBase - imp - tx - d.com - cmv - d.fr - d.ou, lop = mc - d.var - d.fixa;
    return { fat: fatBase, imp, tx, cmv, mc, lop, delta: lop - d.lop };
  }

  /* ---------- séries para gráficos ---------- */
  function serieDiaria(D, ym) {
    const a = +ym.slice(0, 4), m = +ym.slice(5, 7), n = new Date(a, m, 0).getDate(), V = vendasMes(D, ym), o = [];
    let acc = 0; for (let d = 1; d <= n; d++) { const k = ym + '-' + mm2(d), v = sum(V.filter(x => String(x.data).slice(0, 10) === k), x => x.total); acc += v; o.push({ d, k, v, acc }); }
    return o;
  }
  function serieMensal(D, nMeses) { const o = [], t = new Date(); for (let i = nMeses - 1; i >= 0; i--) { const d = new Date(t.getFullYear(), t.getMonth() - i, 1), ym = d.getFullYear() + '-' + mm2(d.getMonth() + 1), x = dre(D, ym); o.push({ ym, fat: x.fat, lop: x.lop, mc: x.mc }); } return o; }

  G.BC = { medP, chegou, formaDe, cfg, itemEco, pedidos, stats, vendasMes, dre, equilibrio, estoque, attach, porForma, split, contasAbertas, pulso, simular, serieDiaria, serieMensal, catDe, grupoCat, ehCB, diasLoja, prevYM, today, addD, daysBetween, sum, mm2, r2 };
})(typeof window !== 'undefined' ? window : globalThis);
