"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Lang } from "@/lib/types";

const LAURA_IMAGE_URL =
  "https://res.cloudinary.com/dmmxuoa3p/image/upload/v1783363734/laura_site_jemhhz.png";

function googleReviewHref(token: string | null, pagePath: string, pageLabel: string) {
  const params = new URLSearchParams({ path: pagePath, label: pageLabel });
  if (token) params.set("token", token);
  return `/api/google-review?${params.toString()}`;
}

const labels = {
  en: ["1 star", "2 stars", "3 stars", "4 stars", "5 stars"],
  es: ["1 estrella", "2 estrellas", "3 estrellas", "4 estrellas", "5 estrellas"],
};

function thanksFor(stars: number, es: boolean) {
  if (es) {
    if (stars <= 1) return "Lamentamos su experiencia. Nuestro equipo se comunicará para corregirlo.";
    if (stars === 2) return "Gracias por hacérnoslo saber. Nuestro equipo dará seguimiento.";
    if (stars === 3) return "Gracias. Valoramos su opinión.";
    if (stars === 4) return "Gracias. Nos alegra poder ayudarle.";
    return "Gracias. Agradecemos su confianza.";
  }
  if (stars <= 1) return "We're sorry. Our team will reach out to make this right.";
  if (stars === 2) return "Thank you for telling us. Our team will follow up.";
  if (stars === 3) return "Thank you. We appreciate your feedback.";
  if (stars === 4) return "Thank you — we're glad we could help.";
  return "Thank you. We're grateful for your trust.";
}

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function ExperienceRating({
  lang,
  token,
  pagePath,
  pageLabel,
  initialStars,
  previewGoogleAsk = false,
}: {
  lang: Lang;
  token: string | null;
  pagePath: string;
  pageLabel: string;
  initialStars: number | null;
  previewGoogleAsk?: boolean;
}) {
  const es = lang === "es";
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [stars, setStars] = useState(initialStars);
  const [hover, setHover] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [googleOpen, setGoogleOpen] = useState(previewGoogleAsk);
  const busy = useRef(false);
  const locked = stars != null || pending != null;
  const prompt = es ? "¿Cómo ha sido su experiencia con nosotros?" : "How has your experience with us been?";
  const hint = es ? "Toque de 1 a 5 estrellas." : "Tap 1 to 5 stars.";
  const lauraQuote = es
    ? "Si hemos tenido un impacto positivo, le agradeceríamos mucho que compartiera su experiencia. Su reseña ayuda a que otras personas encuentren la ayuda que necesitan."
    : "If we've made a positive impact, we'd truly appreciate you sharing your experience. Your review helps others find the help they need.";
  const reviewCta = es ? "Deje una reseña en Google" : "Leave a Google Review";
  const reviewHelper = es ? "Toma unos 60 segundos" : "Takes about 60 seconds";
  const dismissLabel = es ? "Cerrar" : "Close";

  useEffect(() => {
    if (!googleOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setGoogleOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [googleOpen]);

  async function choose(value: number) {
    if (busy.current || stars != null) return;
    busy.current = true;
    setPending(value);
    setError("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars: value, path: pagePath, label: pageLabel, lang, token }),
      });
      if (!response.ok) throw new Error("save failed");
      setStars(value);
      if (value === 5) setGoogleOpen(true);
    } catch {
      busy.current = false;
      setError(es ? "No se pudo guardar. Inténtelo de nuevo." : "That did not save. Please try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="experience" aria-labelledby="experience-prompt">
      <h2 id="experience-prompt">{prompt}</h2>
      <p>{stars ? thanksFor(stars, es) : hint}</p>
      <div
        className="stars"
        role="radiogroup"
        aria-label={prompt}
        onMouseLeave={() => setHover(null)}
      >
        {labels[lang].map((name, index) => {
          const value = index + 1;
          const shown = hover ?? pending ?? stars;
          const on = shown != null && value <= shown;
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={stars === value}
              aria-label={name}
              className={on ? "star on" : "star"}
              disabled={locked}
              onMouseEnter={() => {
                if (!locked) setHover(value);
              }}
              onFocus={() => {
                if (!locked) setHover(value);
              }}
              onBlur={() => setHover(null)}
              onClick={() => choose(value)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3.2 14.7 9l6.3.6-4.8 4.1 1.5 6.1L12 16.8 6.3 19.8 7.8 13.7 3 9.6 9.3 9 12 3.2Z" />
              </svg>
            </button>
          );
        })}
      </div>
      {error ? <p className="experience-error">{error}</p> : null}

      {googleOpen ? (
        <div
          className="google-ask-backdrop"
          role="presentation"
          onClick={() => setGoogleOpen(false)}
        >
          <div
            className="google-ask-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              className="google-ask-close"
              aria-label={dismissLabel}
              onClick={() => setGoogleOpen(false)}
            >
              ×
            </button>
            <img className="google-ask-avatar" src={LAURA_IMAGE_URL} alt="" width={96} height={96} />
            <p id={titleId} className="google-ask-quote">
              {lauraQuote}
            </p>
            <p className="google-ask-attr">Laura Ramos James</p>
            <a
              className="google-ask-btn"
              href={googleReviewHref(token, pagePath, pageLabel)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="google-ask-btn-main">
                <GoogleMark />
                {reviewCta}
              </span>
              <span className="google-ask-btn-sub">{reviewHelper}</span>
            </a>
            <button type="button" className="google-ask-dismiss" onClick={() => setGoogleOpen(false)}>
              {dismissLabel}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
