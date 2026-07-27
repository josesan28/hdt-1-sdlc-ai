'use strict';

const readline = require('node:readline');

const {
  createCart,
  getCartItems,
  updateItemQuantity,
} = require('../cart');

const BYE_COMMAND = /^bye$/i;
const INTEGER_PATTERN = /^-?\d+$/;
const NONEXISTENT_PRODUCT_MESSAGE = 'No se puede disminuir un producto inexistente';
const FOLLOW_UP_QUESTION = '¿Qué más deseas hacer?';

/**
 * Escribe cada línea de `lines` en `output`, una por línea.
 *
 * @param {NodeJS.WritableStream} output
 * @param {string[]} lines
 */
function writeLines(output, lines) {
  for (const line of lines) {
    output.write(`${line}\n`);
  }
}

/**
 * Construye las líneas que describen el contenido actual del carrito.
 *
 * @param {object} cart Carrito actual.
 * @returns {string[]} Líneas listas para imprimir.
 */
function buildCartLines(cart) {
  const items = getCartItems(cart);

  if (items.length === 0) {
    return ['Tu carrito está vacío.'];
  }

  const itemLines = items.map(
    ({ productId, quantity }) => `  - ${productId} con ${quantity} unidades`,
  );

  return ['Tu carrito es:', ...itemLines];
}

/**
 * Interpreta una línea de entrada como un comando `<id_producto> <cantidad>`.
 *
 * No lanza errores: cualquier entrada inválida se devuelve como un mensaje
 * de error para que quien llame decida cómo mostrarlo.
 *
 * @param {string} line Línea leída de la consola.
 * @returns {{productId: string, quantityDelta: number} | {error: string}}
 */
function parseCommand(line) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);

  if (tokens.length !== 2) {
    return {
      error: 'Ese comando no es válido. Usa el formato: <id_producto> <cantidad>.',
    };
  }

  const [productId, quantityText] = tokens;

  if (!INTEGER_PATTERN.test(quantityText)) {
    return {
      error: 'La cantidad debe ser un número entero (sin decimales).',
    };
  }

  return { productId, quantityDelta: Number(quantityText) };
}

/**
 * Traduce un error del módulo del carrito a un mensaje más amigable.
 *
 * El módulo de carrito no conoce la TUI, así que sus mensajes son genéricos
 * (ver src/cart/README.md). Aquí se agrega el ID del producto cuando aplica,
 * y en cualquier otro caso se conserva el mensaje original del carrito.
 *
 * @param {Error} error Error lanzado por updateItemQuantity.
 * @param {string} productId ID de producto que se intentó modificar.
 * @returns {string} Mensaje a mostrar en la consola.
 */
function buildCartErrorLine(error, productId) {
  if (error.message === NONEXISTENT_PRODUCT_MESSAGE) {
    return `Oops, parece que no tienes el producto ${productId} agregado a tu carrito.`;
  }

  return error.message;
}

/**
 * Ejecuta la conversación completa de la TUI sobre los streams recibidos.
 *
 * Recibir `input`/`output` como parámetros (en vez de usar process.stdin y
 * process.stdout directamente) permite probar la TUI con streams simulados.
 *
 * @param {{input: NodeJS.ReadableStream, output: NodeJS.WritableStream}} streams
 * @returns {Promise<void>} Se resuelve cuando la sesión termina.
 */
async function runTui({ input, output }) {
  const rl = readline.createInterface({ input, output, terminal: false });
  const lines = rl[Symbol.asyncIterator]();

  writeLines(output, ['Por favor ingrese su nombre.']);

  const { value: nameLine, done: inputEndedBeforeName } = await lines.next();

  if (inputEndedBeforeName) {
    rl.close();
    return;
  }

  const userName = nameLine.trim() || 'invitado/a';

  writeLines(output, [
    `¡Hola, ${userName}! ¿Qué deseas modificar en tu carrito?`,
  ]);

  let cart = createCart();

  for await (const line of lines) {
    if (BYE_COMMAND.test(line.trim())) {
      break;
    }

    const parsedCommand = parseCommand(line);

    if (parsedCommand.error) {
      writeLines(output, [parsedCommand.error, FOLLOW_UP_QUESTION]);
      continue;
    }

    const { productId, quantityDelta } = parsedCommand;

    try {
      cart = updateItemQuantity(cart, productId, quantityDelta);
      writeLines(output, [...buildCartLines(cart), FOLLOW_UP_QUESTION]);
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) {
        writeLines(output, [
          buildCartErrorLine(error, productId),
          FOLLOW_UP_QUESTION,
        ]);
      } else {
        rl.close();
        throw error;
      }
    }
  }

  writeLines(output, ['¡Adiós! Fue un gusto atenderte.']);
  rl.close();
}

module.exports = {
  runTui,
  parseCommand,
  buildCartLines,
  buildCartErrorLine,
};