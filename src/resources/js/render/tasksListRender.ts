import taskRender from "./taskRender";
import { tasksListApi } from "../api/tasksListApi";
import { showFeedback } from "../utils/feedback";
import type { PaginatedResponse, Task } from "../types/api";

const PAGE_LIMIT = 5;

// Página mostrada agora: excluir/editar/concluir recarregam a mesma página
let currentPage = 1;

export function getCurrentPage(): number {
  return currentPage;
}

function paginationRender(idUser: number, page: number, limit: number, total: number): HTMLElement {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Paginação das tarefas");
  nav.classList.add("d-flex", "justify-content-between", "align-items-center", "mt-3", "gap-2");

  const previousBtn = document.createElement("button");
  previousBtn.type = "button";
  previousBtn.id = "tasks-prev-page";
  previousBtn.classList.add("btn", "btn-outline-primary", "btn-sm");
  previousBtn.textContent = "Anterior";
  previousBtn.disabled = page <= 1;
  previousBtn.addEventListener("click", () => {
    void tasksListRender(idUser, page - 1);
  });

  const info = document.createElement("span");
  info.classList.add("small", "text-muted");
  info.textContent = `Página ${page} de ${totalPages} · ${total} tarefa${total === 1 ? "" : "s"}`;

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.id = "tasks-next-page";
  nextBtn.classList.add("btn", "btn-outline-primary", "btn-sm");
  nextBtn.textContent = "Próxima";
  nextBtn.disabled = page >= totalPages;
  nextBtn.addEventListener("click", () => {
    void tasksListRender(idUser, page + 1);
  });

  nav.append(previousBtn, info, nextBtn);

  return nav;
}

export default async function tasksListRender(idUser: number, page = currentPage): Promise<void> {
  const container = document.querySelector("#tasks-container");

  if (!container) return;

  const safePage = Math.max(1, page);

  let listApi: PaginatedResponse<Task>;
  try {
    listApi = await tasksListApi({ page: safePage, limit: PAGE_LIMIT });
  } catch (error) {
    console.error(error);
    showFeedback("Erro ao carregar as tarefas. Tente novamente.", "danger");
    return;
  }

  // Ex.: excluiu a última tarefa da última página → volta uma página
  if (listApi.data.length === 0 && safePage > 1) {
    await tasksListRender(idUser, safePage - 1);
    return;
  }

  currentPage = safePage;
  container.innerHTML = "";

  const ulElement = document.createElement("ul");
  ulElement.id = "tasks-list";
  ulElement.classList.add("list-group");

  container.append(ulElement);

  if (listApi.data.length === 0) {
    const emptyElement = document.createElement("li");
    emptyElement.classList.add("list-group-item", "text-center", "text-muted");
    emptyElement.innerText = "Nenhuma tarefa encontrada. Crie uma nova!";
    ulElement.append(emptyElement);
    return;
  }

  listApi.data.forEach((task) => {
    const liElement = taskRender(task, idUser);
    ulElement.append(liElement);
  });

  container.append(paginationRender(idUser, listApi.page, listApi.limit, listApi.total));
}
