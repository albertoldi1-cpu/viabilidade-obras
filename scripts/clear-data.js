/**
 * Limpa todos os dados: viabilidades no banco e arquivos em uploads.
 * Uso: node scripts/clear-data.js
 * Execute apenas quando quiser iniciar do zero com dados reais.
 */

const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '..', 'src', 'data.db');
const uploadsDir = path.join(__dirname, '..', 'src', 'uploads');

const Database = require('better-sqlite3');

console.log('Limpando dados...');

try {
    const db = new Database(dbPath);
    const result = db.prepare('DELETE FROM viabilidades').run();
    console.log('  Banco:', result.changes, 'registros removidos da tabela viabilidades.');
    db.close();
} catch (e) {
    console.error('  Banco:', e.message);
}

if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir).filter((f) => !f.startsWith('.'));
    let removed = 0;
    for (const f of files) {
        try {
            fs.unlinkSync(path.join(uploadsDir, f));
            removed++;
        } catch (e) {
            console.warn('  Upload:', 'não foi possível remover', f);
        }
    }
    console.log('  Uploads:', removed, 'arquivo(s) removido(s).');
} else {
    console.log('  Uploads: pasta não existe.');
}

console.log('Limpeza concluída.');
