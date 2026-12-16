import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { getSettings, type Patrocinador } from "@/lib/settings";
import { isVideoUrl } from "@/lib/media";
import { whiteOutlineFilter } from "@/lib/sponsorLogo";
import { buildWhatsappLink } from "@/lib/whatsapp";
import Countdown from "@/components/Countdown";
import RegistroModal from "@/components/RegistroModal";
import CancionesSection from "@/components/CancionesSection";
import Snowfall from "@/components/Snowfall";

export const revalidate = 0;

function PatrocinadorLogo({
  p,
  contextDefaultHeight,
  imgWidth,
  imgHeight,
  imgClassName = "",
  maxHClass = "max-h-full",
  alwaysExplicitHeight = false,
}: {
  p: Patrocinador;
  contextDefaultHeight: number;
  imgWidth: number;
  imgHeight: number;
  imgClassName?: string;
  maxHClass?: string;
  alwaysExplicitHeight?: boolean;
}) {
  const explicitHeight = p.altura ?? (alwaysExplicitHeight ? contextDefaultHeight : undefined);
  const style: CSSProperties = {};
  if (explicitHeight) style.height = `${explicitHeight}px`;
  if (p.bordeBlanco) style.filter = whiteOutlineFilter(p.bordeGrosor ?? 4);

  return (
    <Image
      src={p.logoUrl}
      alt={p.nombre}
      width={imgWidth}
      height={imgHeight}
      quality={100}
      style={style}
      className={`${maxHClass} w-auto object-contain ${p.bordeBlanco ? "" : imgClassName}`}
    />
  );
}

const SOCIAL_ICONS = {
  redesInstagram: "Instagram",
  redesFacebook: "Facebook",
  redesTiktok: "TikTok",
  redesYoutube: "YouTube",
  redesWhatsapp: "WhatsApp",
};

export default async function Home() {
  const s = await getSettings();
  const heroImg = s.heroImagenes[0] || "";
  const heroIsVideo = isVideoUrl(heroImg);
  const patrocinadoresDestacados = s.patrocinadores.filter((p) => p.destacado);
  const patrocinadoresTodos = s.patrocinadores;
  const socials = (Object.keys(SOCIAL_ICONS) as (keyof typeof SOCIAL_ICONS)[])
    .map((key) => ({ key, label: SOCIAL_ICONS[key], url: s[key] as string }))
    .filter((x) => x.url);
  const whatsappCtaUrl =
    buildWhatsappLink(
      s.redesWhatsapp || s.contactoTelefono,
      `Hola! Quiero saber los costos de la boletería para ${s.eventoNombre} · ${s.eventoEdicion} 🙌`
    ) ?? "#registro";

  return (
    <main className="bg-background text-foreground touch-pan-y overflow-x-hidden">
      <Snowfall />
      <div className="fixed top-0 inset-x-0 z-[51] h-1 bg-gradient-to-r from-gold via-wine to-green" aria-hidden />

      {/* BANNER DE PATROCINADORES (+ acceso rápido a WhatsApp) */}
      <header className="fixed top-0 inset-x-0 z-50 overflow-hidden border-b border-gold/20 backdrop-blur-sm">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--dark)] to-[#150c04]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" aria-hidden />
        {patrocinadoresTodos.length > 0 ? (
          <div className="relative flex items-center gap-4 h-12 sm:h-16 pl-3 sm:pl-6 pr-14 sm:pr-16">
            <span className="shrink-0 hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] ring-1 ring-gold/20 text-gold/90 text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-gold pulse-dot" aria-hidden />
              Patrocinadores
            </span>
            <div
              className="relative flex-1 h-full overflow-hidden"
              style={{
                maskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                WebkitMaskImage: "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
              }}
            >
              <div className="flex h-full w-max animate-marquee gap-5 sm:gap-7 items-center">
                {[...patrocinadoresTodos, ...patrocinadoresTodos].map((p, i) => {
                  const cardClass =
                    "shrink-0 h-[80%] flex items-center justify-center rounded-lg bg-white/[0.05] backdrop-blur-md ring-1 ring-white/10 px-4 sm:px-5 hover:ring-gold/60 hover:bg-white/[0.09] transition-all";
                  const logo = (
                    <PatrocinadorLogo
                      p={p}
                      contextDefaultHeight={s.patrocinadoresLogoAltura}
                      imgWidth={220}
                      imgHeight={100}
                      imgClassName="drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
                      alwaysExplicitHeight
                    />
                  );
                  return p.link ? (
                    <a
                      key={`${p.nombre}-${i}`}
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={p.nombre}
                      className={cardClass}
                    >
                      {logo}
                    </a>
                  ) : (
                    <div key={`${p.nombre}-${i}`} title={p.nombre} className={cardClass}>
                      {logo}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <p className="relative text-center text-white font-display text-sm sm:text-base tracking-wide px-4 py-2.5">
            {s.eventoNombre} · {s.eventoEdicion}
          </p>
        )}
      </header>

      {/* HERO */}
      <section className="relative bg-background overflow-hidden pt-14 sm:pt-20">
        {(heroImg || s.logoUrl) && (
          <div className="relative w-full sm:max-w-2xl sm:mx-auto aspect-[1290/1536]">
            <div className="absolute inset-0 bg-background" aria-hidden />
            {heroImg && heroIsVideo ? (
              <video
                src={heroImg}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
                style={{
                  maskImage: "linear-gradient(to top, transparent 0%, black 34%, black 100%)",
                  WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 34%, black 100%)",
                }}
              />
            ) : heroImg ? (
              <Image
                src={heroImg}
                alt={s.eventoEdicion}
                fill
                priority
                quality={95}
                sizes="(max-width: 640px) 100vw, 672px"
                className="object-cover"
                style={{
                  maskImage: "linear-gradient(to top, transparent 0%, black 34%, black 100%)",
                  WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 34%, black 100%)",
                }}
              />
            ) : (
              <Image src={s.logoUrl} alt={s.eventoNombre} fill priority sizes="100vw" className="object-contain p-10 bg-[var(--dark)]" />
            )}
            {s.logoUrl && (
              <div className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 z-10">
                <div className="relative h-32 w-32 sm:h-40 sm:w-40 rounded-full bg-[var(--dark)] shadow-[0_18px_40px_-10px_rgba(42,29,18,0.45)] ring-4 ring-background">
                  <Image src={s.logoUrl} alt={s.eventoNombre} fill sizes="160px" className="object-contain p-5" />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="relative max-w-5xl mx-auto flex flex-col items-center text-center px-5 sm:px-8 pt-16 sm:pt-20 pb-8 sm:pb-14">
          <div className="inline-flex flex-wrap justify-center items-center gap-x-2.5 gap-y-1 rounded-2xl border border-black/10 bg-black/[0.03] px-5 py-2.5 mb-6 text-foreground/85 text-[13px] sm:text-base font-semibold max-w-full">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">📅 {s.eventoFechaTexto}</span>
            <span className="text-foreground/25" aria-hidden>·</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">🕓 {s.eventoHoraTexto}</span>
            <span className="text-foreground/25" aria-hidden>·</span>
            {s.googleMapsUrl ? (
              <a
                href={s.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-cta transition-colors underline decoration-foreground/20 underline-offset-2"
              >
                📍 {s.eventoLugar}
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">📍 {s.eventoLugar}</span>
            )}
          </div>

          <a href={whatsappCtaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine btn-glow-cta inline-flex items-center gap-3 rounded-full bg-cta px-10 py-5 font-bold text-white hover:brightness-110 transition text-xl sm:text-2xl"
          >
            Ver precios y reservar <span aria-hidden>📲</span>
          </a>
          <p className="mt-3 text-xs sm:text-sm text-foreground/55 font-medium">
            Respuesta inmediata por WhatsApp · sin filas ni formularios
          </p>

          <div className="mt-7">
            <Countdown fechaISO={s.eventoFechaISO} />
          </div>
          <p className="mt-4 text-xs sm:text-sm text-foreground/50 max-w-md">{s.eventoCupo}</p>
        </div>
      </section>

      {/* PATROCINADORES OFICIALES (destacados, fijos, no rotan) */}
      {patrocinadoresDestacados.length > 0 && (
        <section className="relative py-16 sm:py-24 px-5 sm:px-8 border-b border-white/10 overflow-hidden bg-[var(--dark)] text-white">
          {s.patrocinadoresFondoUrl ? (
            <div className="absolute inset-0">
              <Image src={s.patrocinadoresFondoUrl} alt="" fill quality={90} sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 bg-black/80" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-gold/[0.08] via-transparent to-transparent" aria-hidden />
          )}
          <div className="relative flex items-center justify-center gap-2 sm:gap-3 mb-3">
            <span className="hidden sm:block h-px w-8 sm:w-12 bg-gold/50" aria-hidden />
            <p className="uppercase tracking-[0.12em] sm:tracking-[0.35em] text-gold text-xs sm:text-sm font-semibold whitespace-nowrap">
              Patrocinadores oficiales
            </p>
            <span className="hidden sm:block h-px w-8 sm:w-12 bg-gold/50" aria-hidden />
          </div>
          <p className="relative text-center text-white/45 text-xs sm:text-sm mb-10 sm:mb-14">
            Las marcas que respaldan este encuentro
          </p>
          <div
            className={`relative mx-auto grid grid-cols-1 gap-5 sm:gap-8 ${
              patrocinadoresDestacados.length === 1
                ? "max-w-sm"
                : patrocinadoresDestacados.length === 2
                  ? "max-w-2xl sm:grid-cols-2"
                  : "max-w-4xl sm:grid-cols-3"
            }`}
          >
            {patrocinadoresDestacados.map((p, i) => {
              const cardClass =
                "group relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-sm ring-1 ring-gold/30 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] hover:ring-gold/70 hover:-translate-y-1.5 transition-all duration-300";
              const content = (
                <>
                  <div className="flex items-center justify-center h-28 sm:h-36 px-6 sm:px-10">
                    <PatrocinadorLogo
                      p={p}
                      contextDefaultHeight={120}
                      imgWidth={360}
                      imgHeight={180}
                      imgClassName="drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                  <div className="relative flex items-center justify-between gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 border-t border-white/10 bg-black/30">
                    <span className="truncate text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest text-gold/90">
                      Oficial
                    </span>
                    {p.link && (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest text-white/60 group-hover:text-gold transition-colors">
                        Visitar <span aria-hidden>↗</span>
                      </span>
                    )}
                  </div>
                </>
              );
              return p.link ? (
                <a
                  key={`${p.nombre}-${i}`}
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={p.nombre}
                  className={cardClass}
                >
                  {content}
                </a>
              ) : (
                <div key={`${p.nombre}-${i}`} title={p.nombre} className={cardClass}>
                  {content}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SOBRE EL EVENTO */}
      <section id="evento" className="relative py-14 sm:py-20 px-5 sm:px-8 overflow-hidden">
        {s.sobreImagenUrl && (
          <div
            className="absolute inset-0 opacity-30 blur-3xl scale-110"
            aria-hidden
          >
            <Image src={s.sobreImagenUrl} alt="" fill className="object-cover" quality={60} sizes="100vw" />
            <div className="absolute inset-0 bg-background/70" />
          </div>
        )}
        {s.sobreImagenUrl ? (
          <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative mx-auto w-full max-w-sm">
              <div
                className="absolute -inset-4 sm:-inset-6 rounded-[2.25rem] bg-gradient-to-br from-wine/40 via-gold/25 to-green/25 blur-2xl opacity-70"
                aria-hidden
              />
              <div className="relative aspect-square rounded-[1.75rem] overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-gold/30">
                <Image
                  src={s.sobreImagenUrl}
                  alt={s.eventoEdicion}
                  fill
                  quality={95}
                  sizes="(max-width: 1024px) 80vw, 420px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 h-8 w-8 border-t-2 border-l-2 border-gold/80 rounded-tl-lg pointer-events-none" aria-hidden />
                <div className="absolute bottom-4 right-4 h-8 w-8 border-b-2 border-r-2 border-gold/80 rounded-br-lg pointer-events-none" aria-hidden />
              </div>
            </div>
            <div>
              <p className="uppercase tracking-[0.3em] text-gold text-xs sm:text-sm mb-4">Sobre el evento</p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold mb-6">Vive la salsa como nunca antes</h2>
              <p className="text-foreground/75 text-base sm:text-lg leading-relaxed">{s.eventoDescripcion}</p>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto text-center">
            <p className="uppercase tracking-[0.3em] text-gold text-xs sm:text-sm mb-4">Sobre el evento</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold mb-6">
              Vive la salsa como nunca antes
            </h2>
            <p className="text-foreground/75 text-base sm:text-lg leading-relaxed">{s.eventoDescripcion}</p>
          </div>
        )}

        <div className="relative max-w-5xl mx-auto grid grid-cols-2 gap-4 sm:gap-6 mt-12">
          {[
            { title: "Fecha", value: s.eventoFechaTexto, icon: "📅" },
            { title: "Hora", value: s.eventoHoraTexto, icon: "🕓" },
          ].map((it) => (
            <div key={it.title} className="rounded-2xl border border-black/10 bg-black/[0.03] p-6 sm:p-8 text-center flex flex-col items-center">
              <div className="h-14 w-14 rounded-full bg-gradient-to-br from-gold/20 to-wine/10 ring-1 ring-gold/30 flex items-center justify-center text-2xl mb-3">
                {it.icon}
              </div>
              <p className="uppercase tracking-widest text-[11px] text-gold mb-1.5 font-semibold">{it.title}</p>
              <p className="text-foreground/90 font-semibold text-sm sm:text-base">{it.value}</p>
            </div>
          ))}
        </div>

        {/* CÓMO LLEGAR: destacado aparte, para quienes no conocen el lugar */}
        <div className="relative max-w-5xl mx-auto mt-6">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-gold/30 bg-gradient-to-br from-wine/[0.07] via-black/[0.02] to-green/[0.07] p-8 sm:p-10 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-gold/25 to-wine/15 ring-1 ring-gold/40 flex items-center justify-center text-3xl mb-4" aria-hidden>
              📍
            </div>
            <p className="uppercase tracking-widest text-xs text-gold mb-2 font-semibold">Cómo llegar</p>
            <p className="font-display text-2xl sm:text-3xl font-bold mb-1">{s.eventoLugar}</p>
            <p className="text-foreground/65 text-sm sm:text-base mb-7">{s.eventoDireccion}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {s.googleMapsUrl && (
                <a
                  href={s.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shine btn-glow-cta inline-flex items-center gap-2 rounded-full bg-cta px-6 py-3.5 font-semibold text-white text-sm sm:text-base hover:brightness-110 transition"
                >
                  Ver ubicación en Google Maps <span aria-hidden>🗺️</span>
                </a>
              )}
              {s.lugarInstagramUrl && (
                <a
                  href={s.lugarInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 text-gold px-6 py-3.5 font-semibold text-sm sm:text-base hover:bg-gold hover:text-[var(--ink)] transition"
                >
                  Ver {s.eventoLugar} en Instagram <span aria-hidden>📸</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="relative flex justify-center mt-12">
          <a href={whatsappCtaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shine btn-glow-cta inline-flex items-center gap-2 rounded-full bg-cta px-7 py-3.5 font-semibold text-white text-sm sm:text-base hover:brightness-110 transition"
          >
            Reservar mi boleta <span aria-hidden>📲</span>
          </a>
        </div>
      </section>

      {/* CAUSA SOCIAL */}
      {s.causaSocialActiva && (
        <section id="causa-social" className="relative py-16 sm:py-24 px-5 sm:px-8 border-y border-white/10 overflow-hidden">
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(127,163,15,0.16),transparent_55%),radial-gradient(circle_at_90%_90%,rgba(252,144,0,0.14),transparent_50%)]"
            aria-hidden
          />
          <div className="relative max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="uppercase tracking-[0.3em] text-green text-xs sm:text-sm mb-4">Responsabilidad social</p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold mb-6">
                {s.causaSocialTitulo} <span aria-hidden>🎁</span>
              </h2>
              <p className="text-foreground/75 leading-relaxed mb-10">{s.causaSocialDescripcion}</p>

              <div className="grid grid-cols-3 gap-y-6 gap-x-3 max-w-md">
                {[
                  { icon: "🧸", label: "Peluche", tone: "wine" as const },
                  { icon: "🪀", label: "Yoyo", tone: "gold" as const },
                  { icon: "⚽", label: "Balón", tone: "green" as const },
                  { icon: "🪆", label: "Muñeca", tone: "green" as const },
                  { icon: "🚗", label: "Carrito", tone: "wine" as const },
                  { icon: "🪁", label: "Trompo / cometa", tone: "gold" as const },
                ].map((toy) => {
                  const toneClass = {
                    wine: "from-wine/80 to-wine/20 ring-wine/30",
                    gold: "from-gold/80 to-gold/20 ring-gold/30",
                    green: "from-green/80 to-green/20 ring-green/30",
                  }[toy.tone];
                  return (
                    <div key={toy.label} className="flex flex-col items-center gap-2.5 group">
                      <div
                        className={`h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-gradient-to-br ${toneClass} ring-1 flex items-center justify-center text-3xl sm:text-4xl shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)] group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300`}
                      >
                        <span aria-hidden>{toy.icon}</span>
                      </div>
                      <span className="text-[10px] sm:text-xs text-foreground/65 text-center leading-tight">{toy.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-green/20 bg-gradient-to-b from-green/[0.1] to-black/[0.015] p-8 sm:p-10 text-center shadow-[0_30px_70px_-25px_rgba(0,0,0,0.25)]">
              <div className="text-5xl mb-4" aria-hidden>🎄</div>
              <p className="font-display text-2xl font-bold mb-2">Tu boleta, con corazón</p>
              <p className="text-foreground/65 text-sm mb-7">
                No tiene que ser costoso: cualquier juguete nuevo o en buen estado cuenta.
              </p>
              <ul className="space-y-3 text-foreground/80 text-sm text-left">
                <li className="flex gap-3"><span className="text-green">✓</span> Lo recibimos el día del evento, en la entrada.</li>
                <li className="flex gap-3"><span className="text-green">✓</span> Se entrega antes de Navidad a niños de Cúcuta.</li>
                <li className="flex gap-3"><span className="text-green">✓</span> No reemplaza tu boleta — es un gesto extra desde el corazón.</li>
              </ul>
              <a href={whatsappCtaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine btn-glow-green mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green px-6 py-4 font-semibold text-[var(--ink)] hover:brightness-110 transition text-sm sm:text-base"
              >
                Apoyaré esta iniciativa y quiero mi boleta <span aria-hidden>📲</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* GALERIA */}
      {s.galeriaImagenes.length > 0 && (
        <section id="galeria" className="relative py-14 sm:py-20 px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="uppercase tracking-[0.3em] text-green text-xs sm:text-sm mb-4">Momentos</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold">La calle se prende de salsa</h2>
          </div>
          <div
            className="marquee-pausable relative max-w-full overflow-hidden"
            style={{
              maskImage: "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 4%, black 96%, transparent)",
            }}
          >
            <div className="flex w-max animate-marquee-slow gap-4 sm:gap-5 items-center">
              {[...s.galeriaImagenes, ...s.galeriaImagenes].map((src, i) => (
                <div
                  key={i}
                  className="relative shrink-0 w-[170px] sm:w-[210px] md:w-[230px] aspect-[9/16] rounded-2xl overflow-hidden ring-1 ring-black/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)]"
                >
                  {isVideoUrl(src) ? (
                    <video
                      src={src}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={src}
                      alt="Salsa a la Calle"
                      fill
                      quality={92}
                      sizes="230px"
                      className="object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="relative flex justify-center mt-12">
            <a href={whatsappCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine btn-glow-cta inline-flex items-center gap-2 rounded-full bg-cta px-7 py-3.5 font-semibold text-white text-sm sm:text-base hover:brightness-110 transition"
            >
              Reservar mi boleta <span aria-hidden>📲</span>
            </a>
          </div>
        </section>
      )}

      <CancionesSection eventoEdicion={s.eventoEdicion} />

      {/* SEGURIDAD / CONFIANZA */}
      <section id="seguridad" className="relative py-14 sm:py-20 px-5 sm:px-8 border-y border-white/10 overflow-hidden bg-[var(--dark)] text-white">
        {s.seguridadImagenUrl ? (
          <div className="absolute inset-0">
            <Image src={s.seguridadImagenUrl} alt="" fill quality={90} sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-black/80" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-wine/10 to-transparent" />
        )}
        <div className="relative max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="uppercase tracking-[0.3em] text-wine-bright text-xs sm:text-sm mb-4">Registro y seguridad</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-6">
              Un ingreso ágil, seguro y sin filas
            </h2>
            <p className="text-white/70 leading-relaxed mb-7">
              Este año implementamos un sistema de registro con boleta digital y código QR, igual al que usan
              las grandes plataformas de eventos. Al registrarte recibirás tu boleta por correo y WhatsApp con
              un número único y un código QR que se valida en segundos en el punto de ingreso.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: "💬", title: "Precio por WhatsApp", desc: "Te contamos el valor y las formas de pago al instante." },
                { icon: "🔄", title: "Transferible", desc: "No es personal: la puede usar cualquier persona." },
                { icon: "⚡", title: "Ingreso ágil", desc: "QR que se valida en segundos, sin filas." },
                { icon: "🔒", title: "Datos protegidos", desc: "Conforme a la ley colombiana de protección de datos." },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 flex gap-3 items-start">
                  <span className="text-2xl shrink-0" aria-hidden>{f.icon}</span>
                  <div>
                    <p className="font-semibold text-sm text-white">{f.title}</p>
                    <p className="text-white/55 text-xs mt-0.5 leading-snug">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-10 text-center">
            <div className="text-5xl mb-4">🎟️</div>
            <p className="font-display text-2xl font-bold mb-2">Reserva tu boleta hoy</p>
            <p className="text-white/60 text-sm mb-8">Escríbenos por WhatsApp y te contamos el precio al instante.</p>
            <a href={whatsappCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine btn-glow-gold inline-flex items-center justify-center gap-2 rounded-full bg-gold text-[var(--ink)] font-semibold px-8 py-4 hover:brightness-110 transition w-full sm:w-auto"
            >
              Quiero mi boleta <span aria-hidden>📲</span>
            </a>
            <p className="mt-4 text-[11px] text-white/40">
              Tratamos tus datos según la{" "}
              <Link href="/politica-de-datos" className="underline hover:text-gold">
                Política de Tratamiento de Datos
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* PATROCINADORES */}
      {patrocinadoresTodos.length > 0 && (
        <section className="relative py-14 sm:py-20 px-5 sm:px-8 border-b border-white/10 overflow-hidden bg-[var(--dark)] text-white">
          <p className="text-center uppercase tracking-[0.3em] text-gold text-xs sm:text-sm mb-10">
            Con el respaldo de
          </p>
          <div
            className="relative max-w-6xl mx-auto overflow-hidden"
            style={{
              maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
              WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            }}
          >
            <div className="flex w-max animate-marquee-fast gap-6 sm:gap-8 items-center">
              {[...patrocinadoresTodos, ...patrocinadoresTodos].map((p, i) => {
                const cardClass =
                  "shrink-0 flex flex-col items-center justify-center gap-2 h-32 sm:h-40 md:h-44 w-64 sm:w-72 md:w-80 rounded-2xl border border-white/10 bg-white/[0.06] px-8 shadow-[0_20px_45px_-18px_rgba(0,0,0,0.7)] hover:border-gold/50 hover:bg-white/[0.1] hover:scale-105 transition-all duration-300";
                const content = (
                  <>
                    <PatrocinadorLogo
                      p={p}
                      contextDefaultHeight={110}
                      imgWidth={340}
                      imgHeight={220}
                      maxHClass="max-h-24 sm:max-h-32 md:max-h-36"
                    />
                    {p.link && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-gold">
                        Visitar <span aria-hidden>↗</span>
                      </span>
                    )}
                  </>
                );
                return p.link ? (
                  <a
                    key={`${p.nombre}-${i}`}
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={p.nombre}
                    className={cardClass}
                  >
                    {content}
                  </a>
                ) : (
                  <div key={`${p.nombre}-${i}`} title={p.nombre} className={cardClass}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="relative flex justify-center mt-12">
            <a href={whatsappCtaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shine inline-flex items-center gap-2 rounded-full border border-gold/40 text-gold font-semibold text-sm px-7 py-3.5 hover:bg-gold hover:text-[var(--ink)] transition"
            >
              Reservar mi boleta <span aria-hidden>📲</span>
            </a>
          </div>
        </section>
      )}

      {/* CTA FINAL */}
      <section className="relative py-16 sm:py-24 px-5 sm:px-8 text-center overflow-hidden bg-[var(--dark)] text-white">
        {s.ctaImagenUrl && (
          <div className="absolute inset-0">
            <Image src={s.ctaImagenUrl} alt="" fill quality={90} sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black/95" />
          </div>
        )}
        <p className="relative uppercase tracking-[0.3em] text-wine-bright text-xs sm:text-sm mb-4">{s.eventoCupo}</p>
        <h2 className="relative font-display text-3xl sm:text-6xl font-bold mb-8 max-w-3xl mx-auto">
          No te quedes por fuera de {s.eventoEdicion}
        </h2>
        <a href={whatsappCtaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-shine btn-glow-cta relative inline-flex items-center gap-2 rounded-full bg-cta px-10 py-5 font-semibold text-white text-lg hover:brightness-110 transition"
        >
          Reservar mi boleta <span aria-hidden>📲</span>
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-5 sm:px-8 py-14 bg-[var(--dark)] text-white">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between gap-10">
          <div>
            <span className="font-display text-xl">{s.eventoNombre}</span>
            <p className="text-white/50 text-sm mt-2 max-w-xs">
              {s.eventoCiudad}, Colombia. El encuentro que une a toda la comunidad salsera.
            </p>
            {socials.length > 0 && (
              <div className="flex gap-4 mt-5 text-sm">
                {socials.map((soc) => (
                  <a
                    key={soc.key}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/60 hover:text-gold transition-colors"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="text-sm text-white/50 space-y-2">
            {s.contactoEmail && <p>{s.contactoEmail}</p>}
            {s.contactoTelefono && <p>{s.contactoTelefono}</p>}
            <p>
              <Link href="/politica-de-datos" className="hover:text-gold underline">
                Política de tratamiento de datos
              </Link>
            </p>
          </div>
        </div>
        {(s.creditoSidLogoUrl || s.creditoBioLogoUrl || s.creditoBoleteria) && (
          <div className="max-w-6xl mx-auto border-t border-white/10 mt-12 pt-6 flex flex-col items-center gap-4">
            <p className="text-center text-white/40 text-xs uppercase tracking-widest">
              Diseño de esta página y proceso de boletería gestionados por
            </p>
            {s.creditoSidLogoUrl || s.creditoBioLogoUrl ? (
              <div className="flex items-center justify-center gap-7 sm:gap-10 flex-wrap">
                {s.creditoSidLogoUrl &&
                  (s.creditoSidUrl ? (
                    <a href={s.creditoSidUrl} target="_blank" rel="noopener noreferrer" className="opacity-85 hover:opacity-100 transition">
                      <Image src={s.creditoSidLogoUrl} alt="SID" width={160} height={60} className="h-9 sm:h-11 w-auto object-contain" />
                    </a>
                  ) : (
                    <Image src={s.creditoSidLogoUrl} alt="SID" width={160} height={60} className="h-9 sm:h-11 w-auto object-contain opacity-85" />
                  ))}
                {s.creditoBioLogoUrl &&
                  (s.creditoBioUrl ? (
                    <a href={s.creditoBioUrl} target="_blank" rel="noopener noreferrer" className="opacity-85 hover:opacity-100 transition">
                      <Image src={s.creditoBioLogoUrl} alt="Biomarketing" width={160} height={60} className="h-9 sm:h-11 w-auto object-contain" />
                    </a>
                  ) : (
                    <Image src={s.creditoBioLogoUrl} alt="Biomarketing" width={160} height={60} className="h-9 sm:h-11 w-auto object-contain opacity-85" />
                  ))}
              </div>
            ) : (
              <p className="text-center text-white/40 text-xs uppercase tracking-widest -mt-2">
                {s.creditoBoleteriaUrl ? (
                  <a
                    href={s.creditoBoleteriaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 hover:text-gold transition-colors font-semibold"
                  >
                    {s.creditoBoleteria}
                  </a>
                ) : (
                  <span className="text-white/70 font-semibold">{s.creditoBoleteria}</span>
                )}
              </p>
            )}
          </div>
        )}
        <div className="flex flex-col items-center gap-3 mt-6">
          <p className="text-center text-white/30 text-xs">
            © {new Date().getFullYear()} {s.eventoNombre}. Todos los derechos reservados.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-white/35 hover:text-gold text-[11px] transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Acceso administrativo
          </Link>
        </div>
      </footer>
      <div className="h-1.5 w-full bg-gradient-to-r from-gold via-wine to-green" aria-hidden />

      <RegistroModal eventoNombre={s.eventoNombre} eventoEdicion={s.eventoEdicion} />
    </main>
  );
}
