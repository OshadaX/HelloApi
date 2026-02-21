const API_URL = '/api/Tasks';

document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
});

async function loadTasks() {
    const taskList = document.getElementById('taskList');
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();

        taskList.innerHTML = '';

        if (tasks.length === 0) {
            taskList.innerHTML = '<p class="text-center text-muted py-4">No tasks yet. Add one to get started!</p>';
            return;
        }

        tasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    } catch (error) {
        console.error('Error loading tasks:', error);
        taskList.innerHTML = '<p class="text-center text-danger py-4">Failed to load tasks. Is the backend running?</p>';
    }
}

function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-item ${task.isCompleted ? 'completed' : ''}`;
    div.id = `task-${task.id}`;

    div.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.isCompleted ? 'checked' : ''} 
            onchange="toggleTask(${task.id}, this.checked)">
        <div class="task-content">
            <p class="task-title" id="title-${task.id}">${escapeHtml(task.title)}</p>
            <p class="task-description" id="desc-${task.id}">${escapeHtml(task.description || '')}</p>
        </div>
        <div class="task-actions">
            <button onclick="enableEdit(${task.id})" class="btn-icon btn-edit" title="Edit Task">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button onclick="deleteTask(${task.id})" class="btn-icon btn-delete" title="Delete Task">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
        </div>
    `;
    return div;
}

async function addTask() {
    const input = document.getElementById('taskInput');
    const title = input.value.trim();

    if (!title) return;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, isCompleted: false })
        });

        if (response.ok) {
            input.value = '';
            loadTasks();
        }
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task');
    }
}

async function toggleTask(id, isCompleted) {
    try {
        const getResponse = await fetch(`${API_URL}/${id}`);
        const task = await getResponse.json();

        task.isCompleted = isCompleted;

        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (response.ok) {
            const taskElement = document.getElementById(`task-${id}`);
            if (isCompleted) {
                taskElement.classList.add('completed');
            } else {
                taskElement.classList.remove('completed');
            }
        }
    } catch (error) {
        console.error('Error toggling task:', error);
        loadTasks();
    }
}

function enableEdit(id) {
    const taskElement = document.getElementById(`task-${id}`);
    const content = taskElement.querySelector('.task-content');
    const titlePlaceholder = document.getElementById(`title-${id}`).innerText;
    const descPlaceholder = document.getElementById(`desc-${id}`).innerText;

    taskElement.classList.add('editing');

    content.innerHTML = `
        <input type="text" id="edit-title-${id}" class="task-input-mini" value="${escapeHtml(titlePlaceholder)}">
        <textarea id="edit-desc-${id}" class="task-input-mini" placeholder="Description">${escapeHtml(descPlaceholder)}</textarea>
    `;

    const actions = taskElement.querySelector('.task-actions');
    const originalActions = actions.innerHTML;
    actions.setAttribute('data-original', originalActions);

    actions.innerHTML = `
        <button onclick="saveEdit(${id})" class="btn-icon btn-save" title="Save">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </button>
        <button onclick="cancelEdit(${id})" class="btn-icon btn-cancel" title="Cancel">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
    `;
}

async function saveEdit(id) {
    const title = document.getElementById(`edit-title-${id}`).value.trim();
    const description = document.getElementById(`edit-desc-${id}`).value.trim();

    if (!title) {
        alert('Title is required');
        return;
    }

    try {
        const getResponse = await fetch(`${API_URL}/${id}`);
        const task = await getResponse.json();

        task.title = title;
        task.description = description;

        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        });

        if (response.ok) {
            loadTasks();
        }
    } catch (error) {
        console.error('Error saving task:', error);
        alert('Failed to save changes');
    }
}

function cancelEdit(id) {
    loadTasks();
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            const taskElement = document.getElementById(`task-${id}`);
            taskElement.style.transform = 'scale(0.95)';
            taskElement.style.opacity = '0';
            setTimeout(() => taskElement.remove(), 200);
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task');
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
