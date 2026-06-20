// Get DOM elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const noTasksMsg = document.getElementById('no-tasks');

// Load tasks from localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Function to render tasks
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.completed ? ' completed' : '');
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
            <span class="task-text" data-index="${index}">${task.text}</span>
            <button class="delete-btn" data-index="${index}">×</button>
        `;
        taskList.appendChild(li);
    });
    updateNoTasksMessage();
}

// Function to update no tasks message visibility
function updateNoTasksMessage() {
    if (tasks.length === 0) {
        noTasksMsg.classList.remove('hidden');
    } else {
        noTasksMsg.classList.add('hidden');
    }
}

// Function to add a new task
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return; // Prevent adding empty tasks
    tasks.push({ text, completed: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

// Function to delete a task
function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

// Function to toggle task completion
function toggleComplete(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
}

// Function to start editing a task
function editTask(index) {
    const span = document.querySelector(`.task-text[data-index="${index}"]`);
    span.contentEditable = true;
    span.focus();
    // Select all text for easy editing
    const range = document.createRange();
    range.selectNodeContents(span);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

// Function to save edited task
function saveEdit(index) {
    const span = document.querySelector(`.task-text[data-index="${index}"]`);
    const newText = span.textContent.trim();
    if (newText === '') {
        deleteTask(index); // Delete if empty after edit
        return;
    }
    tasks[index].text = newText;
    span.contentEditable = false;
    saveTasks();
    renderTasks();
}

// Function to save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Event listeners
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

taskList.addEventListener('click', (e) => {
    const index = parseInt(e.target.dataset.index);
    if (e.target.classList.contains('delete-btn')) {
        deleteTask(index);
    } else if (e.target.classList.contains('task-checkbox')) {
        toggleComplete(index);
    }
});

taskList.addEventListener('dblclick', (e) => {
    if (e.target.classList.contains('task-text')) {
        const index = parseInt(e.target.dataset.index);
        editTask(index);
    }
});

taskList.addEventListener('blur', (e) => {
    if (e.target.classList.contains('task-text') && e.target.contentEditable === 'true') {
        const index = parseInt(e.target.dataset.index);
        saveEdit(index);
    }
}, true);

taskList.addEventListener('keypress', (e) => {
    if (e.target.classList.contains('task-text') && e.key === 'Enter') {
        e.preventDefault();
        const index = parseInt(e.target.dataset.index);
        saveEdit(index);
    }
});

// Initial render on page load
renderTasks();