// On a 401: refresh the session once (shared by all failing requests) and resend.
// Returns { value } when the request was resent, otherwise null.
export function createSessionRetry({ getToken, refresh, send, endSession }) {
  let refreshing = null;
  return async (config) => {
    const url = config?.url || "";
    if (["/auth/login", "/auth/refresh", "/auth/forgot-password", "/auth/reset-password"].some((p) => url.includes(p))) {
      return null;
    }
    if (config.retried || !getToken()) {
      endSession();
      return null;
    }
    const sent = config.headers?.Authorization;
    // Another tab may already have stored a newer token.
    if (sent === `Bearer ${getToken()}`) {
      refreshing = refreshing || Promise.resolve().then(refresh).finally(() => { refreshing = null; });
      try {
        await refreshing;
      } catch {
        if (sent === `Bearer ${getToken()}`) {
          endSession();
          return null;
        }
      }
    }
    return { value: await send({ ...config, retried: true }) };
  };
}
