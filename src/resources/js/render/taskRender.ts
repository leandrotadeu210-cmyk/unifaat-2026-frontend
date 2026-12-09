import type { Task } from "../types/api";
import type { TaskListItemElement } from "../types/dom";
import taskToggleHandler from "../listeners/taskToggleHandler";
import taskDeleteHandler from "../listeners/taskDeleteHandler";
import taskEditHandler from "../listeners/taskEditHandler";

export default function taskRender(task: Task, idUser: number): TaskListItemElement {
  const liElement = document.createElement("li") as TaskListItemElement;
  liElement.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center", "gap-2");
  liElement.taskId = task.id;
  liElement.userId = idUser;

  const checkboxElement = document.createElement("input");
  checkboxElement.type = "checkbox";
  checkboxElement.classList.add("form-check-input", "mt-0", "flex-shrink-0");
  checkboxElement.checked = task.is_done;
  checkboxElement.setAttribute("aria-label", "Marcar como concluída");
  checkboxElement.addEventListener("change", taskToggleHandler);

  const nameElement = document.createElement("span");
  nameElement.classList.add("task-name", "flex-grow-1");
  nameElement.innerText = task.name;
  nameElement.title = "Clique duas vezes para editar";
  nameElement.addEventListener("dblclick", taskEditHandler);

  if (task.is_done) {
    nameElement.classList.add("text-decoration-line-through", "text-muted");
  }

  const buttonEditElement = document.createElement("button");
  buttonEditElement.type = "button";
  buttonEditElement.classList.add("btn", "btn-outline-secondary", "btn-sm", "task-edit-btn");
  buttonEditElement.innerText = "Editar";
  buttonEditElement.addEventListener("click", taskEditHandler);

  const buttonDeleteElement = document.createElement("button");
  buttonDeleteElement.type = "button";
  buttonDeleteElement.classList.add("btn", "btn-danger", "btn-sm");
  buttonDeleteElement.innerText = "Excluir";
  buttonDeleteElement.addEventListener("click", taskDeleteHandler);

  liElement.append(checkboxElement, nameElement, buttonEditElement, buttonDeleteElement);

  return liElement;
}
