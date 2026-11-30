export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code: string = "APP_ERROR",
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotImplementedError extends AppError {
  constructor(feature: string) {
    super(501, `${feature} is not implemented yet`, "NOT_IMPLEMENTED");
  }
}
