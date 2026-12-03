import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/como-medir")({
  head: () => ({
    meta: [
      { title: "Como medir — VITTALLE" },
      { name: "description", content: "Passo a passo com imagens para medir a cintura e a barriga." },
    ],
  }),
  component: ComoMedir,
});

const IMG = "/imagens/medidas/";

function ComoMedir() {
  return (
    <AppShell title="Como medir" back="/medidas">
      <h2 className="font-editorial text-2xl">Duas medidas, dois minutos</h2>
      <p className="mt-2 text-sm text-text-secondary">
        Você só precisa de uma fita métrica. Antes de começar:
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {["De manhã, em jejum", "Em pé e relaxada"].map((label) => (
          <li key={label} className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium">
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <MedidaCard
          numero={1}
          titulo="Cintura"
          subtitulo="Entre a costela e o umbigo"
          tom="verde"
          frente={{ src: `${IMG}cintura-frente.webp`, alt: "Mulher de frente com a fita métrica na cintura, acima do umbigo" }}
          lado={{ src: `${IMG}cintura-lado.webp`, alt: "Mulher de lado com a fita métrica na cintura, acima do umbigo" }}
          passos={[
            <>Ache com os dedos a <b>última costela</b>, logo abaixo do peito.</>,
            <>Desça um pouco e passe a fita na <b>parte mais fina da barriga</b>, acima do umbigo.</>,
            <>Fita encostada, <b>sem apertar</b>: solte o ar e leia o número.</>,
          ]}
        />
        <MedidaCard
          numero={2}
          titulo="Barriga"
          subtitulo="Bem em cima do umbigo"
          tom="terracota"
          frente={{ src: `${IMG}barriga-frente.webp`, alt: "Mulher de frente com a fita métrica na barriga, em cima do umbigo" }}
          lado={{ src: `${IMG}barriga-lado.webp`, alt: "Mulher de lado com a fita métrica reta na altura do umbigo" }}
          passos={[
            <>Passe a fita <b>bem em cima do umbigo</b>.</>,
            <>Deixe a fita <b>reta também nas costas</b> — confira de lado no espelho.</>,
            <><b>Não encolha</b> a barriga: solte o ar e leia o número.</>,
          ]}
        />
      </div>
    </AppShell>
  );
}

type Imagem = { src: string; alt: string };

function MedidaCard({
  numero,
  titulo,
  subtitulo,
  tom,
  frente,
  lado,
  passos,
}: {
  numero: number;
  titulo: string;
  subtitulo: string;
  tom: "verde" | "terracota";
  frente: Imagem;
  lado: Imagem;
  passos: ReactNode[];
}) {
  const verde = tom === "verde";
  const texto = verde ? "text-secondary-dark" : "text-primary-dark";
  const selo = verde ? "bg-secondary-dark text-white" : "bg-primary-dark text-white";

  return (
    <section className={cn("flex flex-col rounded-3xl p-5", verde ? "bg-soft-green" : "bg-warm")}>
      <div className="flex items-center gap-3">
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold", selo)}>
          {numero}
        </span>
        <div>
          <h3 className={cn("font-editorial text-xl", texto)}>{titulo}</h3>
          <p className={cn("text-xs", texto)}>{subtitulo}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          { ...frente, etiqueta: "De frente" },
          { ...lado, etiqueta: "De lado" },
        ].map((img) => (
          <figure key={img.src}>
            <img src={img.src} alt={img.alt} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
            <figcaption className={cn("mt-2 text-center text-xs font-semibold", texto)}>{img.etiqueta}</figcaption>
          </figure>
        ))}
      </div>

      <ol className="mb-4 mt-4 grid gap-3">
        {passos.map((passo, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-foreground">
            <span
              aria-hidden
              className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-xs font-semibold", texto)}
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{passo}</span>
          </li>
        ))}
      </ol>

      <p className={cn("mt-auto rounded-2xl bg-surface px-4 py-3 text-center text-sm", texto)}>
        Anote o número no campo <b>{titulo}</b>.
      </p>
    </section>
  );
}
