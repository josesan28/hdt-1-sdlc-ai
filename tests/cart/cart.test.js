const { describe, test } = require('node:test');
const assert = require('node:assert/strict');

const {
  createCart,
  getCartItems,
  updateItemQuantity,
} = require('../../src/cart');

describe('carrito', () => {
  test('crea un carrito vacío', () => {
    const cart = createCart();

    assert.deepStrictEqual(getCartItems(cart), []);
  });

  test('rechaza un carrito inválido', () => {
    assert.throws(
      () => getCartItems({}),
      {
        name: 'TypeError',
        message: /carrito/i,
      },
    );
  });

  test('agrega un producto nuevo', () => {
    const cart = createCart();
    const updatedCart = updateItemQuantity(cart, '12345', 2);

    assert.deepStrictEqual(getCartItems(updatedCart), [
      { productId: '12345', quantity: 2 },
    ]);
  });

  test('aumenta las unidades de un producto sin mutar el carrito anterior', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);
    const updatedCart = updateItemQuantity(cart, '12345', 3);

    assert.deepStrictEqual(getCartItems(cart), [
      { productId: '12345', quantity: 2 },
    ]);
    assert.deepStrictEqual(getCartItems(updatedCart), [
      { productId: '12345', quantity: 5 },
    ]);
  });

  test('disminuye las unidades de un producto', () => {
    const cart = updateItemQuantity(createCart(), '12345', 5);
    const updatedCart = updateItemQuantity(cart, '12345', -2);

    assert.deepStrictEqual(getCartItems(updatedCart), [
      { productId: '12345', quantity: 3 },
    ]);
  });

  test('elimina un producto cuando su cantidad llega a cero', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);
    const updatedCart = updateItemQuantity(cart, '12345', -2);

    assert.deepStrictEqual(getCartItems(updatedCart), []);
  });

  test('rechaza disminuir un producto inexistente', () => {
    const cart = updateItemQuantity(createCart(), 'existente', 2);

    assert.throws(
      () => updateItemQuantity(cart, 'inexistente', -1),
      {
        name: 'RangeError',
        message: /producto inexistente/i,
      },
    );
    assert.deepStrictEqual(getCartItems(cart), [
      { productId: 'existente', quantity: 2 },
    ]);
  });

  test('devuelve todos los productos del carrito', () => {
    let cart = createCart();
    cart = updateItemQuantity(cart, '00123', 2);
    cart = updateItemQuantity(cart, 'ABC-9', 4);

    assert.deepStrictEqual(getCartItems(cart), [
      { productId: '00123', quantity: 2 },
      { productId: 'ABC-9', quantity: 4 },
    ]);
  });

  for (const [description, invalidProductId] of [
    ['un texto vacío', ''],
    ['solo espacios', '   '],
    ['un número', 12345],
    ['null', null],
  ]) {
    test(`rechaza como ID inválido ${description}`, () => {
      const cart = createCart();

      assert.throws(
        () => updateItemQuantity(cart, invalidProductId, 1),
        {
          name: 'TypeError',
          message: /id/i,
        },
      );
    });
  }

  test('rechaza una cantidad igual a cero', () => {
    const cart = createCart();

    assert.throws(
      () => updateItemQuantity(cart, '12345', 0),
      {
        name: 'RangeError',
        message: /cantidad/i,
      },
    );
  });

  for (const invalidQuantity of [
    1.5,
    -2.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    test(`rechaza la cantidad no entera ${invalidQuantity}`, () => {
      const cart = createCart();

      assert.throws(
        () => updateItemQuantity(cart, '12345', invalidQuantity),
        {
          name: 'RangeError',
          message: /cantidad/i,
        },
      );
    });
  }

  test('rechaza una operación que produciría una cantidad negativa', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);

    assert.throws(
      () => updateItemQuantity(cart, '12345', -3),
      {
        name: 'RangeError',
        message: /cantidad final.*negativa/i,
      },
    );
    assert.deepStrictEqual(getCartItems(cart), [
      { productId: '12345', quantity: 2 },
    ]);
  });

  test('rechaza una cantidad final fuera del rango de enteros seguros', () => {
    const cart = updateItemQuantity(
      createCart(),
      '12345',
      Number.MAX_SAFE_INTEGER,
    );

    assert.throws(
      () => updateItemQuantity(cart, '12345', 1),
      {
        name: 'RangeError',
        message: /cantidad final.*entero seguro/i,
      },
    );
    assert.deepStrictEqual(getCartItems(cart), [
      { productId: '12345', quantity: Number.MAX_SAFE_INTEGER },
    ]);
  });
});
