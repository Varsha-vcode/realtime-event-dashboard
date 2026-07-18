// Get input elements
const username = document.getElementById("username");
const password = document.getElementById("password");
const message = document.getElementById("message");

function login() {
    // Clear previous message
    message.innerText = "";

    // Validation
    if (!username.value || !password.value) {
        message.innerText = "Please enter both username and password";
        return;
    }

    fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: username.value,
            password: password.value
        })
    })
    .then(res => {
        if (res.ok) {
            // Login successful, redirect to dashboard
            window.location.href = "dashboard.html";
        } else if (res.status === 401) {
            message.innerText = "Invalid Credentials";
        } else {
            message.innerText = "Something went wrong. Try again.";
        }
    })
    .catch(err => {
        message.innerText = "Server error, try again later";
        console.error(err);
    });
}