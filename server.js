const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const tasksFile = path.join(__dirname, 'tasks.json');

if (!fs.existsSync(tasksFile)) {
    fs.writeFileSync(tasksFile, '[]');
}

function getTasks() {
    const data = fs.readFileSync(tasksFile, 'utf8');
    return JSON.parse(data);
}

function saveTasks(tasks) {
    fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
}

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method === 'GET' && req.url === '/tasks') {
        const tasks = getTasks();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(tasks));
        return;
    }

    if (req.method === 'POST' && req.url === '/tasks') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const data = JSON.parse(body);
            const tasks = getTasks();

            const id = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;

            const newTask = {
                id: id,
                title: data.title,
                description: data.description || '',
                status: data.status || 'Pendente',
                dia: data.dia || '',
                horario: data.horario || ''                
            };

            tasks.push(newTask);
            saveTasks(tasks);

            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(newTask));
        });
        return;
    }

    if (req.method === 'PUT' && req.url.startsWith('/tasks/')) {
        const id = parseInt(req.url.split('/')[2]);
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const data = JSON.parse(body);
            const tasks = getTasks();
            const index = tasks.findIndex(t => t.id === id);

            if (index === -1) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Tarefa não encontrada' }));
                return;
            }

            tasks[index] = {
                id: id,
                title: data.title,
                description: data.description || '',
                status: data.status,                
                dia: data.dia || '',
                horario: data.horario || ''
            };

            saveTasks(tasks);

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(tasks[index]));
        });
        return;
    }

    if (req.method === 'DELETE' && req.url.startsWith('/tasks/')) {
        const id = parseInt(req.url.split('/')[2]);
        const tasks = getTasks();
        const newTasks = tasks.filter(t => t.id !== id);

        if (tasks.length === newTasks.length) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Tarefa não encontrada' }));
            return;
        }

        saveTasks(newTasks);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Tarefa removida' }));
        return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Rota não encontrada' }));
});

server.listen(PORT, () => {
    console.log('Servidor rodando na porta ' + PORT);
});