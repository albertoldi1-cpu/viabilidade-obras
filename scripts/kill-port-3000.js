/**
 * Encerra o processo que está usando a porta 3000 (macOS/Linux).
 * Uso: node scripts/kill-port-3000.js
 * Depois: npm start
 */

const { execSync } = require('child_process');
const port = process.env.PORT || 3000;

try {
    const pids = execSync(`lsof -ti :${port}`, { encoding: 'utf8' }).trim();
    if (pids) {
        execSync(`kill -9 ${pids}`, { stdio: 'inherit' });
        console.log(`Porta ${port} liberada (processo encerrado).`);
    } else {
        console.log(`Nenhum processo na porta ${port}.`);
    }
} catch (e) {
    if (e.status === 1) {
        console.log(`Nenhum processo na porta ${port}.`);
    } else {
        console.error(e.message);
        process.exit(1);
    }
}
