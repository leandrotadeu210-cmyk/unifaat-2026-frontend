import tasksListRender, { getCurrentPage } from "../render/tasksListRender";
import { taskUpdateApi } from "../api/taskUpdateApi";
import { apiErrorMessage, showFeedback } from "../utils/feedback";
import type { TaskListItemElement } from "../types/dom";

/**
 * Botão "Editar" (ou duplo-clique no nome): troca o <span> do nome por um
 * <input>. Enter ou "Salvar" grava com PUT /me/tasks/{id}; Esc ou
 * "Cancelar" volta como estava.
 */
export default function taskEditHandler(event: Event): void {
  const target = event.currentTarget as HTMLElement;
  const liElement = target.closest("li") as TaskListItemElement | null;
  if (!liElement) return;

  const nameElement = liElement.querySelector<HTMLSpanElement>(".task-name");
  const editButton = liElement.querySelector<HTMLButtonElement>(".task-edit-btn");
  if (!nameElement || !editButton) return;

  // Já está editando
  if (liElement.querySelector(".task-edit-input")) return;

  const { userId: idUser, taskId } = liElement;
  const originalName = nameElement.innerText;

  const input = document.createElement("input");
  input.type = "text";
  input.value = originalName;
  input.classList.add("form-control", "form-control-sm", "flex-grow-1", "task-edit-input");
  input.setAttribute("aria-label", "Novo nome da tarefa");

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.classList.add("btn", "btn-primary", "btn-sm");
  saveButton.innerText = "Salvar";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.classList.add("btn", "btn-outline-secondary", "btn-sm");
  cancelButton.innerText = "Cancelar";

  function cancel(): void {
    input.replaceWith(nameElement!);
    saveButton.remove();
    cancelButton.replaceWith(editButton!);
  }

  async function save(): Promise<void> {
    const newName = input.value.trim();

    if (!newName) {
      showFeedback("O nome da tarefa não pode ficar vazio.", "danger");
      input.focus();
      return;
    }

    if (newName === originalName) {
      cancel();
      return;
    }

    saveButton.disabled = true;

    try {
      await taskUpdateApi(taskId, { name: newName });
    } catch (error) {
      saveButton.disabled = false;
      showFeedback(apiErrorMessage(error, "Erro ao alterar a tarefa."), "danger");
      return;
    }

    showFeedback("Tarefa alterada.");
    await tasksListRender(idUser, getCurrentPage());
  }

  input.addEventListener("keydown", (keyEvent: KeyboardEvent) => {
    if (keyEvent.key === "Escape") {
      cancel();
      return;
    }

    if (keyEvent.key !== "Enter") return;

    keyEvent.preventDefault();
    void save();
  });

  saveButton.addEventListener("click", () => {
    void save();
  });
  cancelButton.addEventListener("click", cancel);

  nameElement.replaceWith(input);
  editButton.replaceWith(saveButton, cancelButton);

  input.focus();
  input.select();
}
