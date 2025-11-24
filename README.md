## Pepe Store – Frontend

SPA construida con Next.js, Tailwind y el widget oficial de Fintoc para completar el flujo de compra de la tienda. Incluye:

- Catálogo con filtros (categoría, ordenamiento, búsqueda en vivo).
- Estado global del carrito vía `CartContext`.
- Operaciones CRUD contra el backend (`/api/products`, `/api/cart`, `/api/purchase/*`) usando `axios`.
- Integración del widget de Fintoc para iniciar pagos y redirigir al `RETURN_URL`.

## Requisitos

- Node.js >= 18.17
- npm 9+

## Variables de entorno

Crea un archivo `.env.local` en la raíz con:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FINTOC_PUBLIC_KEY=pk_test_UEsGw6gx7z23Qp6KEx4BRfhogCGvYK4W2nc3yr6s2Z8
NEXT_PUBLIC_FINTOC_RETURN_URL=http://localhost:3000/purchase/result
```

## Instalación

```bash
npm install
npm run dev
# abrir http://localhost:3000
```

## Scripts disponibles

- `npm run dev` – modo desarrollo.
- `npm run build` – compilación de producción.
- `npm run start` – servir la build.
- `npm run lint` – linting con la config de Next.

## Estructura destacada

- `src/context/CartContext.jsx`: estado global y helpers para el carrito.
- `src/lib/api.js`: cliente axios con adjunto automático del JWT.
- `src/app/page.js`: tienda principal.
- `src/app/cart/page.js`: carrito + acciones + pago con Fintoc.
- `src/app/purchase/result/page.js`: página de retorno/validación.
- `src/app/auth/login|register`: formularios de autenticación.

## Consideraciones

- Todas las llamadas (excepto `/products` y `/auth`) envían automáticamente el JWT guardado en `localStorage`.
- El botón de pago solicita el `widget_token` (`POST /api/purchase/start`) y abre el widget con la `public_key` de Fintoc definida en `.env.local`.
- `AuthContext` persiste el token del backend tras login/registro y evita mostrar los botones de autenticación cuando ya existe una sesión.
