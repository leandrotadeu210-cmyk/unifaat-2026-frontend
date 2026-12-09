import { userSearchApi } from "../api/userSearchApi";
import { taskCreateApi } from "../api/taskCreateApi";
import userSearchResultsRender from "../render/userSearchResultsRender";
import tasksListRender from "../render/tasksListRender";
import { apiErrorMessage, showFeedback } from "../utils/feedback";
import type { User, UserSearchFilters } from "../types/api";

/** Campos de texto que o <select> do modal pode escolher. */
type SearchField = "name" | "email" | "job_title" | "city" | "state" | "bio";

const SEARCH_FIELDS: readonly SearchField[] = ["name", "email", "job_title", "city", "state", "bio"];

function isSearchField(value: string): value is SearchField {
  return (SEARCH_FIELDS as readonly string[]).includes(value);
}

/** Mostra uma mensagem simples (aviso ou erro) dentro de um container. */
function showMessage(container: HTMLElement, message: string, className: string): void {
  container.innerHTML = "";

  const paragraph = document.createElement("p");
  paragraph.classList.add(className, "small", "mb-0");
  paragraph.textContent = message;

  container.append(paragraph);
}

/**
 * Registra todos os listeners do modal #assign-task-modal.
 * O HTML do modal está no tasks.html; aqui só cuidamos da interação.
 */
export default function assignTaskModalListeners(currentUserId: number): void {
  const modal = document.querySelector<HTMLElement>("#assign-task-modal");
  const taskNameInput = document.querySelector<HTMLInputElement>("#assign-task-name");
  const searchFieldSelect = document.querySelector<HTMLSelectElement>("#assign-search-field");
  const searchValueInput = document.querySelector<HTMLInputElement>("#assign-search-value");
  const searchBtn = document.querySelector<HTMLButtonElement>("#assign-search-btn");
  const resultsContainer = document.querySelector<HTMLElement>("#assign-search-results");
  const selectedUserDisplay = document.querySelector<HTMLElement>("#assign-selected-user");
  const submitBtn = document.querySelector<HTMLButtonElement>("#assign-task-submit");
  const errorDisplay = document.querySelector<HTMLElement>("#assign-modal-error");
  const dismissBtn = document.querySelector<HTMLButtonElement>("#assign-task-cancel");

  if (
    !modal ||
    !taskNameInput ||
    !searchFieldSelect ||
    !searchValueInput ||
    !searchBtn ||
    !resultsContainer ||
    !selectedUserDisplay ||
    !submitBtn ||
    !errorDisplay
  ) {
    return;
  }

  // Estado local do modal
  let selectedUser: User | null = null;

  // ── Helpers ──────────────────────────────────────────────

  function setError(message: string): void {
    errorDisplay!.textContent = message;
    errorDisplay!.classList.remove("d-none");
  }

  function clearError(): void {
    errorDisplay!.textContent = "";
    errorDisplay!.classList.add("d-none");
  }

  function updateSubmitState(): void {
    const hasName = taskNameInput!.value.trim() !== "";
    submitBtn!.disabled = !hasName || selectedUser === null;
  }

  function showSelectedUser(user: User | null): void {
    selectedUser = user;
    selectedUserDisplay!.textContent = "";
    selectedUserDisplay!.classList.add("d-none");
    updateSubmitState();

    if (!user) return;

    selectedUserDisplay!.textContent = `Atribuir para: ${user.name} (${user.email})`;
    selectedUserDisplay!.classList.remove("d-none");
  }

  function resetModal(): void {
    taskNameInput!.value = "";
    searchValueInput!.value = "";
    searchFieldSelect!.value = "name";
    resultsContainer!.innerHTML = "";
    showSelectedUser(null);
    clearError();
  }

  function closeModal(): void {
    // Fecha pelo próprio data-api do Bootstrap (botão com data-bs-dismiss)
    dismissBtn?.click();
  }

  // ── Busca ─────────────────────────────────────────────────

  async function handleSearch(): Promise<void> {
    const field = searchFieldSelect!.value;
    const value = searchValueInput!.value.trim();

    clearError();

    if (!value) {
      showMessage(resultsContainer!, "Digite algo para buscar.", "text-warning");
      return;
    }

    if (!isSearchField(field)) {
      showMessage(resultsContainer!, "Campo de busca inválido.", "text-danger");
      return;
    }

    const filters: UserSearchFilters = { [field]: value };

    searchBtn!.disabled = true;
    showMessage(resultsContainer!, "Buscando...", "text-muted");

    try {
      const result = await userSearchApi(filters, 1, 10);
      userSearchResultsRender(resultsContainer!, result.data, result.total);
    } catch (error) {
      showMessage(
        resultsContainer!,
        apiErrorMessage(error, "Erro ao buscar usuários. Tente novamente."),
        "text-danger"
      );
    } finally {
      searchBtn!.disabled = false;
    }
  }

  searchBtn.addEventListener("click", () => {
    void handleSearch();
  });

  // Enter no campo de texto também busca
  searchValueInput.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    void handleSearch();
  });

  // Enter no nome da tarefa não deve submeter nada por engano
  taskNameInput.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
  });

  taskNameInput.addEventListener("input", updateSubmitState);

  // ── Escolher usuário (evento disparado pelo render) ───────

  resultsContainer.addEventListener("user:selected", (event: Event) => {
    const user = (event as CustomEvent<User>).detail;

    clearError();
    showSelectedUser(user);
  });

  // ── Criar tarefa ──────────────────────────────────────────

  submitBtn.addEventListener("click", async () => {
    const taskName = taskNameInput.value.trim();
    // Cópia local: o reset do modal zera selectedUser
    const targetUser = selectedUser;

    if (!taskName) {
      setError("Digite o nome da tarefa.");
      return;
    }

    if (!targetUser) {
      setError("Escolha um usuário para atribuir a tarefa.");
      return;
    }

    clearError();
    submitBtn.disabled = true;

    try {
      await taskCreateApi(targetUser.id, { name: taskName });
    } catch (error) {
      setError(apiErrorMessage(error, "Erro ao criar tarefa. Tente novamente."));
      updateSubmitState();
      return;
    }

    closeModal();
    resetModal();
    showFeedback(`Tarefa criada para ${targetUser.name}`);

    // Se atribuída ao próprio usuário logado, recarrega a lista
    if (targetUser.id !== currentUserId) return;

    await tasksListRender(currentUserId);
  });

  // Limpa o modal sempre que ele for fechado (evento do Bootstrap)
  modal.addEventListener("hidden.bs.modal", resetModal);

  // Começa com "Criar tarefa" desabilitado
  updateSubmitState();
}
