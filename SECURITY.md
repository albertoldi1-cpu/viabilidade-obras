# Segurança – Viabilidade de Obras

Resumo das vulnerabilidades tratadas neste projeto.

## Ajustes realizados

### 1. XSS (Cross-Site Scripting)
- **Relatórios (checklist.js):** Dados da API (nome, obra, localidade, etc.) passam por `escapeHtml()` antes de serem inseridos na tabela, evitando execução de script malicioso.
- **Cadastro (form-flow.js):** Nome dos arquivos de upload é exibido com `textContent` e `setAttribute('title')`, sem usar HTML, evitando XSS via nome de arquivo.

### 2. Exposição de erros em produção
- Em `NODE_ENV=production`, as respostas 500 **não** incluem o campo `detail` com mensagem ou stack do erro, reduzindo vazamento de informação interna.

### 3. Headers de segurança (Helmet)
- Uso de **helmet** para definir headers seguros (X-Content-Type-Options, X-Frame-Options, etc.).  
- `contentSecurityPolicy` está desativada para manter compatibilidade com CDN (ex.: Chart.js) e recursos externos; pode ser configurada depois se necessário.

### 4. Dependência vulnerável (xlsx)
- **xlsx** (SheetJS) foi substituído por **exceljs** na exportação XLSX, removendo vulnerabilidades conhecidas (Prototype Pollution e ReDoS) sem correção na biblioteca original.
- `npm audit` passa sem vulnerabilidades reportadas.

### 5. Já existente no projeto
- **SQL:** Consultas usam parâmetros preparados (better-sqlite3), sem concatenação de entrada do usuário.
- **Upload:** Apenas extensões de imagem permitidas; nome do arquivo no disco é UUID + extensão validada; limite de tamanho e quantidade.
- **Path traversal:** Rota `/upload/:filename` usa `path.basename()` antes de servir o arquivo.

## Recomendações
- Manter `NODE_ENV=production` em produção (Render e outros).
- Rodar `npm audit` após atualizar dependências.
- Para dados sensíveis ou multi-usuário, considerar autenticação e autorização (ex.: login, RBAC).
