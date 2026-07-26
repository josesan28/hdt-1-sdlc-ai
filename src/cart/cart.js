const itemsByCart = new WeakMap();

function buildCart(items) {
  const cart = Object.freeze({});
  itemsByCart.set(cart, items);
  return cart;
}

function getStoredItems(cart) {
  const items = itemsByCart.get(cart);

  if (!items) {
    throw new TypeError('El carrito no es válido');
  }

  return items;
}

function validateProductId(productId) {
  if (typeof productId !== 'string' || productId.trim().length === 0) {
    throw new TypeError('El ID del producto debe ser un texto no vacío');
  }
}

function validateQuantityDelta(quantityDelta) {
  if (!Number.isSafeInteger(quantityDelta) || quantityDelta === 0) {
    throw new RangeError('La cantidad debe ser un entero distinto de cero');
  }
}

function validateQuantityChange(currentQuantity, quantityDelta) {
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
  return buildCart(new Map());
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
  const currentItems = getStoredItems(cart);
  validateProductId(productId);
  validateQuantityDelta(quantityDelta);

  const updatedItems = new Map(currentItems);
  const updatedQuantity = validateQuantityChange(
    updatedItems.get(productId),
    quantityDelta,
  );

  if (updatedQuantity === 0) {
    updatedItems.delete(productId);
  } else {
    updatedItems.set(productId, updatedQuantity);
  }

  return buildCart(updatedItems);
}

/**
 * Obtiene una vista segura de los productos para consumidores como la TUI.
 *
 * @param {object} cart Carrito actual.
 * @returns {ReadonlyArray<{productId: string, quantity: number}>} Productos.
 */
function getCartItems(cart) {
  const items = Array.from(
    getStoredItems(cart),
    ([productId, quantity]) => Object.freeze({ productId, quantity }),
  );

  return Object.freeze(items);
}

module.exports = {
  createCart,
  getCartItems,
  updateItemQuantity,
};
