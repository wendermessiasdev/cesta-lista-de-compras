import { quantityToStorage, itemUnit } from './shopping.js';

const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const numbers = { zero:0, um:1, uma:1, dois:2, duas:2, tres:3, quatro:4, cinco:5, seis:6, sete:7, oito:8, nove:9, dez:10, onze:11, doze:12, treze:13, catorze:14, quatorze:14, quinze:15, dezesseis:16, dezessete:17, dezoito:18, dezenove:19, vinte:20, trinta:30, quarenta:40, cinquenta:50, sessenta:60, setenta:70, oitenta:80, noventa:90, cem:100, cento:100, mil:1000 };
function numberValue(s) {
  s = plain(s).replace(/^(?:r\$|(?:real|reais)\s*)\s*/, '').trim();
  if (/^\d+(?:[,.]\d+)?$/.test(s)) return Number(s.replace(',', '.'));
  const words = s.split(/\s+/).filter(w => w !== 'e');
  if (!words.length || words.some(w => !(w in numbers))) return NaN;
  let sum = 0;
  for (const w of words) sum = w === 'mil' ? (sum || 1) * 1000 : sum + numbers[w];
  return sum;
}
function priceValue(s) {
  s = plain(s).replace(/^r\$\s*/, '').replace(/\s+(?:o|por)\s+(?:quilo|kg|unidade)$/, '').trim();
  const colloquial = s.match(/^(\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\s+e\s+(cinquenta|sessenta|setenta|oitenta|noventa|\d{2})$/);
  if (colloquial) return numberValue(colloquial[1]) * 100 + numberValue(colloquial[2]);
  const cents = s.match(/^(?:(.*?)\s+(?:real|reais)\s*(?:e\s*)?)?(.*?)\s*centavos?$/);
  if (cents) {
    const reais = cents[1] ? numberValue(cents[1]) : 0;
    const centavos = numberValue(cents[2]);
    return Number.isFinite(reais) && Number.isFinite(centavos) && centavos < 100 ? reais * 100 + centavos : NaN;
  }
  const n = numberValue(s.replace(/\s+(?:real|reais)$/, ''));
  const result = Math.round(n * 100);
  return Number.isSafeInteger(result) && result >= 0 && result <= 100000000 ? result : NaN;
}
const commands = '(?:adicion(?:e|ar|a)|coloque|inclua|remov(?:a|er|e)|exclua|retire|marque|marcar|altere|alterar|mude|mudar|consulte|consultar|quanto|qual)';
function quantityAndName(s) {
  const match = plain(s).match(/^(\d+(?:[,.]\d+)?|[a-z]+(?:\s+e\s+[a-z]+)?)\s*(quilos?|quilogramas?|kg|unidades?|un)\s+(?:de\s+)?(.+)$/);
  if (match) {
    const amount = numberValue(match[1]);
    return {quantity:String(amount), unit:/^(quilo|quilograma|kg)/.test(match[2]) ? 'kg' : 'un', name:match[3]};
  }
  const m = plain(s).match(/^(\d+(?:[,.]\d+)?|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\s+(?:de\s+)?(.+)$/);
  return m ? {quantity:String(numberValue(m[1])),unit:'un',name:m[2]} : {quantity:'1',unit:'un',name:plain(s)};
}
function cleanName(s) { return s.replace(/^(?:o|a|os|as|de)\s+/, '').replace(/[.!?]+$/, '').trim(); }

// O interpretador apenas propõe ações. A interface resolve os itens e pede confirmação.
export function parseVoice(text) {
  const original = String(text).normalize('NFC').trim();
  const normalized = plain(original).replace(/[.!?]+$/g, '');
  if (!normalized) return [];
  const parts = normalized.split(new RegExp('\\s+(?:e\\s+|depois\\s+|entao\\s+)(?=' + commands + '\\b)|[;\\n]+|,\\s*(?=' + commands + '\\b)', 'g'));
  let cursor = 0;
  return parts.map(part => {
    const start = normalized.indexOf(part, cursor);
    cursor = start + part.length;
    const restore = name => {
      const offset = part.lastIndexOf(name);
      return offset < 0 ? name : original.slice(start + offset, start + offset + name.length);
    };
    let m;
    if ((m = part.match(/^(?:adicione|adicionar|adiciona|coloque|inclua)\s+(.+)$/))) {
      const priceMatch = m[1].match(/\s+(?:a|por|custando)\s+((?:r\$\s*)?(?:\d|zero\b|um\b|uma\b|dois\b|duas\b|tres\b|quatro\b|cinco\b|seis\b|sete\b|oito\b|nove\b|dez\b|onze\b|doze\b|quinze\b|vinte\b|trinta\b|quarenta\b|cinquenta\b|sessenta\b|setenta\b|oitenta\b|noventa\b|cem\b|cento\b).*)$/);
      const parsed = quantityAndName(priceMatch ? m[1].slice(0, priceMatch.index) : m[1]);
      return {action:'adicionar', ...parsed, name:restore(parsed.name), priceCents:priceMatch ? priceValue(priceMatch[1]) : null};
    }
    if ((m = part.match(/^(?:remova|remover|remove|exclua|retire)\s+(.+)$/))) return {action:'remover',name:restore(cleanName(m[1]))};
    if ((m = part.match(/^(?:marque|marcar)\s+(.+?)\s+como\s+(?:ja\s+)?(comprado|comprada|nao comprado|nao comprada|pendente)$/))) return {action:'marcar_comprado',name:restore(cleanName(m[1])),checked:/^comprad/.test(m[2])};
    if ((m = part.match(/^(?:altere|alterar|mude|mudar)\s+(?:a\s+)?quantidade\s+(?:de|do|da)\s+(.+?)\s+para\s+(.+)$/))) {
      const q = m[2].match(/^(.*?)(?:\s+(quilos?|quilogramas?|kg|unidades?|un))?$/);
      return {action:'alterar_quantidade',name:restore(cleanName(m[1])),quantity:String(numberValue(q[1])),unit:q[2] ? (/^(quilo|quilograma|kg)/.test(q[2]) ? 'kg' : 'un') : null};
    }
    if (/^(?:consultar total|consulte o total|quanto (?:esta|e|da|deu)(?: o)? total|qual (?:e )?(?:o )?total|quanto custa a lista)$/.test(part)) return {action:'consultar_total'};
    return {action:'desconhecida',text:part};
  });
}
export function findVoiceItem(name, items) {
  const matches = items.filter(i => plain(i.name) === plain(name));
  return matches.length === 1 ? matches[0] : null;
}
export function voiceQuantity(quantity, unit, item) {
  return quantityToStorage(quantity, unit || itemUnit(item));
}
