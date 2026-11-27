
import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  Layout as AppLayout,
} from "../layouts/app-layout/AppLayout";

import {
  actualizarMaterial,
  crearMaterial,
  eliminarMaterial,
} from "../services/materialService";

import type {
  ActualizarMaterialRequest,
  CrearMaterialRequest,
  MaterialCatalogo,
} from "../types/material";

import {
  useMaterialPermissions,
} from "../features/materiales/hooks/useMaterialPermissions";



import {
  crearFormularioVacio,
} from "../features/materiales/types/materiales.types";



import type {
  FormularioMaterial,
} from "../features/materiales/types/materiales.types";



import {
  obtenerMensajeError,
} from "../features/materiales/utils/materialError.utils";



import {
  MaterialesHeader,
} from "../features/materiales/components/MaterialesHeader";

import {
  DeleteMaterialModal,
} from "../features/materiales/components/DeleteMaterialModal";

import {
  MaterialFormModal,
} from "../features/materiales/components/MaterialFormModal";

import {
  useToast,
} from "../app/components/Toast";

export function MaterialesPage() {

  const toast = useToast();

  const [
    ,
    setMateriales,
  ] = useState<MaterialCatalogo[]>([]);

  const [
    guardando,
    setGuardando,
  ] = useState(false);


  const [
    errorFormulario,
    setErrorFormulario,
  ] = useState("");



  const [
    mensajeExito,
    setMensajeExito,
  ] = useState("");



  const [
    mostrarFormulario,
    setMostrarFormulario,
  ] = useState(false);

  const {
    puedeAdministrarMateriales,
  } = useMaterialPermissions();

  const [
    formulario,
    setFormulario,
  ] = useState<FormularioMaterial>(
    crearFormularioVacio()
  );

  const [
    materialEnEdicion,
    setMaterialEnEdicion,
  ] = useState<MaterialCatalogo | null>(
    null
  );

  const [
    materialAEliminar,
    setMaterialAEliminar,
  ] = useState<MaterialCatalogo | null>(
    null
  );

  const [
    mostrarConfirmacionEliminar,
    setMostrarConfirmacionEliminar,
  ] = useState(false);


  const abrirNuevoMaterial = () => {
    if (!puedeAdministrarMateriales) {
      return;
    }



    setMaterialEnEdicion(null);



    setFormulario(
      crearFormularioVacio()
    );



    setMensajeExito("");
    setErrorFormulario("");
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    if (guardando) {
      return;
    }



    setMostrarFormulario(false);
    setMaterialEnEdicion(null);



    setFormulario(
      crearFormularioVacio()
    );



    setErrorFormulario("");
  };



  const guardarMaterial = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();



    if (!puedeAdministrarMateriales) {
      setErrorFormulario(
        "Solo un Administrador puede registrar o modificar materiales."
      );



      return;
    }



    const numeroParte =
      formulario.numeroParteMaterial
        .trim()
        .toUpperCase();



    const descripcion =
      formulario.descripcion.trim();



    const unidadMedida =
      formulario.unidadMedida
        .trim()
        .toUpperCase();



    const genericCode =
      formulario.genericCode
        .trim()
        .toUpperCase();



    const tipoEmpaque =
      formulario.tipoEmpaque
        .trim()
        .toUpperCase();





    if (!numeroParte) {
      setErrorFormulario(
        "El numero de parte es obligatorio."
      );



      return;
    }



    if (numeroParte.length > 100) {
      setErrorFormulario(
        "El numero de parte no puede exceder 100 caracteres."
      );



      return;
    }



    if (!descripcion) {
      setErrorFormulario(
        "La descripcion es obligatoria."
      );



      return;
    }



    if (descripcion.length > 255) {
      setErrorFormulario(
        "La descripcion no puede exceder 255 caracteres."
      );



      return;
    }



    if (
      ![
        "C",
        "P",
        "S",
        "W",
      ].includes(genericCode)
    ) {
      setErrorFormulario(
        "Selecciona un Generic Code valido."
      );



      return;
    }



    const stdPack =
      formulario.stdPack.trim()
        ? Number(
          formulario.stdPack
        )
        : null;



    if (
      stdPack !== null &&
      (
        !Number.isFinite(stdPack) ||
        stdPack <= 0
      )
    ) {
      setErrorFormulario(
        "El STD Pack debe ser un numero mayor que cero."
      );



      return;
    }



    if (
      Boolean(tipoEmpaque) !==
      (stdPack !== null)
    ) {
      setErrorFormulario(
        "El tipo de empaque y el STD Pack deben capturarse juntos."
      );



      return;
    }




    const datos:
      CrearMaterialRequest = {
      numeroParteMaterial:
        numeroParte,



      descripcion,



      unidadMedida:
        unidadMedida || null,



      // Se conservan al modificar.
      codigoBarras:
        materialEnEdicion
          ?.codigoBarras ?? null,



      serialKits:
        materialEnEdicion
          ?.serialKits ?? null,



      genericCode,



      tipoEmpaque:
        tipoEmpaque || null,



      stdPack,
    };



    try {
      setGuardando(true);
      setErrorFormulario("");



      if (materialEnEdicion) {
        const datosActualizacion:
          ActualizarMaterialRequest = {
          ...datos,
          activo:
            materialEnEdicion.activo,
        };



        const materialActualizado =
          await actualizarMaterial(
            materialEnEdicion.idMaterial,
            datosActualizacion
          );



        setMateriales(
          (materialesActuales) =>
            materialesActuales.map(
              (material) =>
                material.idMaterial ===
                  materialActualizado.idMaterial
                  ? materialActualizado
                  : material
            )
        );



        setMensajeExito(
          `El material "${materialActualizado.numeroParteMaterial}" se actualizo correctamente.`
        );

        toast.show(
          `Material "${materialActualizado.numeroParteMaterial}" actualizado.`,
          "success"
        );
      } else {
        const materialCreado =
          await crearMaterial(
            datos
          );



        setMateriales(
          (materialesActuales) => [
            ...materialesActuales,
            materialCreado,
          ]
        );



        setMensajeExito(
          `El material "${materialCreado.numeroParteMaterial}" se registro correctamente.`
        );

        toast.show(
          `Material "${materialCreado.numeroParteMaterial}" registrado.`,
          "success"
        );
      }



      setMostrarFormulario(false);
      setMaterialEnEdicion(null);



      setFormulario(
        crearFormularioVacio()
      );
    } catch (error) {
      console.error(
        "Error al guardar material:",
        error
      );

      toast.show(
        materialEnEdicion
          ? "No se pudo modificar el material."
          : "No se pudo registrar el material.",
        "error"
      );



      setErrorFormulario(
        obtenerMensajeError(
          error,
          materialEnEdicion
            ? "No se pudo modificar el material."
            : "No se pudo registrar el material."
        )
      );
    } finally {
      setGuardando(false);
    }
  };

  const cancelarEliminacion = () => {
    if (guardando) {
      return;
    }



    setMaterialAEliminar(null);
    setErrorFormulario("");



    setMostrarConfirmacionEliminar(
      false
    );
  };



  const confirmarEliminacion =
    async () => {
      if (
        !puedeAdministrarMateriales ||
        !materialAEliminar
      ) {
        return;
      }



      try {
        setGuardando(true);
        setErrorFormulario("");



        await eliminarMaterial(
          materialAEliminar.idMaterial
        );



        setMateriales(
          (materialesActuales) =>
            materialesActuales.filter(
              (material) =>
                material.idMaterial !==
                materialAEliminar.idMaterial
            )
        );



        setMensajeExito(
          `El material "${materialAEliminar.numeroParteMaterial}" fue eliminado.`
        );

        toast.show(
          `Material "${materialAEliminar.numeroParteMaterial}" eliminado.`,
          "success"
        );



        setMaterialAEliminar(null);



        setMostrarConfirmacionEliminar(
          false
        );
      } catch (error) {
        setErrorFormulario(
          obtenerMensajeError(
            error,
            "No se pudo eliminar el material."
          )
        );
      } finally {
        setGuardando(false);
      }
    };


  const mostrarAvisoEscaneo = () => {
    window.alert(
      "La funcion para escanear el material se habilitara en una siguiente etapa."
    );

  };

  return (
    <AppLayout>
      <div style={pageContainerStyle}>
        <section style={cardStyle}>
          <MaterialesHeader
            puedeAdministrar={
              puedeAdministrarMateriales
            }
            puedeImportar={false}
            onImportarFiveMf={() => { }}
            onImportarBom={() => { }}
            onGenerarBomList={() => { }}
            onAdministracionDisenos={() => { }}
            onNuevoMaterial={abrirNuevoMaterial}
          />
          <div
            style={{
              marginTop: "24px",
              marginBottom: "18px",
            }}
          >
          </div>
          {mensajeExito && (
            <div style={successStyle}>
              {mensajeExito}
            </div>
          )}
        </section>
      </div >
      {
        mostrarFormulario &&
        puedeAdministrarMateriales && (
          <MaterialFormModal
            materialEnEdicion={
              materialEnEdicion
            }
            formulario={formulario}
            guardando={guardando}
            error={errorFormulario}
            onFormularioChange={
              setFormulario
            }
            onCerrar={
              cerrarFormulario
            }
            onSubmit={
              guardarMaterial
            }
            onEscanear={
              mostrarAvisoEscaneo
            }
          />
        )
      }

      {
        mostrarConfirmacionEliminar &&
        materialAEliminar &&
        puedeAdministrarMateriales && (
          <DeleteMaterialModal
            material={materialAEliminar}
            guardando={guardando}
            error={errorFormulario}
            onCancelar={
              cancelarEliminacion
            }
            onConfirmar={() => {
              void confirmarEliminacion();
            }}
          />
        )
      }
    </AppLayout>
  );
}





const pageContainerStyle = {
  width: "100%",
  maxWidth: "1400px",
  minWidth: 0,
  margin: "0 auto",
  boxSizing: "border-box" as const,
  overflowX: "hidden" as const,
};



const cardStyle = {
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,



  padding:
    "clamp(12px, 3vw, 30px)",



  boxSizing: "border-box" as const,
  overflowX: "hidden" as const,



  borderRadius: "16px",
  background: "#ffffff",



  boxShadow:
    "0 4px 15px rgba(0, 0, 0, 0.08)",
};


const successStyle = {
  padding: "12px",
  background: "#dcfce7",
  color: "#166534",
  borderRadius: "8px",
  marginBottom: "12px",
};



