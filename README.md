# Consulta Sietecueros (demo ficticia)

Demo de web para una consulta de psicología clínica, creada por Cauce Estudio.
**El consultorio, la profesional y todos sus datos son inventados.**

## Desarrollo

```bash
npm install
npm run dev
```

## Estructura

- `src/data/site.ts`: textos, horarios y líneas de atención.
- `src/components/Motion.tsx`: efectos con GSAP, ScrollTrigger y Lenis.
- `src/components/Inside.tsx`, `Brain.tsx` y `brainScene.ts`: la sección "Lo que pasa por dentro".
- `src/components/Services.tsx`, `Curtain.tsx` y `Phrases.tsx`: las tres ramas, la cortina y las frases.
- `src/app/globals.css`: tokens de color y tipografía.
- `public/assets/CREDITS.md`: origen y licencia de las imágenes.
- `docs/verificaciones.md`: líneas de atención, nombres y fuentes del cerebro, con fecha.

## Reglas de la demo

- Sin testimonios, reseñas, cifras de éxito ni promesas de resultados.
- La agenda no envía ni guarda datos y no pide motivo de consulta.
- Todo el sitio va con `noindex`.
- Antes de cada publicación, volver a verificar las líneas de atención.
