const API_URL = 'http://localhost:8080/tasks';

const taskForm = document.getElementById('task-form');
const tasksList = document.getElementById('tasks-list');
const submitBtn = document.getElementById('submit-btn');
const cleanBtn = document.getElementById('clean-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');

let editingTaskId = null;

async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();

        if (tasks.length === 0) {
            tasksList.innerHTML = '<p class="empty-message">Nenhuma tarefa cadastrada ainda.</p>';
            return;
        }

        tasksList.innerHTML = '';
        tasks.forEach(task => {
            const taskElement = createTaskElement(task);
            tasksList.appendChild(taskElement);
        });
    } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
        tasksList.innerHTML = '<p class="empty-message">Erro ao carregar tarefas.</p>';
    }
}

function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = 'task-item';
    
    let statusText = task.status || 'Pendente';
    let statusClass = 'status-pendente';

    if (task.status === 'Concluido') {
        statusClass = 'status-concluido';
        statusText = 'Concluído';
    } else if (task.status === 'Em Progresso') {
        statusClass = 'status-em-progresso';
    }

    div.innerHTML = `
        <div class="task-header">
            <span class="task-title">${task.title}</span>
            <span class="task-status ${statusClass}">${statusText}</span>
        </div>
        <p class="task-description">${task.description || 'Sem descrição'}</p>        
        <p class="task-dia">Data: ${task.dia ? task.dia.split('-').reverse().join('/') : 'Não definido'}</p>
        <p class="task-horario">Horário: ${task.horario || 'Não definido'}</p>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(${task.id})">Editar</button>
            <button class="btn-delete" onclick="deleteTask(${task.id})">Excluir</button>
        </div>
    `;

    return div;
}

taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const status = document.getElementById('status').value;
    const horario = document.getElementById('horario').value;
    const dia = document.getElementById('dia').value;

    if (!validateForm(title, description, status, horario, dia)) {
        return;
    }

    const taskData = { title, description, status, horario, dia };

    try {
        if (editingTaskId) {
            await fetch(`${API_URL}/${editingTaskId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
            editingTaskId = null;
            resetForm();
        } else {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
        }

        taskForm.reset();
        loadTasks();
    } catch (error) {
        console.error('Erro ao salvar tarefa:', error);
        alert('Erro ao salvar tarefa. Verifique se o servidor está rodando.');
    }
});

function validateForm(title, description, status, horario, dia) {
    let isValid = true;

    const titleInput = document.getElementById('title');
    const descriptionInput = document.getElementById('description');
    // const statusInput = document.getElementById('status');
    const horarioInput = document.getElementById('horario');
    const diaInput = document.getElementById('dia');

    titleInput.classList.remove('error');
    descriptionInput.classList.remove('error');
    // statusInput.classList.remove('error');
    horarioInput.classList.remove('error');
    diaInput.classList.remove('error');

    if (!title) {
        titleInput.classList.add('error');
        isValid = false;
    }

    // if (!description) {
    //     descriptionInput.classList.add('error');
    //     isValid = false;
    // }

    // if (!status) {
    //     statusInput.classList.add('error');
    //     isValid = false;
    // }

    if (!horario) {
        horarioInput.classList.add('error');
        isValid = false;
    }

    if (!dia) {
        diaInput.classList.add('error');
        isValid = false;
    }

    if (!isValid) {
        alert('Por favor, preencha todos os campos obrigatórios!');
    }

    return isValid;
}

async function editTask(id) {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        const task = tasks.find(t => t.id === id);

        if (task) {
            document.getElementById('title').value = task.title;
            document.getElementById('description').value = task.description;
            document.getElementById('status').value = task.status;
            document.getElementById('horario').value = task.horario || '';
            document.getElementById('dia').value = task.dia || '';

            editingTaskId = id;
            formTitle.textContent = 'Editar Tarefa';
            submitBtn.textContent = 'Atualizar Tarefa';
            cleanBtn.style.display = 'none';
            cancelBtn.style.display = 'block';

            window.scrollTo(0, 0);
        }
    } catch (error) {
        console.error('Erro ao buscar tarefa:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        loadTasks();
    } catch (error) {
        console.error('Erro ao deletar tarefa:', error);
        alert('Erro ao deletar tarefa.');
    }
}

cleanBtn.addEventListener('click', () => {
    taskForm.reset();
});

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    taskForm.reset();
    editingTaskId = null;
    formTitle.textContent = 'Nova Tarefa';
    submitBtn.textContent = 'Adicionar Tarefa';
    cleanBtn.style.display = 'block';
    cancelBtn.style.display = 'none';

    document.getElementById('title').classList.remove('error');
    document.getElementById('description').classList.remove('error');
    // document.getElementById('status').classList.remove('error');
    document.getElementById('horario').classList.remove('error');
    document.getElementById('dia').classList.remove('error');
}

loadTasks();