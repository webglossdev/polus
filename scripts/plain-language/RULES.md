# Guia de Linguagem Simples e Clareza do Quiz Polus (PT-BR)

## Público-alvo
Um adolescente brasileiro (14–16 anos) ou leitor comum sem paciência para textos longos, jurídicos ou acadêmicos.
Objetivo: **qualquer pessoa deve ler uma vez e entender na hora**, sem perder precisão política, sem infantilizar, sem dupla interpretação e sem induzir a resposta.

## Regras estritas (validadas pelo `check.mjs`)

### 1. Pergunta (`q`)
- **1 única frase**, no máximo **20 palavras** (ideal ≤ 16).
- **FRE-PT ≥ 40** em cada pergunta e **média do eixo ≥ 55**.
- **Máximo 2 vírgulas**.
- **Proibido na pergunta (`q`):** parênteses `()`, ponto e vírgula `;`, barras `/`, travessões `—`/`–`, reticências `...`, duplas negações, ou `"Estado"` com E maiúsculo (escreva sempre `"governo"` ou `"país"` para não confundir com estado/região).
- **Proibido termos formais/burocráticos** listados em `FORMAL_TERMS` no `lib.mjs` (ex.: `tributo`, `alíquota`, `déficit`, `fiscal`, `soberania`, `multilateral`, `supranacional`, `subnacional`, `federativo`, `garantismo`, `focalização`, `moratória`, `inocuidade`, `mandado`, `dissuasão`, `extrativismo`, `laicidade`, `pluralismo`, `hegemonia`, `protecionismo`, `precaução`, `proporcionalidade`, `isonomia`, `equidade`, `paradigma`, `ostensiva`, `prevalecer`, `deliberado`, `concomitante`, `prerrogativa`, `autarquia`, `jurisdição`, `monopólio`, `commodities`, `mitigação`, `vulneráveis`, `mecanismo`, `dispositivo`, `instrumento`, `sistêmico`, `algorítmico`, `biotecnologia`, `nanomateriais`, `rejeitos`, `radioativos`, `regulação`, `isenção`, `licenciamento`, `descriminalização`, `vinculante`, `ingerência`, `subsidiariedade`, `superpotência`, `salvaguarda`, `harmonizado`, `satelital`, `intergeracional`, `homoafetivas`, `cadeia produtiva`).
- **Proibido termos presos ao Brasil** em `q`: `SUS`, `STF`, `CLT`, `Brasília`, `Congresso Nacional`, `governo federal`, `estados e municípios`, `Brasil`, `brasileiro`, `reais`. (Esses termos pertencem só a `ctx.brasil`.)
- **Proibido copiar frases do teste legado**: `impostos deveriam ser voluntários`, `extinguir suas Forças Armadas`, `vida nas grandes cidades`, `vida simples no campo`, `buscar na fé religiosa o sentido da minha vida`, `revolução para redistribuir`, `consumo de carne`, `cocaína`.
- **Uma ideia por pergunta:** evite perguntas duplas ("X e também Y") onde alguém pode concordar com metade e discordar da outra metade.
- **Polaridade exata:** confirme que responder **Concordo** corresponde sem dúvida ao polo `agreePole` (`LEFT` vs `RIGHT`) e à intensidade `intensidade_1a5` (1 = moderado/âncora até 5 = estrutural/forte).

### 2. Em palavras simples (`plain`)
- 1 a 2 frases curtas (≤ 26 palavras, ideal ≤ 22; FRE-PT ≥ 30, média ≥ 45).
- **NÃO comece com `"Pergunta se..."`** e **NÃO repita a própria pergunta**.
- Explique direto o dilema ou o que mudaria na prática na vida das pessoas.

### 3. Analogia do dia a dia (`analogy`)
- 1 a 2 frases curtas (≤ 28 palavras, ideal ≤ 24; FRE-PT ≥ 35, média ≥ 50).
- Compare com algo concreto que um jovem conhece: família, casa, escola, condomínio, loja, trabalho, jogo.

### 4. Lados `agree` e `disagree`
- 1 a 2 frases curtas (> 15 chars, ≤ 22 palavras, ideal ≤ 18; FRE-PT ≥ 30, média ≥ 45).
- Comece de forma direta e justa (ex.: `"Você acha que..."`), mostrando o melhor argumento desse lado sem caricatura nem ataque.

### 5. Exemplos (`agreeEx` / `disagreeEx`)
- > 5 chars, ≤ 18 palavras (ideal ≤ 14; FRE-PT ≥ 15, média ≥ 30).
- Exemplos reais simples de países, regras ou práticas do mundo real.

### 6. Vale lembrar (`note`)
- > 10 chars, ≤ 22 palavras (ideal ≤ 18; FRE-PT ≥ 30, média ≥ 45).
- Esclareça o erro de interpretação mais comum (o que a pergunta **não** está dizendo).

### 7. Contextos por país (`ctx`)
- Todas as 7 chaves obrigatórias: `brasil`, `estados-unidos`, `portugal`, `reino-unido`, `europa`, `america-latina`, `global`.
- Cada uma: > 20 chars, ≤ 28 palavras (ideal ≤ 24; FRE-PT ≥ 20, média ≥ 35).
- Escreva em linguagem igualmente simples (sem jargão formal!) e varie conforme o tema da pergunta (não repita exatamente o mesmo texto em mais de 3 itens do eixo).

### 8. Dilemas (`tradeoff-dilemmas.json`) e Arquétipos (`archetype-questions.json`)
- Dilemas: `prompt` ≤ 22 palavras, `title` ≤ 12 palavras (1 frase), `benefit`/`cost` ≤ 18 palavras; todos sem `Estado`, sem `FORMAL_TERMS`, sem jargão.
- Arquétipos: `text.pt` ≤ 12 palavras (1 frase), `options[].text.pt` ≤ 9 palavras (1 frase).

## Esquema JSON obrigatório para `scripts/plain-language/pt/<axisId>.json`
```json
{
  "axisId": "<axisId>",
  "items": {
    "<axisId>_01": {
      "q": "...",
      "plain": "...",
      "analogy": "...",
      "agree": "...",
      "disagree": "...",
      "agreeEx": "...",
      "disagreeEx": "...",
      "note": "...",
      "ctx": {
        "brasil": "...",
        "estados-unidos": "...",
        "portugal": "...",
        "reino-unido": "...",
        "europa": "...",
        "america-latina": "...",
        "global": "..."
      },
      "scopeChange": "",
      "lowConfidence": []
    }
  }
}
```
