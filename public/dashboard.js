// JavaScript file for dashboard page.

async function getData(url) {
    let response = await fetch(url);
    if (!response.ok) throw new Error("Request failed");
    return await response.json();
}

// Show logged-in user's name.
async function loadUser() {
    let result = await getData("/api/me").catch(() => null);
    let badge = document.getElementById("userBadge");
    if (!result) { badge.textContent = "Unavailable"; return; }

    if (result.user) {
        badge.textContent = result.user.name;
    } else {
        badge.textContent = "Guest";
    }
}

// Show total donors, available donors and requests.
async function loadStats() {
    let result = await getData("/api/stats").catch(() => ({ total: "-", available: "-", requests: "-" }));

    document.getElementById("total").textContent = result.total;
    document.getElementById("available").textContent = result.available;
    document.getElementById("requests").textContent = result.requests;
}

// Search donors using blood group, city and name.
async function render() {
    let blood = document.getElementById("bloodFilter").value;
    let city = document.getElementById("cityFilter").value;
    let keyword = document.getElementById("keyword").value;
    let area = document.getElementById("areaFilter").value.trim();

    let url = "/api/donors?blood=" + encodeURIComponent(blood) +
              "&city=" + encodeURIComponent(city) +
              "&keyword=" + encodeURIComponent(keyword) +
              "&area=" + encodeURIComponent(area);

    let donors = await getData(url).catch(() => null);
    let donorBox = document.getElementById("donors");
    let info = document.getElementById("info");

    donorBox.innerHTML = "";
    if (!Array.isArray(donors)) { info.textContent = "Unable to load donors. Please try again."; return; }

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
    let requests = await getData("/api/requests").catch(() => null);
    let list = document.getElementById("requestList");

    list.innerHTML = "";
    if (!Array.isArray(requests)) { list.textContent = "Unable to load requests. Please try again."; return; }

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
        }).catch(() => null);
        if (!response) return alert("Unable to reach the server. Please try again.");

        let result = await response.json().catch(() => null);
        if (!result) return alert("Unexpected server response. Please try again.");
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


function openAreaMap() {
    const city = document.getElementById("cityFilter").value;
    const area = document.getElementById("areaFilter").value.trim();
    if (!city || !area) {
        document.getElementById("areaHint").textContent = "Select a city and enter an area first.";
        return;
    }
    const query = encodeURIComponent(area + ", " + city);
    window.open("https://www.google.com/maps/search/?api=1&query=" + query, "_blank", "noopener,noreferrer");
}

