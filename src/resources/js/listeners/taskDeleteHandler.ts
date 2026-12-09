import tasksListRender, { getCurrentPage } from "../render/tasksListRender";
import { taskDeleteApi } from "../api/taskDeleteApi";
import { apiErrorMessage, showFeedback } from "../utils/feedback";
import type { TaskListItemElement } from "../types/dom";

export default async function taskDeleteHandler(event: Event): Promise<void> {
  const button = event.currentTarget as HTMLButtonElement;
  const liElement = button.closest("li") as TaskListItemElement | null;
  if (!liElement) return;

  const { userId: idUser, taskId } = liElement;

  button.disabled = true;

  try {
    await taskDeleteApi(taskId);
  } catch (error) {
    button.disabled = false;
    showFeedback(apiErrorMessage(error, "Erro ao excluir a tarefa."), "danger");
    return;
  }

  showFeedback("Tarefa excluída.");
  await tasksListRender(idUser, getCurrentPage());
}
