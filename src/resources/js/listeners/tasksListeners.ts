import tasksListRender from "../render/tasksListRender";
import { taskCreateApi } from "../api/taskCreateApi";
import { clearUserId } from "../utils/getUserIdFromAuth";
import { apiErrorMessage, showFeedback } from "../utils/feedback";

export default async function tasksListeners(idUser: number): Promise<void> {
  const addTaskBtn = document.querySelector<HTMLButtonElement>("#add-task-btn");
  const taskInput = document.querySelector<HTMLInputElement>("#task-input");
  const logoutBtn = document.querySelector<HTMLButtonElement>("#logout-btn");

  async function createTask(): Promise<void> {
    const taskName = taskInput?.value.trim() ?? "";

    if (!taskName) {
      showFeedback("Digite uma tarefa!", "danger");
      return;
    }

    try {
      await taskCreateApi(idUser, { name: taskName });
    } catch (error) {
      showFeedback(apiErrorMessage(error, "Erro ao criar tarefa."), "danger");
      return;
    }

    if (taskInput) taskInput.value = "";
    showFeedback("Tarefa criada.");
    await tasksListRender(idUser);
  }

  addTaskBtn?.addEventListener("click", () => {
    void createTask();
  });

  taskInput?.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    void createTask();
  });

  logoutBtn?.addEventListener("click", () => {
    clearUserId();
    // O cookie é deletado automaticamente na próxima validação
    window.location.href = "/login";
  });
}
