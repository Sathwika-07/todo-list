let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";


// Elements

const taskInput =
    document.getElementById("taskInput");

const categoryInput =
    document.getElementById("categoryInput");

const priorityInput =
    document.getElementById("priorityInput");

const dateInput =
    document.getElementById("dateInput");

const addBtn =
    document.getElementById("addBtn");

const taskList =
    document.getElementById("taskList");

const searchInput =
    document.getElementById("searchInput");

const totalTasks =
    document.getElementById("totalTasks");

const pendingTasks =
    document.getElementById("pendingTasks");

const completedTasks =
    document.getElementById("completedTasks");

const overdueTasks =
    document.getElementById("overdueTasks");

const clearBtn =
    document.getElementById("clearBtn");

const themeBtn =
    document.getElementById("themeBtn");

const notification =
    document.getElementById("notification");


// Get today's date

function getToday() {

    const today = new Date();

    const year = today.getFullYear();

    const month =
        String(today.getMonth() + 1).padStart(2, "0");

    const day =
        String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Check task status

function getTaskStatus(task) {

    if (task.completed) {
        return "completed";
    }

    if (!task.date) {
        return "normal";
    }

    const today = getToday();

    if (task.date === today) {
        return "today";
    }

    if (task.date < today) {
        return "overdue";
    }

    return "normal";
}


// Display tasks

function displayTasks() {

    taskList.innerHTML = "";

    const searchText =
        searchInput.value.toLowerCase();


    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.text.toLowerCase()
                .includes(searchText);


        const status =
            getTaskStatus(task);


        let matchesFilter = true;


        if (currentFilter === "pending") {

            matchesFilter =
                !task.completed;

        }


        if (currentFilter === "completed") {

            matchesFilter =
                task.completed;

        }


        if (currentFilter === "overdue") {

            matchesFilter =
                status === "overdue";

        }


        return matchesSearch && matchesFilter;

    });


    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <p style="
                text-align:center;
                padding:30px;
                color:#777;
            ">
                No tasks found.
            </p>
        `;

        updateStats();

        showDeadlineNotification();

        return;
    }


    filteredTasks.forEach(task => {

        const originalIndex =
            tasks.indexOf(task);


        const status =
            getTaskStatus(task);


        const div =
            document.createElement("div");


        div.className = "task";


        if (status === "today") {
            div.classList.add("today");
        }


        if (status === "overdue") {
            div.classList.add("overdue");
        }


        if (status === "completed") {
            div.classList.add("completed");
        }


        let statusHTML = "";


        if (status === "today") {

            statusHTML = `
                <div class="status today">
                    🔔 Due Today
                </div>
            `;

        }


        if (status === "overdue") {

            statusHTML = `
                <div class="status overdue">
                    ⚠️ Deadline Crossed
                </div>
            `;

        }


        if (status === "completed") {

            statusHTML = `
                <div class="status completed">
                    ✅ Completed
                </div>
            `;

        }


        div.innerHTML = `

            <div class="task-info">

                <div class="task-title">
                    ${escapeHTML(task.text)}
                </div>

                <div class="task-details">

                    📂 ${escapeHTML(task.category)}

                    ${
                        task.date
                        ? ` | 📅 ${task.date}`
                        : ""
                    }

                    <span class="
                        priority
                        ${task.priority.toLowerCase()}
                    ">
                        ${escapeHTML(task.priority)}
                    </span>

                </div>

                ${statusHTML}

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


                ${
                    task.date
                    ? `
                    <button
                        class="email-btn"
                        onclick="sendEmail(${originalIndex})">

                        📧

                    </button>
                    `
                    : ""
                }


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

    showDeadlineNotification();
}


// Add task

function addTask() {

    const text =
        taskInput.value.trim();


    if (text === "") {

        alert("Please enter a task.");

        return;
    }


    const newTask = {

        text: text,

        category:
            categoryInput.value,

        priority:
            priorityInput.value,

        date:
            dateInput.value,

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

    if (
        confirm(
            "Delete this task?"
        )
    ) {

        tasks.splice(index, 1);

        saveTasks();

        displayTasks();

    }
}


// Edit task

function editTask(index) {

    const newText =
        prompt(
            "Edit your task:",
            tasks[index].text
        );


    if (
        newText !== null &&
        newText.trim() !== ""
    ) {

        tasks[index].text =
            newText.trim();

        saveTasks();

        displayTasks();

    }
}


// Clear all

function clearTasks() {

    if (tasks.length === 0) {
        return;
    }


    if (
        confirm(
            "Are you sure you want to delete all tasks?"
        )
    ) {

        tasks = [];

        saveTasks();

        displayTasks();

    }
}


// Save

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}


// Statistics

function updateStats() {

    const total =
        tasks.length;


    const completed =
        tasks.filter(
            task => task.completed
        ).length;


    const pending =
        total - completed;


    const overdue =
        tasks.filter(
            task =>
                getTaskStatus(task) === "overdue"
        ).length;


    totalTasks.textContent =
        total;


    pendingTasks.textContent =
        pending;


    completedTasks.textContent =
        completed;


    overdueTasks.textContent =
        overdue;
}


// Deadline notification

function showDeadlineNotification() {

    const today =
        getToday();


    const dueToday =
        tasks.filter(task => {

            return (
                task.date === today &&
                !task.completed
            );

        });


    const overdue =
        tasks.filter(task => {

            return (
                task.date &&
                task.date < today &&
                !task.completed
            );

        });


    if (dueToday.length > 0) {

        const taskNames =
            dueToday
                .map(task => `"${task.text}"`)
                .join(", ");


        notification.className =
            "notification show today";


        notification.innerHTML = `
            🔔 <strong>Deadline Reminder:</strong>
            ${taskNames}
            ${dueToday.length === 1 ? "is" : "are"}
            due today!
        `;


        return;
    }


    if (overdue.length > 0) {

        const taskNames =
            overdue
                .map(task => `"${task.text}"`)
                .join(", ");


        notification.className =
            "notification show overdue";


        notification.innerHTML = `
            ⚠️ <strong>Deadline Crossed:</strong>
            ${taskNames}
            ${overdue.length === 1 ? "has" : "have"}
            crossed the deadline.
        `;


        return;
    }


    notification.className =
        "notification";

    notification.innerHTML = "";
}


// Send email

function sendEmail(index) {

    const task =
        tasks[index];


    const status =
        getTaskStatus(task);


    let subject =
        "Task Deadline Reminder";


    let message = "";


    if (status === "today") {

        subject =
            `Reminder: ${task.text} is due today`;

        message =
            `Hello,

Your task "${task.text}" is due today.

Category: ${task.category}
Priority: ${task.priority}
Deadline: ${task.date}

Please complete your work before the deadline.

Thank you.`;

    } else if (status === "overdue") {

        subject =
            `Deadline Crossed: ${task.text}`;

        message =
            `Hello,

Your task "${task.text}" has crossed its deadline.

Category: ${task.category}
Priority: ${task.priority}
Deadline: ${task.date}

Please complete the task as soon as possible.

Thank you.`;

    } else {

        subject =
            `Task Reminder: ${task.text}`;

        message =
            `Hello,

This is a reminder for your task:

"${task.text}"

Deadline: ${task.date}

Thank you.`;

    }


    window.location.href =
        `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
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

document
    .querySelectorAll(".filter")
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                document
                    .querySelectorAll(".filter")
                    .forEach(btn =>
                        btn.classList.remove("active")
                    );


                this.classList.add("active");


                currentFilter =
                    this.dataset.filter;


                displayTasks();

            }
        );

    });


// Clear

clearBtn.addEventListener(
    "click",
    clearTasks
);


// Dark mode

themeBtn.addEventListener(
    "click",
    function() {

        document.body.classList.toggle("dark");


        if (
            document.body.classList.contains("dark")
        ) {

            themeBtn.textContent =
                "☀️";

            localStorage.setItem(
                "theme",
                "dark"
            );

        } else {

            themeBtn.textContent =
                "🌙";

            localStorage.setItem(
                "theme",
                "light"
            );

        }

    }
);


// Load theme

if (
    localStorage.getItem("theme")
    === "dark"
) {

    document.body.classList.add("dark");

    themeBtn.textContent =
        "☀️";
}


// Security helper

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;
}


// Start

displayTasks();