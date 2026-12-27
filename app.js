import { heroArt, productArt } from './art.js';
import * as firebase from './firebase-client.js';
import { itemUnit, quantityToStorage, quantityInput, quantityLabel, lineTotal, total } from './shopping.js';
import { createVoiceControl } from './voice-ui.js';

const icons = {
  basket:'<path d="m3 10 2 10h14l2-10H3Zm5 0 4-7 4 7M9 13l1 4m5-4-1 4"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h1m-1 6h1m-1 6h1"/>',
  chart:'<path d="M4 20h16M7 16v-5m5 5V5m5 11V8"/>',
  settings:'<path d="m9 3-.6 2.3-2 .9-2.1-.9-2 3.4 1.8 1.6v2.4l-1.8 1.6 2 3.4 2.1-.9 2 .9L9 20h4l.6-2.3 2-.9 2.1.9 2-3.4-1.8-1.6v-2.4l1.8-1.6-2-3.4-2.1.9-2-.9L13 3z"/><circle cx="11" cy="11.5" r="3"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="m4 16 11-11 4 4L8 20H4v-4Zm9-9 4 4"/>',
  cloud:'<path d="M7 18a5 5 0 0 1-1-9.9 7 7 0 0 1 13.4 2A4 4 0 0 1 18 18H7Z"/>',
  device:'<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
  wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M5 6V4h13m3 8h-5a2 2 0 0 0 0 4h5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
const artFor = name => {
  const n = name.toLocaleLowerCase('pt-BR');
  if (/tomate|extrato|molho/.test(n)) return 'tomato';
  if (/leite|iogurte|queijo/.test(n)) return 'milk';
  if (/banana/.test(n)) return 'banana';
  if (/pão|pao|biscoito|torrada/.test(n)) return 'bread';
  if (/cenoura|legume/.test(n)) return 'carrot';
  return 'other';
};
const uuid = () => crypto.randomUUID();
const money = cents => (cents / 100).toLocaleString('pt-BR', {style:'currency',currency:'BRL'});
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
let localItems = read('cesta.items.v1', []);
if (!Array.isArray(localItems)) localItems = [];
let currentUser = null;
let items = [];
let authState = 'loading';
let page = 'list', busy = false, toastTimer;
const app = document.querySelector('#app');
const itemDialog = document.querySelector('#item-dialog');
const settingsDialog = document.querySelector('#settings-dialog');
function toast(message) {
  const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}
const googleMark = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2.5 24 .5 14.7.5 6.6 5.8 2.7 13.5l7.8 6C12.4 13.6 17.7 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.9 7.2l7.6 5.9c4.5-4.2 7.1-10.3 7.1-17.6Z"/><path fill="#FBBC05" d="M10.5 28.5a14.7 14.7 0 0 1 0-9l-7.8-6a24 24 0 0 0 0 21l7.8-6Z"/><path fill="#34A853" d="M24 47.5c6.5 0 12-2.1 15.4-5.4l-7.6-5.9c-2.1 1.4-4.7 2.2-7.8 2.2-6.3 0-11.6-4.1-13.5-9.9l-7.8 6C6.6 42.2 14.7 47.5 24 47.5Z"/></svg>`;
function loginView() {
  const loading = authState === 'loading';
  const failed = authState === 'data-error' || authState === 'sdk-error';
  return `<div class="login-shell">
    <header class="login-header"><div class="brand"><div class="brand-mark">${icon('basket')}</div><div><div class="brand-name">Cesta</div><div class="brand-sub">Compras do dia a dia</div></div></div></header>
    <main class="login-main"><div class="login-card">
      <div class="login-visual"><div class="login-art">${heroArt}</div><div class="login-visual-copy"><div class="eyebrow">Planejamento doméstico</div><h1>Torne suas compras mais fáceis.</h1><p>Liste os produtos, acompanhe os preços e confira o total em um só lugar.</p></div></div>
      <div class="login-content"><div class="eyebrow">Bem-vindo ao Cesta</div><h2>${failed ? 'Não foi possível carregar' : 'Entre na sua conta'}</h2><p>Acesse sua lista de compras com sua conta Google.</p>
        ${failed ? `<button class="google-button" data-action="${authState === 'data-error' ? 'retry' : 'reload'}">Tentar novamente</button>` : `<button class="google-button" data-action="google" ${loading ? 'disabled' : ''}>${googleMark} ${loading ? 'Carregando…' : 'Continuar com Google'}</button>`}
        ${authState === 'data-error' ? '<button class="secondary" data-action="signout">Sair da conta</button>' : ''}
        <div class="login-note">${icon('info')} Sua lista fica vinculada à sua conta.</div>
        <p id="login-error" class="form-error" role="alert">${escape(authMessage)}</p>
      </div>
    </div></main>
    <footer class="login-footer">Cesta · Compras do dia a dia</footer>
  </div>`;
}
function render() {
  if (authState !== 'signed-in') { app.innerHTML = loginView(); return; }
  const checked = items.filter(i => i.checked).length;
  const title = page === 'list' ? 'Lista de compras' : 'Resumo da compra';
  app.innerHTML = `<div class="shell">
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">${icon('basket')}</div><div><div class="brand-name">Cesta</div><div class="brand-sub">Compras do dia a dia</div></div></div>
      <div class="nav-label">Meu espaço</div>
      <nav class="nav" aria-label="Navegação principal">
        <button data-page="list" class="${page === 'list' ? 'active' : ''}" ${page === 'list' ? 'aria-current="page"' : ''}>${icon('list')} Lista de compras</button>
        <button data-page="summary" class="${page === 'summary' ? 'active' : ''}" ${page === 'summary' ? 'aria-current="page"' : ''}>${icon('chart')} Resumo da compra</button>
        <button data-action="settings">${icon('settings')} Minha conta</button>
      </nav>
      <div class="sidebar-bottom"><div class="storage-head"><span class="status-dot"></span>Conta Google</div><p class="account-email">${escape(currentUser?.email || 'Conta conectada')}</p></div>
    </aside>
    <main class="workspace">
      <header class="topbar"><div class="crumb">Meu espaço ${icon('chevron')} <strong>${title}</strong></div>
      <div class="top-badge">${icon('cloud')}Sincronizado</div></header>
      <div class="content">
        <div class="page-heading"><div class="eyebrow">Planejamento doméstico</div><h1>${title}</h1>
        <p>${page === 'list' ? 'Organize o que falta em casa e acompanhe os gastos da sua compra.' : 'Confira os valores e veja como sua compra se distribui.'}</p></div>
        <section class="hero" aria-label="Total da lista">
          <div class="hero-copy"><div class="hero-label">${icon('wallet')} Total da lista</div>
          <div class="hero-total">${money(total(items))}</div>
          <div class="hero-meta"><span>${items.length} ${items.length === 1 ? 'item' : 'itens'}</span><span>${checked} comprado${checked === 1 ? '' : 's'}</span></div></div>
          <div class="hero-art">${heroArt}</div>
        </section>
        ${page === 'list' ? listView() : summaryView()}
      </div>
    </main>
  </div>`;
}
function listView() {
  const visible = items;
  return `<section class="section">
    <div class="section-head"><div><h2>Itens da lista</h2><p>Gerencie produtos, quantidades e preços.</p></div>
    <div class="list-actions"><button class="secondary" data-action="voice">${icon('mic')} Voz</button>
    <button class="primary" data-action="add">${icon('plus')} Adicionar item</button></div></div>
    <div class="list-card">
      <div class="table-head"><span>Produto</span><span>Qtd.</span><span>Preço</span><span>Subtotal</span><span></span></div>
      ${visible.length ? visible.map(rowView).join('') : '<div class="empty">Sua lista está vazia. Adicione o primeiro item.</div>'}
      <div class="list-foot"><span>${visible.length} de ${items.length} itens</span><strong>${money(total(visible))}</strong></div>
    </div>
    <div class="hint">${icon('info')} Marque a caixa de um produto quando colocá-lo no carrinho.</div>
  </section>`;
}
function rowView(i) {
  const art = artFor(i.name);
  return `<div class="item-row">
    <div class="item-main"><input type="checkbox" class="check-item" data-check="${escape(i.id)}" aria-label="Marcar ${escape(i.name)} como comprado" ${i.checked ? 'checked' : ''}>
    <div class="product-art ${art}">${productArt(art)}</div><div><div class="item-name">${escape(i.name)}</div><div class="mobile-price">${money(i.price_cents)} / ${itemUnit(i)}</div></div></div>
    <span class="quantity">${quantityLabel(i)}</span><span class="money unit-price">${money(i.price_cents)} / ${itemUnit(i)}</span>
    <span class="money row-total">${money(lineTotal(i))}</span>
    <div class="row-actions"><button class="icon-button" data-edit="${escape(i.id)}" aria-label="Editar ${escape(i.name)}" title="Editar item">${icon('edit')}</button></div>
  </div>`;
}
function summaryView() {
  const checked = items.filter(i => i.checked);
  const breakdown = [...items].sort((a,b) => lineTotal(b)-lineTotal(a));
  const grandTotal = total(items);
  return `<section class="section"><div class="section-head"><div><h2>Visão geral</h2><p>Valores calculados a partir dos itens da lista.</p></div><button class="secondary" data-page="list">Ver lista</button></div>
  <div class="summary-grid">
    <div class="stat"><small>Valor no carrinho</small><strong>${money(total(checked))}</strong></div>
    <div class="stat"><small>Valor restante</small><strong>${money(total(items)-total(checked))}</strong></div>
    <div class="stat"><small>Itens comprados</small><strong>${checked.length} / ${items.length}</strong></div>
  </div></section>
  <section class="section"><div class="section-head"><div><h2>Gastos por item</h2><p>Distribuição do valor total da lista.</p></div></div>
  <div class="summary-list">${breakdown.length ? breakdown.map(i => `<div class="bar-row"><div class="bar-title"><span>${escape(i.name)}</span><span>${money(lineTotal(i))}</span></div><div class="bar-track"><div class="bar-fill" style="width:${grandTotal ? lineTotal(i) / grandTotal * 100 : 0}%"></div></div></div>`).join('') : '<div class="empty">Adicione itens para ver o resumo.</div>'}</div></section>`;
}
function dialogHead(title, close) {
  return `<div class="dialog-head"><h2>${title}</h2><button type="button" class="icon-button" data-close="${close}" aria-label="Fechar">${icon('close')}</button></div>`;
}
function priceToCents(value) {
  const raw = String(value).trim().replace(/^R\$\s*/, '');
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(raw)) return NaN;
  const [whole, fraction = ''] = raw.replace(',', '.').split('.');
  const cents = Number(whole)*100 + Number(fraction.padEnd(2,'0'));
  return Number.isSafeInteger(cents) && cents <= 100000000 ? cents : NaN;
}
function openItem(id) {
  const item = items.find(i => i.id === id);
  itemDialog.innerHTML = `${dialogHead(item ? 'Editar item' : 'Adicionar item','item')}
  <form id="item-form"><div class="form-grid">
    <label>Nome do produto<input name="name" maxlength="100" required placeholder="Ex.: Extrato de tomate" value="${escape(item?.name || '')}"></label>
    <div class="two"><label>Tipo de medida<select name="unit">
      <option value="un" ${itemUnit(item) === 'un' ? 'selected' : ''}>Unidade</option>
      <option value="kg" ${itemUnit(item) === 'kg' ? 'selected' : ''}>Quilo (kg)</option>
    </select></label>
    <label>Quantidade<input name="quantity" inputmode="decimal" required maxlength="9" value="${quantityInput(item)}"></label></div>
    <label><span id="price-label">Preço unitário (R$)</span><input name="price" inputmode="decimal" required placeholder="0,00" value="${item ? (item.price_cents/100).toFixed(2).replace('.',',') : ''}"></label>
    <div class="preview" id="preview">Subtotal · ${money(0)}</div><p class="form-error" id="item-error" role="alert"></p>
  </div><div class="dialog-actions">${item ? '<button type="button" class="secondary danger" id="delete-item">Excluir</button>' : ''}
  <button type="button" class="secondary" data-close="item">Cancelar</button><button class="primary" type="submit">Salvar item</button></div></form>`;
  const form = itemDialog.querySelector('form');
  const update = () => {
    const cents = priceToCents(form.elements.price.value);
    const unit = form.elements.unit.value;
    const quantity = quantityToStorage(form.elements.quantity.value,unit);
    itemDialog.querySelector('#price-label').textContent = unit === 'kg' ? 'Preço por quilo (R$/kg)' : 'Preço unitário (R$)';
    const subtotal = Number.isFinite(cents) && Number.isFinite(quantity) ? lineTotal({unit,quantity,price_cents:cents}) : 0;
    itemDialog.querySelector('#preview').textContent = 'Subtotal · ' + money(subtotal);
  };
  form.addEventListener('input', update); form.addEventListener('change', update); update();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim(), unit = form.elements.unit.value;
    const quantity = quantityToStorage(form.elements.quantity.value,unit), price_cents = priceToCents(form.elements.price.value);
    const error = itemDialog.querySelector('#item-error');
    if (!name || !Number.isFinite(quantity) || !Number.isFinite(price_cents)) {
      error.textContent = 'Informe um nome, uma quantidade válida e um preço. Em kg, use até três casas decimais.'; return;
    }
    const next = {id:item?.id || uuid(),name,unit,quantity,price_cents,checked:item?.checked || false};
    try {
      await saveItem(next, Boolean(item)); itemDialog.close(); render(); toast('Item salvo.');
    } catch (err) { error.textContent = err.message; }
  });
  if (item) itemDialog.querySelector('#delete-item').onclick = async () => {
    if (!confirm('Excluir este item da lista?')) return;
    try { await deleteItem(item.id); itemDialog.close(); render(); toast('Item excluído.'); }
    catch (err) { itemDialog.querySelector('#item-error').textContent = err.message; }
  };
  itemDialog.showModal();
}

function friendlyError(error) {
  const code = error?.code || '';
  if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') return 'Ative o provedor Google em Authentication no Firebase Console.';
  if (code === 'auth/unauthorized-domain') return 'Adicione este domínio em Authentication → Settings → Authorized domains.';
  if (code === 'auth/popup-blocked') return 'Permita pop-ups para este site e tente novamente.';
  if (code === 'auth/popup-closed-by-user') return 'O login foi cancelado.';
  if (code === 'permission-denied') return 'Acesso ao Firestore negado. Confira as regras publicadas.';
  if (code === 'unavailable' || code === 'auth/network-request-failed') return 'Sem conexão com o Firebase. Tente novamente.';
  return error?.message || 'Não foi possível concluir a operação.';
}
let authMessage = '';
async function loadUser(user) {
  const generation = ++authGeneration;
  currentUser = user;
  items = [];
  authMessage = '';
  if (!user) { authState = 'signed-out'; render(); return; }
  authState = 'loading'; render();
  try {
    const rows = await firebase.loadItems(user.uid);
    if (generation !== authGeneration) return;
    items = rows; authState = 'signed-in';
  } catch (error) {
    if (generation !== authGeneration) return;
    authState = 'data-error'; authMessage = friendlyError(error);
  }
  render();
}
let authGeneration = 0;
async function saveItem(item, exists) {
  if (!currentUser) throw new Error('Entre com Google para continuar.');
  const uid = currentUser.uid;
  await firebase.saveItem(uid,item,exists);
  if (currentUser?.uid !== uid) return;
  items = exists ? items.map(i => i.id === item.id ? item : i) : [...items,item];
}
async function deleteItem(id) {
  if (!currentUser) throw new Error('Entre com Google para continuar.');
  const uid = currentUser.uid;
  await firebase.deleteItem(uid,id);
  if (currentUser?.uid === uid) items = items.filter(i => i.id !== id);
}
async function googleLogin() {
  const button = document.querySelector('[data-action="google"]');
  const error = document.querySelector('#login-error');
  button.disabled = true; error.textContent = '';
  try { await firebase.signInGoogle(); }
  catch (err) { error.textContent = friendlyError(err); }
  finally { button.disabled = false; }
}
async function signOut() {
  try { await firebase.signOutGoogle(); }
  catch (error) { toast(friendlyError(error)); }
}
function openSettings() {
  settingsDialog.innerHTML = dialogHead('Minha conta','settings') +
    '<div class="form-grid"><div class="preview">Conectado com Google</div>' +
    '<p class="account-email"><strong>E-mail conectado</strong><br>' + escape(currentUser?.email || 'E-mail indisponível') + '</p>' +
    (localItems.length ? '<button class="secondary" id="import-local">Importar lista antiga deste navegador</button>' : '') +
    '<button class="secondary" id="sign-out">Sair da conta</button></div>' +
    '<p class="form-error" id="settings-error" role="alert"></p>';
  settingsDialog.querySelector('#sign-out').onclick = async () => { await signOut(); settingsDialog.close(); };
  const importButton = settingsDialog.querySelector('#import-local');
  if (importButton) importButton.onclick = async () => {
    if (!confirm('Importar a lista antiga deste navegador para sua conta Google? Repetir pode gerar duplicatas.')) return;
    importButton.disabled = true;
    try {
      const uid = currentUser.uid;
      await firebase.importItems(uid,localItems.map(i => ({...i,id:uuid()})));
      const rows = await firebase.loadItems(uid);
      if (currentUser?.uid !== uid) return;
      items = rows; settingsDialog.close(); render(); toast('Itens importados.');
    } catch (err) { settingsDialog.querySelector('#settings-error').textContent = friendlyError(err); }
    finally { importButton.disabled = false; }
  };
  settingsDialog.showModal();
}
const voiceControl = createVoiceControl({getItems:() => items, saveItem, deleteItem, render, toast, escape, money, priceToCents, icon, uuid});
document.addEventListener('click', e => {
  const button = e.target.closest('button'); if (!button) return;
  if (button.dataset.close === 'item') itemDialog.close();
  if (button.dataset.close === 'settings') settingsDialog.close();
  if (button.dataset.page) { page = button.dataset.page; render(); }
  if (button.dataset.action === 'add') openItem();
  if (button.dataset.action === 'voice') voiceControl.open();
  if (button.dataset.action === 'settings') openSettings();
  if (button.dataset.action === 'google') googleLogin();
  if (button.dataset.action === 'retry') loadUser(currentUser);
  if (button.dataset.action === 'reload') location.reload();
  if (button.dataset.action === 'signout') signOut();
  if (button.dataset.edit) openItem(button.dataset.edit);
});
document.addEventListener('change', async e => {
  const input = e.target;
  if (!input.dataset.check || busy) return;
  const item = items.find(i => i.id === input.dataset.check); if (!item) return;
  busy = true; input.disabled = true;
  try { await saveItem({...item,checked:input.checked},true); render(); }
  catch (err) { input.checked = item.checked; toast(err.message); }
  finally { busy = false; input.disabled = false; }
});
render();
firebase.initializeFirebase(loadUser, error => {
  authState = 'sdk-error'; authMessage = friendlyError(error); render();
});
