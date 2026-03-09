/**
 * Armazenamento local em disco (pasta uploads).
 */

const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '..', 'uploads');

function ensureDir() {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
}

/**
 * Salva arquivos já gravados em disco pelo multer (destination = uploadsDir).
 * Retorna a lista de nomes de arquivo (keys) para guardar no banco.
 * @param {Array<{ path: string, filename: string }>} files - arquivos do multer.diskStorage
 * @returns {string[]} nomes dos arquivos
 */
function save(files) {
    ensureDir();
    return (files || []).map((f) => f.filename);
}

/**
 * Resolve o caminho local de um arquivo pelo nome (key).
 */
function getPath(key) {
    return path.join(uploadsDir, path.basename(key));
}

/**
 * Verifica se o arquivo existe e envia na resposta (para GET /upload/:filename).
 */
function serve(key, res) {
    const filepath = getPath(key);
    if (!fs.existsSync(filepath)) return false;
    res.sendFile(filepath);
    return true;
}

module.exports = {
    save,
    getPath,
    serve,
    uploadsDir,
};
