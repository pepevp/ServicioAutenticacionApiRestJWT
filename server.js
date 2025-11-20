const express = require("express");
const path = require("path");
const crypto = require("crypto");
const cors = require("cors");

const app = express();
const SECRET_KEY = "mi_clave_secreta";

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

/* -------------------------
   BASE64URL
-------------------------- */

// Codificar a Base64URL
function base64UrlEncode(obj) {
    return Buffer.from(JSON.stringify(obj))
        .toString("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
}

// Decodificar desde Base64URL
function base64UrlDecode(str) {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(str, "base64").toString());
}

/* -------------------------
   GENERAR JWT MANUAL
-------------------------- */

function generarJWT(payload) {
    const header = { alg: "HS256", typ: "JWT" };

    const encodedHeader = base64UrlEncode(header);
    const encodedPayload = base64UrlEncode(payload);

    const firma = crypto
        .createHmac("sha256", SECRET_KEY)
        .update(encodedHeader + "." + encodedPayload)
        .digest("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

    return `${encodedHeader}.${encodedPayload}.${firma}`;
}

/* -------------------------
   VERIFICAR JWT MANUAL
-------------------------- */

function verificarJWT(token) {
    const partes = token.split(".");
    if (partes.length !== 3) return { valid: false, error: "Formato inválido" };

    const [header, payload, firma] = partes;

    const firmaEsperada = crypto
        .createHmac("sha256", SECRET_KEY)
        .update(header + "." + payload)
        .digest("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

    if (firma !== firmaEsperada) {
        return { valid: false, error: "Firma inválida" };
    }

    const data = base64UrlDecode(payload);

    if (data.exp < Math.floor(Date.now() / 1000)) {
        return { valid: false, error: "Token expirado" };
    }

    return { valid: true, payload: data };
}

/* -------------------------
   USUARIOS SIMULADOS
-------------------------- */

const usuarios = [
    { username: "Carlos", password: "1111" },
    { username: "Pepe", password: "2222" }
];

/* -------------------------
   LOGIN
-------------------------- */

app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    const user = usuarios.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    // Payload del JWT
    const payload = {
        username: user.username,
        rol: "usuario",
        exp: Math.floor(Date.now() / 1000) + 3600 // expira en 1h
    };

    const token = generarJWT(payload);

    res.json({ message: "Login correcto", token });
});

/* -------------------------
   RUTA PROTEGIDA
-------------------------- */

app.get("/api/welcome", (req, res) => {
    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(403).json({ error: "Token faltante" });
    }

    const token = auth.split(" ")[1];

    const validacion = verificarJWT(token);

    if (!validacion.valid) {
        return res.status(403).json({ error: validacion.error });
    }

    const data = validacion.payload;

    res.json({
        username: data.username,
        rol: data.rol,
        hora: new Date().toLocaleTimeString(),
        mensaje: "Bienvenido a la zona segura con JWT manual"
    });
});

/* -------------------------
   INICIAR SERVIDOR
-------------------------- */

app.listen(3000, () => {
    console.log("Servidor funcionando en http://localhost:3000");
});
