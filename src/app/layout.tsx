import type { Metadata } from "next";
import { Playfair_Display, Inter, Dancing_Script } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dancingScript = Dancing_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function absoluteUrl(path: string): string {
  if (!path) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = `${settings.eventoNombre} · ${settings.eventoEdicion}`;
  // La vista previa de WhatsApp/Facebook usa una tarjeta fija de 1200x630
  // (el tamaño estándar que esperan estas plataformas), con el logo de la
  // marca ya compuesto sobre fondo negro. Un ancho/alto declarado que no
  // coincida con el archivo real hace que WhatsApp descarte la imagen y
  // muestre un recuadro vacío, así que esta imagen se genera con esas
  // medidas exactas en vez de reutilizar el logo o una foto del hero
  // (que pueden tener cualquier proporción).
  const previewImage = absoluteUrl("/brand/og-image.png");

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: settings.eventoDescripcion,
    icons: settings.logoUrl ? { icon: settings.logoUrl, apple: settings.logoUrl } : undefined,
    openGraph: {
      title,
      description: settings.eventoDescripcion,
      url: SITE_URL,
      siteName: settings.eventoNombre,
      locale: "es_CO",
      type: "website",
      images: [{ url: previewImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.eventoDescripcion,
      images: [previewImage],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();

  return (
    <html lang="es">
      <head>
        <style>{`:root{--wine:${settings.colorPrimario};--gold:${settings.colorSecundario};--green:${settings.colorTerciario};}`}</style>
      </head>
      <body className={`${playfair.variable} ${inter.variable} ${dancingScript.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
