import {
    RoleRoute,
} from "../../auth/components/RoleRoute";

import {
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import {
    obtenerUsuarioActual,
} from "../../auth/userSession";

import {
    ProtectedRoute,
} from "../../auth/components/ProtectedRoute";

import {
    ROLES_INICIO,
    ROLES_BITACORA,
    ROLES_MATERIALES,
    ROLES_PROYECTOS,
    ROLES_SURTIDO_MRP,
    normalizarRol,
} from "../../auth/config/roles.config";

import {
    lazy,
    Suspense,
} from "react";

// Carga diferida: cada pagina se descarga solo cuando se visita.
const LoginPage = lazy(
    () => import("../../pages/LoginPage")
        .then((m) => ({ default: m.LoginPage }))
);

const SessionExpiredPage = lazy(
    () => import("../../pages/SessionExpiredPage")
        .then((m) => ({ default: m.SessionExpiredPage }))
);

const DashboardPage = lazy(
    () => import("../../pages/DashboardPage")
        .then((m) => ({ default: m.DashboardPage }))
);

const UserListPage = lazy(
    () => import("../../pages/UserListPage")
        .then((m) => ({ default: m.UserListPage }))
);

const CreateUserPage = lazy(
    () => import("../../pages/CreateUserPage")
        .then((m) => ({ default: m.CreateUserPage }))
);

const ProyectosPage = lazy(
    () => import("../../pages/ProyectosPage")
        .then((m) => ({ default: m.ProyectosPage }))
);

const Cambios5MfPage = lazy(
    () => import("../../pages/Cambios5MfPage")
        .then((m) => ({ default: m.Cambios5MfPage }))
);

const SolicitudesPage = lazy(
    () => import("../../pages/SolicitudesPage")
        .then((m) => ({ default: m.SolicitudesPage }))
);

const BitacoraPage = lazy(
    () => import("../../pages/BitacoraPage")
        .then((m) => ({ default: m.BitacoraPage }))
);

const SurtidoMrpPage = lazy(
    () => import("../../pages/SurtidoMrpPage")
        .then((m) => ({ default: m.SurtidoMrpPage }))
);

const CambiosDisenoPage = lazy(
    () => import("../../pages/CambiosDisenoPage")
        .then((m) => ({ default: m.default }))
);

const AdministracionDisenosPage = lazy(
    () => import("../../pages/AdministracionDisenosPage")
        .then((m) => ({
            default: m.AdministracionDisenosPage
        }))
);

const ROLES_ADMIN = [
    "ADMIN",
    "ADMINISTRADOR",
    "SUPERVISOR",
] as const;

export function AppRoutes() {
    return (
        <Suspense
            fallback={
                <div
                    style={{
                        padding: "2rem",
                        textAlign: "center",
                        color: "#64748b",
                    }}
                >
                    Cargando…
                </div>
            }
        >
            <Routes>
                <Route
                    path="/login"
                    element={
                        <LoginPage />
                    }
                />

                <Route
                    path="/sesion-expirada"
                    element={
                        <SessionExpiredPage />
                    }
                />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_INICIO
                                }
                            >
                                <DashboardPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/usuarios"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_ADMIN
                                }
                            >
                                <UserListPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/usuarios/nuevo"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_ADMIN
                                }
                            >
                                <CreateUserPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/proyectos"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_PROYECTOS
                                }
                            >
                                <ProyectosPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/materiales"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_MATERIALES
                                }
                            >
                                <Cambios5MfPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/cambios-5mf"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_MATERIALES
                                }
                            >
                                <Cambios5MfPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/administracion-disenos"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_MATERIALES
                                }
                            >
                                <AdministracionDisenosPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/cambios-diseno"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_MATERIALES
                                }
                            >
                                <CambiosDisenoPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/catalogos"
                    element={
                        <ProtectedRoute>
                            <ProyectosPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/solicitudes"
                    element={
                        <ProtectedRoute>
                            <SolicitudesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/surtido-mrp"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_SURTIDO_MRP
                                }
                            >
                                <SurtidoMrpPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/kardex"
                    element={
                        <ProtectedRoute>
                            <RoleRoute
                                rolesPermitidos={
                                    ROLES_BITACORA
                                }
                            >
                                <BitacoraPage />
                            </RoleRoute>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/"
                    element={
                        <RutaInicial />
                    }
                />
                <Route
                    path="*"
                    element={
                        <RutaInicial />
                    }
                />
            </Routes>
        </Suspense>
    );
}


// Envía a cada usuario a su página principal.
function RutaInicial() {
    const usuario =
        obtenerUsuarioActual();

    if (!usuario) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const rolActual =
        normalizarRol(
            usuario.role
        );

    const puedeVerInicio =
        ROLES_INICIO.includes(
            rolActual as
            typeof ROLES_INICIO[number]
        );

    return (
        <Navigate
            to={
                puedeVerInicio
                    ? "/dashboard"
                    : "/solicitudes"
            }
            replace
        />
    );
}