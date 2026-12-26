// JavaScript file for dashboard page.

async function getData(url) {
    let response = await fetch(url);
    return await response.json();
}

// Show logged-in user's name.
async function loadUser() {
    let result = await getData("/api/me");
    let badge = document.getElementById("userBadge");

    if (result.user) {
        badge.textContent = result.user.name;
    } else {
        badge.textContent = "Guest";
    }
}

// Show total donors, available donors and requests.
async function loadStats() {
    let result = await getData("/api/stats");

    document.getElementById("total").textContent = result.total;
    document.getElementById("available").textContent = result.available;
    document.getElementById("requests").textContent = result.requests;
}

// Search donors using blood group, city and name.
async function render() {
    let blood = document.getElementById("bloodFilter").value;
    let city = document.getElementById("cityFilter").value;
    let keyword = document.getElementById("keyword").value;

    let url = "/api/donors?blood=" + encodeURIComponent(blood) +
              "&city=" + encodeURIComponent(city) +
              "&keyword=" + encodeURIComponent(keyword);

    let donors = await getData(url);
    let donorBox = document.getElementById("donors");
    let info = document.getElementById("info");

    donorBox.innerHTML = "";

    if (donors.length === 0) {
        info.textContent = "No donor found.";
        return;
    }

    info.textContent = donors.length + " donor found.";

    donors.forEach(function (donor) {
        let card = document.createElement("div");
        card.className = "donor-card";

        let name = document.createElement("h3");
        name.textContent = donor.name;

        let bloodCity = document.createElement("p");
        bloodCity.textContent = donor.blood + " - " + donor.city;

        let address = document.createElement("p");
        address.textContent = donor.address;

        let phone = document.createElement("p");
        phone.textContent = "Phone: " + donor.phone;

        card.appendChild(name);
        card.appendChild(bloodCity);
        card.appendChild(address);
        card.appendChild(phone);

        donorBox.appendChild(card);
    });
}

// Show all blood requests.
async function loadRequests() {
    let requests = await getData("/api/requests");
    let list = document.getElementById("requestList");

    list.innerHTML = "";

    if (requests.length === 0) {
        list.textContent = "No request found.";
        return;
    }

    requests.forEach(function (item) {
        let row = document.createElement("div");
        row.className = "request-item";

        let title = document.createElement("h3");
        title.textContent = item.patient + " - " + item.blood;

        let details = document.createElement("p");
        details.textContent = item.hospital + ", " + item.city +
            " | Units: " + item.units + " | " + item.status;

        row.appendChild(title);
        row.appendChild(details);
        list.appendChild(row);
    });
}

// Save a new blood request.
let requestForm = document.getElementById("requestForm");

if (requestForm) {
    requestForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let formData = {
            patient: document.getElementById("patient").value,
            group: document.getElementById("group").value,
            hospital: document.getElementById("hospital").value,
            city: document.getElementById("rCity").value,
            units: document.getElementById("units").value
        };

        let response = await fetch("/api/requests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        });

        let result = await response.json();
        alert(result.message);

        if (response.ok) {
            requestForm.reset();
            loadRequests();
            loadStats();
        }
    });
}

// Logout user.
async function logout() {
    await fetch("/api/logout", {
        method: "POST"
    });

    window.location.href = "index.html";
}

// Run these functions when dashboard opens.
if (document.getElementById("donors")) {
    loadUser();
    loadStats();
    render();
    loadRequests();
}
