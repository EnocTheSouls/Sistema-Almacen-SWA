import axios from "axios";

const TOKEN_KEY = "swa_token";

// Obtiene automáticamente la IP o nombre
// desde donde se abrió el frontend.
const hostServidor =
  window.location.hostname;

const puertoApi =
  import.meta.env.VITE_API_PORT ||
  "5042";

// URL general del backend, sin /api.
export const apiBaseUrl =
  `http://${hostServidor}:${puertoApi}`;

// Cliente general para endpoints /api.
export const apiClient =
  axios.create({
    baseURL:
      `${apiBaseUrl}/api`,
  });
// Agrega automáticamente el JWT.
apiClient.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(
        TOKEN_KEY
      );

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  }
);

// Detecta una sesión rechazada por el backend.
apiClient.interceptors.response.use(
  (response) => response,

  (error) => {
    const status =
      error.response?.status;

    const urlPeticion =
      String(
        error.config?.url ?? ""
      );

    const esPeticionLogin =
      urlPeticion.includes(
        "/auth/login"
      );

    const habiaToken =
      localStorage.getItem(
        TOKEN_KEY
      ) !== null;

    if (
      status === 401 &&
      habiaToken &&
      !esPeticionLogin
    ) {
      localStorage.removeItem(
        TOKEN_KEY
      );

      if (
        window.location.pathname !==
        "/sesion-expirada"
      ) {
        window.location.replace(
          "/sesion-expirada"
        );
      }
    }

    return Promise.reject(error);
  }
);