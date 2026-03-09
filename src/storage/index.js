/**
 * Camada de armazenamento de arquivos: local (disco) ou S3 (nuvem).
 * STORAGE_TYPE=local (padrão) | s3
 */

const storageType = (process.env.STORAGE_TYPE || 'local').toLowerCase();
let adapter = null;

function getAdapter() {
    if (adapter) return adapter;
    if (storageType === 's3') {
        adapter = require('./s3');
    } else {
        adapter = require('./local');
    }
    return adapter;
}

async function save(files) {
    const adp = getAdapter();
    return adp.save(files);
}

async function serve(key, res) {
    const adp = getAdapter();
    const result = adp.serve(key, res);
    return result && typeof result.then === 'function' ? result : Promise.resolve(result);
}

function getUploadsDir() {
    if (storageType !== 'local') return null;
    return require('./local').uploadsDir;
}

function isS3() {
    return storageType === 's3';
}

module.exports = {
    save,
    serve,
    getUploadsDir,
    storageType,
};
