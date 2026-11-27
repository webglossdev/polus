/**
 * Polus (12 Axes) — Polus v2.0 — Group 2A: Imigração (20 universal items)
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_IMI_PT = {
  fronteiras: {
    brasil: 'No Brasil, debate-se o equilíbrio entre a tradição acolhedora de fronteiras abertas e maior triagem em fluxos regionais.',
    'estados-unidos': 'Nos EUA, o controle da fronteira sul, cotas de vistos e regularização de indocumentados dividem profundamente os dois partidos.',
    portugal: 'Em Portugal, regras de entrada por manifestação de interesse e vistos CPLP geram debate sobre capacidade de serviços públicos.',
    'reino-unido': 'No Reino Unido, a saída da UE substituiu livre circulação por vistos por pontos e endureceu regras contra entradas irregulares.',
    europa: 'Na União Europeia, países debatem cotas solidárias de acolhimento versus reforço das fronteiras externas de Schengen.',
    'america-latina': 'Países sul-americanos lidam com grandes fluxos migratórios regionais equilibrando integração rápida e controle documental.',
    global: 'Governos escolhem entre fronteiras rígidas e seletivas ou vias legais amplas e humanitárias para novos moradores.'
  },
  cultura: {
    brasil: 'No Brasil, valoriza-se historicamente a mistura cultural, embora haja debates sobre ensino de português e adaptação de recém-chegados.',
    'estados-unidos': 'Nos EUA, opõe-se a ideia do "caldeirão" de assimilação linguística comum ao reconhecimento multicultural de comunidades diversas.',
    portugal: 'Em Portugal, programas públicos oferecem aulas gratuitas de português para integrar imigrantes no mercado de trabalho e escolas.',
    'reino-unido': 'No Reino Unido, testes de "Vida no Reino Unido" convivem com forte proteção legal contra discriminação cultural e religiosa.',
    europa: 'França exige neutralidade laica assimilacionista, enquanto Suécia e Canadá historicamente apoiam políticas multiculturais.',
    'america-latina': 'Países da região debatem o peso da adaptação cultural aos costumes locais frente à preservação das tradições de origem.',
    global: 'O dilema decide se imigrantes devem assimilar língua e costumes do país ou manter comunidades culturais próprias com apoio estatal.'
  }
};

const CTX_IMI_EN = {
  fronteiras: {
    brasil: 'In Brazil, debate balances a traditionally open humanitarian stance with stronger border screening in regional arrivals.',
    'estados-unidos': 'In the US, southern border enforcement, work visa caps, and legal status paths sit at the center of national politics.',
    portugal: 'In Portugal, rapid growth in immigration sparked debate over faster work-permit rules versus local housing and service capacity.',
    'reino-unido': 'In the UK, post-Brexit rules introduced points-based visas alongside stricter curbs on irregular arrivals.',
    europa: 'Across Europe, countries clash over tightening external Schengen borders versus sharing asylum quotas.',
    'america-latina': 'Across South America, large regional migration flows test fast legal integration against border capacity.',
    global: 'States balance strict, selective border limits against broad legal immigration and humanitarian openness.'
  },
  cultura: {
    brasil: 'In Brazil, social norms mix cultural blending with practical expectation that newcomers learn Portuguese.',
    'estados-unidos': 'In the US, debate pits shared civic-English assimilation against multicultural community recognition.',
    portugal: 'In Portugal, public programs fund Portuguese language classes to help migrants enter schools and jobs.',
    'reino-unido': 'In the UK, formal citizenship tests coexist with robust anti-discrimination protections for minority cultures.',
    europa: 'France emphasizes civic assimilation; countries like Canada historically pioneer official multiculturalism.',
    'america-latina': 'Nations debate encouraging integration into shared civic norms versus maintaining distinct cultural traditions.',
    global: 'Societies choose between expecting rapid linguistic/cultural assimilation or affirming plural cultural identities.'
  }
};

export const GROUP_2 = buildItems([
  // ── IMIGRAÇÃO (20: odd=LEFT/Assimilação, even=RIGHT/Multicultura) ──
  {
    id: 'imigracao_01', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'Imigrantes que desejam morar permanentemente no país deveriam comprovar domínio básico do idioma nacional e conhecimento das leis locais.',
      plain: 'Pergunta se quem pede residência definitiva ou cidadania precisa provar que sabe falar a língua local e entende as regras do país.',
      analogy: 'É como exigir que quem entra num time de trabalho domine os sinais e o idioma usado na equipe para evitar ruídos.',
      agree: 'Falar o idioma comum facilita encontrar emprego, participar da vida cívica e evita guetos isolados.',
      disagree: 'Exigências formais difíceis barram trabalhadores idosos ou refugiados vulneráveis que contribuem muito no dia a dia.',
      agreeEx: 'Exames oficiais de idioma e civismo para cidadania na Alemanha, Reino Unido e Países Baixos.',
      disagreeEx: 'Residência permanente sem prova obrigatória de idioma para trabalhadores e reunificação familiar.',
      note: 'Aulas públicas gratuitas de idioma ajudam a conciliar integração linguística com inclusão social.'
    },
    en: {
      q: 'Immigrants seeking permanent residency should demonstrate basic proficiency in the national language and local civic laws.',
      plain: 'Asks whether long-term settlers should learn the main language and basic laws before receiving permanent status.',
      analogy: 'Like requiring anyone joining a long-term crew to learn the team’s common language for safety and teamwork.',
      agree: 'A shared language helps newcomers find better jobs, integrate socially, and avoid isolated enclaves.',
      disagree: 'Strict language tests unfairly block older workers and vulnerable refugees who contribute honestly.',
      agreeEx: 'Mandatory language and citizenship tests in the UK, Germany, and the Netherlands.',
      disagreeEx: 'Residency pathways without mandatory exam hurdles for family members or workers.',
      note: 'Free public language classes can bridge integration needs without excluding low-income newcomers.'
    }
  },
  {
    id: 'imigracao_02', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'Uma sociedade diversa com várias culturas convivendo juntas enriquece o país mais do que buscar homogeneidade cultural.',
      plain: 'Pergunta se o convívio entre diferentes tradições, idiomas e costumes traz mais ganhos sociais do que pressionar todos para um padrão único.',
      analogy: 'É como uma mesa coletiva onde cada convidado traz um prato diferente em vez de todos servirem exatamente a mesma receita.',
      agree: 'Diversidade estimula criatividade, culinária, comércio internacional e abertura intelectual.',
      disagree: 'Quando falta um conjunto mínimo de valores compartilhados, a confiança social entre vizinhos tende a cair.',
      agreeEx: 'Políticas oficiais de multiculturalismo adotadas no Canadá e na Austrália.',
      disagreeEx: 'Enfoque cívico assimilacionista adotado tradicionalmente na França e Dinamarca.',
      note: 'Multiculturalistas também costumam exigir respeito mútuo às leis básicas de direitos iguais.'
    },
    en: {
      q: 'A diverse society where distinct cultures live side by side enriches the country more than aiming for cultural uniformity.',
      plain: 'Asks whether preserving plural traditions strengthens society more than pushing everyone toward one uniform culture.',
      analogy: 'Like a neighborhood potluck where different cuisines enrich the table instead of forcing everyone to cook one dish.',
      agree: 'Cultural diversity fosters innovation, global trade ties, and broader artistic life.',
      disagree: 'Social trust can fray if residents do not share common civic habits and cultural anchors.',
      agreeEx: 'Official multiculturalism policies in Canada and Australia.',
      disagreeEx: 'Civic assimilation frameworks in France and Denmark.',
      note: 'Multicultural models still expect shared compliance with equal civil laws.'
    }
  },
  {
    id: 'imigracao_03', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Um país tem o direito de estabelecer cotas anuais estritas de imigração baseadas na capacidade dos seus serviços públicos e mercado de trabalho.',
      plain: 'Pergunta se o governo deve limitar o número de novos imigrantes por ano de acordo com vagas de emprego, moradia e hospitais.',
      analogy: 'É como controlar a lotação máxima de um estádio ou escola para que todos lá dentro tenham segurança e espaço.',
      agree: 'Evita sobrecarga súbita em escolas, saúde e aluguéis e permite receber com dignidade quem chega dentro do limite.',
      disagree: 'Cotas rígidas fecham portas a famílias trabalhadoras e refugiados em perigo, além de travar a economia.',
      agreeEx: 'Sistemas anuais de cotas e pontuação utilizados na Austrália, Suíça e Canadá.',
      disagreeEx: 'Fluxos abertos sem teto numérico dentro de áreas de livre circulação.',
      note: 'Reflete o equilíbrio entre capacidade administrativa planejada e abertura humanitária.'
    },
    en: {
      q: 'A country has the right to set strict annual immigration caps based on the capacity of its public services and job market.',
      plain: 'Asks whether nations should limit yearly arrivals to match available housing, schools, and jobs.',
      analogy: 'Like capping concert hall tickets to match available seats so everyone inside is safely accommodated.',
      agree: 'Prevents sudden strain on clinics, classrooms, and housing while keeping reception orderly.',
      disagree: 'Rigid quotas turn away hardworking families and desperate refugees while shrinking economic dynamism.',
      agreeEx: 'Annual immigration caps and points systems in Australia and Switzerland.',
      disagreeEx: 'Uncapped free-movement labor corridors.',
      note: 'Weighs planned domestic capacity against open mobility.'
    }
  },
  {
    id: 'imigracao_04', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Os países devem oferecer caminhos legais ágeis e acessíveis para que trabalhadores estrangeiros possam se estabelecer regularmente.',
      plain: 'Pergunta se obter visto de trabalho e residência deveria ser simples para quem quer trabalhar dentro da lei.',
      analogy: 'É como abrir portões regulares eficientes num evento para que ninguém precise pular o muro por falta de guichê.',
      agree: 'Reduz a imigração irregular, traz mão de obra para áreas em falta e gera mais contribuintes de impostos.',
      disagree: 'Facilitar demais a entrada de trabalhadores pode pressionar para baixo os salários dos trabalhadores locais.',
      agreeEx: 'Vistos amplos de trabalho e regularização rápida em países com escassez demográfica.',
      disagreeEx: 'Restrições rigorosas de vistos laborais protegendo primeiro trabalhadores nativos.',
      note: 'Muitos economistas associam vias legais claras à redução de redes de coiotes e informalidade.'
    },
    en: {
      q: 'Countries should provide fast, accessible legal pathways for foreign workers to settle and work lawfully.',
      plain: 'Asks whether legal work visas should be straightforward and abundant rather than tightly rationed.',
      analogy: 'Like opening enough regular ticket gates so people enter smoothly through the front door instead of sneaking in.',
      agree: 'Shrinks irregular crossings, fills labor shortages, and brings workers onto legal tax rolls.',
      disagree: 'Rapid labor inflows can undercut wages for local workers in lower-paid sectors.',
      agreeEx: 'Streamlined work-visa frameworks in aging economies needing workers.',
      disagreeEx: 'Tight work-permit rationing aimed at protecting native wage bargaining power.',
      note: 'Clear legal avenues reduce smuggling networks and informal under-the-table work.'
    }
  },
  {
    id: 'imigracao_05', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Quem entra ou permanece no país sem autorização legal deve estar sujeito à deportação após processo administrativo rápido.',
      plain: 'Pergunta se o Estado deve fazer valer as regras de fronteira repatriando quem entrou sem permissão legal.',
      analogy: 'É como exigir que quem entrou sem ingresso na sessão respeite a regra e saia para manter a fila justa para quem cumpriu o processo.',
      agree: 'Respeita quem aguardou anos na fila legal dos vistos e mantém a soberania sobre quem entra no território.',
      disagree: 'Deportações sumárias separam famílias já enraizadas e colocam em risco pessoas que fugiram de violência.',
      agreeEx: 'Aplicação rigorosa de regras migratórias e retornos administrativos no Japão e na UE.',
      disagreeEx: 'Políticas de anistia regular e cidades-santuário que evitam deportar moradores sem antecedentes graves.',
      note: 'Acordos internacionais garantem análise individual quando há pedido legítimo de refúgio.'
    },
    en: {
      q: 'People who enter or stay in the country without legal authorization should face deportation after a swift legal review.',
      plain: 'Asks whether border rules must be enforced by returning unauthorized entrants rather than granting regularizations.',
      analogy: 'Like enforcing venue tickets fairly toward everyone who waited honestly in line for a permit.',
      agree: 'Upholds the rule of law and stays fair to legal applicants who waited years for approval.',
      disagree: 'Swift deportations tear apart rooted families and risk returning vulnerable people to danger.',
      agreeEx: 'Strict border enforcement and expedited removal procedures in Japan and EU states.',
      disagreeEx: 'Broad legalization programs and sanctuary policies for settled undocumented residents.',
      note: 'International asylum law requires screening genuine refugee claims before any return.'
    }
  },
  {
    id: 'imigracao_06', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'As fronteiras nacionais devem acolher com generosidade refugiados que fogem de guerras, ditaduras ou desastres climáticos.',
      plain: 'Pergunta se o dever humanitário de abrigar pessoas em risco de vida vem antes de metas restritivas de controle migratório.',
      analogy: 'É como abrir a porta de casa para um vizinho cuja casa acabou de pegar fogo, mesmo que sua sala fique mais apertada.',
      agree: 'Salvar vidas humanas em perigo é um dever moral básico e histórico da comunidade internacional.',
      disagree: 'Acolhimento sem teto financeiro gera tensões urbanas e sobrecarrega cidades de fronteira que não têm recursos.',
      agreeEx: 'Políticas amplas de asilo humanitário em países como Alemanha (2015) e Colômbia.',
      disagreeEx: 'Teto estrito de asilo e processamento fora do território adotado em políticas restritivas.',
      note: 'O apoio financeiro internacional às cidades acolhedoras reduz atritos locais.'
    },
    en: {
      q: 'National borders should generously welcome refugees fleeing war, persecution, or severe climate disasters.',
      plain: 'Asks whether humanitarian shelter for people in mortal danger outweighs tight border ceilings.',
      analogy: 'Like opening your home to neighbors whose house just flooded, even if living space gets tighter for a while.',
      agree: 'Protecting fleeing human lives is a basic moral obligation codified in global treaties.',
      disagree: 'Uncapped refugee inflows can overwhelm border towns and public budgets without resources.',
      agreeEx: 'Generous humanitarian asylum intake in Germany (2015) and Colombia.',
      disagreeEx: 'Strict asylum caps and offshore processing centers limiting entry.',
      note: 'International funding for host towns eases local strain without shutting out refugees.'
    }
  },
  {
    id: 'imigracao_07', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'Os imigrantes devem adaptar seus hábitos públicos às leis e costumes civis do país anfitrião, em vez de esperar exceções culturais.',
      plain: 'Pergunta se recém-chegados precisam aceitar plenamente as normas sociais e civis locais ao viver em um novo país.',
      analogy: 'É como visitar a casa de outra pessoa e respeitar os horários e regras da casa onde você pediu para morar.',
      agree: 'Preserva a igualdade legal para todos — por exemplo, direitos de mulheres e minorias — sem códigos paralelos.',
      disagree: 'Cobrar renúncia a roupas, festas ou práticas pacíficas fere a liberdade cultural quando não há dano a terceiros.',
      agreeEx: 'Cartas cívicas obrigatórias para novos residentes exigindo igualdade civil e costumes públicos.',
      disagreeEx: 'Acomodações legais multiculturais amplas em escolas e ambientes de trabalho.',
      note: 'Refere-se ao respeito a leis civis e convivência comum, não à proibição de culinária ou cultura privada.'
    },
    en: {
      q: 'Immigrants should adapt their public habits to the host nation’s civil norms and laws rather than expecting special cultural exemptions.',
      plain: 'Asks whether newcomers are expected to conform to shared public rules rather than seeking cultural exemptions.',
      analogy: 'Like moving into a shared household and following the common house rules everyone lives by.',
      agree: 'Guarantees one equal standard of civil rights—including gender equality—without parallel norms.',
      disagree: 'Pressuring newcomers to drop peaceful traditions or dress restricts personal liberty unnecessarily.',
      agreeEx: 'Civic integration contracts requiring commitment to shared public norms.',
      disagreeEx: 'Multicultural legal accommodations in public institutions and workplaces.',
      note: 'Focuses on public civic norms rather than private family food, art, or customs.'
    }
  },
  {
    id: 'imigracao_08', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'As escolas públicas deveriam oferecer materiais bilíngues ou aulas de apoio na língua materna para filhos de imigrantes no início da adaptação.',
      plain: 'Pergunta se o Estado deve investir em ensino multilíngue de acolhimento para crianças de fora ou exigir imersão direta na língua nacional.',
      analogy: 'É como usar placas em dois idiomas no primeiro mês de um aluno estrangeiro até ele dominar a língua da sala.',
      agree: 'Evita que crianças recém-chegadas reprovem ou abandonem a escola enquanto ainda estão aprendendo o idioma local.',
      disagree: 'Imersão direta desde o primeiro dia acelera o aprendizado da língua nacional e evita salas separadas por origem.',
      agreeEx: 'Programas públicos bilíngues de transição escolar no Canadá e em distritos europeus.',
      disagreeEx: 'Modelos de imersão imediata exclusiva na língua nacional oficial.',
      note: 'Estudos de MIPEX analisam como suporte inicial reduz evasão escolar sem impedir domínio posterior do idioma local.'
    },
    en: {
      q: 'Public schools should offer bilingual support or native-language transition classes for immigrant children during their first years.',
      plain: 'Asks whether public schools should help newcomers transition in their home language or immerse them solely in the national language.',
      analogy: 'Like offering translated study guides during a student’s first semester so they stay on pace in math and science.',
      agree: 'Stops bright newcomer children from falling behind or dropping out while learning the host language.',
      disagree: 'Total immersion from day one speeds up fluency and avoids linguistic segregation in classrooms.',
      agreeEx: 'Transitional bilingual education tracks documented in MIPEX high-scoring school systems.',
      disagreeEx: 'Strict host-language-only public schooling policies.',
      note: 'Research distinguishes temporary transition support from permanent linguistic separation.'
    }
  },
  {
    id: 'imigracao_09', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Benefícios sociais financiados por impostos devem ser reservados primeiro a cidadãos e residentes de longa data, exigindo anos de contribuição para recém-chegados.',
      plain: 'Pergunta se imigrantes recentes devem esperar alguns anos trabalhando e pagando impostos antes de acessar auxílios públicos não emergenciais.',
      analogy: 'É como um plano mútuo de bairro onde quem acabou de entrar passa por uma carência antes de sacar benefícios do fundo comum.',
      agree: 'Protege o orçamento social contra atração puramente assistencialista e aumenta a aceitação da imigração pela população local.',
      disagree: 'Deixar famílias recém-chegadas sem rede mínima gera pobreza nas ruas e empurra imigrantes para o trabalho precário.',
      agreeEx: 'Prazos mínimos de residência ou contribuição antes de acessar benefícios assistenciais (Dinamarca, Austrália).',
      disagreeEx: 'Igualdade imediata de proteção social para residentes legais desde o primeiro mês.',
      note: 'Atendimentos médicos de emergência costumam ser preservados mesmo quando há carência para auxílios em dinheiro.'
    },
    en: {
      q: 'Tax-funded social benefits should prioritize citizens and long-term residents, requiring a waiting period of work or contribution for newcomers.',
      plain: 'Asks whether recent immigrants should work and pay taxes for several years before qualifying for cash welfare programs.',
      analogy: 'Like a mutual aid fund requiring a contribution period before members draw cash support from the pool.',
      agree: 'Protects welfare budgets and sustains public support for legal immigration.',
      disagree: 'Denying basic safety nets pushes struggling newcomer families into destitution and exploitation.',
      agreeEx: 'Residency waiting periods for non-contributory welfare in Australia and Denmark.',
      disagreeEx: 'Equal immediate social assistance access for all lawful residents.',
      note: 'Emergency medical care is usually guaranteed regardless of waiting periods for cash welfare.'
    }
  },
  {
    id: 'imigracao_10', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Qualquer criança nascida dentro do território nacional deveria adquirir cidadania automaticamente, independentemente do status migratório dos pais.',
      plain: 'Pergunta se o nascimento em solo nacional (jus soli) deve garantir nacionalidade plena desde o berço ou depender da cidadania dos pais.',
      analogy: 'É como considerar membro nato da cidade todo mundo que nasceu ali, sem olhar a origem dos pais.',
      agree: 'Integra imediatamente todas as crianças à mesma comunidade jurídica e evita criar populações sem pátria por gerações.',
      disagree: 'Pode incentivar entradas irregulares apenas para garantir cidadania aos filhos ("turismo de nascimento").',
      agreeEx: 'Cidadania automática por nascimento no território (jus soli), regra comum nas Américas (Brasil, EUA, Canadá).',
      disagreeEx: 'Cidadania por ascendência ou residência prolongada dos pais (regra comum na Europa e Ásia).',
      note: 'Contrasta o princípio territorial americano (jus soli) com o critério sanguíneo ou de residência longa.'
    },
    en: {
      q: 'Every child born inside the national territory should automatically receive citizenship, regardless of their parents’ immigration status.',
      plain: 'Asks whether birthright citizenship by birthplace (jus soli) should remain universal or depend on parental status.',
      analogy: 'Like treating anyone born inside a town as a full hometown member regardless of where their parents traveled from.',
      agree: 'Prevents generational second-class residents or stateless children and unites kids in shared citizenship.',
      disagree: 'Unrestricted birthright citizenship can incentivize unauthorized entry aimed at securing status.',
      agreeEx: 'Unconditional birthright citizenship across the Americas (US, Canada, Brazil).',
      disagreeEx: 'Citizenship by descent or long parental residency (jus sanguinis) across most of Europe and Asia.',
      note: 'Captures the constitutional divide between birthplace citizenship and parental citizenship.'
    }
  },
  {
    id: 'imigracao_11', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'Um país tem direito de preservar sua identidade cultural predominante, limitando mudanças demográficas muito rápidas por imigração.',
      plain: 'Pergunta se manter continuidade cultural e comunitária é um motivo legítimo para controlar o ritmo da imigração.',
      analogy: 'É como uma cidade histórica preservar o estilo arquitetônico de seus bairros enquanto cresce aos poucos.',
      agree: 'Mudanças bruscas demais geram insegurança comunitária e dificultam a integração harmoniosa dos recém-chegados.',
      disagree: 'Nenhuma cultura é estática; proteger identidades por restrições demográficas tende a virar exclusão contra minorias.',
      agreeEx: 'Limites demográficos e preservação linguística-cultural em países como Japão e Islândia.',
      disagreeEx: 'Visão cosmopolita aberta que trata a renovação demográfica contínua como motor da sociedade.',
      note: 'Envolve a tensão entre coesão cultural tradicional e abertura cosmopolita.'
    },
    en: {
      q: 'A country has a right to preserve its core cultural identity by limiting very rapid demographic change from immigration.',
      plain: 'Asks whether protecting cultural continuity is a valid reason to moderate the pace of immigration.',
      analogy: 'Like a historic neighborhood pacing new construction so community life adapts gradually rather than all at once.',
      agree: 'Gradual inflows protect neighborhood trust and give newcomers time to blend in smoothly.',
      disagree: 'Cultures always evolve; restricting newcomers to freeze identity risks sliding into ethnic exclusion.',
      agreeEx: 'Tight demographic preservation policies in countries like Japan and South Korea.',
      disagreeEx: 'Cosmopolitan immigration models embracing continuous demographic and cultural evolution.',
      note: 'Reflects tension between cultural continuity and cosmopolitan openness.'
    }
  },
  {
    id: 'imigracao_12', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Acordos regionais devem permitir que cidadãos de países vizinhos trabalhem, estudem e morem livremente entre fronteiras.',
      plain: 'Pergunta se blocos de países deveriam permitir livre circulação de pessoas, como ocorre no espaço europeu ou em acordos sul-americanos.',
      analogy: 'É como cidades vizinhas derrubarem pedágios e cancelas para que moradores estudem e trabalhem em qualquer uma delas.',
      agree: 'Facilita comércio, intercâmbio universitário, turismo e preenchimento rápido de vagas de trabalho na região.',
      disagree: 'Dificulta o controle nacional de segurança e pode gerar saída em massa de profissionais qualificados de países mais pobres.',
      agreeEx: 'Acordo de Livre Circulação da União Europeia (Schengen) e Acordo de Residência do Mercosul.',
      disagreeEx: 'Exigência estrita de visto bilateral e controle aduaneiro individual entre países vizinhos.',
      note: 'Blocos de livre circulação costumam manter cooperação policial conjunta contra crimes transfronteiriços.'
    },
    en: {
      q: 'Regional agreements should allow citizens of neighboring countries to live, study, and work freely across shared borders.',
      plain: 'Asks whether friendly neighboring countries should open mutual free movement of people across borders.',
      analogy: 'Like neighboring cities removing border checkpoints so residents can commute, study, and shop across town lines.',
      agree: 'Boosts regional trade, university exchanges, and flexible job matching.',
      disagree: 'Weakens national screening of entrants and can drain skilled workers from lower-wage neighbors.',
      agreeEx: 'The EU Schengen free-movement area and South American residence agreements.',
      disagreeEx: 'Strict bilateral visa screening between every sovereign neighbor.',
      note: 'Free-movement zones typically pair open borders with shared police intelligence.'
    }
  },
  {
    id: 'imigracao_13', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'O processo para obter nacionalidade deveria exigir vários anos de residência estável e ficha criminal limpa, sem atalhos fáceis.',
      plain: 'Pergunta se tornar-se cidadão pleno deve ser um passo rigoroso que coroa anos de integração, e não uma concessão rápida.',
      analogy: 'É como exigir tempo de casa e dedicação comprovada antes de tornar alguém sócio permanente do clube.',
      agree: 'Valoriza a cidadania como compromisso sério de longo prazo com o futuro comum do país.',
      disagree: 'Demorar dez ou quinze anos deixa trabalhadores que pagam impostos o tempo todo sem direito de votar onde vivem.',
      agreeEx: 'Exigência de 8 a 12 anos de residência contínua na Suíça, Áustria e Dinamarca.',
      disagreeEx: 'Naturalização rápida após 3 a 5 anos de residência legal no Canadá e Estados Unidos.',
      note: 'Prazos entre 3 e 10 anos separam modelos inclusivos de modelos seletivos.'
    },
    en: {
      q: 'Obtaining citizenship should require many years of stable residency and a clean record rather than quick naturalization.',
      plain: 'Asks whether becoming a citizen should be a demanding long-term milestone rather than an early step after arrival.',
      analogy: 'Like requiring several years of committed membership before gaining full voting ownership in a cooperative.',
      agree: 'Affirms citizenship as a deep long-term bond with shared civic duties.',
      disagree: 'Long waiting periods leave tax-paying residents shut out from voting in the country they call home.',
      agreeEx: 'Long 8-to-12-year residency thresholds in Switzerland and Austria.',
      disagreeEx: 'Fast 3-to-5-year citizenship pathways in Canada and the United States.',
      note: 'Naturalization timelines mark a sharp line across MIPEX citizenship comparisons.'
    }
  },
  {
    id: 'imigracao_14', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'O Estado deve combater ativamente a discriminação contra imigrantes, garantindo igualdade de contratação e reconhecimento das culturas de origem.',
      plain: 'Pergunta se políticas públicas devem proteger minorias imigrantes contra preconceito e celebrar a pluralidade cultural no país.',
      analogy: 'É como garantir regras antidiscriminação na empresa para que o sobrenome ou sotaque de ninguém impeça uma promoção justa.',
      agree: 'Reduz marginalização social, melhora o rendimento escolar de filhos de imigrantes e fortalece a paz urbana.',
      disagree: 'Políticas identitárias oficiais podem enfatizar diferenças de origem e criar ressentimento entre trabalhadores nativos.',
      agreeEx: 'Leis antidiscriminação e conselhos interculturais monitorados pelo índice MIPEX.',
      disagreeEx: 'Modelo cívico estritamente neutro que evita qualquer reconhecimento público de grupos culturais.',
      note: 'Inclui combate ao preconceito no trabalho, moradia e acesso à justiça.'
    },
    en: {
      q: 'The state should actively fight discrimination against immigrants, ensuring fair hiring and public respect for diverse heritage.',
      plain: 'Asks whether governments should enforce anti-bias protections and recognize minority cultures openly.',
      analogy: 'Like workplace fairness rules ensuring nobody is passed over for promotion due to accent or surname.',
      agree: 'Lowers social exclusion, helps second-generation youth thrive, and builds peaceful neighborhoods.',
      disagree: 'Group-based cultural policies can accentuate differences and spark resentment among native-born workers.',
      agreeEx: 'Anti-discrimination enforcement and intercultural boards tracked in MIPEX.',
      disagreeEx: 'Color-blind civic assimilation avoiding official recognition of cultural subgroups.',
      note: 'Covers legal fairness in jobs, housing, and policing.'
    }
  },
  {
    id: 'imigracao_15', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Antes de contratar profissionais do exterior, as empresas deveriam comprovar que não há trabalhadores disponíveis dentro do país para a vaga.',
      plain: 'Pergunta se o mercado de trabalho deve priorizar trabalhadores já residentes no país antes de liberar vistos para fora.',
      analogy: 'É como a empresa abrir primeiro uma seleção interna para funcionários da casa antes de anunciar a vaga na rua.',
      agree: 'Valoriza os trabalhadores locais, incentiva empresas a treiná-los e evita queda salarial artificial.',
      disagree: 'Burocracia prévia atrasa contratações urgentes de especialistas que ajudam a criar ainda mais empregos locais.',
      agreeEx: 'Testes de mercado de trabalho ("labor market tests") exigidos na UE e em vistos dos EUA.',
      disagreeEx: 'Liberdade ampla para empresas contratarem talentos de qualquer origem sem teste prévio.',
      note: 'Muitos países dispensam o teste apenas para profissões altamente escassas.'
    },
    en: {
      q: 'Before hiring from abroad, companies should prove they could not fill the job with workers already living in the country.',
      plain: 'Asks whether employers should check domestic applicants first before sponsoring foreign work visas.',
      analogy: 'Like posting an opening internally for current staff before recruiting candidates outside.',
      agree: 'Encourages firms to train local citizens and shields domestic wages.',
      disagree: 'Red tape delays hiring vital specialists who help businesses grow and create local jobs.',
      agreeEx: 'Labor market tests required across EU national work permits and US H-2/PERM visas.',
      disagreeEx: 'Open hiring freedom without prior domestic-recruitment hurdles.',
      note: 'Many countries waive labor tests only on official shortage-occupation lists.'
    }
  },
  {
    id: 'imigracao_16', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'Trabalhadores estrangeiros que moram legalmente há anos em uma cidade deveriam poder votar ao menos nas eleições municipais locais.',
      plain: 'Pergunta se residentes estrangeiros estáveis que pagam impostos na cidade podem escolher prefeito e vereadores.',
      analogy: 'É como permitir que quem paga o condomínio e mora no prédio há anos vote na escolha da iluminação e segurança da rua.',
      agree: 'Quem paga impostos municipais e usa os ônibus e escolas da cidade tem direito legítimo de opinar na gestão local.',
      disagree: 'O direito ao voto faz parte exclusiva do vínculo de cidadania nacional, não da mera residência temporária.',
      agreeEx: 'Voto municipal para residentes estrangeiros na Nova Zelândia, Irlanda, Suécia e Países Baixos.',
      disagreeEx: 'Voto estritamente restrito a cidadãos naturalizados ou natos, inclusive para prefeito.',
      note: 'Refere-se ao voto em eleições municipais, mantendo eleições nacionais ligadas à cidadania.'
    },
    en: {
      q: 'Lawful long-term foreign residents who live and pay taxes in a city should be allowed to vote in local municipal elections.',
      plain: 'Asks whether legal immigrant residents should vote for mayor and city council where they live, pay taxes, and send kids to school.',
      analogy: 'Like letting long-term tenants who pay building dues vote on hallway lighting and neighborhood repairs.',
      agree: 'Taxpayers affected daily by schools, transit, and policing deserve a local voice.',
      disagree: 'Voting belongs strictly to full citizens as an incentive to naturalize and commit to the nation.',
      agreeEx: 'Municipal voting rights for foreign residents in New Zealand, Sweden, Ireland, and the Netherlands.',
      disagreeEx: 'Reserving all ballots strictly for citizens.',
      note: 'Applies to municipal elections while preserving national elections for citizens.'
    }
  },
  {
    id: 'imigracao_17', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'O controle físico e tecnológico das fronteiras deve ser reforçado com patrulhamento rigoroso para impedir qualquer entrada não autorizada.',
      plain: 'Pergunta se o Estado deve investir fortemente em barreiras, vigilância e agentes para fechar passagens clandestinas.',
      analogy: 'É como cercar todo o perímetro de uma propriedade rural com portões vigiados para saber exatamente quem entra.',
      agree: 'Sem fronteiras seguras não há controle sobre contrabando, tráfico humano nem planejamento migratório real.',
      disagree: 'Militarizar fronteiras custa bilhões, empurra migrantes para rotas mortais em desertos e não resolve as causas da migração.',
      agreeEx: 'Investimentos altos em patrulhamento, sensores e barreiras nas fronteiras dos EUA e da UE (Frontex).',
      disagreeEx: 'Redução de barreiras físicas em favor de corredores humanitários e gestão civil flexível.',
      note: 'Diferencia o controle rígido de segurança fronteiriça da gestão humanitária aberta.'
    },
    en: {
      q: 'Physical and technological border security should be strengthened with strict patrols to block all unauthorized crossings.',
      plain: 'Asks whether governments should invest heavily in patrols, sensors, and barriers to seal borders against illegal entry.',
      analogy: 'Like securing every gate around a facility so security always knows who enters and exits.',
      agree: 'Secure borders curb smuggling, human trafficking, and disorderly crossings.',
      disagree: 'Militarizing borders wastes billions and pushes desperate migrants onto deadly desert or sea routes.',
      agreeEx: 'Expanded physical barriers and border patrols in US and EU Frontex enforcement.',
      disagreeEx: 'Shifting funds from border walls toward legal processing hubs and humanitarian corridors.',
      note: 'Separates hard border enforcement from open humanitarian entry.'
    }
  },
  {
    id: 'imigracao_18', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'O direito à reunião familiar deveria permitir que residentes legais tragam cônjuge, filhos e pais dependentes sem longas barreiras burocráticas.',
      plain: 'Pergunta se imigrantes que já trabalham dentro da lei devem poder trazer facilmente seus familiares próximos para viver junto.',
      analogy: 'É como aceitar que um funcionário transferido leve esposa e filhos consigo para conseguir trabalhar em paz.',
      agree: 'Famílias unidas se estabilizam mais rápido no bairro, cuidam melhor dos filhos e integram-se com mais saúde.',
      disagree: 'Reunificação irrestrita pode multiplicar entradas sem avaliação de renda, pressionando saúde pública e previdência.',
      agreeEx: 'Políticas amplas de reunificação familiar como pilar migratório no Canadá e Espanha.',
      disagreeEx: 'Exigências altas de renda e idade para trazer familiares adotadas na Dinamarca e Reino Unido.',
      note: 'É um dos indicadores centrais comparados pelo índice internacional MIPEX.'
    },
    en: {
      q: 'Family reunification laws should allow lawful residents to bring their spouse, children, and dependent parents without long bureaucratic hurdles.',
      plain: 'Asks whether settled legal immigrants should easily reunite with close family members.',
      analogy: 'Like letting a relocated employee bring their spouse and children so they can build a stable home.',
      agree: 'United families settle into jobs and neighborhoods faster and put down healthy roots.',
      disagree: 'Broad family sponsorship can bring dependents without job screening onto public healthcare and pensions.',
      agreeEx: 'Accessible family reunification pathways in Canada and Spain.',
      disagreeEx: 'High income floors and age limits for spouse visas in Denmark and the UK.',
      note: 'A primary dimension benchmarked across nations in MIPEX.'
    }
  },
  {
    id: 'imigracao_19', axisId: 'imigracao', agreePole: 'LEFT', ctxPt: CTX_IMI_PT.fronteiras, ctxEn: CTX_IMI_EN.fronteiras,
    pt: {
      q: 'O país deve priorizar na concessão de vistos profissionais de alta qualificação em vez de aceitar grandes fluxos sem triagem profissional.',
      plain: 'Pergunta se a política migratória deve selecionar principalmente médicos, engenheiros e técnicos em falta no país.',
      analogy: 'É como um time montar o elenco recrutando especificamente os jogadores para as posições que estão faltando.',
      agree: 'Aumenta a arrecadação média, preenche gargalos econômicos e gera menos pressão sobre assistência social.',
      disagree: 'Critérios puramente elitistas ignoram que a economia também precisa muito de trabalhadores de serviços essenciais e campo.',
      agreeEx: 'Vistos seletivos por pontos e qualificação acadêmica na Austrália e Nova Zelândia.',
      disagreeEx: 'Programas migratórios amplos abrangendo mão de obra geral, refúgio e laços familiares.',
      note: 'Mostra preferência por imigração econômica altamente seletiva frente a fluxos amplos.'
    },
    en: {
      q: 'Immigration policy should prioritize high-skilled professionals rather than admitting large flows without occupational screening.',
      plain: 'Asks whether visas should focus mostly on doctors, engineers, and needed specialists rather than broad open entry.',
      analogy: 'Like a team recruiting specifically for the exact skill positions its roster lacks.',
      agree: 'Raises average tax contributions, fills key technical shortages, and minimizes strain on welfare budgets.',
      disagree: 'Over-selective policies overlook vital jobs in farming, care, and construction alongside humanitarian duties.',
      agreeEx: 'Skilled-points migration frameworks in Australia and New Zealand.',
      disagreeEx: 'Broad visas covering general labor, family ties, and humanitarian entry.',
      note: 'Measures preference for selective skills-based migration over broad admission.'
    }
  },
  {
    id: 'imigracao_20', axisId: 'imigracao', agreePole: 'RIGHT', ctxPt: CTX_IMI_PT.cultura, ctxEn: CTX_IMI_EN.cultura,
    pt: {
      q: 'Escolas, museus e meios públicos de comunicação devem refletir a diversidade de religiões, sotaques e histórias dos diferentes povos que compõem o país.',
      plain: 'Pergunta se as instituições culturais públicas devem valorizar múltiplas tradições de origem em vez de focar em uma narrativa única.',
      analogy: 'É como uma biblioteca pública manter prateleiras sobre todas as comunidades da cidade, e não só sobre um grupo fundador.',
      agree: 'Faz minorias e filhos de imigrantes se sentirem pertencentes e respeitados como parte da mesma nação.',
      disagree: 'Fragmentar a memória pública em vários grupos reduz o senso de história cívica comum entre os cidadãos.',
      agreeEx: 'Iniciativas públicas multiculturais na programação cultural e escolar do Canadá.',
      disagreeEx: 'Ênfase em um cânone histórico e cívico nacional unificado em escolas públicas.',
      note: 'Avalia o papel simbólico e educacional do multiculturalismo frente à homogeneidade cultural.'
    },
    en: {
      q: 'Public schools, museums, and broadcasters should reflect the varied histories, accents, and heritages of all groups in society.',
      plain: 'Asks whether public culture should celebrate plural community heritages rather than teaching one uniform national story.',
      analogy: 'Like a town library displaying books from every neighborhood heritage rather than just the oldest founding families.',
      agree: 'Helps immigrant children and minorities feel equally valued as full members of society.',
      disagree: 'Fragmenting civic heritage into separate group narratives weakens shared national solidarity.',
      agreeEx: 'Multicultural public broadcasting and school heritage modules in Canada.',
      disagreeEx: 'Unified civic-history standards emphasizing one shared national narrative.',
      note: 'Tests cultural pluralism versus single-narrative civic integration.'
    }
  },

]);
