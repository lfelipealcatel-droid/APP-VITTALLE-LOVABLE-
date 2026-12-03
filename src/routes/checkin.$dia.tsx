import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { Check, HeartHandshake } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { DAYS } from "@/lib/mock-data";
import { isDayActivityDone, saveCheckin, setDayActivity, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkin/$dia")({
  loader: ({ params }) => {
    const day = DAYS.find((d) => d.id === Number(params.dia));
    if (!day) throw notFound();
    return { day };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Check-in · Dia ${loaderData.day.id} — VITTALLE` : "Check-in — VITTALLE" },
      { name: "description", content: "Como você está se sentindo hoje?" },
    ],
  }),
  component: CheckinPage,
  notFoundComponent: () => (
    <AppShell title="Dia não encontrado" back={true}>
      <p className="text-sm text-text-secondary">Este dia não existe.</p>
    </AppShell>
  ),
});

const MOODS = [
  { id: "leve", label: "Leve" },
  { id: "estavel", label: "Bem, normal" },
  { id: "cansada", label: "Cansada" },
  { id: "animada", label: "Animada" },
] as const;

function moodLabel(id: string) {
  return MOODS.find((m) => m.id === id)?.label ?? id;
}

function CheckinPage() {
  const { day } = Route.useLoaderData();
  const [state] = useAppState();
  const navigate = useNavigate();
  const alreadyDone = isDayActivityDone(state, day.id, "checkin");
  const dayId = String(day.id);

  const [mood, setMood] = useState<string>("");
  const [energy, setEnergy] = useState(3);
  const [note, setNote] = useState("");

  // Preenche o formulário assim que o check-in já salvo deste dia chegar da hidratação do estado.
  useEffect(() => {
    const existing = state.checkins.find((c) => c.dayId === dayId);
    if (existing) {
      setMood(existing.mood);
      setEnergy(existing.energy);
      setNote(existing.note);
    }
  }, [state.checkins, dayId]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    saveCheckin({ dayId, date: new Date().toISOString(), mood, energy, note });
    setDayActivity(day.id, "checkin", true);
    toast.success("Check-in registrado");
    if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else navigate({ to: "/jornada/$dia", params: { dia: String(day.id) } });
  };

  const history = [...state.checkins].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <AppShell title="Check-in" subtitle={`Dia ${day.id}`} back={true}>
      <section className="rounded-2xl border border-primary/20 bg-warm p-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-primary-dark">
          <HeartHandshake size={14} aria-hidden /> Como você está agora
        </div>
        <h1 className="mt-2 font-editorial text-2xl">Como foi o seu dia?</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Leva 30 segundos. Não existe resposta certa: é só para você acompanhar como está se sentindo.
        </p>
      </section>

      <form onSubmit={submit} className="mt-4 grid gap-5 rounded-2xl border border-border bg-surface p-5">
        <div>
          <p className="mb-2 text-sm font-semibold text-foreground">1. Como você está se sentindo hoje?</p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setMood(m.id)}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm",
                  mood === m.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:bg-surface-2",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-labelledby="energia-label">
          <p id="energia-label" className="mb-2 text-sm font-semibold text-foreground">2. Quanta energia você teve hoje?</p>
          <div className="max-w-xs">
            <div className="flex justify-between">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setEnergy(n)}
                  aria-pressed={energy === n}
                  aria-label={`Energia ${n} de 5`}
                  className={cn(
                    "grid h-11 w-11 place-items-center rounded-full border text-sm font-semibold",
                    energy === n ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:bg-surface-2",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-text-secondary">
              <span>Pouca energia</span>
              <span>Muita energia</span>
            </div>
          </div>
        </div>

        <label className="grid gap-2">
          <span className="text-sm font-semibold text-foreground">3. Quer contar algo? (opcional)</span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Como você chegou até aqui hoje?"
            className="rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <Check size={16} aria-hidden /> {alreadyDone ? "Salvar novamente" : "Salvar check-in"}
        </button>
      </form>

      {history.length > 0 ? (
        <>
          <h3 className="mb-3 mt-8 text-sm font-semibold text-text-secondary">Histórico</h3>
          <ul className="grid gap-2">
            {history.map((c) => (
              <li key={c.id} className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {new Date(c.date).toLocaleDateString("pt-BR")} · Dia {c.dayId}
                  </p>
                  <p className="text-xs text-text-secondary">
                    {moodLabel(c.mood)} · Energia {c.energy}/5
                  </p>
                  {c.note ? <p className="mt-1 text-xs text-text-secondary">{c.note}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </AppShell>
  );
}
