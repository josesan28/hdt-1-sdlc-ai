# AGENTS.md

## Descripción general del proyecto

TUI (Text User Interface) en Node.js para el manejo de un carrito de compras
anónimo para Shop 502. El usuario ingresa su nombre y luego comandos
`<id_producto> <cantidad>` para agregar o quitar productos. El comando `bye`
termina la sesión.

La lógica del carrito vive en `src/cart`, sin dependencias de la interfaz, y la
interacción por consola vive en `src/tui`.

## Requisitos

- Node.js 22 o superior para desarrollo, pruebas y empaquetado.
- npm 10 o superior.
- El binario de distribución tiene como objetivo Node.js 20 para Linux x64.

## Comandos

```bash
# Instalar exactamente las dependencias del lockfile
npm ci

# Levantar la TUI
npm start

# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas y exigir 80% de cobertura de src/cart
npm run test:coverage

# Construir el binario local
npm run build
```

## Guías de estilo

- JavaScript moderno (ES2022+), `const`/`let`, nunca `var`.
- camelCase para variables y funciones; PascalCase para clases.
- Un módulo tiene una responsabilidad: `src/cart` no importa nada de `src/tui`.
- Las funciones de `src/cart` deben ser puras y testeables.
- Los efectos secundarios de consola se aíslan en `src/tui`.
- Los archivos de texto se guardan en UTF-8. Revisar especialmente las tildes.
- Agregar comentarios solo cuando el porqué no sea evidente.

## Pruebas

- Framework de pruebas: `node --test`, sin framework externo.
- Medición de cobertura: `c8` con la opción `--all`, para incluir también
  archivos de `src/cart` que ninguna prueba haya importado.
- Pruebas unitarias de la lógica: `tests/cart`.
- Pruebas de integración de la conversación: `tests/tui`.
- Los archivos de prueba terminan en `.test.js`.
- La cobertura mínima exigida es 80% de `src/cart`.
- Casos indispensables: altas, bajas, actualizaciones, producto inexistente y
  cantidad que elimina el producto.
- Todo pull request debe pasar CI antes de poder fusionarse.

## Seguridad y colaboración

- Nunca subir credenciales, tokens o archivos `.env`.
- Validar el ID de producto y la cantidad antes de procesar una operación.
- No agregar dependencias sin revisar mantenimiento y vulnerabilidades.
- No modificar `main` directamente.
- Todo cambio se realiza en una rama y se integra mediante pull request.
- Cada pull request requiere revisión de alguien distinto de su autor.