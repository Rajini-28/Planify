
/* =========================================
   PLANIFY - SMART DAILY PLANNER
   JavaScript Functionality
========================================= */

// GET HTML ELEMENTS

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const taskName = document.getElementById("taskName");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const productivity = document.getElementById("productivity");

const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");

const currentDate = document.getElementById("currentDate");
const liveClock = document.getElementById("liveClock");

const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");


// APPLICATION DATA

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("planifyTasks")
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";
let editingTaskId = null;
let toastTimer;


// DATE HELPERS

function getLocalDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "No due date";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// ESCAPE USER INPUT

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// SAVE TASKS

function saveTasks() {
    try {
        localStorage.setItem(
            "planifyTasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        showToast("Unable to save tasks in this browser.");
    }
}


// SHOW NOTIFICATION

function showToast(message) {
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.add("show");

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// DISPLAY DATE

function updateDate() {
    const now = new Date();

    currentDate.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    liveClock.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

updateDate();

setInterval(updateDate, 1000);


// OPEN TASK MODAL

function openModal(task = null) {

    taskForm.reset();

    editingTaskId = task ? task.id : null;

    if (task) {
        modalTitle.textContent = "Edit Task";

        taskName.value = task.name;
        taskDescription.value = task.description || "";
        taskPriority.value = task.priority;
        taskDate.value = task.dueDate;

    } else {
        modalTitle.textContent = "Create New Task";

        taskPriority.value = "Medium";
        taskDate.value = getLocalDate();
    }

    taskModal.classList.add("show");

    setTimeout(() => taskName.focus(), 150);
}


// CLOSE MODAL

function hideModal() {
    taskModal.classList.remove("show");
    editingTaskId = null;
    taskForm.reset();
}


// OPEN ADD TASK

addTaskBtn.addEventListener("click", () => {
    openModal();
});


// CLOSE BUTTON

closeModal.addEventListener("click", hideModal);


// CLOSE WHEN CLICKING OUTSIDE

taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        hideModal();
    }
});


// ESCAPE KEY

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        hideModal();
        sidebar.classList.remove("open");
    }
});


// ADD OR EDIT TASK

taskForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = taskName.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDate.value;

    if (!name) {
        showToast("Please enter a task name!");
        return;
    }

    if (!dueDate) {
        showToast("Please select a due date!");
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {
            task.name = name;
            task.description = description;
            task.priority = priority;
            task.dueDate = dueDate;
        }

        showToast("Task updated successfully!");

    } else {

        const newTask = {
            id: Date.now(),
            name: name,
            description: description,
            priority: priority,
            dueDate: dueDate,
            completed: false,
            favorite: false
        };

        tasks.unshift(newTask);

        showToast("New task added successfully!");
    }

    saveTasks();
    renderTasks();
    hideModal();

});


// DISPLAY TASKS

function renderTasks() {

    let filteredTasks = [...tasks];

    // FILTER BY CATEGORY

    if (currentFilter === "pending") {
        filteredTasks = filteredTasks.filter(
            task => !task.completed
        );
    }

    else if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(
            task => task.completed
        );
    }

    else if (currentFilter === "today") {
        filteredTasks = filteredTasks.filter(
            task => task.dueDate === getLocalDate()
        );
    }

    else if (currentFilter === "favorites") {
        filteredTasks = filteredTasks.filter(
            task => task.favorite
        );
    }


    // SEARCH TASKS

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    if (searchText) {
        filteredTasks = filteredTasks.filter(task =>
            task.name.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText)
        );
    }


    // FILTER BY PRIORITY

    const selectedPriority = priorityFilter.value;

    if (selectedPriority !== "all") {
        filteredTasks = filteredTasks.filter(
            task => task.priority === selectedPriority
        );
    }


    // EMPTY STATE

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fa-solid fa-clipboard-list"></i>
                </div>

                <h3>No tasks found!</h3>

                <p>Add a new task or change your filters.</p>
            </div>
        `;

        updateStatistics();
        return;
    }


    // GENERATE TASK CARDS

    taskList.innerHTML = filteredTasks.map(task => {

        const safeName = escapeHTML(task.name);
        const safeDescription = escapeHTML(task.description);
        const safePriority = escapeHTML(task.priority);
        const safeDate = escapeHTML(formatDate(task.dueDate));

        return `
            <div class="task-item ${task.completed ? "completed" : ""}"
                 data-id="${task.id}">

                <input
                    type="checkbox"
                    class="task-checkbox"
                    data-action="toggle"
                    aria-label="Complete task"
                    ${task.completed ? "checked" : ""}
                >

                <div class="task-info">

                    <h3 class="task-title">${safeName}</h3>

                    ${task.description ? `
                        <p class="task-description">
                            ${safeDescription}
                        </p>
                    ` : ""}

                    <div class="task-meta">

                        <span class="priority ${safePriority}">
                            ${safePriority} Priority
                        </span>

                        <span>
                            <i class="fa-regular fa-calendar"></i>
                            ${safeDate}
                        </span>

                    </div>

                </div>

                <div class="task-actions">

                    <button
                        data-action="favorite"
                        title="Toggle favorite"
                        aria-label="Toggle favorite"
                    >
                        <i class="${task.favorite ?
                            "fa-solid fa-star" :
                            "fa-regular fa-star"}"
                            style="color:${task.favorite ? "#ffc857" : "inherit"}">
                        </i>
                    </button>

                    <button
                        data-action="edit"
                        title="Edit task"
                        aria-label="Edit task"
                    >
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button
                        data-action="delete"
                        title="Delete task"
                        aria-label="Delete task"
                    >
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>

            </div>
        `;

    }).join("");

    updateStatistics();
}


// TASK ACTIONS

taskList.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const taskElement = button.closest(".task-item");

    if (!taskElement) return;

    const taskId = Number(taskElement.dataset.id);

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) return;

    const action = button.dataset.action;


    // EDIT TASK

    if (action === "edit") {
        openModal(task);
    }


    // DELETE TASK

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        tasks = tasks.filter(
            item => item.id !== taskId
        );

        saveTasks();
        renderTasks();

        showToast("Task deleted successfully!");
    }


    // FAVORITE TASK

    else if (action === "favorite") {

        task.favorite = !task.favorite;

        saveTasks();
        renderTasks();

        showToast(
            task.favorite ?
            "Added to important tasks!" :
            "Removed from important tasks!"
        );
    }

});


// COMPLETE TASK

taskList.addEventListener("change", event => {

    if (!event.target.matches('[data-action="toggle"]')) {
        return;
    }

    const taskElement = event.target.closest(".task-item");

    if (!taskElement) return;

    const taskId = Number(taskElement.dataset.id);

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) return;

    task.completed = event.target.checked;

    saveTasks();
    renderTasks();

    showToast(
        task.completed ?
        "Great job! Task completed!" :
        "Task marked as pending."
    );

});


// UPDATE STATISTICS

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0 ?
        0 :
        Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
    productivity.textContent = percentage + "%";

    progressFill.style.width = percentage + "%";

    progressLabel.textContent =
        percentage + "% Completed";
}


// SEARCH

searchInput.addEventListener("input", renderTasks);


// PRIORITY FILTER

priorityFilter.addEventListener("change", renderTasks);


// SIDEBAR FILTERS

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        currentFilter = link.dataset.filter;

        const headings = {
            all: "My Tasks",
            today: "Today's Tasks",
            pending: "Pending Tasks",
            completed: "Completed Tasks",
            favorites: "Important Tasks"
        };

        document.getElementById("taskHeading").textContent =
            headings[currentFilter] || "My Tasks";

        renderTasks();

        sidebar.classList.remove("open");
    });

});


// DARK AND LIGHT MODE

function applyTheme(theme) {

    const lightMode = theme === "light";

    document.body.classList.toggle(
        "light-theme",
        lightMode
    );

    themeToggle.innerHTML = lightMode
        ? '<i class="fa-solid fa-moon"></i><span>Dark Mode</span>'
        : '<i class="fa-solid fa-sun"></i><span>Light Mode</span>';
}

const savedTheme = localStorage.getItem("planifyTheme") || "dark";

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {

    const newTheme = document.body.classList.contains("light-theme")
        ? "dark"
        : "light";

    localStorage.setItem("planifyTheme", newTheme);

    applyTheme(newTheme);

    showToast(
        newTheme === "dark" ?
        "Dark mode enabled!" :
        "Light mode enabled!"
    );

});


// MOBILE SIDEBAR

menuToggle.addEventListener("click", () => {

    sidebar.classList.toggle("open");

});


// INITIALIZE WEBSITE

renderTasks();

console.log("Planify is running successfully! 💙");

// ==================================
// PLANIFY LOGIN & REGISTER
// ==================================

function showAuth(page) {
    document.getElementById("welcomeBox").hidden = page !== "welcome";
    document.getElementById("loginBox").hidden = page !== "login";
    document.getElementById("registerBox").hidden = page !== "register";
}

function registerUser() {
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;

    if (!name || !email || !password) {
        alert("Please fill all fields!");
        return;
    }

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    const users = JSON.parse(localStorage.getItem("planifyUsers") || "[]");

    if (users.some(user => user.email === email)) {
        alert("This email is already registered!");
        return;
    }

    users.push({ name, email, password });

    localStorage.setItem("planifyUsers", JSON.stringify(users));
    localStorage.setItem("planifyCurrentUser", email);

    openPlanifyDashboard();
}

function loginUser() {
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = JSON.parse(localStorage.getItem("planifyUsers") || "[]");

    const user = users.find(
        u => u.email === email && u.password === password
    );

    if (!user) {
        alert("Incorrect email or password!");
        return;
    }

    localStorage.setItem("planifyCurrentUser", email);
    openPlanifyDashboard();
}

function openPlanifyDashboard() {
    const email = localStorage.getItem("planifyCurrentUser");
    const users = JSON.parse(localStorage.getItem("planifyUsers") || "[]");
    const user = users.find(u => u.email === email);

    if (!user) return;

    document.getElementById("authScreen").style.display = "none";
    document.getElementById("userGreeting").textContent =
        "Welcome, " + user.name + "!";

    if (typeof renderTasks === "function") {
        renderTasks();
    }
}

function logoutUser() {
    localStorage.removeItem("planifyCurrentUser");
    document.getElementById("authScreen").style.display = "flex";
    showAuth("welcome");
}

// Check login when website opens
window.addEventListener("DOMContentLoaded", function () {
    if (localStorage.getItem("planifyCurrentUser")) {
        openPlanifyDashboard();
    } else {
        showAuth("welcome");
    }
});

