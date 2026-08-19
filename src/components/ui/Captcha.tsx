"use client";

import { useEffect, useRef, useState } from "react";
import { loadTurnstileScript } from "@/lib/load-turnstile-script";

type CaptchaProps = {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
  className?: string;
};

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: {
        render: (container: HTMLElement, options: Record<string, unknown>) => string;
        reset?: (widgetId: string) => void;
        getResponse?: (widgetId: string) => string;
      };
      render?: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset?: (widgetId: string) => void;
      getResponse?: (widgetId: string) => string;
    };
  }
}

export default function Captcha({
  onVerify,
  onExpire,
  onError,
  className,
}: CaptchaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6Lds7Y0tAAAAADdymSSaK_x-51s-DW5OR5GDnP1n";

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    setErrorMessage(null);

    const renderWidget = () => {
      const recaptcha = window.grecaptcha?.enterprise || window.grecaptcha;
      if (
        cancelled ||
        widgetIdRef.current ||
        !containerRef.current ||
        !recaptcha?.render
      ) {
        return;
      }

      widgetIdRef.current = recaptcha.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token: string) => onVerify(token),
        "expired-callback": () => {
          widgetIdRef.current = null;
          onExpire?.();
        },
        "error-callback": () => {
          setErrorMessage("No se pudo completar la verificación de Google reCAPTCHA. Intenta de nuevo.");
          onError?.();
        },
        action: "submit",
      });
    };

    const tick = () => {
      if (cancelled) return;
      renderWidget();

      if (!widgetIdRef.current) {
        attempts += 1;
        if (attempts < 20) {
          setTimeout(tick, 250);
        } else {
          setErrorMessage("No se pudo inicializar Google reCAPTCHA. Revisa la clave pública y el dominio en Google.");
          onError?.();
        }
      }
    };

    loadTurnstileScript()
      .then(() => {
        if (!cancelled) tick();
      })
      .catch(() => {
        setErrorMessage("No se pudo cargar el script de Google reCAPTCHA. Revisa la configuración de tu dominio y la clave pública.");
        onError?.();
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current) {
        const recaptcha = window.grecaptcha?.enterprise || window.grecaptcha;
        recaptcha?.reset?.(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [onVerify, onExpire, onError, siteKey]);

  return (
    <div className="space-y-2">
      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
          {errorMessage}
        </div>
      ) : null}
      <div ref={containerRef} className={className} />
    </div>
  );
}
