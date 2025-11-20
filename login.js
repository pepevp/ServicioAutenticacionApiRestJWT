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

    if (!response.ok) {
        errorMsg.textContent = "Usuario o contraseña incorrectos";
        return;
    }

    const data = await response.json();

    localStorage.setItem("token", data.token);

    window.location.href = "bienvenida.html";
});
