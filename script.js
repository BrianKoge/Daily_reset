
// ===================================
// DAILY RESET - JAVASCRIPT
// ===================================

// Get today's date
function getToday() {
    return new Date().toLocaleDateString("en-CA");
}

// Load saved data
let habits = JSON.parse(localStorage.getItem("habits")) || [
    { id: 1, name: "Read 10 pages", icon: "📖", dates: [] },
    { id: 2, name: "Exercise", icon: "🏃", dates: [] },
    { id: 3, name: "Drink 2L of water", icon: "💧", dates: [] },
    { id: 4, name: "Study for 1 hour", icon: "💻", dates: [] }
];

let tasks = JSON.parse(localStorage.getItem("tasks")) || {};

// Save data
function saveData() {
    localStorage.setItem("habits", JSON.stringify(habits));
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Current tasks
function getTodayTasks() {
    return tasks[getToday()] || [];
}

// Display date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric"
    });


// ===================================
// HABIT TRACKER
// ===================================

function renderHabits() {
    const habitList = document.getElementById("habitList");
    habitList.innerHTML = "";

    habits.forEach(habit => {

        const completed = habit.dates.includes(getToday());
        const streak = calculateStreak(habit);

        const item = document.createElement("div");
        item.className = "habit-item";

        item.innerHTML = `
            <div class="habit-info">
                <div class="habit-icon">${habit.icon}</div>
                <div>
                    <h4></h4>
                    <p>${completed ? "Completed today" : "Keep going!"}</p>
                </div>
            </div>

            <div class="habit-actions">
                <span class="streak">🔥 ${streak}</span>
                <button class="complete-btn ${completed ? "done" : ""}"
                    aria-label="Toggle habit completion">
                    ${completed ? "✓" : ""}
                </button>
            </div>
        `;

        item.querySelector("h4").textContent = habit.name;

        item.querySelector(".complete-btn").addEventListener("click", () => {
            toggleHabit(habit.id);
        });

        habitList.appendChild(item);
    });

    updateStats();
    renderChart();
}


// Toggle habit completion
function toggleHabit(id) {

    const habit = habits.find(h => h.id === id);
    const today = getToday();

    if (habit.dates.includes(today)) {
        habit.dates = habit.dates.filter(date => date !== today);
    } else {
        habit.dates.push(today);
    }

    saveData();
    renderHabits();
}


// Calculate current streak
function calculateStreak(habit) {

    const completedDates = new Set(habit.dates);

    let streak = 0;
    let date = new Date();

    // Allow an incomplete current day if yesterday was completed
    if (!completedDates.has(getToday())) {
        date.setDate(date.getDate() - 1);
    }

    while (completedDates.has(
        date.toLocaleDateString("en-CA")
    )) {
        streak++;
        date.setDate(date.getDate() - 1);
    }

    return streak;
}


// Add a new habit
document.getElementById("addHabitBtn").addEventListener("click", () => {

    const name = prompt("What habit would you like to track?");

    if (name && name.trim()) {

        habits.push({
            id: Date.now(),
            name: name.trim(),
            icon: "⭐",
            dates: []
        });

        saveData();
        renderHabits();
    }
});


// ===================================
// DAILY CHECKLIST
// ===================================

function renderTasks() {

    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    getTodayTasks().forEach(task => {

        const item = document.createElement("div");

        item.className = `task-item ${task.completed ? "completed" : ""}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveData();
            renderTasks();
        });

        const text = document.createElement("span");
        text.textContent = task.name;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            tasks[getToday()] = getTodayTasks().filter(
                t => t.id !== task.id
            );

            saveData();
            renderTasks();
        });

        item.append(checkbox, text, deleteButton);
        taskList.appendChild(item);
    });

    updateStats();
}


// Add a task
document.getElementById("taskForm").addEventListener("submit", event => {

    event.preventDefault();

    const input = document.getElementById("taskInput");
    const name = input.value.trim();

    if (!name) return;

    if (!tasks[getToday()]) {
        tasks[getToday()] = [];
    }

    tasks[getToday()].push({
        id: Date.now(),
        name: name,
        completed: false
    });

    saveData();
    input.value = "";

    renderTasks();
});


// ===================================
// STATISTICS
// ===================================

function updateStats() {

    const today = getToday();

    const completedHabits = habits.filter(
        habit => habit.dates.includes(today)
    ).length;

    const totalHabits = habits.length;

    const progress = totalHabits
        ? Math.round((completedHabits / totalHabits) * 100)
        : 0;

    const totalStreak = habits.reduce(
        (sum, habit) => sum + calculateStreak(habit), 0
    );

    document.getElementById("completedCount").textContent =
        `${completedHabits}/${totalHabits}`;

    document.getElementById("totalStreak").textContent =
        `${totalStreak} 🔥`;

    document.getElementById("dailyProgress").textContent =
        `${progress}%`;
}


// ===================================
// WEEKLY PROGRESS CHART
// ===================================

function renderChart() {

    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    const today = new Date();

    for (let i = 6; i >= 0; i--) {

        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const dateKey = date.toLocaleDateString("en-CA");

        const completed = habits.filter(
            habit => habit.dates.includes(dateKey)
        ).length;

        const percentage = habits.length
            ? Math.round((completed / habits.length) * 100)
            : 0;

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const day = document.createElement("div");
        day.className = "chart-day";

        day.innerHTML = `
            <small>${percentage}%</small>
            <div class="bar-container">
                <div class="bar ${i === 0 ? "today" : ""}"
                    style="height: ${percentage}%">
                </div>
            </div>
            <span>${dayName}</span>
        `;

        chart.appendChild(day);
    }
}


// ===================================
// INITIALISE WEBSITE
// ===================================

renderHabits();
renderTasks();
