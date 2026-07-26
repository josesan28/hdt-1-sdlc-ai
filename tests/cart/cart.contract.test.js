const test = require('node:test');
const assert = require('node:assert/strict');

const cart = require('../../src/cart');

const NOT_IMPLEMENTED_PATTERN = /lógica del carrito aún no está implementada/;

test('expone el contrato público del carrito', () => {
  assert.deepEqual(Object.keys(cart).sort(), [
    'createCart',
    'getCartItems',
    'updateItemQuantity',
  ]);

  for (const exportedValue of Object.values(cart)) {
    assert.equal(typeof exportedValue, 'function');
  }
});

test('declara explícitamente que la lógica sigue pendiente', () => {
  assert.throws(() => cart.createCart(), NOT_IMPLEMENTED_PATTERN);
  assert.throws(() => cart.getCartItems({}), NOT_IMPLEMENTED_PATTERN);
  assert.throws(
    () => cart.updateItemQuantity({}, '12345', 1),
    NOT_IMPLEMENTED_PATTERN,
  );
});
