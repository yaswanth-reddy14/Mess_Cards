import axios from "axios";
import { toast } from "react-toastify";

const apiURL = import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000/api/" : "");
export const apiConfigured = Boolean(apiURL);
const baseURL = apiURL ? `${apiURL.replace(/\/+$/, "")}/` : undefined;
const api = axios.create({ baseURL, timeout: 45000 });
const auth = axios.create({ baseURL, timeout: 15000 });
const publicPaths = new Set(["auth/login/", "auth/register/", "auth/refresh/"]);
let refreshRequest;

export function resolveMediaURL(image) {
  if (typeof image !== "string") return null;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/media/") && apiURL) {
    return new URL(image, new URL(apiURL, window.location.origin)).href;
  }
  return null;
}

async function refreshAccess(refreshToken) {
  if (!refreshToken) return null;
  if (refreshRequest?.token !== refreshToken) {
    const pending = auth.post("auth/refresh/", { refresh: refreshToken });
    refreshRequest = { token: refreshToken, pending };
    void pending.finally(() => {
      if (refreshRequest?.pending === pending) refreshRequest = undefined;
    }).catch(() => {});
  }
  const { data } = await refreshRequest.pending;
  if (localStorage.getItem("refresh") !== refreshToken || !data.access) return null;
  localStorage.setItem("access", data.access);
  return data.access;
}

// REQUEST INTERCEPTOR

api.interceptors.request.use(
  (config) => {
    if (!apiConfigured) {
      return Promise.reject(new Error("The service API address is missing."));
    }
    if (!publicPaths.has(config.url)) {
      const token = localStorage.getItem("access");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config._refreshToken = localStorage.getItem("refresh");
      }
    }

    // OTP temporarily disabled
    // const skipToast =
    //   config.url?.includes("send-otp") ||
    //   config.url?.includes("verify-otp");

    // if (!skipToast) {
    //   config._toastTimer = setTimeout(() => {
    //     config._loadingToast = toast.loading("Loading...");
    //   }, 400);
    // }

    // Always show loading toast now
    config._toastTimer = setTimeout(() => {
      config._loadingToast = toast.loading("Loading...");
    }, 400);

    return config;
  },
  (error) => Promise.reject(error)
);


// RESPONSE INTERCEPTOR

api.interceptors.response.use(
  (response) => {
    clearTimeout(response.config._toastTimer);
    if (response.config._loadingToast) {
      toast.dismiss(response.config._loadingToast);
    }
    return response;
  },
  async (error) => {
    const config = error.config || {};

    clearTimeout(config._toastTimer);
    if (config._loadingToast) {
      toast.dismiss(config._loadingToast);
    }

    // Auth expired
    if (error.response?.status === 401 && config.headers?.Authorization) {
      const refreshToken = config._refreshToken;
      if (localStorage.getItem("refresh") === refreshToken) {
        if (!config._retried) {
          config._retried = true;
          try {
            const access = await refreshAccess(refreshToken);
            if (access) return api(config);
          } catch (refreshError) {
            if (![400, 401, 403].includes(refreshError.response?.status)) {
              toast.error("The service is unavailable. Please try again.");
              return Promise.reject(refreshError);
            }
          }
        }
        if (localStorage.getItem("refresh") === refreshToken) {
          for (const key of ["access", "refresh", "role"]) localStorage.removeItem(key);
          toast.error("Session expired. Please log in again.");
          if (window.location.pathname !== "/login") window.location.replace("/login");
        }
      }
    } else {
      // SHOW REAL BACKEND MESSAGE
      toast.error(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        error.message ||
        "Something went wrong"
      );
    }

    return Promise.reject(error);
  }
);

export default api;
