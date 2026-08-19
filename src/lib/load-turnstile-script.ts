export function loadTurnstileScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();

    const grecaptcha = (window as any).grecaptcha;
    if (grecaptcha?.enterprise || grecaptcha?.render) return resolve();

    const id = "kuche-recaptcha-script";
    if (document.getElementById(id)) return resolve();

    const script = document.createElement("script");
    script.id = id;
    script.src = "https://www.google.com/recaptcha/enterprise.js?render=explicit&hl=es";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("No se pudo cargar el script de Google reCAPTCHA"));
    document.head.appendChild(script);
  });
}
