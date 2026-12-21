import { AppError } from "./AppError";

interface ErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const { message = "", code, status } = (error ?? {}) as ErrorLike;

  // network errors
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return new AppError(navigator.onLine ? "server" : "network", {
      original: error,
    });
  }

  if (message.includes("OUT_OF_STOCK")) {
    return new AppError("validation", {
      messageKey: "errors.outOfStock",
      code: "OUT_OF_STOCK",
      original: error,
    });
  }
  // rate limit errors
  if (message.includes("RATE_LIMITED")) {
    return new AppError("validation", {
      messageKey: "errors.tooManyOrders",
      code: "RATE_LIMITED",
      original: error,
    });
  }

  if (message.includes("PRICE_CHANGED")) {
    return new AppError("validation", {
      messageKey: "errors.priceChanged",
      code: "PRICE_CHANGED",
      original: error,
    });
  }
  if (code === "invalid_credentials") {
    return new AppError("unauthorized", {
      messageKey: "errors.invalidCredentials",
      code,
      original: error,
    });
  }
  
  if (message.includes("INVALID_CODE")) {
    return new AppError("validation", {
      messageKey: "errors.discountInvalid",
      code: "INVALID_CODE",
      original: error,
    });
  }
  if (message.includes("CODE_EXHAUSTED")) {
    return new AppError("validation", {
      messageKey: "errors.discountExhausted",
      code: "CODE_EXHAUSTED",
      original: error,
    });
  }
  if (message.includes("CODE_STEP_TAKEN")) {
    return new AppError("validation", {
      messageKey: "errors.codeStepTaken",
      code: "CODE_STEP_TAKEN",
      original: error,
    });
  }
  if (message.includes("CODE_STEPS_IN_USE")) {
    return new AppError("validation", {
      messageKey: "errors.codeStepsInUse",
      code: "CODE_STEPS_IN_USE",
      original: error,
    });
  }
  if (message.includes("CODE_HAS_ORDERS")) {
    return new AppError("validation", {
      messageKey: "errors.codeHasOrders",
      code: "CODE_HAS_ORDERS",
      original: error,
    });
  }
  switch (code) {
    case "PGRST116": // no rows found for select
      return new AppError("notFound", { code, original: error });
    case "42501": // RLS
      return new AppError("forbidden", { code, original: error });
    case "23505": // unique
      return new AppError("conflict", { code, original: error });
    case "23502": // not null
    case "23503": // foreign key
    case "23514": // check
    case "22P02": // invalid text representation
    case "P0001": // raise exception
      return new AppError("validation", { code, original: error });
    case "PGRST301": // invalid JWT
      return new AppError("unauthorized", { code, original: error });
    case "P0002": // NOT_FOUND
      return new AppError("notFound", { code, original: error });
  }

  if (status === 401)
    return new AppError("unauthorized", { code, original: error });
  if (status === 403)
    return new AppError("forbidden", { code, original: error });
  if (status === 404)
    return new AppError("notFound", { code, original: error });
  if (status && status >= 500)
    return new AppError("server", { code, original: error });

  return new AppError("unknown", { code, original: error });
}
