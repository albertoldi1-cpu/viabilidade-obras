/**
 * Backend - Viabilidade de Obras (Engelmig)
 * Banco: better-sqlite3 (schema único, migração automática).
 * Arquivos: local (disco) ou S3 (nuvem) via STORAGE_TYPE.
 */

const express = require('express');
const path = require('path');
const multer = require('multer');
const XLSX = require('xlsx');
const { v4: uuidv4 } = require('uuid');

const db = require('./db');
const storage = require('./storage');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas explícitas ANTES do static (para não serem engolidas por arquivos)
app.get('/health', (req, res) => {
    res.json({ ok: true, storage: storage.storageType, message: 'Backend viabilidade (better-sqlite3)' });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.use(express.static(path.join(__dirname)));

// --- Multer: local = disco; S3 = memória (buffer para upload) ---
const isS3 = storage.storageType === 's3';
let uploadsDir = path.join(__dirname, 'uploads');
if (!isS3) {
    const local = require('./storage/local');
    uploadsDir = local.uploadsDir;
    require('fs').mkdirSync(uploadsDir, { recursive: true });
}

const multerStorage = isS3
    ? multer.memoryStorage()
    : multer.diskStorage({
          destination: (req, file, cb) => cb(null, uploadsDir),
          filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname || '').toLowerCase()),
      });

const upload = multer({
    storage: multerStorage,
    limits: { fileSize: 5 * 1024 * 1024, files: 10 },
    fileFilter: (req, file, cb) => {
        const allowed = /\.(jpe?g|png|gif|webp)$/i.test(file.originalname || '');
        if (allowed) cb(null, true);
        else cb(new Error('Apenas imagens (jpg, png, gif, webp) são permitidas.'), false);
    },
});

// --- Helpers ---
function parseNum(val) {
    if (val === '' || val === undefined || val === null) return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
}
function sanitizeStr(val) {
    if (val === undefined || val === null) return '';
    return String(val).trim().slice(0, 500);
}

// --- POST /submit ---
app.post('/submit', upload.any(), async (req, res) => {
    const body = req.body || {};
    const files = req.files || [];

    const nomeViabilizador = sanitizeStr(body['nome-viabilizador']);
    const numeroObra = sanitizeStr(body['numero-obra']);
    const dataRealizacao = sanitizeStr(body['data-realizacao']);
    const acessoLocal = sanitizeStr(body['acesso-local']);

    if (!nomeViabilizador || !numeroObra || !dataRealizacao || !acessoLocal) {
        return res.status(400).json({
            error: 'Campos obrigatórios: nome do viabilizador, número da obra, data de realização e acesso ao local.',
        });
    }

    const id = uuidv4();
    const createdAt = new Date().toISOString();

    let imageKeys = [];
    try {
        imageKeys = await storage.save(files);
    } catch (e) {
        console.error('Erro ao salvar arquivos:', e);
        return res.status(500).json({
            error: 'Falha ao salvar arquivos.',
            detail: e.message || String(e),
        });
    }

    const row = {
        id,
        nome_viabilizador: nomeViabilizador,
        numero_obra: numeroObra,
        data_realizacao: dataRealizacao,
        localidade: sanitizeStr(body['localidade']),
        tipo_obra: sanitizeStr(body['tipo-obra']),
        dados_projeto_confere_rede: sanitizeStr(body['dados-projeto-rede']),
        necessidade_alteracao: sanitizeStr(body['necessidade-alteracao']),
        acesso_local: acessoLocal,
        necessidade_acesso: sanitizeStr(body['necessidade-acesso']),
        apoio_necessario: sanitizeStr(body['apoio-necessario']),
        tipo_equipes_sugeridas: sanitizeStr(body['tipo-equipes-sugeridas']),
        desligamento_necessario: sanitizeStr(body['desligamento-necessario']),
        trecho_desligamento: sanitizeStr(body['trecho-desligamento']),
        equipamento_referencia: sanitizeStr(body['equipamento-referencia']),
        atividade_linha_viva: sanitizeStr(body['atividade-linha-viva']),
        referencia_linha_viva: sanitizeStr(body['referencia-linha-viva']),
        quantidade_lm: parseNum(body['quantidade-lm']) ?? 0,
        quantidade_lv: parseNum(body['quantidade-lv']) ?? 0,
        localizacao: sanitizeStr(body['localizacao']),
        longitude: parseNum(body['longitude']),
        latitude: parseNum(body['latitude']),
        images: JSON.stringify(imageKeys),
        created_at: createdAt,
    };

    try {
        db.insertViabilidade(row);
        res.status(201).json({ message: 'Viabilidade registrada com sucesso.', id: row.id });
    } catch (err) {
        const detail = err && (err.message || err.toString());
        console.error('Erro ao salvar viabilidade:', detail);
        if (err && err.stack) console.error(err.stack);
        res.status(500).json({
            error: 'Falha ao salvar no banco de dados.',
            detail: detail || 'Erro desconhecido',
        });
    }
});

// --- GET /data ---
app.get('/data', (req, res) => {
    const { startDate, endDate, nome, localizacao, acesso, recusa } = req.query;
    try {
        const rows = db.getViabilidades({
            startDate,
            endDate,
            nome,
            localizacao,
            acesso,
            recusa,
        });
        res.json(rows || []);
    } catch (err) {
        console.error('Erro ao consultar dados:', err);
        res.status(500).json({ error: 'Falha ao consultar o banco de dados.' });
    }
});

// --- GET /viabilidades/:id ---
app.get('/viabilidades/:id', (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID não informado.' });
    try {
        const row = db.getViabilidadeById(id);
        if (!row) return res.status(404).json({ error: 'Viabilidade não encontrada.' });
        res.json(row);
    } catch (err) {
        console.error('Erro ao buscar viabilidade:', err);
        res.status(500).json({ error: 'Falha ao consultar o banco de dados.' });
    }
});

// --- GET /export ---
app.get('/export', (req, res) => {
    const { startDate, endDate, nome, localizacao, acesso, recusa } = req.query;
    try {
        const rows = db.getViabilidades({
            startDate,
            endDate,
            nome,
            localizacao,
            acesso,
            recusa,
        });
        const baseUrl = `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
        const data = (rows || []).map((row) => {
            const out = { ...row };
            let links = [];
            try {
                const images = typeof row.images === 'string' ? JSON.parse(row.images || '[]') : row.images || [];
                if (Array.isArray(images) && images.length) {
                    links = images.map((f) => `${baseUrl}/upload/${encodeURIComponent(f)}`);
                }
            } catch (e) {}
            out.links_imagens = links.length ? links.join('\n') : '';
            return out;
        });
        const ws = XLSX.utils.json_to_sheet(data);
        const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
        let colLinks = -1;
        for (let c = range.s.c; c <= range.e.c; c++) {
            const cell = ws[XLSX.utils.encode_cell({ r: 0, c })];
            if (cell && cell.v === 'links_imagens') {
                colLinks = c;
                cell.v = 'Links para download das imagens';
                break;
            }
        }
        for (let r = 1; r <= range.e.r; r++) {
            if (colLinks >= 0) {
                const ref = XLSX.utils.encode_cell({ r, c: colLinks });
                if (ws[ref] && ws[ref].v) {
                    const firstUrl = String(ws[ref].v).split('\n')[0];
                    if (firstUrl) ws[ref].l = { Target: firstUrl, Tooltip: 'Baixar imagem' };
                }
            }
        }
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Viabilidades');
        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
        res.setHeader('Content-Disposition', 'attachment; filename="viabilidades.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) {
        console.error('Erro ao exportar:', err);
        res.status(500).json({ error: 'Falha ao exportar dados.' });
    }
});

// --- GET /upload/:filename ---
app.get('/upload/:filename', (req, res) => {
    const key = path.basename(req.params.filename);
    if (!key) return res.status(400).end();
    storage.serve(key, res).then((sent) => {
        if (!sent) res.status(404).end();
    }).catch(() => res.status(500).end());
});

// --- Erro multer ---
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'Arquivo muito grande. Máximo 5 MB por imagem.' });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ error: 'Máximo de 10 imagens por envio.' });
        }
    }
    if (err.message && err.message.includes('Apenas imagens')) {
        return res.status(400).json({ error: err.message });
    }
    next(err);
});

// --- Inicialização ---
try {
    db.getDb();
} catch (e) {
    console.error('Erro ao inicializar banco de dados:', e);
    process.exit(1);
}

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
    console.log('\n  Backend viabilidade (better-sqlite3)');
    console.log('  Local:    http://localhost:' + PORT + '/');
    if (HOST === '0.0.0.0') {
        console.log('  Rede:     http://<seu-IP>:' + PORT + '/ (compartilhe com outros na mesma rede)');
    }
    console.log('  Saúde:    http://localhost:' + PORT + '/health\n');
});
