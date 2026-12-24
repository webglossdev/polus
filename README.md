# Polus · 13 Axes (sucessor aberto do 12 Axes / 12axes)

[![Site oficial: polus.webglossdev.tech](https://img.shields.io/badge/Site-polus.webglossdev.tech-56D6C4.svg)](https://polus.webglossdev.tech/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Zero Paywall](https://img.shields.io/badge/Paywall-Zero_(100%25_Gr%C3%A1tis)-emerald.svg)](#diferenciais)

**[Acesse o Polus · 13 Axes em polus.webglossdev.tech →](https://polus.webglossdev.tech/)**  
*(O domínio legado `https://12axes.webglossdev.tech` redireciona permanentemente via HTTP 301 para `https://polus.webglossdev.tech`.)*

**Polus** (**13 Axes / 13axes** — evolução gratuita e de código aberto do **12 Axes / 12axes**) é uma plataforma auditável de teste de ideologia política em **13 eixos ortogonais**, licenciada sob **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)**.

---

## Diferenciais (Polus 13 Axes vs. 12axes clássico)

1. **13 Eixos Ortogonais + TRI Bayesiana & CAT Adaptativo:** Em vez de somas simples ou eixos misturados, o Polus separa **Ecologia**, **Tecnociência**, **Geopolítica** e **Soberania** em **13 dimensões** com estimação bayesiana (Samejima GRM/GGUM), **intervalos de confiança de 95%**, dilemas de escolha forçada (*trade-offs* Conjoint) e **Índice de Pragmatismo**.
2. **Três formatos gratuitos e sem paywall:**
   - **Rápido Adaptativo:** `39 + 4` perguntas
   - **Padrão Científico:** `52 + 5` perguntas
   - **Auditoria Completa:** `260 + 6` perguntas
3. **Linguagem simples + explicações com analogias por país:** Todas as perguntas e explicações foram escritas para serem diretas e fáceis de entender, com analogias adaptadas ao país selecionado.
4. **Modo Local (Global ↔ Nacional) + Dossiê auditável:** Filtre personalidades e partidos para o seu país nos resultados, revise 100% das suas respostas e baixe o dossiê completo em HTML/PDF/JSON com fontes clicáveis (**V-Dem**, **World Values Survey Wave 7**, **MARPOR**, **CHES**, **SIPRI**, **World Justice Project** e **FGV CPDOC/IBRE**).
5. **Catálogo comparativo em 7 idiomas (`pt`, `en`, `es`, `de`, `it`, `ru`, `fr`):**
   - **276 ideologias políticas**
   - **784 personalidades** (incluindo lideranças e pensadoras históricas e contemporâneas de todos os espectros)
   - **320 países e regimes históricos**
   - **207 partidos e movimentos**
   - **392 livros fundamentais**
6. **Privacidade estrita (LGPD Art. 5º e 11º):** O cálculo roda localmente no navegador, sem conta, nome, e-mail, CPF ou GPS, e nenhuma telemetria é enviada antes do consentimento explícito.

---

## Links oficiais

- **App & Quiz:** [https://polus.webglossdev.tech/](https://polus.webglossdev.tech/)
- **Versão em inglês:** [https://polus.webglossdev.tech/en](https://polus.webglossdev.tech/en)
- **Como funciona (Metodologia):** [https://polus.webglossdev.tech/como-funciona](https://polus.webglossdev.tech/como-funciona)
- **Observatório de Dados 13D:** [https://polus.webglossdev.tech/dados](https://polus.webglossdev.tech/dados)
- **Catálogo de Ideologias:** [https://polus.webglossdev.tech/ideologies](https://polus.webglossdev.tech/ideologies)
- **Personalidades:** [https://polus.webglossdev.tech/personalities](https://polus.webglossdev.tech/personalities)
- **Repositório:** [https://github.com/webglossdev/polus](https://github.com/webglossdev/polus)

---

## Como rodar localmente

```bash
cd frontend
npm install
npm run dev      # servidor local Vite
npm run build    # tsc + vite build + geração estática (11.176 entradas + sitemaps)
npx vitest run   # suíte automatizada
```

---

## Créditos e Licença

Distribuído sob **GNU Affero General Public License v3.0 (GNU AGPLv3)** — veja [LICENSE](LICENSE) e [NOTICE.md](NOTICE.md).  
Baseado nos projetos originais públicos `Peacoke/twelve-axes` e `atsince/12axes`.
