// Quantidades em kg são armazenadas em gramas. Valores monetários usam centavos.
export const itemUnit = item => item?.unit === 'kg' ? 'kg' : 'un';
export function quantityToStorage(value, unit) {
  const raw = String(value).trim();
  if (unit === 'un') {
    if (!/^\d+$/.test(raw)) return NaN;
    const quantity = Number(raw);
    return quantity >= 1 && quantity <= 9999 ? quantity : NaN;
  }
  if (unit !== 'kg' || !/^\d+(?:[,.]\d{1,3})?$/.test(raw)) return NaN;
  const [whole, fraction = ''] = raw.replace(',', '.').split('.');
  const grams = Number(whole) * 1000 + Number(fraction.padEnd(3, '0'));
  return Number.isSafeInteger(grams) && grams >= 1 && grams <= 9999000 ? grams : NaN;
}
export function quantityInput(item) {
  if (!item) return '1';
  return itemUnit(item) === 'kg' ? String(item.quantity / 1000).replace('.', ',') : String(item.quantity);
}
export function quantityLabel(item) {
  const unit = itemUnit(item);
  const amount = unit === 'kg' ? item.quantity / 1000 : item.quantity;
  return amount.toLocaleString('pt-BR', {maximumFractionDigits:3}) + ' ' + unit;
}
export function lineTotal(item) {
  return Math.round(item.quantity * item.price_cents / (itemUnit(item) === 'kg' ? 1000 : 1));
}
export const total = items => items.reduce((sum, item) => sum + lineTotal(item), 0);
