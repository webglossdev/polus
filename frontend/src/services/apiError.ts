/** Erro HTTP do backend ou do resolvedor local; permite distinguir perfis inexistentes (404). */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
