# Open 12 Axes — Observatório Aberto de Espectro Político Multidimensional

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Architecture: Rust / WebAssembly + ES2024](https://img.shields.io/badge/Engine-Rust_%2B_WebAssembly-orange.svg)](#arquitetura)
[![Zero Paywall](https://img.shields.io/badge/Paywall-Zero_(100%25_Gr%C3%A1tis)-emerald.svg)](#diferenciais)

**Open 12 Axes** é uma plataforma 100% livre, aberta e auditável de análise política em **12 dimensões ortogonais**, licenciada sob **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)**.

## Por que o Open 12 Axes existe?

1. **Software Livre e Transparente de Verdade (AGPLv3):** Sem servidores caixa-preta, sem bloqueios de origem (`403 Origin Enforcement`) e sem licenças proprietárias restritivas sobre conceitos da comunidade.
2. **Zero Paywall — Estatísticas Avançadas 100% Gratuitas:** Todas as métricas analíticas — incluindo **Gabinete / Governo Ideal**, **Linha do Tempo por Era Histórica**, **Tensões Estruturais (Correlação de Pearson)**, **Outliers Estatísticos**, **Divergências Eixo a Eixo**, **Comparador 12D** e **Exportação PNG/JSON** — são calculadas localmente no navegador sem cobrar nada.
3. **Verificabilidade Empírica e Fontes Clicáveis na Hora:** Cada eixo, ideologia, país, partido e personalidade inclui referências diretas a bases acadêmicas reconhecidas:
   - **Países e Regimes Históricos:** [Varieties of Democracy (V-Dem Institute)](https://www.v-dem.net/), Regional Authority Index (RAI), SIPRI Military Expenditure e Freedom House.
   - **Partidos Políticos:** [Manifesto Project (MARPOR / WZB)](https://manifesto-project.wzb.eu/), [Chapel Hill Expert Survey (CHES)](https://www.chesdata.eu/) e [ParlGov](https://www.parlgov.org/).
   - **Lideranças Políticas, Economistas e Pensadores:** Votações nominais legislativas (Câmara dos Deputados, Senado Federal, Voteview, parlamentos nacionais), FGV CPDOC e [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/).
4. **Representatividade Histórica e Contemporânea Inclusiva:** Inclui **784 personalidades** (sendo **35 mulheres líderes políticas, chefes de Estado, economistas, filósofas e teóricas** de todos os espectros políticos — de Rosa Luxemburgo, Hannah Arendt, Simone de Beauvoir, Elinor Ostrom, Joan Robinson, Mariana Mazzucato, Dilma Rousseff, Marina Silva, Luiza Erundina, Marielle Franco, Erika Hilton, Tabata Amaral e Simone Tebet a Margaret Thatcher, Ayn Rand, Angela Merkel, Tereza Cristina, Damares Alves e Giorgia Meloni).

---

## Como Rodar Localmente

Requisitos: **Node.js 20+** (zero dependências externas de runtime ou banco de dados).

```bash
cd open-12axes

# Rodar suíte de testes automatizados (valida eixos, vetores, Wasm e fontes)
npm test

# Iniciar servidor de desenvolvimento em http://127.0.0.1:4180
npm run dev

# Gerar build estático de produção na pasta dist/
npm run build
```

---

## Arquitetura Técnica

- **`engine-wasm/` (`src/lib.rs` & `public/open12axes_math.wasm`):** Núcleo matemático escrito em Rust (`no_std`) e compilado para WebAssembly IEEE-754 de 64 bits (`f64`), executando produto escalar centrado, distância quadrática e norma L1 em 12 dimensões.
- **`src/engine/open12axesEngine.js`:** Motor psicométrico híbrido de 4 componentes com amortecimento direcional no centro (`R = 8`) e ponderação direcional da intensidade.
- **`src/data/generated/`:** Catálogo aberto e versionado com **12 eixos**, **240 questões calibradas com contexto empírico**, **276 ideologias**, **320 países/regimes históricos**, **207 partidos** e **784 personalidades** (em Português e Inglês).
- **`src/app.js` & `src/styles/open12axes.css`:** Interface inspirada em jornalismo de dados acadêmico (*Our World in Data* / *V-Dem*), com suporte a tema Claro/Escuro, Simulador Vetorial em Tempo Real e exportação de imagem em alta resolução.

## Licença

Distribuído sob a licença **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)**. Veja o arquivo [LICENSE](LICENSE) para os termos completos.
