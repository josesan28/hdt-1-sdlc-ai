# Contrato público de `src/cart`

## Propósito

Este módulo contiene la lógica del carrito de compras de Shop 502. Es
independiente de la TUI: no lee entradas, no escribe en consola y no da formato
a mensajes para el usuario.

La TUI debe encargarse de interpretar la entrada del usuario, convertir los
datos al tipo requerido, presentar el contenido del carrito y mostrar los
errores producidos por este módulo.

## Importación

El módulo utiliza CommonJS y expone tres funciones:

```js
const {
  createCart,
  getCartItems,
  updateItemQuantity,
} = require('../cart');
```

## `createCart()`

Crea un carrito vacío.

### Parámetros

No recibe parámetros.

### Retorno

Retorna un objeto que representa un carrito nuevo y vacío. El objeto es opaco:
solo debe utilizarse con las funciones públicas de este módulo.

### Errores

Esta función no lanza errores para su uso normal.

### Ejemplo

```js
const cart = createCart();

getCartItems(cart); // []
```

## `updateItemQuantity(cart, productId, quantityDelta)`

Agrega un producto nuevo o modifica la cantidad de uno existente.

- Una cantidad positiva agrega o incrementa un producto.
- Una cantidad negativa disminuye un producto existente.
- Si la cantidad final es exactamente cero, el producto se elimina.
- Una operación que produciría una cantidad negativa es rechazada.

El ID se conserva sin alteraciones. Por ejemplo, `"00123"` continúa siendo
`"00123"`.

### Parámetros

- `cart` (`object`): carrito creado por `createCart` o retornado por una
  operación anterior.
- `productId` (`string`): identificador no vacío del producto.
- `quantityDelta` (`number`): entero seguro distinto de cero que se sumará a la
  cantidad actual.

### Retorno

Retorna un carrito nuevo con la operación aplicada.

`updateItemQuantity` no modifica el carrito recibido. La TUI debe conservar el
valor retornado:

```js
let cart = createCart();
const originalCart = cart;

cart = updateItemQuantity(cart, '00123', 2);

getCartItems(originalCart); // []
getCartItems(cart); // [{ productId: '00123', quantity: 2 }]
```

### Errores

- `TypeError` si `cart` no es un carrito válido.
- `TypeError` si `productId` no es un texto no vacío.
- `RangeError` si `quantityDelta` no es un entero seguro o es cero.
- `RangeError` si se intenta disminuir un producto inexistente.
- `RangeError` si la operación produciría una cantidad final negativa.
- `RangeError` si la cantidad final queda fuera del rango de enteros seguros.

Una operación rechazada no modifica el carrito recibido.

### Ejemplo

```js
let cart = createCart();

cart = updateItemQuantity(cart, 'ABC-9', 3);
cart = updateItemQuantity(cart, 'ABC-9', -1);

getCartItems(cart);
// [{ productId: 'ABC-9', quantity: 2 }]
```

## `getCartItems(cart)`

Obtiene una vista del contenido actual del carrito.

### Parámetros

- `cart` (`object`): carrito creado por este módulo.

### Retorno

Retorna un arreglo de solo lectura. Cada elemento tiene la forma:

```js
{
  productId: string,
  quantity: number,
}
```

El arreglo vacío indica que el carrito no contiene productos:

```js
const isEmpty = getCartItems(cart).length === 0;
```

### Errores

- `TypeError` si `cart` no es un carrito válido.

### Ejemplo

```js
for (const { productId, quantity } of getCartItems(cart)) {
  // La TUI decide cómo presentar cada producto.
}
```

## Conversión de la entrada de la TUI

Los datos leídos desde la consola llegan como texto. Antes de llamar a
`updateItemQuantity`, la TUI debe convertir la cantidad a un número:

```js
const productId = '00123';
const quantityText = '-2';
const quantityDelta = Number(quantityText);

try {
  cart = updateItemQuantity(cart, productId, quantityDelta);
} catch (error) {
  if (error instanceof TypeError || error instanceof RangeError) {
    // La TUI decide cómo mostrar error.message.
  } else {
    throw error;
  }
}
```

La conversión no sustituye las validaciones del módulo. Valores como `0`,
decimales, `NaN` o infinitos serán rechazados por `updateItemQuantity`.
