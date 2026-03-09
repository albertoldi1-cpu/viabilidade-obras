/**
 * Armazenamento em nuvem (S3-compatível: AWS S3, Cloudflare R2, MinIO, etc.).
 * Configure: STORAGE_TYPE=s3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
 * AWS_S3_BUCKET, AWS_REGION (e opcionalmente AWS_ENDPOINT para R2/MinIO).
 */

const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

let client = null;
let bucket = null;
let baseUrl = null;

function getClient() {
    if (client) return { client, bucket };
    const region = process.env.AWS_REGION || 'us-east-1';
    bucket = process.env.AWS_S3_BUCKET;
    const endpoint = process.env.AWS_ENDPOINT; // para R2: https://<account_id>.r2.cloudflarestorage.com
    if (!bucket) {
        throw new Error('AWS_S3_BUCKET é obrigatório quando STORAGE_TYPE=s3');
    }
    client = new S3Client({
        region,
        ...(endpoint && { endpoint }),
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
        ...(process.env.AWS_ENDPOINT && { forcePathStyle: true }),
    });
    return { client, bucket };
}

/**
 * Salva arquivos (buffers do multer.memoryStorage) no S3.
 * @param {Array<{ buffer: Buffer, originalname: string, mimetype: string }>} files
 * @returns {Promise<string[]>} keys no bucket (para guardar no banco)
 */
async function save(files) {
    const { client: c, bucket: b } = getClient();
    const keys = [];
    for (const f of files || []) {
        const ext = path.extname(f.originalname || '').toLowerCase() || '.bin';
        const key = `viabilidades/${uuidv4()}${ext}`;
        await c.send(
            new PutObjectCommand({
                Bucket: b,
                Key: key,
                Body: f.buffer,
                ContentType: f.mimetype || 'application/octet-stream',
            })
        );
        keys.push(key);
    }
    return keys;
}

/**
 * Retorna URL assinada para download (válida por 1 hora).
 */
async function getSignedDownloadUrl(key) {
    const { client: c, bucket: b } = getClient();
    const cmd = new GetObjectCommand({ Bucket: b, Key: key });
    return getSignedUrl(c, cmd, { expiresIn: 3600 });
}

/**
 * Para S3 não servimos direto; redirecionamos para URL assinada.
 */
async function serve(key, res) {
    try {
        const url = await getSignedDownloadUrl(key);
        res.redirect(302, url);
        return true;
    } catch (e) {
        console.error('S3 getSignedUrl:', e);
        return false;
    }
}

module.exports = {
    save,
    serve,
    getSignedDownloadUrl,
};
