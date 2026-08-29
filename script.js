let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";


// Get elements

const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");

const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const clearBtn = document.getElementById("clearBtn");

const themeBtn = document.getElementById("themeBtn");


// Display tasks

function displayTasks() {

    taskList.innerHTML = "";

    let searchText = searchInput.value.toLowerCase();

    let filteredTasks = tasks.filter(task => {

        let matchesSearch =
            task.text.toLowerCase().includes(searchText);

        let matchesFilter = true;

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;

    });


    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <p style="text-align:center; padding:30px; color:#777;">
                No tasks found.
            </p>
        `;

        updateStats();
        return;
    }


    filteredTasks.forEach(task => {

        const originalIndex = tasks.indexOf(task);

        const div = document.createElement("div");

        div.className = "task";

        if (task.completed) {
            div.classList.add("completed");
        }


        div.innerHTML = `

            <div class="task-info">

                <div class="task-title">
                    ${escapeHTML(task.text)}
                </div>

                <div class="task-details">

                    📂 ${task.category}

                    ${task.date ? ` | 📅 ${task.date}` : ""}

                    <span class="priority ${task.priority.toLowerCase()}">
                        ${task.priority}
                    </span>

                </div>

            </div>


            <div class="task-actions">

                <button
                    class="complete-btn"
                    onclick="completeTask(${originalIndex})">
                    ✓
                </button>

                <button
                    class="edit-btn"
                    onclick="editTask(${originalIndex})">
                    ✏️
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${originalIndex})">
                    🗑️
                </button>

            </div>
        `;


        taskList.appendChild(div);

    });


    updateStats();
}


// Add task

function addTask() {

    const text = taskInput.value.trim();

    if (text === "") {

        alert("Please enter a task.");

        return;
    }


    const newTask = {

        text: text,

        category: categoryInput.value,

        priority: priorityInput.value,

        date: dateInput.value,

        completed: false

    };


    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    dateInput.value = "";

    displayTasks();
}


// Complete task

function completeTask(index) {

    tasks[index].completed =
        !tasks[index].completed;

    saveTasks();

    displayTasks();
}


// Delete task

function deleteTask(index) {

    if (confirm("Delete this task?")) {

        tasks.splice(index, 1);

        saveTasks();

        displayTasks();
    }
}


// Edit task

function editTask(index) {

    const newText =
        prompt("Edit your task:", tasks[index].text);

    if (newText !== null && newText.trim() !== "") {

        tasks[index].text = newText.trim();

        saveTasks();

        displayTasks();
    }
}


// Clear all

function clearTasks() {

    if (tasks.length === 0) {

        return;
    }


    if (confirm("Are you sure you want to delete all tasks?")) {

        tasks = [];

        saveTasks();

        displayTasks();
    }
}


// Save tasks

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}


// Statistics

function updateStats() {

    const total = tasks.length;

    const completed =
        tasks.filter(task => task.completed).length;

    const pending =
        total - completed;


    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;
}


// Search

searchInput.addEventListener(
    "input",
    displayTasks
);


// Add button

addBtn.addEventListener(
    "click",
    addTask
);


// Enter key

taskInput.addEventListener(
    "keypress",
    function(event) {

        if (event.key === "Enter") {

            addTask();

        }

    }
);


// Filters

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", function() {

        document
            .querySelectorAll(".filter")
            .forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        displayTasks();

    });

});


// Clear button

clearBtn.addEventListener(
    "click",
    clearTasks
);


// Dark mode

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️";

        localStorage.setItem("theme", "dark");

    } else {

        themeBtn.textContent = "🌙";

        localStorage.setItem("theme", "light");

    }

});


// Load saved theme

if (localStorage.getItem("theme") === "dark") {

    document.body.classList.add("dark");

    themeBtn.textContent = "☀️";
}


// Security helper

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// Start application

displayTasks();