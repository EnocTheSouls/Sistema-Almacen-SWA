import axios from "axios";

const TOKEN_KEY = "swa_token";

// Origen de la API.
// - Vacio: ruta relativa (produccion, nginx resuelve /api y /hubs).
// - VITE_API_URL: URL absoluta para escenarios especiales.
// En desarrollo Vite reenvia /api y /hubs al backend (ver vite.config.ts).
export const apiBaseUrl =
  import.meta.env.VITE_API_URL ||
  "";

// Cliente general para endpoints /api.
// El timeout es alto porque la importacion MRP/PICS puede tardar varios minutos.
export const apiClient =
  axios.create({
    baseURL:
      `${apiBaseUrl}/api`,
    timeout: 600000,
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

export { TOKEN_KEY };