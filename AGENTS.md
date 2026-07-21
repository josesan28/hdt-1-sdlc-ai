# AGENTS.md

## Descripción general del proyecto

TUI (Text User Interface) en Node.js para el manejo de un carrito de compras anónimo para Shop 502. El usuario ingresa su nombre y luego comandos `<id_producto> <cantidad>` para agregar/quitar productos, `bye` termina la sesión. La lógica del carrito vive en `src/cart`, sin dependencias de la interfaz, y la interacción por consola en `src/tui`.

## Comandos para testear y buildear

```bash
# instalar dependencias
npm install
 # levantar la TUI        
npm start  
# correr todos los tests, tanto unit como integration     
npm test         
# build local del binario   
npx @yao-pkg/pkg . --targets node20-linux-x64 --output dist/hdt-1-sdlc-ai  
```

## Guías de estilo de código

- JavaScript moderno (ES2022+), `const`/`let`, nunca `var`.
- camelCase para variables y funciones, PascalCase para clases.
- Un módulo = una responsabilidad: `src/cart` no importa nada de `src/tui`.
- Funciones puras y testeables en `src/cart`; efectos secundarios (I/O de consola) aislados en `src/tui`.
- Comentarios solo cuando el "por qué" no es obvio; el código debe explicarse solo.

## Instrucciones para testear

- Framework: `node --test` (nativo, sin dependencias externas).
- Ubicación: `tests/cart` (unit tests de la lógica) y `tests/tui` (integration tests del flujo completo de conversación).
- Meta de cobertura: 80% de `src/cart`. Como mínimo indispensable: altas, bajas y actualizaciones de productos, incluyendo el caso de restar un producto inexistente y el caso de cantidad que vacía el producto.
- Todo PR debe pasar `npm test` en CI antes de poder mergearse.

## Estándares de seguridad

- Nunca commitear credenciales, tokens o archivos `.env`.
- No agregar dependencias de npm sin revisar su popularidad/mantenimiento, preferir la librería estándar de Node cuando sea posible.
- Validar siempre la entrada del usuario de id de producto y cantidad antes de procesarla, para evitar crashes por input malformado.
- No modificar `main` directamente: todo cambio pasa por PR revisado por otro desarrollador.