import type { ReactNode, HTMLAttributes, ForwardedRef } from "react";
import { forwardRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "./Button";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: ModalSize;
  hideCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

const sizeStyles: Record<ModalSize, string> = {
  sm: "max-width: 400px;",
  md: "max-width: 560px;",
  lg: "max-width: 720px;",
  xl: "max-width: 960px;",
  full: "max-width: calc(100vw - 48px); width: calc(100vw - 48px);",
};

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      description,
      size = "md",
      hideCloseButton = false,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      children,
      footer,
      className = "",
      style,
      ...props
    },
    ref
  ) => {
    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (event.key === "Escape" && closeOnEscape) {
          onClose();
        }
      },
      [closeOnEscape, onClose]
    );

    useEffect(() => {
      if (isOpen) {
        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";
      }
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
      };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    const modalContent = (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: "var(--z-modal-backdrop)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-4)",
          background: "rgba(15, 23, 42, 0.5)",
        }}
        onClick={closeOnOverlayClick ? onClose : undefined}
        role="presentation"
      >
        <div
          ref={ref}
          className={className}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "modal-title" : undefined}
          aria-describedby={description ? "modal-description" : undefined}
          style={{
            width: "100%",
            maxHeight: "90vh",
            overflowY: "auto",
            borderRadius: "var(--radius-xl)",
            background: "var(--color-bg-surface)",
            boxShadow: "var(--shadow-xl)",
            ...sizeStyles[size],
            ...style,
          }}
          onClick={(e) => e.stopPropagation()}
          {...props}
        >
          {(title || !hideCloseButton) && (
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "var(--space-4)",
                padding: "var(--space-5) var(--space-6)",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                {title && (
                  <h2
                    id="modal-title"
                    style={{
                      margin: 0,
                      fontSize: "var(--font-size-xl)",
                      fontWeight: "var(--font-weight-bold)",
                      color: "var(--color-text)",
                      lineHeight: "var(--line-height-tight)",
                    }}
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id="modal-description"
                    style={{
                      margin: "var(--space-1) 0 0",
                      fontSize: "var(--font-size-sm)",
                      color: "var(--color-text-muted)",
                      lineHeight: "var(--line-height-normal)",
                    }}
                  >
                    {description}
                  </p>
                )}
              </div>
              {!hideCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    width: "36px",
                    height: "36px",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius)",
                    background: "var(--color-bg-surface)",
                    color: "var(--color-text-muted)",
                    cursor: "pointer",
                    transition: "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--color-bg-hover)";
                    e.currentTarget.style.borderColor = "var(--color-border-hover)";
                    e.currentTarget.style.color = "var(--color-text)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "var(--color-bg-surface)";
                    e.currentTarget.style.borderColor = "var(--color-border)";
                    e.currentTarget.style.color = "var(--color-text-muted)";
                  }}
                  aria-label="Cerrar"
                >
                  <X size={18} strokeWidth={2.5} />
                </button>
              )}
            </div>
          )}
          <div style={{ padding: "var(--space-6)" }}>{children}</div>
          {footer && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: "var(--space-3)",
                padding: "var(--space-4) var(--space-6)",
                borderTop: "1px solid var(--color-border)",
                background: "var(--color-bg)",
              }}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    );

    return createPortal(modalContent, document.body);
  }
);

Modal.displayName = "Modal";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary" | "success";
  loading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p
        style={{
          margin: 0,
          fontSize: "var(--font-size-base)",
          color: "var(--color-text-secondary)",
          lineHeight: "var(--line-height-normal)",
        }}
      >
        {message}
      </p>
    </Modal>
  );
}

export default Modal;