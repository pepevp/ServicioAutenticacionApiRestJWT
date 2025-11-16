async function cargarDatos() {
    const token = localStorage.getItem("token");

    if (!token) {
        // No hay token → no tiene permisos
        window.location.href = "SinPermiso.html";
        return;
    }

    const response = await fetch("http://localhost:3000/api/welcome", {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    if (response.status === 403) {
        // Token incorrecto o expirado → sin permisos
        window.location.href = "SinPermiso.html";
        return;
    }

    const data = await response.json();

    document.getElementById("mensaje").textContent =
        "Hola " + data.username;

    document.getElementById("hora").textContent =
        "Hora actual: " + data.hora;

    document.getElementById("extra").textContent =
        data.mensaje;
}

// Cerrar sesión
document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "index.html";
});

cargarDatos();
