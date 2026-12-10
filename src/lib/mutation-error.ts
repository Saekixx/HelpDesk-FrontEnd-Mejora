// Extrae el mensaje de error de una mutación (axios/NestJS) con un fallback
// en español. Se centraliza para que todos los hooks de mutación reporten
// errores de la misma forma.
interface ApiErrorLike {
  response?: { data?: { message?: string } };
  message?: string;
}

export const getMutationErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  const apiError = error as ApiErrorLike | undefined;
  return apiError?.response?.data?.message || apiError?.message || fallback;
};

// Crea un Error normalizado conservando el error original como `cause` para
// no perder el contexto técnico (stack, respuesta HTTP, etc.).
export const createMutationError = (
  message: string,
  cause: unknown,
): Error => {
  const normalized = new Error(message);
  (normalized as Error & { cause?: unknown }).cause = cause;

  // Algunas páginas de administración leen `error.response.data.message`
  // directamente; conservamos esa propiedad para no romper su feedback.
  const apiError = cause as ApiErrorLike | undefined;
  if (apiError?.response) {
    (normalized as Error & { response?: unknown }).response = apiError.response;
  }

  return normalized;
};
