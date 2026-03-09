/**
 * Teste de envio do formulário (POST /submit).
 * Uso: node scripts/test-submit.js
 * Requer Node 18+ (fetch nativo).
 *
 * IMPORTANTE: Pare o servidor antigo (Ctrl+C) e inicie de novo com:
 *   npm start
 * Depois rode este script.
 */

const baseUrl = 'http://localhost:3000';

async function checkHealth() {
    const r = await fetch(baseUrl + '/health');
    const j = await r.json().catch(() => ({}));
    if (j.ok && j.message && j.message.includes('better-sqlite3')) {
        console.log('Servidor OK (backend novo):', j.message);
        return true;
    }
    console.log('Aviso: servidor pode ser versão antiga. Reinicie com: npm start');
    return false;
}

const form = new FormData();
form.append('nome-viabilizador', 'Afonso Henrique');
form.append('data-realizacao', '2026-03-08');
form.append('numero-obra', 'OBRA-TESTE-001');
form.append('acesso-local', 'sim');
form.append('localidade', 'São Paulo');
form.append('tipo-obra', 'urbano');
form.append('dados-projeto-rede', 'sim');
form.append('necessidade-alteracao', '');
form.append('necessidade-acesso', '');
form.append('tipo-equipes-sugeridas', 'Linha Morta, Linha Viva');
form.append('desligamento-necessario', 'sim');
form.append('trecho-desligamento', 'Trecho teste');
form.append('equipamento-referencia', 'Equip. ref');
form.append('atividade-linha-viva', '');
form.append('referencia-linha-viva', '');
form.append('quantidade-lm', '1');
form.append('quantidade-lv', '1');
form.append('localizacao', 'Rua Teste, 123');
form.append('longitude', '123.45');
form.append('latitude', '-23.55');
form.append('apoio-necessario', '');

async function run() {
    try {
        await checkHealth();
        const res = await fetch(baseUrl + '/submit', { method: 'POST', body: form });
        const text = await res.text();
        console.log('Status:', res.status);
        console.log('Response:', text);
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            data = {};
        }
        if (data.id) console.log('ID criado:', data.id);
        if (data.error) console.log('Erro:', data.error);
        if (data.detail) console.log('Detalhe:', data.detail);
        process.exit(res.ok ? 0 : 1);
    } catch (err) {
        console.error('Erro:', err.message);
        console.log('Certifique-se de que o servidor está rodando: npm start');
        process.exit(1);
    }
}

run();
