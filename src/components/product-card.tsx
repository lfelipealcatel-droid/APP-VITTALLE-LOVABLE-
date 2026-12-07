import { Link } from "@tanstack/react-router";
import { Check, Clock, Lock, Sparkles } from "lucide-react";
import { useState } from "react";
import { isComingSoon, type Product, type ProductState } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useEntitlements } from "@/lib/entitlements";
import { PRODUCT_STATE_LABEL, PRODUCT_STATE_STYLE, productStateFor } from "@/lib/product-state";

function StateIcon({ state }: { state: ProductState }) {
  const size = 12;
  if (state === "acquired") return <Check size={size} aria-hidden />;
  if (state === "recommended") return <Sparkles size={size} aria-hidden />;
  if (state === "available") return <Lock size={size} aria-hidden />;
  if (state === "locked") return <Lock size={size} aria-hidden />;
  return <Clock size={size} aria-hidden />;
}

export function ProductCard({ product }: { product: Product }) {
  const [state] = useAppState();
  const { isAdmin } = useAuth();
  const { hasProduct } = useEntitlements();
  const productState = productStateFor(state, product, hasProduct, isAdmin);
  const disabled = productState === "locked" || productState === "future";
  const notOwned = productState === "available" || productState === "recommended" || productState === "locked";
  // Produto em construção (comingSoon) e ainda não adquirido: "Em breve", sem compra e sem clique.
  const soon = isComingSoon(product) && productState !== "acquired";
  const bg = product.cover === "green" ? "bg-soft-green" : "bg-warm";
  const acquiredCta = product.category === "core" ? "Acessar programa" : "Acessar material";
  // Estado "available" usa o convite específico do produto (ex.: "Desinche em 24h"); sem um
  // definido, cai no rótulo genérico de PRODUCT_STATE_LABEL.
  const badgeLabel =
    productState === "available" ? (product.lockedBadge ?? PRODUCT_STATE_LABEL.available) : PRODUCT_STATE_LABEL[productState];

  const coverImage = product.imageUrl ?? product.image;
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(coverImage) && !imgFailed;

  const Card = (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300",
        !disabled && !soon && "hover:-translate-y-0.5 hover:shadow-elevated",
        disabled && "opacity-90",
      )}
    >
      <div className={cn("relative aspect-[16/9] w-full overflow-hidden", showImage ? bg : "bg-secondary-dark")}>
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt=""
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="font-editorial text-lg leading-tight text-primary-foreground">{product.title}</p>
          </div>
        )}
        {soon ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/55">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-secondary-dark shadow-soft">
              <Clock size={16} aria-hidden /> Em breve
            </span>
          </div>
        ) : notOwned ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-transparent to-[rgba(40,28,22,0.45)]">
            <span className="grid h-[60px] w-[60px] place-items-center rounded-full bg-white text-primary-dark shadow-soft">
              <Lock size={28} aria-hidden />
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold leading-none text-primary-dark">
              BLOQUEADO
            </span>
          </div>
        ) : null}
        <div className="absolute left-4 top-4">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide",
              soon ? "bg-soft-green text-secondary-dark" : PRODUCT_STATE_STYLE[productState],
            )}
          >
            {soon ? (
              <>
                <Clock size={12} aria-hidden /> Em breve
              </>
            ) : (
              <>
                <StateIcon state={productState} />
                {badgeLabel}
              </>
            )}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs text-text-secondary">{product.subtitle}</p>
        <p className="text-sm font-medium leading-snug">{product.benefit}</p>
        <p className="mt-1 text-[11px] uppercase tracking-wide text-text-muted">{product.durationLabel}</p>
        {productState === "acquired" ? (
          <div className="mt-auto pt-3">
            <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-secondary-dark py-2 text-xs font-semibold text-white">
              <Check size={12} aria-hidden /> {acquiredCta}
            </span>
          </div>
        ) : soon ? (
          <div className="mt-auto pt-3">
            <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-soft-green py-2 text-xs font-semibold text-secondary-dark">
              <Clock size={12} aria-hidden /> Em breve · em construção
            </span>
          </div>
        ) : (
          <div className="mt-auto pt-3">
            <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-primary py-2 text-xs font-semibold text-primary-foreground">
              <Lock size={12} aria-hidden /> Desbloquear{product.price ? ` · ${product.price}` : ""}
            </span>
          </div>
        )}
      </div>
    </article>
  );

  if (disabled) return <div className="cursor-not-allowed">{Card}</div>;
  if (soon) return <div className="h-full">{Card}</div>;

  // O produto principal abre o dia de hoje (/programa redireciona para /jornada/$dia).
  if (product.category === "core") {
    return (
      <Link
        to="/programa"
        className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
      >
        {Card}
      </Link>
    );
  }

  // Quem já possui um produto extra vai direto para a área do produto; os não adquiridos continuam
  // abrindo a página do produto (/produto/$id).
  if (productState === "acquired") {
    return (
      <Link
        to="/produto/$id/acessar"
        params={{ id: product.id }}
        className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
      >
        {Card}
      </Link>
    );
  }

  return (
    <Link
      to="/produto/$id"
      params={{ id: product.id }}
      className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
    >
      {Card}
    </Link>
  );
}
