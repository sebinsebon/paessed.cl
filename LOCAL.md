# PAESSED en este equipo

Abre **Paessed.cmd** o ejecuta `npm run local` con Node.js 22. El servidor escucha en [127.0.0.1](http://127.0.0.1:3210) y abre directamente Inicio. La [portada](http://127.0.0.1:3210/portada) tiene una dirección independiente.

El progreso queda en IndexedDB del navegador y perfil que utilices. Conserva la misma dirección y puerto. En **Perfil → Datos locales** puedes descargar un respaldo antes de borrar datos del sitio o cambiar de navegador.

El modo local se activa solo en desarrollo, sin credenciales de Supabase. No requiere registro ni sincroniza con una cuenta. El acceso normal con `npm run dev` conserva las reglas de autenticación del proyecto.

Con el servidor local funcionando, `npm run test:local` comprueba el tema, la navegación, el diagnóstico, la ruta, la práctica y los ensayos en un navegador de prueba independiente.

En la barra lateral, **Modo demo** abre un perfil separado con diez sesiones simuladas. En móvil usa el icono del matraz. **Salir de demo** vuelve a tu perfil. El selector se aplica a la pestaña actual y los datos de cada perfil se mantienen separados.
