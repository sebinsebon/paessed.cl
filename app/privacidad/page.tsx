import Link from "next/link";
import type { Metadata } from "next";
import { PublicInformationPage } from "@/components/public-information-page";

export const metadata: Metadata = {
  title: "Privacidad | Paessed",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <PublicInformationPage title="Privacidad">
      <p className="text-sm font-semibold">Información de privacidad · Versión en desarrollo</p>
      <section>
        <h2>Datos en tu navegador</h2>
        <p>Paessed guarda configuraciones y actividad de estudio en el navegador. Los archivos de ensayos que importas, sus recursos y los trazos que dibujas permanecen en el dispositivo donde los usaste. Desde «Datos locales» puedes exportar un respaldo.</p>
      </section>
      <section>
        <h2>Cuenta y sincronización</h2>
        <p>Usamos tu nombre para personalizar el perfil y tu correo para identificarte y recuperar tu acceso. Supabase gestiona la autenticación y los datos sincronizados, como tus respuestas, resultados y progreso. Si eliges entrar con Google, también interviene ese proveedor. Los borradores del diagnóstico se guardan en este navegador hasta que termines.</p>
      </section>
      <section>
        <h2>Cookies y seguridad</h2>
        <p>Usamos cookies para mantener y verificar tu sesión y proteger acciones de la cuenta. Bloquearlas puede impedir el acceso. El sitio no incorpora cookies publicitarias. Cuando está habilitado, Cloudflare Turnstile comprueba el navegador para prevenir accesos automatizados. Para limitar abusos se usan identificadores derivados de la dirección IP.</p>
      </section>
      <section>
        <h2>Analítica opcional</h2>
        <p>Si aceptas, Google Analytics 4 utiliza cookies y datos técnicos (como navegador, dispositivo, ubicación aproximada y visitas) para medir el uso del sitio. Registramos acciones generales de acceso, registro, ejercicios y ensayos, sin enviar nombres, correos, identificadores de cuenta, respuestas ni puntajes. Google puede tratar datos técnicos según su <a className="underline" href="https://policies.google.com/privacy">política de privacidad</a>. No utilizamos esta analítica con fines publicitarios.</p>
        <p>La elección se recuerda durante 180 días. Puedes cambiarla desde «Preferencias de cookies» en esta página si la analítica está habilitada. Rechazar no limita las funciones de Paessed.</p>
      </section>
      <section>
        <h2>Reportes de problemas</h2>
        <p>Cuando envías un reporte, Paessed recibe la descripción y los datos del dispositivo que completaste, junto con el contacto o la captura que hayas decidido adjuntar. El equipo usa esa información para investigar el problema y responder si dejaste un contacto.</p>
      </section>
      <section>
        <h2>Servicios externos</h2>
        <p>Al abrir GitHub o un asistente de IA, se aplica la política del servicio elegido. Los aportes económicos están temporalmente deshabilitados. Paessed no pide tus claves bancarias. Revisa el contenido antes de compartir una pregunta con una IA.</p>
      </section>
      <section>
        <h2>Cómo gestionar tus datos</h2>
        <p>En Perfil puedes exportar tus datos locales y, desde Ajustes, eliminar la cuenta y su progreso remoto. Los archivos del dispositivo se conservan hasta que los borres. Si compartes el equipo, cierra sesión y revisa los datos guardados en el navegador.</p>
        <p>Para solicitar acceso, corrección o eliminación, usa el <Link className="underline" href="/reportar">formulario de contacto</Link> e indica «Privacidad» en la primera casilla. Deja un correo para recibir respuesta. No incluyas contraseñas ni documentos de identidad.</p>
      </section>
    </PublicInformationPage>
  );
}
