const {
  createCart,
  getCartItems,
  updateItemQuantity,
} = require('../../src/cart');

describe('carrito', () => {
  test('crea un carrito vacío', () => {
    const cart = createCart();

    expect(getCartItems(cart)).toEqual([]);
  });

  test('agrega un producto nuevo', () => {
    const cart = createCart();
    const updatedCart = updateItemQuantity(cart, '12345', 2);

    expect(getCartItems(updatedCart)).toEqual([
      { productId: '12345', quantity: 2 },
    ]);
  });

  test('aumenta las unidades de un producto sin mutar el carrito anterior', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);
    const updatedCart = updateItemQuantity(cart, '12345', 3);

    expect(getCartItems(cart)).toEqual([
      { productId: '12345', quantity: 2 },
    ]);
    expect(getCartItems(updatedCart)).toEqual([
      { productId: '12345', quantity: 5 },
    ]);
  });

  test('disminuye las unidades de un producto', () => {
    const cart = updateItemQuantity(createCart(), '12345', 5);
    const updatedCart = updateItemQuantity(cart, '12345', -2);

    expect(getCartItems(updatedCart)).toEqual([
      { productId: '12345', quantity: 3 },
    ]);
  });

  test('elimina un producto cuando su cantidad llega a cero', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);
    const updatedCart = updateItemQuantity(cart, '12345', -2);

    expect(getCartItems(updatedCart)).toEqual([]);
  });

  test('mantiene el carrito al disminuir un producto inexistente', () => {
    const cart = updateItemQuantity(createCart(), 'existente', 2);
    const updatedCart = updateItemQuantity(cart, 'inexistente', -1);

    expect(getCartItems(updatedCart)).toEqual([
      { productId: 'existente', quantity: 2 },
    ]);
    expect(updatedCart).not.toBe(cart);
  });

  test('devuelve todos los productos del carrito', () => {
    let cart = createCart();
    cart = updateItemQuantity(cart, '00123', 2);
    cart = updateItemQuantity(cart, 'ABC-9', 4);

    const items = getCartItems(cart);

    expect(items).toHaveLength(2);
    expect(items).toEqual(
      expect.arrayContaining([
        { productId: '00123', quantity: 2 },
        { productId: 'ABC-9', quantity: 4 },
      ]),
    );
  });

  test.each([
    ['un texto vacío', ''],
    ['solo espacios', '   '],
    ['un número', 12345],
    ['null', null],
  ])('rechaza como ID inválido %s', (_description, invalidProductId) => {
    const cart = createCart();

    expect(() => updateItemQuantity(cart, invalidProductId, 1)).toThrow(
      TypeError,
    );
    expect(() => updateItemQuantity(cart, invalidProductId, 1)).toThrow(/id/i);
  });

  test('rechaza una cantidad igual a cero', () => {
    const cart = createCart();

    expect(() => updateItemQuantity(cart, '12345', 0)).toThrow(RangeError);
    expect(() => updateItemQuantity(cart, '12345', 0)).toThrow(/cantidad/i);
  });

  test.each([1.5, -2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rechaza la cantidad no entera %s',
    (invalidQuantity) => {
      const cart = createCart();

      expect(() =>
        updateItemQuantity(cart, '12345', invalidQuantity),
      ).toThrow(RangeError);
      expect(() =>
        updateItemQuantity(cart, '12345', invalidQuantity),
      ).toThrow(/cantidad/i);
    },
  );

  test('elimina el producto si la operación produciría una cantidad negativa', () => {
    const cart = updateItemQuantity(createCart(), '12345', 2);
    const updatedCart = updateItemQuantity(cart, '12345', -3);

    expect(getCartItems(updatedCart)).toEqual([]);
    expect(getCartItems(cart)).toEqual([
      { productId: '12345', quantity: 2 },
    ]);
  });
});
