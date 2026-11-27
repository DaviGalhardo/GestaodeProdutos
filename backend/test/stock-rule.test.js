import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureSufficientStock } from '../src/utils/stock-rule.ts';
import { HttpError } from '../src/utils/http-error.ts';

test('permite saída igual ou menor que o saldo disponível', () => {
  assert.doesNotThrow(() => ensureSufficientStock(10, 3));
  assert.doesNotThrow(() => ensureSufficientStock(10, 10));
});

test('bloqueia saída maior que o saldo com HTTP 400', () => {
  assert.throws(
    () => ensureSufficientStock(10, 12),
    (error) => error instanceof HttpError && error.status === 400 && error.message.includes('Disponível: 10'),
  );
});

test('bloqueia saída quando não há saldo', () => {
  assert.throws(() => ensureSufficientStock(0, 1), { status: 400 });
});
