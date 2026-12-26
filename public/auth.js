// This file is used on signup, login and admin login pages.

function toggle(id) {
    let input = document.getElementById(id);

    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}

// Send form details to the backend.
async function sendForm(url, formData) {
    let response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
    });

    let result = await response.json();

    if (!response.ok) {
        throw new Error(result.message);
    }

    return result;
}

// Signup page
let signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let password = document.getElementById("password").value;
        let confirm = document.getElementById("confirm").value;

        let formData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            blood: document.getElementById("blood").value,
            city: document.getElementById("city").value,
            address: document.getElementById("address").value,
            password: password,
            confirm: confirm
        };

        try {
            let result = await sendForm("/api/signup", formData);
            alert(result.message);
            window.location.href = "dashboard.html";
        } catch (error) {
            alert(error.message);
        }
    });
}

// User login page
let loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let formData = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            let result = await sendForm("/api/login", formData);
            alert(result.message);
            window.location.href = "dashboard.html";
        } catch (error) {
            alert(error.message);
        }
    });
}

// Admin login page
let adminForm = document.getElementById("adminForm");

if (adminForm) {
    adminForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let formData = {
            email: document.getElementById("adminEmail").value,
            password: document.getElementById("adminPassword").value
        };

        try {
            let result = await sendForm("/api/admin-login", formData);
            alert(result.message);
            window.location.href = "dashboard.html";
        } catch (error) {
            alert(error.message);
        }
    });
}
