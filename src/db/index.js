/**
 * Camada de banco de dados - better-sqlite3 (síncrono, mais estável).
 * Schema único e migração automática de colunas faltantes.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { buildCreateTableSql, getColumnNames, TABLE_NAME } = require('./schema');

const dbDir = path.join(__dirname, '..');
const dbPath = process.env.DATABASE_PATH || path.join(dbDir, 'data.db');

let db = null;

function getDb() {
    if (db) return db;
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initSchema();
    return db;
}

function initSchema() {
    const database = db;
    database.exec(buildCreateTableSql());

    const existing = database.prepare(`PRAGMA table_info(${TABLE_NAME})`).all();
    const existingNames = new Set(existing.map((r) => r.name));
    const desired = getColumnNames();

    for (const colName of desired) {
        if (existingNames.has(colName)) continue;
        const col = require('./schema').COLUMNS.find((c) => c.name === colName);
        if (!col) continue;
        let type = col.type;
        try {
            database.exec(`ALTER TABLE ${TABLE_NAME} ADD COLUMN ${colName} ${type}`);
            existingNames.add(colName);
        } catch (e) {
            if (!e.message || !e.message.includes('duplicate column name')) {
                console.warn('Migration ADD COLUMN', colName, e.message);
            }
        }
    }

    database.exec('CREATE INDEX IF NOT EXISTS idx_viabilidades_data ON viabilidades(data_realizacao)');
    database.exec('CREATE INDEX IF NOT EXISTS idx_viabilidades_viabilizador ON viabilidades(nome_viabilizador)');
}

function insertViabilidade(row) {
    const database = getDb();
    const columns = getColumnNames();
    const placeholders = columns.map(() => '?').join(', ');
    const sql = `INSERT INTO ${TABLE_NAME} (${columns.join(', ')}) VALUES (${placeholders})`;
    const values = columns.map((col) => {
        const v = row[col];
        if (v === undefined || v === '') return null;
        return v;
    });
    database.prepare(sql).run(values);
    return row.id;
}

function getViabilidades(filters = {}) {
    const database = getDb();
    let sql = `SELECT * FROM ${TABLE_NAME} WHERE 1=1`;
    const params = [];

    if (filters.startDate) {
        sql += ' AND data_realizacao >= ?';
        params.push(filters.startDate);
    }
    if (filters.endDate) {
        sql += ' AND data_realizacao <= ?';
        params.push(filters.endDate);
    }
    if (filters.nome) {
        sql += ' AND nome_viabilizador LIKE ?';
        params.push('%' + String(filters.nome).trim() + '%');
    }
    if (filters.localizacao) {
        sql += ' AND localizacao LIKE ?';
        params.push('%' + String(filters.localizacao).trim() + '%');
    }
    if (filters.acesso) {
        sql += ' AND acesso_local = ?';
        params.push(filters.acesso);
    }
    if (filters.recusa) {
        sql += ' AND obra_recusa = ?';
        params.push(filters.recusa);
    }

    sql += ' ORDER BY data_realizacao DESC, created_at DESC';
    return database.prepare(sql).all(...params);
}

function getViabilidadeById(id) {
    const database = getDb();
    return database.prepare(`SELECT * FROM ${TABLE_NAME} WHERE id = ?`).get(id) || null;
}

function close() {
    if (db) {
        db.close();
        db = null;
    }
}

module.exports = {
    getDb,
    initSchema,
    insertViabilidade,
    getViabilidades,
    getViabilidadeById,
    getColumnNames,
    close,
};
