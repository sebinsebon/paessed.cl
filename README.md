<div align="center">
  <a href="https://paessed.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/paessed-logo-dark.svg">
      <img src="public/paessed-logo.svg" alt="PAESSED" width="260">
    </picture>
  </a>

  <h1>PAESSED</h1>
  <p>Prepárate para la PAES de Matemática M1 a tu ritmo.</p>

  <a href="https://paessed.vercel.app"><img alt="En desarrollo" src="https://img.shields.io/badge/estado-en%20desarrollo-F97316?style=flat-square"></a>
  <a href="https://paessed.vercel.app"><img alt="PAES Matemática M1" src="https://img.shields.io/badge/PAES-Matem%C3%A1tica%20M1-2563EB?style=flat-square"></a>
  <a href="https://github.com/sebinsebon/paessed.cl/stargazers"><img alt="Estrellas en GitHub" src="https://img.shields.io/github/stars/sebinsebon/paessed.cl?style=flat-square"></a>

  <p>
    <a href="https://paessed.vercel.app"><strong>Ir a PAESSED</strong></a>
    · <a href="https://github.com/sebinsebon/paessed.cl/issues">Reportar un error</a>
    · <a href="https://fintoc.me/sebinsebon">Apoyar el proyecto</a>
  </p>
</div>

## Sobre PAESSED

PAESSED es una plataforma educativa de código público y sin fines de lucro para preparar la Prueba de Acceso a la Educación Superior (PAES) en Chile.

Comienza con un diagnóstico de 16 preguntas. A partir de tus respuestas, PAESSED identifica qué contenidos necesitas reforzar y propone una ruta de estudio que se ajusta a tu progreso.

Por ahora, la plataforma se centra en Matemática M1 y está en desarrollo activo.

## ¿Qué puedes hacer?

| | |
| --- | --- |
| **Aprender** | Sigue una ruta adaptativa con sesiones de repaso y refuerzo. |
| **Ensayos** | Resuelve ensayos de la PAES, retoma sesiones pendientes y revisa tus respuestas. |
| **Playground** | Practica por eje, subeje, año o selección de preguntas. Guarda las que quieras repasar. |
| **Progreso** | Consulta tu dominio por contenido, establece metas y sigue tu racha de estudio. |
| **Recompensas** | Gana XP y abre cofres al completar tramos de aprendizaje. |
| **Importación** | Agrega tus propios ensayos en formato `.paessed` con [PAES Importer](https://github.com/sebinsebon/paes-importer-skill). |

## Desarrollo local

Necesitas Node.js 22 y npm. Puedes probar la aplicación sin cuenta ni credenciales de Supabase:

```bash
git clone https://github.com/sebinsebon/paessed.cl.git
cd paessed.cl
npm ci
npm run local
```

Abre [http://127.0.0.1:3210](http://127.0.0.1:3210). En este modo el progreso se guarda en el navegador.

Para trabajar con autenticación y sincronización, consulta la [configuración del backend](docs/backend-mvp.md) y el archivo [`.env.example`](.env.example).

<details>
<summary>Stack y documentación técnica</summary>

- Next.js, React y TypeScript
- Tailwind CSS y Motion
- Supabase y PostgreSQL
- Vercel

Documentación: [modo local](LOCAL.md) · [aprendizaje adaptativo](docs/APRENDER.md) · [autenticación](docs/backend-auth.md).

</details>

## Contribuciones

Si encuentras un error, tienes una idea o quieres mejorar el contenido, abre un [issue](https://github.com/sebinsebon/paessed.cl/issues) o un pull request. El proyecto aún está en desarrollo y no tiene una licencia de software declarada.

Si PAESSED te sirve para estudiar, puedes dejar una [estrella en GitHub](https://github.com/sebinsebon/paessed.cl/stargazers) o hacer un [aporte voluntario](https://fintoc.me/sebinsebon).

PAESSED es un proyecto independiente, sin afiliación oficial con el DEMRE.
