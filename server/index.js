const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 4000;
const SECRET = "guardacostas_secret_2026";
function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "Token requerido" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token inválido" });
  }
}

function verificarRol(rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: "Acceso denegado" });
    }
    next();
  };
}
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./guardacostas.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT UNIQUE,
      password TEXT,
      rol TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS unidades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT,
      zona TEXT,
      tipo TEXT,
      estado TEXT,
      comandante TEXT,
      lat REAL,
      lng REAL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS buques (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT,
      bandera TEXT,
      destino TEXT,
      estado TEXT,
      categoria TEXT,
      lat REAL,
      lng REAL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS amenazas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT,
      sector TEXT,
      nivel TEXT,
      hora TEXT,
      lat REAL,
      lng REAL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS sistemas_integrados (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT,
      hora TEXT,
      sistema_origen TEXT,
      tipo_evento TEXT,
      embarcacion TEXT,
      matricula TEXT,
      bandera TEXT,
      lat REAL,
      lng REAL,
      sector TEXT,
      nivel_riesgo TEXT,
      descripcion TEXT,
      unidad_responsable TEXT,
      resultado TEXT
    )
  `);

  const passwordHash = bcrypt.hashSync("123456", 10);

  db.run(
    `INSERT OR IGNORE INTO usuarios (usuario, password, rol) VALUES (?, ?, ?)`,
    ["admin", passwordHash, "administrador"]
  );

  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [1, "EGUCA", "Cartagena", "Estación de Guardacostas", "Operativa", "Asignado", 10.391, -75.479]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [2, "EGBAR", "Barranquilla", "Estación de Guardacostas", "Operativa", "Asignado", 11.004, -74.807]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [3, "EGSAM", "Santa Marta", "Estación de Guardacostas", "Operativa", "Asignado", 11.241, -74.211]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [4, "EVIPE", "Providencia", "Estación de Vigilancia", "Operativa", "Asignado", 13.356, -81.358]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [5, "EGURA", "Urabá", "Estación de Guardacostas", "Operativa", "Asignado", 8.094, -76.728]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [6, "EGSAI", "San Andrés", "Estación de Guardacostas", "Operativa", "Asignado", 12.584, -81.700]
  );
  db.run(
    `INSERT OR IGNORE INTO unidades VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [7, "EGCOV", "Coveñas", "Estación de Guardacostas", "Operativa", "Asignado", 9.402, -75.681]
  );

  db.run(
    `INSERT OR IGNORE INTO buques VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [1, "Mercury Star", "Panamá", "Cartagena", "Monitoreo", "Carga", 10.8, -75.1]
  );
  db.run(
    `INSERT OR IGNORE INTO buques VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [2, "Ocean Blue", "Liberia", "Barranquilla", "Normal", "Tanquero", 10.95, -74.95]
  );

  db.run(
    `INSERT OR IGNORE INTO amenazas VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [1, "Ruta no habitual", "Golfo de Urabá", "Alta", "08:14", 8.05, -76.75]
  );
  db.run(
    `INSERT OR IGNORE INTO amenazas VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [2, "AIS intermitente", "La Guajira", "Media", "09:42", 11.45, -72.9]
  );
});

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Token requerido" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
}

app.post("/api/login", (req, res) => {
  const { usuario, password } = req.body;

  db.get(`SELECT * FROM usuarios WHERE usuario = ?`, [usuario], (err, row) => {
    if (err) return res.status(500).json({ error: "Error del servidor" });
    if (!row) return res.status(401).json({ error: "Usuario no encontrado" });

    const ok = bcrypt.compareSync(password, row.password);
    if (!ok) return res.status(401).json({ error: "Contraseña incorrecta" });

    const token = jwt.sign(
      { id: row.id, usuario: row.usuario, rol: row.rol },
      SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      usuario: {
        id: row.id,
        usuario: row.usuario,
        rol: row.rol,
      },
    });
  });
});

app.get("/api/unidades", verificarToken, (req, res) => {
  db.all(`SELECT * FROM unidades`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error consultando unidades" });
    res.json(rows);
  });
});

app.get("/api/buques", verificarToken, (req, res) => {
  db.all(`SELECT * FROM buques`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error consultando buques" });
    res.json(rows);
  });
});

app.get("/api/amenazas", verificarToken, (req, res) => {
  db.all(`SELECT * FROM amenazas`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: "Error consultando amenazas" });
    res.json(rows);
  });
});

app.get("/api/sistemas-integrados", verificarToken, (req, res) => {
  db.all(
    `SELECT * FROM sistemas_integrados ORDER BY id DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "Error consultando registros" });
      res.json(rows);
    }
  );
});

app.post("/api/sistemas-integrados", verificarToken, (req, res) => {
  const {
    fecha,
    hora,
    sistema_origen,
    tipo_evento,
    embarcacion,
    matricula,
    bandera,
    lat,
    lng,
    sector,
    nivel_riesgo,
    descripcion,
    unidad_responsable,
    resultado,
  } = req.body;

  if (!fecha || !hora || !sistema_origen || !tipo_evento || !sector || !nivel_riesgo) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  db.run(
    `INSERT INTO sistemas_integrados (
      fecha, hora, sistema_origen, tipo_evento, embarcacion, matricula, bandera,
      lat, lng, sector, nivel_riesgo, descripcion, unidad_responsable, resultado
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      fecha,
      hora,
      sistema_origen,
      tipo_evento,
      embarcacion || "",
      matricula || "",
      bandera || "",
      lat || null,
      lng || null,
      sector,
      nivel_riesgo,
      descripcion || "",
      unidad_responsable || "",
      resultado || "",
    ],
    function (err) {
      if (err) return res.status(500).json({ error: "Error guardando registro" });

      res.json({
        ok: true,
        id: this.lastID,
        mensaje: "Registro guardado correctamente",
      });
    }
  );
});
app.post("/api/importar-sicttvm", verificarToken, verificarRol(["admin", "operador"]), (req, res) => {
  const registros = req.body;

  if (!Array.isArray(registros) || registros.length === 0) {
    return res.status(400).json({ error: "No hay datos para importar" });
  }

  const stmt = db.prepare(`
    INSERT INTO sistemas_integrados (
      fecha, hora, sistema_origen, tipo_evento, embarcacion,
      matricula, bandera, lat, lng, sector, nivel_riesgo,
      descripcion, unidad_responsable, resultado, estado_alerta
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let errores = 0;

  registros.forEach((r) => {
    try {
      stmt.run([
        r.fecha || "",
        r.hora || "",
        r.sistema_origen || "",
        r.tipo_evento || "",
        r.embarcacion || "",
        r.matricula || "",
        r.bandera || "",
        r.lat || null,
        r.lng || null,
        r.sector || "",
        r.nivel_riesgo || "",
        r.descripcion || "",
        r.unidad_responsable || "",
        r.resultado || "",
        r.estado_alerta || "Activa",
      ]);
    } catch (err) {
      errores++;
    }
  });

  stmt.finalize();

  res.json({
    ok: true,
    total: registros.length,
    errores,
    mensaje: "Importación completada",
  });
});
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});