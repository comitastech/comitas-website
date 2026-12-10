interface Turnstile {
  render: (
    element: HTMLElement,
    options: { sitekey: string; size: "compact" | "normal"; language: string },
  ) => string;
  reset: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const form = document.querySelector<HTMLFormElement>("#contact-form");
if (form) {
  const submit = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  )!;
  const status = document.querySelector<HTMLElement>("#contact-status")!;
  const challengeError =
    document.querySelector<HTMLElement>("#challenge-error")!;
  const widget = document.querySelector<HTMLElement>("#turnstile-widget")!;
  let widgetId = "";
  let fallbackEmail = "";
  fetch("/api/contact-config")
    .then((response) => response.json())
    .then((config: { siteKey: string; fallbackEmail: string }) => {
      fallbackEmail = config.fallbackEmail;
      if (!config.siteKey) throw new Error("Missing site key");
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        if (window.turnstile)
          widgetId = window.turnstile.render(widget, {
            sitekey: config.siteKey,
            size: widget.clientWidth < 300 ? "compact" : "normal",
            language: "pt-br",
          });
      };
      script.onerror = () => {
        challengeError.textContent =
          "Não foi possível carregar a verificação. Tente de novo.";
      };
      document.head.append(script);
    })
    .catch(() => {
      challengeError.textContent =
        "Não foi possível carregar a verificação. Tente de novo.";
    });

  const fields = ["name", "email", "idea"] as const;
  const validate = (field: (typeof fields)[number]) => {
    const input = form.elements.namedItem(field) as
      HTMLInputElement | HTMLTextAreaElement;
    const error = document.querySelector<HTMLElement>(`#error-${field}`)!;
    const value = input.value.trim();
    let message = "";
    if (!value)
      message =
        field === "idea"
          ? "Conte um pouco da sua ideia."
          : "Preencha este campo.";
    else if (field === "email" && !input.validity.valid)
      message = "Informe um e-mail válido.";
    else if (field === "idea" && value.length < 20)
      message = "Escreva pelo menos 20 caracteres.";
    input.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    return !message;
  };
  fields.forEach((field) => {
    const input = form.elements.namedItem(field) as HTMLInputElement;
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validate(field);
    });
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    challengeError.textContent = "";
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const data = new FormData(form);
    const token = String(data.get("cf-turnstile-response") || "");
    if (!token) {
      challengeError.textContent = "Conclua a verificação para enviar.";
      return;
    }
    submit.disabled = true;
    submit.querySelector(".btn__label")!.textContent = "Enviando…";
    status.textContent = "Enviando sua ideia…";
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          idea: data.get("idea"),
          website: data.get("website"),
          token,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      form.reset();
      status.textContent =
        result.confirmationSent === false
          ? "Recebemos sua ideia, mas não conseguimos enviar a confirmação por e-mail."
          : "Recebemos sua ideia. Obrigado por compartilhar com a gente.";
    } catch {
      status.textContent = "Não foi possível enviar. Tente de novo";
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fallbackEmail)) {
        status.append(" ou escreva para ");
        const link = document.createElement("a");
        link.href = `mailto:${fallbackEmail}`;
        link.textContent = fallbackEmail;
        status.append(link);
      }
      status.append(".");
    } finally {
      submit.disabled = false;
      submit.querySelector(".btn__label")!.textContent = "Enviar ideia";
      if (widgetId) window.turnstile?.reset(widgetId);
    }
  });
}

export {};
