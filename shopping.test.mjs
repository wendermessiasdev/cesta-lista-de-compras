import test from 'node:test';
import assert from 'node:assert/strict';
import { itemUnit, quantityToStorage, quantityInput, quantityLabel, lineTotal, total } from './shopping.js';

test('unidades e registros antigos mantêm o cálculo original', () => {
  assert.equal(itemUnit({category:'Padaria'}), 'un');
  assert.equal(quantityToStorage('2','un'), 2);
  assert.equal(lineTotal({quantity:2,price_cents:50}), 100);
  assert.ok(Number.isNaN(quantityToStorage('1,5','un')));
});
test('quilo aceita vírgula e ponto e calcula em centavos', () => {
  assert.equal(quantityToStorage('2','kg'), 2000);
  assert.equal(quantityToStorage('0,375','kg'), 375);
  assert.equal(quantityToStorage('1.25','kg'), 1250);
  assert.equal(lineTotal({unit:'kg',quantity:2000,price_cents:500}), 1000);
  assert.equal(lineTotal({unit:'kg',quantity:375,price_cents:500}), 188);
  assert.equal(quantityInput({unit:'kg',quantity:1250}), '1,25');
  assert.equal(quantityLabel({unit:'kg',quantity:1250}), '1,25 kg');
});
test('rejeita quantidades inválidas e soma subtotais arredondados', () => {
  for (const value of ['0','-1','1,2345','abc','10000']) {
    assert.ok(Number.isNaN(quantityToStorage(value,'kg')));
  }
  assert.equal(total([{unit:'kg',quantity:375,price_cents:500},{unit:'un',quantity:2,price_cents:50}]), 288);
});
