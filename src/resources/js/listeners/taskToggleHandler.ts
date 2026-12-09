import tasksListRender, { getCurrentPage } from "../render/tasksListRender";
import { taskUpdateApi } from "../api/taskUpdateApi";
import { apiErrorMessage, showFeedback } from "../utils/feedback";
import type { TaskListItemElement } from "../types/dom";

export default async function taskToggleHandler(event: Event): Promise<void> {
  const checkbox = event.currentTarget as HTMLInputElement;
  const liElement = checkbox.closest("li") as TaskListItemElement | null;
  if (!liElement) return;

  const { userId: idUser, taskId } = liElement;
  const isDone = checkbox.checked;

  try {
    await taskUpdateApi(taskId, { is_done: isDone });
  } catch (error) {
    checkbox.checked = !isDone;
    showFeedback(apiErrorMessage(error, "Erro ao atualizar a tarefa."), "danger");
    return;
  }

  await tasksListRender(idUser, getCurrentPage());
}
