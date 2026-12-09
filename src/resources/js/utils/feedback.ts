import axios from "axios";

type FeedbackType = "success" | "danger";

let hideTimer: number | undefined;

/**
 * Mostra uma mensagem para o usuário no alerta #tasks-feedback
 * (fica fora do #tasks-container, que é redesenhado a cada render).
 */
export function showFeedback(message: string, type: FeedbackType = "success"): void {
  const element = document.querySelector<HTMLElement>("#tasks-feedback");
  if (!element) return;

  element.classList.remove("d-none", "alert-success", "alert-danger");
  element.classList.add(`alert-${type}`);
  element.textContent = message;

  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => element.classList.add("d-none"), 4000);
}

/** Extrai a mensagem de erro do backend ({ error: "..." }) ou usa a padrão. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<{ error?: string }>(error)) return fallback;

  return error.response?.data?.error ?? fallback;
}
