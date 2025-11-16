const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
const SECRET = "MiClaveSuperSecreta";

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // sirve todos los archivos de la raíz (HTML, JS)

// Ruta raíz → index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Usuarios simulados
const usuarios = [
  { username: "Carlos", password: "1111" },
  { username: "Pepe", password: "2222" }
];

// -------- LOGIN (POST /api/login) --------
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = usuarios.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Credenciales incorrectas" });
  }

  // Generar token JWT
  const token = jwt.sign({ username }, SECRET, { expiresIn: "2h" });

  res.json({ message: "Login correcto", token, username });
});

// -------- WELCOME (GET /api/welcome) --------
app.get("/api/welcome", (req, res) => {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Token inválido o faltante" });
  }

  const token = auth.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);

    return res.json({
      username: decoded.username,
      hora: new Date().toLocaleTimeString(),
      mensaje: "Bienvenido a la zona segura con JWT"
    });
  } catch (err) {
    return res.status(403).json({ error: "Token inválido" });
  }
});

// Iniciar servidor
app.listen(3000, () => console.log("API escuchando en http://localhost:3000"));
