# Polus v2.0 — 13 Eixos — Documentação de Referência

Documento de referência dos **13 eixos ortogonais** do **Polus v2.0**. Cada eixo mede uma tensão política, institucional, econômica ou sociocultural contínua entre dois polos opostos (`leftPole` = 100% vs. `rightPole` = 0%). Abaixo estão, para cada eixo: identificador técnico, rótulos (PT/EN), polos, cores oficiais do `axes.json`, descrição exibida na interface e temas operacionalizados.

> A ordem segue a numeração oficial da interface (01–13), idêntica à do [axes.json](axes.json).

---

## Como interpretar a pontuação

Cada eixo produz uma **pontuação de 0 a 100**, sendo **50 o centro** (posição perfeitamente equilibrada). Dessa pontuação leem-se duas informações complementares: a **porcentagem de compatibilidade** com cada polo e a **direção/intensidade** da posição.

### 1. Porcentagem de compatibilidade com cada polo

A pontuação **é**, ela mesma, a porcentagem de compatibilidade com o **polo esquerdo** (`leftPole`). Quanto **maior** a pontuação, maior o alinhamento com o polo esquerdo; quanto **menor**, maior o alinhamento com o **polo direito** (`rightPole`).

- Compatibilidade com o polo **esquerdo** = **pontuação**
- Compatibilidade com o polo **direito** = **100 − pontuação**

**Exemplos:**

- `Moral = 10` → 10% Progressista / **90% Tradicionalista** (em Moral, o polo esquerdo é Progressista e o direito é Tradicionalista).
- `Soberania = 90` → **90% Soberanista** / 10% Multilateralista — perfil favorável à decisão nacional autônoma e cético quanto à tutela supranacional.

### 2. Direção e intensidade

A **direção** (para qual polo a pessoa pende) segue da própria pontuação: **acima de 50** inclina para o **polo esquerdo**; **abaixo de 50**, para o **polo direito**.

A **intensidade** depende da **distância até o centro (50)** — ou seja, de quão longe de 50 está a pontuação. Quanto maior essa distância, mais forte a posição naquele polo:

| Distância do centro | Faixa de pontuação | Classificação |
|---|---|---|
| 0 – 7,5 | 42,5 – 57,5 | **Equilibrado** |
| 7,5 – 22,5 | 27,5 – 42,5 ou 57,5 – 72,5 | **Inclinado para** |
| 22,5 – 37,5 | 12,5 – 27,5 ou 72,5 – 87,5 | **Forte para** |
| acima de 37,5 | abaixo de 12,5 ou acima de 87,5 | **Muito forte para** |

**Exemplos:**

- `Moral = 5` → distância de 45 até o centro → **muito forte para o Tradicionalismo** (5% Progressista / 95% Tradicionalista).
- `Economia = 60` → distância de 10 até o centro → **inclinado para o Público** (serviço público) — 60% Público / 40% Privado.

> **Resumo prático:** a pontuação diz *quanto* (a % do polo esquerdo) e a distância até 50 diz *com que intensidade* (equilibrado → inclinado → forte → muito forte). Respostas `"Sem opinião formada"` (`NO_OPINION`) **não** puxam o eixo para 50%: são omitidas da média e reduzem apenas o índice de certeza/peso.

---

## 01. Estrutura — Federal × Unitário

- **ID:** `estrutura`
- **Rótulo (EN):** Structure
- **Polo esquerdo:** Federal (`#2F6DC0`) — EN: *Federal*
- **Polo direito:** Unitário (`#CF5A22`) — EN: *Unitary*

**Descrição:** Mede se você prefere poder distribuído entre estados, municípios e comunidades locais ou um Estado nacional unitário com leis e comando mais uniformes.

**Temas avaliados:** separação territorial, federação, descentralização fiscal, centralização administrativa, unitarismo, secessão e municipalismo.

**Como as questões operacionalizam o eixo:** autonomia legislativa, fiscal e policial de estados e municípios; constituições estaduais; currículo, saúde, educação e segurança administrados local ou nacionalmente; repartição de impostos; conflitos entre governador e governo central; autogoverno comunitário e o direito de secessão. Trata da **distribuição territorial do poder**, não de democracia versus autoritarismo.

---

## 02. Representação — Democracia × Autocracia

- **ID:** `representacao`
- **Rótulo (EN):** Representation
- **Polo esquerdo:** Democracia (`#12907F`) — EN: *Democracy*
- **Polo direito:** Autocracia (`#B02556`) — EN: *Autocracy*

**Descrição:** Compara confiança em eleições livres, conselhos, participação e controles institucionais com preferência por liderança forte, tecnocracia autoritária, monarquia executiva ou regimes de exceção.

**Como as questões operacionalizam o eixo:** eleições livres, sufrágio universal e secreto, direitos da oposição e da imprensa, cortes constitucionais, referendos, revogação de mandatos e assembleias aparecem no polo democrático. Governo sem Congresso, restrição do voto, autocracia tecnocrática, monarquia concentrada e legitimidade de regimes fechados aparecem no polo autocrático. Mede **quem deve governar e sob quais freios institucionais**.

---

## 03. Poder — Segurança × Liberdade

- **ID:** `poder`
- **Rótulo (EN):** Power
- **Polo esquerdo:** Segurança (`#3C5A80`) — EN: *Security*
- **Polo direito:** Liberdade (`#AD7A06`) — EN: *Liberty*

**Descrição:** Avalia o equilíbrio entre ordem pública, vigilância, punição e controle estatal versus privacidade, garantias individuais e autonomia civil.

**Temas avaliados:** vigilância governamental, monitoramento nas ruas, poderes policiais, autonomia individual, restrição de condutas privadas, liberdade de expressão e privacidade digital.

**Como as questões operacionalizam o eixo:** policiamento rigoroso, reconhecimento facial, interceptação digital, restrições à expressão ou circulação, toque de recolher e sanções penais compõem o polo da segurança. Descriminalização consensual, ampla liberdade de expressão, presunção de inocência, sigilo financeiro e proteção contra buscas estatais compõem o polo da liberdade. Mede os **limites do Estado sobre a vida civil**.

---

## 04. Imigração — Assimilação × Multicultura

- **ID:** `imigracao`
- **Rótulo (EN):** Immigration
- **Polo esquerdo:** Assimilação (`#CC3456`) — EN: *Assimilation*
- **Polo direito:** Multicultura (`#6A45C0`) — EN: *Multiculturalism*

**Descrição:** Observa se você valoriza assimilação cultural, idioma comum e controle de fronteiras ou multiculturalismo, abertura migratória e pluralidade de costumes.

**Como as questões operacionalizam o eixo:** adaptação ao idioma e aos costumes locais, exigências estritas para cidadania, fronteiras rigorosas, redução de fluxos migratórios e preservação da coesão cultural nacional compõem o polo assimilacionista. Pluralidade de idiomas, acolhimento de refugiados, manutenção de tradições de origem, cidadania ampla e circulação aberta compõem o polo multicultural.

---

## 05. Geopolítica — Militarista × Pacifista

- **ID:** `geopolitica`
- **Rótulo (EN):** Geopolitics
- **Polo esquerdo:** Militarista (`#6A8425`) — EN: *Militarist*
- **Polo direito:** Pacifista (`#2D86C8`) — EN: *Pacifist*

**Descrição:** Analisa sua postura estratégica entre dissuasão militar, investimento em defesa e poder coercitivo versus pacifismo, diplomacia preventiva e desarmamento.

**Como as questões operacionalizam o eixo:** orçamento militar elevado, indústria de defesa, serviço ou reserva estratégica, modernização armada, dissuasão nuclear/convencional e prontidão bélica compõem o polo militarista. Redução de forças armadas, desmilitarização gradual, resolução exclusivamente diplomática e recusa estrutural ao uso de força armada compõem o polo pacifista. Mede **postura diante da força militar e da guerra**, mantendo separação ortogonal em relação à soberania supranacional (`soberania`).

---

## 06. Soberania — Soberanista × Multilateralista

- **ID:** `soberania`
- **Rótulo (EN):** Sovereignty
- **Polo esquerdo:** Soberanista (`#B94A16`) — EN: *Sovereigntist*
- **Polo direito:** Multilateralista (`#2A8C82`) — EN: *Multilateralist*

**Descrição:** Mede a prioridade dada à soberania nacional e à decisão autônoma contra governança supranacional, tratados vinculantes e integração institucional entre Estados.

**Como as questões operacionalizam o eixo:** primazia da constituição nacional sobre tribunais externos, rejeição a blocos políticos supranacionais, autonomia estratégica e recusa de sanções ou missões sob tutela externa compõem o polo soberanista. Cortes internacionais vinculantes, fortalecimento de parlamentos/órgãos multilaterais, coordenação regional integrada e gestão compartilhada de crises globais compõem o polo multilateralista.

---

## 07. Economia — Público × Privado

- **ID:** `economia`
- **Rótulo (EN):** Economy
- **Polo esquerdo:** Público (`#D43A28`) — EN: *Public*
- **Polo direito:** Privado (`#8E6516`) — EN: *Private*

**Descrição:** Compara preferência por propriedade pública, estatais estratégicas e serviços coletivos universais com propriedade privada, privatização e protagonismo empresarial.

**Como as questões operacionalizam o eixo:** propriedade pública ou social, estatais de infraestrutura, bancos públicos, reforma agrária, transferências de renda e serviços públicos gratuitos compõem o polo público. Privatização, defesa estrita da propriedade privada e herança, redução do peso tributário e negociação trabalhista direta compõem o polo privado. Mede **quem detém e provê** bens e serviços.

---

## 08. Controle — Planejamento × Livre mercado

- **ID:** `controle`
- **Rótulo (EN):** Control
- **Polo esquerdo:** Planejamento (`#8A3AA0`) — EN: *Planning*
- **Polo direito:** Livre mercado (`#1A8A56`) — EN: *Free market*

**Descrição:** Avalia planejamento estatal, regulação econômica e política anticíclica ativa contra livre mercado, baixa intervenção, formação livre de preços e competição aberta.

**Como as questões operacionalizam o eixo:** planejamento industrial, política fiscal expansionista, tributação progressiva, controle regulatório e orientação coordenada do crédito compõem o polo do planejamento. Desregulação, independência monetária, remoção de controles de preço, livre iniciativa financeira e abertura concorrencial compõem o polo de livre mercado.

---

## 09. Comércio — Protecionismo × Livre-comércio

- **ID:** `comercio`
- **Rótulo (EN):** Trade
- **Polo esquerdo:** Protecionismo (`#9C5E2A`) — EN: *Protectionism*
- **Polo direito:** Livre-comércio (`#0E86B0`) — EN: *Free trade*

**Descrição:** Mede protecionismo tarifário, conteúdo local e defesa de cadeias produtivas domésticas contra abertura comercial, redução tarifária e cadeias globais integradas.

**Como as questões operacionalizam o eixo:** tarifas de importação, preferência em compras estatais, restrição externa em setores críticos e reindustrialização protegida compõem o polo protecionista. Redução unilateral ou multilateral de tarifas, acordos de livre-comércio e livre entrada de investimentos e fornecedores externos compõem o polo de livre-comércio.

---

## 10. Religião — Laico × Confessional

- **ID:** `religiao`
- **Rótulo (EN):** Religion
- **Polo esquerdo:** Laico (`#C65E0E`) — EN: *Secular*
- **Polo direito:** Confessional (`#3B50B5`) — EN: *Religious*

**Descrição:** Compara separação estrita entre Estado e crenças religiosas, neutralidade institucional e ética secular com presença pública da fé, referência religiosa nas leis e identidade confessional.

**Como as questões operacionalizam o eixo:** neutralidade estatal quanto a credos, tributação igualitária de entidades religiosas, ensino laico e autonomia legal desvinculada de dogmas compõem o polo laico. Leis inspiradas em tradições religiosas, símbolos confessionais públicos, reconhecimento institucional da religião majoritária e educação moral confessional compõem o polo confessional.

---

## 11. Moral — Progressista × Tradicionalista

- **ID:** `moral`
- **Rótulo (EN):** Morality
- **Polo esquerdo:** Progressista (`#D23E84`) — EN: *Progressive*
- **Polo direito:** Tradicionalista (`#74502C`) — EN: *Traditionalist*

**Descrição:** Avalia progressismo cultural, ampliação de direitos civis e pluralismo de estilos de vida contra tradição familiar, conservação de costumes e normas morais clássicas.

**Como as questões operacionalizam o eixo:** igualdade civil LGBT, ações afirmativas, direitos reprodutivos, pluralidade familiar e revisão de hierarquias culturais compõem o polo progressista. Família tradicional, autoridade moral dos pais na educação de valores, restrição a pautas disruptivas e conservação de costumes históricos compõem o polo tradicionalista.

---

## 12. Ecologia — Preservação × Produtivismo

- **ID:** `ecologia`
- **Rótulo (EN):** Ecology
- **Polo esquerdo:** Preservação (`#2E8B57`) — EN: *Conservation*
- **Polo direito:** Produtivismo (`#A86428`) — EN: *Productivism*

**Descrição:** Mede a prioridade atribuída à conservação ambiental, descarbonização e limites biofísicos contra expansão extrativa, infraestrutural e crescimento produtivo irrestrito.

**Como as questões operacionalizam o eixo:** proteção estrita de biomas, redução programada de combustíveis fósseis, internalização de externalidades climáticas e freio à exploração predatória compõem o polo preservacionista. Licenciamento acelerado, prioridade à expansão energética/mineral/agrícola e crescimento material imediato acima de metas climáticas compõem o polo produtivista. É ortogonal a `tecnociencia` (um perfil pode defender preservação ambiental **com** inovação energética nuclear/biotecnológica).

---

## 13. Tecnociência — Aceleração × Precaução

- **ID:** `tecnociencia`
- **Rótulo (EN):** Technoscience
- **Polo esquerdo:** Aceleração (`#4A74B8`) — EN: *Acceleration*
- **Polo direito:** Precaução (`#7B5EA7`) — EN: *Precaution*

**Descrição:** Compara entusiasmo por aceleração científica e tecnológica (IA, biotecnologia, automação, energia avançada) com princípio da precaução, moratórias regulatórias e controle ético-social.

**Como as questões operacionalizam o eixo:** adoção rápida de inteligência artificial, edição genética, automação produtiva, pesquisa espacial e desburocratização de P&D compõem o polo de aceleração. Moratórias de risco tecnológico, regulação prévia estrita de IA e biotecnologia, limites a intervenções corporais e freio prudencial à disrupção compõem o polo de precaução.

---

## Tabela-resumo (13 Eixos Polus v2.0)

| # | Eixo | Polo esquerdo | Polo direito | ID |
|---|------|---------------|--------------|-----|
| 01 | Estrutura | Federal | Unitário | `estrutura` |
| 02 | Representação | Democracia | Autocracia | `representacao` |
| 03 | Poder | Segurança | Liberdade | `poder` |
| 04 | Imigração | Assimilação | Multicultura | `imigracao` |
| 05 | Geopolítica | Militarista | Pacifista | `geopolitica` |
| 06 | Soberania | Soberanista | Multilateralista | `soberania` |
| 07 | Economia | Público | Privado | `economia` |
| 08 | Controle | Planejamento | Livre mercado | `controle` |
| 09 | Comércio | Protecionismo | Livre-comércio | `comercio` |
| 10 | Religião | Laico | Confessional | `religiao` |
| 11 | Moral | Progressista | Tradicionalista | `moral` |
| 12 | Ecologia | Preservação | Produtivismo | `ecologia` |
| 13 | Tecnociência | Aceleração | Precaução | `tecnociencia` |

---

## Relação direta com o banco de questões

Este documento explica o significado conceitual dos **13 eixos**, cuja aplicação operacional está em [questions-pool.json](questions-pool.json) (260 questões universais, 20 por eixo), [questions-irt-params.json](questions-irt-params.json) (parâmetros TRI Samejima GRM + GGUM), [question-help.json](question-help.json) (explicações pedagógicas) e [tradeoff-dilemmas.json](tradeoff-dilemmas.json) (dilemas Conjoint). Ao alterar ou auditar qualquer item, utilize `scripts/apply-phase3-questions-audit.mjs` (ou `--check`) para manter paridade estrita entre os arquivos.

---

## Metodologia Científica de Calibração (0–100) e Fontes Primárias

A rubrica técnica completa e estruturada para uso auditável e programático encontra-se em [axes-methodology.json](axes-methodology.json). Três regras metodológicas governam toda a base científica do **Polus v2.0**:

### 1. Separação entre Ideologia Operacional e Ideologia Simbólica (Opção A)
Baseada em **Ellis & Stimson (*Ideology in America*, Cambridge University Press, 2012)**, a nota de cada um dos 13 eixos resulta **exclusivamente (peso 100%)** das respostas operacionais do questionário. As perguntas finais amplas (`archetype-questions.json`: *Sociedade*, *Poder*, *Economia*, *Mundo*, *Tecnologia*) e o módulo de autopercepção pré-quiz possuem **peso zero (`0.0`)** sobre os 13 eixos e servem apenas para espelhar e comparar a autopercepção simbólica contra a posição operacional real. O filtro de religião atua separadamente na filtragem opcional de perfis confessionais.

### 2. Prática Real vs. Retórica Programática (Partidos, Países e Governantes)
- **Partidos Políticos:** O vetor principal usado no matching (`practiceVector`) reflete **o que o partido efetivamente vota em plenário, sanciona, financia via orçamento e pratica em coalizões** — nunca apenas o estatuto formal. O discurso oficial (`rhetoricVector`) é separado para exibir ao usuário o índice de **Coerência Programática (Discurso vs. Prática)**.
- **Países:** Calibrados pela prática institucional e econômica real via *V-Dem*, *Regional Authority Index (RAI)*, *IMF Fiscal Statistics*, *OECD Product Market Regulation (PMR)*, *Fraser Economic Freedom*, *KOF Globalisation Index*, *SIPRI Military Expenditure*, *MIPEX*, *Pew GRI*, *World Values Survey (WVS 7)*, *OECD AI* e *Yale EPI*.
- **Personalidades:** Governantes e lideranças com exercício de poder são calibrados prioritariamente por atos administrativos, decretos, legislação aprovada e execução fiscal; teóricos e intelectuais são calibrados pela obra escrita publicada.

### 3. Fontes Científicas Primárias para o Brasil (FGV e Dados Legislativos)
Para o Brasil (regimes históricos, presidentes, economistas e partidos brasileiros), as fontes documentais primárias obrigatórias são:
- **FGV CPDOC / DHBB:** Dicionário Histórico-Biográfico Brasileiro e verbetes de governos/partidos para fatos históricos, coalizões, decretos, atos de exceção e reformas ([cpdoc.fgv.br](https://cpdoc.fgv.br/)).
- **FGV IBRE:** Séries fiscais, carga tributária efetiva, participação estatal, crédito direcionado e comércio exterior ([portalibre.fgv.br](https://portalibre.fgv.br/)).
- **FGV Direito / FGV DAPP & Dados Abertos da Câmara/Senado:** Pesquisas empíricas de comportamento legislativo e registros nominais de votação em plenário ([dadosabertos.camara.leg.br](https://dadosabertos.camara.leg.br/)).
