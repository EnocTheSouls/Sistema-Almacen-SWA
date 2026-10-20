import { Layout } from "../layouts/app-layout/AppLayout";

export function CreateMaterialPage() {
  return (
    <Layout>
      <h1>Nuevo Material</h1>

      <form
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          maxWidth: "500px",
          marginTop: "20px",
        }}
      >
        <input
          type="text"
          placeholder="Material Number"
        />

        <input
          type="text"
          placeholder="Descripcion"
        />

        <input
          type="text"
          placeholder="Ubicacion"
        />

        <input
          type="number"
          placeholder="Stock Inicial"
        />

        <input
          type="number"
          placeholder="Stock Mi­nimo"
        />

        <input
          type="text"
          placeholder="Codigo QR"
        />

        <button type="submit">
          Guardar Material
        </button>
      </form>
    </Layout>
  );
}

