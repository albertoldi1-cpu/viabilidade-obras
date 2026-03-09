# Colocar o formulário online no Render.com

Guia passo a passo para deixar o formulário de viabilidade acessível na internet.

---

## Pré-requisito: repositório no GitHub

O Render conecta ao seu código via GitHub (ou GitLab). Se o projeto ainda não estiver no GitHub:

1. Crie uma conta em [github.com](https://github.com) (se ainda não tiver).
2. Crie um novo repositório (ex.: `viabilidade-obras`).
3. No terminal, na pasta do projeto:

   ```bash
   cd /caminho/para/checklist-web-app
   git init
   git add .
   git commit -m "Deploy no Render"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/viabilidade-obras.git
   git push -u origin main
   ```

---

## Deploy no Render

### 1. Criar conta no Render

- Acesse [render.com](https://render.com).
- Clique em **Get Started for Free** e crie a conta (ou faça login com GitHub).

### 2. Criar o Web Service

1. No painel do Render, clique em **New +** → **Web Service**.
2. **Connect a repository:** selecione o repositório do projeto (ex.: `viabilidade-obras`).  
   Se não aparecer, clique em **Connect account** e autorize o Render no GitHub.
3. Clique em **Connect** no repositório correto.

### 3. Configurar o serviço

O Render detecta o `render.yaml` ou permite configurar manualmente:

| Campo | Valor |
|-------|-------|
| **Name** | `viabilidade-obras` (ou outro nome) |
| **Region** | Oregon (US West) ou São Paulo (se disponível) |
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

Não é necessário alterar a porta: o Render define `PORT` automaticamente e o servidor já usa essa variável.

### 4. Deploy

1. Clique em **Create Web Service**.
2. Aguarde o build (1–3 minutos). O log mostra `npm install` e depois `npm start`.
3. Quando aparecer **Your service is live**, o formulário estará online.

### 5. Acessar o formulário

A URL será algo como:

```
https://viabilidade-obras.onrender.com
```

ou

```
https://viabilidade-obras-XXXX.onrender.com
```

Use esse link para compartilhar o formulário com os usuários.

---

## Importante (plano gratuito)

- **Serviço dorme:** após ~15 minutos sem acessos, o serviço entra em modo de economia. O primeiro acesso após isso pode levar 30–60 segundos.
- **Dados em disco:** no plano Free, SQLite e uploads ficam em disco efêmero. Em novo deploy ou reinício, os dados podem ser perdidos. Para uso contínuo, considere upgrade ou uso de banco e storage externos (ex.: PostgreSQL e S3).

---

## Atualizar o formulário depois

Após alterar o código:

```bash
git add .
git commit -m "Descrição da alteração"
git push
```

O Render detecta o push e faz um novo deploy automaticamente.
