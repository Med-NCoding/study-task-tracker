// ============================================
// PREVIEW TASKS: shown only until the user adds their first real task
// ============================================
const PREVIEW_TASKS = [
  { id: 1, text: "Read chapter 3 notes", completed: false, priority: "high" },
  { id: 2, text: "Finish math worksheet", completed: true, priority: "medium" }
];

// ============================================
// STATE: The single source of truth for all tasks
// ============================================
let tasks = [];
let currentFilter = "all";
let nextId = 3;
let isPreviewMode = true;

// Used once to play the "new task" entrance animation
let lastAddedTaskId = null;

const STORAGE_KEY = "study-tracker-tasks";


// ============================================
// GRAB ELEMENTS: Store references to HTML elements so we can use them later
// ============================================
const taskInput = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const addBtn = document.getElementById("add-btn");
const taskListContainer = document.getElementById("task-list");
const filterButtons = document.querySelectorAll(".filter-btn");
const progressBarFill = document.getElementById("progress-bar-fill");
const progressText = document.getElementById("progress-text");


// ============================================
// LOCAL STORAGE: save and load tasks in the browser
// ============================================
function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    tasks = JSON.parse(saved);
    isPreviewMode = false;

    let maxId = 0;
    tasks.forEach(function(task) {
      if (task.id > maxId) {
        maxId = task.id;
      }
    });
    nextId = maxId + 1;
  } else {
    tasks = PREVIEW_TASKS.slice();
    isPreviewMode = true;
    nextId = 3;
  }
}

function saveTasks() {
  if (isPreviewMode) {
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


// ============================================
// RENDER FUNCTION: Rebuilds the entire task list on screen
// Runs every time tasks change in any way
// ============================================
function render() {

  let visibleTasks = tasks.filter(function(task) {
    if (currentFilter === "active") {
      return task.completed === false;
    } else if (currentFilter === "completed") {
      return task.completed === true;
    } else {
      return true;
    }
  });

  taskListContainer.innerHTML = "";

  visibleTasks.forEach(function(task) {
    const taskDiv = document.createElement("div");
    taskDiv.className = "task-item task-item--" + task.priority;
    if (task.completed) {
      taskDiv.classList.add("task-item--done");
    }
    if (task.id === lastAddedTaskId) {
      taskDiv.classList.add("task-item--new");
    }

    taskDiv.innerHTML = `
      <input type="checkbox" ${task.completed ? "checked" : ""} data-id="${task.id}" class="complete-checkbox">
      <span class="task-text ${task.completed ? "completed-text" : ""}">${task.text}</span>
      <span class="priority-badge priority-${task.priority}">${task.priority}</span>
      <button class="delete-btn" data-id="${task.id}">✕</button>
    `;

    taskListContainer.appendChild(taskDiv);
  });

  updateProgressBar();
  attachTaskEvents();
}


// ============================================
// PROGRESS BAR: calculate % complete and update visuals
// ============================================
function updateProgressBar() {
  const total = tasks.length;
  const completed = tasks.filter(function(task) {
    return task.completed === true;
  }).length;

  let percent = 0;
  if (total > 0) {
    percent = Math.round((completed / total) * 100);
  }

  progressBarFill.style.width = percent + "%";
  progressText.textContent = percent + "% complete";
}


// ============================================
// ATTACH EVENTS: runs after every render() since elements are recreated each time
// ============================================
function attachTaskEvents() {
  const checkboxes = document.querySelectorAll(".complete-checkbox");
  checkboxes.forEach(function(checkbox) {
    checkbox.addEventListener("change", function() {
      const id = Number(checkbox.dataset.id);
      toggleComplete(id);
    });
  });

  const deleteButtons = document.querySelectorAll(".delete-btn");
  deleteButtons.forEach(function(button) {
    button.addEventListener("click", function() {
      const id = Number(button.dataset.id);
      deleteTask(id);
    });
  });
}


// ============================================
// TASK ACTIONS: functions that modify the tasks array
// ============================================
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    return;
  }

  // First real task added — remove preview tasks and start fresh
  if (isPreviewMode) {
    tasks = [];
    isPreviewMode = false;
    nextId = 1;
  }

  const newTask = {
    id: nextId,
    text: text,
    completed: false,
    priority: prioritySelect.value
  };

  tasks.push(newTask);
  nextId = nextId + 1;
  lastAddedTaskId = newTask.id;

  taskInput.value = "";
  saveTasks();
  render();

  setTimeout(function() {
    lastAddedTaskId = null;
  }, 400);
}

function deleteTask(id) {
  const deleteBtn = document.querySelector('.delete-btn[data-id="' + id + '"]');

  if (deleteBtn) {
    const taskRow = deleteBtn.closest(".task-item");
    if (taskRow) {
      taskRow.classList.add("task-item--removing");
      setTimeout(function() {
        tasks = tasks.filter(function(task) {
          return task.id !== id;
        });
        saveTasks();
        render();
      }, 300);
      return;
    }
  }

  tasks = tasks.filter(function(task) {
    return task.id !== id;
  });

  saveTasks();
  render();
}

function toggleComplete(id) {
  tasks.forEach(function(task) {
    if (task.id === id) {
      task.completed = !task.completed;
    }
  });

  saveTasks();
  render();
}


// ============================================
// EVENT LISTENERS: things that trigger actions
// ============================================
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    addTask();
  }
});

filterButtons.forEach(function(button) {
  button.addEventListener("click", function() {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function(b) {
      b.classList.remove("active");
    });
    button.classList.add("active");

    render();
  });
});


// ============================================
// STARTUP: load saved tasks (or previews), then draw the page
// ============================================
loadTasks();
render();
