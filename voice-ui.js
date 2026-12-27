import { parseVoice, findVoiceItem, voiceQuantity } from './voice.js';
import { quantityToStorage, quantityLabel, itemUnit, total } from './shopping.js';

export function createVoiceControl({getItems, saveItem, deleteItem, render, toast, escape, money, priceToCents, icon, uuid}) {
  const dialog = document.querySelector('#voice-dialog');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition, listening = false, applying = false, pending = [];
  const status = message => { const el = dialog.querySelector('#voice-status'); if (el) el.textContent = message; };
  function stop() {
    if (recognition) { recognition.abort(); recognition = null; }
    listening = false;
  }
  function invalidate() {
    pending = [];
    dialog.querySelector('#voice-preview').replaceChildren();
    dialog.querySelector('#voice-apply').hidden = true;
  }
  function listen() {
    if (listening) { stop(); status('Gravação encerrada.'); dialog.querySelector('#voice-mic').textContent = 'Falar'; return; }
    if (!Recognition) { status('Seu navegador não oferece reconhecimento de voz. Digite o comando abaixo.'); return; }
    const session = new Recognition(); recognition = session;
    session.lang = 'pt-BR'; session.continuous = false; session.interimResults = false;
    session.onstart = () => {
      if (recognition !== session) return;
      listening = true; status('Ouvindo… fale seu comando.'); dialog.querySelector('#voice-mic').textContent = 'Parar';
    };
    session.onresult = event => {
      if (recognition !== session) return;
      const field = dialog.querySelector('#voice-text');
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) field.value = (field.value.trim() + ' ' + event.results[i][0].transcript).trim();
      }
      invalidate(); status('Confira o texto e toque em Interpretar.');
    };
    session.onerror = event => {
      if (recognition !== session) return;
      status(event.error === 'not-allowed' ? 'Microfone não autorizado. Verifique a permissão do navegador ou digite o comando.' : 'Não foi possível reconhecer a fala. Tente novamente ou digite o comando.');
    };
    session.onend = () => {
      if (recognition !== session) return;
      recognition = null; listening = false;
      dialog.querySelector('#voice-mic').textContent = 'Falar';
      if (dialog.querySelector('#voice-status').textContent.startsWith('Ouvindo')) status('Nenhuma fala reconhecida. Tente novamente.');
    };
    try { session.start(); } catch { recognition = null; status('Não foi possível iniciar o microfone. Digite o comando abaixo.'); }
  }
  function describe(a) {
    if (a.action === 'adicionar') return `Adicionar ${escape(a.name)} · ${escape(a.quantity)} ${a.unit}`;
    if (a.action === 'remover') return `Excluir ${escape(a.name)}`;
    if (a.action === 'marcar_comprado') return `${a.checked ? 'Marcar como comprado' : 'Marcar como pendente'} · ${escape(a.name)}`;
    if (a.action === 'alterar_quantidade') return `Alterar quantidade de ${escape(a.name)} para ${escape(a.quantity)} ${escape(a.unit || '')}`;
    if (a.action === 'consultar_total') return `Total atual · ${money(total(getItems()))}`;
    return `Comando não reconhecido · ${escape(a.text)}`;
  }
  function preview() {
    stop(); dialog.querySelector('#voice-mic').textContent = 'Falar';
    pending = parseVoice(dialog.querySelector('#voice-text').value);
    const area = dialog.querySelector('#voice-preview');
    const invalid = pending.some(a => a.action === 'desconhecida' ||
      (a.action !== 'adicionar' && a.action !== 'consultar_total' && !findVoiceItem(a.name, getItems())) ||
      (a.action === 'adicionar' && (!a.name || a.name.length > 100 || !Number.isFinite(quantityToStorage(a.quantity, a.unit)))) ||
      (a.action === 'alterar_quantidade' && !Number.isFinite(voiceQuantity(a.quantity, a.unit, findVoiceItem(a.name, getItems())))));
    area.innerHTML = pending.length ? `<h3>Confira as ações</h3>${pending.map((a,i) => `<div class="voice-action"><strong>${describe(a)}</strong>${a.action === 'adicionar' ? `<label>Preço ${a.unit === 'kg' ? 'por kg' : 'unitário'} (R$)<input data-voice-price="${i}" inputmode="decimal" placeholder="Informe o preço" value="${Number.isFinite(a.priceCents) ? (a.priceCents/100).toFixed(2).replace('.',',') : ''}"></label>` : ''}</div>`).join('')}` : '';
    status(invalid ? 'Revise o texto. Use nomes exatos e únicos da lista e quantidades válidas.' : pending.length ? 'Nada foi alterado ainda. Confira antes de confirmar.' : 'Digite ou fale um comando primeiro.');
    dialog.querySelector('#voice-apply').hidden = !pending.length || invalid || pending.every(a => a.action === 'consultar_total');
  }
  async function apply() {
    if (applying || !pending.length) return;
    const prices = [...dialog.querySelectorAll('[data-voice-price]')];
    for (const input of prices) {
      const cents = priceToCents(input.value);
      if (!Number.isFinite(cents)) { status('Informe um preço válido para cada produto novo.'); input.focus(); return; }
      pending[Number(input.dataset.voicePrice)].priceCents = cents;
    }
    applying = true; stop();
    const controls = [...dialog.querySelectorAll('button, input, textarea')];
    controls.forEach(el => el.disabled = true);
    let changed = 0;
    try {
      while (pending.length) {
        const a = pending[0];
        if (a.action === 'adicionar') {
          const quantity = quantityToStorage(a.quantity, a.unit);
          await saveItem({id:uuid(),name:a.name,unit:a.unit,quantity,price_cents:a.priceCents,checked:false}, false);
          changed++;
        } else if (a.action !== 'consultar_total') {
          const item = findVoiceItem(a.name, getItems());
          if (!item) throw new Error('O produto não foi encontrado de forma única. Revise o comando.');
          if (a.action === 'remover') await deleteItem(item.id);
          else if (a.action === 'marcar_comprado') await saveItem({...item,checked:a.checked}, true);
          else if (a.action === 'alterar_quantidade') {
            const unit = a.unit || itemUnit(item), quantity = voiceQuantity(a.quantity, unit, item);
            if (!Number.isFinite(quantity)) throw new Error('Quantidade inválida.');
            await saveItem({...item,unit,quantity}, true);
          }
          changed++;
        }
        pending.shift();
      }
      dialog.close(); render(); toast('Comandos aplicados.');
    } catch (error) {
      render();
      dialog.querySelector('#voice-preview').innerHTML = '';
      dialog.querySelector('#voice-apply').hidden = true;
      dialog.querySelector('#voice-text').value = '';
      status(`${changed ? `${changed} alteração(ões) salva(s). ` : ''}${error.message || 'Falha ao salvar.'} Digite novamente apenas o que falta.`);
      pending = [];
    } finally { applying = false; controls.forEach(el => el.disabled = false); }
  }
  function open() {
    stop(); pending = [];
    dialog.innerHTML = `<div class="dialog-head"><h2 id="voice-title">Comando de voz</h2><button type="button" class="icon-button" id="voice-close" aria-label="Fechar">${icon('close')}</button></div>
      <div class="form-grid voice-form"><p>Fale ou digite um comando para sua lista.</p>
      <button type="button" class="secondary" id="voice-mic" ${Recognition ? '' : 'disabled'}>${icon('mic')} Falar</button>
      <p class="form-note">O reconhecimento depende do navegador e pode usar o serviço de voz do fornecedor.</p>
      <label>Comando<textarea id="voice-text" rows="3" placeholder="Ex.: Adicione dois quilos de maçã a cinco reais o quilo"></textarea></label>
      <p id="voice-status" class="form-note" role="status" aria-live="polite">${Recognition ? 'Ex.: Marque o pão como comprado.' : 'Voz indisponível neste navegador. Você pode digitar o comando.'}</p>
      <div id="voice-preview"></div></div>
      <div class="dialog-actions"><button type="button" class="secondary" id="voice-parse">Interpretar</button><button type="button" class="primary" id="voice-apply" hidden>Confirmar alterações</button></div>`;
    dialog.querySelector('#voice-close').onclick = () => dialog.close();
    dialog.querySelector('#voice-mic').onclick = listen;
    dialog.querySelector('#voice-text').oninput = invalidate;
    dialog.querySelector('#voice-parse').onclick = preview;
    dialog.querySelector('#voice-apply').onclick = apply;
    dialog.showModal();
  }
  dialog.addEventListener('cancel', e => { if (applying) e.preventDefault(); });
  dialog.addEventListener('close', stop);
  return {open};
}
