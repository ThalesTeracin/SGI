# Deploy do SGI em Produção

Arquitetura de produção:
- **Landing page**: site estático em `landing/` (domínio raiz, ex: `seudominio.com.br`)
- **Aplicação**: React em `client/` (subdomínio `app.seudominio.com.br`)
- **Backend**: Node.js em `server/` (`app.seudominio.com.br/api`)
- **Banco**: PostgreSQL
- **Proxy/SSL**: Traefik com Let's Encrypt automático
- **CI/CD**: GitHub Actions

---

## Pré-requisitos

- Conta Stripe (test ou live)
- Domínio próprio
- VPS com Docker e Docker Compose instalados
- Repositório no GitHub

---

## 1. Configurar Stripe

### 1.1 Obter chaves

1. Acesse https://dashboard.stripe.com
2. Copie:
   - `STRIPE_SECRET_KEY` (`sk_test_` para teste, `sk_live_` para produção)
   - `STRIPE_WEBHOOK_SECRET` (veja abaixo)

### 1.2 Criar produtos e preços

```bash
cd server
STRIPE_SECRET_KEY=sk_test_xxx npm run stripe:setup
```

### 1.3 Webhook

Local:
```bash
stripe login
stripe listen --forward-to localhost:3001/api/billing/webhook
```

Produção: configure no dashboard Stripe:
- URL: `https://app.seudominio.com.br/api/billing/webhook`
- Eventos:
  - `checkout.session.completed`
  - `invoice.payment_succeeded`
  - `customer.subscription.deleted`

---

## 2. Configurar VPS

### 2.1 Clone o repositório

```bash
git clone <seu-repo>
cd Saas
```

### 2.2 Criar arquivo `.env`

```bash
cp .env.example .env
```

Edite com seus valores reais:

```env
# Domínios
APP_DOMAIN=app.seudominio.com.br
LANDING_DOMAIN=seudominio.com.br
WWW_DOMAIN=www.seudominio.com.br
ACME_EMAIL=contato@seudominio.com.br

# PostgreSQL
POSTGRES_USER=sgi
POSTGRES_PASSWORD=senha-forte-aqui
POSTGRES_DB=sgi

# JWT (mínimo 32 caracteres)
JWT_ACCESS_SECRET=...
JWT_REFRESH_SECRET=...

# Stripe
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# E-mail (escolha um)
RESEND_API_KEY=re_xxx
# SENDGRID_API_KEY=SG.xxx
FROM_EMAIL=SGI <contato@sgi-inspecoes.com.br>

# Google Analytics (opcional)
VITE_GA_ID=G-XXXXXXXXXX

# Backup
BACKUP_RETENTION_DAYS=7
BACKUP_SCHEDULE=0 2 * * *
```

### 2.3 Subir a stack

```bash
docker-compose up --build -d
```

O Traefik gerencia SSL automaticamente via Let's Encrypt.

---

## 3. Configurar DNS

Aponte os registros A para o IP da sua VPS:

```
seudominio.com.br     A     <IP_DA_VPS>
www.seudominio.com.br A     <IP_DA_VPS>
app.seudominio.com.br A     <IP_DA_VPS>
```

---

## 4. CI/CD com GitHub Actions

### 4.1 Secrets do GitHub

No repositório, vá em **Settings > Secrets and variables > Actions** e adicione:

| Secret | Descrição |
|--------|-----------|
| `SSH_HOST` | IP ou domínio da VPS |
| `SSH_USER` | usuário SSH (ex: `root` ou `ubuntu`) |
| `SSH_PRIVATE_KEY` | chave privada SSH completa |
| `SSH_PORT` | porta SSH (padrão: 22) |
| `PROJECT_PATH` | caminho do projeto na VPS (ex: `/root/sgi`) |

### 4.2 Deploy automático

A cada push na branch `main`:
1. CI roda testes, lint e builds
2. CD conecta na VPS via SSH
3. Faz `git pull`
4. Roda `docker-compose up --build -d`

---

## 5. Google Analytics

Para rastrear visitas e conversões:

1. Crie uma propriedade no Google Analytics 4: https://analytics.google.com
2. Copie o Measurement ID (formato `G-XXXXXXXXXX`)
3. Adicione ao `.env`:

```env
VITE_GA_ID=G-XXXXXXXXXX
```

4. Refaça o deploy para aplicar a variável nos builds estáticos

Eventos rastreados automaticamente:
- `page_view` em todas as páginas do app e landing
- `click_cta_*` nos botões da landing page
- `signup_completed` ao finalizar cadastro
- `begin_checkout` ao iniciar upgrade de plano

---

## 6. E-mail real

O SGI suporta envio via Resend ou SendGrid. Recomendamos Resend pela simplicidade.

### Resend

1. Crie conta em https://resend.com
2. Verifique seu domínio
3. Gere uma API key (`re_xxx`)
4. Adicione ao `.env`:

```env
RESEND_API_KEY=re_xxx
FROM_EMAIL=SGI <contato@sgi-inspecoes.com.br>
```

### SendGrid (alternativa)

```env
SENDGRID_API_KEY=SG.xxx
FROM_EMAIL=contato@sgi-inspecoes.com.br
```

Em desenvolvimento, e-mails são simulados no console.

---

## 7. Backup automático

O serviço `sgi-backup` roda backups diários do PostgreSQL e uploads. Configure no `.env`:

```env
BACKUP_RETENTION_DAYS=7
BACKUP_SCHEDULE=0 2 * * *
```

Backups são salvos em `./backups/` na VPS.

Para backup manual:

```bash
docker exec sgi-backup /usr/local/bin/sgi-backup 7
```

---

## 8. Testes E2E

Instale os navegadores:

```bash
cd e2e
npm install
npx playwright install --with-deps
```

Rode os testes:

```bash
npm run test
```

---

## 9. Primeiros passos após deploy

1. Acesse `https://seudominio.com.br` (landing page)
2. Acesse `https://app.seudominio.com.br` (app)
3. Cadastre-se pelo formulário público
4. Teste login e fluxo de upgrade de plano
5. Verifique a página `/billing/success` após um pagamento
6. Confira e-mails de boas-vindas e redefinição de senha

---

## 10. Monitoramento

Verifique logs:

```bash
docker-compose logs -f traefik
docker-compose logs -f server
docker-compose logs -f client
docker-compose logs -f landing
docker-compose logs -f backup
```
