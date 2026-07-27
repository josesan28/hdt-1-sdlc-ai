const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');

const { runTui } = require('../../src/tui');

function createStreams() {
  const input = new PassThrough();
  const output = new PassThrough();

  let outputText = '';
  output.on('data', (chunk) => {
    outputText += chunk.toString('utf8');
  });

  return {
    input,
    output,
    getOutputText: () => outputText,
  };
}

function sendLines(input, lines) {
  for (const line of lines) {
    input.write(`${line}\n`);
  }
  input.end();
}

describe('TUI', () => {
  test('simula una conversación completa sin intervención manual', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Rodrigo Custodio', '12345 5', '12345 -5', '12345 -5', '456 29', 'bye']);
    await session;

    const outputText = getOutputText();

    assert.match(outputText, /Por favor ingrese su nombre\./);
    assert.match(
      outputText,
      /¡Hola, Rodrigo Custodio! ¿Qué deseas modificar en tu carrito\?/,
    );
    assert.match(outputText, /Tu carrito es:\n {2}- 12345 con 5 unidades/);
    assert.match(outputText, /Tu carrito está vacío\./);
    assert.match(
      outputText,
      /Oops, parece que no tienes el producto 12345 agregado a tu carrito\./,
    );
    assert.match(outputText, / {2}- 456 con 29 unidades/);
    assert.match(outputText, /¿Qué más deseas hacer\?/);
    assert.match(outputText, /¡Adiós! Fue un gusto atenderte\./);
  });

  test('saluda usando el nombre exactamente como se ingresó', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['  María José  ', 'bye']);
    await session;

    assert.match(getOutputText(), /¡Hola, María José! ¿Qué deseas/);
  });

  test('rechaza un comando incompleto sin terminar la sesión', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345', 'bye']);
    await session;

    const outputText = getOutputText();

    assert.match(outputText, /no es válido/);
    assert.match(outputText, /¿Qué más deseas hacer\?/);
    assert.match(outputText, /¡Adiós! Fue un gusto atenderte\./);
  });

  test('rechaza un comando con más de dos argumentos', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 2 extra', 'bye']);
    await session;

    assert.match(getOutputText(), /no es válido/);
  });

  test('rechaza una cantidad decimal', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 1.5', 'bye']);
    await session;

    assert.match(getOutputText(), /número entero/);
  });

  test('rechaza una cantidad no numérica', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 abc', 'bye']);
    await session;

    assert.match(getOutputText(), /número entero/);
  });

  test('rechaza una cantidad igual a cero delegando el mensaje al carrito', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 0', 'bye']);
    await session;

    assert.match(getOutputText(), /distinto de cero/);
  });

  test('tolera espacios adicionales entre y alrededor de los argumentos', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '   12345    2   ', 'bye']);
    await session;

    assert.match(getOutputText(), /- 12345 con 2 unidades/);
  });

  test('informa cuando se resta un producto inexistente sin terminar la sesión', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 -1', 'bye']);
    await session;

    const outputText = getOutputText();

    assert.match(
      outputText,
      /Oops, parece que no tienes el producto 12345 agregado a tu carrito\./,
    );
    assert.match(outputText, /¡Adiós! Fue un gusto atenderte\./);
  });

  test('acepta "bye" con diferencias de mayúsculas y espacios', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '  ByE  ']);
    await session;

    assert.match(getOutputText(), /¡Adiós! Fue un gusto atenderte\./);
  });

  test('muestra el carrito vacío cuando la cantidad llega a cero', async () => {
    const { input, output, getOutputText } = createStreams();
    const session = runTui({ input, output });

    sendLines(input, ['Beto', '12345 2', '12345 -2', 'bye']);
    await session;

    assert.match(getOutputText(), /Tu carrito está vacío\./);
  });
});