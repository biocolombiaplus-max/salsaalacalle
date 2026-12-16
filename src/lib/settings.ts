import { prisma } from "@/lib/db";

export type ProgramaItem = { hora: string; actividad: string };
export type Patrocinador = {
  nombre: string;
  logoUrl: string;
  altura?: number;
  link?: string;
  destacado?: boolean;
  bordeBlanco?: boolean;
  bordeGrosor?: number;
};

export type SiteSettings = {
  eventoNombre: string;
  eventoEdicion: string;
  eventoFechaISO: string;
  eventoFechaTexto: string;
  eventoHoraTexto: string;
  eventoLugar: string;
  eventoDireccion: string;
  eventoCiudad: string;
  googleMapsUrl: string;
  lugarInstagramUrl: string;
  eventoDescripcion: string;
  eventoCupo: string;
  eventoPrograma: ProgramaItem[];
  logoUrl: string;
  logoAltura: number;
  colorPrimario: string;
  colorSecundario: string;
  colorTerciario: string;
  heroImagenes: string[];
  galeriaImagenes: string[];
  boletaFondoUrl: string;
  sobreImagenUrl: string;
  seguridadImagenUrl: string;
  programaImagenUrl: string;
  ctaImagenUrl: string;
  patrocinadores: Patrocinador[];
  patrocinadoresLogoAltura: number;
  patrocinadoresFondoUrl: string;
  redesInstagram: string;
  redesFacebook: string;
  redesTiktok: string;
  redesYoutube: string;
  redesWhatsapp: string;
  contactoEmail: string;
  contactoTelefono: string;
  legalResponsable: string;
  legalNit: string;
  creditoBoleteria: string;
  creditoBoleteriaUrl: string;
  creditoSidLogoUrl: string;
  creditoSidUrl: string;
  creditoBioLogoUrl: string;
  creditoBioUrl: string;
  causaSocialActiva: boolean;
  causaSocialTitulo: string;
  causaSocialDescripcion: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  eventoNombre: "Salsa a la Calle",
  eventoEdicion: "Tardeo Salsero",
  eventoFechaISO: "2026-12-19T15:00:00-05:00",
  eventoFechaTexto: "Sábado 19 de diciembre de 2026",
  eventoHoraTexto: "Desde las 3:00 p.m.",
  eventoLugar: "Epicco Restaurante Bar",
  eventoDireccion: "Calle 17 # 2E-41, Barrio Caobos, Cúcuta",
  eventoCiudad: "Cúcuta",
  googleMapsUrl: "https://share.google/2ovVO9HcRydB2wU5n",
  lugarInstagramUrl: "https://instagram.com/epiccorestaurante",
  eventoDescripcion:
    "Salsa a la Calle se viste de gala para un tardeo diferente: una tarde elegante entre palmeras, buena mesa y la mejor salsa en vivo, en el ambiente acogedor de Epicco Restaurante Bar. Baila, comparte y disfruta de principio a fin en un espacio pensado para pasarla increíble.",
  eventoCupo: "Cupos limitados",
  eventoPrograma: [
    { hora: "3:00 p.m.", actividad: "Apertura de puertas y bienvenida" },
    { hora: "3:30 p.m.", actividad: "Clase abierta de salsa y rueda de casino" },
    { hora: "4:30 p.m.", actividad: "DJ en vivo y ambientación" },
    { hora: "6:00 p.m.", actividad: "Presentación de agrupación invitada" },
    { hora: "7:30 p.m.", actividad: "Concurso social de baile" },
    { hora: "9:00 p.m.", actividad: "Cierre del tardeo" },
  ],
  logoUrl: "/brand/logo-salsa-a-la-calle.jpg",
  logoAltura: 64,
  colorPrimario: "#8C3524",
  colorSecundario: "#B8862E",
  colorTerciario: "#51692F",
  heroImagenes: ["/brand/hero-tardeo-salsero.jpg"],
  galeriaImagenes: [],
  boletaFondoUrl: "",
  sobreImagenUrl: "",
  seguridadImagenUrl: "",
  programaImagenUrl: "",
  ctaImagenUrl: "",
  patrocinadores: [],
  patrocinadoresLogoAltura: 32,
  patrocinadoresFondoUrl: "",
  redesInstagram: "",
  redesFacebook: "",
  redesTiktok: "",
  redesYoutube: "",
  redesWhatsapp: "",
  contactoEmail: "",
  contactoTelefono: "",
  legalResponsable: "Salsa a la Calle",
  legalNit: "",
  creditoBoleteria: "SID & Biomarketing",
  creditoBoleteriaUrl: "",
  creditoSidLogoUrl: "",
  creditoSidUrl: "",
  creditoBioLogoUrl: "",
  creditoBioUrl: "",
  causaSocialActiva: true,
  causaSocialTitulo: "Baila con causa",
  causaSocialDescripcion:
    "Este diciembre, Salsa a la Calle se une a una causa especial: trae un juguete nuevo o en buen estado y ayúdanos a regalarle una sonrisa a niños y niñas en condición de vulnerabilidad de Cúcuta. No tiene que ser costoso — un trompo, un yoyo, un balón, una muñeca, cualquier juguete que haga feliz a un niño cuenta. Más que pagar una entrada, es apoyar una bonita causa mientras disfrutas la mejor música del mundo.",
};

let cache: { data: SiteSettings; ts: number } | null = null;
const CACHE_MS = 5000;

export async function getSettings(forceFresh = false): Promise<SiteSettings> {
  if (!forceFresh && cache && Date.now() - cache.ts < CACHE_MS) {
    return cache.data;
  }
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const merged: SiteSettings = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[]) {
    const raw = map.get(key);
    if (raw === undefined) continue;
    const defaultVal = DEFAULT_SETTINGS[key];
    if (typeof defaultVal === "object") {
      try {
        (merged as Record<string, unknown>)[key] = JSON.parse(raw);
      } catch {
        // keep default if malformed
      }
    } else if (typeof defaultVal === "number") {
      const num = Number(raw);
      if (!Number.isNaN(num)) (merged as Record<string, unknown>)[key] = num;
    } else if (typeof defaultVal === "boolean") {
      (merged as Record<string, unknown>)[key] = raw === "true";
    } else {
      (merged as Record<string, unknown>)[key] = raw;
    }
  }
  cache = { data: merged, ts: Date.now() };
  return merged;
}

export async function updateSettings(partial: Partial<SiteSettings>): Promise<void> {
  const entries = Object.entries(partial) as [keyof SiteSettings, unknown][];
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: {
          key,
          value: typeof value === "object" ? JSON.stringify(value) : String(value),
        },
        update: {
          value: typeof value === "object" ? JSON.stringify(value) : String(value),
        },
      })
    )
  );
  cache = null;
}
