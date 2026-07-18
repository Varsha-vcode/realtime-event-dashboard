// Connect to Socket.IO
const socket = io();

// Elements
const eventsDiv = document.getElementById("events");

// ---------------- TOAST FUNCTION ----------------
function showToast(message, type="success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ---------------- FORMAT DATE WITHOUT SECONDS ----------------
function formatDateWithoutSeconds(dateString) {
    if (!dateString) return "No Date";
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
}

// ---------------- LOAD EVENTS ----------------
function loadEvents() {
    fetch("/get-events")
        .then(res => res.json())
        .then(data => {
            eventsDiv.innerHTML = "";

            data.forEach(event => {
                const div = document.createElement("div");
                div.className = "event";
                div.id = `event-${event.id}`;

                const formattedDate = formatDateWithoutSeconds(event.event_date);

                div.innerHTML = `
                    <h3>${event.event_name}</h3>
                    <p><strong>Date:</strong> ${formattedDate}</p>

                    <p>
                        <strong>Status:</strong>
                        <select id="select-${event.id}">
                            <option value="Scheduled" ${event.event_status === "Scheduled" ? "selected" : ""}>Scheduled</option>
                            <option value="Ongoing" ${event.event_status === "Ongoing" ? "selected" : ""}>Ongoing</option>
                            <option value="Completed" ${event.event_status === "Completed" ? "selected" : ""}>Completed</option>
                        </select>
                        <button onclick="updateStatus(${event.id})">Update</button>
                    </p>

                    <button onclick="deleteEvent(${event.id})">Delete Event</button>
                `;

                eventsDiv.appendChild(div);
            });
        })
        .catch(err => showToast("Failed to load events", "error"));
}

// ---------------- UPDATE STATUS ----------------
function updateStatus(id) {
    const select = document.getElementById(`select-${id}`);
    const newStatus = select.value;

    fetch("/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showToast(`Status updated to "${newStatus}"`, "success");
        } else {
            showToast("Failed to update status", "error");
        }
    })
    .catch(() => showToast("Server error. Try again later.", "error"));
}

// ---------------- DELETE EVENT ----------------
function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event?")) return;

    fetch("/delete-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showToast("Event deleted successfully", "success");
            const eventDiv = document.getElementById(`event-${id}`);
            if (eventDiv) eventDiv.remove();
        } else {
            showToast(data.message || "Error deleting event", "error");
        }
    })
    .catch(() => showToast("Server error. Try again later.", "error"));
}

// ---------------- SOCKET.IO REAL-TIME UPDATES ----------------
socket.on("statusUpdated", data => {
    const select = document.getElementById(`select-${data.id}`);
    if (select) {
        select.value = data.status;
        showToast(`Status updated: ${data.status}`, "success");
    }
});

socket.on("eventDeleted", data => {
    const eventDiv = document.getElementById(`event-${data.id}`);
    if (eventDiv) {
        eventDiv.remove();
        showToast("An event was deleted", "warning");
    }
});

socket.on("new-event", event => {
    // Reload events to include the new one
    loadEvents();
    showToast(`New event added: ${event.event_name}`, "success");
});

// ---------------- INITIAL LOAD ----------------
loadEvents();