/**
 * Schema único da tabela viabilidades.
 * Fonte de verdade para criação e migração.
 */

const TABLE_NAME = 'viabilidades';

const COLUMNS = [
    { name: 'id', type: 'TEXT', primaryKey: true },
    { name: 'nome_viabilizador', type: 'TEXT', notNull: true },
    { name: 'numero_obra', type: 'TEXT', notNull: true },
    { name: 'data_realizacao', type: 'TEXT', notNull: true },
    { name: 'localidade', type: 'TEXT' },
    { name: 'tipo_obra', type: 'TEXT' },
    { name: 'dados_projeto_confere_rede', type: 'TEXT' },
    { name: 'necessidade_alteracao', type: 'TEXT' },
    { name: 'acesso_local', type: 'TEXT', notNull: true },
    { name: 'necessidade_acesso', type: 'TEXT' },
    { name: 'apoio_necessario', type: 'TEXT' },
    { name: 'tipo_equipes_sugeridas', type: 'TEXT' },
    { name: 'desligamento_necessario', type: 'TEXT' },
    { name: 'trecho_desligamento', type: 'TEXT' },
    { name: 'equipamento_referencia', type: 'TEXT' },
    { name: 'atividade_linha_viva', type: 'TEXT' },
    { name: 'referencia_linha_viva', type: 'TEXT' },
    { name: 'quantidade_lm', type: 'INTEGER', default: 0 },
    { name: 'quantidade_lv', type: 'INTEGER', default: 0 },
    { name: 'localizacao', type: 'TEXT' },
    { name: 'longitude', type: 'REAL' },
    { name: 'latitude', type: 'REAL' },
    { name: 'images', type: 'TEXT' },
    { name: 'obra_recusa', type: 'TEXT' },
    { name: 'created_at', type: 'TEXT', notNull: true },
];

function buildCreateTableSql() {
    const parts = COLUMNS.map((c) => {
        let def = `${c.name} ${c.type}`;
        if (c.primaryKey) def += ' PRIMARY KEY';
        if (c.notNull) def += ' NOT NULL';
        if (c.default !== undefined) def += ` DEFAULT ${c.default}`;
        return def;
    });
    return `CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (${parts.join(', ')})`;
}

function getColumnNames() {
    return COLUMNS.map((c) => c.name);
}

module.exports = {
    TABLE_NAME,
    COLUMNS,
    buildCreateTableSql,
    getColumnNames,
};
