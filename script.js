const taskTitle = document.getElementById("taskTitle");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const priority = document.getElementById("priority");
const category = document.getElementById("category");
const reminder = document.getElementById("reminder");
const repeat = document.getElementById("repeat");

const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const search = document.getElementById("search");
const progressBar = document.getElementById("progressBar");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

/* =========================
   SAVE + LOAD
========================= */
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* =========================
   ADD TASK
========================= */
addTaskBtn.addEventListener("click", () => {
  if (!taskTitle.value.trim()) return;

  const task = {
    id: Date.now(),
    title: taskTitle.value,
    date: taskDate.value,
    time: taskTime.value,
    priority: priority.value,
    category: category.value,
    reminder: parseInt(reminder.value),
    repeat: repeat.value,
    completed: false
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  scheduleReminder(task);

  taskTitle.value = "";
});

/* =========================
   RENDER TASKS
========================= */
function renderTasks(filter = "") {
  taskList.innerHTML = "";

  let filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(filter.toLowerCase())
  );

  filtered.forEach(task => {
    const div = document.createElement("div");
    div.classList.add("task", task.priority);

    div.innerHTML = `
      <div class="task-info">
        <div class="task-title ${task.completed ? 'done' : ''}">
          ${task.title}
        </div>
        <div class="task-meta">
          ${task.date || "No date"} | ${task.time || "No time"} | ${task.category}
        </div>
      </div>

      <div>
        <button onclick="toggleComplete(${task.id})">✔</button>
        <button onclick="deleteTask(${task.id})">🗑</button>
      </div>
    `;

    taskList.appendChild(div);
  });

  updateProgress();
}

/* =========================
   COMPLETE TASK
========================= */
window.toggleComplete = function(id) {
  tasks = tasks.map(t => {
    if (t.id === id) {
      t.completed = !t.completed;
    }
    return t;
  });

  saveTasks();
  renderTasks();
};

/* =========================
   DELETE TASK
========================= */
window.deleteTask = function(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
};

/* =========================
   SEARCH
========================= */
search.addEventListener("input", (e) => {
  renderTasks(e.target.value);
});

/* =========================
   PROGRESS BAR
========================= */
function updateProgress() {
  if (tasks.length === 0) {
    progressBar.style.width = "0%";
    return;
  }

  const done = tasks.filter(t => t.completed).length;
  const percent = (done / tasks.length) * 100;

  progressBar.style.width = percent + "%";
}

/* =========================
   REMINDER SYSTEM
   (browser notification)
========================= */
function scheduleReminder(task) {
  if (!task.date || !task.time || task.reminder === 0) return;

  const taskTime = new Date(`${task.date}T${task.time}`).getTime();
  const remindTime = taskTime - task.reminder * 60000;

  const now = Date.now();
  const delay = remindTime - now;

  if (delay > 0) {
    setTimeout(() => {
      showNotification(task);
    }, delay);
  }
}

/* =========================
   NOTIFICATION
========================= */
function showNotification(task) {
  if (Notification.permission !== "granted") {
    Notification.requestPermission();
  }

  new Notification("⏰ Task Reminder", {
    body: task.title + " is coming soon!",
  });
}

/* =========================
   REPEAT LOGIC (basic)
========================= */
function handleRepeat(task) {
  if (!task.repeat || task.repeat === "none") return;

  const newTask = { ...task, id: Date.now(), completed: false };

  let date = new Date(`${task.date}T${task.time}`);

  if (task.repeat === "daily") date.setDate(date.getDate() + 1);
  if (task.repeat === "weekly") date.setDate(date.getDate() + 7);
  if (task.repeat === "monthly") date.setMonth(date.getMonth() + 1);

  newTask.date = date.toISOString().split("T")[0];
  newTask.time = task.time;

  tasks.push(newTask);
  saveTasks();
}

/* =========================
   INITIAL LOAD
========================= */
renderTasks();

/* Ask notification permission early */
if ("Notification" in window) {
  Notification.requestPermission();
}