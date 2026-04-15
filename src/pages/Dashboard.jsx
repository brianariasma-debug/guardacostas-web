export default function Dashboard() {
  const estadisticas = [
    { titulo: "Unidades activas", valor: 18 },
    { titulo: "Buques monitoreados", valor: 246 },
    { titulo: "Alertas del mes", valor: 37 },
    { titulo: "Interdicciones", valor: 12 },
  ];

  const unidades = [
    { nombre: "ARC Caribe 01", zona: "Cartagena", tipo: "Patrullera", estado: "Operativa" },
    { nombre: "ARC Caribe 02", zona: "Barranquilla", tipo: "Interceptora", estado: "En misión" },
    { nombre: "ARC Caribe 03", zona: "Santa Marta", tipo: "Logística", estado: "Mantenimiento" },
    { nombre: "ARC Caribe 04", zona: "Riohacha", tipo: "Guardacostas", estado: "Operativa" },
  ];

  const alertas = [
    { nombre: "Ruta sospechosa", sector: "Golfo de Urabá", nivel: "Alta" },
    { nombre: "Tráfico irregular", sector: "La Guajira", nivel: "Media" },
    { nombre: "Embarcación sin identificación", sector: "Canal de Cartagena", nivel: "Alta" },
  ];

  return (
    <div>
      <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>Centro de Control Marítimo</h1>
      <p style={{ color: "#94a3b8", marginBottom: "25px" }}>
        Panel principal para seguimiento de unidades, buques, alertas y resultados operacionales.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {estadisticas.map((item, index) => (
          <div
            key={index}
            style={{
              backgroundColor: "#111827",
              border: "1px solid #1f2937",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <p style={{ color: "#94a3b8", marginBottom: "10px" }}>{item.titulo}</p>
            <h2 style={{ fontSize: "30px", margin: 0 }}>{item.valor}</h2>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            backgroundColor: "#111827",
            border: "1px solid #1f2937",
            borderRadius: "16px",
            padding: "20px",
          }}
        >
          <h2 style={{ marginBottom: "16px" }}>Unidades del Caribe</h2>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "#94a3b8", borderBottom: "1px solid #1f2937" }}>
                <th style={{ padding: "10px" }}>Unidad</th>
                <th style={{ padding: "10px" }}>Zona</th>
                <th style={{ padding: "10px" }}>Tipo</th>
                <th style={{ padding: "10px" }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {unidades.map((unidad, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #1f2937" }}>
                  <td style={{ padding: "10px" }}>{unidad.nombre}</td>
                  <td style={{ padding: "10px" }}>{unidad.zona}</td>
                  <td style={{ padding: "10px" }}>{unidad.tipo}</td>
                  <td style={{ padding: "10px" }}>{unidad.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          style={{
            backgroundColor: "#111827",
            border: "1px solid #1f2937",
            borderRadius: "16px",
            padding: "20px",
          }}
        >
          <h2 style={{ marginBottom: "16px" }}>Alertas</h2>

          <div style={{ display: "grid", gap: "12px" }}>
            {alertas.map((alerta, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "#1f2937",
                  borderRadius: "12px",
                  padding: "14px",
                }}
              >
                <div style={{ fontWeight: "bold" }}>{alerta.nombre}</div>
                <div style={{ color: "#cbd5e1", marginTop: "5px" }}>Sector: {alerta.sector}</div>
                <div style={{ color: "#94a3b8", marginTop: "5px" }}>Nivel: {alerta.nivel}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}