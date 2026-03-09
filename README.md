# Viabilidade de Obras – Checklist Web

Aplicação web para cadastro e relatórios de viabilidade de obras.

## Como rodar (local)

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Inicie o servidor:
   ```bash
   npm start
   ```

3. Abra no navegador: [http://localhost:3000/](http://localhost:3000/)

Para outra porta: `PORT=4000 npm start`.

**Se aparecer "Cannot GET /health" ou o formulário não salvar:** outro processo está usando a porta 3000 (servidor antigo). Faça o seguinte:

1. **Parar o processo na porta 3000** e subir o servidor correto:
   ```bash
   npm run restart
   ```
   (Isso encerra o que está na porta 3000 e inicia o backend atual.)

2. Ou manualmente: no terminal onde o servidor está rodando, pressione **Ctrl+C**. Depois:
   ```bash
   npm start
   ```

3. Confirme que é o backend novo: abra **http://localhost:3000/health** — deve aparecer um JSON com `"message": "Backend viabilidade (better-sqlite3)"`. Se aparecer "Cannot GET /health", o processo antigo ainda está no ar; use `npm run restart`.

**Testar envio pelo terminal:** com o servidor no ar, rode `npm run test:submit`.

**Limpar dados (iniciar do zero com dados reais):** para remover todos os cadastros e imagens enviadas, rode `npm run clear-data`.

---

## Compartilhar o formulário na web

O servidor escuta em **0.0.0.0** por padrão, então aceita conexões de fora do próprio computador.

### Na mesma rede (Wi‑Fi / LAN)

1. Descubra o IP da máquina onde o servidor está rodando:
   - **macOS/Linux:** no terminal, `ifconfig | grep "inet "` ou `ip addr` (use o IP da interface Wi‑Fi ou Ethernet, ex.: 192.168.1.10).
   - **Windows:** `ipconfig` (campo “Endereço IPv4”).
2. Com o servidor no ar (`npm start`), em outro celular ou computador na **mesma rede**, abra no navegador:
   ```text
   http://<IP-DO-SERVIDOR>:3000/
   ```
   Exemplo: `http://192.168.1.10:3000/`
3. Compartilhe esse link para as pessoas preencherem o formulário.

Se a porta 3000 estiver bloqueada no roteador ou firewall, libere a porta ou use a mesma máquina para acessar.

### Na internet (deploy)

Para que qualquer pessoa acesse pela internet (por um link público), é preciso colocar a aplicação em um servidor na nuvem. Duas opções simples:

#### Opção 1: Render (grátis para começar)

**→ Guia completo: [DEPLOY-RENDER.md](DEPLOY-RENDER.md)**

1. Crie uma conta em [render.com](https://render.com).
2. **New → Web Service**; conecte o repositório Git do projeto (GitHub/GitLab).
3. Configure:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Root directory:** (deixe em branco se o código estiver na raiz do repo).
4. Em **Environment** defina `PORT` (o Render informa a porta; muitas vezes já existe a variável).
5. Deploy. O Render gera uma URL como `https://seu-app.onrender.com` — use esse link para compartilhar o formulário.

**Observação:** no plano gratuito o serviço “dorme” após inatividade; o primeiro acesso pode demorar alguns segundos. O SQLite e a pasta `uploads` são efêmeros (podem ser apagados em novo deploy). Para uso sério, use banco e arquivos persistentes (ex.: S3 para imagens).

#### Opção 2: Servidor próprio (VPS) ou máquina sempre ligada

1. Instale Node.js na máquina/servidor.
2. Envie o projeto (Git, FTP, etc.), rode `npm install` e `npm start` (ou use **pm2** para manter o processo no ar).
3. Use o IP público do servidor (ou um domínio apontando para ele) e a porta 3000, ex.: `http://seu-dominio.com:3000/`.
4. Para HTTPS, use um proxy reverso (Nginx ou Caddy) com certificado (ex.: Let’s Encrypt).

### Link rápido temporário (ngrok)

Se você só quer um link público **temporário** sem deploy:

1. Instale o [ngrok](https://ngrok.com).
2. Com o servidor rodando localmente (`npm start`), em outro terminal:
   ```bash
   ngrok http 3000
   ```
3. O ngrok exibe uma URL pública (ex.: `https://abc123.ngrok.io`). Compartilhe esse link; quando fechar o ngrok, o link deixa de funcionar.

---

## Backend (estrutura)

### Banco de dados

- **Motor:** SQLite via `better-sqlite3` (API síncrona, mais estável que `sqlite3`).
- **Arquivo:** `src/data.db` (criado automaticamente). Caminho customizável com `DATABASE_PATH`.
- **Schema único:** `src/db/schema.js` é a fonte de verdade. Migração automática adiciona colunas faltantes na subida do servidor.
- **Camada de acesso:** `src/db/index.js` (insert, consultas, índices).

### Armazenamento de arquivos

- **Local (padrão):** arquivos em `src/uploads/`. Definir `STORAGE_TYPE=local` ou omitir.
- **Nuvem (S3):** definir `STORAGE_TYPE=s3` e variáveis AWS (veja abaixo). Compatível com AWS S3, Cloudflare R2, MinIO, etc.
- **Camada:** `src/storage/` (adapters em `local.js` e `s3.js`).

### Variáveis de ambiente

Copie `.env.example` para `.env` e ajuste se necessário:

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta do servidor | 3000 |
| `DATABASE_PATH` | Caminho do arquivo SQLite | `./src/data.db` |
| `STORAGE_TYPE` | `local` ou `s3` | local |
| `AWS_ACCESS_KEY_ID` | Chave de acesso (S3) | - |
| `AWS_SECRET_ACCESS_KEY` | Chave secreta (S3) | - |
| `AWS_S3_BUCKET` | Nome do bucket | - |
| `AWS_REGION` | Região do bucket | us-east-1 |
| `AWS_ENDPOINT` | Opcional (R2, MinIO) | - |

---

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| **POST** | `/submit` | Recebe o formulário (multipart) e grava na tabela. Retorno: `{ message, id }` ou `{ error, detail }`. |
| **GET** | `/data` | Lista viabilidades (filtros: `startDate`, `endDate`, `nome`, `localizacao`, `acesso`, `recusa`). |
| **GET** | `/viabilidades/:id` | Consulta uma viabilidade pelo ID. |
| **GET** | `/export` | Exporta Excel (mesmos filtros de `/data`). |
| **GET** | `/upload/:filename` | Serve imagem (local) ou redireciona para URL assinada (S3). |

---

## Limites e validação

- Upload: 5 MB por arquivo, até 10 arquivos; apenas imagens (jpg, png, gif, webp).
- Campos obrigatórios validados no `POST /submit`.
- Respostas de erro em JSON com status HTTP adequado (400, 404, 500); em falha de banco, o campo `detail` traz a mensagem do erro.
