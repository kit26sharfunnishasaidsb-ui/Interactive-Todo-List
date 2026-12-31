
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const addButton = document.getElementById("addButton");
const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];
let currentFilter = "all";
let editingId = null;

// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

// Add or Edit Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (editingId !== null) {
        tasks = tasks.map(function(task) {
            if (task.id === editingId) {
                return {
                    ...task,
                    title: title,
                    priority: priorityInput.value,
                    dueDate: dueDateInput.value
                };
            }
            return task;
        });

        editingId = null;
        addButton.textContent = "+ Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            priority: priorityInput.value,
            dueDate: dueDateInput.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    renderTasks();
    taskForm.reset();
    priorityInput.value = "Medium";
});

// Display Tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(function(task) {
        const li = document.createElement("li");

        li.className = "task-item";
        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const date = document.createElement("p");
        date.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No due date";

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " Priority";

        details.appendChild(heading);
        details.appendChild(date);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "✏️ Edit";

        editButton.addEventListener("click", function() {
            taskInput.value = task.title;
            priorityInput.value = task.priority;
            dueDateInput.value = task.dueDate || "";

            editingId = task.id;
            addButton.textContent = "Update Task";

            taskInput.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "🗑 Delete";

        deleteButton.addEventListener("click", function() {
            if (confirm("Are you sure you want to delete this task?")) {
                tasks = tasks.filter(item => item.id !== task.id);

                if (editingId === task.id) {
                    editingId = null;
                    taskForm.reset();
                    addButton.textContent = "+ Add Task";
                }

                saveTasks();
                renderTasks();
            }
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(checkbox);
        li.appendChild(details);
        li.appendChild(priority);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    updateCounts();
}

// Update Task Counts
function updateCounts() {
    totalCount.textContent = tasks.length;

    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

// Filter Buttons
document.querySelectorAll(".filter").forEach(function(button) {
    button.addEventListener("click", function() {
        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Dark Mode
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const darkMode = document.body.classList.contains("dark-mode");

    themeToggle.textContent = darkMode ? "☀️" : "🌙";

    localStorage.setItem("todoTheme", darkMode ? "dark" : "light");
});

// Restore Theme
if (localStorage.getItem("todoTheme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️";
}

// Initial Display
renderTasks();
