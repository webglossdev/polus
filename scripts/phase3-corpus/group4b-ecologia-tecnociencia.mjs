/**
 * Polus v2.0 — Ecologia (Preservação <-> Produtivismo) & Tecnociência (Aceleração <-> Precaução)
 * 40 questões universais inéditas (20 + 20) separando integralmente limites ecológicos de risco tecnológico.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_ECL_PT = {
  clima: {
    brasil: 'No Brasil, a conservação da Amazônia e do Cerrado dialoga diretamente com matriz hidrelétrica/bioenergia, agronegócio exportador e petróleo.',
    'estados-unidos': 'Nos EUA, metas climáticas federais competem com forte produção doméstica de óleo, gás e indústrias energointensivas.',
    portugal: 'Em Portugal, a rápida geração eólica, solar e hídrica coexiste com debates locais sobre mineração de lítio e seca no sul.',
    'reino-unido': 'No Reino Unido, metas legais de carbono zero disputam espaço com licenças petrolíferas no Mar do Norte e custos de energia.',
    europa: 'O Pacto Ecológico Europeu impõe metas climáticas estritas e taxação de carbono, enfrentando resistência de setores industriais e agrícolas.',
    'america-latina': 'Países andinos e amazônicos equilibram proteção de rios e florestas contra dependência fiscal de mineração e petróleo.',
    global: 'Define se a proteção climática e dos biomas deve impor limites rígidos à extração ou ceder espaço ao crescimento produtivo imediato.'
  },
  recursos: {
    brasil: 'Debates sobre Código Florestal, licenciamento ambiental e exploração mineral testam o peso da preservação frente ao crescimento econômico.',
    'estados-unidos': 'Leis de proteção a parques nacionais e ar limpo confrontam flexibilizações para infraestrutura e extração mineral.',
    portugal: 'Reservas costeiras e florestais enfrentam pressão de grandes projetos energéticos e imobiliários.',
    'reino-unido': 'Normas de biodiversidade e proteção de rios disputam prioridade com agilização de obras de habitação e infraestrutura.',
    europa: 'Normas europeias de restauração ecológica e qualidade hídrica exigem adaptação severa da agropecuária e indústria pesada.',
    'america-latina': 'Comunidades rurais e governos debatem concessões extrativas frente à proteção de aquíferos e florestas.',
    global: 'Mede a disposição de aceitar custos materiais hoje para preservar ecossistemas, solo, água e clima.'
  }
};

const CTX_ECL_EN = {
  clima: {
    brasil: 'In Brazil, protecting Amazon and Cerrado biomes interacts directly with export agriculture, hydropower, and offshore oil revenues.',
    'estados-unidos': 'In the US, federal decarbonization incentives compete against domestic oil, gas, and energy-intensive industrial expansion.',
    portugal: 'Portugal’s rapid wind and solar transition runs alongside local debates over lithium mining and southern droughts.',
    'reino-unido': 'In the UK, net-zero targets face pushback over home energy bills and North Sea oil and gas licensing.',
    europa: 'The European Green Deal sets strict emissions pricing alongside fierce farmer and industrial cost pushback.',
    'america-latina': 'Resource-exporting states balance river and rainforest protection against mineral and energy budget revenues.',
    global: 'Tests whether planetary ecological limits should constrain resource extraction or yield to rapid industrial growth.'
  },
  recursos: {
    brasil: 'Forest codes, permitting speed, and mineral projects test environmental conservation against short-term output gains.',
    'estados-unidos': 'Wilderness and clean-air protections clash with fast-track permitting for mines, highways, and power plants.',
    portugal: 'Coastal and woodland preserves face competing pressures from tourism and energy infrastructure.',
    'reino-unido': 'River and habitat protections compete with faster planning approvals for housing and grid construction.',
    europa: 'EU nature-restoration mandates require steep adjustments in heavy industry and chemical farming.',
    'america-latina': 'Local communities weigh mineral jobs against safeguarding watersheds and native habitats.',
    global: 'Measures willingness to accept short-term material costs to guard ecosystems, clean water, and climate.'
  }
};

const CTX_TEC_PT = {
  fronteira: {
    brasil: 'No Brasil, polos de pesquisa em software, energia e saúde digital convivem com debates sobre regulação preventiva de inteligência artificial e infraestrutura.',
    'estados-unidos': 'Nos EUA, centros de pesquisa e empresas priorizam aprovações ágeis em engenharia, IA e energia avançada sobre moratórias prévias.',
    portugal: 'Em Portugal, centros de inovação digital e transição energética equilibram agilidade regulatória com normas europeias de avaliação de risco.',
    'reino-unido': 'No Reino Unido, políticas pró-inovação buscam regras flexíveis em laboratório e infraestrutura científica ao lado de testes controlados.',
    europa: 'Na Europa, o AI Act e diretivas de avaliação de risco ilustram o Princípio da Precaução antes da adoção em escala.',
    'america-latina': 'Economias emergentes avaliam como adotar inovação industrial, energia e IA sem agravar deslocamento trabalhista nem vulnerabilidades digitais.',
    global: 'Opõe entusiasmo pela aceleração tecnocientífica (IA, engenharia avançada, energia) ao princípio ético e social da precaução prévia.'
  },
  bioetica: {
    brasil: 'Conselhos de bioética e o marco regulatório de algoritmos debatem limites clínicos e auditoria humana antes do uso em larga escala.',
    'estados-unidos': 'Aprovações clínicas céleres e testes privados competitivos contrastam com alertas éticos sobre riscos de longo prazo e consentimento.',
    portugal: 'Comitês científicos e normas europeias exigem avaliação bioética rigorosa e revisão humana sobre intervenções médicas ou algorítmicas críticas.',
    'reino-unido': 'Autoridades científicas britânicas combinam protocolos éticos estritos em medicina genômica com sandboxes regulatórios auditados.',
    europa: 'A Convenção de Oviedo e normas europeias impõem barreiras éticas preventivas a modificações genéticas hereditárias e decisões automatizadas críticas.',
    'america-latina': 'Sistemas públicos de saúde avaliam como equilibrar inovação biomédica e triagem digital com segurança ética e proteção do paciente.',
    global: 'Mede quanto devemos priorizar o avanço rápido em bioética e sistemas autônomos versus impor limites preventivos de proteção humana.'
  }
};

const CTX_TEC_EN = {
  fronteira: {
    brasil: 'Brazil pairs growing software, energy, and digital-health sectors with active legislation on preventive AI risk governance.',
    'estados-unidos': 'In the US, frontier research labs and tech startups generally favor rapid engineering deployment over preemptive regulatory freezes.',
    portugal: 'Portugal balances digital R&D expansion with EU-wide risk-assessment rules before high-impact deployment.',
    'reino-unido': 'UK science policy leans toward pro-innovation regulatory sandboxes while auditing systemic infrastructure risks.',
    europa: 'The European AI Act exemplifies structured precautionary evaluation prior to mass deployment of frontier technologies.',
    'america-latina': 'Emerging economies weigh fast adoption of advanced engineering and AI against labor transition and institutional safeguards.',
    global: 'Contrasts fast scientific and engineering acceleration against precautionary ethical and risk-assessment guardrails.'
  },
  bioetica: {
    brasil: 'Bioethics boards and AI governance debates weigh clinical innovation speed against human oversight and bodily autonomy.',
    'estados-unidos': 'Faster clinical trials and private R&D compete against calls for strict bioethical boundaries and human review.',
    portugal: 'National ethics councils and European charters enforce strict safeguards on human genetics and high-stakes algorithms.',
    'reino-unido': 'UK regulators combine strict genomic ethics oversight with tightly audited clinical innovation pathways.',
    europa: 'The Oviedo Convention and EU frameworks place firm legal boundaries around heritable gene modification and high-risk AI.',
    'america-latina': 'Public health systems balance modern biomedical and diagnostic innovation with patient consent and ethical protection.',
    global: 'Tests whether frontier bioengineering and automated decision systems should race forward or observe strict human-centered limits.'
  }
};

export const GROUP_4B_ECL_TEC = buildItems([
  // ── ECOLOGIA (20: 10 LEFT=Preservação, 10 RIGHT=Produtivismo) ──
  {
    id: 'ecologia_01', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Florestas nativas, rios e áreas de biodiversidade devem receber proteção legal estrita contra mineração e grandes obras, mesmo reduzindo o crescimento no curto prazo.',
      plain: 'Pergunta se conservar biomas naturais intactos vale mais do que abrir novas minas, estradas ou áreas produtivas nessas regiões.',
      analogy: 'É como preservar intacta uma nascente e mata ciliar da fazenda em vez de aterrá-la para ampliar o estacionamento.',
      agree: 'Ecossistemas intactos regulam chuvas agrícolas, protegem água potável e evitam perdas irreversíveis de espécies.',
      disagree: 'Bloquear grandes áreas impede infraestrutura, geração de renda regional e extração de minerais essenciais.',
      agreeEx: 'Parques nacionais intangíveis e leis rígidas contra desmatamento (Yale EPI).',
      disagreeEx: 'Flexibilização de reservas naturais para expandir exploração mineral e rodoviária.',
      note: 'Mede prioridade da conservação natural sobre expansão física imediata.'
    },
    en: {
      q: 'Native forests, wild rivers, and biodiversity zones should receive strict legal protection from mining and heavy construction even if short-term growth slows.',
      plain: 'Asks whether keeping ecosystems intact matters more than opening wilderness areas to mines, roads, and extraction.',
      analogy: 'Like guarding an ancient neighborhood woodland permanently instead of clearing it to build another warehouse.',
      agree: 'Intact forests stabilize regional rainfall, protect clean water, and safeguard irreplaceable biodiversity.',
      disagree: 'Locking away vast territories raises construction costs, traps rural towns, and blocks critical minerals.',
      agreeEx: 'Protected wilderness reserves tracked in the Yale Environmental Performance Index.',
      disagreeEx: 'Streamlining permits to expand logging, mining, and highway corridors.',
      note: 'Measures ecological preservation priority over physical output.'
    }
  },
  {
    id: 'ecologia_02', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'Garantir energia farta e barata, emprego industrial e redução da pobreza imediata deve ter prioridade sobre metas rígidas de corte de emissões.',
      plain: 'Pergunta se crescimento econômico e acesso barato a energia vêm antes de restrições ambientais severas.',
      analogy: 'É como garantir o aquecimento e o emprego da casa neste inverno antes de trocar todo o telhado por painéis caros.',
      agree: 'Energia cara encarece comida, transporte e indústria, atingindo principalmente as famílias de menor renda.',
      disagree: 'Adiar cortes de emissões gera secas, enchentes e colapsos climáticos cuja conta futura será muito mais cara.',
      agreeEx: 'Prioridade produtivista ao crescimento energético e industrial de baixo custo.',
      disagreeEx: 'Limites obrigatórios rígidos e datas de encerramento para combustíveis fósseis.',
      note: 'Captura o polo Produtivista sem negar problemas ambientais reais.'
    },
    en: {
      q: 'Ensuring abundant, affordable energy, industrial jobs, and rapid poverty reduction should come ahead of strict emissions-cut mandates.',
      plain: 'Asks whether near-term economic output and cheap energy outweigh tight climate and environmental limits.',
      analogy: 'Like keeping home heating and workshop power affordable today before forcing expensive renovations.',
      agree: 'Expensive energy drives up grocery, freight, and factory bills, hitting working families hardest.',
      disagree: 'Delaying climate action multiplies floods, heatwaves, and crop failures that cost far more in the end.',
      agreeEx: 'Pro-growth industrial and energy-abundance policies.',
      disagreeEx: 'Binding net-zero schedules and fossil-phaseout dates.',
      note: 'Anchors the Productivist pole neutrally.'
    }
  },
  {
    id: 'ecologia_03', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'Poluição industrial, emissões de carbono e destruição ambiental devem ser taxadas pesadamente para acelerar a transição para economia limpa.',
      plain: 'Pergunta se quem polui deve pagar imposto alto pelo dano climático para forçar mudança rápida de matriz.',
      analogy: 'É como cobrar taxa elevada por despejar fumaça e lixo no rio até ficar mais barato instalar filtros limpos.',
      agree: 'A precificação do carbono corrige uma falha real de mercado sem depender só de promessas voluntárias.',
      disagree: 'Impostos sobre carbono aumentam combustíveis, eletricidade e frete, reduzindo poder de compra e competitividade industrial.',
      agreeEx: 'Mercados regulados de carbono (EU ETS) e taxas ambientais nórdicas.',
      disagreeEx: 'Rejeição a impostos sobre carbono para proteger custos produtivos.',
      note: 'Mede apoio à precificação severa de externalidades ambientais.'
    },
    en: {
      q: 'Industrial pollution, carbon emissions, and environmental damage should be heavily taxed to speed up a clean-economy transition.',
      plain: 'Asks whether steep pollution and carbon taxes are right even if fuel and factory prices rise temporarily.',
      analogy: 'Like charging a hefty cleanup fee on river waste so cleaner production instantly beats polluting.',
      agree: 'Making polluters pay the true social cost drives clean adoption faster than voluntary pledges.',
      disagree: 'Steep carbon taxes raise utility and grocery bills and push factories toward countries with looser rules.',
      agreeEx: 'EU Emissions Trading System and Nordic carbon pricing.',
      disagreeEx: 'Opposition to carbon taxes to protect household energy affordability.',
      note: 'Measures support for strict environmental taxation.'
    }
  },
  {
    id: 'ecologia_04', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'O licenciamento ambiental para obras de infraestrutura, moradia e energia deveria ser muito mais ágil e simples para evitar atrasos econômicos de anos.',
      plain: 'Pergunta se regras ambientais atuais travam demais construções necessárias e devem ser flexibilizadas.',
      analogy: 'É como evitar que uma reforma de ponte essencial fique cinco anos parada em vistorias repetidas.',
      agree: 'Processos intermináveis encarecem obras públicas, moradias e até linhas de transmissão elétrica.',
      disagree: 'Acelerar licenças às pressas abre brecha para rompimentos de barragens, poluição de rios e desmatamento irregular.',
      agreeEx: 'Reformas de simplificação e prazos máximos de licenciamento para obras estratégicas.',
      disagreeEx: 'Estudos de impacto extensos e audiências locais rígidas antes de qualquer obra.',
      note: 'Explora atrito prático entre celeridade produtiva e cautela ecológica.'
    },
    en: {
      q: 'Environmental permitting for housing, energy grids, and infrastructure should be streamlined to end multi-year project delays.',
      plain: 'Asks whether current environmental review hurdles stall urgent building too long and need simplifying.',
      analogy: 'Like preventing a vital bridge repair from sitting stalled for five years in duplicate paperwork.',
      agree: 'Endless environmental litigation inflates housing, transit, and even clean-grid construction costs.',
      disagree: 'Rushed approvals invite toxic spills, dam collapses, and irreversible habitat loss.',
      agreeEx: 'Permitting-reform timelines accelerating strategic infrastructure.',
      disagreeEx: 'Multi-stage environmental impact reviews and broad legal challenges.',
      note: 'Tests building speed versus rigorous ecological review.'
    }
  },
  {
    id: 'ecologia_05', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'A economia deve substituir combustíveis fósseis o quanto antes e encerrar novos projetos de carvão e petróleo, mesmo com custo de transição alto.',
      plain: 'Pergunta se o país deve parar de expandir exploração fóssil agora para cumprir limites climáticos globais.',
      analogy: 'É como parar de cavar um poço de gás vazando antes de consertar o vazamento, mesmo pagando pela troca.',
      agree: 'Novos campos fósseis travam emissões por 30 a 40 anos além do orçamento seguro de carbono do planeta.',
      disagree: 'Cortar produção fóssil sem substitutos baratos prontos causa blecautes, inflação e perda de receitas vitais.',
      agreeEx: 'Proibição de novas licenças de petróleo e gás (Dinamarca, Costa Rica, pacto BOGA).',
      disagreeEx: 'Expansão contínua de óleo e gás como ponte econômica e energética.',
      note: 'Nível programático forte do polo Preservação.'
    },
    en: {
      q: 'Economies should phase out fossil fuels rapidly and halt new coal and oil expansion even when transition costs are steep.',
      plain: 'Asks whether governments should stop approving new fossil extraction now to honor safe climate limits.',
      analogy: 'Like shutting down new leaking fuel lines immediately and paying to switch rather than adding thirty years of emissions.',
      agree: 'New oil and coal fields lock in decades of warming past safe planetary boundaries.',
      disagree: 'Shutting off domestic oil and gas before reliable replacements scale triggers energy shortages and inflation.',
      agreeEx: 'Beyond Oil and Gas Alliance bans on new exploration licenses (Denmark, Costa Rica).',
      disagreeEx: 'Continued oil and gas expansion for energy security and budget revenue.',
      note: 'Strong programmatic Conservation item.'
    }
  },
  {
    id: 'ecologia_06', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'A natureza existe prioritariamente como base material para o desenvolvimento humano: explorar minerais, solos e rios com gestão técnica é legítimo.',
      plain: 'Pergunta se recursos naturais devem ser aproveitados para elevar o bem-estar humano, em vez de intocados.',
      analogy: 'É como manejar racionalmente uma floresta e rios produtivos para construir casas e produzir energia para a cidade.',
      agree: 'Toda prosperidade moderna — hospitais, escolas, energia, aço e alimentos — depende da extração produtiva responsável.',
      disagree: 'Tratar ecossistemas vivos apenas como estoque de matéria-prima ignora seu equilíbrio insubstituível e destrói o futuro.',
      agreeEx: 'Doutrina desenvolvimentista antropocêntrica de aproveitamento de recursos.',
      disagreeEx: 'Ética ecocêntrica que reconhece limites intocáveis da natureza.',
      note: 'Polo Produtivista clássico.'
    },
    en: {
      q: 'Natural resources exist primarily to support human development: harnessing minerals, soils, and rivers productively is fully legitimate.',
      plain: 'Asks whether resource use to lift human living standards takes moral priority over keeping wilderness untouched.',
      analogy: 'Like responsibly managing timber, minerals, and water power to build hospitals and warm homes.',
      agree: 'Modern medicine, housing, food, and clean transit all rely on extracting minerals, steel, and energy.',
      disagree: 'Treating living ecosystems solely as raw inventory breaks biological cycles humanity itself depends upon.',
      agreeEx: 'Anthropocentric industrial development models.',
      disagreeEx: 'Ecocentric limits-to-extraction ethics.',
      note: 'Core Productivist philosophical anchor.'
    }
  },
  {
    id: 'ecologia_07', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Os direitos dos animais e a proteção de habitats silvestres devem impor limites firmes à pecuária intensiva e ao uso predatório do solo.',
      plain: 'Pergunta se o bem-estar animal e a proteção da fauna devem restringir práticas agroindustriais intensivas.',
      analogy: 'É como proibir confinamentos cruéis e desmatamento de pastagens mesmo que carnes fiquem mais caras.',
      agree: 'Reduz sofrimento animal evitável, protege biodiversidade e corta emissões e desmatamento associados à pecuária extensiva.',
      disagree: 'Limites rígidos encarecem alimentos proteicos essenciais e reduzem exportações e renda rural.',
      agreeEx: 'Normas estritas de bem-estar animal e limites agroambientais na União Europeia.',
      disagreeEx: 'Pecuária intensiva focada em produtividade e proteína barata.',
      note: 'Combina ética ecológica com limites à produção rural intensiva.'
    },
    en: {
      q: 'Animal welfare and wildlife protection should impose strict legal limits on factory farming and intensive land clearing.',
      plain: 'Asks whether protecting animals and wild habitats justifies tighter controls on industrial meat and land expansion.',
      analogy: 'Like banning cramped cages and forest clearing for pasture even if meat becomes slightly pricier.',
      agree: 'Cuts avoidable cruelty, protects wildlife corridors, and curbs deforestation and methane emissions.',
      disagree: 'Tough restrictions drive up staple protein bills for families and hurt farm exports.',
      agreeEx: 'Strict EU livestock welfare and anti-deforestation supply rules.',
      disagreeEx: 'High-throughput animal agriculture prioritizing low food costs.',
      note: 'Links wildlife protection with limits on intensive farming.'
    }
  },
  {
    id: 'ecologia_08', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'Países em desenvolvimento não devem sacrificar sua industrialização por metas climáticas rígidas enquanto ainda precisam elevar renda e infraestrutura básica.',
      plain: 'Pergunta se crescimento industrial e infraestrutura básica devem vir antes de exigências ambientais estritas em regiões menos ricas.',
      analogy: 'É como exigir que quem ainda está construindo a própria casa adie reformas de luxo até terminar paredes e saneamento.',
      agree: 'Nações ricas já se industrializaram com energia barata por séculos; frear o desenvolvimento agora perpetua desigualdade global.',
      disagree: 'Mudanças climáticas castigam justamente os países pobres primeiro com secas severas, fome e enchentes.',
      agreeEx: 'Defesa do direito prioritário ao crescimento energético e industrial no Sul Global.',
      disagreeEx: 'Metas climáticas universais aceleradas com transição imediata.',
      note: 'Argumento pragmático desenvolvimentista global (não restrito a nenhum país).'
    },
    en: {
      q: 'Developing economies should not sacrifice industrialization to strict climate caps while still building basic infrastructure and lifting incomes.',
      plain: 'Asks whether catching up industrially takes precedence over tight emissions caps for emerging regions.',
      analogy: 'Like letting a household finish basic wiring and plumbing before imposing costly luxury efficiency rules.',
      agree: 'Wealthy nations industrialized on cheap fossil power for centuries; stalling growth now locks poorer regions into hardship.',
      disagree: 'Unchecked warming punishes poorer regions worst through crop failure, coastal floods, and lethal heatwaves.',
      agreeEx: 'Growth-first energy policies across emerging industrial economies.',
      disagreeEx: 'Immediate global emissions ceilings across all nations.',
      note: 'Captures global industrial-growth priority cleanly.'
    }
  },
  {
    id: 'ecologia_09', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'A economia circular — com leis rígidas contra obsolescência programada, metas obrigatórias de reciclagem e menor consumo descartável — deve substituir o modelo de descarte rápido.',
      plain: 'Pergunta se governos devem forçar produtos duráveis e limites ao consumo descartável para poupar matéria-prima.',
      analogy: 'É como exigir aparelhos feitos para durar 15 anos com peças substituíveis em vez de trocar celulares e eletros todo ano.',
      agree: 'Reduz montanhas de lixo eletrônico, poupa água e energia na mineração e evita desperdício estrutural.',
      disagree: 'Impor padrões rígidos de durabilidade e reciclagem encarece bens populares e reduz ritmo de atualização de mercado.',
      agreeEx: 'Direito ao reparo, ecodesign obrigatório e regras de economia circular na Europa.',
      disagreeEx: 'Livre renovação de consumo sem cotas ou restrições produtivas.',
      note: 'Nível moderado/estrutural de sustentabilidade material.'
    },
    en: {
      q: 'A circular economy—with strict bans on planned obsolescence, mandatory recycling, and curbs on disposable goods—should replace throwaway production.',
      plain: 'Asks whether laws should enforce repairable long-life products and limit single-use waste even if retail prices rise.',
      analogy: 'Like requiring sturdy appliances built to last 15 years with swappable parts instead of cheap disposable electronics.',
      agree: 'Slashes toxic e-waste, conserves mining energy, and saves households repeated replacement costs.',
      disagree: 'Strict manufacturing durability mandates raise sticker prices on entry-level consumer goods.',
      agreeEx: 'EU Right-to-Repair and Ecodesign circularity rules.',
      disagreeEx: 'Unrestricted consumer product turnover.',
      note: 'Tests circular-economy limits on throwaway output.'
    }
  },
  {
    id: 'ecologia_10', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'Crescimento econômico contínuo e expansão da produção são os motores essenciais para pagar qualquer transição futura, não restrições de consumo.',
      plain: 'Pergunta se aumentar o bolo produtivo cria riqueza capaz de limpar o ambiente depois, melhor que desacelerar hoje.',
      analogy: 'É como primeiro aumentar a renda da oficina para depois poder investir tranquilamente em filtros e máquinas limpas.',
      agree: 'Países mais ricos e produtivos historicamente têm rios mais limpos e verba para investir em restauração.',
      disagree: 'Estender crescimento extrativo contínuo rompe limites físicos climáticos irreversíveis antes que a limpeza ocorra.',
      agreeEx: 'Curva ambiental de Kuznets e prioridade absoluta ao crescimento do PIB.',
      disagreeEx: 'Ecologia de limites planetários rejeitando crescimento material infinito.',
      note: 'Reflete tese clássica pró-crescimento material.'
    },
    en: {
      q: 'Continuous economic output and industrial growth—not consumption limits—create the wealth needed to afford cleaner environments over time.',
      plain: 'Asks whether expanding GDP creates the resources to clean up pollution better than slowing down extraction now.',
      analogy: 'Like growing a workshop’s revenue first so it can later afford top-tier filtration systems.',
      agree: 'Wealthier, high-output economies consistently achieve cleaner rivers and stronger environmental budgets.',
      disagree: 'Chasing endless physical growth triggers irreversible climate tipping points long before cleanup starts.',
      agreeEx: 'Pro-growth environmental Kuznets strategies.',
      disagreeEx: 'Planetary-boundaries ecology urging immediate extraction curbs.',
      note: 'Captures pro-growth productivism.'
    }
  },
  {
    id: 'ecologia_11', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Cidades deveriam reduzir espaço dedicado a automóveis particulares e priorizar corredores verdes arborizados, transporte coletivo limpo e áreas naturais.',
      plain: 'Pergunta se o desenho urbano deve privilegiar parques, arborização e mobilidade limpa acima da expansão contínua de vias automotivas.',
      analogy: 'É como transformar faixas cinzas de asfalto em alamedas arborizadas, bondes e parques que refrescam o bairro.',
      agree: 'Combate ilhas de calor, limpa o ar urbano, reduz enchentes e devolve qualidade de vida aos moradores.',
      disagree: 'Restringir carros e grandes avenidas atrapalha logística comercial e trabalhadores que dependem de transporte próprio.',
      agreeEx: 'Planejamento urbano verde (superquadras de Barcelona, Paris arborizada, ciclovias e parques).',
      disagreeEx: 'Urbanismo focado em ampliação contínua de rodovias urbanas e estacionamentos.',
      note: 'Traz ecologia aplicada ao cotidiano urbano.'
    },
    en: {
      q: 'Cities should reclaim space from private car lanes to expand tree canopies, clean public transit, and green parks.',
      plain: 'Asks whether urban policy should favor parks, shade trees, and mass transit over building wider highways and parking.',
      analogy: 'Like turning concrete heat-trap lanes into shaded tree corridors, bikeways, and rain-absorbing parks.',
      agree: 'Cools urban heat islands, clears polluted air, absorbs floods, and improves residents’ health.',
      disagree: 'Cutting road lanes bottlenecks deliveries and commuters in spreading suburbs without fast transit.',
      agreeEx: 'Green urban redesigns in Paris, Barcelona, and Copenhagen.',
      disagreeEx: 'Car-oriented highway and parking expansion.',
      note: 'Practical urban ecology item.'
    }
  },
  {
    id: 'ecologia_12', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'A agricultura comercial de larga escala e o uso de insumos eficientes são indispensáveis para manter alimentos abundantes e baratos para populações urbanas crescentes.',
      plain: 'Pergunta se priorizar produtividade agrícola elevada importa mais do que exigir conversão ampla para métodos orgânicos de menor rendimento.',
      analogy: 'É como escolher o método de plantio que alimenta toda a cidade com preço baixo em vez de dobrar o valor da comida.',
      agree: 'Alta produtividade por hectare evita inflação dos alimentos e alimenta bilhões com estabilidade.',
      disagree: 'Monoculturas químicas intensivas degradam o solo, envenenam águas subterrâneas e exterminam polinizadores.',
      agreeEx: 'Agronegócio intensivo de alta escala e baixa restrição.',
      disagreeEx: 'Transição agroecológica e corte rígido de pesticidas sintéticos.',
      note: 'Contraste direto entre produtividade agrícola máxima e limites agroecológicos.'
    },
    en: {
      q: 'Large-scale commercial agriculture and high-yield inputs are vital to keep food abundant and affordable for growing cities.',
      plain: 'Asks whether maximizing agricultural yields beats converting farmland toward lower-yield organic practices.',
      analogy: 'Like backing the farming methods that keep bread and produce affordable for every family rather than doubling grocery bills.',
      agree: 'High output per acre holds down food inflation and reliably feeds large urban populations.',
      disagree: 'Intensive chemical monocultures exhaust topsoil, pollute rivers, and wipe out bees and biodiversity.',
      agreeEx: 'High-throughput commercial agribusiness.',
      disagreeEx: 'Agroecological farming and strict pesticide phaseouts.',
      note: 'Contrasts agricultural output with agroecological limits.'
    }
  },
  {
    id: 'ecologia_13', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'A sociedade precisa aceitar um modelo de suficiência econômica — reduzindo o volume de produção material descartável — porque nenhum planeta finito suporta expansão infinita.',
      plain: 'Pergunta se frear deliberadamente a escala total de extração e consumo é necessário diante dos limites biológicos da Terra.',
      analogy: 'É como perceber que uma nave espacial tem reservas limitadas e não pode aumentar seu consumo toda semana para sempre.',
      agree: 'Reconhece leis físicas reais da biosfera e evita colapso climático e exaustão de recursos.',
      disagree: 'Políticas de decrescimento estagnam salários, destroem empregos e deixam milhões sem bens modernos básicos.',
      agreeEx: 'Economia ecológica estacionária e propostas estruturais de decrescimento material.',
      disagreeEx: 'Consenso produtivo pró-crescimento contínuo do PIB.',
      note: 'Item de alta intensidade preservacionista (nível 5 — decrescimento).'
    },
    en: {
      q: 'Society must embrace economic sufficiency—deliberately scaling down aggregate material throughput—because a finite biosphere cannot sustain endless expansion.',
      plain: 'Asks whether humanity must intentionally curb overall material production rather than relying on endless economic growth.',
      analogy: 'Like recognizing that a vessel with finite water and air reserves cannot double its resource burn every decade forever.',
      agree: 'Aligns human economies with hard physical limits of soil, water, and climate.',
      disagree: 'Degrowth freezes living standards, slashes jobs, and traps billions without modern comforts.',
      agreeEx: 'Steady-state ecological economics and post-growth limits.',
      disagreeEx: 'Endless GDP expansion priorities.',
      note: 'High-intensity Conservation/Degrowth item (Level 5).'
    }
  },
  {
    id: 'ecologia_14', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Metas ambientais não deveriam proibir nem restringir indústrias vitais; empresas privadas devem responder apenas a danos diretos comprovados a propriedades vizinhas.',
      plain: 'Pergunta se o Estado deve evitar regulações ambientais amplas e restrições climáticas sobre a produção industrial.',
      analogy: 'É como só cobrar indenização se um vizinho sujar diretamente o seu quintal, sem impor regras gerais para toda a fábrica.',
      agree: 'Evita burocracia paralisante e deixa empreendedores livres para produzir bens, energia e empregos.',
      disagree: 'Poluição atmosférica e aquecimento global afetam todo o planeta difusamente e exigem regras preventivas coletivas.',
      agreeEx: 'Desregulamentação ambiental máxima pró-produção.',
      disagreeEx: 'Regulação climática e ambiental estatal abrangente.',
      note: 'Item de alta intensidade produtivista (nível 5).'
    },
    en: {
      q: 'Environmental policies should never restrict vital industries; firms should be liable only for proven direct property harm rather than sweeping climate rules.',
      plain: 'Asks whether broad environmental and climate regulations should be removed in favor of full industrial freedom.',
      analogy: 'Like requiring compensation only if soot directly soils a neighbor’s fence rather than enforcing wide pollution caps.',
      agree: 'Frees businesses from costly red tape so they produce cheaper goods, power, and jobs.',
      disagree: 'Air pollution and greenhouse gases spread globally; waiting for private lawsuits lets ecosystems collapse.',
      agreeEx: 'Maximal environmental deregulation.',
      disagreeEx: 'Comprehensive public environmental and climate regulation.',
      note: 'High-intensity Productivist item (Level 5).'
    }
  },
  {
    id: 'ecologia_15', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Rios, florestas e ecossistemas essenciais deveriam ter proteção jurídica própria, impedindo projetos que ameacem sua regeneração natural.',
      plain: 'Pergunta se ecossistemas críticos devem ser protegidos juridicamente como patrimônio vivo, não apenas como propriedade explorável.',
      analogy: 'É como reconhecer que um rio que abastece dez cidades tem direito à própria saúde antes de qualquer uso industrial.',
      agree: 'Protege mananciais e equilíbrios biológicos de longo prazo contra pressões econômicas imediatistas.',
      disagree: 'Dar estatuto jurídico próprio à natureza gera insegurança jurídica extrema e bloqueia até obras públicas essenciais.',
      agreeEx: 'Reconhecimento constitucional e jurídico de direitos da natureza (Equador, rios na Nova Zelândia).',
      disagreeEx: 'Tratamento estrito da natureza como recurso administrável sob direito de propriedade humano.',
      note: 'Item nível 4 de ética ecocêntrica.'
    },
    en: {
      q: 'Major rivers, forests, and ecosystems should hold legal protections of their own, barring projects that break their natural regeneration.',
      plain: 'Asks whether vital ecosystems deserve formal legal standing rather than being treated solely as exploitable assets.',
      analogy: 'Like granting a river that feeds ten towns legal protection to stay healthy before any factory can tap or dump into it.',
      agree: 'Guards critical watersheds and ecological resilience against short-term commercial pressure.',
      disagree: 'Granting legal personhood to rivers and forests invites endless lawsuits blocking schools, grids, and dams.',
      agreeEx: 'Legal rights of nature recognized in Ecuador and New Zealand rivers.',
      disagreeEx: 'Conventional human property-rights resource governance.',
      note: 'Level 4 Ecocentric item.'
    }
  },
  {
    id: 'ecologia_16', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'A extração de minerais estratégicos — como lítio, cobre, ferro e terras raras — deve ser fortemente incentivada mesmo exigindo impacto localizado na paisagem.',
      plain: 'Pergunta se liberar mineração estratégica pesa mais do que manter intactas todas as regiões minerais.',
      analogy: 'É como abrir uma pedreira necessária para construir as pontes e baterias da região, recuperando o solo depois.',
      agree: 'Sem mineração intensa de cobre, lítio e aço não existem nem baterias elétricas, nem turbinas eólicas, nem hospitais.',
      disagree: 'Megamineração frequentemente contamina bacias hídricas, desloca populações locais e gera barragens de rejeitos perigosas.',
      agreeEx: 'Aceleração da mineração estratégica para infraestrutura industrial e eletrificação.',
      disagreeEx: 'Moratórias rigorosas contra mineração em regiões ambientalmente sensíveis.',
      note: 'Separa claramente ecologia de tecnologia: até a transição limpa usa mineração intensa.'
    },
    en: {
      q: 'Extracting strategic minerals—such as copper, lithium, iron, and rare earths—should be strongly encouraged despite localized environmental disruption.',
      plain: 'Asks whether expanding mineral extraction outweighs preserving every scenic or fragile site from mining.',
      analogy: 'Like opening a managed quarry required to supply stone and copper for the region’s power lines and homes.',
      agree: 'Without copper, lithium, and steel mining, neither hospitals nor wind turbines and electric grids can exist.',
      disagree: 'Large-scale mines contaminate rivers, scar landscapes, and risk catastrophic tailings failures.',
      agreeEx: 'Strategic critical-minerals acceleration.',
      disagreeEx: 'Strict mining bans across ecologically sensitive watersheds.',
      note: 'Highlights genuine tension between conservation and mineral extraction.'
    }
  },
  {
    id: 'ecologia_17', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Subsídios públicos dados a combustíveis fósseis e atividades de alto desmatamento deveriam ser eliminados e transferidos para restauração ambiental.',
      plain: 'Pergunta se o dinheiro público hoje usado para baratear petróleo ou atividades poluentes deve financiar conservação.',
      analogy: 'É como parar de dar desconto em cigarro e usar a verba para cuidar do parque e da saúde do bairro.',
      agree: 'Corrige distorções fiscais que financiam a destruição ambiental com dinheiro do contribuinte.',
      disagree: 'Cortar incentivos ao diesel e insumos rurais eleva imediatamente o frete e os preços de alimentos básicos.',
      agreeEx: 'Eliminação gradual de subsídios fósseis proposta pelo G20 e OCDE.',
      disagreeEx: 'Subsídios energéticos para conter custo de transporte e produção rural.',
      note: 'Mede compromisso fiscal prático com preservação ecológica.'
    },
    en: {
      q: 'Public subsidies for fossil fuels and high-deforestation activities should be ended and redirected toward ecological restoration.',
      plain: 'Asks whether taxpayer subsidies supporting oil, coal, and heavy clearing should shift into forest and habitat recovery.',
      analogy: 'Like ending discounts on polluting fuels and spending that money on restoring local streams and parks.',
      agree: 'Stops taxpayers from directly subsidizing climate harm and habitat loss.',
      disagree: 'Ending diesel and fuel support quickly hikes freight and grocery prices for ordinary households.',
      agreeEx: 'G20 and OECD pledges to phase out inefficient fossil-fuel subsidies.',
      disagreeEx: 'Maintaining fuel and farm-input support to curb living costs.',
      note: 'Practical fiscal conservation test.'
    }
  },
  {
    id: 'ecologia_18', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'O uso de hidrelétricas de grande porte, gás natural ou termelétricas eficientes justifica-se sempre que garantir fornecimento contínuo e barato à economia.',
      plain: 'Pergunta se estabilidade e preço baixo da rede elétrica devem prevalecer mesmo com impacto ambiental localizado.',
      analogy: 'É como construir uma grande barragem para evitar apagões nas fábricas e hospitais mesmo alagando parte do vale.',
      agree: 'Evita crises energéticas que paralisam empregos, hospitais e cadeias industriais inteiras.',
      disagree: 'Grandes barragens inundam florestas e deslocam populações ribeirinhas enquanto gás mantém dependência fóssil.',
      agreeEx: 'Expansão de usinas hidrelétricas e térmicas a gás como base estável de rede.',
      disagreeEx: 'Bloqueio a grandes barragens e térmicas fósseis em favor de preservação e transição solar/eólica descentralizada.',
      note: 'Tensão clássica energética entre segurança produtiva e conservação fluvial/climática.'
    },
    en: {
      q: 'Large hydropower dams, natural gas, and modern dispatchable thermal plants are justified whenever needed to guarantee affordable, uninterrupted electricity for the economy.',
      plain: 'Asks whether reliable low-cost grid power outweighs local river disruption or thermal emissions.',
      analogy: 'Like building a major reservoir dam or reliable baseload plant to stop factory blackouts even with environmental trade-offs.',
      agree: 'Prevents power shortages that shut down hospitals, factories, and household heating.',
      disagree: 'Mega-dams drown vital ecosystems and displace communities while gas and thermal plants extend fossil dependence.',
      agreeEx: 'Reliable baseload hydro, gas, and dispatchable thermal buildouts.',
      disagreeEx: 'Restricting mega-dams and fossil baseload in favor of river and climate preservation.',
      note: 'Energy-reliability vs. conservation item.'
    }
  },
  {
    id: 'ecologia_19', axisId: 'ecologia', agreePole: 'LEFT', ctxPt: CTX_ECL_PT.clima, ctxEn: CTX_ECL_EN.clima,
    pt: {
      q: 'O desenvolvimento econômico e a proteção ambiental devem caminhar juntos com metas graduais e vinculantes de preservação de biomas e redução de emissões compatíveis com estabilidade produtiva.',
      plain: 'Pergunta se você defende um caminho moderado que prioriza metas claras e graduais de conservação ecológica conciliadas com empregos estáveis.',
      analogy: 'É como modernizar a fábrica em etapas anuais com metas verdes reais, evitando colapso ecológico e paralisações abruptas.',
      agree: 'Permite avançar de forma consistente na proteção de ecossistemas e do clima sem desencadear crises sociais abruptas.',
      disagree: 'Preservacionistas estritos veem prazos graduais como insuficientes; produtivistas rejeitam metas vinculantes de redução.',
      agreeEx: 'Desenvolvimento sustentável equilibrado com metas climáticas graduais vinculantes.',
      disagreeEx: 'Contrações abruptas imediatas ou rejeição total de metas ambientais.',
      note: 'Item de ponto ideal (unfolding GGUM) levemente inclinado à conservação sustentável.'
    },
    en: {
      q: 'Economic development and environmental protection should advance together through predictable, binding phased targets that safeguard ecosystems alongside stable livelihoods.',
      plain: 'Asks whether you favor balanced sustainability that sets clear, phased conservation and climate goals while keeping jobs stable.',
      analogy: 'Like upgrading delivery fleets on an achievable multi-year green schedule instead of banning trucks overnight.',
      agree: 'Delivers lasting environmental gains while keeping household energy predictable and public support intact.',
      disagree: 'Hardline conservationists call gradual targets too slow, whereas strict deregulators oppose binding caps altogether.',
      agreeEx: 'Predictable phased sustainable-development and conservation benchmarks.',
      disagreeEx: 'Abrupt contraction mandates or full environmental deregulation.',
      note: 'GGUM unfolding item tilted mildly toward sustainable preservation.'
    }
  },
  {
    id: 'ecologia_20', axisId: 'ecologia', agreePole: 'RIGHT', ctxPt: CTX_ECL_PT.recursos, ctxEn: CTX_ECL_EN.recursos,
    pt: {
      q: 'Devemos incentivar o crescimento produtivo com eficiência limpa e salvaguardas ambientais proporcionais, evitando restrições abruptas que elevem fortemente o custo de vida.',
      plain: 'Pergunta se você prefere modernização produtiva com regras ambientais moderadas e proporcionais em vez de proibições rígidas.',
      analogy: 'É como exigir filtros modernos na fábrica enquanto ela amplia a produção, preservando renda e empregos locais.',
      agree: 'Combina prosperidade material acessível e energia confiável com controle razoável de danos ecológicos reais.',
      disagree: 'Preservacionistas estritos exigem limites severos à escala produtiva; desregulacionistas rejeitam mesmo salvaguardas básicas.',
      agreeEx: 'Crescimento econômico eficiente com padrões ambientais proporcionais.',
      disagreeEx: 'Restrições rigorosas de decrescimento ou ausência total de regras ambientais.',
      note: 'Segundo item de ponto ideal (unfolding GGUM) levemente inclinado ao crescimento responsável.'
    },
    en: {
      q: 'We should pair productive growth with cleaner efficiency and proportional environmental safeguards, avoiding abrupt restrictions that sharply raise everyday living costs.',
      plain: 'Asks whether clean productivity with reasonable guardrails beats both steep output limits and zero environmental rules.',
      analogy: 'Like requiring modern exhaust scrubbers as workshops grow while keeping prices affordable for families.',
      agree: 'Balances rising household prosperity and reliable energy with practical pollution control.',
      disagree: 'Strict conservationists push for harder output caps, while pure deregulators oppose even basic pollution rules.',
      agreeEx: 'Pragmatic industrial efficiency paired with proportional safeguards.',
      disagreeEx: 'Strict degrowth caps or complete environmental deregulation.',
      note: 'Second GGUM unfolding item tilted mildly toward responsible productivity.'
    }
  },

  // ── TECNOCIÊNCIA (20: 10 LEFT=Aceleração, 10 RIGHT=Precaução) ──
  {
    id: 'tecnociencia_01', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Os governos devem acelerar fortemente investimentos e aprovações ágeis em inteligência artificial e robótica para multiplicar a produtividade humana.',
      plain: 'Pergunta se avançar depressa em IA e automação traz ganhos que superam receios de disrupção.',
      analogy: 'É como adotar máquinas modernas de diagnóstico e produção em vez de manter processos manuais lentos.',
      agree: 'IA acelera descobertas médicas, elimina tarefas insalubres e cria riqueza para financiar serviços melhores.',
      disagree: 'Aceleração irrestrita desloca milhões de empregos rápido demais e concentra poder em poucas gigantes digitais.',
      agreeEx: 'Estratégias ágeis pró-inovação em IA nos EUA, Reino Unido e Singapura.',
      disagreeEx: 'Pausas regulatórias e regras rígidas preventivas de risco.',
      note: 'Separa aceleração digital de questões ecológicas.'
    },
    en: {
      q: 'Governments should speed up investment and agile approvals for artificial intelligence and robotics to multiply human productivity.',
      plain: 'Asks whether accelerating AI and automation brings major benefits outweighing calls to slow them down.',
      analogy: 'Like upgrading clinics and factories with high-precision automated tools instead of clinging to slow manual work.',
      agree: 'AI powers faster medical breakthroughs, handles hazardous tasks, and boosts abundance.',
      disagree: 'Unchecked acceleration destroys jobs faster than workers adapt and concentrates power in tech giants.',
      agreeEx: 'Agile pro-innovation AI policies in the US, UK, and Singapore.',
      disagreeEx: 'Strict precautionary pauses and pre-release licensing.',
      note: 'Isolates AI/automation acceleration from environmental issues.'
    }
  },
  {
    id: 'tecnociencia_02', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Sistemas avançados de inteligência artificial devem passar por auditorias de segurança públicas obrigatórias e travas regulatórias antes de serem liberados ao mercado.',
      plain: 'Pergunta se novas tecnologias poderosas exigem testes preventivos rígidos antes do lançamento público.',
      analogy: 'É como testar novos aviões comerciais por anos em laboratório fechado antes de embarcá-los com passageiros.',
      agree: 'Previne fraudes massivas, manipulação social, falhas críticas e impactos trabalhistas abruptos difíceis de reverter.',
      disagree: 'Aprovações lentas entregam a dianteira tecnológica a rivais autoritários e sufocam pesquisadores independentes.',
      agreeEx: 'Regulação preventiva em camadas de risco inspirada no EU AI Act.',
      disagreeEx: 'Desenvolvimento rápido sem licenças prévias governamentais.',
      note: 'Aplica o princípio da precaução à governança de IA.'
    },
    en: {
      q: 'Powerful AI models should pass mandatory public safety audits and precautionary guardrails before being released to the market.',
      plain: 'Asks whether frontier AI requires strict pre-release government safety clearance before public deployment.',
      analogy: 'Like certifying new passenger aircraft rigorously before commercial flights rather than patching errors mid-air.',
      agree: 'Prevents mass automated scams, systemic outages, and irreversible social harms.',
      disagree: 'Slow licensing bottlenecks surrender scientific leadership to authoritarian rivals and crush startups.',
      agreeEx: 'Risk-tiered pre-market rules under the EU AI Act.',
      disagreeEx: 'Permissionless rapid AI deployment.',
      note: 'Applies precautionary principle to frontier AI.'
    }
  },
  {
    id: 'tecnociencia_03', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Ampliar reatores nucleares modernos de alta densidade energética é indispensável para sustentar eletricidade limpa abundante em larga escala.',
      plain: 'Pergunta se a engenharia nuclear avançada merece expansão decidida em vez de ser evitada por receio tecnológico.',
      analogy: 'É como construir uma usina compacta de precisão capaz de gerar energia dia e noite sem depender de clima nem ocupar vales imensos.',
      agree: 'Reatores modernos geram energia firme sem carbono em área mínima e viabilizam dessalinização, indústria e IA limpa.',
      disagree: 'Lixo nuclear dura milênios, obras sofrem atrasos caros e acidentes graves deixam regiões contaminadas por décadas.',
      agreeEx: 'Parque nuclear francês e investimento em pequenos reatores modulares (SMRs).',
      disagreeEx: 'Desativação nuclear alemã (Atomausstieg) por princípio da precaução.',
      note: 'Permite identificar ecomodernistas (pró-ecologia E pró-nuclear).'
    },
    en: {
      q: 'Expanding modern high-density nuclear reactors is indispensable to supply abundant, steady clean electricity at scale.',
      plain: 'Asks whether advanced nuclear power should expand boldly rather than remaining stalled by safety caution.',
      analogy: 'Like running a compact precision generator giving steady clean power rain or shine on a tiny plot of land.',
      agree: 'Modern reactors deliver zero-carbon baseload power on tiny footprints, powering clean industry and desalination.',
      disagree: 'Radioactive waste lasts millennia, plants run over budget, and rare meltdowns scar whole regions.',
      agreeEx: 'France’s nuclear fleet and Small Modular Reactor (SMR) programs.',
      disagreeEx: 'Germany’s precautionary nuclear phase-out.',
      note: 'Separates pro-tech eco-modernism cleanly from ecological conservation.'
    }
  },
  {
    id: 'tecnociencia_04', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'Limites éticos humanos e o princípio da precaução devem impedir intervenções tecnológicas que alterem o código genético hereditário humano.',
      plain: 'Pergunta se devemos proibir modificações permanentes no DNA humano transmissíveis a filhos para proteger a integridade humana.',
      analogy: 'É como colocar um limite ético claro impedindo que a medicina comercial passe a "projetar" características de bebês.',
      agree: 'Evita eugenia comercial, desigualdade biológica entre ricos e pobres e mutações hereditárias imprevisíveis.',
      disagree: 'Proibições amplas impedem curas definitivas contra doenças genéticas devastadoras antes mesmo do nascimento.',
      agreeEx: 'Convenções europeias de bioética proibindo edição germinativa humana (Convenção de Oviedo).',
      disagreeEx: 'Abertura controlada à edição genética contra doenças hereditárias graves.',
      note: 'Capta bioconservadorismo ético e precaução biomédica.'
    },
    en: {
      q: 'Human bioethics and the precautionary principle should forbid technological interventions that alter heritable human DNA.',
      plain: 'Asks whether society should ban permanent genetic changes passed down to future generations.',
      analogy: 'Like drawing a bright ethical line so commercial biotech can never turn human traits into designer upgrades.',
      agree: 'Prevents commercial eugenics, genetic caste divides, and unpredictable multi-generation harms.',
      disagree: 'Sweeping bans block cures capable of erasing devastating inherited diseases permanently.',
      agreeEx: 'Council of Europe Oviedo Convention restrictions on germline editing.',
      disagreeEx: 'Controlled therapeutic human gene-editing trials.',
      note: 'Measures bioconservative ethical caution.'
    }
  },
  {
    id: 'tecnociencia_05', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Cultivos geneticamente modificados e edição genética CRISPR agrícola são avanços seguros e necessários para produzir mais alimentos usando menos terra.',
      plain: 'Pergunta se você apoia biotecnologia agrícola moderna ou prefere restringi-la por precaução.',
      analogy: 'É como melhorar sementes em laboratório para resistirem à seca sem precisar derrubar mais floresta para plantar.',
      agree: 'Eleva produtividade por hectare, reduz perdas por pragas e ajuda a poupar biomas naturais.',
      disagree: 'Concentra patentes de sementes em poucas multinacionais e introduz alterações genéticas artificiais em cadeias alimentares.',
      agreeEx: 'Uso consolidado de biotecnologia e CRISPR agrícola nas Américas.',
      disagreeEx: 'Restrições rigorosas europeias a OGMs em nome da precaução biológica.',
      note: 'Mostra apoio à biotecnologia agronômica.'
    },
    en: {
      q: 'Genetically modified and CRISPR gene-edited crops are safe, essential tools to grow more food on less farmland.',
      plain: 'Asks whether modern lab-bred seeds deserve support rather than precautionary bans.',
      analogy: 'Like breeding drought-resilient wheat cleanly in the lab so fewer wild acres get plowed.',
      agree: 'Raises yields per acre, cuts crop losses, and spares forests from agricultural expansion.',
      disagree: 'Consolidates seed patents in giant corporations and alters ecosystems unpredictably.',
      agreeEx: 'Broad agricultural biotech adoption across the Americas.',
      disagreeEx: 'Strict EU precautionary barriers on GMO cultivation.',
      note: 'Tests agricultural biotechnology acceptance.'
    }
  },
  {
    id: 'tecnociencia_06', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'A substituição rápida de trabalhadores humanos por automação e algoritmos deveria ser desacelerada ou taxada para proteger empregos e vínculos sociais.',
      plain: 'Pergunta se devemos frear o ritmo de automação quando ela ameaça funções humanas e renda do trabalho.',
      analogy: 'É como cobrar taxa pela máquina que substitui dez caixas para financiar requalificação e evitar choque social abrupto.',
      agree: 'Dá tempo para trabalhadores se requalificarem, preserva dignidade do trabalho e evita choque social massivo.',
      disagree: 'Frear automação reduz ganhos salariais de produtividade no médio prazo e atrasa o país frente a concorrentes globais.',
      agreeEx: 'Propostas de imposto sobre automação ou regras sindicais de proteção humana contra substituição por IA.',
      disagreeEx: 'Adoção livre rápida de robótica industrial e automação de serviços.',
      note: 'Precaução social e trabalhista diante da automação rápida.'
    },
    en: {
      q: 'Rapid replacement of human workers by automation and algorithms should be slowed or taxed to protect jobs and social cohesion.',
      plain: 'Asks whether policy should buffer or brake fast automation when it displaces workers suddenly.',
      analogy: 'Like putting a pacing tax on automated kiosks that displace staff so workers have time and support to retrain.',
      agree: 'Gives communities time to retrain, preserves human dignity in work, and curbs sudden inequality.',
      disagree: 'Penalizing automation slows productivity growth and leaves domestic industries uncompetitive globally.',
      agreeEx: 'Automation-tax debates and collective-bargaining guardrails on AI.',
      disagreeEx: 'Rapid unrestricted industrial robotics and automation rollout.',
      note: 'Social/labor precaution against rapid automation.'
    }
  },
  {
    id: 'tecnociencia_07', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'Terapias genéticas, órgãos bioimpressos e pesquisas médicas de ponta contra o envelhecimento e doenças hereditárias devem ser incentivados vigorosamente.',
      plain: 'Pergunta se superar doenças e limites biológicos humanos pela engenharia biomédica avançada é um avanço desejável.',
      analogy: 'É como passar de óculos e marca-passos simples para terapias celulares capazes de regenerar tecidos perdidos.',
      agree: 'Elimina sofrimento evitável, restaura mobilidade em pacientes e amplia décadas de vida saudável.',
      disagree: 'Tecnologias caras de longevidade e aprimoramento correm risco de criar castas biológicas entre muito ricos e comuns.',
      agreeEx: 'Investimentos biomédicos acelerados em CRISPR terapêutico e medicina regenerativa.',
      disagreeEx: 'Moratórias rígidas limitando intervenções médicas além da manutenção natural básica.',
      note: 'Mede otimismo biomédico pró-ciência.'
    },
    en: {
      q: 'Gene therapies, bio-printed organs, and frontier medical research targeting aging and inherited illnesses should be boldly encouraged.',
      plain: 'Asks whether engineering breakthroughs should actively overcome biological disease and aging limits.',
      analogy: 'Like advancing from eyeglasses and pacemakers to regenerative therapies rebuilding damaged human organs.',
      agree: 'Eliminates vast avoidable suffering, restores lost function, and extends healthy life spans.',
      disagree: 'Costly biological upgrades risk splitting society into biologically privileged elites and ordinary citizens.',
      agreeEx: 'Fast-track clinical approval for regenerative medicine and therapeutic CRISPR.',
      disagreeEx: 'Precautionary ethical limits confining medicine to natural restoration.',
      note: 'Measures biomedical optimism and scientific acceleration.'
    }
  },
  {
    id: 'tecnociencia_08', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'Grandes plataformas digitais, algoritmos de recomendação e IA generativa exigem regulação pública rigorosa para proteger crianças, privacidade e saúde mental.',
      plain: 'Pergunta se tecnologias digitais altamente persuasivas devem sofrer limites fortes para proteger usuários e menores.',
      analogy: 'É como exigir faixas de segurança, limites etários e rotulagem clara antes de liberar produtos que alteram hábitos de atenção.',
      agree: 'Combate dependência digital infantil, desinformação sintética em massa e coleta abusiva de dados pessoais.',
      disagree: 'Regras estatais rígidas sobre algoritmos facilmente viram censura burocrática e entravam novos serviços inovadores.',
      agreeEx: 'Leis de segurança digital infantil e obrigações algorítmicas (DSA/UK Online Safety).',
      disagreeEx: 'Liberdade ampla de design algorítmico guiado por concorrência e pais.',
      note: 'Precaução regulatória digital e psicológica.'
    },
    en: {
      q: 'Major digital platforms, recommendation algorithms, and generative AI require strict public guardrails to protect youth, privacy, and mental health.',
      plain: 'Asks whether persuasive digital tech should face tight legal limits to shield users and children.',
      analogy: 'Like enforcing seatbelts, age rules, and clear safety testing on addictive consumer products.',
      agree: 'Curbs youth screen addiction, mass synthetic scams, and invasive personal-data harvesting.',
      disagree: 'Heavy algorithmic rules invite government censorship and bury smaller innovators in compliance.',
      agreeEx: 'Digital Services Act algorithmic accountability and youth safety mandates.',
      disagreeEx: 'Light-touch platform innovation guided by market competition and parental tools.',
      note: 'Measures digital and psychological precautionary governance.'
    }
  },
  {
    id: 'tecnociencia_09', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Os grandes desafios materiais e energéticos serão superados principalmente por avanços de engenharia — como fusão nuclear, captura de carbono e novos materiais — com impacto maior do que restrições regulatórias à escala produtiva.',
      plain: 'Pergunta se você confia mais na ciência e na engenharia avançada para superar limites físicos do que em tetos regulatórios sobre a produção.',
      analogy: 'É como desenvolver aparelhos muito mais eficientes e energia limpa abundante em vez de impor racionamento permanente.',
      agree: 'Permite ampliar bem-estar material e acesso energético global sem estagnação produtiva.',
      disagree: 'Apostar demais em tecnologias ainda experimentais pode adiar medidas imediatas de prudência e moderação física.',
      agreeEx: 'Investimento intensivo em P&D de fusão nuclear, baterias avançadas e captura direta de carbono.',
      disagreeEx: 'Ceticismo regulatório frente a apostas tecnológicas futuras ainda não comprovadas em escala.',
      note: 'Item estratégico: mede confiança em engenharia de fronteira frente a contenção regulatória.'
    },
    en: {
      q: 'Major energy and material bottlenecks will be overcome primarily through engineering breakthroughs—like nuclear fusion, carbon capture, and novel materials—more effectively than by regulatory caps on industrial output.',
      plain: 'Asks whether frontier science and engineering can out-innovate physical limits better than imposing output ceilings.',
      analogy: 'Like inventing cleaner, abundant energy systems instead of capping factory production.',
      agree: 'Expands clean abundance and human prosperity without halting material progress in developing economies.',
      disagree: 'Over-relying on unproven future breakthroughs risks delaying practical precautions needed today.',
      agreeEx: 'Accelerated R&D investments in fusion power, next-gen batteries, and carbon capture.',
      disagreeEx: 'Precautionary skepticism toward unproven engineering fixes.',
      note: 'Measures engineering acceleration confidence cleanly vs. output restraint.'
    }
  },
  {
    id: 'tecnociencia_10', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Experimentos arriscados com inteligência artificial geral ou manipulação de vírus em laboratório deveriam enfrentar moratórias rígidas até consenso científico seguro.',
      plain: 'Pergunta se pesquisas de fronteira de risco extremo devem parar por precaução enquanto não houver garantias completas.',
      analogy: 'É como suspender experimentos com agentes perigosos no centro urbano até construir contenção absolutamente segura.',
      agree: 'Riscos raros mas catastróficos — como patógenos modificados ou sistemas fora de controle — justificam freios máximos.',
      disagree: 'Moratórias em países abertos simplesmente deslocam essas pesquisas para laboratórios opacos sem transparência alguma.',
      agreeEx: 'Moratórias de biossegurança e pausas voluntárias ou legais em IA de risco catastrófico.',
      disagreeEx: 'Pesquisa aberta contínua com mitigação iterativa paralela.',
      note: 'Item nível 4 do polo Precaução.'
    },
    en: {
      q: 'High-stakes frontier experiments—such as artificial general intelligence or high-consequence pathogen enhancement—should face strict moratoria until proven safe.',
      plain: 'Asks whether existential or extreme-risk research deserves hard legal pauses until full safety is proved.',
      analogy: 'Like halting risky experiments with volatile agents in town until airtight containment is thoroughly verified.',
      agree: 'Rare catastrophic failures—from engineered pandemics to uncontrolled AI—cannot be corrected after the fact.',
      disagree: 'Bans in transparent democratic labs merely drive critical work into secretive foreign facilities.',
      agreeEx: 'Strict gain-of-function biosafety moratoria and frontier AI pause proposals.',
      disagreeEx: 'Continuous open research paired with rapid iterative defensive tools.',
      note: 'Level 4 Precautionary item.'
    }
  },
  {
    id: 'tecnociencia_11', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Exploração espacial e pesquisas científicas fundamentais merecem financiamento robusto contínuo mesmo com demandas sociais ainda abertas na Terra.',
      plain: 'Pergunta se ciência básica e tecnologia aeroespacial valem investimento público constante.',
      analogy: 'É como investir em astronomia e navegação mesmo enquanto a cidade ainda asfalta suas ruas.',
      agree: 'Ciência espacial trouxe GPS, meteorologia precisa, telecomunicações e materiais médicos revolucionários.',
      disagree: 'Gastar bilhões com foguetes enquanto falta saneamento e atenção primária desvia prioridades urgentes.',
      agreeEx: 'Agências espaciais (NASA, ESA, JAXA) e grandes aceleradores de partículas.',
      disagreeEx: 'Prioridade estrita de verbas públicas para necessidades humanas imediatas.',
      note: 'Mede apoio à ciência básica de fronteira.'
    },
    en: {
      q: 'Space exploration and frontier basic science deserve steady, substantial public funding even while everyday terrestrial needs remain urgent.',
      plain: 'Asks whether funding big-science horizons like space exploration pays off over time despite domestic needs.',
      analogy: 'Like funding navigation science and weather satellites even while town streets keep needing repairs.',
      agree: 'Space engineering yielded GPS, climate monitoring, medical imaging, and telecommunications.',
      disagree: 'Launching rockets while clinics and water systems lack funding misorders priorities.',
      agreeEx: 'Sustained space programs (NASA, ESA, JAXA) and fundamental research labs.',
      disagreeEx: 'Shifting frontier space budgets to direct domestic services.',
      note: 'Measures frontier-science funding priority.'
    }
  },
  {
    id: 'tecnociencia_12', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Infraestrutura essencial — como hospitais, transporte, energia e redes financeiras — não deve depender de sistemas totalmente automatizados sem operação manual alternativa.',
      plain: 'Pergunta se manter controle humano simples e redundância analógica em serviços vitais é mais seguro que automação total.',
      analogy: 'É como manter escadas físicas e abertura manual de emergência mesmo no prédio com os melhores elevadores inteligentes.',
      agree: 'Garante resiliência real contra apagões digitais, ataques cibernéticos e falhas sistêmicas de software.',
      disagree: 'Manter sistemas duplicados manuais trava ganhos massivos de precisão, velocidade e economia da digitalização plena.',
      agreeEx: 'Normas de resiliência analógica e operação humana obrigatória em infraestrutura crítica.',
      disagreeEx: 'Automatização integral e governo digital nativo (modelo Estônia/Singapura).',
      note: 'Explora precaução infraestrutural humana vs. hiper-digitalização.'
    },
    en: {
      q: 'Critical services—such as hospitals, power grids, transit, and banking—should never rely entirely on automated software without robust manual human backups.',
      plain: 'Asks whether preserving simple human-operated backups beats full end-to-end digital automation.',
      analogy: 'Like keeping solid stairwells and mechanical door latches in every smart high-rise in case software freezes.',
      agree: 'Protects essential services from cyberattacks, mass software bugs, and grid outages.',
      disagree: 'Maintaining duplicate manual systems adds steep costs and forfeits the speed of full digitalization.',
      agreeEx: 'Human-in-the-loop and analog fallback standards for critical utilities.',
      disagreeEx: 'Full digital-native government and automated grids (e.g., Estonia, Singapore).',
      note: 'Contrasts human-resilience precaution with full automation.'
    }
  },
  {
    id: 'tecnociencia_13', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'Prontuários médicos digitais unificados e o uso amplo de inteligência artificial diagnóstica devem avançar rápido para descobrir doenças mais cedo.',
      plain: 'Pergunta se integrar bases médicas e algoritmos clínicos vale acelerar mesmo diante de temores com dados digitais.',
      analogy: 'É como deixar sistemas médicos analisarem milhões de exames anônimos para detectar cânceres anos antes do olho humano.',
      agree: 'Salva milhares de vidas identificando interações letais e sinais precoces impossíveis de enxergar manualmente.',
      disagree: 'Bancos clínicos integrados criam alvos valiosos para vazamentos de dados sensíveis e exclusão por planos de saúde.',
      agreeEx: 'Uso acelerado de IA diagnóstica e grandes bases clínicas anônimas.',
      disagreeEx: 'Travamentos estritos de privacidade bloqueando compartilhamento médico automatizado.',
      note: 'Mede apoio à aceleração médico-digital.'
    },
    en: {
      q: 'Unified digital health records and clinical AI diagnostics should expand rapidly to catch illnesses earlier and discover new cures.',
      plain: 'Asks whether fast biomedical data sharing and AI diagnosis should accelerate ahead of data-precaution hurdles.',
      analogy: 'Like letting medical software scan millions of anonymized X-rays to flag hidden tumors years earlier.',
      agree: 'Saves lives by spotting drug interactions and subtle early symptoms far faster than manual review.',
      disagree: 'Centralized clinical and DNA databases invite catastrophic leaks and insurer discrimination.',
      agreeEx: 'Rapid diagnostic AI and unified clinical research networks.',
      disagreeEx: 'Strict precautionary blocks limiting medical data aggregation.',
      note: 'Measures support for medical-data acceleration.'
    }
  },
  {
    id: 'tecnociencia_14', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'A tecnologia deve permanecer um instrumento externo sob medida humana; implantes neurais de aprimoramento não terapêuticos e substitutos artificiais para vínculos humanos ultrapassam limites éticos fundamentais.',
      plain: 'Pergunta se limites éticos profundos da condição biológica e relacional humana devem ser preservados frente a tecnologias invasivas.',
      analogy: 'É como usar ferramentas para ajudar o artesão a trabalhar melhor, recusando fundir o próprio corpo e mente em máquinas.',
      agree: 'Protege autonomia psicológica, integridade humana e vínculos interpessoais genuínos contra dependência técnica excessiva.',
      disagree: 'Restrições bioéticas rígidas podem frear pesquisas que, mesmo nascidas fora do uso clínico estrito, trazem avanços de reabilitação.',
      agreeEx: 'Princípios bioéticos humanistas impondo limite ao aprimoramento não terapêutico e IA relacional substitutiva.',
      disagreeEx: 'Pesquisa aberta de interfaces cérebro-máquina e tecnologias de aprimoramento.',
      note: 'Item nível 5 do polo Precaução / Humanismo Bioético.'
    },
    en: {
      q: 'Technology should remain an external tool at human scale; non-therapeutic neural enhancement implants and artificial substitutes for human relationships cross essential ethical boundaries.',
      plain: 'Asks whether core biological and interpersonal boundaries merit strict ethical protection against invasive tech.',
      analogy: 'Like using good tools to aid the craftsperson while keeping clear ethical boundaries around altering the human mind itself.',
      agree: 'Safeguards mental autonomy, human dignity, and authentic social relationships.',
      disagree: 'Strict categorical boundaries can choke dual-use interface research with major rehabilitative spinoffs.',
      agreeEx: 'Humanist bioethical limits on non-medical neural enhancement and relational AI substitutes.',
      disagreeEx: 'Open brain-computer interface and human-enhancement innovation.',
      note: 'Level 5 Precautionary / Bioethical Humanism item.'
    }
  },
  {
    id: 'tecnociencia_15', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'A superação gradual das limitações biológicas naturais por meio da engenharia — de próteses neurais a aprimoramento cognitivo seguro — é uma meta legítima da humanidade.',
      plain: 'Pergunta se usar engenharia avançada para ampliar capacidades físicas e cognitivas humanas além do limite biológico natural é positivo.',
      analogy: 'É como enxergar a vacina, os óculos e o implante neural futuro como passos contínuos da mesma luta humana contra a fragilidade.',
      agree: 'Amplia liberdade pessoal contra doenças degenerativas, dor crônica e envelhecimento incapacitante.',
      disagree: 'Altera radicalmente a natureza humana compartilhada com riscos éticos e sociais profundos.',
      agreeEx: 'Horizonte tecnoprogressista / transumanista moderado sob segurança clínica.',
      disagreeEx: 'Preservação estrita da fronteira natural humana.',
      note: 'Item nível 5 do polo Aceleração.'
    },
    en: {
      q: 'Gradually transcending natural biological limits through safe engineering—from neural prosthetics to cognitive restoration—is a legitimate human goal.',
      plain: 'Asks whether advancing engineering beyond inherited biological boundaries is a positive human horizon.',
      analogy: 'Like viewing vaccines, eyeglasses, and future neural prosthetics as chapters in the same struggle against frailty.',
      agree: 'Expands human freedom against paralysis, cognitive decline, chronic pain, and fragile aging.',
      disagree: 'Remaking core human biology risks profound ethical harms and new inequalities.',
      agreeEx: 'Technoprogressive research into safe human restoration and enhancement.',
      disagreeEx: 'Strict preservation of natural biological boundaries.',
      note: 'Level 5 Acceleration item.'
    }
  },
  {
    id: 'tecnociencia_16', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Novos compostos químicos industriais e nanomateriais só deveriam ser liberados após o fabricante comprovar inocuidade duradoura — nunca esperando aparecerem danos anos depois.',
      plain: 'Pergunta se o ônus rigoroso da prova deve recair antes do lançamento sobre químicos e materiais novos.',
      analogy: 'É como exigir exame de segurança de longo prazo em tintas e embalagens antes de colocá-las na cozinha de milhões de lares.',
      agree: 'Impede décadas de contaminação silenciosa por microplásticos, substâncias eternas e disruptores hormonais.',
      disagree: 'Testes pré-mercado de vários anos encarecem tudo e impedem pequenas empresas de lançar materiais mais leves e úteis.',
      agreeEx: 'Regulamento químico europeu REACH ("sem dados, sem mercado").',
      disagreeEx: 'Aprovação comercial rápida sujeita a fiscalização apenas após queixas comprovadas.',
      note: 'Princípio da precaução aplicado à engenharia química e de materiais.'
    },
    en: {
      q: 'New industrial chemicals and nanomaterials should only reach the market after producers prove long-term safety beforehand—never waiting decades to spot harm.',
      plain: 'Asks whether strict pre-market proof of chemical safety outweighs fast commercial rollout.',
      analogy: 'Like verifying food-wrap coatings thoroughly before selling them nationwide rather than discovering toxins 20 years later.',
      agree: 'Prevents long-term public exposure to forever chemicals and persistent microplastics.',
      disagree: 'Multi-year testing hurdles crush small manufacturers and delay useful safer materials.',
      agreeEx: 'EU REACH chemical precautionary framework ("no data, no market").',
      disagreeEx: 'Fast-track commercial release checked only if harms later emerge.',
      note: 'Applies precautionary standard to materials engineering.'
    }
  },
  {
    id: 'tecnociencia_17', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Sistemas abertos de software e modelos científicos de código aberto deveriam ser fortemente incentivados para democratizar a inovação tecnológica sem monopólios.',
      plain: 'Pergunta se liberar inovação aberta e colaborativa acelera o progresso melhor do que trancar modelos atrás de licenças estatais pesadas.',
      analogy: 'É como compartilhar receitas médicas e projetos públicos de engenharia para qualquer universidade ou oficina melhorar.',
      agree: 'Permite auditoria transparente por milhares de pesquisadores e evita que 3 megacorporações monopolizem o futuro.',
      disagree: 'Liberar modelos avançados abertamente permite que criminosos ou regimes hostis removam travas de segurança com facilidade.',
      agreeEx: 'Políticas pró-open-source científico e acesso aberto a pesquisa.',
      disagreeEx: 'Restrições rigorosas de acesso fechado por segurança para modelos de fronteira.',
      note: 'Avalia preferência por inovação aberta ágil frente ao fechamento preventivo.'
    },
    en: {
      q: 'Open-source scientific software and open frontier models should be strongly supported to spread innovation broadly instead of locking tech behind heavy licensing.',
      plain: 'Asks whether open collaborative tech spreads benefits more fairly than restricting models behind closed corporate or state gates.',
      analogy: 'Like publishing clean architectural plans publicly so every local hospital and workshop can inspect and improve them.',
      agree: 'Enables broad transparent auditing and stops a handful of tech monopolies from controlling critical tools.',
      disagree: 'Publishing powerful open models lets malicious actors strip safety locks immediately.',
      agreeEx: 'Open-science and open-source AI ecosystems.',
      disagreeEx: 'Strict closed-weights licensing for safety containment.',
      note: 'Contrasts open-source acceleration with closed safety containment.'
    }
  },
  {
    id: 'tecnociencia_18', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.bioetica, ctxEn: CTX_TEC_EN.bioetica,
    pt: {
      q: 'Decisões automatizadas por inteligência artificial em contratações, crédito e triagem médica devem passar por auditoria ética prévia e direito a revisão humana antes do uso amplo.',
      plain: 'Pergunta se sistemas algorítmicos em decisões civis e médicas críticas exigem auditoria preventiva obrigatória antes da adoção ampla.',
      analogy: 'É como exigir inspeção independente e parecer humano antes de deixar um programa aprovar cirurgias ou empréstimos sozinho.',
      agree: 'Previne vieses sistemáticos opacos, garante transparência explicável ao cidadão e mantém responsabilidade humana.',
      disagree: 'Auditorias prévias longas encarecem e atrasam ferramentas digitais que reduzem filas médicas e custos administrativos.',
      agreeEx: 'Regras de alto risco do AI Act exigindo avaliação prévia e supervisão humana.',
      disagreeEx: 'Adoção ágil de IA em triagem e crédito com correção apenas posterior.',
      note: 'Mede exigência de auditoria preventiva em sistemas algorítmicos críticos sem conflitar com o eixo Poder.'
    },
    en: {
      q: 'Automated AI decisions in hiring, credit scoring, and medical triage should undergo mandatory prior ethical audits and retain human review before widespread deployment.',
      plain: 'Asks whether high-stakes algorithmic decisions require upfront safety audits and human oversight before broad rollout.',
      analogy: 'Like requiring independent safety checks and a human appeal channel before automated software denies credit or medical care.',
      agree: 'Prevents opaque systemic errors, safeguards fairness, and keeps meaningful human accountability intact.',
      disagree: 'Slow pre-deployment audits raise costs and delay helpful triage software that shortens queues.',
      agreeEx: 'High-risk AI governance frameworks requiring pre-market audits and human-in-the-loop review.',
      disagreeEx: 'Rapid algorithmic deployment with lighter ex-post oversight.',
      note: 'Tests precautionary algorithmic governance cleanly without overlapping policing/security (Poder).'
    }
  },
  {
    id: 'tecnociencia_19', axisId: 'tecnociencia', agreePole: 'LEFT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'Devemos investir forte em inovação médica, energia limpa avançada e automação útil, mantendo regulação ágil focada apenas em riscos graves comprovados.',
      plain: 'Pergunta se você prefere equilíbrio pró-ciência pragmático: acelerar inovação benéfica com segurança proporcional, sem bloqueios ideológicos nem vale-tudo.',
      analogy: 'É como aprovar rapidamente remédios salvadores após testes sérios de segurança, evitando tanto pressa cega quanto engavetamento burocrático.',
      agree: 'Colhe benefícios reais da ciência sem cair em pânico antitecnológico nem em irresponsabilidade sem regras.',
      disagree: 'Aceleracionistas puros rejeitam travas regulatórias; precaucionistas rígidos exigem prova prévia quase absoluta antes de liberar novidades.',
      agreeEx: 'Regulação proporcional baseada em evidências ("sandboxes regulatórios" médicos e energéticos).',
      disagreeEx: 'Aceleracionismo sem freios ou moratórias preventivas amplas.',
      note: 'Item de ponto ideal (unfolding GGUM) para moderação tecnocientífica pragmática.'
    },
    en: {
      q: 'We should invest strongly in medical breakthroughs, advanced clean energy, and helpful automation while keeping agile safeguards focused on proven serious harms.',
      plain: 'Asks whether you favor balanced tech pragmatism: encouraging helpful science with smart guardrails rather than bans or a free-for-all.',
      analogy: 'Like approving lifesaving medical tools swiftly once core safety tests pass, avoiding both reckless haste and years of pointless red tape.',
      agree: 'Captures huge human benefits from science without falling into either tech panic or reckless negligence.',
      disagree: 'Hard accelerationists reject regulatory guardrails, while strict precautionists demand near-zero hypothetical risk.',
      agreeEx: 'Evidence-based regulatory sandboxes in health and clean energy.',
      disagreeEx: 'Unrestricted permissionless tech race or sweeping moratoria.',
      note: 'GGUM unfolding item tuned for balanced scientific pragmatism.'
    }
  },
  {
    id: 'tecnociencia_20', axisId: 'tecnociencia', agreePole: 'RIGHT', ctxPt: CTX_TEC_PT.fronteira, ctxEn: CTX_TEC_EN.fronteira,
    pt: {
      q: 'A tecnologia deve avançar de forma contínua mas gradual, avaliando impactos concretos no trabalho, na privacidade e na saúde antes de adotar mudanças irreversíveis em massa.',
      plain: 'Pergunta se você defende adoção tecnológica gradual acompanhada de testes empíricos e salvaguardas sociais proporcionais.',
      analogy: 'É como adotar ferramentas novas primeiro em projetos-piloto testados antes de obrigar todas as escolas e hospitais a mudarem no mesmo dia.',
      agree: 'Evita choques desnecessários mantendo aberto o caminho do progresso científico sólido.',
      disagree: 'Futuristas impacientes rejeitam ritmo gradual; tradicionalistas estritos rejeitam tecnologias disruptivas em princípio.',
      agreeEx: 'Governança tecnológica baseada em pilotos graduais e auditoria independente proporcional.',
      disagreeEx: 'Corrida irrestrita sem freios ou rejeição sistemática de novas tecnologias.',
      note: 'Segundo item de ponto ideal (unfolding GGUM) equilibrado.'
    },
    en: {
      q: 'Technology should advance steadily yet deliberately, weighing real-world impacts on jobs, privacy, and health before mass irreversible rollout.',
      plain: 'Asks whether steady evidence-checked tech adoption beats both breakneck deregulation and hard technophobia.',
      analogy: 'Like piloting new classroom software in test schools before rolling it out nationwide.',
      agree: 'Prevents avoidable disruption while keeping doors wide open for reliable scientific progress.',
      disagree: 'Breakneck accelerationists oppose gradual testing, while strict bioconservatives oppose disruptive tech on principle.',
      agreeEx: 'Pilot-tested proportional tech governance.',
      disagreeEx: 'Unfettered acceleration or blanket technological bans.',
      note: 'Second GGUM unfolding item anchored near the moderate center.'
    }
  }
]);
