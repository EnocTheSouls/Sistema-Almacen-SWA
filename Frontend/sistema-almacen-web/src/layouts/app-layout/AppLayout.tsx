import {
  useEffect,
  useState,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  Sidebar,
} from "./components/Sidebar";

import {
  ProfileModal,
} from "./components/ProfileModal";

import {
  AppHeader,
} from "./components/AppHeader";


import {
  obtenerUsuarioActual,
} from "../../auth/userSession";

import {
  contentContainerStyle,
  layoutStyle,
  mainStyle,
  mobileOverlayStyle,
} from "./styles/appLayout.styles";

interface LayoutProps {
  children: ReactNode;
}



export function Layout({
  children,
}: LayoutProps) {
  // Lee el usuario real desde el token JWT.
  const currentUser =
    obtenerUsuarioActual();

  // Controla la ventana de perfil.
  const [
    mostrarPerfil,
    setMostrarPerfil,
  ] = useState(false);

  // Detecta si la aplicación se muestra en celular.
  const [
    modoMovil,
    setModoMovil,
  ] = useState(
    () =>
      window.matchMedia(
        "(max-width: 768px)"
      ).matches
  );

  // Controla el menú lateral en celular.
  const [
    menuMovilAbierto,
    setMenuMovilAbierto,
  ] = useState(false);

  // Preferencia de menú fijado (vive aquí porque el
  // ancho del sidebar desplaza el contenido en PC).
  const [
    sidebarFijado,
    setSidebarFijado,
  ] = useState(
    () =>
      localStorage.getItem(
        "sidebar_fijado"
      ) === "true"
  );

  const [
    sidebarPunteroDentro,
    setSidebarPunteroDentro,
  ] = useState(false);

  const sidebarColapsado =
    !sidebarFijado &&
    !sidebarPunteroDentro;

  const anchoSidebar =
    sidebarColapsado
      ? 42
      : 260;

  const cambiarSidebarFijado = (
    nuevoEstado: boolean
  ) => {
    setSidebarFijado(
      nuevoEstado
    );

    localStorage.setItem(
      "sidebar_fijado",
      String(nuevoEstado)
    );
  };

  useEffect(() => {
    const mediaQuery =
      window.matchMedia(
        "(max-width: 768px)"
      );

    const actualizarModoMovil = (
      event: MediaQueryListEvent
    ) => {
      setModoMovil(
        event.matches
      );

      if (!event.matches) {
        setMenuMovilAbierto(false);
      }
    };

    setModoMovil(
      mediaQuery.matches
    );

    mediaQuery.addEventListener(
      "change",
      actualizarModoMovil
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        actualizarModoMovil
      );
    };
  }, []);

  const abrirPerfil = () => {
    setMostrarPerfil(true);
  };

  const cerrarPerfil = () => {
    setMostrarPerfil(false);
  };

  return (
    <div style={layoutStyle}>
      <Sidebar
        modoMovil={modoMovil}
        abiertoMovil={menuMovilAbierto}
        fijado={sidebarFijado}
        punteroDentro={sidebarPunteroDentro}
        onFijadoChange={cambiarSidebarFijado}
        onPunteroDentroChange={setSidebarPunteroDentro}
        onCerrarMovil={() => {
          setMenuMovilAbierto(false);
        }}
      />
      {modoMovil && menuMovilAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => {
            setMenuMovilAbierto(false);
          }}
          style={mobileOverlayStyle}
        />
      )}
      <div
        style={{
          ...contentContainerStyle,
          marginLeft: modoMovil
            ? 0
            : anchoSidebar,
          transition: modoMovil
            ? undefined
            : "margin-left 280ms ease",
        }}
      >
        <AppHeader
          modoMovil={modoMovil}
          menuMovilAbierto={
            menuMovilAbierto
          }
          rol={
            currentUser?.role ??
            "SIN ROL"
          }
          onAbrirMenu={() => {
            setMenuMovilAbierto(true);
          }}
          onAbrirPerfil={
            abrirPerfil
          }
        />
        <main
          style={{
            ...mainStyle,
            padding:
              modoMovil
                ? "8px"
                : "30px",
          }}
        >
          {children}
        </main>
      </div>
      <ProfileModal
        abierto={mostrarPerfil}
        usuario={currentUser}
        onCerrar={cerrarPerfil}
      />
    </div>
  );
}


