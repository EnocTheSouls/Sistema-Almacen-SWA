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
    LoginPage,
} from "../../pages/LoginPage";

import {
    SessionExpiredPage,
} from "../../pages/SessionExpiredPage";

import {
    DashboardPage,
} from "../../pages/DashboardPage";

import {
    UserListPage,
} from "../../pages/UserListPage";

import {
    CreateUserPage,
} from "../../pages/CreateUserPage";

import {
    ProyectosPage,
} from "../../pages/ProyectosPage";


import {
    Cambios5MfPage,
} from "../../pages/Cambios5MfPage";

import {
    SolicitudesPage,
} from "../../pages/SolicitudesPage";

import {
    BitacoraPage,
} from "../../pages/BitacoraPage";

import {
    SurtidoMrpPage,
} from "../../pages/SurtidoMrpPage";

import CambiosDisenoPage
    from "../../pages/CambiosDisenoPage";

import {
    AdministracionDisenosPage
} from "../../pages/AdministracionDisenosPage";

import {
    ROLES_INICIO,
    ROLES_BITACORA,
    ROLES_MATERIALES,
    ROLES_PROYECTOS,
    ROLES_SURTIDO_MRP,
    normalizarRol,
} from "../../auth/config/roles.config";


export function AppRoutes() {
    return (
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
                            rolesPermitidos={[
                                "ADMIN",
                                "ADMINISTRADOR",
                                "SUPERVISOR",
                            ]}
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
                            rolesPermitidos={[
                                "ADMIN",
                                "ADMINISTRADOR",
                                "SUPERVISOR",
                            ]}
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

