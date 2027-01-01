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

## Recursos públicos: intención de búsqueda

Las páginas cubren búsquedas de preparación gratuita, no variaciones de
palabras clave repetidas artificialmente:

| Intención | URL |
| --- | --- |
| Preuniversitario PAES gratis / Matemática M1 | /paes/matematica-m1 |
| Temario PAES M1 | /paes/temario-m1 |
| Ensayos PAES M1 online gratis / miniensayo | /paes/ensayos-m1 |
| Ejercicios PAES M1 resueltos con respuestas | /paes/ejercicios-m1 |
| Formulario y fórmulas PAES M1 | /paes/formulario-m1 |
| Simulador de puntaje / tabla de conversión PAES M1 | /paes/simulador-puntaje |
| Ejercicios por eje y subeje | /paes/m1/{numeros,algebra,geometria,probabilidad} |

Validar las consultas e impresiones reales en Rendimiento de Search Console;
estos términos son hipótesis de intención, no volúmenes de búsqueda medidos.
No anunciar M2 o asignaturas no implementadas, ni etiquetar el temario como
Admisión 2028 si aún no se ha verificado la fuente correspondiente. El proyecto
tiene código público; no declarar una licencia de software hasta que el dueño
la elija.

Las expresiones originales de las guías, el formulario y los miniensayos se
delimitan con `\\(...\\)` y renderizan con el KaTeX ya distribuido por PAESSED,
también en el HTML del servidor. Los signos $ de los precios no son delimitadores.
