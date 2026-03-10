        let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
        let editId = null;

        const colors = [
            ['#7c6af7','#fff'],['#f76a8c','#fff'],['#6af7c8','#0a0a0f'],
            ['#f7c86a','#0a0a0f'],['#6aaff7','#fff'],['#f76af0','#fff']
        ];

        function getColor(name) {
            let sum = 0;
            for (let c of name) sum += c.charCodeAt(0);
            return colors[sum % colors.length];
        }

        function save() { localStorage.setItem('contacts', JSON.stringify(contacts)); }

        function openModal(id = null) {
            editId = id;
            const c = id ? contacts.find(c => c.id === id) : null;
            document.getElementById('f-name').value = c?.name || '';
            document.getElementById('f-phone').value = c?.phone || '';
            document.getElementById('f-email').value = c?.email || '';
            document.getElementById('f-group').value = c?.group || '';
            document.getElementById('modal-emoji').textContent = c ? '✏️' : '📒';
            document.getElementById('modal-title-text').textContent = c ? 'Kontaktni tahrirlash' : 'Yangi Kontakt';
            document.getElementById('modal-overlay').classList.add('open');
            setTimeout(() => document.getElementById('f-name').focus(), 100);
        }

        function closeModal() {
            document.getElementById('modal-overlay').classList.remove('open');
            editId = null;
        }

        function saveContact() {
            const name = document.getElementById('f-name').value.trim();
            const phone = document.getElementById('f-phone').value.trim();
            if (!name || !phone) {
                document.getElementById(name ? 'f-phone' : 'f-name').style.borderColor = '#f76a8c';
                setTimeout(() => { document.getElementById('f-name').style.borderColor = ''; document.getElementById('f-phone').style.borderColor = ''; }, 1500);
                return;
            }
            const data = { name, phone, email: document.getElementById('f-email').value.trim(), group: document.getElementById('f-group').value.trim() || 'Umumiy' };

            if (editId) {
                const idx = contacts.findIndex(c => c.id === editId);
                contacts[idx] = { ...contacts[idx], ...data };
            } else {
                contacts.unshift({ ...data, id: Date.now() });
            }
            save();
            closeModal();
            render();
        }

        function deleteContact(id) {
            contacts = contacts.filter(c => c.id !== id);
            save();
            render();
        }

        function render() {
            const grid = document.getElementById('contacts-grid');
            const q = document.getElementById('search-input').value.toLowerCase();
            let filtered = contacts.filter(c =>
                c.name.toLowerCase().includes(q) ||
                c.phone.includes(q) ||
                (c.email && c.email.toLowerCase().includes(q))
            );

            document.getElementById('stats-row').innerHTML = `<span>${contacts.length}</span> ta kontakt`;

            if (!filtered.length) {
                grid.innerHTML = `<div class="empty"><div class="emoji">${q ? '🔍' : '📒'}</div>${q ? 'Topilmadi' : 'Hali kontakt yo\'q'}</div>`;
                return;
            }

            // Group by first letter
            const grouped = {};
            filtered.sort((a, b) => a.name.localeCompare(b.name, 'uz'));
            filtered.forEach(c => {
                const key = c.group || c.name[0].toUpperCase();
                if (!grouped[key]) grouped[key] = [];
                grouped[key].push(c);
            });

            let html = '';
            for (const key of Object.keys(grouped).sort()) {
                html += `<div class="group-label">${key}</div>`;
                for (const c of grouped[key]) {
                    const [bg, fg] = getColor(c.name);
                    const initial = c.name.slice(0,2).toUpperCase();
                    html += `
                        <div class="contact-card" onclick="openModal(${c.id})">
                            <div class="avatar" style="background:${bg};color:${fg}">${initial}</div>
                            <div class="contact-info">
                                <div class="contact-name">${escHtml(c.name)}</div>
                                <div class="contact-phone">${escHtml(c.phone)}</div>
                                ${c.email ? `<div class="contact-email">${escHtml(c.email)}</div>` : ''}
                            </div>
                            <div class="contact-actions" onclick="event.stopPropagation()">
                                <button class="action-btn" onclick="window.location='tel:${c.phone}'" title="Qo'ng'iroq">📞</button>
                                <button class="action-btn del" onclick="deleteContact(${c.id})" title="O'chirish">✕</button>
                            </div>
                        </div>
                    `;
                }
            }
            grid.innerHTML = html;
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