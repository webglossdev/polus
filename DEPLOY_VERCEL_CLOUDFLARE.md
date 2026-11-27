# Guia de Deploy em Produção — Polus (`polus.webglossdev.tech`) na Vercel + Cloudflare

Este guia descreve a publicação 100% gratuita do **Polus (13 eixos)** utilizando **Cloudflare** (DNS, SSL/TLS, WAF e Cache Rules), **Vercel** (hospedagem do frontend estático + Serverless Functions `/api/*`) e **Upstash Redis** (plano gratuito para persistência da telemetria consentida e do painel `/dados`).

---

## 1. Pré-requisitos e Arquitetura

- **Frontend + APIs na mesma origem (`https://polus.webglossdev.tech`)**:
  - `VITE_PAYWALL_ENABLED=`, `VITE_PAYWALL_EN_ENABLED=`, `VITE_PADDLE_CLIENT_TOKEN=` (paywall desativado)
  - `VITE_API_URL=` e `VITE_ASSETS_CDN=` (vazios — zero dependência de Render ou Pages externa)
  - `VITE_SITE_URL=https://polus.webglossdev.tech`
- **Serverless Functions (`frontend/api/*.mjs`)**:
  - `GET /api/geo` — leitura volátil de cabeçalhos de país/região/cidade (`cf-ipcountry`, `x-vercel-ip-country`, etc.), sem gravar IPs.
  - `POST /api/telemetry` — exige `consentAccepted: true`, sanitiza os **13 eixos** (`estrutura` até `tecnociencia`) e grava no Upstash Redis (`RPUSH polus:telemetry:events`).
  - `GET /api/telemetry-stats` — agrega estatísticas para `/dados` (`days`, `variant`) e exporta CSV/NDJSON quando autenticado com `Authorization: Bearer <POLUS_ADMIN_TOKEN>`.
- **Redirecionamento 301**: `12axes.webglossdev.tech/*` redireciona permanentemente (`301`) para `https://polus.webglossdev.tech/*` via `frontend/vercel.json`.

---

## 2. Configurar Upstash Redis (Gratuito) para Telemetria

1. Crie uma conta gratuita em [upstash.com](https://upstash.com/) e clique em **Create Database**.
2. Escolha o tipo **Redis**, região próxima ao público principal (ex.: `sa-east-1` São Paulo ou `us-east-1` para menor latência com a Vercel) e plano **Free**.
3. Na aba **REST API** do banco criado, copie:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. *(Alternativa via Vercel Marketplace)*: você também pode conectar **Upstash Redis / Vercel KV** direto na aba **Storage** do projeto na Vercel — o código aceita automaticamente `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` ou `KV_REST_API_URL`/`KV_REST_API_TOKEN`.

> **Nota**: Sem Redis configurado, `POST /api/telemetry` responde `204` com aviso no log (sem quebrar o quiz) e `/api/telemetry-stats` retorna `source: "empty"`.

---

## 3. Configurar Projeto na Vercel

1. Acesse [vercel.com](https://vercel.com/) → **Add New Project** e importe o repositório.
2. Em **Build & Development Settings**:
   - **Root Directory**: `open-12axes/frontend` *(ou `frontend`, caso `open-12axes` já seja a raiz do repositório)*.
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build` *(definido também em `frontend/vercel.json`)*
   - **Output Directory**: `dist`
3. Em **Settings → Environment Variables** (marque **Production** e **Preview**):
   - Variáveis públicas de build:
     - `VITE_SITE_URL` = `https://polus.webglossdev.tech`
     - `VITE_PAYWALL_ENABLED` = *(vazio)*
     - `VITE_PAYWALL_EN_ENABLED` = *(vazio)*
     - `VITE_PADDLE_CLIENT_TOKEN` = *(vazio)*
     - `VITE_API_URL` = *(vazio)*
     - `VITE_ASSETS_CDN` = *(vazio)*
   - Variáveis privadas de servidor (**nunca** use prefixo `VITE_`):
     - `UPSTASH_REDIS_REST_URL` = `https://...upstash.io`
     - `UPSTASH_REDIS_REST_TOKEN` = `AX...`
     - `POLUS_ADMIN_TOKEN` = gere um segredo longo aleatório (ex.: `openssl rand -hex 32`), usado apenas para baixar `?format=csv` ou `?format=ndjson` em `/api/telemetry-stats`.
4. Em **Settings → Domains**, adicione **ambos** os domínios:
   - `polus.webglossdev.tech` (domínio principal)
   - `12axes.webglossdev.tech` (receberá o redirect `301` configurado em `frontend/vercel.json`)
5. Faça um **Redeploy** após salvar todas as variáveis.

---

## 4. Configurar DNS, SSL, Cache e WAF no Cloudflare

No painel da Cloudflare para a zona `webglossdev.tech`:

### 4.1. Registros DNS
| Tipo | Nome | Conteúdo | Proxy status |
| --- | --- | --- | --- |
| `CNAME` | `polus` | `cname.vercel-dns.com` | Proxied (nuvem laranja) *ou DNS only durante a emissão inicial do SSL na Vercel* |
| `CNAME` | `12axes` | `cname.vercel-dns.com` | Proxied (nuvem laranja) |

> **Dica de verificação**: Se a Vercel demorar para emitir o certificado TLS inicial, deixe o proxy cinza (**DNS only**) por alguns minutos até a Vercel marcar **Valid Configuration** e depois ative a nuvem laranja (**Proxied**).

### 4.2. SSL/TLS
1. Vá em **SSL/TLS → Overview** e selecione **Full (strict)**.
2. Em **SSL/TLS → Edge Certificates**:
   - Ative **Always Use HTTPS**.
   - Ative **Minimum TLS Version**: `TLS 1.2`.
   - Ative **Automatic HTTPS Rewrites**.

### 4.3. Cache Rule (Crítico para `/api/*`)
1. Vá em **Caching → Cache Rules → Create rule**.
2. **Rule name**: `Bypass Polus API`
3. **If incoming requests match**: `URI Path` **starts with** `/api/` (e hostname `polus.webglossdev.tech`).
4. **Cache eligibility**: **Bypass cache**.
5. Salve e implante a regra. Isso garante que `/api/geo`, `/api/telemetry` e `/api/telemetry-stats` nunca sejam cacheados na borda e sempre entreguem os cabeçalhos reais (`cf-ipcountry`, `cf-region`, `cf-ipcity`).

### 4.4. WAF / Segurança (Opcional Recomendado)
1. Em **Security → Settings**, mantenha **Security Level** em `Medium` e **Bot Fight Mode** desligado para não bloquear crawlers declarados no `robots.txt` (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot`).
2. Em **Security → WAF → Rate limiting rules** (plano gratuito permite 1 regra):
   - Limite `POST` para `URI Path` igual a `/api/telemetry` (ex.: 60 requisições por minuto por IP) para proteção contra spam.

---

## 5. Verificação Pós-Deploy

Execute as verificações abaixo após o deploy:

1. **Redirecionamento 301 legado**:
   ```powershell
   curl.exe -I https://12axes.webglossdev.tech/
   ```
   Esperado: `HTTP/2 301` com `location: https://polus.webglossdev.tech/`.
2. **Endpoint de geolocalização**:
   ```powershell
   curl.exe -s https://polus.webglossdev.tech/api/geo
   ```
   Esperado: JSON com `countryCode`, `country`, `region`, `city` e `Cache-Control: no-store`.
3. **Bloqueio de telemetria sem consentimento (`403`)**:
   ```powershell
   curl.exe -i -X POST https://polus.webglossdev.tech/api/telemetry -H "Content-Type: application/json" -d '{"event":"session_start","consentAccepted":false}'
   ```
   Esperado: `403 Forbidden`.
4. **Painel `/dados` e API de estatísticas**:
   - Acesse `https://polus.webglossdev.tech/api/telemetry-stats` e confirme `source: "redis"` (quando o Upstash estiver configurado) e `axesMean` com os **13 eixos** (incluindo `tecnociencia`).
   - Teste a exportação autenticada:
     ```powershell
     curl.exe -H "Authorization: Bearer SEU_POLUS_ADMIN_TOKEN" "https://polus.webglossdev.tech/api/telemetry-stats?format=csv"
     ```
5. **Allowlist de domínios (`hosts.txt`)**:
   Confirme que `https://polus.webglossdev.tech/hosts.txt` lista tanto `polus.webglossdev.tech` quanto `12axes.webglossdev.tech`.

---

## 6. Google Search Console — Migração de `12axes.webglossdev.tech` para `polus.webglossdev.tech`

1. Acesse o [Google Search Console](https://search.google.com/search-console).
2. Adicione a propriedade de domínio (**Domain property**) `webglossdev.tech` via registro `TXT` no DNS do Cloudflare (cobre ambos os subdomínios) **ou** adicione as duas propriedades de prefixo de URL:
   - `https://12axes.webglossdev.tech/`
   - `https://polus.webglossdev.tech/`
3. Na propriedade antiga (`https://12axes.webglossdev.tech/`), acesse **Settings → Change of Address** (Alteração de endereço), selecione `https://polus.webglossdev.tech/` e execute a validação (o redirect `301` do `vercel.json` será verificado automaticamente).
4. Na propriedade nova (`https://polus.webglossdev.tech/`), acesse **Sitemaps** e envie:
   - `https://polus.webglossdev.tech/sitemap.xml`
5. Use **URL Inspection** na página inicial (`/`) e em `/como-funciona` para solicitar indexação imediata do novo domínio canônico.
