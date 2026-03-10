/**
 * Relatórios: carrega dados da API /data, KPIs, tabela e gráficos.
 * O envio do formulário é tratado por form-flow.js.
 */

let currentData = [];
let chartDaily, chartViabilizador, chartLocalidade;

// Navegação entre Cadastro e Relatórios
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');
        if (!section) return;
        document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(lnk => lnk.classList.remove('active'));
        const sectionEl = document.getElementById(section);
        if (sectionEl) sectionEl.classList.add('active');
        link.classList.add('active');
        if (section === 'relatorios') {
            setTimeout(loadData, 100);
        }
    });
});

function getFilterParams() {
    const el = (id) => document.getElementById(id);
    const start = el('filter-start')?.value;
    const end = el('filter-end')?.value;
    const nome = el('filter-nome')?.value;
    const loc = el('filter-localizacao')?.value;
    const acesso = el('filter-acesso')?.value;
    const recusa = el('filter-recusa')?.value;
    const params = new URLSearchParams();
    if (start) params.append('startDate', start);
    if (end) params.append('endDate', end);
    if (nome) params.append('nome', nome);
    if (loc) params.append('localizacao', loc);
    if (acesso) params.append('acesso', acesso);
    if (recusa) params.append('recusa', recusa);
    return params;
}

function loadData() {
    fetch('/data?' + getFilterParams().toString())
        .then((res) => res.json())
        .then((data) => {
            currentData = Array.isArray(data) ? data : [];
            updateKPIs(currentData);
            renderTable(currentData);
            renderCharts(currentData);
        })
        .catch((err) => {
            console.error('Erro ao carregar dados:', err);
            alert('Erro ao carregar dados. Verifique se o servidor está rodando.');
        });
}

function escapeHtml(str) {
    if (str == null || str === '') return '';
    const s = String(str);
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildImageLinks(imagesJson, baseUrl) {
    if (!imagesJson) return [];
    try {
        const arr = typeof imagesJson === 'string' ? JSON.parse(imagesJson) : imagesJson;
        if (!Array.isArray(arr) || !arr.length) return [];
        const origin = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
        return arr.map((filename) => origin + '/upload/' + encodeURIComponent(filename));
    } catch (e) {
        return [];
    }
}

function renderTable(data) {
    const tbody = document.querySelector('#data-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="12">Nenhum dado encontrado com os filtros aplicados.</td></tr>';
        return;
    }
    data.forEach((item) => {
        const links = buildImageLinks(item.images, baseUrl);
        const linksHtml = links.length
            ? links.map((url, i) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(i + 1 + '. ' + (url.split('/').pop() || ''))}</a>`).join('<br>')
            : '-';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(item.id || '-')}</td>
            <td>${escapeHtml(item.nome_viabilizador || '-')}</td>
            <td>${escapeHtml(item.numero_obra || '-')}</td>
            <td>${escapeHtml(item.data_realizacao || '-')}</td>
            <td>${escapeHtml(item.acesso_local || '-')}</td>
            <td>${escapeHtml(item.tipo_equipes_sugeridas || '-')}</td>
            <td>${escapeHtml(item.quantidade_lm ?? '-')}</td>
            <td>${escapeHtml(item.quantidade_lv ?? '-')}</td>
            <td>${escapeHtml(item.obra_recusa ?? 'N/A')}</td>
            <td>${escapeHtml(item.localizacao || '-')}</td>
            <td class="links-cell">${linksHtml}</td>
        `;
        tbody.appendChild(row);
    });
}

function updateKPIs(data) {
    const total = data.length;
    const aprovadas = data.filter((item) => !item.obra_recusa || item.obra_recusa === '').length;
    const recusadas = data.filter((item) => item.obra_recusa && item.obra_recusa !== '').length;
    const taxa = total > 0 ? Math.round((aprovadas / total) * 100) : 0;
    const set = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    set('kpi-total', total);
    set('kpi-aprovadas', aprovadas);
    set('kpi-recusadas', recusadas);
    set('kpi-taxa', taxa + '%');
}

function renderCharts(data) {
    if (chartDaily) chartDaily.destroy();
    if (chartViabilizador) chartViabilizador.destroy();
    if (chartLocalidade) chartLocalidade.destroy();

    const dailyCounts = {};
    data.forEach((item) => {
        const d = item.data_realizacao || '';
        dailyCounts[d] = (dailyCounts[d] || 0) + 1;
    });
    const dailyLabels = Object.keys(dailyCounts).sort();
    const dailyData = dailyLabels.map((d) => dailyCounts[d]);
    const canvasDaily = document.getElementById('chart-daily');
    if (canvasDaily) {
        chartDaily = new Chart(canvasDaily, {
            type: 'line',
            data: {
                labels: dailyLabels,
                datasets: [{ label: 'Viabilidades', data: dailyData, borderColor: '#005288', backgroundColor: 'rgba(0,82,136,0.1)', tension: 0.2 }],
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } },
        });
    }

    const viabCounts = {};
    data.forEach((item) => {
        const n = item.nome_viabilizador || '(sem nome)';
        viabCounts[n] = (viabCounts[n] || 0) + 1;
    });
    const viabLabels = Object.keys(viabCounts);
    const viabData = viabLabels.map((n) => viabCounts[n]);
    const canvasViab = document.getElementById('chart-viabilizador');
    if (canvasViab) {
        chartViabilizador = new Chart(canvasViab, {
            type: 'bar',
            data: {
                labels: viabLabels,
                datasets: [{ label: 'Viabilidades', data: viabData, backgroundColor: '#005288' }],
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } },
        });
    }

    const locCounts = {};
    data.forEach((item) => {
        const loc = item.localizacao || '(sem localização)';
        locCounts[loc] = (locCounts[loc] || 0) + 1;
    });
    const locLabels = Object.keys(locCounts);
    const locData = locLabels.map((l) => locCounts[l]);
    const canvasLoc = document.getElementById('chart-localidade');
    if (canvasLoc) {
        chartLocalidade = new Chart(canvasLoc, {
            type: 'pie',
            data: {
                labels: locLabels,
                datasets: [{ data: locData, backgroundColor: ['#005288', '#0077b6', '#00a3e0', '#5a6c7a', '#2d8a5e'] }],
            },
            options: { responsive: true },
        });
    }
}

const applyFiltersBtn = document.getElementById('btn-apply-filters');
if (applyFiltersBtn) applyFiltersBtn.addEventListener('click', loadData);

const exportBtn = document.getElementById('btn-export-xls');
if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        window.location = '/export?' + getFilterParams().toString();
    });
}
