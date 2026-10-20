import {
  headerLeftStyle,
  headerStyle,
  menuButtonStyle,
  profileAreaStyle,
  roleStyle,
  settingsButtonStyle,
  systemNameStyle,
} from "../styles/appLayout.styles";

interface AppHeaderProps {
  modoMovil: boolean;
  menuMovilAbierto: boolean;
  rol: string;
  onAbrirMenu: () => void;
  onAbrirPerfil: () => void;
}

// Muestra el encabezado general del sistema.
export function AppHeader({
  modoMovil,
  menuMovilAbierto,
  rol,
  onAbrirMenu,
  onAbrirPerfil,
}: AppHeaderProps) {
  return (
    <header
      style={{
        ...headerStyle,

        height:
          modoMovil
            ? "60px"
            : "70px",

        padding:
          modoMovil
            ? "0 14px"
            : "0 30px",

        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div style={headerLeftStyle}>
        {modoMovil && (
          <button
            type="button"
            title="Abrir menú"
            aria-label="Abrir menú"
            aria-expanded={
              menuMovilAbierto
            }
            onClick={
              onAbrirMenu
            }
            style={menuButtonStyle}
          >
            <MenuIcon />
          </button>
        )}

        <div
          style={{
            ...systemNameStyle,

            fontSize:
              modoMovil
                ? "17px"
                : "22px",
          }}
        >
          Sistema Almacén
        </div>
      </div>

      <div style={profileAreaStyle}>
        {!modoMovil && (
          <span style={roleStyle}>
            {rol}
          </span>
        )}

        <button
          type="button"
          onClick={onAbrirPerfil}
          title="Configurar perfil"
          aria-label="Configurar perfil"
          style={settingsButtonStyle}
        >
          <GearIcon />
        </button>
      </div>
    </header>
  );
}

// Icono para abrir el menú móvil.
function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 6h16M4 12h16M4 18h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Icono de configuración del perfil.
function GearIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth="2"
      />

      <path
        d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.12 2.12-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.55v.1h-3v-.1a1.7 1.7 0 0 0-1.03-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06-2.12-2.12.06-.06A1.7 1.7 0 0 0 7.04 15a1.7 1.7 0 0 0-1.55-1.03H5.4v-3h.09A1.7 1.7 0 0 0 7.04 9.94a1.7 1.7 0 0 0-.34-1.87l-.06-.06 2.12-2.12.06.06a1.7 1.7 0 0 0 1.87.34A1.7 1.7 0 0 0 11.72 4.74v-.09h3v.09a1.7 1.7 0 0 0 1.03 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06 2.12 2.12-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.55 1.03h.09v3h-.09A1.7 1.7 0 0 0 19.4 15Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}