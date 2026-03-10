 let todos = JSON.parse(localStorage.getItem('todos') || '[]');
        let filter = 'all';

        function saveTodos() { localStorage.setItem('todos', JSON.stringify(todos)); }

        function addTodo() {
            const input = document.getElementById('todo-input');
            const text = input.value.trim();
            if (!text) { input.focus(); return; }
            const priority = document.getElementById('priority-sel').value;
            todos.unshift({ id: Date.now(), text, priority, done: false, date: new Date().toLocaleDateString('uz-UZ') });
            saveTodos();
            input.value = '';
            render();
            input.focus();
        }

        function toggleDone(id) {
            const t = todos.find(t => t.id === id);
            if (t) { t.done = !t.done; saveTodos(); render(); }
        }

        function deleteTodo(id) {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            render();
        }

        function clearDone() {
            todos = todos.filter(t => !t.done);
            saveTodos();
            render();
        }

        function setFilter(f, btn) {
            filter = f;
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            render();
        }

        function render() {
            const list = document.getElementById('todo-list');
            let filtered = filter === 'all' ? todos : filter === 'done' ? todos.filter(t => t.done) : todos.filter(t => !t.done);

            document.getElementById('total-count').textContent = todos.length;
            document.getElementById('active-count').textContent = todos.filter(t => !t.done).length;
            document.getElementById('done-count').textContent = todos.filter(t => t.done).length;

            if (!filtered.length) {
                list.innerHTML = `<div class="empty"><div class="emoji">${filter === 'done' ? '🎉' : '📝'}</div>${filter === 'done' ? 'Hali bajarilgan vazifa yo\'q' : 'Vazifalar ro\'yxati bo\'sh'}</div>`;
                return;
            }

            list.innerHTML = filtered.map(t => `
                <div class="todo-item ${t.done ? 'done' : ''}">
                    <button class="check-btn" onclick="toggleDone(${t.id})">${t.done ? '✓' : ''}</button>
                    <div class="todo-content">
                        <div class="todo-text">${escHtml(t.text)}</div>
                        <div class="todo-meta">
                            <span class="priority-badge p-${t.priority}">${t.priority === 'high' ? '🔴 Yuqori' : t.priority === 'medium' ? '🟡 O\'rta' : '🟢 Past'}</span>
                            &nbsp;${t.date}
                        </div>
                    </div>
                    <button class="del-btn" onclick="deleteTodo(${t.id})">✕</button>
                </div>
            `).join('');
        }

        function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

        function toggleTheme() {
            const html = document.documentElement;
            const isDark = html.getAttribute('data-theme') === 'dark';
            html.setAttribute('data-theme', isDark ? 'light' : 'dark');
            document.getElementById('theme-icon').textContent = isDark ? '🌙' : '☀️';
            document.getElementById('theme-label').textContent = isDark ? 'Dark' : 'Light';
            localStorage.setItem('theme', isDark ? 'light' : 'dark');
        }

        const saved = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);
        if (saved === 'light') { document.getElementById('theme-icon').textContent = '🌙'; document.getElementById('theme-label').textContent = 'Dark'; }

        render();