/* =====================================================================
   BIG COLCHÕES 2027 · app.js — interface (somente leitura nesta etapa)
   Mesmos dados e mesmo login do sistema atual (mesmo endereço).
   ===================================================================== */
(function () {
  'use strict';
  const B = window.BC;
  const SUPABASE_URL = 'https://miwsvsrbwwucicruhlrj.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pd3N2c3Jid3d1Y2ljcnVobHJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ0OTQ5NjAsImV4cCI6MjExMDA3MDk2MH0.Po5C7b-SNwImqoyc_5nqK0TTppxCQHcBA0TO7DOKMt8';
  const COLS = ['vendas', 'produtos', 'estoque', 'pedidos', 'split', 'splitped', 'contas', 'diversos', 'cfg', 'maquininhas'];
  const V1 = '../';
  const $ = s => document.querySelector(s);
  const root = $('#root');
  const N = x => Number(x) || 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tc = s => String(s || '').toLowerCase().replace(/(^|\s|\/|-)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E)\b/g, w => w.toLowerCase());
  const semAc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const brl = v => 'R$ ' + N(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const brl0 = v => 'R$ ' + Math.round(N(v)).toLocaleString('pt-BR');
  const pct = (v, d) => (N(v) * 100).toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) + '%';
  const nbr = (v, d) => N(v).toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const dte = d => d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) : '';
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mesNome = ym => MES[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4);
  const nextYM = ym => { const a = +ym.slice(0, 4), m = +ym.slice(5, 7); return m === 12 ? (a + 1) + '-01' : a + '-' + B.mm2(m + 1); };

  /* ---------- ícones (traço, 24×24) ---------- */
  const IC = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    pulso: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    estoque: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    vendas: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
    financeiro: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><circle cx="16" cy="14" r="1.4"/>',
    contas: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 2 2V2l-2 2-3-2-3 2-3-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    pedidos: '<path d="M1 4h13v12H1zM14 9h4l4 4v3h-8"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',
    split: '<path d="M16 3h5v5M8 3H3v5M21 3l-7.5 7.5V21M3 3l7.5 7.5"/>',
    tabela: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    ext: '<path d="M7 17 17 7M7 7h10v10"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    'trending-up': '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    'trending-down': '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    'alert-triangle': '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 2 2V2l-2 2-3-2-3 2-3-2-3 2z"/><path d="M8 8h8M8 12h8"/>',
    truck: '<path d="M1 4h13v12H1zM14 9h4l4 4v3h-8"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',
    package: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    'box-off': '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="m9 10 6 6M15 10l-6 6"/>',
    'arrows-split': '<path d="M16 3h5v5M8 3H3v5M21 3l-7.5 7.5V21M3 3l7.5 7.5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
  };
  const ic = (k, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (IC[k] || IC.grid) + '</svg>';

  /* ---------- estado ---------- */
  const S = { D: null, ym: B.today().slice(0, 7), hero: 'lucro', page: 'app', appR: 'resumo', user: null, estF: '', estQ: '', sim: { desconto: 0, reajuste: 0, pixShare: null } };
  try { const h = localStorage.getItem('bc2-hero'); if (h) S.hero = h; } catch (e) { }
  let sb = null;

  /* ---------- tema ---------- */
  const temaAtual = () => { try { return localStorage.getItem('bc2-tema') || 'auto'; } catch (e) { return 'auto'; } };
  function aplicaTema(m) {
    guarda('bc2-tema', m);
    const d = m === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : m;
    document.documentElement.setAttribute('data-theme', d); pintaCor(); repinta();
  }
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  /* cores: 'ouro' (preto e dourado), 'verde' (verde e champanhe) e as paletas do sistema antigo. Sem escolha: escuro = ouro, claro = verde */
  const CORES = [['verde', 'Verde e champanhe', '#153B2C', '#C5A66A'], ['ouro', 'Preto e dourado', '#0A0A0B', '#D4AF37'],
    ['cafe', 'Café e dourado', '#241D10', '#D3A03A'], ['azul', 'Azul', '#0F1B2D', '#3B7DD8'], ['menta', 'Verde', '#10241A', '#2F9E62'], ['turquesa', 'Turquesa', '#0D2422', '#14998D'], ['vinho', 'Vinho', '#2A0F17', '#B33A55'], ['roxo', 'Roxo', '#1B1230', '#7A4FD0'], ['grafite', 'Grafite e laranja', '#1D1F22', '#E07A2E']];
  const corSalva = () => { try { const c = localStorage.getItem('bc2-cor'); return CORES.some(x => x[0] === c) ? c : null; } catch (e) { return null; } };
  const corEf = () => document.documentElement.getAttribute('data-cor');
  function pintaCor(c) {
    const h = document.documentElement; h.setAttribute('data-cor', c || corSalva() || (h.getAttribute('data-theme') === 'dark' ? 'ouro' : 'verde'));
    const bg = getComputedStyle(h).getPropertyValue('--bg').trim(); document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', bg));
  }
  function aplicaCor(c) { guarda('bc2-cor', c); pintaCor(c); repinta(); }
  /* troca as cores sem redesenhar a tela: nada do que estiver sendo digitado se perde (inclusive dentro dos módulos) */
  function repinta() {
    if (!S.D) return; const f = $('#v1f');
    if (f) { try { const w = f.contentWindow, t = temaEf(); w.document.documentElement.dataset.cor = corEf(); if (w.aplicaTema) { w.EMBT = t === 'dark' ? 'escuro' : 'claro'; w.aplicaTema(); } f.dataset.t = t + corEf(); } catch (e) { } }
    if (S.page === 'config' && !S.cfgEdit) render();
  }
  /* aparência igual em todos os aparelhos: fica no banco (cfg/aparencia); o localStorage é só a cópia para abrir já na cor certa */
  let apTs = '', apSalvando = 0;
  async function salvaAparencia() {
    const data = { cor: corSalva(), tema: temaAtual(), hero: S.hero, ts: new Date().toISOString() }; apTs = data.ts;
    if (!sb) return; apSalvando++;
    try { const { error } = await sb.from('docs').upsert({ colecao: 'cfg', id: 'aparencia', data, updated_at: data.ts, updated_by: S.user && S.user.email }); if (error) throw error; }
    catch (e) { toast('Mudou só neste aparelho: não consegui salvar para os outros.', true); }
    finally { apSalvando--; }
  }
  function recebeAparencia(a) {
    if (!a || apSalvando || !a.ts || a.ts === apTs) return; apTs = a.ts;
    if (CORES.some(x => x[0] === a.cor) && a.cor !== corSalva()) aplicaCor(a.cor);
    if (['auto', 'dark', 'light'].includes(a.tema) && a.tema !== temaAtual()) aplicaTema(a.tema);
    if (['lucro', 'fat'].includes(a.hero) && a.hero !== S.hero) { S.hero = a.hero; guarda('bc2-hero', a.hero); if (S.D && (S.page === 'pulso' || (S.page === 'config' && !S.cfgEdit)) && !$('#sheet.on') && !$('#cmd.on')) render(); }
  }
  async function buscaAparencia() {
    if (!sb || document.hidden) return;
    try { const { data } = await sb.from('docs').select('data').eq('colecao', 'cfg').eq('id', 'aparencia').maybeSingle(); if (data) recebeAparencia(data.data); } catch (e) { }
  }
  function ligaAparencia() {
    if (!sb) return;
    try { sb.channel('aparencia').on('postgres_changes', { event: '*', schema: 'public', table: 'docs', filter: 'id=eq.aparencia' }, p => { if (p.new && p.new.colecao === 'cfg') recebeAparencia(p.new.data); }).subscribe(); } catch (e) { }
    document.addEventListener('visibilitychange', buscaAparencia); window.addEventListener('online', buscaAparencia); setInterval(buscaAparencia, 120000);
  }
  pintaCor();
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (temaAtual() === 'auto') aplicaTema('auto'); });

  /* ---------- dados ---------- */
  async function carregaCol(col) {
    const out = []; const step = 1000;
    for (let from = 0; ; from += step) {
      const { data, error } = await sb.from('docs').select('id,data').eq('colecao', col).range(from, from + step - 1);
      if (error) throw error;
      data.forEach(r => out.push(Object.assign({}, r.data, { id: r.id })));
      if (data.length < step) break;
    }
    return out;
  }
  async function carregaTudo() {
    const D = {}; const L = await Promise.all(COLS.map(carregaCol)); COLS.forEach((c, i) => D[c] = L[i]); return D;
  }

  /* versão: o navegador guarda a página por até 10 min. Ao abrir, confere se saiu versão nova e já troca.
     A cada publicação (v2 ou index.html da raiz), aumentar o número em app.js?v= no v2/index.html. */
  const VER = +(((document.querySelector('script[src*="app.js?v="]') || {}).src || '').match(/v=(\d+)/) || [])[1] || 0;
  async function confereVersao() {
    try {
      const t = await (await fetch(location.pathname, { cache: 'no-store' })).text(), n = +(t.match(/app\.js\?v=(\d+)/) || [])[1] || 0;
      if (n > VER && sessionStorage.getItem('bc2-ver') !== String(n)) { sessionStorage.setItem('bc2-ver', String(n)); sessionStorage.setItem('bc2-fica', '1'); location.replace(location.pathname + '?n=' + n + location.hash); }
    } catch (e) { }
  }

  /* ---------- entrada ---------- */
  async function boot() {
    if (window.__BC_SEED__) { S.D = window.__BC_SEED__; S.user = { email: 'teste' }; return start(); }
    gate('<div class="spin"></div><p>Abrindo…</p>');
    if (!window.supabase) return gate('<h1>Sem conexão</h1><p>Não consegui carregar o acesso ao banco. Confira a internet e recarregue.</p>');
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true } });
    const h0 = location.hash || '';
    if (/type=recovery/.test(h0)) {
      let s = null; for (let i = 0; i < 20 && !s; i++) { const r = await sb.auth.getSession(); s = r.data && r.data.session; if (!s) await new Promise(k => setTimeout(k, 250)); }
      history.replaceState(null, '', location.pathname + '#pulso'); return s ? senhaNova(s) : login('O link expirou. Peça outro em “Esqueci minha senha”.');
    }
    if (/error_code=|error=/.test(h0)) { history.replaceState(null, '', location.pathname + '#pulso'); return login('O link expirou ou já foi usado. Peça outro em “Esqueci minha senha”.'); }
    const { data } = await sb.auth.getSession();
    if (!data || !data.session) return login();
    S.user = data.session.user; await abrir();
  }
  async function abrir() {
    gate('<div class="spin"></div><p>Carregando os números da loja…</p>');
    try { S.D = await carregaTudo(); } catch (e) { return gate('<h1>Não consegui ler os dados</h1><p>' + esc(e.message || e) + '</p><button class="pbtn" onclick="location.reload()">Tentar de novo</button>'); }
    start();
  }
  function gate(inner) { root.innerHTML = '<div class="gate"><div class="glass"><img src="logo.png" alt="">' + inner + '</div></div>'; }
  function login(msg) {
    gate('<h1>Big Colchões 2027</h1><p>Entre com o mesmo e-mail e senha do sistema.</p>'
      + '<form id="lf"><input id="le" type="email" autocomplete="username" placeholder="E-mail"><input id="lp" type="password" autocomplete="current-password" placeholder="Senha"><button class="pbtn" type="submit">Entrar</button><button class="lk" type="button" id="lesq">Esqueci minha senha</button><div class="err" role="status">' + esc(msg || '') + '</div></form>');
    $('#lesq').onclick = async () => { const em = $('#le').value.trim(), er = $('.gate .err'); er.classList.remove('bom'); if (!em) { er.textContent = 'Digite seu e-mail acima e toque de novo.'; $('#le').focus(); return; }
      er.textContent = 'Enviando…'; const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + '/' });
      er.textContent = error ? 'Não consegui enviar agora. Tente de novo em alguns minutos.' : 'Pronto. Se esse e-mail tiver acesso, chega um link para criar a senha nova. Veja também o spam.'; er.classList.toggle('bom', !error); };
    $('#lf').onsubmit = async e => { e.preventDefault(); const { data, error } = await sb.auth.signInWithPassword({ email: $('#le').value.trim(), password: $('#lp').value });
      if (error) return login('E-mail ou senha não conferem.'); S.user = data.user; abrir(); };
  }
  function senhaNova(ses) {
    gate('<h1>Criar senha nova</h1><p>Escolha a sua nova senha.</p><form id="lf"><input id="n1" type="password" minlength="6" required autocomplete="new-password" placeholder="Nova senha"><input id="n2" type="password" minlength="6" required autocomplete="new-password" placeholder="Repita a nova senha"><button class="pbtn" type="submit">Salvar e entrar</button><div class="err" role="status"></div></form>');
    $('#lf').onsubmit = async e => { e.preventDefault(); const er = $('.gate .err'); if ($('#n1').value !== $('#n2').value) { er.textContent = 'As duas senhas não são iguais.'; return; }
      const { data, error } = await sb.auth.updateUser({ password: $('#n1').value }); if (error) { er.textContent = /same|different/i.test(error.message) ? 'A nova senha precisa ser diferente da atual.' : 'Não consegui salvar. Tente de novo.'; return; }
      S.user = (data && data.user) || ses.user; abrir(); };
  }
  function start() {
    recebeAparencia(S.D.cfg.find(x => x.id === 'aparencia')); ligaAparencia();
    /* abre sempre no Resumo (pedido do Iago); só recarregar a página mantém a tela em que ele estava */
    let fica = false; try { fica = sessionStorage.getItem('bc2-fica') === '1'; sessionStorage.removeItem('bc2-fica'); const nv = performance.getEntriesByType('navigation')[0]; if (nv && nv.type === 'reload') fica = true; } catch (e) {}
    if (!fica) history.replaceState(null, '', '#app/resumo');
    const h = (location.hash || '').slice(1); if (PAGES.includes(h)) S.page = h; else if (h.startsWith('app/')) { S.page = 'app'; S.appR = h.slice(4) || 'resumo'; }
    render();
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1) || 'app/resumo'; if (h.startsWith('app/')) { const r = h.slice(4) || 'vendas'; if (/^perfil/.test(r)) return go('config'); if (S.page !== 'app' || r !== S.appR) abreApp(r); return; } if (h !== S.page && PAGES.includes(h)) { S.page = h; render(); window.scrollTo({ top: 0 }); } });
  }

  /* ---------- casca ---------- */
  const CT = 'contas-' + B.today().slice(0, 4);
  // [ícone, nome, rota do módulo, descrição, grupo]
  const MODS = [
    ['grid', 'Resumo', 'resumo', 'Entregas, contas e vendas', ''],
    ['vendas', 'Vendas', 'vendas', 'Lançar e consultar', 'Loja'], ['tabela', 'Tabela e kits', 'tabela', 'Preços da loja', 'Loja'],
    ['user', 'Cadastro', 'cadastro', 'Produtos e custos', 'Loja'], ['package', 'Estoque e entradas', 'estoque', 'Saldo e movimentos', 'Loja'],
    ['truck', 'Assistências', 'assist', 'Trocas e garantia', 'Loja'],
    ['pedidos', 'Pedidos Ortobom', 'pedidos', 'Compras e chegadas', 'Compras'], ['trending-up', 'Aumento de custo', 'custos', 'Reajustes da fábrica', 'Compras'],
    ['tabela', 'Preços avulsos', 'avulsos', 'Itens fora da tabela', 'Compras'], ['split', 'Split Ortobom', 'split', 'Crédito e saldo', 'Compras'],
    ['financeiro', 'Financeiro', 'financeiro', 'DRE e índices', 'Dinheiro'], ['contas', 'Contas a pagar', CT, 'Vencimentos e dívidas', 'Dinheiro'],
    ['receipt', 'Custos diversos', 'diversos', 'Gastos do dia a dia', 'Dinheiro']
  ];
  const PAGES = ['pulso', 'estoque', 'config'];
  const appBase = r => String(r || '').split('-')[0];
  const modDe = r => MODS.find(m => appBase(m[2]) === appBase(r));
  const temaEf = () => document.documentElement.getAttribute('data-theme');
  function titulo() { if (S.page === 'app') { const m = modDe(S.appR); return m ? m[1] : 'Big Colchões'; } return { estoque: 'Estoque inteligente', config: 'Configurações' }[S.page] || 'Pulso'; }
  /* menu: ordem e itens escondidos em cfg/menu27 {ord:[ids e '#Grupo'], oc:[ids]} */
  const NAVX = { pulso: ['pulso', 'Pulso'], estoqueint: ['estoque', 'Estoque inteligente'] };
  const navId = m => appBase(m[2]);
  const NAVD = () => { const o = [navId(MODS[0]), 'pulso', 'estoqueint']; let g = ''; MODS.slice(1).forEach(m => { if (m[4] !== g) { g = m[4]; o.push('#' + g); } o.push(navId(m)); }); return o; };
  const cfgDoc = id => S.D.cfg.find(x => x.id === id) || {};
  function menuEst(src) {
    const c = src || cfgDoc('menu27'), d = NAVD(), o = (c.ord || []).filter((k, n, a) => d.includes(k) && a.indexOf(k) === n);
    if (!o.length) return { ord: d, oc: c.oc || [] };
    d.forEach((k, n) => { if (!o.includes(k)) { const ant = d.slice(0, n).reverse().find(x => o.includes(x)); o.splice(ant ? o.indexOf(ant) + 1 : 0, 0, k); } });
    return { ord: o, oc: c.oc || [] };
  }
  const navNome = k => NAVX[k] ? NAVX[k][1] : (MODS.find(m => navId(m) === k) || [])[1];
  const navIc = k => NAVX[k] ? NAVX[k][0] : (MODS.find(m => navId(m) === k) || [])[0];
  function navLinks() {
    const E = menuEst(); let h = '', grp = null;
    E.ord.forEach(k => {
      if (k[0] === '#') { grp = k.slice(1); return; } if (E.oc.includes(k)) return;
      if (grp) { h += '<div class="sec">' + grp + '</div>'; grp = null; }
      if (NAVX[k]) { const pg = k === 'pulso' ? 'pulso' : 'estoque'; h += '<a href="#' + pg + '" class="' + (S.page === pg ? 'on' : '') + '" data-page="' + pg + '">' + ic(NAVX[k][0]) + NAVX[k][1] + '</a>'; }
      else { const m = MODS.find(x => navId(x) === k); h += '<a href="#app/' + m[2] + '" data-app="' + m[2] + '" class="' + (S.page === 'app' && appBase(S.appR) === k ? 'on' : '') + '">' + ic(m[0]) + m[1] + '</a>'; }
    });
    return h;
  }
  function shell(body) {
    const nome = esc(((S.D.cfg.find(x => x.id === 'loja') || {}).dono) || 'Iago'), app = S.page === 'app';
    return '<div class="app' + (app ? ' isapp' : '') + '"><aside class="rail"><div class="glass">'
      + '<div class="brand"><img src="' + esc(cfgDoc('loja').logo || 'logo.png') + '" alt=""><div><b>' + esc(cfgDoc('loja').nome || 'Big Colchões') + '</b><small>Gestão 2027</small></div></div>'
      + '<nav class="nav" id="rnav">' + navLinks() + '</nav>'
      + '<div class="foot"><nav class="nav"><a href="#config" class="' + (S.page === 'config' ? 'on' : '') + '" data-page="config">' + ic('gear') + 'Configurações</a></nav>'
      + '<div class="who"><span>' + nome + '</span>' + (sb ? '<button data-sair>Sair</button>' : '') + '</div></div>'
      + '</div></aside><main>'
      + '<header class="top glass"><h1 id="ttl">' + esc(titulo()) + ' <span>· Big Colchões</span></h1>'
      + (app ? '<span class="sp"></span>' : '<div class="mpick"><button data-mes="-1" aria-label="Mês anterior">' + ic('left') + '</button><span>' + mesNome(S.ym) + '</span><button data-mes="1" aria-label="Próximo mês"' + (S.ym >= B.today().slice(0, 7) ? ' disabled style="opacity:.3"' : '') + '>' + ic('right') + '</button></div>')
      + '<button class="kbtn" data-cmd>' + ic('search') + '<span class="t">Buscar produto, cliente, tela…</span><kbd>⌘K</kbd></button>'
      + '<a class="pbtn" href="#app/vendas-lancar" data-app="vendas-lancar">' + ic('plus') + '<span class="t">Nova venda</span></a></header>'
      + body + '</main></div>'
      + '<nav class="tabbar glass" id="tbar">' + tabbar() + '</nav>'
      + '<div class="scrim" id="scrim"></div><aside class="sheet glass" id="sheet" aria-modal="true" role="dialog"></aside>'
      + '<div class="cmd glass" id="cmd" role="dialog" aria-label="Busca"><input id="cmdq" placeholder="Buscar produto, cliente, tela ou ação…" autocomplete="off"><ul id="cmdl"></ul></div>';
  }
  function tabbar() {
    const on = k => (k === S.page || (S.page === 'app' && appBase(S.appR) === k)) ? 'on' : '';
    return [['resumo', 'Resumo', 'grid', '#app/resumo', 'resumo'], ['vendas', 'Vendas', 'vendas', '#app/vendas', 'vendas'], ['estoque', 'Estoque', 'estoque', '#estoque', ''], ['contas', 'Contas', 'contas', '#app/' + CT, CT]]
      .map(x => '<a href="' + x[3] + '"' + (x[4] ? ' data-app="' + x[4] + '"' : ' data-page="' + x[0] + '"') + ' class="' + on(x[0]) + '">' + ic(x[2]) + x[1] + '</a>').join('') + '<a data-sheet="menu" class="' + (S.page === 'config' || S.page === 'pulso' || (S.page === 'app' && !['resumo', 'vendas', 'contas'].includes(appBase(S.appR))) ? 'on' : '') + '">' + ic('menu') + 'Menu</a>';
  }
  function pageApp() { return '<div class="appwrap glass"><iframe id="v1f" title="' + esc(titulo()) + '" src="' + V1 + '?embed=1&t=' + temaEf() + '&c=' + corEf() + '&n=' + VER + '#' + esc(S.appR) + '"></iframe></div>'; }
  /* troca de módulo sem recarregar a tela */
  function abreApp(r) {
    closeSheet(); closeCmd(); S.appR = r;
    const f = $('#v1f');
    if (S.page === 'app' && f && f.dataset.t === temaEf() + corEf()) { try { f.contentWindow.location.hash = r; } catch (e) { f.src = V1 + '?embed=1&t=' + temaEf() + '&c=' + corEf() + '&n=' + VER + '#' + r; } marcaNav(); }
    else { S.page = 'app'; render(); }
    if (location.hash !== '#app/' + r) history.replaceState(null, '', '#app/' + r);
  }
  function marcaNav() {
    const n = $('#rnav'); if (n) n.innerHTML = navLinks(); const t = $('#tbar'); if (t) t.innerHTML = tabbar();
    const h = $('#ttl'); if (h) h.innerHTML = esc(titulo()) + ' <span>· Big Colchões</span>';
  }
  function ligaFrame() {
    const f = $('#v1f'); if (!f) return; f.dataset.t = temaEf() + corEf();
    f.addEventListener('load', () => { try { const w = f.contentWindow; if (S.quadros) { S.quadros = false; w.document.body.classList.add('edit'); if (w.render) w.render(); } const sync = () => { const r = (w.location.hash || '#resumo').slice(1); if (/^perfil/.test(r)) { go('config'); return; } if (r && r !== S.appR) { S.appR = r; history.replaceState(null, '', '#app/' + r); marcaNav(); } };
      w.addEventListener('hashchange', sync); sync();
      w.document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); e.stopPropagation(); openCmd(); } }, true);
      // links do sistema antigo que apontam para a v2 abrem aqui fora
      w.document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="v2/"]'); if (a) { e.preventDefault(); location.hash = 'pulso'; } }, true);
    } catch (e) { } });
  }
  let pgAnt = '';
  function render() {
    // mesma tela: mantém a posição (o Safari volta ao topo ao remontar) e não repete a animação de entrada
    const pk = S.page + '|' + (S.appR || ''), mesma = pgAnt === pk, X = window.scrollX, Y = window.scrollY; pgAnt = pk;
    root.classList.toggle('quieto', mesma); if (mesma) root.style.minHeight = root.offsetHeight + 'px';
    root.innerHTML = shell(S.page === 'estoque' ? pageEstoque() : S.page === 'config' ? pageConfig() : S.page === 'app' ? pageApp() : pagePulso());
    if (S.page === 'app') ligaFrame();
    { const ct = root.querySelector('.cft'), on = ct && ct.querySelector('.on'); if (on) ct.scrollLeft = on.offsetLeft - ct.offsetLeft - (ct.clientWidth - on.offsetWidth) / 2; }
    if (mesma) { void root.offsetHeight; window.scrollTo(X, Y); root.style.minHeight = ''; void root.offsetHeight; if (window.scrollY !== Y) window.scrollTo(X, Y); }
    if (S.scrollTo) { const el = $(S.scrollTo); S.scrollTo = null; if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
    const tiles = root.querySelectorAll('.tile'); tiles.forEach((t, i) => t.style.animationDelay = (i * 45) + 'ms');
    requestAnimationFrame(() => root.querySelectorAll('[data-w]').forEach(el => el.style.width = el.dataset.w));
  }


  /* ---------- PULSO ---------- */
  function saudacao() { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
  function pagePulso() {
    const D = S.D, C = B.cfg(D), ym = S.ym, ymP = B.prevYM(ym), corrente = ym === B.today().slice(0, 7);
    const d = B.dre(D, ym), dP = B.dre(D, ymP), eq = B.equilibrio(D, ym);
    const st = B.stats(D, C, B.vendasMes(D, ym)), stP = B.stats(D, C, B.vendasMes(D, ymP));
    const ser = B.serieDiaria(D, ym), serP = B.serieDiaria(D, ymP), hoje = +B.today().slice(8, 10);
    const ate = corrente ? hoje : ser.length; const pAte = (serP[Math.min(ate, serP.length) - 1] || { acc: 0 }).acc;
    const nome = esc(((D.cfg.find(x => x.id === 'loja') || {}).dono) || 'Iago');
    const A = B.pulso(D, ym);
    const bad = A.filter(a => a.t === 'bad').length;
    let h = '<section class="hello"><div><h2>' + saudacao() + ', ' + nome + '.</h2><p>' + (corrente ? (bad ? bad + (bad > 1 ? ' pontos pedem' : ' ponto pede') + ' atenção hoje.' : 'Nada urgente hoje. Veja como o mês está andando.') : 'Fechamento de ' + mesNome(ym) + '.') + '</p></div>'
      + '<span class="live"><i></i>Dados ao vivo do sistema</span></section><div class="bento">';

    /* 1. número estrela */
    const isL = S.hero === 'lucro', val = isL ? d.lop : d.fat;
    const ref = isL ? null : pAte;
    const ip = Math.floor(Math.abs(val)), cts = Math.round((Math.abs(val) - ip) * 100);
    let dl = '';
    if (isL) {
      dl = '<span class="chip ' + (d.lop >= 0 ? 'ok' : 'bad') + '">' + pct(d.lopP, 1) + ' do faturamento</span><span>' + (corrente && eq.pass ? 'projeção do mês: <b>' + brl0(eq.projLop) + '</b>' : mesNome(ymP).split(' ')[0] + ' fechou em <b>' + brl0(dP.lop) + '</b>') + '</span>';
    } else {
      const v = ref ? val / ref - 1 : null;
      dl = (v != null ? '<span class="chip ' + (v >= 0 ? 'ok' : 'bad') + '">' + (v >= 0 ? '▲ ' : '▼ ') + pct(Math.abs(v)) + '</span>' : '') + '<span>contra ' + brl0(ref) + ' em ' + mesNome(ymP).split(' ')[0] + (corrente ? ' até o dia ' + ate : '') + '</span>' + (corrente && eq.pass ? '<span>· projeção <b>' + brl0(eq.proj) + '</b></span>' : '');
    }
    h += '<article class="tile glass star c8"><div class="th">' + ic('pulso', 'ic') + '<h3>' + (isL ? 'Lucro<span class="h3m"> operacional</span>' : 'Faturamento') + '<span class="h3m"> · ' + MES[+ym.slice(5, 7) - 1] + '</span></h3><div class="sp tog"><button data-hero="lucro" class="' + (isL ? 'on' : '') + '">Lucro</button><button data-hero="fat" class="' + (!isL ? 'on' : '') + '">Faturamento</button></div></div>'
      + '<div class="big num click"' + (isL ? ' data-sheet="dre"' : ' data-go="vendas"') + ' role="button" tabindex="0"><span class="cur">R$</span>' + (val < 0 ? '−' : '') + ip.toLocaleString('pt-BR') + '<span class="cts">,' + String(cts).padStart(2, '0') + '</span></div>'
      + '<div class="delta">' + dl + '</div>'
      + '<div class="area">' + areaChart(ser, serP, eq.pe, corrente ? hoje : 99) + '<div class="legend"><span><i></i>Faturamento acumulado</span><span><i class="p"></i>' + esc(MES[+ymP.slice(5, 7) - 1]) + '</span>' + (eq.pe ? '<span><i style="background:var(--tx3);height:1px"></i>Ponto de equilíbrio</span>' : '') + '</div></div></article>';

    /* 2. termômetro do ponto de equilíbrio */
    if (eq.pe) {
      const max = Math.max(eq.pe, eq.proj, eq.fat) * 1.08, w = x => Math.min(100, x / max * 100).toFixed(2) + '%';
      h += '<article class="tile glass therm c4 click" data-sheet="pe"><div class="th">' + ic('target', 'ic') + '<h3>Ponto de equilíbrio</h3><span class="sp chip ' + (eq.atingiu ? 'ok' : corrente && eq.proj >= eq.pe ? 'gold' : 'warn') + '">' + (eq.atingiu ? 'batido' : corrente && eq.proj >= eq.pe ? 'no ritmo' : 'abaixo') + '</span></div>'
        + '<div class="pe num">' + brl0(eq.pe) + '</div><div class="lab">é o que precisa vender no mês para pagar custos fixos e pró-labore</div>'
        + '<div class="bar"><div class="pj" style="left:0;width:' + w(eq.proj || eq.fat) + '"></div><div class="f" style="width:0" data-w="' + w(eq.fat) + '"></div><div class="mk" style="left:' + w(eq.pe) + '"><b>EMPATE</b></div></div>'
        + '<div class="scale"><span>vendido ' + brl0(eq.fat) + '</span><span>' + pct(eq.pct) + ' da meta</span></div>'
        + '<div class="facts"><div class="fact"><small>' + (eq.atingiu ? 'Empatou em' : 'Deve empatar em') + '</small><b>' + (eq.diaPE ? 'dia ' + eq.diaPE : (corrente ? 'fora do ritmo' : 'não empatou')) + '</b></div>'
        + '<div class="fact"><small>Dias de loja</small><b>' + (corrente ? eq.pass + ' de ' + eq.tot : eq.tot) + '</b></div>'
        + '<div class="fact"><small>Média por dia</small><b>' + brl0(eq.med) + '</b></div>'
        + '<div class="fact"><small>Margem de contribuição</small><b>' + pct(eq.mcP) + '</b></div></div></article>';
    } else h += '<article class="tile glass c4"><div class="th">' + ic('target', 'ic') + '<h3>Ponto de equilíbrio</h3></div><p class="empty">Sem custos fixos lançados neste mês para calcular.</p></article>';

    /* 3. alertas */
    h += '<article class="tile glass c5"><div class="th">' + ic('alert-triangle', 'ic') + '<h3>O que mudou</h3><span class="sp chip">' + A.length + '</span></div><div class="alerts">'
      + (A.length ? A.slice(0, 5).map((a, i) => '<div class="al ' + a.t + '" data-go="' + esc(a.go) + '" data-ai="' + i + '"><div class="dot">' + ic(a.ic) + '</div><div><b>' + esc(a.tit) + '</b><span>' + esc(a.sub) + '</span></div>' + (a.imp > 1 ? '<em>' + brl0(a.imp) + '</em>' : '') + '</div>').join('') : '<p class="empty">Tudo em ordem.</p>')
      + (A.length > 5 ? '<button class="chip" data-sheet="alertas" style="align-self:flex-start;margin-top:4px">ver mais ' + (A.length - 5) + '</button>' : '') + '</div></article>';

    /* 4. DRE em cascata */
    const mx = Math.max(d.fat, 1); let run = 0;
    const rows = d.cascata.map(r => { let l, w; if (r.t) { l = 0; w = Math.max(0, r.v); run = r.v; } else { w = Math.abs(r.v); run -= w; l = Math.max(0, run); }
      return '<div class="r ' + (r.t || 'neg') + '"><span class="k">' + esc(r.k) + '</span><span class="t"><i style="left:' + (l / mx * 100).toFixed(2) + '%;width:' + (w / mx * 100).toFixed(2) + '%"></i></span><span class="v num">' + (r.t ? brl(r.v) : '− ' + brl(Math.abs(r.v))) + '</span></div>' + (r.t === 'sub' ? '<div class="sep"></div>' : ''); }).join('');
    h += '<article class="tile glass c7 click" data-sheet="dre"><div class="th">' + ic('layers', 'ic') + '<h3>Para onde foi cada real</h3><span class="sp chip gold">' + pct(d.lopP, 1) + ' de lucro</span></div><div class="wf">' + rows + '</div>'
      + (d.pro ? '<p class="note" style="margin-top:14px">Pró-labore do mês: ' + brl(d.pro) + ' · depois dele sobram <b>' + brl(d.res) + '</b>.</p>' : '') + '</article>';

    /* 5. mini indicadores */
    const at = B.attach(D, B.vendasMes(D, ym)), atP = B.attach(D, B.vendasMes(D, ymP)), sp = B.split(D);
    const dv = (a, b, inv) => { if (!b || a == null) return '<span>—</span>'; const v = a / b - 1; if (Math.abs(v) < 0.005) return '<span>igual a ' + MES[+ymP.slice(5, 7) - 1] + '</span>'; return '<span class="' + ((v > 0) !== !!inv ? 'up' : 'dn') + '">' + (v > 0 ? '▲ ' : '▼ ') + pct(Math.abs(v)) + ' vs ' + MES[+ymP.slice(5, 7) - 1].slice(0, 3) + '</span>'; };
    const dpt = (a, b) => (a == null || b == null) ? '<span>—</span>' : '<span class="' + (a >= b ? 'up' : 'dn') + '">' + (a >= b ? '▲ ' : '▼ ') + nbr(Math.abs(a - b) * 100, 0) + ' pontos</span>';
    h += '</div><div class="minis" style="margin:16px 0">'
      + mini('Ticket médio', brl0(st.tk), dv(st.tk, stP.tk), st.ped + ' vendas', 'data-go="vendas"')
      + mini('Ticket colchão + base', brl0(st.tkCB), dv(st.tkCB, stP.tkCB), st.pedCB + ' vendas', 'data-sheet="vendascb"')
      + mini('Peças por venda', nbr(st.ipv, 1), dv(st.ipv, stP.ipv), '', 'data-go="vendas"')
      + mini('Margem das vendas', pct(st.pm), dpt(st.pm, stP.pm), 'antes dos custos fixos', 'data-go="vendas"')
      + mini('Colchão levou base', at.base == null ? '—' : pct(at.base), dpt(at.base, atP.base), at.n + ' colchões vendidos', 'data-sheet="attach"')
      + mini('Saldo do Split', brl0(sp.saldo), '<span>' + brl0(sp.usado) + ' já usados</span>', '', 'data-go="v1:split"')
      + '</div><div class="bento">';

    /* 6. erosão por forma de pagamento */
    const F = B.porForma(D, B.vendasMes(D, ym)), fm = Math.max(...F.map(f => f.fat), 1);
    h += '<article class="tile glass c4"><div class="th">' + ic('card', 'ic') + '<h3>Margem por pagamento</h3></div><div class="pays">'
      + (F.length ? F.map((f, i) => '<div class="pay click" data-forma="' + i + '" style="cursor:pointer"><div class="l"><b>' + esc(f.k) + '</b><span class="num">' + brl0(f.fat) + ' · margem ' + pct(f.pm) + (f.ptx > 0.002 ? ' · taxa ' + pct(f.ptx, 1) : '') + '</span></div><div class="tr"><i style="width:' + (f.fat / fm * 100).toFixed(1) + '%;opacity:' + (0.45 + f.pm).toFixed(2) + '"></i></div></div>').join('') : '<p class="empty">Sem vendas no mês.</p>')
      + '</div></article>';

    /* 7. matriz ABC × XYZ */
    const E = B.estoque(D);
    h += '<article class="tile glass c4 click" data-page-go="estoque"><div class="th">' + ic('estoque', 'ic') + '<h3>Estoque · ABC × regularidade</h3><span class="sp chip gold">GMROI ' + (E.gmroi == null ? '—' : nbr(E.gmroi, 2)) + '</span></div>' + matriz(E)
      + '<p class="note">A = produtos que trazem 80% da margem (90 dias). X = vendem todo mês; Z = vendem de vez em quando.' + (E.histMeses < 6 ? ' Com ' + E.histMeses + ' meses de histórico, a regularidade ainda está se formando.' : '') + '</p></article>';

    /* 8. sugestão de compra */
    const SG = E.L.filter(x => x.sugestao > 0).sort((a, b) => (a.abc < b.abc ? -1 : a.abc > b.abc ? 1 : 0) || b.marg90 - a.marg90).slice(0, 6);
    h += '<article class="tile glass c4"><div class="th">' + ic('cart', 'ic') + '<h3>Sugestão de compra</h3><span class="sp chip">prazo ' + N(C.leadTime) + ' dias</span></div>'
      + (SG.length ? '<table class="tb"><tr><th>Produto</th><th class="n">Tem</th><th class="n">Pedir</th></tr>' + SG.map(x => '<tr class="click" data-prod="' + esc(x.id) + '"><td><b>' + esc(x.nome) + '</b> <span class="q ' + x.abc + '">' + x.quad + '</span><div class="m">' + esc(x.med) + (x.transit ? ' · ' + x.transit + ' a caminho' : '') + '</div></td><td class="n num">' + x.est + '</td><td class="n num"><b>' + x.sugestao + '</b></td></tr>').join('') + '</table>' : '<p class="empty">Estoque cobre o ritmo de venda dos próximos ' + (N(C.leadTime) + N(C.coberturaAlvo)) + ' dias.</p>')
      + '<p class="note">Cobertura alvo: prazo da fábrica + ' + N(C.coberturaAlvo) + ' dias, no ritmo dos últimos 90 dias, descontando o que já está a caminho.</p></article>';

    /* 9. simulador */
    h += '<article class="tile glass c12"><div class="th">' + ic('sliders', 'ic') + '<h3>E se…? · simulador de ' + MES[+ym.slice(5, 7) - 1] + '</h3><span class="sp chip">não altera nada no sistema</span></div><div class="sim">'
      + '<div><label>Desconto médio <b id="sv-d">' + S.sim.desconto + '%</b></label><input type="range" min="0" max="15" step="1" value="' + S.sim.desconto + '" data-sim="desconto"></div>'
      + '<div><label>Reajuste de preço <b id="sv-r">' + S.sim.reajuste + '%</b></label><input type="range" min="-10" max="15" step="1" value="' + S.sim.reajuste + '" data-sim="reajuste"></div>'
      + '<div><label>Vendas no Pix <b id="sv-p">' + (S.sim.pixShare == null ? 'como foi' : S.sim.pixShare + '%') + '</b></label><input type="range" min="0" max="100" step="5" value="' + (S.sim.pixShare == null ? 0 : S.sim.pixShare) + '" data-sim="pixShare"></div>'
      + '<div class="simout" id="simout">' + simOut() + '</div></div></article>';

    /* 10. módulos do sistema atual */
    h += '<article class="tile glass c12"><div class="th">' + ic('grid', 'ic') + '<h3>Módulos</h3></div><div class="mods">'
      + MODS.map(m => '<a class="mod" href="#app/' + m[2] + '" data-app="' + m[2] + '">' + ic(m[0]) + '<b>' + m[1] + '</b><span>' + m[3] + '</span></a>').join('') + '</div></article>';
    return h + '</div>';
  }
  const mini = (k, v, d, s, at) => '<div class="tile glass mini' + (at ? ' click' : '') + '"' + (at ? ' ' + at + ' role="button" tabindex="0"' : '') + '><small>' + esc(k) + '</small><b class="num">' + v + '</b>' + d + (s ? '<span>' + esc(s) + '</span>' : '') + '</div>';
  function simOut() {
    const r = B.simular(S.D, S.ym, S.sim), d = B.dre(S.D, S.ym);
    return '<small>Lucro operacional simulado</small><b class="num">' + brl0(r.lop) + '</b><div style="font-size:12.5px;margin-top:4px;color:' + (r.delta >= 0 ? 'var(--ok)' : 'var(--bad)') + '">' + (r.delta >= 0 ? '+ ' : '− ') + brl0(Math.abs(r.delta)) + ' contra o real (' + brl0(d.lop) + ')</div>';
  }
  function areaChart(ser, serP, pe, ateDia) {
    const W = 800, H = 150, n = Math.max(ser.length, serP.length), cur = ser.filter(p => p.d <= ateDia);
    const mx = Math.max(...ser.map(p => p.acc), ...serP.map(p => p.acc), pe || 0, 1) * 1.08;
    const X = d => ((d - 1) / Math.max(n - 1, 1)) * W, Y = v => H - v / mx * H;
    const line = L => L.map((p, i) => (i ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(p.acc).toFixed(1)).join(' ');
    const last = cur[cur.length - 1];
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Faturamento acumulado no mês"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity=".38"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></linearGradient></defs>';
    if (pe) s += '<line x1="0" x2="' + W + '" y1="' + Y(pe).toFixed(1) + '" y2="' + Y(pe).toFixed(1) + '" stroke="var(--tx3)" stroke-width="1" stroke-dasharray="2 5" vector-effect="non-scaling-stroke"/>';
    if (serP.length) s += '<path d="' + line(serP) + '" fill="none" stroke="var(--tx3)" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke" opacity=".7"/>';
    if (cur.length) { s += '<path d="' + line(cur) + ' L' + X(last.d).toFixed(1) + ' ' + H + ' L0 ' + H + 'Z" fill="url(#ga)"/>'; s += '<path d="' + line(cur) + '" fill="none" stroke="var(--gold)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'; }
    s += '</svg>';
    if (last) s = '<div style="position:relative">' + s + '<span style="position:absolute;left:calc(' + (X(last.d) / W * 100).toFixed(2) + '% - 6px);top:calc(' + (Y(last.acc) / H * 100).toFixed(2) + '% - 6px);width:12px;height:12px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 5px var(--gold-soft),0 0 18px var(--gold)"></span></div>';
    return s;
  }
  function matriz(E) {
    const cnt = {}, cus = {}; E.L.forEach(x => { const k = x.abc + (x.xyz === '–' ? 'Z' : x.xyz); cnt[k] = (cnt[k] || 0) + 1; cus[k] = (cus[k] || 0) + x.custoEst; });
    let h = '<div class="mx"><span></span><span class="h">X</span><span class="h">Y</span><span class="h">Z</span>';
    ['A', 'B', 'C'].forEach(a => { h += '<span class="h">' + a + '</span>'; ['X', 'Y', 'Z'].forEach(z => { const k = a + z; h += '<div class="c' + (a === 'A' ? ' hot' : '') + '" data-quad="' + k + '"><b class="num">' + (cnt[k] || 0) + '</b><span>' + brl0(cus[k] || 0) + '</span></div>'; }); });
    return h + '</div>';
  }

  /* ---------- ESTOQUE ---------- */
  function pageEstoque() {
    const D = S.D, C = B.cfg(D), E = B.estoque(D);
    const parado = E.L.filter(x => x.est > 0 && x.diasSem != null && x.diasSem > 60), semVenda = E.L.filter(x => x.est > 0 && x.diasSem == null);
    let L = E.L.slice();
    const FIL = { parado: x => x.est > 0 && x.diasSem != null && x.diasSem > 60, nunca: x => x.est > 0 && x.diasSem == null, comprar: x => x.sugestao > 0, estoque: x => x.est > 0 };
    if (S.estF) L = L.filter(x => FIL[S.estF] ? FIL[S.estF](x) : (x.abc + (x.xyz === '–' ? 'Z' : x.xyz)) === S.estF);
    if (S.estQ) { const q = semAc(S.estQ); L = L.filter(x => semAc(x.nome + ' ' + x.med + ' ' + x.cat).includes(q)); }
    if (S.estF === 'estoque' || S.estF === 'parado' || S.estF === 'nunca') L.sort((a, b) => b.custoEst - a.custoEst); else if (S.estF === 'comprar') L.sort((a, b) => b.sugestao - a.sugestao || b.marg90 - a.marg90); else L.sort((a, b) => b.marg90 - a.marg90 || b.est - a.est);
    let h = '<section class="hello"><div><h2>Estoque inteligente</h2><p>Quanto dinheiro está parado, o que gira e o que pedir à fábrica.</p></div></section>';
    h += '<div class="minis" style="margin-bottom:16px">'
      + mini('Custo em estoque', brl0(E.custoTotal), '<span>' + E.L.reduce((a, x) => a + Math.max(0, x.est), 0) + ' peças</span>', '', 'data-estf="estoque"')
      + mini('GMROI (90 dias)', E.gmroi == null ? '—' : nbr(E.gmroi, 2), '<span>margem por real parado</span>', '', 'data-sheet="gmroi"')
      + mini('Parado > 60 dias', brl0(parado.reduce((a, x) => a + x.custoEst, 0)), '<span>' + parado.length + ' produtos</span>', '', 'data-estf="parado"')
      + mini('Nunca vendeu', brl0(semVenda.reduce((a, x) => a + x.custoEst, 0)), '<span>' + semVenda.length + ' produtos com estoque</span>', '', 'data-estf="nunca"')
      + mini('Para pedir', String(E.L.filter(x => x.sugestao > 0).length), '<span>produtos abaixo da cobertura</span>', '', 'data-estf="comprar"')
      + mini('Prazo da fábrica', N(C.leadTime) + ' dias', '<span>cobertura alvo +' + N(C.coberturaAlvo) + ' · ajustar</span>', '', 'data-page="config"')
      + '</div><div class="bento">';
    h += '<article class="tile glass c4" style="align-self:start;position:sticky;top:96px"><div class="th">' + ic('layers', 'ic') + '<h3>ABC × regularidade</h3></div>' + matriz(E)
      + '<div class="seg" style="margin-top:14px">' + [['', 'Todos'], ['comprar', 'Pedir'], ['parado', 'Parados'], ['nunca', 'Sem venda']].map(x => '<button data-estf="' + x[0] + '" class="' + (S.estF === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>'
      + '<p class="note">Ação por quadrante: AX/AY nunca deixar faltar · AZ manter pouco e repor rápido · B repor no ritmo · CZ sob encomenda ou queima.</p></article>';
    const FT = { estoque: ['Tudo que está no estoque', 'ordenado pelo custo parado em cada produto'], parado: ['Parados há mais de 60 dias', 'têm estoque e a última venda foi há mais de 60 dias. Bom candidato a promoção, kit ou vitrine'], nunca: ['Nunca venderam', 'têm estoque mas nenhuma venda registrada no sistema desde que ele começou a ser usado (outubro). Pode ser mostruário, sobra de pedido ou cadastro duplicado: vale conferir'], comprar: ['Para pedir à fábrica', 'o estoque mais o que está a caminho não cobre o prazo da fábrica + ' + N(C.coberturaAlvo) + ' dias no ritmo dos últimos 90 dias'] };
    const ft = FT[S.estF] || (S.estF ? ['Quadrante ' + S.estF, ({ A: 'trazem 80% da margem', B: 'margem intermediária', C: 'pouca margem' })[S.estF[0]] + ' · ' + ({ X: 'vendem todo mês', Y: 'vendem com variação', Z: 'vendem de vez em quando' })[S.estF[1]]] : null);
    h += '<article class="tile glass c8" id="prodtbl" style="scroll-margin-top:90px">' + (ft ? '<div class="note" style="margin:0 0 16px;display:flex;gap:12px;align-items:flex-start"><div style="flex:1"><b style="color:var(--tx);font-size:14px">' + esc(ft[0]) + '</b> · ' + L.length + ' produto' + (L.length === 1 ? '' : 's') + ' · ' + brl(L.reduce((a, x) => a + Math.max(0, x.custoEst), 0)) + ' de custo<br>' + esc(ft[1]) + '.</div><button class="chip" data-estf="">limpar ✕</button></div>' : '') + '<div class="th">' + ic('estoque', 'ic') + '<h3>Produtos</h3><span class="sp"></span><input id="estq" value="' + esc(S.estQ) + '" placeholder="Filtrar…" style="padding:7px 11px;border-radius:10px;border:1px solid var(--line);background:var(--line-2);outline:none;font-size:13px;width:160px"></div>'
      + '<div style="overflow:auto"><table class="tb"><tr><th>Produto</th><th>Classe</th><th class="n">Tem</th><th class="n">90 dias</th><th class="n">Margem 90d</th><th class="n">Cobre</th><th class="n">Sem venda</th><th class="n">Pedir</th></tr>'
      + L.map(x => '<tr class="click" data-prod="' + esc(x.id) + '"><td><b>' + esc(x.nome) + '</b><div class="m">' + esc(x.med || B.grupoCat(x.cat)) + '</div></td><td><span class="q ' + x.abc + '">' + x.quad + '</span></td><td class="n num">' + x.est + '</td><td class="n num">' + x.q90 + '</td><td class="n num">' + brl0(x.marg90) + '</td><td class="n num">' + (x.est <= 0 ? '—' : x.cobertura === Infinity ? '∞' : Math.round(x.cobertura) + ' d') + '</td><td class="n num">' + (x.diasSem == null ? '—' : x.diasSem + ' d') + '</td><td class="n num">' + (x.sugestao ? '<b>' + x.sugestao + '</b>' : '') + '</td></tr>').join('')
      + '</table></div>' + (L.length ? '' : '<p class="empty">Nenhum produto neste filtro.</p>') + '</article></div>';
    return h;
  }

  /* ---------- FOLHAS DE DETALHE ---------- */
  function openSheet(html) { const s = $('#sheet'); s.innerHTML = '<button class="x" data-close aria-label="Fechar">' + ic('x') + '</button>' + html; s.classList.add('on'); $('#scrim').classList.add('on'); s.scrollTop = 0; }
  function closeSheet() { const s = $('#sheet'); if (s) s.classList.remove('on'); const c = $('#scrim'); if (c) c.classList.remove('on'); }
  const kv = (k, v) => '<div class="kv"><span>' + k + '</span><b class="num">' + v + '</b></div>';
  function sheetPE() {
    const eq = B.equilibrio(S.D, S.ym), d = B.dre(S.D, S.ym);
    let h = '<h2>Ponto de equilíbrio</h2><div class="sub">' + mesNome(S.ym) + '</div>'
      + '<div class="blk"><h4>Conta</h4>' + kv('Custos fixos', brl(d.fixa)) + kv('Despesas variáveis', brl(d.var)) + kv('Pró-labore', brl(d.pro)) + kv('<b>Total a cobrir</b>', brl(eq.fixos)) + kv('÷ margem de contribuição', pct(eq.mcP, 1)) + kv('<b>= Faturamento de equilíbrio</b>', brl(eq.pe)) + '</div>'
      + '<div class="blk"><h4>Ritmo</h4>' + kv('Vendido', brl(eq.fat)) + kv('Dias de loja passados', eq.pass + ' de ' + eq.tot) + kv('Média por dia', brl(eq.med)) + kv('Projeção do mês', brl(eq.proj)) + kv('Lucro operacional projetado', brl(eq.projLop)) + '</div>';
    ['fixa', 'var', 'opc'].forEach(g => { const L = d.linhas[g]; if (L.length) h += '<div class="blk"><h4>' + ({ fixa: 'Custos fixos', var: 'Variáveis', opc: 'Pró-labore' })[g] + '</h4>' + L.map(x => kv(esc(tc(x.nome)), brl(x.v))).join('') + '</div>'; });
    return h + '<p class="note">Margem de contribuição = o que sobra de cada venda depois do imposto, das taxas de cartão, do custo Ortobom e do frete. É a mesma conta do Financeiro do sistema atual. A loja abre de segunda a sábado; feriados não contam.</p>';
  }
  function sheetDRE() {
    const d = B.dre(S.D, S.ym);
    let h = '<h2>Resultado de ' + MES[+S.ym.slice(5, 7) - 1] + '</h2><div class="sub">DRE gerencial · custo de cada peça gravado no dia da venda</div><div class="blk">'
      + kv('Faturamento', brl(d.fat)) + kv('− Imposto (Simples)', brl(d.imp)) + kv('− Taxas de cartão', brl(d.tx)) + (d.com ? kv('− Comissão', brl(d.com)) : '') + kv('− CMV Ortobom', brl(d.cmv))
      + kv('− Frete das vendas', brl(d.fr)) + (d.ou ? kv('− Outros das vendas', brl(d.ou)) : '') + kv('<b>= Margem de contribuição</b>', brl(d.mc) + ' · ' + pct(d.mcP, 1)) + kv('− Despesas variáveis', brl(d.var)) + kv('− Custos fixos', brl(d.fixa))
      + kv('<b>= Lucro operacional</b>', brl(d.lop) + ' · ' + pct(d.lopP, 1)) + (d.pro ? kv('− Pró-labore', brl(d.pro)) + kv('<b>= Sobra final</b>', brl(d.res)) : '') + '</div>';
    ['fixa', 'var', 'opc'].forEach(g => { const L = d.linhas[g]; if (L.length) h += '<div class="blk"><h4>' + ({ fixa: 'Custos fixos', var: 'Variáveis', opc: 'Pró-labore' })[g] + '</h4>' + L.map(x => kv(esc(tc(x.nome)), brl(x.v))).join('') + '</div>'; });
    return h + '<p class="note">Pagamentos de pedidos Ortobom e o imposto pago em contas não entram aqui de novo: já estão no CMV e no % de imposto.</p>';
  }
  function sheetVendas(tit, sub, P) {
    P = P.slice().sort((a, b) => a.data < b.data ? 1 : -1);
    return '<h2>' + esc(tit) + '</h2><div class="sub">' + esc(sub) + '</div><table class="tb"><tr><th>Dia</th><th>Cliente</th><th class="n">Valor</th><th class="n">Margem</th></tr>'
      + P.map(g => '<tr><td class="num">' + dte(g.data) + '</td><td><b>' + esc(tc(g.cliente)) + '</b><div class="m">' + esc(g.itens.map(i => (N(i.qtd) > 1 ? i.qtd + '× ' : '') + tc(i.produto)).join(' + ')) + '</div></td><td class="n num">' + brl(g.fat) + '</td><td class="n num">' + pct(g.fat ? g.lucro / g.fat : 0) + '</td></tr>').join('') + '</table>';
  }
  function sheetProd(id) {
    const E = B.estoque(S.D), x = E.L.find(z => z.id === id); if (!x) return;
    const V = S.D.vendas.filter(v => v.produtoId === id || v.baixaProd === id).sort((a, b) => a.data < b.data ? 1 : -1);
    let h = '<h2>' + esc(x.nome) + '</h2><div class="sub">' + esc([x.med, B.grupoCat(x.cat)].filter(Boolean).join(' · ')) + '</div>'
      + '<div class="minis" style="grid-template-columns:1fr 1fr 1fr;gap:10px">' + ['Tem|' + x.est, 'Vendeu 90d|' + x.q90, 'Pedir|' + x.sugestao].map(s => { const [k, v] = s.split('|'); return '<div class="fact"><small>' + k + '</small><b>' + v + '</b></div>'; }).join('') + '</div>'
      + '<div class="blk"><h4>Diagnóstico</h4>' + kv('Classe', '<span class="q ' + x.abc + '">' + x.quad + '</span>') + kv('O que fazer', esc(x.acao)) + kv('Margem em 90 dias', brl(x.marg90)) + kv('Custo atual da peça', brl(x.p.custo)) + kv('Custo parado', brl(x.custoEst))
      + kv('Ritmo', x.ritmo ? nbr(x.ritmo * 30, 1) + ' por mês' : 'sem venda em 90 dias') + kv('Cobertura', x.cobertura === Infinity ? 'sem giro' : x.est ? Math.round(x.cobertura) + ' dias' : '—') + kv('A caminho', x.transit) + kv('Última venda', x.ult ? dte(x.ult) + '/' + x.ult.slice(0, 4) + ' · há ' + x.diasSem + ' dias' : 'nunca') + kv('Vendas por mês', x.meses.join(' · ')) + '</div>';
    if (V.length) h += '<div class="blk"><h4>Últimas vendas</h4>' + V.slice(0, 12).map(v => kv(dte(v.data) + ' · ' + esc(tc(v.cliente)), brl(v.total))).join('') + '</div>';
    openSheet(h + '<p class="note">Para editar produto, custo ou estoque, use Cadastro ou Estoque e entradas.</p><a class="pbtn" style="margin-top:12px;justify-content:center" href="#app/estoque" data-app="estoque">' + ic('ext') + 'Abrir no estoque</a>');
  }
  function sheetCliente(nome) {
    const C = B.cfg(S.D), P = B.pedidos(S.D, C, S.D.vendas.filter(v => semAc(v.cliente) === semAc(nome)));
    openSheet(sheetVendas(tc(nome), P.length + ' compra' + (P.length > 1 ? 's' : '') + ' · total ' + brl(P.reduce((a, g) => a + g.fat, 0)), P));
  }

  function sheetAttach() {
    const V = B.vendasMes(S.D, S.ym), a = B.attach(S.D, V), aP = B.attach(S.D, B.vendasMes(S.D, B.prevYM(S.ym))), C = B.cfg(S.D);
    const P = B.pedidos(S.D, C, V).filter(g => g.cats.has('colchao') || g.cats.has('conj')), sem = P.filter(g => !g.cats.has('base'));
    const row = (k, x, y) => kv(k, (x == null ? '—' : pct(x)) + (y != null && x != null ? ' <small style="color:var(--tx3);font-weight:500">(' + pct(y) + ' no mês anterior)</small>' : ''));
    return '<h2>Venda casada</h2><div class="sub">' + mesNome(S.ym) + ' · das ' + a.n + ' vendas com colchão, quantas levaram também…</div><div class="blk">'
      + row('Base', a.base, aP.base) + row('Travesseiro', a.travesseiro, aP.travesseiro) + row('Protetor', a.protetor, aP.protetor) + row('Cabeceira', a.cabeceira, aP.cabeceira) + '</div>'
      + (sem.length ? '<div class="blk"><h4>Levaram colchão sem base</h4></div>' + sheetVendas('', '', sem).replace(/^<h2><\/h2><div class="sub"><\/div>/, '') : '')
      + '<p class="note">Cada ponto a mais de protetor e travesseiro junto com o colchão é margem quase sem custo de atendimento.</p>';
  }
  function sheetGmroi() {
    const E = B.estoque(S.D);
    return '<h2>GMROI</h2><div class="sub">quanto de margem cada real parado no estoque trouxe em ' + E.dias + ' dias</div><div class="blk">'
      + kv('Margem de contribuição em ' + E.dias + ' dias', brl(E.margTotal)) + kv('÷ Custo do estoque hoje', brl(E.custoTotal)) + kv('<b>= GMROI</b>', E.gmroi == null ? '—' : nbr(E.gmroi, 2)) + '</div>'
      + '<p class="note">' + (E.gmroi == null ? '' : 'Cada R$ 1,00 de mercadoria parada trouxe R$ ' + nbr(E.gmroi, 2) + ' de margem em ' + E.dias + ' dias. ') + 'Sobe quando o estoque gira mais rápido ou quando a margem cresce; cai quando a mercadoria encalha. Os parados e os que nunca venderam puxam esse número para baixo.</p>'
      + '<div style="display:flex;gap:8px;margin-top:12px"><button class="chip" data-estf="parado">Ver parados</button><button class="chip" data-estf="nunca">Ver os que nunca venderam</button></div>';
  }

  /* ---------- CONFIGURAÇÕES ---------- */
  const CFG_CAMPOS = [
    ['Preços de venda', 'tabela', [['tabela', 'Multiplicador da tabela', '×', 'custo × este número = preço de tabela'], ['cartao', 'Multiplicador do cartão', '×', 'preço no cartão'], ['avista', 'Multiplicador à vista', '×', 'preço à vista / Pix']]],
    ['Impostos e comissão', 'contas', [['impostos', 'Imposto sobre o faturamento', '%', 'Simples Nacional'], ['impDesde', 'Cobrar imposto a partir de', 'mês', 'formato AAAA-MM'], ['comissao', 'Comissão de venda', '%', '']]],
    ['Split Ortobom', 'split', [['splitFabrica', 'Parte da fábrica no Split', '%', 'vira crédito para pedidos']]],
    ['Estoque e compras', 'estoque', [['leadTime', 'Prazo de entrega da fábrica', 'dias', 'usado na sugestão de compra'], ['coberturaAlvo', 'Folga de estoque desejada', 'dias', 'além do prazo da fábrica']]],
    ['Calendário', 'calendar', [['feriados', 'Feriados municipais', 'lista', 'dia/mês separados por vírgula (ex.: 20/01, 08/12) · a loja não abre nesses dias']]]
  ];
  const CFT = [['aparencia', 'Aparência'], ['menu', 'Menu'], ['calculos', 'Preços e cálculos'], ['maq', 'Maquininhas'], ['pedidos', 'Pedidos Ortobom'], ['loja', 'Dados da loja'], ['acesso', 'Acesso']];
  const DEFT = { ton: { pix: 0, debito: 1.36, cred: [3.14, 5.38, 6.11, 6.84, 7.56, 8.27, 8.98, 9.68, 10.37, 11.05, 11.73, 12.39] }, pag: { pix: 0.49, debito: 0.99, cred: [3.09, 4.42, 5.12, 5.81, 6.50, 7.17, 8.05, 8.71, 9.37, 10.02, 10.67, 11.31, 12.44, 13.07, 13.70, 14.31, 14.92, 15.53] } };
  const SBC = [['colchao', 'Colchão', 14.5145, 0], ['base', 'Base, box, baú e sommier', 14.5145, 0], ['cabeceira', 'Cabeceira', 11.127, 0], ['travesseiro', 'Travesseiro Ortobom e suave encosto', 14.5145, 0], ['flocos', 'Flocos', 14.5145, 0], ['travterc', 'Travesseiro terceirizado (4070…)', 0, 0], ['protetor', 'Protetor de colchão e kits', 0, 0], ['cama', 'Lençol, edredom, saia e toalha', 0, 0], ['outros', 'Outros', 0, 0]];
  const STP = ['Enviado para o Wagner', 'Programado', 'Entregue', 'Cancelado'];
  const LOJ = [['nome', 'Nome da loja', 1], ['cnpj', 'CNPJ'], ['telefone', 'Telefone / WhatsApp'], ['endereco', 'Endereço', 1], ['instagram', 'Instagram'], ['revendedor', 'Revendedor']];
  const nb = v => v == null || v === '' ? '' : String(v).replace('.', ',');
  const clone = o => JSON.parse(JSON.stringify(o));
  /* rascunho do que está sendo editado; só vai para o banco no Salvar */
  function cfgRasc(t) {
    if (t === 'menu') return clone(menuEst());
    if (t === 'loja') { const l = cfgDoc('loja'), o = { logo: l.logo || '' }; LOJ.forEach(x => o[x[0]] = l[x[0]] || (x[0] === 'nome' ? 'Big Colchões' : '')); return o; }
    if (t === 'maq') return { L: S.D.maquininhas.slice().sort((a, b) => a.nome < b.nome ? -1 : 1).map(m => { const x = m.taxas || DEFT[m.id] || { pix: 0, debito: 0, cred: [] }; return { id: m.id, nome: m.nome, split: !!m.split, pix: x.pix || 0, debito: x.debito || 0, cred: Array.from({ length: 18 }, (_, i) => (x.cred || [])[i] == null ? '' : x.cred[i]) }; }), del: [] };
    if (t === 'pedidos') { const p = cfgDoc('params'), sb0 = p.simbahia || {}, l = p.statusPed; return { st: (Array.isArray(l) && l.length ? l : STP).slice(), sb: SBC.map(c => { const x = sb0[c[0]] || {}; return c[0] === 'cabeceira' ? { d: 11.127, i: 0 } : { d: x.d == null ? c[2] : x.d, i: x.i == null ? c[3] : x.i }; }) }; }
    return null;
  }
  const HD = '<button type="button" class="hd" aria-label="Arrastar para mudar a posição (ou use as setas do teclado)"><i></i></button>';
  function pageConfig() {
    const t = S.cfgTab || 'aparencia', ed = !!S.cfgEdit, podeEd = !['aparencia', 'acesso'].includes(t);
    if (!ed || !S.cf) S.cf = cfgRasc(t);
    let h = '<section class="hello cfh"><div class="seg cft" role="tablist">' + CFT.map(x => '<button role="tab" data-cft="' + x[0] + '" aria-selected="' + (t === x[0]) + '" class="' + (t === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>'
      + (!podeEd ? '' : ed ? '<div class="cfa"><button class="chip" data-cfgcancel>Cancelar</button><button class="pbtn" data-cfgsave>Salvar</button></div>' : '<button class="pbtn" data-cfgedit>' + ic('edit') + 'Editar</button>') + '</section>';
    return h + ({ aparencia: cfAparencia, menu: cfMenu, calculos: cfCalculos, maq: cfMaq, pedidos: cfPedidos, loja: cfLoja, acesso: cfAcesso })[t](ed);
  }
  const painel = (tit, sub2, corpo, cls) => '<article class="glass cfp ' + (cls || '') + '">' + (tit ? '<header><h3>' + tit + '</h3>' + (sub2 ? '<p>' + sub2 + '</p>' : '') + '</header>' : '') + corpo + '</article>';
  const cx = (path, val, ed, o) => { o = o || {}; return '<input class="cfx ' + (o.c || '') + '" data-b="' + path + '"' + (o.n ? ' data-n inputmode="decimal"' : '') + ' value="' + esc(o.n ? nb(val) : val) + '"' + (ed && !o.off ? '' : ' disabled') + ' aria-label="' + esc(o.l || '') + '" placeholder="' + esc(ed ? (o.p || '') : '') + '">'; };
  const sw = (attr, on, off, lab) => '<label class="sw"><input type="checkbox" ' + attr + (on ? ' checked' : '') + (off ? ' disabled' : '') + ' aria-label="' + esc(lab) + '"><i></i></label>';
  function cfAparencia() {
    const t = temaAtual(), cOn = cfgDoc('condcfg').on !== false;
    return painel('Cores do sistema', 'Muda na hora, em todas as telas e em todos os seus aparelhos.', '<div class="cors" role="group" aria-label="Cores do sistema">' + CORES.map(x => '<button class="corb' + (corEf() === x[0] ? ' on' : '') + '" data-cor-set="' + x[0] + '" aria-pressed="' + (corEf() === x[0]) + '"><i style="background:linear-gradient(135deg,' + x[2] + ' 50%,' + x[3] + ' 50%)"></i><span>' + x[1] + '</span></button>').join('') + '</div>')
      + painel('', '', '<div class="cfr"><div><b>Modo da tela</b><span>Auto acompanha o claro ou escuro de cada aparelho</span></div><div class="seg" style="min-width:230px">' + [['auto', 'Auto'], ['dark', 'Escuro'], ['light', 'Claro']].map(x => '<button data-tema="' + x[0] + '" class="' + (t === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div>'
        + '<div class="cfr"><div><b>Número de abertura do Pulso</b><span>O que aparece grande ao abrir</span></div><div class="seg" style="min-width:230px">' + [['lucro', 'Lucro'], ['fat', 'Faturamento']].map(x => '<button data-hero="' + x[0] + '" class="' + (S.hero === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div>'
        + '<div class="cfr"><div><b>Condição das peças</b><span>Marcar no Estoque o que é mostruário ou tem avaria. Desligar só esconde</span></div><div class="seg" style="min-width:230px">' + [['1', 'Ligado', cOn], ['0', 'Desligado', !cOn]].map(x => '<button data-cond="' + x[0] + '" aria-pressed="' + x[2] + '" class="' + (x[2] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div>'
        + '<div class="cfr"><div><b>Quadros do Resumo</b><span>Escolher quais aparecem, o tamanho e a ordem</span></div><button class="chip" data-quadros>Escolher quadros</button></div>');
  }
  function cfMenu(ed) {
    const m = S.cf;
    return painel('Ordem do menu', ed ? 'Arraste pela alça para mudar de lugar, inclusive entre os grupos. Desligue o que não usa: continua funcionando pela busca.' : 'Toque em Editar para mudar a ordem ou esconder itens.', '<div class="lst" data-srt="ord">' + m.ord.map(k => k[0] === '#' ? '<div class="lh" data-k="' + k + '">' + esc(k.slice(1)) + '</div>'
      : '<div class="lr' + (m.oc.includes(k) ? ' off' : '') + '" data-k="' + k + '">' + (ed ? HD : '') + ic(navIc(k)) + '<b>' + navNome(k) + '</b>' + (ed ? sw('data-moc="' + k + '"', !m.oc.includes(k), false, 'Mostrar ' + navNome(k)) : m.oc.includes(k) ? '<small>escondido</small>' : '') + '</div>').join('') + '</div>'
      + (ed ? '<button class="lk" data-mpad>Voltar à ordem padrão</button>' : ''), 'est');
  }
  function cfCalculos(ed) {
    const C = B.cfg(S.D);
    const val = k => k === 'feriados' ? (C.feriados || []).map(x => /^\d{2}-\d{2}$/.test(x) ? x.slice(3) + '/' + x.slice(0, 2) : x).join(', ') : nb(C[k]);
    return CFG_CAMPOS.map(g => painel(g[0], '', g[2].map(f => '<div class="cfr"><div><b>' + f[1] + '</b><span>' + esc(f[3]) + '</span></div><label class="cfu"><input class="cfi" data-k="' + f[0] + '" value="' + esc(val(f[0])) + '"' + (ed ? '' : ' disabled') + ' aria-label="' + esc(f[1]) + '" inputmode="' + (f[2] === 'mês' || f[2] === 'lista' ? 'text' : 'decimal') + '"><i>' + (f[2] === 'lista' || f[2] === 'mês' ? '' : f[2]) + '</i></label></div>').join(''))).join('');
  }
  function cfMaq(ed) {
    const L = S.cf.L;
    return painel('Maquininhas e taxas', 'As taxas entram sozinhas no custo ao lançar uma venda. Split é a maquininha cujas vendas viram crédito na Ortobom.', (L.length ? L.map((m, n) => { const cr = m.cred.filter(x => x !== ''), ab = S.mqAb === n;
      return '<div class="mq"><div class="mqh"><button class="mqn" data-mqab="' + n + '" aria-expanded="' + ab + '">' + (ed ? '' : '<b>' + esc(m.nome) + '</b>') + '<small>' + (cr.length || +m.pix || +m.debito ? 'Pix ' + nb(m.pix) + '% · débito ' + nb(m.debito) + '% · crédito ' + (cr.length ? nb(cr[0]) + '% a ' + nb(cr[cr.length - 1]) + '% em ' + cr.length + 'x' : 'sem taxa') : 'Sem taxas') + '</small>' + ic('right') + '</button>' + (ed ? cx('L.' + n + '.nome', m.nome, ed, { l: 'Nome da maquininha', p: 'Nome' }) : '') + '<label class="mqs"><span>Split</span>' + sw('data-mqs="' + n + '"', m.split, !ed, 'Vendas viram crédito na Ortobom') + '</label>' + (ed ? '<button class="xb" data-mqdel="' + n + '" aria-label="Excluir ' + esc(m.nome) + '">' + ic('x') + '</button>' : '') + '</div>'
        + (ab ? '<div class="mqt"><label><span>Pix</span>' + cx('L.' + n + '.pix', m.pix, ed, { n: 1 }) + '</label><label><span>Débito</span>' + cx('L.' + n + '.debito', m.debito, ed, { n: 1 }) + '</label>' + m.cred.map((v, i) => ed || v !== '' ? '<label><span>' + (i + 1) + 'x</span>' + cx('L.' + n + '.cred.' + i, v, ed, { n: 1 }) + '</label>' : '').join('') + '</div>' + (ed ? '<p class="cfn">Valores em %. Deixe em branco as parcelas que a maquininha não oferece.</p>' : '') : '') + '</div>'; }).join('') : '<p class="empty">Nenhuma maquininha cadastrada.</p>') + (ed ? '<button class="lk" data-mqadd>+ Adicionar maquininha</button>' : ''));
  }
  function cfPedidos(ed) {
    const d = S.cf;
    return painel('Status dos pedidos', 'Um nome com “Programado” pede a data da programação; “Entregue” marca o pedido como recebido.', '<div class="lst" data-srt="st">' + d.st.map((x, n) => '<div class="lr" data-k="' + n + '">' + (ed ? HD : '') + cx('st.' + n, x, ed, { l: 'Status ' + (n + 1), c: 'l' }) + (ed ? '<button class="xb" data-stdel="' + n + '" aria-label="Remover status">' + ic('x') + '</button>' : '') + '</div>').join('') + '</div>' + (ed ? '<button class="lk" data-stadd>+ Adicionar status</button>' : ''), 'est')
      + painel('Desconto SimBahia', 'Você digita o preço bruto no pedido; o líquido sai com estes descontos e o IPI.', '<div class="sbt"><span></span><span>Desconto %</span><span>IPI %</span>' + SBC.map((c, n) => { const fx = c[0] === 'cabeceira'; return '<b>' + c[1] + (fx ? '<small>regra fixa</small>' : '') + '</b>' + cx('sb.' + n + '.d', d.sb[n].d, ed, { n: 1, off: fx, l: 'Desconto de ' + c[1] }) + cx('sb.' + n + '.i', d.sb[n].i, ed, { n: 1, off: fx, l: 'IPI de ' + c[1] }); }).join('') + '</div>');
  }
  function cfLoja(ed) {
    const d = S.cf;
    return painel('Dados da loja', 'Aparecem nos PDFs e no menu.', '<div class="ljg"><div class="ljl"><img src="' + esc(d.logo || 'logo.png') + '" alt="Logotipo atual">' + (ed ? '<label class="chip">Trocar logotipo<input type="file" accept="image/*" data-logo hidden></label>' + (d.logo ? '<button class="lk" data-logorm>Voltar ao original</button>' : '') : '') + '</div><div class="ljf">' + LOJ.map(x => '<label class="' + (x[2] ? 'w2' : '') + '"><span>' + x[1] + '</span>' + cx(x[0], d[x[0]], ed, { l: x[1], c: 'l' }) + '</label>').join('') + '</div></div>');
  }
  function cfAcesso() {
    return painel('Senha de acesso', 'Você entra como ' + esc((S.user || {}).email || '') + '.', '<form id="pwf" class="ljf"><label><span>Nova senha</span><input class="cfx l" name="a" type="password" minlength="6" required autocomplete="new-password"></label><label><span>Repita a nova senha</span><input class="cfx l" name="b" type="password" minlength="6" required autocomplete="new-password"></label><div class="w2"><button class="pbtn" type="submit">Trocar senha</button></div></form><p class="cfn">Mínimo de 6 caracteres. Se esquecer, use “Esqueci minha senha” na tela de entrada.</p>', 'est');
  }
  /* grava um documento juntando com o que já está no banco */
  async function gravaDoc(col, id, novo, junta) {
    let base = {};
    if (junta) { base = Object.assign({}, S.D[col].find(x => x.id === id) || {}); if (sb) { const { data, error } = await sb.from('docs').select('data').eq('colecao', col).eq('id', id).maybeSingle(); if (error) throw error; if (data) base = Object.assign({}, data.data); } }
    delete base.id; const obj = Object.assign(base, novo);
    if (sb) { const { error } = await sb.from('docs').upsert({ colecao: col, id, data: obj, updated_at: new Date().toISOString(), updated_by: S.user && S.user.email }); if (error) throw error; }
    const L = S.D[col], n = L.findIndex(x => x.id === id), o = Object.assign({}, obj, { id }); if (n >= 0) L[n] = o; else L.push(o);
  }
  const num = v => { if (v === '' || v == null) return null; const t = String(v).trim(), n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return isFinite(n) && n >= 0 ? n : NaN; };
  async function salvaAba() {
    const t = S.cfgTab, d = S.cf, bt = document.querySelector('[data-cfgsave]');
    if (t === 'calculos') return salvaConfig();
    if (bt) bt.disabled = true;
    try {
      if (t === 'menu') await gravaDoc('cfg', 'menu27', { ord: d.ord, oc: d.oc });
      if (t === 'loja') { if (!d.nome.trim()) throw new Error('Informe o nome da loja.'); const o = { logo: d.logo }; LOJ.forEach(x => o[x[0]] = d[x[0]].trim()); await gravaDoc('cfg', 'loja', o, true); }
      if (t === 'pedidos') {
        const st = [...new Set(d.st.map(x => x.trim()).filter(Boolean))]; if (!st.length) throw new Error('Deixe ao menos um status.');
        const o = {}; SBC.forEach((c, n) => { const a = num(d.sb[n].d), i = num(d.sb[n].i); if (Number.isNaN(a) || Number.isNaN(i) || a > 100) throw new Error('Valor inválido em ' + c[1] + '.'); o[c[0]] = { d: a || 0, i: i || 0 }; });
        await gravaDoc('cfg', 'params', { statusPed: st, simbahia: o }, true);
      }
      if (t === 'maq') {
        const A = cfgRasc('maq').L, W = [];
        d.L.forEach(m => { if (!m.nome.trim()) throw new Error('Toda maquininha precisa de um nome.'); const antes = A.find(x => x.id === m.id); if (antes && JSON.stringify(antes) === JSON.stringify(m)) return;
          const cr = m.cred.map(num); let n = cr.length; while (n && cr[n - 1] == null) n--; const c = cr.slice(0, n), px = num(m.pix), db = num(m.debito);
          if (c.some(x => x == null || Number.isNaN(x)) || Number.isNaN(px) || Number.isNaN(db)) throw new Error('Confira as taxas da ' + m.nome + ': há parcela em branco no meio ou valor inválido.');
          W.push([m.id, { nome: m.nome.trim(), split: m.split, taxas: { pix: px || 0, debito: db || 0, cred: c } }]); });
        for (const w of W) await gravaDoc('maquininhas', w[0], w[1], true);
        for (const id of d.del) { if (sb) { const { error } = await sb.from('docs').delete().eq('colecao', 'maquininhas').eq('id', id); if (error) throw error; } S.D.maquininhas = S.D.maquininhas.filter(x => x.id !== id); }
      }
      S.cfgEdit = false; S.cf = null; render(); toast('Salvo.');
    } catch (e) { if (bt) bt.disabled = false; toast(e.message || 'Não consegui salvar.', true); }
  }
  /* cliques das configurações; devolve true quando tratou */
  function cfgClique(t, D) {
    const d = S.cf;
    if (D.cft) { if (S.cfgEdit) { toast('Salve ou cancele antes de trocar de aba.', true); return true; } S.cfgTab = D.cft; S.cf = null; S.mqAb = null; render(); window.scrollTo({ top: 0 }); return true; }
    if ('quadros' in D) { S.quadros = true; abreApp('resumo'); return true; }
    if ('mpad' in D) { S.cf = { ord: NAVD(), oc: [] }; render(); return true; }
    if (D.mqab != null) { S.mqAb = S.mqAb === +D.mqab ? null : +D.mqab; render(); return true; }
    if ('mqadd' in D) { d.L.push({ id: 'm' + Date.now().toString(36), nome: '', split: false, pix: 0, debito: 0, cred: Array(18).fill('') }); S.mqAb = d.L.length - 1; render(); return true; }
    if (D.mqdel != null) { const m = d.L[+D.mqdel], n = S.D.vendas.filter(v => v.maqId === m.id || (v.pags || []).some(p => p.maqId === m.id)).length; if (n) { toast('Não dá para excluir a ' + (m.nome || 'maquininha') + ': ela tem ' + n + ' vendas lançadas.', true); return true; } if (S.D.maquininhas.some(x => x.id === m.id)) d.del.push(m.id); d.L.splice(+D.mqdel, 1); S.mqAb = null; render(); return true; }
    if ('stadd' in D) { d.st.push(''); render(); const L = document.querySelectorAll('[data-srt=st] .cfx'); L[L.length - 1].focus(); return true; }
    if (D.stdel != null) { d.st.splice(+D.stdel, 1); render(); return true; }
    if ('logorm' in D) { d.logo = ''; render(); return true; }
    return false;
  }
  document.addEventListener('input', e => { const b = e.target.dataset && e.target.dataset.b; if (!b || !S.cf) return; const P = b.split('.'), k = P.pop(); let o = S.cf; P.forEach(x => o = o[x]); o[k] = 'n' in e.target.dataset ? e.target.value.trim() : e.target.value; });
  document.addEventListener('change', e => {
    const D = e.target.dataset || {};
    if (D.moc) { const L = S.cf.oc.filter(x => x !== D.moc); S.cf.oc = e.target.checked ? L : L.concat(D.moc); e.target.closest('.lr').classList.toggle('off', !e.target.checked); }
    else if (D.mqs != null) S.cf.L[+D.mqs].split = e.target.checked;
    else if ('logo' in D && e.target.files[0]) { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const w = Math.min(260, im.width), h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); let u = c.toDataURL('image/webp', .85); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/png'); if (u.length > 160000) return toast('Imagem muito pesada. Use uma mais simples.', true); S.cf.logo = u; render(); }; im.onerror = () => toast('Não consegui ler a imagem.', true); im.src = r.result; }; r.readAsDataURL(e.target.files[0]); }
  });
  document.addEventListener('submit', async e => { if (e.target.id !== 'pwf') return; e.preventDefault(); const f = e.target, a = f.elements.a.value, b = f.elements.b.value;
    if (a !== b) return toast('As duas senhas não são iguais.', true); if (!sb) return; const bt = f.querySelector('button'); bt.disabled = true; const { error } = await sb.auth.updateUser({ password: a }); bt.disabled = false;
    if (error) return toast(/same|different/i.test(error.message) ? 'A nova senha precisa ser diferente da atual.' : 'Não consegui trocar a senha. Tente de novo.', true); f.reset(); toast('Senha trocada.'); });
  /* arrastar para ordenar (mouse e dedo) e setas do teclado */
  function lerOrdem(box) { const K = [...box.querySelectorAll('[data-k]')].map(x => x.dataset.k); if (box.dataset.srt === 'ord') S.cf.ord = K; else { S.cf.st = K.map(k => S.cf.st[+k]); render(); } }
  document.addEventListener('pointerdown', e => {
    const hd = e.target.closest && e.target.closest('.hd'); if (!hd) return; e.preventDefault(); const row = hd.closest('[data-k]'), box = row.parentNode; row.classList.add('mv'); let y = e.clientY;
    const mv = ev => { y = ev.clientY; const R = [...box.children].filter(x => x !== row), alvo = R.find(x => { const r = x.getBoundingClientRect(); return y < r.top + r.height / 2; }); const pri = box.dataset.srt === 'ord' && !alvo ? null : alvo || null; if (pri !== row.nextElementSibling) box.insertBefore(row, pri); if (y < 90) window.scrollBy(0, -10); else if (y > innerHeight - 90) window.scrollBy(0, 10); };
    const fim = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', fim); document.removeEventListener('pointercancel', fim); row.classList.remove('mv'); lerOrdem(box); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', fim); document.addEventListener('pointercancel', fim);
  });
  document.addEventListener('keydown', e => { if (!(e.target.classList && e.target.classList.contains('hd')) || !['ArrowUp', 'ArrowDown'].includes(e.key)) return; e.preventDefault(); const row = e.target.closest('[data-k]'), box = row.parentNode, n = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling; if (!n) return; box.insertBefore(row, e.key === 'ArrowUp' ? n : n.nextElementSibling); const i = [...box.children].indexOf(row); lerOrdem(box); const h = document.querySelectorAll('[data-srt=' + box.dataset.srt + '] > *')[i]; if (h) h.querySelector('.hd').focus(); });
  async function salvaCond(on) {
    const data = { on };
    if (sb) { const { error } = await sb.from('docs').upsert({ colecao: 'cfg', id: 'condcfg', data, updated_at: new Date().toISOString(), updated_by: S.user && S.user.email }); if (error) return toast('Não salvou: ' + error.message, true); }
    const i = S.D.cfg.findIndex(x => x.id === 'condcfg'), o = { id: 'condcfg', on }; if (i >= 0) S.D.cfg[i] = o; else S.D.cfg.push(o);
    render(); toast(on ? 'Condição das peças ligada. Use em Estoque e entradas.' : 'Condição das peças desligada.');
  }
  async function salvaConfig() {
    const novo = {}; let erro = '';
    document.querySelectorAll('.cfi').forEach(i => { const k = i.dataset.k, v = i.value.trim();
      if (k === 'feriados') { novo.feriados = v ? v.split(/[,;\s]+/).filter(Boolean).map(x => { const m = x.match(/^(\d{1,2})[\/-](\d{1,2})$/); return m ? B.mm2(m[2]) + '-' + B.mm2(m[1]) : x; }) : []; return; }
      if (k === 'impDesde') { if (v && !/^\d{4}-\d{2}$/.test(v)) erro = 'Mês do imposto no formato AAAA-MM (ex.: 2026-11).'; novo[k] = v; return; }
      if (v === '') return; const n = Number(v.replace(/\./g, '').replace(',', '.')); if (!isFinite(n) || n < 0) { erro = 'Valor inválido em “' + i.closest('.cfr').querySelector('b').textContent + '”.'; return; } novo[k] = n; });
    if (erro) return toast(erro, true);
    // feriados digitados como DD-MM viram MM-DD (formato que o sistema usa)
    if (novo.feriados) novo.feriados = novo.feriados.map(x => /^\d{2}-\d{2}$/.test(x) ? x : x);
    let atual = Object.assign({}, S.D.cfg.find(x => x.id === 'params') || {});
    if (sb) { const { data, error } = await sb.from('docs').select('data').eq('colecao', 'cfg').eq('id', 'params').maybeSingle(); if (error) return toast('Não consegui ler a configuração atual.', true); if (data) atual = Object.assign({}, data.data); }
    delete atual.id; const obj = Object.assign(atual, novo);
    if (sb) { const { error } = await sb.from('docs').upsert({ colecao: 'cfg', id: 'params', data: obj, updated_at: new Date().toISOString(), updated_by: S.user && S.user.email }); if (error) return toast('Não salvou: ' + error.message, true); }
    const i = S.D.cfg.findIndex(x => x.id === 'params'), o = Object.assign({}, obj, { id: 'params' }); if (i >= 0) S.D.cfg[i] = o; else S.D.cfg.push(o);
    S.cfgEdit = false; render(); toast('Salvo.');
  }
  function toast(msg, bad) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); } t.className = 'glass' + (bad ? ' bad' : ''); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3800); }

  /* ---------- BUSCA (⌘K) ---------- */
  let CMD = [], cmdSel = 0;
  function cmdItems() {
    const it = [{ g: 'Telas', ic: 'pulso', t: 'Pulso', run: () => go('pulso') }, { g: 'Telas', ic: 'estoque', t: 'Estoque inteligente', run: () => go('estoque') }];
    MODS.forEach(m => it.push({ g: 'Módulos', ic: m[0], t: m[1], s: m[3], run: () => abreApp(m[2]) }));
    CFT.forEach(x => it.push({ g: 'Configurações', ic: 'gear', t: x[1], s: 'configurações', run: () => { S.cfgTab = x[0]; S.cfgEdit = false; S.cf = null; S.page = ''; go('config'); } }));
    it.push({ g: 'Ações', ic: 'plus', t: 'Nova venda', run: () => abreApp('vendas-lancar') });
    [['auto', 'Tema: acompanhar o aparelho'], ['dark', 'Tema: escuro'], ['light', 'Tema: claro']].forEach(x => it.push({ g: 'Ações', ic: 'moon', t: x[1], run: () => { aplicaTema(x[0]); salvaAparencia(); } }));
    CORES.forEach(x => it.push({ g: 'Ações', ic: 'moon', t: 'Cores: ' + x[1].toLowerCase(), run: () => { aplicaCor(x[0]); salvaAparencia(); } }));
    S.D.produtos.forEach(p => it.push({ g: 'Produtos', ic: 'estoque', t: tc(p.nome) + ' ' + B.medP(p), s: B.grupoCat(p.cat), run: () => sheetProd(p.id) }));
    const cl = new Map(); S.D.vendas.forEach(v => { if (v.cliente) cl.set(semAc(v.cliente), v.cliente); });
    [...cl.values()].forEach(c => it.push({ g: 'Clientes', ic: 'user', t: tc(c), run: () => sheetCliente(c) }));
    return it;
  }
  function openCmd() { const c = $('#cmd'); c.classList.add('on'); $('#scrim').classList.add('on'); const q = $('#cmdq'); q.value = ''; fillCmd(''); setTimeout(() => q.focus(), 30); }
  function closeCmd() { const c = $('#cmd'); if (c) c.classList.remove('on'); if (!$('#sheet.on')) { const s = $('#scrim'); if (s) s.classList.remove('on'); } }
  function fillCmd(q) {
    const all = cmdItems(), w = semAc(q).split(/\s+/).filter(Boolean);
    CMD = (w.length ? all.filter(x => { const s = semAc(x.t + ' ' + (x.s || '') + ' ' + x.g); return w.every(k => s.includes(k)); }) : all.filter(x => x.g !== 'Produtos' && x.g !== 'Clientes')).slice(0, 40);
    cmdSel = 0; let g = '', h = '';
    CMD.forEach((x, i) => { if (x.g !== g) { g = x.g; h += '<div class="grp">' + esc(g) + '</div>'; } h += '<li data-ci="' + i + '" class="' + (i === cmdSel ? 'on' : '') + '">' + ic(x.ic) + esc(x.t) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</li>'; });
    $('#cmdl').innerHTML = h || '<div class="grp">Nada encontrado</div>';
  }
  function runCmd(i) { const x = CMD[i]; if (!x) return; closeCmd(); x.run(); }
  function go(p) { closeSheet(); closeCmd(); if (S.page !== p) { S.cfgEdit = false; S.cf = null; S.page = p; history.replaceState(null, '', '#' + p); render(); window.scrollTo({ top: 0 }); } }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-app],[data-cft],[data-quadros],[data-mpad],[data-mqab],[data-mqadd],[data-mqdel],[data-stadd],[data-stdel],[data-logorm],[data-cfgedit],[data-cfgcancel],[data-cfgsave],[data-tema],[data-cor-set],[data-cond],[data-sair],[data-mes],[data-hero],[data-cmd],[data-ci],[data-close],#scrim,[data-sheet],[data-go],[data-forma],[data-prod],[data-quad],[data-page-go],[data-page],[data-estf]');
    if (!t) return; const D = t.dataset;
    if (S.page === 'config' && cfgClique(t, D)) return;
    if (D.app) { e.preventDefault(); return abreApp(D.app); }
    if (D.tema) { aplicaTema(D.tema); salvaAparencia(); return; }
    if (D.corSet) { aplicaCor(D.corSet); salvaAparencia(); return; }
    if (D.cond) return salvaCond(D.cond === '1');
    if ('sair' in D) { sb.auth.signOut().then(() => location.reload()); return; }
    if (D.mes) { let ym = S.ym; ym = +D.mes < 0 ? B.prevYM(ym) : nextYM(ym); if (ym > B.today().slice(0, 7)) return; S.ym = ym; return render(); }
    if (D.hero) { S.hero = D.hero; guarda('bc2-hero', D.hero); salvaAparencia(); return render(); }
    if ('cmd' in D) { e.preventDefault(); return openCmd(); }
    if (D.ci != null) return runCmd(+D.ci);
    if ('close' in D || t.id === 'scrim') { closeSheet(); closeCmd(); return; }
    if (D.quad) { e.stopPropagation(); S.estF = D.quad; S.scrollTo = '#prodtbl'; if (S.page !== 'estoque') { S.page = 'estoque'; location.hash = 'estoque'; } return render(); }
    if (D.prod) return sheetProd(D.prod);
    if (D.estf != null) { e.preventDefault(); closeSheet(); S.estF = D.estf; if (S.page !== 'estoque') { S.page = 'estoque'; location.hash = 'estoque'; } if (D.estf) S.scrollTo = '#prodtbl'; return render(); }
    if (D.page) { e.preventDefault(); return go(D.page); }
    if (D.pageGo) return go(D.pageGo);
    if (D.sheet === 'pe') return openSheet(sheetPE());
    if (D.sheet === 'dre') return openSheet(sheetDRE());
    if (D.sheet === 'vendascb') { const C = B.cfg(S.D), P = B.pedidos(S.D, C, B.vendasMes(S.D, S.ym).filter(v => B.ehCB(B.catDe(S.D, v)))); return openSheet(sheetVendas('Colchões e bases', mesNome(S.ym) + ' · ' + P.length + ' vendas · ticket ' + brl(P.length ? P.reduce((a, g) => a + g.fat, 0) / P.length : 0) + ' · só os itens de colchão e base', P)); }
    if (D.sheet === 'attach') return openSheet(sheetAttach());
    if (D.sheet === 'menu') return openSheet('<h2>Menu</h2><div class="sub">Big Colchões · Gestão 2027</div><div class="mods" style="grid-template-columns:1fr 1fr">' + menuEst().ord.filter(k => k[0] !== '#' && k !== 'resumo' && !menuEst().oc.includes(k)).map(k => { if (k === 'pulso') return '<a class="mod" href="#pulso" data-page="pulso">' + ic('pulso') + '<b>Pulso</b><span>Lucro, metas e alertas</span></a>'; if (NAVX[k]) return '<a class="mod" href="#estoque" data-page="estoque">' + ic('estoque') + '<b>Estoque inteligente</b><span>Giro e compras</span></a>'; const m = MODS.find(x => navId(x) === k); return '<a class="mod" href="#app/' + m[2] + '" data-app="' + m[2] + '">' + ic(m[0]) + '<b>' + m[1] + '</b><span>' + m[3] + '</span></a>'; }).join('') + '<a class="mod" href="#config" data-page="config">' + ic('gear') + '<b>Configurações</b><span>Aparência, loja e menu</span></a>' + '</div>');
    if (D.sheet === 'gmroi') return openSheet(sheetGmroi());
    if (D.cfgedit != null) { S.cfgEdit = true; return render(); }
    if (D.cfgcancel != null) { S.cfgEdit = false; S.cf = null; return render(); }
    if (D.cfgsave != null) return salvaAba();
    if (D.sheet === 'alertas') { const A = B.pulso(S.D, S.ym); return openSheet('<h2>O que mudou</h2><div class="sub">' + mesNome(S.ym) + ' · ordenado pelo impacto em reais</div><div class="alerts">' + A.map(a => '<div class="al ' + a.t + '" data-go="' + esc(a.go) + '"><div class="dot">' + ic(a.ic) + '</div><div><b>' + esc(a.tit) + '</b><span>' + esc(a.sub) + '</span></div>' + (a.imp > 1 ? '<em>' + brl0(a.imp) + '</em>' : '') + '</div>').join('') + '</div>'); }
    if (D.forma != null) { const C = B.cfg(S.D), V = B.vendasMes(S.D, S.ym), f = B.porForma(S.D, V)[+D.forma]; const P = B.pedidos(S.D, C, V).filter(g => B.formaDe(g) === f.k); return openSheet(sheetVendas(f.k, mesNome(S.ym) + ' · ' + P.length + ' vendas · margem ' + pct(f.pm), P)); }
    if (D.go) { const g = D.go; if (g.startsWith('v1:')) return abreApp(g.slice(3)); if (g === 'pulso') return openSheet(sheetPE()); if (g === 'estoque') return go('estoque');
      if (g === 'vendas') { const C = B.cfg(S.D); return openSheet(sheetVendas('Vendas de ' + MES[+S.ym.slice(5, 7) - 1], 'margem de cada venda, antes dos custos fixos', B.pedidos(S.D, C, B.vendasMes(S.D, S.ym)))); } }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'cmdq') return fillCmd(e.target.value);
    if (e.target.id === 'estq') { S.estQ = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#estq'); q.focus(); q.setSelectionRange(pos, pos); return; }
    const k = e.target.dataset && e.target.dataset.sim; if (!k) return;
    S.sim[k] = +e.target.value; const lab = { desconto: 'sv-d', reajuste: 'sv-r', pixShare: 'sv-p' }[k]; $('#' + lab).textContent = S.sim[k] + '%'; $('#simout').innerHTML = simOut();
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return $('#cmd.on') ? closeCmd() : openCmd(); }
    if (e.key === 'Escape') { closeCmd(); closeSheet(); return; }
    if (e.key === 'Enter' && e.target.matches && e.target.matches('[role=button]')) { e.target.click(); return; }
    if ($('#cmd.on')) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cmdSel = Math.max(0, Math.min(CMD.length - 1, cmdSel + (e.key === 'ArrowDown' ? 1 : -1))); document.querySelectorAll('#cmdl li').forEach((li, i) => li.classList.toggle('on', i === cmdSel)); const on = $('#cmdl li.on'); if (on) on.scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') runCmd(cmdSel); }
  });

  confereVersao();
  boot();
})();
