import { getSettings } from "@/lib/settings";
import { buildWhatsappLink } from "@/lib/whatsapp";
import Link from "next/link";
import Image from "next/image";

export const revalidate = 0;

// Este evento tiene costo: el formulario de registro gratuito con QR queda
// desactivado y se reemplaza por una invitación a escribir por WhatsApp.
// Cuando vuelva a haber una edición de entrada libre, restaura <RegistroForm />.
export default async function RegistroPage() {
  const s = await getSettings();
  const whatsappUrl = buildWhatsappLink(
    s.redesWhatsapp || s.contactoTelefono,
    `Hola! Quiero saber los costos de la boletería para ${s.eventoNombre} · ${s.eventoEdicion} 🙌`
  );

  return (
    <main className="min-h-screen bg-background text-foreground px-5 sm:px-8 py-14 sm:py-20 flex items-center">
      <div className="max-w-lg mx-auto text-center">
        <Link href="/" className="flex justify-center mb-6">
          {s.logoUrl ? (
            <Image
              src={s.logoUrl}
              alt={s.eventoNombre}
              width={160}
              height={160}
              className="h-24 w-auto object-contain drop-shadow-[0_2px_16px_rgba(0,0,0,0.3)]"
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-wine to-gold" />
          )}
        </Link>
        <p className="uppercase tracking-[0.3em] text-gold text-xs mb-3">{s.eventoEdicion}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-4">Esta boleta tiene costo</h1>
        <p className="text-foreground/70 leading-relaxed mb-8">
          Para {s.eventoNombre} · {s.eventoEdicion} ({s.eventoFechaTexto} · {s.eventoLugar}) la boleta ya no es
          gratuita. Escríbenos por WhatsApp y te contamos el valor y las formas de pago al instante.
        </p>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine btn-glow-wine inline-flex items-center gap-2 rounded-full bg-wine px-8 py-4 font-semibold text-white hover:brightness-110 transition"
          >
            Consultar precio por WhatsApp <span aria-hidden>📲</span>
          </a>
        ) : (
          <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-wine px-8 py-4 font-semibold text-white hover:brightness-110 transition">
            Volver al inicio
          </Link>
        )}
      </div>
    </main>
  );
}
