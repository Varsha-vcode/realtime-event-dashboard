// Initialize Socket.IO
const socket = io();

// Elements
const createBtn = document.getElementById("createBtn");
const eventName = document.getElementById("eventName");
const eventDate = document.getElementById("eventDate");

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

// ---------------- FILL EVENT NAME ON CLICK ----------------
const regularEventCards = document.querySelectorAll(".event-card");

regularEventCards.forEach(card => {
    card.addEventListener("click", () => {
        const title = card.querySelector("h4").innerText;
        eventName.value = title; // fill the event name
        showToast(`Event name set to "${title}"`, "success");
    });
});

// ---------------- CREATE EVENT ----------------
createBtn.addEventListener("click", () => {
    if (!eventName.value || !eventDate.value) {
        showToast("Please fill both Event Name and Date", "warning");
        return;
    }

    const eventData = {
        event_name: eventName.value,
        event_date: eventDate.value
    };

    fetch("/create-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            // Clear date only (keep the name if user wants to create multiple events of same type)
            eventDate.value = "";
            showToast(`Event "${eventName.value}" created successfully`, "success");
        } else {
            showToast("Error creating event. Try again.", "error");
        }
    })
    .catch(err => {
        console.error(err);
        showToast("Server error. Try again later.", "error");
    });
});