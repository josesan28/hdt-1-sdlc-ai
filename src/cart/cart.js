const NOT_IMPLEMENTED_MESSAGE = 'La lógica del carrito aún no está implementada';

/**
 * Crea un carrito vacío.
 *
 * @returns {object} Un nuevo carrito.
 */
function createCart() {
  throw new Error(NOT_IMPLEMENTED_MESSAGE);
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
  throw new Error(NOT_IMPLEMENTED_MESSAGE);
}

/**
 * Obtiene una vista segura de los productos para consumidores como la TUI.
 *
 * @param {object} cart Carrito actual.
 * @returns {ReadonlyArray<{productId: string, quantity: number}>} Productos.
 */
function getCartItems(cart) {
  throw new Error(NOT_IMPLEMENTED_MESSAGE);
}

module.exports = {
  createCart,
  getCartItems,
  updateItemQuantity,
};
