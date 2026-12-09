import clientApi from "./_clientApi";

/** DELETE /me/tasks/{id}: o idUser vem do JWT (rota contextual). */
export async function taskDeleteApi(taskId: number): Promise<void> {
  await clientApi.delete(`/me/tasks/${taskId}`);
}
