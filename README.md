# YAO Sushi Nikkei

Carta web del restaurante, pensada primero para celular: recorrido por pantallas, armado de
tablas, pedido y reserva por WhatsApp y promos del día.

Next.js (App Router) · React · TypeScript · Tailwind CSS · Motion

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm run lint
npm run build && npm start
```

Precios, productos y sucursales se editan en `src/data/`.

`npm run optimize:images` convierte a WebP lo que haya en `assets-original/` y lo deja en
`public/images/`.

La guía técnica del código está en [AGENTS.md](AGENTS.md).
