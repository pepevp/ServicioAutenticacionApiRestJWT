const form = document.getElementById("loginForm");
const errorMsg = document.getElementById("error");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const response = await fetch("http://localhost:3000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    if (response.status === 401) {
        errorMsg.textContent = "Usuario o contraseña incorrectos";
        return;
    }

    const data = await response.json();

    // Guardar el token en localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);

    // Redirigir
    window.location.href = "bienvenida.html";
});
