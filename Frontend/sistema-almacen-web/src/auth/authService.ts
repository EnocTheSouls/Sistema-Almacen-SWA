import { apiClient } from "../api/apiClient";
import type { LoginRequest, LoginResponse } from "../types/auth";

const TOKEN_KEY = "swa_token";

// Envía las credenciales al backend.
export async function iniciarSesion(
  datos: LoginRequest,
): Promise<LoginResponse> {
  const respuesta = await apiClient.post<LoginResponse>(
    "/auth/login",
    datos,
  );

  return respuesta.data;
}

// Guarda el JWT en el navegador.
export function guardarToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

// Recupera el JWT almacenado.
export function obtenerToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

// Elimina la sesión del navegador.
export function cerrarSesion(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// Cierra la sesión también en el servidor (revoca el token) y limpia el navegador.
export async function revocarSesion(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } catch {
    // Si el servidor no responde, se limpia la sesión local de todos modos.
  }

  cerrarSesion();
}

export function estaAutenticado(): boolean {
  const token = obtenerToken();

  if (!token) {
    return false;
  }

  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      cerrarSesion();
      return false;
    }
    const payloadBase64 =
      partes[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const relleno =
      "=".repeat(
        (
          4 -
          (
            payloadBase64.length % 4
          )
        ) % 4
      );

    const payload = JSON.parse(
      window.atob(
        payloadBase64 + relleno
      )
    ) as {
      exp?: number;
    };


    if (!payload.exp) {
      cerrarSesion();
      return false;
    }

    const fechaExpiracion =
      payload.exp * 1000;

    const tokenVigente =
      fechaExpiracion > Date.now();

    if (!tokenVigente) {
      cerrarSesion();
      return false;
    }

    return true;
  } catch (error) {
    console.error(
      "El token guardado no es válido:",
      error
    );

    cerrarSesion();
    return false;
  }
}