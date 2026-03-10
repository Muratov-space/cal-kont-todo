let current = '0';
        let expression = '';
        let shouldReset = false;

        function updateDisplay() {
            const el = document.getElementById('display');
            el.textContent = current;
            el.style.fontSize = current.length > 12 ? '22px' : current.length > 9 ? '28px' : '36px';
            document.getElementById('expr').textContent = expression;
        }

        function press(btn) {
            const nums = '0123456789';
            const ops = '+-*/';

            if (btn === 'C') {
                current = '0';
                expression = '';
                shouldReset = false;
            } else if (btn === '⌫') {
                if (shouldReset) { current = '0'; shouldReset = false; }
                else current = current.length > 1 ? current.slice(0, -1) : '0';
            } else if (btn === '%') {
                current = String(parseFloat(current) / 100);
                shouldReset = true;
            } else if (nums.includes(btn)) {
                if (shouldReset) { current = btn; shouldReset = false; }
                else current = current === '0' ? btn : current + btn;
            } else if (btn === '.') {
                if (shouldReset) { current = '0.'; shouldReset = false; }
                else if (!current.includes('.')) current += '.';
            } else if (ops.includes(btn)) {
                expression = current + ' ' + (btn === '*' ? '×' : btn === '/' ? '÷' : btn);
                shouldReset = true;
                current = current;
            } else if (btn === '=') {
                if (!expression) return;
                const rawExpr = expression.replace('×', '*').replace('÷', '/');
                const num = rawExpr.split(' ')[0];
                const op = rawExpr.split(' ')[1];
                try {
                    const result = eval(num + op + current);
                    expression = rawExpr + ' ' + current + ' =';
                    current = String(parseFloat(result.toFixed(10)));
                    shouldReset = true;
                } catch(e) { current = 'Xato'; shouldReset = true; }
            }
            updateDisplay();
        }

        // Keyboard support
        document.addEventListener('keydown', e => {
            if ('0123456789'.includes(e.key)) press(e.key);
            else if ('+-*/'.includes(e.key)) press(e.key);
            else if (e.key === 'Enter' || e.key === '=') press('=');
            else if (e.key === 'Backspace') press('⌫');
            else if (e.key === 'Escape') press('C');
            else if (e.key === '.') press('.');
        });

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
        if (saved === 'light') {
            document.getElementById('theme-icon').textContent = '🌙';
            document.getElementById('theme-label').textContent = 'Dark';
        }