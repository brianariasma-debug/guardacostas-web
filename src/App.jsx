import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

const manejarArchivoImportado = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (event) => {
    const data = new Uint8Array(event.target.result);
    const workbook = XLSX.read(data, { type: "array" });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const jsonData = XLSX.utils.sheet_to_json(sheet);

    setRegistrosImportados(jsonData);
  };

  reader.readAsArrayBuffer(file);
};
import { saveAs } from "file-saver";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Polyline, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
export default function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [errorLogin, setErrorLogin] = useState("");
const limpiarFiltros = () => {
  setFiltroFecha("");
  setFiltroDesde("");
  setFiltroHasta("");
  setFiltroRiesgo("");
  setFiltroSistema("");
  setFiltroUnidad("");
  setFiltroZona("");
};

const exportarExcel = () => {
  const data = registrosSIFiltrados.map((r) => ({
    Fecha: r.fecha,
    Hora: r.hora,
    Sistema: r.sistema_origen,
    Evento: r.tipo_evento,
    Embarcacion: r.embarcacion,
    Matricula: r.matricula,
    Bandera: r.bandera,
    Latitud: r.lat,
    Longitud: r.lng,
    Sector: r.sector,
    Riesgo: r.nivel_riesgo,
    Descripcion: r.descripcion,
    Unidad: r.unidad_responsable,
    Resultado: r.resultado,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });

  saveAs(blob, "reporte_guardacostas.xlsx");
};

const manejarArchivoImportado = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setArchivoImportado(file);

  const reader = new FileReader();

  reader.onload = (event) => {
    const texto = event.target.result;
    const lineas = texto
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lineas.length < 2) {
      alert("El archivo no tiene datos suficientes");
      return;
    }

    const encabezados = lineas[0].split(",").map((h) => h.trim());

    const datos = lineas.slice(1).map((linea) => {
      const valores = linea.split(",").map((v) => v.trim());
      const fila = {};

      encabezados.forEach((encabezado, index) => {
        fila[encabezado] = valores[index] || "";
      });

      return fila;
    });

    setRegistrosImportados(datos);
  };

  reader.readAsText(file);
};

const importarRegistrosBD = async () => {
  if (!registrosImportados.length) {
    alert("No hay datos para importar");
    return;
  }

  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    await axios.post(
      "http://localhost:4000/api/importar-sicttvm",
      registrosImportados,
      { headers }
    );

    const res = await axios.get(
      "http://localhost:4000/api/sistemas-integrados",
      { headers }
    );

    setRegistrosSI(res.data);
    setArchivoImportado(null);
    setRegistrosImportados([]);

    alert("Datos importados correctamente");
  } catch (error) {
    console.error(error);
    alert("Error al importar datos");
  }
};

const cambiarEstadoAlerta = (id, nuevoEstado) => {
  setEstadoAlertas((prev) => ({
    ...prev,
    [id]: nuevoEstado,
  }));
};

const cambiarResponsableAlerta = (id, responsable) => {
  setResponsablesAlertas((prev) => ({
    ...prev,
    [id]: responsable,
  }));
};

const guardarRegistroSI = async () => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    await axios.post("http://localhost:4000/api/sistemas-integrados", formSI, {
      headers,
    });

    const res = await axios.get(
      "http://localhost:4000/api/sistemas-integrados",
      { headers }
    );

    setRegistrosSI(res.data);

    setFormSI({
      fecha: "",
      hora: "",
      sistema_origen: "",
      tipo_evento: "",
      embarcacion: "",
      matricula: "",
      bandera: "",
      lat: "",
      lng: "",
      sector: "",
      nivel_riesgo: "",
      descripcion: "",
      unidad_responsable: "",
      resultado: "",
    });

    alert("Registro guardado correctamente");
  } catch (error) {
    console.error(error);
    alert("No se pudo guardar el registro");
  }
};
  const [modulo, setModulo] = useState("dashboard");
  const [busqueda, setBusqueda] = useState("");

  const [unidades, setUnidades] = useState([]);
  const [buques, setBuques] = useState([]);
  const [amenazas, setAmenazas] = useState([]);
  const [archivoImportado, setArchivoImportado] = useState(null);
  const [registrosImportados, setRegistrosImportados] = useState([]);
  const [registrosSI, setRegistrosSI] = useState([]);
  const [formSI, setFormSI] = useState({
  fecha: "",
  hora: "",
  sistema_origen: "",
  tipo_evento: "",
  embarcacion: "",
  matricula: "",
  bandera: "",
  lat: "",
  lng: "",
  sector: "",
  nivel_riesgo: "",
  descripcion: "",
  unidad_responsable: "",
  resultado: "",
});
const [filtroFecha, setFiltroFecha] = useState("");
const [filtroRiesgo, setFiltroRiesgo] = useState("");
const [filtroSistema, setFiltroSistema] = useState("");
const [filtroDesde, setFiltroDesde] = useState("");
const [filtroHasta, setFiltroHasta] = useState("");
const [filtroUnidad, setFiltroUnidad] = useState("");
const [filtroZona, setFiltroZona] = useState("");
const [mostrarUnidadesMapa, setMostrarUnidadesMapa] = useState(true);
const [mostrarBuquesMapa, setMostrarBuquesMapa] = useState(true);
const [mostrarEventosMapa, setMostrarEventosMapa] = useState(true);
const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
const [panelDetalleAbierto, setPanelDetalleAbierto] = useState(false);
const [mostrarRiesgoAlto, setMostrarRiesgoAlto] = useState(true);
const [mostrarRiesgoMedio, setMostrarRiesgoMedio] = useState(true);
const [mostrarRiesgoBajo, setMostrarRiesgoBajo] = useState(true);
const [alertaVisible, setAlertaVisible] = useState(false);
const [mensajeAlerta, setMensajeAlerta] = useState("");
const [ultimoEventoAlto, setUltimoEventoAlto] = useState(null);
const [estadoAlertas, setEstadoAlertas] = useState({});
const [responsablesAlertas, setResponsablesAlertas] = useState({});
const unidadesGuardacostasCaribe = [
    { id: 1, nombre: "EGUCA", zona: "Cartagena", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 10.391, lng: -75.479 },
    { id: 2, nombre: "EGBAR", zona: "Barranquilla", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 11.004, lng: -74.807 },
    { id: 3, nombre: "EGSAM", zona: "Santa Marta", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 11.241, lng: -74.211 },
    { id: 4, nombre: "EVIPE", zona: "Punta Espada", tipo: "Estación de Vigilancia", estado: "Operativa", comandante: "Asignado", lat: 13.356, lng: -81.358 },
    { id: 5, nombre: "EGURA", zona: "Urabá", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 8.094, lng: -76.728 },
    { id: 6, nombre: "EGSAI", zona: "San Andrés", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 12.584, lng: -81.700 },
    { id: 7, nombre: "EGCOV", zona: "Coveñas", tipo: "Estación de Guardacostas", estado: "Operativa", comandante: "Asignado", lat: 9.402, lng: -75.681 },
  ];

  useEffect(() => {
    if (token) {
      setAutenticado(true);
    }
  }, [token]);

 useEffect(() => {
  if (!token) return;

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  axios
    .get("http://localhost:4000/api/unidades", { headers })
    .then((res) => setUnidades(res.data))
    .catch(() => setUnidades([]));

  axios
    .get("http://localhost:4000/api/buques", { headers })
    .then((res) => setBuques(res.data))
    .catch(() => setBuques([]));

  axios
    .get("http://localhost:4000/api/amenazas", { headers })
    .then((res) => setAmenazas(res.data))
    .catch(() => setAmenazas([]));

  axios
    .get("http://localhost:4000/api/sistemas-integrados", { headers })
    .then((res) => setRegistrosSI(res.data))
    .catch(() => setRegistrosSI([]));
}, [token]);
useEffect(() => {
  if (!registrosSI.length) return;

  const eventosAltos = registrosSI.filter(
    (r) => (r.nivel_riesgo || "").toLowerCase() === "alto"
  );

  if (!eventosAltos.length) return;

  const ultimo = eventosAltos[0];

  if (ultimoEventoAlto?.id !== ultimo.id) {
    setUltimoEventoAlto(ultimo);
    setMensajeAlerta(
      `ALERTA ALTA: ${ultimo.tipo_evento || "Evento"} en ${ultimo.sector || "sector no definido"}`
    );
    setAlertaVisible(true);

    try {
      const audio = new Audio(
        "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
      );
      audio.play().catch(() => {});
    } catch (e) {}
  }
}, [registrosSI, ultimoEventoAlto]);
  const iniciarSesion = async () => {
    try {
      setErrorLogin("");

      const res = await axios.post("http://localhost:4000/api/login", {
        usuario,
        password: clave,
      });

      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setAutenticado(true);
    } catch (error) {
      setErrorLogin("Usuario o contraseña incorrectos");
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    setToken("");
    setAutenticado(false);
    setUsuario("");
    setClave("");
    setUnidades([]);
    setBuques([]);
    setAmenazas([]);
  };

  const unidadesBaseVisual = unidades.length > 0 ? unidades : unidadesGuardacostasCaribe;

  const unidadesFiltradas = useMemo(() => {
    const q = busqueda.toLowerCase();
    return unidadesBaseVisual.filter((u) =>
      [u.nombre, u.zona, u.tipo, u.estado, u.comandante]
        .filter(Boolean)
        .some((x) => x.toLowerCase().includes(q))
    );
  }, [unidadesBaseVisual, busqueda]);

  const buquesFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase();
    return buques.filter((b) =>
      [b.nombre, b.bandera, b.destino, b.estado, b.categoria]
        .filter(Boolean)
        .some((x) => x.toLowerCase().includes(q))
    );
  }, [buques, busqueda]);

  const amenazasFiltradas = useMemo(() => {
    const q = busqueda.toLowerCase();
    return amenazas.filter((a) =>
      [a.titulo, a.sector, a.nivel, a.hora]
        .filter(Boolean)
        .some((x) => x.toLowerCase().includes(q))
    );
  }, [amenazas, busqueda]);


const rutaAmenaza =
  amenazas.filter((a) => a.lat !== null && a.lng !== null && a.lat !== undefined && a.lng !== undefined).length >= 2
    ? amenazas
        .filter((a) => a.lat !== null && a.lng !== null && a.lat !== undefined && a.lng !== undefined)
        .map((a) => [a.lat, a.lng])
    : [
        [11.2, -74.7],
        [10.95, -74.95],
        [10.7, -75.2],
        [10.45, -75.4],
      ];

const totalOperativas = unidadesBaseVisual.filter((u) => u.estado === "Operativa").length;
const totalBuques = buques.length;
const totalAlertas = amenazas.length;
const totalInterdicciones = 12;
const registrosSIFiltrados = registrosSI.filter((r) => {
  const fechaRegistro = r.fecha || "";

  const cumpleFechaExacta = filtroFecha ? fechaRegistro === filtroFecha : true;
  const cumpleDesde = filtroDesde ? fechaRegistro >= filtroDesde : true;
  const cumpleHasta = filtroHasta ? fechaRegistro <= filtroHasta : true;

  const cumpleRiesgo = filtroRiesgo
    ? (r.nivel_riesgo || "").toLowerCase() === filtroRiesgo.toLowerCase()
    : true;

  const cumpleSistema = filtroSistema
    ? (r.sistema_origen || "").toLowerCase().includes(filtroSistema.toLowerCase())
    : true;

  const cumpleUnidad = filtroUnidad
    ? (r.unidad_responsable || "").toLowerCase().includes(filtroUnidad.toLowerCase())
    : true;

  const cumpleZona = filtroZona
    ? (r.sector || "").toLowerCase().includes(filtroZona.toLowerCase())
    : true;

  return (
    cumpleFechaExacta &&
    cumpleDesde &&
    cumpleHasta &&
    cumpleRiesgo &&
    cumpleSistema &&
    cumpleUnidad &&
    cumpleZona
  );
});
const totalEventosSI = registrosSIFiltrados.length;

const totalRiesgoAlto = registrosSIFiltrados.filter(
  (r) => (r.nivel_riesgo || "").toLowerCase() === "alto"
).length;

const totalRiesgoMedio = registrosSIFiltrados.filter(
  (r) => (r.nivel_riesgo || "").toLowerCase() === "medio"
).length;

const totalRiesgoBajo = registrosSIFiltrados.filter(
  (r) => (r.nivel_riesgo || "").toLowerCase() === "bajo"
).length;

const totalConResultado = registrosSIFiltrados.filter(
  (r) => (r.resultado || "").trim() !== ""
).length;

const totalSinResultado = registrosSIFiltrados.filter(
  (r) => (r.resultado || "").trim() === ""
).length;
const alertasOperacionales = registrosSI
  .filter((r) => (r.nivel_riesgo || "").toLowerCase() === "alto")
  .map((r) => ({
    ...r,
    estado: estadoAlertas[r.id] || "Activa",
    responsable: responsablesAlertas[r.id] || r.unidad_responsable || "",
  }));

const totalAlertasActivas = alertasOperacionales.filter(
  (a) => a.estado === "Activa"
).length;

const totalAlertasAtendidas = alertasOperacionales.filter(
  (a) => a.estado === "Atendida"
).length;

const totalAlertasCerradas = alertasOperacionales.filter(
  (a) => a.estado === "Cerrada"
).length;
const datosRiesgo = [
  { name: "Alto", value: totalRiesgoAlto },
  { name: "Medio", value: totalRiesgoMedio },
  { name: "Bajo", value: totalRiesgoBajo },
];

const datosResumen = [
  { nombre: "Eventos", valor: totalEventosSI },
  { nombre: "Con resultado", valor: totalConResultado },
  { nombre: "Pendientes", valor: totalSinResultado },
];
const datosPorFecha = Object.values(
  registrosSIFiltrados.reduce((acc, r) => {
    const fecha = r.fecha || "Sin fecha";
    if (!acc[fecha]) {
      acc[fecha] = { fecha, eventos: 0 };
    }
    acc[fecha].eventos += 1;
    return acc;
  }, {})
);

const datosPorUnidad = Object.values(
  registrosSIFiltrados.reduce((acc, r) => {
    const unidad = r.unidad_responsable || "Sin unidad";
    if (!acc[unidad]) {
      acc[unidad] = { unidad, cantidad: 0 };
    }
    acc[unidad].cantidad += 1;
    return acc;
  }, {})
).slice(0, 6);

const datosPorSistema = Object.values(
  registrosSIFiltrados.reduce((acc, r) => {
    const sistema = r.sistema_origen || "Sin sistema";
    if (!acc[sistema]) {
      acc[sistema] = { sistema, cantidad: 0 };
    }
    acc[sistema].cantidad += 1;
    return acc;
  }, {})
);

const datosPorSector = Object.values(
  registrosSIFiltrados.reduce((acc, r) => {
    const sector = r.sector || "Sin sector";
    if (!acc[sector]) {
      acc[sector] = { sector, cantidad: 0 };
    }
    acc[sector].cantidad += 1;
    return acc;
  }, {})
).slice(0, 6);
const coloresRiesgo = ["#ef4444", "#f59e0b", "#22c55e"];
const iconoRojo = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const iconoAmarillo = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const iconoVerde = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const iconoAzul = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const obtenerIcono = (item) => {
  if (item.tipo === "Evento") {
    if (item.nivel === "alto") return iconoRojo;
    if (item.nivel === "medio") return iconoAmarillo;
    if (item.nivel === "bajo") return iconoVerde;
  }
  return iconoAzul;
};
const posiciones = [
  ...(mostrarUnidadesMapa
    ? unidadesBaseVisual
        .filter((u) => u.lat && u.lng)
        .map((u) => ({
          nombre: u.nombre,
          tipo: "Unidad",
          nivel: "normal",
          coords: [u.lat, u.lng],
        }))
    : []),

  ...(mostrarBuquesMapa
    ? buques
        .filter((b) => b.lat && b.lng)
        .map((b) => ({
          nombre: b.nombre,
          tipo: "Buque",
          nivel: "normal",
          coords: [b.lat, b.lng],
        }))
    : []),

  ...(mostrarEventosMapa
  ? registrosSIFiltrados
      .filter((r) => r.lat && r.lng)
      .filter((r) => {
        const nivel = (r.nivel_riesgo || "").toLowerCase();
        if (nivel === "alto") return mostrarRiesgoAlto;
        if (nivel === "medio") return mostrarRiesgoMedio;
        if (nivel === "bajo") return mostrarRiesgoBajo;
        return true;
      })
      .map((r) => ({
        id: r.id,
        nombre: r.tipo_evento,
        tipo: "Evento",
        nivel: (r.nivel_riesgo || "").toLowerCase(),
        coords: [parseFloat(r.lat), parseFloat(r.lng)],
        detalle: r,
      }))
  : []),
];
const renderEstado = (estado) => {
    if (estado === "Operativa") {
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
          Operativa
        </span>
      );
    }

    if (estado === "Mantenimiento") {
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-amber-500/15 text-amber-300 border border-amber-400/20">
          Mantenimiento
        </span>
      );
    }

    return (
      <span className="px-2 py-1 rounded-full text-xs bg-sky-500/15 text-sky-300 border border-sky-400/20">
        {estado}
      </span>
    );
  };

  const renderNivel = (nivel) => {
    if (nivel === "Alta") {
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-red-500/15 text-red-300 border border-red-400/20">
          Alta
        </span>
      );
    }

    if (nivel === "Media") {
      return (
        <span className="px-2 py-1 rounded-full text-xs bg-amber-500/15 text-amber-300 border border-amber-400/20">
          Media
        </span>
      );
    }

    return (
      <span className="px-2 py-1 rounded-full text-xs bg-slate-500/15 text-slate-200 border border-slate-400/20">
        {nivel}
      </span>
    );
  };

  if (!autenticado) {
    return (
      <div className="min-h-screen bg-slate-950 text-white grid place-items-center p-4">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 rounded-[32px] overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
          <div className="p-8 lg:p-12 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950">
            <div className="inline-block rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs text-sky-200">
              Plataforma de control marítimo
            </div>

            <h1 className="mt-6 text-4xl lg:text-5xl font-semibold tracking-tight">
              Centro de Control Guardacostas Caribe
            </h1>

            <p className="mt-4 text-slate-300 leading-7">
              Sistema para seguimiento de unidades, cruce de información de buques,
              gestión de alertas, estadísticas y rutas de posible amenaza.
            </p>
          </div>

          <div className="p-8 lg:p-12 bg-slate-950">
            <div className="max-w-md mx-auto">
              <h2 className="text-2xl font-semibold">Ingreso seguro</h2>
              <p className="mt-2 text-sm text-slate-400">
                Usa el usuario creado en tu backend.
              </p>

              <div className="mt-8 space-y-4">
                <div>
                  <label className="text-sm text-slate-300">Usuario</label>
                  <input
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    placeholder="admin"
                    className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-300">Contraseña</label>
                  <input
                    type="password"
                    value={clave}
                    onChange={(e) => setClave(e.target.value)}
                    placeholder="123456"
                    className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 outline-none focus:border-sky-500"
                  />
                </div>

                <button
                  onClick={iniciarSesion}
                  className="w-full rounded-2xl bg-sky-600 hover:bg-sky-500 transition px-4 py-3 font-medium"
                >
                  Ingresar al sistema
                </button>

                {errorLogin && (
                  <p className="text-red-400 text-sm text-center">{errorLogin}</p>
                )}

                <div className="text-xs text-slate-500 text-center">
                  Usuario de prueba: admin | Contraseña: 123456
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {alertaVisible && (
  <div className="fixed top-4 right-4 z-[100] animate-pulse">
    <div className="rounded-2xl border border-red-500/40 bg-red-950/95 px-5 py-4 shadow-2xl max-w-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-red-300 text-sm font-semibold">ALERTA OPERACIONAL</p>
          <p className="text-white mt-1">{mensajeAlerta}</p>
        </div>

        <button
          onClick={() => setAlertaVisible(false)}
          className="rounded-lg bg-red-900 px-3 py-1 text-sm hover:bg-red-800"
        >
          Cerrar
        </button>
      </div>
    </div>
  </div>
)}
      <div className="flex min-h-screen">
        <aside className="w-72 hidden lg:flex flex-col border-r border-slate-800 bg-slate-950/95 p-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-2">
              ⚓
            </div>
            <div>
              <p className="font-semibold">Guardacostas Caribe</p>
              <p className="text-xs text-slate-500">Centro de control</p>
            </div>
          </div>

          <nav className="mt-4 space-y-2">
            {[
              ["dashboard", "Dashboard"],
  ["inteligencia", "Panel de Inteligencia"],
  ["sicttvm", "Sistemas Integrados"],
  ["alertas", "Bandeja de Alertas"],
  ["estadistica", "Estadística"],
  ["unidades", "Unidades"],
  ["buques", "Buques"],
  ["amenazas", "Amenazas"],
  ["mapa", "Mapa"],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setModulo(id)}
                className={`w-full text-left rounded-2xl px-4 py-3 transition ${
                  modulo === id
                    ? "bg-sky-600 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-sm text-slate-400">Sesión activa</p>
            <p className="mt-1 font-medium">{usuario || "admin"}</p>
            <button
              onClick={cerrarSesion}
              className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm hover:bg-slate-800"
            >
              Cerrar sesión
            </button>
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/85 backdrop-blur">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-4 py-4 lg:px-8">
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
                  Centro de Control Marítimo
                </h1>
                <p className="text-sm text-slate-400">
                  Panel operacional, vigilancia marítima y análisis de eventos.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar unidad, buque, zona o estado"
                  className="w-full lg:w-96 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 outline-none text-sm"
                />
                <button
                  onClick={cerrarSesion}
                  className="lg:hidden rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm"
                >
                  Salir
                </button>
              </div>
            </div>

            <div className="lg:hidden px-4 pb-4 flex flex-wrap gap-2">
              {[
["dashboard", "Dashboard"],
  ["inteligencia", "Panel de Inteligencia"],
  ["sicttvm", "Sistemas Integrados"],
  ["alertas", "Bandeja de Alertas"],
  ["estadistica", "Estadística"],
  ["unidades", "Unidades"],
  ["buques", "Buques"],
  ["amenazas", "Amenazas"],
  ["mapa", "Mapa"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setModulo(id)}
                  className={`rounded-xl px-3 py-2 text-sm ${
                    modulo === id ? "bg-sky-600" : "bg-slate-900 border border-slate-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </header>

          <main className="p-4 lg:p-8">
{modulo === "dashboard" && (
  <div className="space-y-6">
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-sm text-slate-400">Unidades operativas</p>
        <h3 className="mt-2 text-3xl font-semibold">{totalOperativas}</h3>
        <p className="mt-2 text-xs text-slate-500">Disponibilidad del Caribe</p>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-sm text-slate-400">Buques monitoreados</p>
        <h3 className="mt-2 text-3xl font-semibold">{totalBuques}</h3>
        <p className="mt-2 text-xs text-slate-500">Seguimiento marítimo</p>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-sm text-slate-400">Alertas activas</p>
        <h3 className="mt-2 text-3xl font-semibold">{totalAlertas}</h3>
        <p className="mt-2 text-xs text-slate-500">Eventos priorizados</p>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-sm text-slate-400">Eventos SICTVM</p>
        <h3 className="mt-2 text-3xl font-semibold">{totalEventosSI}</h3>
        <p className="mt-2 text-xs text-slate-500">Registros integrados</p>
      </div>

<div className="rounded-3xl border border-red-500/30 bg-red-950/30 p-5">
  <p className="text-sm text-red-300">Riesgo alto</p>
  <h3 className="mt-2 text-3xl font-semibold text-red-400">{totalRiesgoAlto}</h3>
  <p className="mt-2 text-xs text-red-200">
    {totalRiesgoAlto > 0 ? "Atención inmediata requerida" : "Sin alertas críticas"}
  </p>
</div>
    </section>

    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Prioridad operacional</h2>
              <p className="text-sm text-slate-400 mt-1">
                Estado general de la vigilancia marítima y control del área Caribe.
              </p>
            </div>
            <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-2 text-red-300 text-sm">
              Nivel actual: {totalRiesgoAlto > 0 ? "ALTO" : totalRiesgoMedio > 0 ? "MEDIO" : "CONTROLADO"}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">Amenazas alto riesgo</p>
              <h3 className="mt-2 text-3xl font-semibold text-red-400">{totalRiesgoAlto}</h3>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">Amenazas medio riesgo</p>
              <h3 className="mt-2 text-3xl font-semibold text-amber-400">{totalRiesgoMedio}</h3>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">Amenazas bajo riesgo</p>
              <h3 className="mt-2 text-3xl font-semibold text-emerald-400">{totalRiesgoBajo}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold">Mapa táctico operacional</h2>
          <p className="text-sm text-slate-400 mt-1">
            Visualización consolidada de unidades, buques y eventos integrados.
          </p>

          <div className="mt-4 h-[420px] overflow-hidden rounded-3xl border border-slate-800">
            <MapContainer
              center={[10.7, -75.2]}
              zoom={7}
              scrollWheelZoom={true}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {posiciones.map((item, i) => (
                <Marker
                  key={i}
                  position={item.coords}
                  icon={obtenerIcono(item)}
                  eventHandlers={{
                    click: () => {
                      if (item.tipo === "Evento" && item.detalle) {
                        setEventoSeleccionado(item.detalle);
                        setPanelDetalleAbierto(true);
                      }
                    },
                  }}
                >
                  <Popup>
                    <strong>{item.nombre}</strong>
                    <br />
                    Tipo: {item.tipo}
                    <br />
                    Nivel: {item.nivel || "N/A"}
                  </Popup>
                </Marker>
              ))}

              <Polyline positions={rutaAmenaza} />
            </MapContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold">Unidades del Caribe</h2>
          <p className="text-sm text-slate-400 mt-1">
            Disponibilidad de las unidades Guardacostas en el área.
          </p>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="text-left py-3 pr-4">Unidad</th>
                  <th className="text-left py-3 pr-4">Zona</th>
                  <th className="text-left py-3 pr-4">Tipo</th>
                  <th className="text-left py-3 pr-4">Comandante</th>
                  <th className="text-left py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {unidadesFiltradas.map((u) => (
                  <tr key={u.id} className="border-b border-slate-800/60">
                    <td className="py-3 pr-4">{u.nombre}</td>
                    <td className="py-3 pr-4">{u.zona}</td>
                    <td className="py-3 pr-4">{u.tipo}</td>
                    <td className="py-3 pr-4">{u.comandante}</td>
                    <td className="py-3">{renderEstado(u.estado)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold">Resumen de Sistemas Integrados</h2>
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-between">
              <span className="text-slate-300">Eventos recibidos</span>
              <span className="text-2xl font-semibold">{totalEventosSI}</span>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-between">
              <span className="text-slate-300">Con resultado</span>
              <span className="text-2xl font-semibold">{totalConResultado}</span>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-between">
              <span className="text-slate-300">Pendientes</span>
              <span className="text-2xl font-semibold">{totalSinResultado}</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold">Alertas recientes</h2>

          <div className="mt-4 space-y-3">
            {amenazasFiltradas.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{a.titulo}</p>
                  {renderNivel(a.nivel)}
                </div>
                <p className="mt-2 text-sm text-slate-400">{a.sector}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Detectada a las {a.hora}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold mb-4">Distribución por riesgo</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={datosRiesgo}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {datosRiesgo.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={coloresRiesgo[index % coloresRiesgo.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
          <h2 className="text-xl font-semibold mb-4">Actividad reciente</h2>
          <div className="space-y-3">
            {registrosSIFiltrados.slice(0, 5).map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{r.tipo_evento}</p>
                  <span className="text-xs text-slate-400">{r.hora}</span>
                </div>
                <p className="mt-1 text-sm text-slate-400">{r.sector}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {r.sistema_origen} · {r.unidad_responsable || "Sin unidad"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  </div>
)}
{modulo === "inteligencia" && (
  <div className="space-y-6">
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-2xl font-semibold">Panel de Inteligencia</h2>
      <p className="mt-2 text-slate-400">
        Análisis de comportamiento de eventos, sectores, sistemas y unidades responsables.
      </p>
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Tendencia por fecha</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosPorFecha}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="fecha" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="eventos" fill="#38bdf8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Eventos por sistema origen</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datosPorSistema}
                dataKey="cantidad"
                nameKey="sistema"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {datosPorSistema.map((entry, index) => (
                  <Cell
                    key={`cell-sistema-${index}`}
                    fill={["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#a855f7"][index % 5]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Actividad por unidad</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosPorUnidad}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="unidad" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Sectores más reportados</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosPorSector}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="sector" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#f59e0b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold">Resumen analítico</h3>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Total de eventos</p>
          <h3 className="mt-2 text-3xl font-semibold">{totalEventosSI}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Sistema dominante</p>
          <h3 className="mt-2 text-xl font-semibold">
            {datosPorSistema.length > 0 ? datosPorSistema[0].sistema : "N/A"}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Unidad más activa</p>
          <h3 className="mt-2 text-xl font-semibold">
            {datosPorUnidad.length > 0 ? datosPorUnidad[0].unidad : "N/A"}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Sector más reportado</p>
          <h3 className="mt-2 text-xl font-semibold">
            {datosPorSector.length > 0 ? datosPorSector[0].sector : "N/A"}
          </h3>
        </div>
      </div>
    </div>
  </div>
)}
{modulo === "sicttvm" && (
  <div className="space-y-6">
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-2xl font-semibold">
        Sistemas Integrados de Control de Tráfico y Vigilancia Marítima
      </h2>
      <p className="mt-2 text-slate-400">
        Registro estandarizado de información proveniente de los sistemas integrados.
      </p>
<div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
  <input
    type="date"
    value={filtroFecha}
    onChange={(e) => setFiltroFecha(e.target.value)}
    className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
  />

  <select
    value={filtroRiesgo}
    onChange={(e) => setFiltroRiesgo(e.target.value)}
    className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
  >
    <option value="">Todos los riesgos</option>
    <option value="Alto">Alto</option>
    <option value="Medio">Medio</option>
    <option value="Bajo">Bajo</option>
  </select>

  <input
    placeholder="Filtrar por sistema"
    value={filtroSistema}
    onChange={(e) => setFiltroSistema(e.target.value)}
    className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
  />
</div>
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <input
          type="date"
          value={formSI.fecha}
          onChange={(e) => setFormSI({ ...formSI, fecha: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          type="time"
          value={formSI.hora}
          onChange={(e) => setFormSI({ ...formSI, hora: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Sistema origen"
          value={formSI.sistema_origen}
          onChange={(e) => setFormSI({ ...formSI, sistema_origen: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Tipo de evento"
          value={formSI.tipo_evento}
          onChange={(e) => setFormSI({ ...formSI, tipo_evento: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Embarcación"
          value={formSI.embarcacion}
          onChange={(e) => setFormSI({ ...formSI, embarcacion: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Matrícula"
          value={formSI.matricula}
          onChange={(e) => setFormSI({ ...formSI, matricula: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Bandera"
          value={formSI.bandera}
          onChange={(e) => setFormSI({ ...formSI, bandera: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Latitud"
          value={formSI.lat}
          onChange={(e) => setFormSI({ ...formSI, lat: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Longitud"
          value={formSI.lng}
          onChange={(e) => setFormSI({ ...formSI, lng: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Sector"
          value={formSI.sector}
          onChange={(e) => setFormSI({ ...formSI, sector: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Nivel de riesgo"
          value={formSI.nivel_riesgo}
          onChange={(e) => setFormSI({ ...formSI, nivel_riesgo: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Unidad responsable"
          value={formSI.unidad_responsable}
          onChange={(e) => setFormSI({ ...formSI, unidad_responsable: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3"
        />

        <input
          placeholder="Resultado"
          value={formSI.resultado}
          onChange={(e) => setFormSI({ ...formSI, resultado: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 md:col-span-2 xl:col-span-1"
        />

        <textarea
          placeholder="Descripción"
          value={formSI.descripcion}
          onChange={(e) => setFormSI({ ...formSI, descripcion: e.target.value })}
          className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 md:col-span-2 xl:col-span-3 min-h-[110px]"
        />
      </div>

<div className="mt-5 flex flex-wrap gap-3">
  <button
    onClick={guardarRegistroSI}
    className="rounded-2xl bg-sky-600 hover:bg-sky-500 px-5 py-3 font-medium"
  >
    Guardar registro
  </button>

  <button
    onClick={exportarExcel}
    className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 font-medium"
  >
    Exportar a Excel
  </button>

  <label className="rounded-2xl bg-amber-600 hover:bg-amber-500 px-5 py-3 font-medium cursor-pointer">
    Importar CSV
    <input
      type="file"
      accept=".csv"
      onChange={manejarArchivoImportado}
      className="hidden"
    />
  </label>

  <button
    onClick={importarRegistrosBD}
    className="rounded-2xl bg-purple-600 hover:bg-purple-500 px-5 py-3 font-medium"
  >
    Cargar a base de datos
  </button>

  <button
    onClick={limpiarFiltros}
    className="rounded-2xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-5 py-3 font-medium"
  >
    Limpiar filtros
  </button>
</div>
{registrosImportados.length > 0 && (
  <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 mt-6">
    <h3 className="text-xl font-semibold">Vista previa de importación</h3>
    <p className="mt-2 text-slate-400">
      Archivo: {archivoImportado?.name}
    </p>

    <div className="overflow-x-auto mt-4">
      <table className="w-full text-sm">
        <thead className="text-slate-400 border-b border-slate-800">
          <tr>
            {Object.keys(registrosImportados[0]).map((col) => (
              <th key={col} className="text-left py-3 pr-4">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {registrosImportados.slice(0, 10).map((fila, i) => (
            <tr key={i} className="border-b border-slate-800/60">
              {Object.values(fila).map((valor, j) => (
                <td key={j} className="py-3 pr-4">
                  {valor}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
    </div>

    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold">Registros almacenados</h3>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-sm">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="text-left py-3 pr-4">Fecha</th>
              <th className="text-left py-3 pr-4">Hora</th>
              <th className="text-left py-3 pr-4">Sistema</th>
              <th className="text-left py-3 pr-4">Evento</th>
              <th className="text-left py-3 pr-4">Embarcación</th>
              <th className="text-left py-3 pr-4">Sector</th>
              <th className="text-left py-3 pr-4">Riesgo</th>
              <th className="text-left py-3">Unidad</th>
            </tr>
          </thead>
          <tbody>
            {registrosSIFiltrados.map((r) => (
              <tr
  key={r.id}
  className={`border-b border-slate-800/60 ${
    (r.nivel_riesgo || "").toLowerCase() === "alto"
      ? "bg-red-950/20"
      : (r.nivel_riesgo || "").toLowerCase() === "medio"
      ? "bg-amber-950/10"
      : ""
  }`}
>
                <td className="py-3 pr-4">{r.fecha}</td>
                <td className="py-3 pr-4">{r.hora}</td>
                <td className="py-3 pr-4">{r.sistema_origen}</td>
                <td className="py-3 pr-4">{r.tipo_evento}</td>
                <td className="py-3 pr-4">{r.embarcacion}</td>
                <td className="py-3 pr-4">{r.sector}</td>
                <td className="py-3 pr-4">{r.nivel_riesgo}</td>
                <td className="py-3">{r.unidad_responsable}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}
{modulo === "alertas" && (
  <div className="space-y-6">
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-2xl font-semibold">Bandeja de Alertas</h2>
      <p className="mt-2 text-slate-400">
        Gestión operativa de alertas de riesgo alto con estado y responsable asignado.
      </p>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-4">
          <p className="text-sm text-red-300">Activas</p>
          <h3 className="mt-2 text-3xl font-semibold text-red-400">{totalAlertasActivas}</h3>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4">
          <p className="text-sm text-amber-300">Atendidas</p>
          <h3 className="mt-2 text-3xl font-semibold text-amber-400">{totalAlertasAtendidas}</h3>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4">
          <p className="text-sm text-emerald-300">Cerradas</p>
          <h3 className="mt-2 text-3xl font-semibold text-emerald-400">{totalAlertasCerradas}</h3>
        </div>
      </div>
    </div>

    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold">Alertas críticas</h3>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-sm">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="text-left py-3 pr-4">Fecha</th>
              <th className="text-left py-3 pr-4">Hora</th>
              <th className="text-left py-3 pr-4">Evento</th>
              <th className="text-left py-3 pr-4">Sector</th>
              <th className="text-left py-3 pr-4">Responsable</th>
              <th className="text-left py-3 pr-4">Estado</th>
              <th className="text-left py-3">Acción</th>
            </tr>
          </thead>
          <tbody>
            {alertasOperacionales.map((a) => (
              <tr key={a.id} className="border-b border-slate-800/60 bg-red-950/10">
                <td className="py-3 pr-4">{a.fecha}</td>
                <td className="py-3 pr-4">{a.hora}</td>
                <td className="py-3 pr-4">{a.tipo_evento}</td>
                <td className="py-3 pr-4">{a.sector}</td>

                <td className="py-3 pr-4">
                  <input
                    value={a.responsable}
                    onChange={(e) => cambiarResponsableAlerta(a.id, e.target.value)}
                    placeholder="Asignar responsable"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 w-full"
                  />
                </td>

                <td className="py-3 pr-4">
                  <select
                    value={a.estado}
                    onChange={(e) => cambiarEstadoAlerta(a.id, e.target.value)}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2"
                  >
                    <option value="Activa">Activa</option>
                    <option value="Atendida">Atendida</option>
                    <option value="Cerrada">Cerrada</option>
                  </select>
                </td>

                <td className="py-3">
                  <button
                    onClick={() => {
                      setEventoSeleccionado(a);
                      setPanelDetalleAbierto(true);
                    }}
                    className="rounded-xl bg-sky-600 hover:bg-sky-500 px-3 py-2"
                  >
                    Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}
{modulo === "estadistica" && (
  <div className="space-y-6">
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-2xl font-semibold">Estadística</h2>
      <p className="mt-2 text-slate-400">
        Resumen automático basado en los registros del módulo Sistemas Integrados.
      </p>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Eventos registrados</p>
          <h3 className="text-3xl font-semibold mt-2">{totalEventosSI}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Riesgo alto</p>
          <h3 className="text-3xl font-semibold mt-2">{totalRiesgoAlto}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Riesgo medio</p>
          <h3 className="text-3xl font-semibold mt-2">{totalRiesgoMedio}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Riesgo bajo</p>
          <h3 className="text-3xl font-semibold mt-2">{totalRiesgoBajo}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Con resultado</p>
          <h3 className="text-3xl font-semibold mt-2">{totalConResultado}</h3>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Sin resultado</p>
          <h3 className="text-3xl font-semibold mt-2">{totalSinResultado}</h3>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Eventos y resultados</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosResumen}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="nombre" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="valor" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-xl font-semibold mb-4">Distribución por nivel de riesgo</h3>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={datosRiesgo}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {datosRiesgo.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={coloresRiesgo[index % coloresRiesgo.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
      <h3 className="text-xl font-semibold">Detalle estadístico de registros</h3>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-sm">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="text-left py-3 pr-4">Fecha</th>
              <th className="text-left py-3 pr-4">Hora</th>
              <th className="text-left py-3 pr-4">Sistema</th>
              <th className="text-left py-3 pr-4">Evento</th>
              <th className="text-left py-3 pr-4">Sector</th>
              <th className="text-left py-3 pr-4">Riesgo</th>
              <th className="text-left py-3">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {registrosSIFiltrados.map((r) => (
              <tr key={r.id} className="border-b border-slate-800/60">
                <td className="py-3 pr-4">{r.fecha}</td>
                <td className="py-3 pr-4">{r.hora}</td>
                <td className="py-3 pr-4">{r.sistema_origen}</td>
                <td className="py-3 pr-4">{r.tipo_evento}</td>
                <td className="py-3 pr-4">{r.sector}</td>
                <td className="py-3 pr-4">{r.nivel_riesgo}</td>
                <td className="py-3">{r.resultado || "Pendiente"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}

            {modulo === "unidades" && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                <h2 className="text-2xl font-semibold">Gestión de unidades</h2>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="text-left py-3 pr-4">Unidad</th>
                        <th className="text-left py-3 pr-4">Zona</th>
                        <th className="text-left py-3 pr-4">Tipo</th>
                        <th className="text-left py-3 pr-4">Comandante</th>
                        <th className="text-left py-3">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unidadesFiltradas.map((u) => (
                        <tr key={u.id} className="border-b border-slate-800/60">
                          <td className="py-3 pr-4">{u.nombre}</td>
                          <td className="py-3 pr-4">{u.zona}</td>
                          <td className="py-3 pr-4">{u.tipo}</td>
                          <td className="py-3 pr-4">{u.comandante}</td>
                          <td className="py-3">{renderEstado(u.estado)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {modulo === "buques" && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                <h2 className="text-2xl font-semibold">Cruce de información de buques</h2>
                <div className="mt-5 grid gap-3">
                  {buquesFiltrados.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium">{b.nombre}</p>
                        <p className="text-sm text-slate-400">
                          {b.bandera} · {b.categoria}
                        </p>
                      </div>
                      <div className="text-sm text-slate-300">Destino: {b.destino}</div>
                      {renderEstado(b.estado === "Normal" ? "Operativa" : b.estado)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modulo === "amenazas" && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                  <h2 className="text-2xl font-semibold">Amenazas y eventos</h2>
                  <div className="mt-5 space-y-3">
                    {amenazasFiltradas.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-2xl border border-slate-800 bg-slate-950 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium">{a.titulo}</p>
                          {renderNivel(a.nivel)}
                        </div>
                        <p className="mt-2 text-sm text-slate-400">
                          Sector: {a.sector}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Hora: {a.hora}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                  <h2 className="text-2xl font-semibold">Ruta de posible amenaza</h2>

                  <div className="mt-5 h-[420px] overflow-hidden rounded-3xl border border-slate-800">
                    <MapContainer
                      center={[10.7, -75.2]}
                      zoom={7}
                      scrollWheelZoom={true}
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      <Polyline positions={rutaAmenaza} />

                      {amenazas
                        .filter((a) => a.lat !== null && a.lng !== null && a.lat !== undefined && a.lng !== undefined)
                        .map((a) => (
                          <Marker
  key={a.id}
  position={[a.lat, a.lng]}
  icon={
    (a.nivel || "").toLowerCase() === "alta"
      ? iconoRojo
      : (a.nivel || "").toLowerCase() === "media"
      ? iconoAmarillo
      : iconoVerde
  }
>
                            <Popup>{a.titulo}</Popup>
                          </Marker>
                        ))}
                    </MapContainer>
                  </div>
                </div>
              </div>
            )}

            {modulo === "mapa" && (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
                <h2 className="text-2xl font-semibold">Mapa marítimo</h2>
<div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarUnidadesMapa}
      onChange={() => setMostrarUnidadesMapa(!mostrarUnidadesMapa)}
    />
    Mostrar unidades
  </label>

  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarBuquesMapa}
      onChange={() => setMostrarBuquesMapa(!mostrarBuquesMapa)}
    />
    Mostrar buques
  </label>

  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarEventosMapa}
      onChange={() => setMostrarEventosMapa(!mostrarEventosMapa)}
    />
    Mostrar eventos
  </label>
</div>
<div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarRiesgoAlto}
      onChange={() => setMostrarRiesgoAlto(!mostrarRiesgoAlto)}
    />
    Mostrar riesgo alto
  </label>

  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarRiesgoMedio}
      onChange={() => setMostrarRiesgoMedio(!mostrarRiesgoMedio)}
    />
    Mostrar riesgo medio
  </label>

  <label className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 flex items-center gap-3">
    <input
      type="checkbox"
      checked={mostrarRiesgoBajo}
      onChange={() => setMostrarRiesgoBajo(!mostrarRiesgoBajo)}
    />
    Mostrar riesgo bajo
  </label>
</div>
                <div className="mt-5 h-[520px] overflow-hidden rounded-3xl border border-slate-800">
                  <MapContainer
  center={[10.7, -75.2]}
  zoom={7}
  scrollWheelZoom={true}
  className="h-full w-full"
>
  <LayersControl position="topright">
    <LayersControl.BaseLayer checked name="Modo Día">
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
    </LayersControl.BaseLayer>

    <LayersControl.BaseLayer name="Modo Noche">
      <TileLayer
        attribution="&copy; CARTO"
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
    </LayersControl.BaseLayer>

    <LayersControl.BaseLayer name="Satélite">
      <TileLayer
        attribution="&copy; Esri"
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      />
    </LayersControl.BaseLayer>
  </LayersControl>

{posiciones.map((item, i) => (
  <Marker
    key={i}
    position={item.coords}
    icon={obtenerIcono(item)}
    eventHandlers={{
      click: () => {
        if (item.tipo === "Evento" && item.detalle) {
          setEventoSeleccionado(item.detalle);
          setPanelDetalleAbierto(true);
        }
      },
    }}
  >
    <Popup>
      <strong>{item.nombre}</strong>
      <br />
      Tipo: {item.tipo}
      <br />
      Nivel: {item.nivel || "N/A"}
    </Popup>
  </Marker>
))}

  <Polyline positions={rutaAmenaza} />
</MapContainer>
                </div>
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
    🔵 Unidades / Buques
  </div>
  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
    🔴 Evento alto
  </div>
  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
    🟡 Evento medio
  </div>
  <div className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3">
    🟢 Evento bajo
  </div>
{panelDetalleAbierto && eventoSeleccionado && (
  <div className="fixed top-0 right-0 h-full w-[380px] bg-slate-950 border-l border-slate-800 z-50 p-5 overflow-y-auto shadow-2xl">
    
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold">Detalle del evento</h3>
      <button
        onClick={() => {
          setPanelDetalleAbierto(false);
          setEventoSeleccionado(null);
        }}
        className="text-sm bg-slate-800 px-3 py-1 rounded-lg hover:bg-slate-700"
      >
        Cerrar
      </button>
    </div>

    <div className="mt-5 space-y-4 text-sm">

      <div>
        <span className="text-slate-400">Fecha:</span>
        <p>{eventoSeleccionado.fecha}</p>
      </div>

      <div>
        <span className="text-slate-400">Hora:</span>
        <p>{eventoSeleccionado.hora}</p>
      </div>

      <div>
        <span className="text-slate-400">Sistema:</span>
        <p>{eventoSeleccionado.sistema_origen}</p>
      </div>

      <div>
        <span className="text-slate-400">Evento:</span>
        <p>{eventoSeleccionado.tipo_evento}</p>
      </div>

      <div>
        <span className="text-slate-400">Embarcación:</span>
        <p>{eventoSeleccionado.embarcacion}</p>
      </div>

      <div>
        <span className="text-slate-400">Matrícula:</span>
        <p>{eventoSeleccionado.matricula}</p>
      </div>

      <div>
        <span className="text-slate-400">Bandera:</span>
        <p>{eventoSeleccionado.bandera}</p>
      </div>

      <div>
        <span className="text-slate-400">Sector:</span>
        <p>{eventoSeleccionado.sector}</p>
      </div>

      <div>
        <span className="text-slate-400">Nivel de riesgo:</span>
        <p className="font-semibold">
          {eventoSeleccionado.nivel_riesgo}
        </p>
      </div>

      <div>
        <span className="text-slate-400">Unidad:</span>
        <p>{eventoSeleccionado.unidad_responsable}</p>
      </div>

      <div>
        <span className="text-slate-400">Descripción:</span>
        <p>{eventoSeleccionado.descripcion}</p>
      </div>

      <div>
        <span className="text-slate-400">Resultado:</span>
        <p>{eventoSeleccionado.resultado || "Pendiente"}</p>
      </div>

    </div>
  </div>
)}
</div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
    
  );
}