export class AppError extends Error {
  public status: number;
  public message: string;
  public toast: boolean;
  public data: unknown;

  constructor(status: number, message: string, data?: unknown, toast = true) {
    super(message);
    this.data = data;
    this.status = status || 400;
    this.message = message;
    this.toast = toast;
  }
}
