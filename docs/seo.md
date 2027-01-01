# SEO de PAESSED

El dominio público actual es https://paessed.vercel.app. El sitemap solo incluye
las páginas públicas de contenido canónico; /portada conserva su navegación
existente y apunta a / como canónica. Las rutas de cuenta, estudio y documentos
legales en borrador no se promocionan en buscadores. `noindex` no es una medida
de autenticación: se mantiene el control de acceso existente.

## Search Console

1. Verificar la propiedad con prefijo de URL usando el HTML suministrado por Google.
2. En Sitemaps, enviar `sitemap.xml`.
3. Inspeccionar la URL principal, probar la URL publicada y pedir indexación.
4. Revisar Indexación de páginas y Rendimiento periódicamente; Google decide
   cuándo indexar y mostrar cada página.

Para verificar un despliegue sin modificar datos de usuario:
`node scripts/verify-seo.mjs https://paessed.vercel.app`.
También se puede pasar http://localhost:3000 tras ejecutar `npm run build` y
`npm start`. Las canónicas deben apuntar a producción incluso en local.

Cuando se conecte un dominio propio, actualizar el origen en `lib/seo.ts`,
configurar la redirección permanente del dominio anterior, verificar el nuevo
dominio y volver a enviar el sitemap. No usar dominios que aún no se poseen.

## Próximos pasos

- Añadir contenido público y útil sobre los ejes de Matemática M1 antes de crear
  nuevas entradas de sitemap (no indexar pantallas privadas ni rutas vacías).
- Compartir la plataforma de manera pertinente con profesores, centros de
  estudiantes y comunidades PAES, sin comprar enlaces ni hacer spam.
- Medir LCP, INP y CLS en PageSpeed Insights y Search Console; optimizar recursos
  concretos según los resultados, sin recomprimir los bancos de preguntas ni
  alterar animaciones por defecto.
