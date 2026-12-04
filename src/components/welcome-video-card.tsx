import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";

export function WelcomeVideoCard({ subtitle }: { subtitle: string }) {
  return (
    <Link
      to="/chegada/$passo"
      params={{ passo: "inaugural" }}
      className="flex items-center gap-3 rounded-2xl bg-surface p-2.5 shadow-soft"
    >
      <span className="relative h-[72px] w-[112px] shrink-0 overflow-hidden rounded-xl">
        <img src="/imagens/boas-vindas.webp" alt="" width={112} height={72} className="h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent" aria-hidden />
        {/* No canto, e não no centro, para não cobrir o rosto. */}
        <span className="absolute bottom-1.5 left-1.5 grid h-7 w-7 place-items-center rounded-full bg-white text-primary shadow-soft">
          <Play size={13} fill="currentColor" aria-hidden />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug text-foreground">Vídeo de boas-vindas</span>
        <span className="mt-0.5 block text-xs text-text-secondary">{subtitle}</span>
        <span className="mt-1 block text-[11px] font-bold uppercase tracking-wide text-primary">
          Assistir <span aria-hidden>→</span>
        </span>
      </span>
    </Link>
  );
}
