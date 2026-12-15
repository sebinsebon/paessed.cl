# Privacidad de Paessed antes del lanzamiento

Revisión técnica del 14 de diciembre de 2026. Se revisaron el código y las migraciones del repositorio. Falta comprobar la configuración real de los servicios desplegados y validar las decisiones legales con el responsable de Paessed.

## Qué cambia en Chile

La [Ley 21.855](https://www.bcn.cl/leychile/navegar?idNorma=1230520) fijó el 15 de octubre de 2027 para la entrada en vigor de la reforma de la Ley 21.719. Mientras tanto se aplica la [Ley 19.628 vigente](https://www.bcn.cl/leychile/navegar?idNorma=141599). Su artículo 4 contempla autorización legal o consentimiento expreso y excepciones. Cuando se requiere autorización, debe quedar por escrito e informar el propósito y la eventual comunicación de los datos.

El [texto reformado de la Ley 19.628](https://www.bcn.cl/leychile/navegar?idNorma=141599&idVersion=2027-10-15) permite verificar los siguientes puntos.

| Afirmación | Alcance para Paessed |
| --- | --- |
| Toda multa parte en 5.000 UTM | El artículo 35 permite amonestación escrita o hasta 5.000 UTM por infracciones leves. Los topes generales para graves y gravísimas son 10.000 y 20.000 UTM. Hay reglas especiales de reincidencia. |
| Toda web necesita los mismos términos | El artículo 14 ter exige información accesible sobre el tratamiento. Los términos del servicio cumplen una función distinta. Publicar ambos textos por sí solo no acredita cumplimiento. |
| Todo tratamiento requiere consentimiento | Los artículos 12 y 13 distinguen consentimiento y otras bases legales. Documentar la base de cada finalidad y cómo se acredita. Cuando corresponda consentimiento, permitir retirarlo de forma sencilla. |
| Siempre se necesita un banner de cookies | Distinguir las funciones necesarias de las opcionales. Antes de agregar seguimiento opcional basado en consentimiento, bloquearlo hasta la elección, ofrecer aceptar y rechazar con igual facilidad y permitir cambiar la decisión. |
| La falta de 2FA siempre genera multa | El artículo 14 quinquies exige seguridad adecuada al riesgo. Priorizar MFA para el equipo con acceso a producción, repositorio y base de datos. La reautenticación de Paessed para acciones sensibles no equivale a un segundo factor. |

## Datos y controles que se revisaron

- **Estudio local.** IndexedDB y el almacenamiento del navegador conservan preferencias, borradores, ensayos y trazos. La importación y la sincronización de referencias son procesos distintos. Comprobar en un equipo compartido qué puede ver otro usuario después de cerrar sesión.
- **Acceso.** El cliente usa Supabase, cookies de sesión y verificaciones de retorno. Google es opcional y Turnstile depende de la configuración. Comprobar en el despliegue las cookies, el proveedor de alojamiento y los registros que mantienen estos servicios.
- **Sincronización.** El servidor recibe actividad y referencias de estudio. La migración de cuentas contempla depurar eventos técnicos de más de 7 días y quitar detalles de operaciones confirmadas de más de 30 días. Verificar la ejecución programada. Estos umbrales no eliminan el progreso ni determinan la vida de las copias de seguridad.
- **Reportes.** El formulario almacena descripción, dispositivo y, si se aportan, contacto y captura. Los límites de uso emplean un identificador derivado de la IP. Comprobar quién atiende los reportes y que el formulario funcione con la base de datos de producción.
- **Terceros.** La portada consulta las estrellas de GitHub desde el servidor. Los enlaces externos de GitHub se abren sin enviar la página de origen. Los aportes económicos están temporalmente deshabilitados. El sitio no recoge información bancaria. No se identificaron etiquetas de publicidad en el código revisado.

## Decisiones pendientes del responsable

1. Identificar al responsable legal, publicar sus datos de contacto y establecer un canal supervisado para solicitudes de acceso, rectificación, eliminación y demás derechos. El enlace actual a Reportar es provisional.
2. Validar la base de cada tratamiento, la información que recibe cada proveedor, los países de destino y las garantías de transferencia. Definir conservación y eliminación para reportes, adjuntos, registros y respaldos.
3. Revisar especialmente el uso por escolares y la elaboración de perfiles de aprendizaje. El artículo 16 quáter del texto reformado distingue menores de 14 años y adolescentes, con reglas adicionales para datos sensibles de menores de 16. Evaluar autorización de representantes cuando corresponda y si procede una evaluación de impacto.
4. Si se usa consentimiento, implementar y probar el registro de la versión aceptada, fecha, finalidad y revocación. Los enlaces informativos actuales no registran consentimiento.
5. Probar en producción con cuentas de prueba el cierre de sesión, eliminación, aislamiento de cuentas y respuesta ante incidentes. Revisar los permisos administrativos, MFA, recuperación y notificaciones de brechas.
