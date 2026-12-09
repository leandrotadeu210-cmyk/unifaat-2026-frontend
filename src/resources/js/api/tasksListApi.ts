import clientApi from "./_clientApi";
import type { PaginatedResponse, PaginationParams, Task } from "../types/api";

/** GET /me/tasks?page=&limit=: lista paginada das tarefas do usuário logado. */
export async function tasksListApi(
  { page = 1, limit = 10 }: PaginationParams = {}
): Promise<PaginatedResponse<Task>> {
  const { data } = await clientApi.get<PaginatedResponse<Task>>("/me/tasks", {
    params: { page, limit },
  });

  return data;
}
