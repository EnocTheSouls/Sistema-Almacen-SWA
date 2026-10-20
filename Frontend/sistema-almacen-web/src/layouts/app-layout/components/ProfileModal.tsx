import {
  createPortal,
} from "react-dom";

import {
  obtenerUsuarioActual,
} from "../../../auth/userSession";

import {
  modalActionsStyle,
  modalCloseButtonStyle,
  modalDescriptionStyle,
  modalHeaderStyle,
  modalOverlayStyle,
  modalTitleStyle,
  primaryButtonStyle,
  profileInformationStyle,
  profileLabelStyle,
  profileModalStyle,
  profileNoticeStyle,
  profileValueStyle,
} from "../styles/appLayout.styles";

type UsuarioActual =
  ReturnType<
    typeof obtenerUsuarioActual
  >;

interface ProfileModalProps {
  abierto: boolean;
  usuario: UsuarioActual;
  onCerrar: () => void;
}

// Muestra la información del usuario autenticado.
export function ProfileModal({
  abierto,
  usuario,
  onCerrar,
}: ProfileModalProps) {
  if (!abierto) {
    return null;
  }

  return createPortal(
    <div
      style={modalOverlayStyle}
      onMouseDown={onCerrar}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="tituloPerfil"
        style={profileModalStyle}
        onMouseDown={(event) => {
          event.stopPropagation();
        }}
      >
        <div style={modalHeaderStyle}>
          <div>
            <h2
              id="tituloPerfil"
              style={modalTitleStyle}
            >
              Mi perfil
            </h2>

            <p
              style={
                modalDescriptionStyle
              }
            >
              Información de la cuenta
              actualmente autenticada.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            title="Cerrar"
            aria-label="Cerrar perfil"
            style={
              modalCloseButtonStyle
            }
          >
            ×
          </button>
        </div>

        <ProfileField
          etiqueta="Nombre de usuario"
          valor={
            usuario?.username ??
            "Usuario"
          }
        />

        <ProfileField
          etiqueta="Nombre visible"
          valor={
            usuario?.nombre ??
            usuario?.username ??
            "Usuario"
          }
        />

        <ProfileField
          etiqueta="Rol"
          valor={
            usuario?.role ??
            "SIN ROL"
          }
        />

        <div style={profileNoticeStyle}>
          En el siguiente paso se podrá
          modificar el nombre visible y
          guardar el cambio en MySQL.
        </div>

        <div style={modalActionsStyle}>
          <button
            type="button"
            onClick={onCerrar}
            style={primaryButtonStyle}
          >
            Cerrar
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}

interface ProfileFieldProps {
  etiqueta: string;
  valor: string;
}

function ProfileField({
  etiqueta,
  valor,
}: ProfileFieldProps) {
  return (
    <div
      style={
        profileInformationStyle
      }
    >
      <span
        style={profileLabelStyle}
      >
        {etiqueta}
      </span>

      <strong
        style={profileValueStyle}
      >
        {valor}
      </strong>
    </div>
  );
}