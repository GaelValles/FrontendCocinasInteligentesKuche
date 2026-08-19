import { loadTurnstileScript } from "./load-turnstile-script";

const widgetIdsByContainer = new Map<string, string>();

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

/**
 * Renderizar widget de Google reCAPTCHA
 * @param containerId - ID del elemento div donde renderizar el widget
 */
export const renderTurnstile = async (containerId: string): Promise<void> => {
  try {
    await loadTurnstileScript();

    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`Contenedor con ID ${containerId} no encontrado`);
      return;
    }

    const recaptcha = window.grecaptcha?.enterprise || window.grecaptcha;
    if (!recaptcha?.render) {
      console.error("Google reCAPTCHA no está cargado");
      return;
    }

    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6Lds7Y0tAAAAADdymSSaK_x-51s-DW5OR5GDnP1n";
    const widgetId = recaptcha.render(container, {
      sitekey: siteKey,
      callback: () => {},
      "expired-callback": () => {},
      "error-callback": () => {},
      action: "submit",
    });

    widgetIdsByContainer.set(containerId, widgetId);
  } catch (error) {
    console.error("Error renderizando Google reCAPTCHA:", error);
  }
};

/**
 * Obtener token de Google reCAPTCHA
 * @param containerId - ID del elemento donde está el widget
 * @returns Token de reCAPTCHA
 */
export const obtenerTokenTurnstile = (containerId: string): string => {
  try {
    const widgetId = widgetIdsByContainer.get(containerId);
    if (!widgetId) {
      return "";
    }

    const recaptcha = window.grecaptcha?.enterprise || window.grecaptcha;
    return recaptcha?.getResponse?.(widgetId) || "";
  } catch (error) {
    console.error("Error obteniendo token de Google reCAPTCHA:", error);
    return "";
  }
};

/**
 * Resetear widget de Google reCAPTCHA
 * @param containerId - ID del elemento donde está el widget
 */
export const resetTurnstile = (containerId: string): void => {
  try {
    const widgetId = widgetIdsByContainer.get(containerId);
    if (!widgetId) {
      return;
    }

    const recaptcha = window.grecaptcha?.enterprise || window.grecaptcha;
    recaptcha?.reset?.(widgetId);
    widgetIdsByContainer.delete(containerId);
  } catch (error) {
    console.error("Error reseteando Google reCAPTCHA:", error);
  }
};

/**
 * Verificar si Google reCAPTCHA está disponible
 */
export const isTurnstileAvailable = (): boolean => {
  return typeof window !== "undefined" && !!((window as any).grecaptcha?.enterprise || (window as any).grecaptcha?.render);
};

