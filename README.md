# Shop 502 — POC de carrito por TUI

Prueba de concepto de una interfaz de texto para administrar el carrito de un E-commerce. El proyecto usa Node.js, el test runner nativo y GitHub Actions.

## Requisitos

- Node.js 22 o superior.
- npm 10 o superior.

El binario producido por CD tiene como objetivo Node.js 20 en Linux x64.

## Uso

```bash
npm ci
npm start
```

El formato de cada operación es:

```text
<id_producto> <cantidad>
```

Una cantidad positiva suma unidades y una negativa las resta. `bye` termina la
sesión. El ID ingresado debe conservarse sin alteraciones; por ejemplo, si se
ingresa `12345`, la salida debe mostrar `12345`.

## Pruebas y cobertura

```bash
# Todas las pruebas
npm test

# Pruebas con un mínimo obligatorio de 80% en src
npm run test:coverage
```

Las pruebas unitarias de la lógica se guardan en `tests/cart` y las pruebas de
integración de la TUI en `tests/tui`. La cobertura se mide con `c8 --all` para
que también cuenten como no cubiertos los archivos de `src` que ninguna prueba
importe.

## Construcción

```bash
npm run build
```

El binario se genera en `dist/hdt-1-sdlc-ai`. La versión de `@yao-pkg/pkg` está
fijada en el lockfile para que el build sea reproducible.

## Estructura prevista

```text
src/
├── cart/        # Lógica pura del carrito
├── tui/         # Entrada, salida y formato de la conversación
└── index.js     # Punto de entrada

tests/
├── cart/        # Pruebas unitarias
├── tui/         # Pruebas de integración
└── project/     # Verificaciones de la configuración
```

## Flujo de colaboración

El repositorio sigue GitHub Flow:

1. Actualizar `main` y crear una rama descriptiva.
2. Implementar cambios pequeños con sus pruebas.
3. Publicar la rama y abrir un pull request hacia `main`.
4. Esperar que CI ejecute pruebas y cobertura.
5. Obtener al menos una aprobación de alguien distinto del autor.
6. Fusionar el pull request. CD construirá y publicará el binario como artifact.

La protección de `main` debe exigir pull request, una aprobación y el estado
exitoso del job `test` del workflow `CI`.

## Automatización

- **CI:** se ejecuta en pull requests hacia `main` y en pushes a `main`.
- **CD:** se ejecuta únicamente después de cambios en `main`, vuelve a validar
  pruebas y cobertura, construye el binario y lo publica como GitHub Artifact.

## Licencia

Este proyecto es open source y se distribuye bajo la licencia MIT. Consulte
[LICENSE](LICENSE).
