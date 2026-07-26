const contentsByCart = new WeakMap();

function createCartWithContents(contents) {
  const cart = Object.freeze({});
  contentsByCart.set(cart, contents);
  return cart;
}

function getCartContents(cart) {
  const contents = contentsByCart.get(cart);

  if (!contents) {
    throw new TypeError('El carrito no es válido');
  }

  return contents;
}

function assertValidProductId(productId) {
  const isValidProductId =
    typeof productId === 'string' && productId.trim().length > 0;

  if (!isValidProductId) {
    throw new TypeError('El ID del producto debe ser un texto no vacío');
  }
}

function assertValidQuantityDelta(quantityDelta) {
  const isValidQuantityDelta =
    Number.isSafeInteger(quantityDelta) && quantityDelta !== 0;

  if (!isValidQuantityDelta) {
    throw new RangeError('La cantidad debe ser un entero distinto de cero');
  }
}

function calculateUpdatedQuantity(currentQuantity, quantityDelta) {
  if (currentQuantity === undefined && quantityDelta < 0) {
    throw new RangeError('No se puede disminuir un producto inexistente');
  }

  const updatedQuantity = (currentQuantity ?? 0) + quantityDelta;

  if (!Number.isSafeInteger(updatedQuantity)) {
    throw new RangeError('La cantidad final debe ser un entero seguro');
  }

  if (updatedQuantity < 0) {
    throw new RangeError('La cantidad final no puede ser negativa');
  }

  return updatedQuantity;
}

/**
 * Crea un carrito vacío.
 *
 * @returns {object} Un nuevo carrito.
 */
function createCart() {
  return createCartWithContents(new Map());
}

/**
 * Aplica una variación de cantidad sin modificar el carrito recibido.
 *
 * @param {object} cart Carrito actual.
 * @param {string} productId Identificador que debe conservarse sin alteraciones.
 * @param {number} quantityDelta Entero distinto de cero que se sumará.
 * @returns {object} Un nuevo carrito con la variación aplicada.
 */
function updateItemQuantity(cart, productId, quantityDelta) {
  const currentContents = getCartContents(cart);
  assertValidProductId(productId);
  assertValidQuantityDelta(quantityDelta);

  const updatedQuantity = calculateUpdatedQuantity(
    currentContents.get(productId),
    quantityDelta,
  );
  const updatedContents = new Map(currentContents);

  if (updatedQuantity === 0) {
    updatedContents.delete(productId);
  } else {
    updatedContents.set(productId, updatedQuantity);
  }

  return createCartWithContents(updatedContents);
}

/**
 * Obtiene una vista segura de los productos para consumidores como la TUI.
 *
 * @param {object} cart Carrito actual.
 * @returns {ReadonlyArray<{productId: string, quantity: number}>} Productos.
 */
function getCartItems(cart) {
  const itemSnapshots = Array.from(
    getCartContents(cart),
    ([productId, quantity]) => Object.freeze({ productId, quantity }),
  );

  return Object.freeze(itemSnapshots);
}

module.exports = {
  createCart,
  getCartItems,
  updateItemQuantity,
};
