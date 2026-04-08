import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const appOrigin = apiBaseUrl.replace(/\/api\/?$/, "");

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
  },
});

export async function ensureCsrfCookie() {
  return axios.get(`${appOrigin}/sanctum/csrf-cookie`, {
    withCredentials: true,
  });
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config;

    if (status !== 419 || !originalRequest || originalRequest._csrfRetried) {
      return Promise.reject(error);
    }

    originalRequest._csrfRetried = true;
    await ensureCsrfCookie();

    return api(originalRequest);
  }
);

export function getErrorMessage(error, fallback = "Something went wrong.") {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    fallback
  );
}
