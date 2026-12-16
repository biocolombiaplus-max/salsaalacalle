"use client";

import { useEffect, useState, type FormEvent } from "react";

type Clasico = {
  id: string;
  cancion: string;
  artista: string;
  votos: number;
};

const VOTO_STORAGE_KEY = "sac_voto_clasico";

// "Carátulas" estilo Spotify para cada clásico: no usamos portadas reales
// (derechos de autor), sino un ícono sobre un degradado de marca, cada uno
// con una combinación distinta para que la lista se vea variada.
const PORTADAS = [
  { gradient: "from-wine to-gold", icon: "💿" },
  { gradient: "from-gold to-green", icon: "🎷" },
  { gradient: "from-green to-wine", icon: "🥁" },
  { gradient: "from-wine via-gold to-green", icon: "🎺" },
  { gradient: "from-green via-wine to-gold", icon: "🎶" },
  { gradient: "from-gold via-green to-wine", icon: "🎙️" },
  { gradient: "from-wine to-green", icon: "🪘" },
];

function Portada({ index }: { index: number }) {
  const p = PORTADAS[index % PORTADAS.length];
  return (
    <div
      className={`h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-lg bg-gradient-to-br ${p.gradient} flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(0,0,0,0.3)] ring-1 ring-black/10`}
    >
      <span className="text-xl sm:text-2xl drop-shadow" aria-hidden>{p.icon}</span>
    </div>
  );
}

export default function CancionesSection({
  eventoEdicion,
}: {
  eventoEdicion: string;
}) {
  const [cancion, setCancion] = useState("");
  const [artista, setArtista] = useState("");
  const [nombre, setNombre] = useState("");
  const [web, setWeb] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");

  const [clasicos, setClasicos] = useState<Clasico[]>([]);
  const [votedId, setVotedId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/clasicos")
      .then((r) => r.json())
      .then((data) => setClasicos(data.clasicos || []))
      .catch(() => {});
    try {
      const saved = localStorage.getItem(VOTO_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza una sola vez al montar con localStorage (API externa solo disponible en el cliente), no una sincronización repetida
      if (saved) setVotedId(saved);
    } catch {
      // localStorage no disponible (navegación privada, etc.); se puede votar sin restricción local
    }
  }, []);

  async function handleVote(id: string) {
    if (votedId) return;
    setVotedId(id);
    try {
      localStorage.setItem(VOTO_STORAGE_KEY, id);
    } catch {
      // ignorar si no hay localStorage disponible
    }
    setClasicos((prev) => prev.map((c) => (c.id === id ? { ...c, votos: c.votos + 1 } : c)));
    try {
      await fetch("/api/clasicos/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // el voto ya se reflejó en pantalla; si falla la red no revertimos para no confundir
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!cancion.trim()) return;
    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch("/api/canciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancion, artista, nombre, web }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo enviar tu canción");
      setStatus("sent");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "No se pudo enviar tu canción");
      setStatus("error");
    }
  }

  async function handleShare() {
    const text = `Yo quiero bailar "${cancion}"${artista ? ` de ${artista}` : ""} en Salsa a la Calle · ${eventoEdicion} 🕺💃 ¿Y tú qué canción pides?`;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ text, url });
        return;
      } catch {
        // el usuario canceló el share nativo; cae al respaldo de copiar texto
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 3000);
    } catch {
      // portapapeles no disponible; no hay más respaldo posible
    }
  }

  function resetForm() {
    setCancion("");
    setArtista("");
    setNombre("");
    setStatus("idle");
  }

  return (
    <section id="canciones" className="relative py-14 sm:py-20 px-5 sm:px-8 border-b border-black/10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-wine/[0.05] via-transparent to-transparent" aria-hidden />
      <div className="relative max-w-3xl mx-auto text-center mb-10">
        <p className="uppercase tracking-[0.3em] text-green text-xs sm:text-sm mb-4">Pide tu canción</p>
        <h2 className="font-display text-3xl sm:text-5xl font-bold mb-4">¿Qué quieres bailar esa tarde?</h2>
        <p className="text-foreground/75 text-base sm:text-lg leading-relaxed">
          Cuéntanos qué canción no puede faltar en {eventoEdicion}. Las más pedidas suenan en la pista.
        </p>
      </div>

      <div className="relative max-w-3xl mx-auto grid md:grid-cols-2 gap-8">
        <div className="rounded-3xl border border-black/10 bg-white shadow-[0_25px_60px_-30px_rgba(42,29,18,0.3)] p-6 sm:p-7">
          {status === "sent" ? (
            <div className="text-center py-4">
              <p className="text-2xl mb-3">🎶</p>
              <p className="font-display text-xl font-bold mb-2">¡Listo, ya quedó tu pedido!</p>
              <p className="text-foreground/65 text-sm mb-6">
                Cuéntale a tus amigos qué canción pediste e invítalos al evento.
              </p>
              <button
                onClick={handleShare}
                className="btn-shine btn-glow-cta inline-flex items-center gap-2 rounded-full bg-cta px-6 py-3 font-semibold text-white hover:brightness-110 transition text-sm mb-3"
              >
                Compartir en Instagram <span aria-hidden>📲</span>
              </button>
              {shareState === "copied" && (
                <p className="text-xs text-gold mb-3">
                  Copiamos el mensaje · pégalo en tu historia o chat de Instagram.
                </p>
              )}
              <button onClick={resetForm} className="block mx-auto text-xs text-foreground/55 hover:text-foreground underline underline-offset-4">
                Pedir otra canción
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-widest text-foreground/55 mb-1.5">Canción</label>
                <input
                  value={cancion}
                  onChange={(e) => setCancion(e.target.value)}
                  maxLength={100}
                  required
                  placeholder="Ej: La Rebelión"
                  className="w-full rounded-xl bg-background border border-black/15 px-4 py-2.5 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-foreground/55 mb-1.5">Artista (opcional)</label>
                <input
                  value={artista}
                  onChange={(e) => setArtista(e.target.value)}
                  maxLength={80}
                  placeholder="Ej: Joe Arroyo"
                  className="w-full rounded-xl bg-background border border-black/15 px-4 py-2.5 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-foreground/55 mb-1.5">
                  Tu nombre o @ de Instagram (opcional)
                </label>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  maxLength={60}
                  placeholder="Ej: @juanito"
                  className="w-full rounded-xl bg-background border border-black/15 px-4 py-2.5 text-sm text-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition"
                />
              </div>
              {/* Honeypot: invisible para personas, visible para bots de formularios. */}
              <input
                type="text"
                value={web}
                onChange={(e) => setWeb(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="absolute opacity-0 pointer-events-none h-0 w-0"
                aria-hidden="true"
              />
              {status === "error" && <p className="text-xs text-red-400">{errorMsg}</p>}
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn-shine btn-glow-cta w-full inline-flex items-center justify-center gap-2 rounded-full bg-cta px-6 py-3 font-semibold text-white hover:brightness-110 transition text-sm disabled:opacity-60"
              >
                {status === "sending" ? "Enviando..." : "Enviar mi canción"} <span aria-hidden>🎵</span>
              </button>
            </form>
          )}
        </div>

        <div className="rounded-3xl border border-black/10 bg-white shadow-[0_25px_60px_-30px_rgba(42,29,18,0.3)] p-5 sm:p-7">
          <div className="flex items-center justify-between mb-4 px-1">
            <p className="text-xs uppercase tracking-widest text-foreground/55 font-semibold">Vota tu clásico favorito</p>
            {votedId && <span className="text-[11px] font-semibold text-green">¡Gracias! 🎉</span>}
          </div>
          <div className="space-y-2">
            {clasicos.map((c, i) => {
              const maxVotos = Math.max(1, ...clasicos.map((x) => x.votos));
              const pct = Math.round((c.votos / maxVotos) * 100);
              const isVoted = votedId === c.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${
                    isVoted ? "border-green/40 bg-green/[0.07]" : "border-black/[0.06] hover:border-gold/40"
                  }`}
                >
                  <span className="w-5 shrink-0 text-center text-[11px] font-bold text-foreground/30">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Portada index={i} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{c.cancion}</p>
                    <p className="text-foreground/50 text-xs truncate mb-1.5">{c.artista}</p>
                    <div className="h-1 max-w-[140px] rounded-full bg-black/[0.07] overflow-hidden">
                      <div className="h-full rounded-full bg-green transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <span className="text-[11px] text-foreground/40 shrink-0 hidden sm:inline">
                    {c.votos} {c.votos === 1 ? "voto" : "votos"}
                  </span>
                  <button
                    onClick={() => handleVote(c.id)}
                    disabled={!!votedId}
                    aria-label={`Votar por ${c.cancion}`}
                    className={`shrink-0 h-10 w-10 rounded-full flex items-center justify-center border text-lg transition ${
                      isVoted
                        ? "bg-green border-green text-[var(--ink)]"
                        : "bg-white border-black/15 text-wine hover:border-wine hover:bg-wine/5 disabled:opacity-35"
                    }`}
                  >
                    {isVoted ? "✓" : "♥"}
                  </button>
                </div>
              );
            })}
          </div>
          {!votedId && <p className="text-xs text-foreground/40 mt-4 text-center">Un voto por persona.</p>}
        </div>
      </div>
    </section>
  );
}
