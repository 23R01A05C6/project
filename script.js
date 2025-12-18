let currentUser = null;

/* ---------- UI FUNCTIONS ---------- */
function showLoginForm() {
    document.getElementById("login-form").style.display = "block";
    document.getElementById("register-form").style.display = "none";
}

function showRegisterForm() {
    document.getElementById("register-form").style.display = "block";
    document.getElementById("login-form").style.display = "none";
}

function logout() {
    currentUser = null;
    location.reload();
}

/* ---------- LOGIN ---------- */
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const u = document.getElementById("username").value;
    const p = document.getElementById("password").value;

    const user = users.find(x => x.username === u && x.password === p);
    if (user) {
        currentUser = u;
        showDashboard();
    } else {
        alert("Invalid credentials");
    }
});

/* ---------- REGISTER ---------- */
document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const u = document.getElementById("reg-username").value;
    const p = document.getElementById("reg-password").value;

    if (users.some(x => x.username === u)) {
        alert("User already exists");
        return;
    }

    users.push({ username: u, password: p });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registration successful");
    showLoginForm();
});

/* ---------- DASHBOARD ---------- */
function showDashboard() {
    document.querySelectorAll(
        "#resource-form,#request-resource-form,#available-items,#requested-items,#notifications,#history,#booked-items,#logoutBtn"
    ).forEach(el => el.style.display = "block");

    document.getElementById("login-form").style.display = "none";
    document.getElementById("register-form").style.display = "none";

    loadAvailableItems();
    loadRequestedItems();
    loadNotifications();
    loadBookedItems();
}

/* ---------- ADD RESOURCE ---------- */
document.getElementById("addResourceForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const resources = JSON.parse(localStorage.getItem("resources")) || [];
    resources.push({
        itemName: itemName.value,
        quantity: quantity.value,
        address: address.value,
        owner: currentUser
    });
    localStorage.setItem("resources", JSON.stringify(resources));
    loadAvailableItems();
});

/* ---------- REQUEST RESOURCE ---------- */
document.getElementById("requestResourceForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const resources = JSON.parse(localStorage.getItem("resources")) || [];
    const item = resources.find(r => r.itemName === requestItemName.value);

    if (!item || item.quantity < requestQuantity.value) {
        alert("Item not available");
        return;
    }

    const notifications = JSON.parse(localStorage.getItem("notifications")) || [];
    notifications.push({
        itemName: requestItemName.value,
        quantity: requestQuantity.value,
        requestedBy: currentUser,
        owner: item.owner,
        bookingDate: bookingDate.value,
        returningDate: returningDate.value,
        status: "Pending"
    });

    localStorage.setItem("notifications", JSON.stringify(notifications));
    alert("Request sent");
});

/* ---------- LOADERS ---------- */
function loadAvailableItems() {
    const resources = JSON.parse(localStorage.getItem("resources")) || [];
    availableItemsList.innerHTML = resources.map(r =>
        `<div class="resource-option">
            <h4>${r.itemName}</h4>
            <p>Qty: ${r.quantity}</p>
            <p>Owner: ${r.owner}</p>
        </div>`
    ).join("");
}

function loadRequestedItems() {
    const notifications = JSON.parse(localStorage.getItem("notifications")) || [];
    requestedItemsList.innerHTML = notifications
        .filter(n => n.requestedBy === currentUser)
        .map(n =>
            `<div class="resource-option">
                <h4>${n.itemName}</h4>
                <p>Status: ${n.status}</p>
            </div>`
        ).join("");
}

function loadNotifications() {
    const notifications = JSON.parse(localStorage.getItem("notifications")) || [];
    notificationsList.innerHTML = notifications
        .filter(n => n.owner === currentUser && n.status === "Pending")
        .map((n, i) =>
            `<div class="notification">
                <h4>${n.itemName}</h4>
                <button onclick="updateStatus(${i},'Accepted')">Accept</button>
                <button onclick="updateStatus(${i},'Declined')">Decline</button>
            </div>`
        ).join("");
}

function updateStatus(i, status) {
    const notifications = JSON.parse(localStorage.getItem("notifications"));
    notifications[i].status = status;
    localStorage.setItem("notifications", JSON.stringify(notifications));
    loadNotifications();
}

function loadBookedItems() {
    const notifications = JSON.parse(localStorage.getItem("notifications")) || [];
    bookedItemsList.innerHTML = notifications
        .filter(n => n.status === "Accepted")
        .map(n =>
            `<div class="booked-item">
                <h4>${n.itemName}</h4>
                <p>Booked by: ${n.requestedBy}</p>
            </div>`
        ).join("");
}
