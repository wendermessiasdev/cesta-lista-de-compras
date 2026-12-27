import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVoice, findVoiceItem, voiceQuantity } from './voice.js';

test('interpreta quilos, centavos e mantém acentos', () => {
  assert.deepEqual(parseVoice('Adicione dois quilos de maçã a cinco reais o quilo'), [
    {action:'adicionar',name:'maçã',quantity:'2',unit:'kg',priceCents:500}
  ]);
  assert.equal(parseVoice('Adicione 5kg de açúcar')[0].name, 'açúcar');
  assert.equal(parseVoice('Adicione leite a cinquenta centavos')[0].priceCents, 50);
  assert.equal(parseVoice('Adicione leite a um real')[0].priceCents, 100);
  assert.equal(parseVoice('Adicione leite a um real e cinquenta centavos')[0].priceCents, 150);
  assert.equal(parseVoice('Adicione leite a cinco reais e noventa centavos')[0].priceCents, 590);
  assert.equal(parseVoice('Adicione leite a cinco e noventa')[0].priceCents, 590);
  assert.equal(parseVoice('Adicione pão')[0].priceCents, null);
});

test('interpreta múltiplas ações e comandos de lista', () => {
  const actions = parseVoice('Marque o pão como já comprado e remova a carne');
  assert.deepEqual(actions, [
    {action:'marcar_comprado',name:'pão',checked:true},
    {action:'remover',name:'carne'}
  ]);
  assert.deepEqual(parseVoice('Altere a quantidade de maçã para dois quilos')[0],
    {action:'alterar_quantidade',name:'maçã',quantity:'2',unit:'kg'});
  assert.equal(parseVoice('Quanto está o total?')[0].action, 'consultar_total');
  assert.equal(parseVoice('Faça algo estranho')[0].action, 'desconhecida');
});

test('evita escolher produtos duplicados e converte quantidade em kg', () => {
  const items = [{name:'Pão',unit:'un'}, {name:'Pão',unit:'kg'}];
  assert.equal(findVoiceItem('pao', items), null);
  assert.equal(findVoiceItem('pao', items.slice(0,1)), items[0]);
  assert.equal(voiceQuantity('1,5', null, items[1]), 1500);
  assert.ok(Number.isNaN(voiceQuantity('0', null, items[0])));
});
