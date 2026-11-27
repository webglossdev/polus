/**
 * Polus v2.0 — Geopolítica (Militarista <-> Pacifista) & Soberania (Soberanista <-> Multilateralista)
 * 40 questões universais inéditas (20 + 20) abrangendo 5 níveis psicométricos de intensidade.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { buildItems } from './sources.mjs';

const CTX_GEO_PT = {
  defesa: {
    brasil: 'No Brasil, o gasto militar gira perto de 1,1% do PIB, focado na Amazônia e no Atlântico Sul, sem armas nucleares.',
    'estados-unidos': 'Nos EUA, o orçamento de defesa financia presença militar global e dissuasão estratégica permanente.',
    portugal: 'Em Portugal, compromissos da OTAN próximos a 1,5%–2% do PIB disputam espaço com investimentos sociais internos.',
    'reino-unido': 'No Reino Unido, a dissuasão nuclear marítima e gastos acima de 2% do PIB formam pilar estratégico central.',
    europa: 'Após 2022, diversos países europeus elevaram fortemente seus gastos de defesa e indústrias bélicas nacionais.',
    'america-latina': 'A América Latina mantém gastos militares relativamente baixos (SIPRI) e proíbe armas nucleares por tratado regional.',
    global: 'Estados escolhem entre investir em dissuasão armada e prontidão militar ou priorizar cortes bélicos e negociação pacífica.'
  },
  paz: {
    brasil: 'A Constituição brasileira consagra a solução pacífica de controvérsias e apoia tratados multilaterais de desarmamento e direito humanitário.',
    'estados-unidos': 'Nos EUA, coalizões de controle de armas debatem restrições militares humanitárias frente à manutenção da superioridade estratégica.',
    portugal: 'Em Portugal, a doutrina externa enfatiza direito internacional humanitário, missões de paz e controle multilateral de armamentos.',
    'reino-unido': 'No Reino Unido, debates contrapõem modernização de sistemas estratégicos avançados a tratados internacionais de contenção e desarmamento.',
    europa: 'Na Europa, o direito internacional humanitário e a Convenção de Genebra pautam fortes exigências de controle humano sobre novas armas.',
    'america-latina': 'Países latino-americanos historicamente lideram iniciativas diplomáticas de desarmamento humanitário e restrição de armamentos letais.',
    global: 'O eixo opõe desarmamento humanitário, mediação e limites bélicos ao realismo militar baseado em superioridade armada.'
  }
};

const CTX_GEO_EN = {
  defesa: {
    brasil: 'In Brazil, defense spending stands near 1.1% of GDP, centered on Amazon borders and Atlantic patrol without nuclear arms.',
    'estados-unidos': 'In the US, the world’s largest defense budget supports global military projection and deterrence.',
    portugal: 'In Portugal, meeting NATO benchmarks around 1.5%–2% of GDP competes directly with domestic social budgets.',
    'reino-unido': 'In the UK, continuous nuclear deterrence and 2%+ GDP defense spending anchor strategic security.',
    europa: 'Since 2022, many European states sharply expanded defense budgets and ammunition production.',
    'america-latina': 'Latin America keeps military spending comparatively low (SIPRI) and relies on regional peace treaties.',
    global: 'Nations balance military deterrence and armed readiness against disarmament and peaceful diplomacy.'
  },
  paz: {
    brasil: 'Brazil’s constitution mandates peaceful dispute settlement and backs multilateral humanitarian arms-control treaties.',
    'estados-unidos': 'In the US, humanitarian arms-control advocates debate treaty limits against preserving asymmetric defense superiority.',
    portugal: 'Portugal’s security doctrine prioritizes international humanitarian law, peacekeeping, and multilateral arms restraint.',
    'reino-unido': 'UK debates weigh maintaining cutting-edge defense capabilities against binding humanitarian weapons treaties.',
    europa: 'European diplomacy heavily invokes Geneva Conventions and human-command rules in international weapons law.',
    'america-latina': 'Latin American diplomacy frequently champions binding humanitarian disarmament and non-proliferation pacts.',
    global: 'Contrasts humanitarian disarmament and peaceful mediation against military superiority and deterrence.'
  }
};

const CTX_SOB_PT = {
  tratados: {
    brasil: 'O Brasil participa de blocos como Mercosul e BRICS enquanto evita ceder soberania jurisdicional direta a tribunais supranacionais.',
    'estados-unidos': 'Nos EUA, o Congresso frequentemente recusa tratados vinculantes (como o TPI) para preservar supremacia constitucional nacional.',
    portugal: 'Como membro da União Europeia e zona do euro, Portugal compartilha decisões regulatórias e monetárias em nível supranacional.',
    'reino-unido': 'Com o Brexit, o Reino Unido deixou a União Europeia para recuperar autonomia legislativa e regulatória nacional.',
    europa: 'Países da UE debatem diariamente quanto poder entregar a Bruxelas em defesa, imigração e orçamento versus governos nacionais.',
    'america-latina': 'Na região, blocos econômicos e cortes interamericanas de direitos geram debate entre integração regional e autonomia nacional.',
    global: 'Define se decisões críticas devem responder apenas a governos nacionais ou a instituições e leis multilaterais vinculantes.'
  },
  autonomia: {
    brasil: 'A diplomacia brasileira alterna alinhamentos pragmáticos universais e defesa estrita da não ingerência em assuntos internos.',
    'estados-unidos': 'Nos EUA, "America First" opõe soberania unilateral e acordos bilaterais a coalizões e organismos globais permanentes.',
    portugal: 'Em Portugal, a integração europeia ampliou mercados e fundos estruturais ao custo de maior coordenação externa.',
    'reino-unido': 'No Reino Unido, soberanistas valorizam leis feitas exclusivamente no Parlamento nacional sobre cortes europeias.',
    europa: 'Na Suíça e Noruega, eleitores optaram por cooperação comercial sem adesão plena às regras supranacionais da União Europeia.',
    'america-latina': 'Governos divergem entre fortalecer tribunais regionais vinculantes ou preservar veto nacional absoluto.',
    global: 'Mede se tratados globais e blocos supranacionais devem prevalecer sobre o poder unilateral de decisão do Estado nacional.'
  }
};

const CTX_SOB_EN = {
  tratados: {
    brasil: 'Brazil engages in Mercosur and BRICS while guarding national constitutional authority against binding supranational rulings.',
    'estados-unidos': 'In the US, lawmakers frequently decline binding international courts like the ICC to protect domestic constitutional supremacy.',
    portugal: 'As an EU and Eurozone member, Portugal shares regulatory, monetary, and legal authority within supranational institutions.',
    'reino-unido': 'Through Brexit, the UK left the EU to restore exclusive lawmaking authority to Parliament.',
    europa: 'EU member states constantly negotiate how much fiscal, border, and legal power to pool versus keep at the national level.',
    'america-latina': 'Nations debate binding regional human-rights courts against strict domestic legislative sovereignty.',
    global: 'Tests whether critical rules belong solely to sovereign nation-states or binding international bodies.'
  },
  autonomia: {
    brasil: 'Brazilian foreign policy pairs broad diplomatic engagement with strict rejection of external meddling in domestic law.',
    'estados-unidos': 'US debates pit unilateral national-first diplomacy against permanent multilateral alliances and global rules.',
    portugal: 'EU membership expanded structural investment while tying national rules to broader European decisions.',
    'reino-unido': 'British sovereignists prioritize Westminster control over rulings by international courts.',
    europa: 'Switzerland and Norway engage globally via treaties while staying outside supranational EU governance.',
    'america-latina': 'Governments divide over regional integration pacts versus unilateral national policy independence.',
    global: 'Measures binding multilateral governance and shared rules against strict national self-determination.'
  }
};

export const GROUP_2B_GEO_SOB = buildItems([
  // ── GEOPOLÍTICA (20: 10 LEFT=Militarista, 10 RIGHT=Pacifista) ──
  {
    id: 'geopolitica_01', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Manter Forças Armadas modernas e bem financiadas é a garantia mais confiável para evitar que o país seja intimidado ou atacado por potências externas.',
      plain: 'Pergunta se dissuasão armada crível protege melhor o país do que depender apenas da boa vontade diplomática.',
      analogy: 'É como manter boas trancas e alarme em casa para desestimular qualquer invasor antes mesmo do conflito.',
      agree: 'Capacidade real de defesa protege fronteiras, rotas marítimas e recursos estratégicos quando acordos falham.',
      disagree: 'Orçamentos bélicos altos alimentam corridas armamentistas regionais e tiram verba de saúde e educação.',
      agreeEx: 'Estratégias de dissuasão robusta na Coreia do Sul, Finlândia e países acima de 2% do PIB.',
      disagreeEx: 'Priorização civil com orçamento de defesa enxuto e foco diplomático.',
      note: 'Avalia o papel preventivo da dissuasão armada defensiva.'
    },
    en: {
      q: 'Maintaining modern, well-funded armed forces is the most reliable way to deter foreign coercion or attack.',
      plain: 'Asks whether credible armed deterrence protects national safety better than relying solely on diplomatic goodwill.',
      analogy: 'Like installing sturdy locks and an alarm so intruders stay away before any trouble starts.',
      agree: 'Credible deterrence shields borders, sea lanes, and vital infrastructure if treaties break down.',
      disagree: 'Rising military budgets spark regional arms races and drain funds from schools and hospitals.',
      agreeEx: 'High-readiness deterrence postures in Finland and South Korea.',
      disagreeEx: 'Low-military civilian prioritization models.',
      note: 'Measures support for armed deterrence.'
    }
  },
  {
    id: 'geopolitica_02', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Os governos deveriam reduzir progressivamente seus orçamentos militares e redirecionar esses recursos para saúde, educação e infraestrutura civil.',
      plain: 'Pergunta se o dinheiro gasto em defesa deveria encolher para financiar necessidades civis cotidianas.',
      analogy: 'É como uma família economizar com equipamentos de choque para investir na reforma da casa e nos estudos dos filhos.',
      agree: 'Recursos liberados de armamentos financiam hospitais, ciência, saneamento e energia limpa.',
      disagree: 'Cortes unilaterais deixam o país vulnerável se crises geopolíticas escalarem de repente.',
      agreeEx: 'Redirecionamento histórico da Costa Rica (1948) de verbas militares para educação e saúde.',
      disagreeEx: 'Reequipamento defensivo em regiões sob ameaça territorial direta.',
      note: 'Reflete a prioridade orçamentária civil frente ao investimento militar (SIPRI).'
    },
    en: {
      q: 'Governments should steadily trim military budgets and shift those funds to healthcare, education, and civilian infrastructure.',
      plain: 'Asks whether cutting weapons outlays to expand civilian public investment makes nations safer and wealthier overall.',
      analogy: 'Like investing household money in education and home repairs instead of piling up costly security gear.',
      agree: 'Savings from weapons programs can fund hospitals, science, and modern civilian grids.',
      disagree: 'Unilateral defense cuts leave countries exposed when hostile neighbors exploit weakness.',
      agreeEx: 'Costa Rica’s 1948 military abolition redirecting money to health and schooling.',
      disagreeEx: 'Defense budget increases in frontline regions.',
      note: 'Tracks civilian versus military budget priority (SIPRI).'
    }
  },
  {
    id: 'geopolitica_03', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'O serviço militar ou treinamento defensivo obrigatório para jovens fortalece o preparo e a coesão defensiva do país.',
      plain: 'Pergunta se jovens adultos devem passar por treinamento militar obrigatório para formar reservas civis preparadas.',
      analogy: 'É como todo morador aprender primeiros socorros e prevenção a incêndios para agir em emergências.',
      agree: 'Cria grande reserva cidadã treinada sem custos proibitivos de exército puramente mercenário.',
      disagree: 'O serviço compulsório fere a liberdade individual e atrasa estudos e trabalho dos jovens.',
      agreeEx: 'Conscrição universal na Finlândia, Suíça e Coreia do Sul.',
      disagreeEx: 'Forças armadas 100% voluntárias no Reino Unido, EUA e Canadá.',
      note: 'Vários países oferecem serviço civil alternativo para objetores de consciência.'
    },
    en: {
      q: 'Mandatory military service or defense training for young adults builds stronger national readiness and civic resilience.',
      plain: 'Asks whether universal conscription creates fairer, stronger defense reserves than a small volunteer force.',
      analogy: 'Like training all adults in basic firefighting and emergency first aid so every neighborhood is prepared.',
      agree: 'Builds large citizen defense reserves affordably while integrating youth across regions.',
      disagree: 'Forced service restricts personal freedom and disrupts careers and education.',
      agreeEx: 'Universal defense service in Switzerland, Finland, and South Korea.',
      disagreeEx: 'All-volunteer professional forces in the UK, US, and Canada.',
      note: 'Many conscription models offer civilian service options for conscientious objectors.'
    }
  },
  {
    id: 'geopolitica_04', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Disputas fronteiriças e conflitos entre Estados deveriam ser resolvidos apenas por mediação diplomática e arbitragem internacional, sem ameaça armada.',
      plain: 'Pergunta se o uso ou ameaça de força militar deve dar lugar integral à diplomacia e tribunais neutros.',
      analogy: 'É como resolver uma disputa de divisa com um mediador civil em vez de erguer barricadas armadas.',
      agree: 'Evita mortes em massa e substitui a lei do mais forte por previsibilidade jurídica.',
      disagree: 'Sem pressão defensiva real por trás, agressores costumam ignorar decisões de tribunais sem força.',
      agreeEx: 'Mediações fronteiriças pacíficas na América do Sul e Europa pós-guerra.',
      disagreeEx: 'Doutrina realista segundo a qual diplomacia exige poder militar de apoio.',
      note: 'Explora o peso exclusivo da negociação frente à dissuasão.'
    },
    en: {
      q: 'Border and strategic disputes between nations should be resolved strictly through diplomatic mediation and peaceful arbitration without military threats.',
      plain: 'Asks whether force and military coercion should be set aside completely in favor of peaceful settlement.',
      analogy: 'Like settling a boundary dispute through neutral arbitration rather than mobilizing armed guards.',
      agree: 'Prevents civilian bloodshed and anchors stability in predictable peaceful rules.',
      disagree: 'Aggressive regimes routinely ignore court rulings unless backed by credible defense strength.',
      agreeEx: 'Peaceful territorial settlements across postwar Europe and Latin America.',
      disagreeEx: 'Realist security views pairing talks with hard deterrence.',
      note: 'Tests pacifist negotiation priority over military leverage.'
    }
  },
  {
    id: 'geopolitica_05', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Construir uma indústria nacional autônoma de armamentos e ciberdefesa é essencial para não ficar refém de embargos externos em crises.',
      plain: 'Pergunta se produzir equipamentos militares e sistemas de defesa no próprio país reduz vulnerabilidades críticas.',
      analogy: 'É como ter gerador próprio de emergência em vez de depender de um vizinho que pode cortar a luz numa briga.',
      agree: 'Fornecedores externos podem suspender peças e munições exatamente quando a crise aperta.',
      disagree: 'Indústrias bélicas domésticas criam lobbies pró-armamento e vendem armas a regimes repressivos.',
      agreeEx: 'Bases industriais de defesa próprias na Suécia, França e Coreia do Sul.',
      disagreeEx: 'Restrições rigorosas à produção e comércio de armas.',
      note: 'Foca em autonomia industrial militar frente ao antimilitarismo.'
    },
    en: {
      q: 'Developing a domestic defense and cyber-security industry is essential to shield the country from foreign arms embargoes during crises.',
      plain: 'Asks whether building defense technology at home protects safety better than curbing arms production.',
      analogy: 'Like owning your own backup generator rather than trusting a rival supplier during an outage.',
      agree: 'Foreign suppliers can halt critical parts and ammunition overnight when geopolitical crises erupt.',
      disagree: 'Domestic defense contractors lobby for escalating budgets and lucrative foreign arms sales.',
      agreeEx: 'Self-reliant defense manufacturing in Sweden, France, and South Korea.',
      disagreeEx: 'Strict limits on arms manufacturing and exports.',
      note: 'Measures industrial defense readiness versus disarmament goals.'
    }
  },
  {
    id: 'geopolitica_06', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Todas as potências deveriam assinar tratados verificáveis de desarmamento nuclear visando à eliminação completa desses arsenais.',
      plain: 'Pergunta se armas nucleares devem ser abolidas globalmente por tratado ou mantidas como escudo de dissuasão.',
      analogy: 'É como todos os moradores combinarem de esvaziar tanques inflamáveis do prédio para ninguém provocar tragédia irreparável.',
      agree: 'Um único erro técnico ou escalada acidental colocaria em risco a sobrevivência humana.',
      disagree: 'Países hostis que trapaceiem no tratado teriam monopólio de chantagem sobre quem se desarmou.',
      agreeEx: 'Tratado da ONU de Proibição de Armas Nucleares e Tratado de Tlatelolco.',
      disagreeEx: 'Doutrina de dissuasão nuclear mantida pelas potências nucleares.',
      note: 'Item de alta intensidade pacifista (nível 4).'
    },
    en: {
      q: 'All nations should enter verifiable nuclear disarmament treaties aimed at the total elimination of nuclear weapons.',
      plain: 'Asks whether humanity should abolish nuclear weapons completely rather than relying on nuclear deterrence.',
      analogy: 'Like agreeing across every apartment to remove volatile fuel drums so one spark cannot flatten the whole building.',
      agree: 'One technical error or accidental escalation risks irreversible catastrophic destruction.',
      disagree: 'Cheating regimes could blackmail disarmed democracies with unchallenged nuclear weapons.',
      agreeEx: 'UN Treaty on the Prohibition of Nuclear Weapons and Latin America’s nuclear-free zone.',
      disagreeEx: 'Nuclear deterrence doctrines retained by major security powers.',
      note: 'High-intensity pacifist calibration item (Level 4).'
    }
  },
  {
    id: 'geopolitica_07', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Proteger rotas comerciais marítimas, fronteiras estratégicas e cidadãos no exterior justifica projeção naval e ações militares rápidas quando necessário.',
      plain: 'Pergunta se o uso ativo de forças armadas além da defesa territorial imediata é legítimo para proteger rotas e interesses críticos.',
      analogy: 'É como escoltar caminhões de mantimentos essenciais por uma estrada perigosa para evitar bloqueio de abastecimento.',
      agree: 'Sem proteção ativa de rotas e cidadãos, pirataria, bloqueios e crises regionais sufocam a economia nacional.',
      disagree: 'Missões militares distantes arrastam o país para guerras caras e ciclos intermináveis de retaliação.',
      agreeEx: 'Operações navais antipirataria e escolta de corredores marítimos estratégicos.',
      disagreeEx: 'Recusa estrita de envio de forças militares para fora das próprias fronteiras.',
      note: 'Mede aceitação de projeção de força estratégica no exterior.'
    },
    en: {
      q: 'Securing vital sea lanes, strategic borders, and citizens abroad justifies naval projection and swift military action when required.',
      plain: 'Asks whether using armed force beyond homeland borders is legitimate to protect vital routes and nationals.',
      analogy: 'Like escorting vital supply convoys through dangerous highways so critical shipments cannot be choked off.',
      agree: 'Leaving sea corridors and nationals unguarded invites blackmail, piracy, and supply shocks.',
      disagree: 'Overseas deployments drag nations into costly quagmires and blowback cycles.',
      agreeEx: 'Multilateral naval anti-piracy patrols and maritime route defense.',
      disagreeEx: 'Strict territorial-only limits on military deployment.',
      note: 'Measures support for active force projection abroad.'
    }
  },
  {
    id: 'geopolitica_08', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'A exportação de armamentos para zonas em guerra ativa ou regimes autoritários deveria ser severamente proibida por lei.',
      plain: 'Pergunta se ética humanitária e paz devem prevalecer sobre os lucros comerciais da venda de armas.',
      analogy: 'É como proibir uma loja de vender combustível e facas a pessoas que já estão brigando na porta.',
      agree: 'Impede que equipamentos nacionais alimentem guerras civis e repressão contra populações civis.',
      disagree: 'Outros países exportadores ocuparão o mercado rapidamente, enfraquecendo empregos e P&D internos.',
      agreeEx: 'Controles rigorosos de direitos humanos sobre exportação de armas.',
      disagreeEx: 'Comércio bélico amplo adotado pelos maiores exportadores globais.',
      note: 'Avalia freio ético pacifista ao comércio militar.'
    },
    en: {
      q: 'Arms exports to active conflict zones or authoritarian regimes should be strictly prohibited by law.',
      plain: 'Asks whether human-rights ethics should block domestic defense firms from selling weapons into conflict regions.',
      analogy: 'Like refusing to sell matches and gasoline to neighbors already fighting in the street.',
      agree: 'Prevents domestically produced weapons from fueling civilian massacres and repression abroad.',
      disagree: 'Rival arms exporters immediately capture the market while domestic jobs and R&D shrink.',
      agreeEx: 'Strict human-rights end-user bans on military exports.',
      disagreeEx: 'Broad commercial arms sales policies tracked by SIPRI.',
      note: 'Tests pacifist export restrictions.'
    }
  },
  {
    id: 'geopolitica_09', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Em disputas estratégicas graves contra adversários hostis, ataques preventivos limitados e sanções duras são ferramentas legítimas de segurança.',
      plain: 'Pergunta se o país pode agir de forma ofensiva preventiva diante de ameaças graves iminentes, antes de sofrer o primeiro golpe.',
      analogy: 'É como desarmar alguém que está erguendo uma arma apontada para a casa em vez de esperar o disparo.',
      agree: 'Esperar um ataque devastador com armas modernas pode impedir qualquer reação eficaz depois.',
      disagree: 'Doutrinas de ação preventiva legitimam guerras de agressão baseadas em inteligência falha ou pretextos políticos.',
      agreeEx: 'Doutrinas de segurança preventiva e bloqueios estratégicos.',
      disagreeEx: 'Carta da ONU exigindo ataque armado real prévio para uso da força.',
      note: 'Item de alta intensidade no polo militarista/ofensivo (nível 4).'
    },
    en: {
      q: 'Facing grave threats from hostile rivals, limited preventive strikes and tough sanctions are legitimate security tools.',
      plain: 'Asks whether preemptive action is justified before a threatening adversary strikes first.',
      analogy: 'Like disarming someone raising a weapon at your gate rather than waiting to be shot first.',
      agree: 'With modern fast-strike weapons, waiting for the first blow can leave defense helpless.',
      disagree: 'Preemptive doctrines historically justify destructive wars of choice based on flawed intelligence.',
      agreeEx: 'Preventive deterrence doctrines and targeted strategic strikes.',
      disagreeEx: 'Strict UN Charter rules limiting force to response after an armed attack.',
      note: 'High-intensity militarist calibration item (Level 4).'
    }
  },
  {
    id: 'geopolitica_10', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Investir em diplomacia cultural, ajuda humanitária e cooperação econômica previne conflitos com mais eficácia do que ampliar arsenais.',
      plain: 'Pergunta se construir confiança mútua ("soft power") protege melhor a paz a longo prazo do que poder bélico.',
      analogy: 'É como cultivar boas relações comerciais e ajuda mútua na vizinhança para que ninguém veja vantagem em atacar.',
      agree: 'Estabilidade econômica, educação e diálogo reduzem as raízes das guerras e do radicalismo.',
      disagree: 'Poder brando e cooperação cultural não detêm tanques ou mísseis quando um regime hostil decide invadir.',
      agreeEx: 'Diplomacia de mediação e cooperação externa nórdica e canadense.',
      disagreeEx: 'Prioridade de poder duro ("hard power") militar na estratégia nacional.',
      note: 'Nível moderado/programático do polo Pacifista.'
    },
    en: {
      q: 'Investing in diplomacy, humanitarian aid, and scientific exchanges prevents conflict more effectively than expanding weapons stockpiles.',
      plain: 'Asks whether cooperative soft power addresses conflict roots better than expanding military hardware.',
      analogy: 'Like building strong neighborhood partnerships so nobody has an incentive to pick a fight.',
      agree: 'Shared prosperity, aid, and dialogue defuse tensions before armed crises ignite.',
      disagree: 'Soft-power exchanges cannot stop tanks or missiles once a hostile state chooses conquest.',
      agreeEx: 'Peacebuilding diplomacy led by Norway and Canada.',
      disagreeEx: 'Hard-power military prioritization.',
      note: 'Programmatic Pacifist calibration item.'
    }
  },
  {
    id: 'geopolitica_11', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'O orçamento de defesa, os salários militares e a pesquisa tecnológica bélica devem ter prioridade preservada mesmo em períodos de ajuste fiscal.',
      plain: 'Pergunta se a capacidade militar deve ser protegida contra cortes quando as contas públicas apertam.',
      analogy: 'É como manter o seguro contra incêndio e os vigias pagos mesmo no mês de receita menor.',
      agree: 'Capacidade de defesa leva décadas para ser construída e não pode ser improvisada da noite para o dia.',
      disagree: 'Blindar o orçamento militar transfere todo o corte fiscal para escolas, saúde e assistência social.',
      agreeEx: 'Compromissos orçamentários plurianuais mínimos de defesa (2%+ do PIB).',
      disagreeEx: 'Cortes proporcionais em defesa durante consolidações fiscais.',
      note: 'Avalia prioridade fiscal dada à defesa.'
    },
    en: {
      q: 'Defense funding, military readiness, and defense R&D should be shielded from cuts even during tight fiscal adjustments.',
      plain: 'Asks whether military readiness deserves special budget protection when public finances tighten.',
      analogy: 'Like never cancelling the building’s fire-safety contract during a lean budget quarter.',
      agree: 'Defense capabilities take decades to train and equip and cannot be rebuilt overnight in a crisis.',
      disagree: 'Exempting military budgets forces deeper cuts onto clinics, schools, and social protection.',
      agreeEx: 'Protected multi-year defense floors (2%+ of GDP targets).',
      disagreeEx: 'Balanced budget reductions including military procurement.',
      note: 'Measures fiscal priority granted to defense.'
    }
  },
  {
    id: 'geopolitica_12', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Sistemas letais autônomos capazes de selecionar e atacar alvos militares sem comando humano significativo deveriam ser proibidos por tratado internacional.',
      plain: 'Pergunta se o direito internacional humanitário deve proibir armamentos autônomos que escolhem e atacam alvos sem decisão humana direta.',
      analogy: 'É como exigir que nenhum disparo militar automatizado possa ocorrer sem autorização humana consciente em cada ataque.',
      agree: 'Preserva responsabilidade moral e jurídica humana sob as leis da guerra e reduz escaladas militares fora de controle.',
      disagree: 'Se rivais mantiverem sistemas autônomos militares enquanto outros assinam tratados de proibição, cria-se forte assimetria de defesa.',
      agreeEx: 'Iniciativas da ONU e Convenção de Genebra para exigir controle humano significativo sobre armamentos.',
      disagreeEx: 'Rejeição a banimentos prévios para manter vantagem operacional militar.',
      note: 'Foca no controle humano ético-militar sob direito internacional humanitário.'
    },
    en: {
      q: 'Autonomous lethal weapon systems capable of selecting and engaging military targets without meaningful human command should be banned by international treaty.',
      plain: 'Asks whether international humanitarian law should bar weapons systems from attacking targets without direct human command.',
      analogy: 'Like requiring deliberate human authorization before any automated military weapon engages a target.',
      agree: 'Preserves human moral and legal accountability under wartime rules and curbs sudden military escalation.',
      disagree: 'Adversaries ignoring treaty bans could gain decisive military leverage over compliant states.',
      agreeEx: 'UN humanitarian law talks mandating meaningful human command in warfare.',
      disagreeEx: 'Rejecting binding bans to retain military defense readiness.',
      note: 'Focuses strictly on military ethics and humanitarian command limits.'
    }
  },
  {
    id: 'geopolitica_13', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'O prestígio cívico das Forças Armadas e a cultura de preparo estratégico merecem espaço central na identidade nacional.',
      plain: 'Pergunta se valores militares e de defesa devem ter destaque positivo na vida cívica pública.',
      analogy: 'É como reconhecer publicamente os guardiões da segurança comunitária nas cerimônias da cidade.',
      agree: 'Valoriza quem arrisca a vida pela proteção do território e em grandes desastres civis.',
      disagree: 'Militarizar símbolos nacionais alimenta belicismo e ofusca valores civis e pacifistas.',
      agreeEx: 'Cultura cívico-militar marcante em países com serviço de defesa universal.',
      disagreeEx: 'Cultura pública estritamente civil e antimilitarista.',
      note: 'Avalia legitimidade cultural das instituições militares.'
    },
    en: {
      q: 'Civic respect for the armed forces and a culture of strategic preparedness should occupy a prominent place in national identity.',
      plain: 'Asks whether military readiness and martial traditions deserve respected visibility in public life.',
      analogy: 'Like honoring local emergency protectors prominently at civic ceremonies.',
      agree: 'Honors service members protecting borders and assisting during natural disasters.',
      disagree: 'Elevating military pageantry weakens civilian democratic culture and glorifies conflict.',
      agreeEx: 'Strong civic-defense traditions in countries with citizen militias.',
      disagreeEx: 'Strictly civilian-centered public culture.',
      note: 'Measures cultural standing of defense forces.'
    }
  },
  {
    id: 'geopolitica_14', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'Em qualquer operação militar, a proteção absoluta de vidas civis e os tratados humanitários devem prevalecer mesmo com custo tático severo.',
      plain: 'Pergunta se regras humanitárias devem limitar rigidamente qualquer operação armada sem exceções por urgência.',
      analogy: 'É como exigir que bombeiros e policiais respeitem regras estritas de proteção a moradores mesmo sob fogo.',
      agree: 'Impede crimes de guerra, reduz sofrimento inocente e preserva a legitimidade moral de longo prazo.',
      disagree: 'Regras excessivamente rígidas em combate urbano contra adversários sem escrúpulos colocam soldados em emboscadas mortais.',
      agreeEx: 'Convenções de Genebra aplicadas com rigor estrito e revisão independente.',
      disagreeEx: 'Flexibilização tática das regras de engajamento em combates assimétricos.',
      note: 'Mede primazia do direito humanitário sobre eficiência militar.'
    },
    en: {
      q: 'In any military operation, strict protection of civilian life and humanitarian law must override rapid tactical gains.',
      plain: 'Asks whether wartime humanitarian rules must strictly bind forces even when enemies exploit civilian areas.',
      analogy: 'Like requiring emergency responders to guard bystanders first even if that slows down catching a suspect.',
      agree: 'Prevents war crimes, protects innocent families, and preserves moral legitimacy.',
      disagree: 'Overly restrictive rules against ruthless irregular fighters put defending troops at fatal disadvantage.',
      agreeEx: 'Strict enforcement and independent oversight of the Geneva Conventions.',
      disagreeEx: 'Flexible rules of engagement in asymmetric combat.',
      note: 'Measures primacy of humanitarian restraint over battlefield speed.'
    }
  },
  {
    id: 'geopolitica_15', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Só a capacidade comprovada de impor custos militares severos a qualquer agressor garante paz duradoura no mundo real.',
      plain: 'Pergunta se a paz internacional depende sobretudo de força armada capaz de punir agressões.',
      analogy: 'É como uma rua segura onde ladrões evitam entrar porque sabem que a resposta será imediata e firme.',
      agree: 'A história mostra que países fracos e desarmados tornam-se alvos fáceis de vizinhos expansionistas.',
      disagree: 'Construir capacidade ofensiva massiva aumenta desconfiança mútua e torna guerras mais destrutivas quando eclodem.',
      agreeEx: 'Doutrina realista clássica de "paz pela força" e dissuasão pesada.',
      disagreeEx: 'Abordagem de segurança comum centrada em redução mútua de armamentos.',
      note: 'Item de alta intensidade militarista (nível 5).'
    },
    en: {
      q: 'Only the proven power to inflict devastating military costs on any aggressor ensures lasting peace in the real world.',
      plain: 'Asks whether durable peace rests ultimately on overwhelming military deterrence.',
      analogy: 'Like keeping an unmistakable defense shield so hostile neighbors never dare test your borders.',
      agree: 'History repeatedly shows weak, disarmed states falling victim to aggressive neighbors.',
      disagree: 'Massive offensive deterrence spirals into arms races and catastrophic wars.',
      agreeEx: 'Hard realist deterrence doctrines.',
      disagreeEx: 'Mutual-restraint common security frameworks.',
      note: 'High-intensity Militarist item (Level 5).'
    }
  },
  {
    id: 'geopolitica_16', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'O objetivo de longo prazo da humanidade deve ser abolir exércitos ofensivos permanentes e substituí-los por forças civis de proteção e mediação.',
      plain: 'Pergunta se você defende avançar gradualmente para um mundo amplamente desmilitarizado sem forças ofensivas permanentes.',
      analogy: 'É como desarmar todos os guardas pesados de um bairro quando regras comuns e proteção civil já garantem a calma.',
      agree: 'Elimina o instrumento estrutural das guerras e libera trilhões anuais para ciência, saúde e clima.',
      disagree: 'Desarmamento amplo permanente é utópico diante da natureza competitiva da política humana e de regimes armados.',
      agreeEx: 'Ideal pacifista estrutural de abolição de exércitos permanentes (modelo Costa Rica / Islândia).',
      disagreeEx: 'Manutenção permanente de forças armadas convencionais profissionais.',
      note: 'Item de alta intensidade pacifista (nível 5).'
    },
    en: {
      q: 'Humanity’s long-term goal should be phasing out permanent standing offensive armies in favor of civilian defense and peace mediation.',
      plain: 'Asks whether the world should strive toward sweeping demilitarization rather than permanent military forces.',
      analogy: 'Like moving a whole region away from armed patrols toward peaceful mediation and civil emergency corps.',
      agree: 'Removes the permanent machinery of war and unlocks trillions for health, climate, and education.',
      disagree: 'Abolishing armies leaves peaceful societies defenseless against armed authoritarian aggression.',
      agreeEx: 'Costa Rica and Iceland’s absence of standing armies.',
      disagreeEx: 'Permanent conventional armed forces worldwide.',
      note: 'High-intensity Pacifist item (Level 5).'
    }
  },
  {
    id: 'geopolitica_17', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'Inteligência estratégica, vigilância satelital e defesa cibernética ofensiva são indispensáveis para conter rivais antes de ataques físicos.',
      plain: 'Pergunta se o Estado deve investir pesadamente em inteligência militar e capacidades cibernéticas defensivas e ofensivas.',
      analogy: 'É como monitorar sinais de tempestade e neutralizar sabotagens na rede elétrica antes do blecaute.',
      agree: 'Guerras modernas começam em redes elétricas, cabos submarinos e satélites antes do primeiro soldado cruzar fronteiras.',
      disagree: 'Ciberarmas militares ampliam vulnerabilidades digitais globais e correm risco de atingir infraestruturas civis.',
      agreeEx: 'Comandos cibernéticos e espaciais integrados às forças armadas modernas.',
      disagreeEx: 'Acordos de não proliferação cibernética e foco civil em cibersegurança.',
      note: 'Cobre a dimensão tecnológica moderna da defesa geopolítica.'
    },
    en: {
      q: 'Strategic intelligence, satellite defense, and active cyber capabilities are vital to deter rivals before kinetic attacks occur.',
      plain: 'Asks whether modern military readiness requires heavy investment in cyber and space defense capabilities.',
      analogy: 'Like hardening power grids and spotting threats on radar long before any physical intrusion reaches town.',
      agree: 'Modern conflicts strike grids, undersea cables, and satellites long before ground troops move.',
      disagree: 'Offensive cyber arsenals escalate digital insecurity and endanger civilian infrastructure worldwide.',
      agreeEx: 'Dedicated national cyber and space defense commands.',
      disagreeEx: 'International cyber non-proliferation treaties.',
      note: 'Covers modern cyber/space defense deterrence.'
    }
  },
  {
    id: 'geopolitica_18', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'A guerra deve ser tratada como fracasso político extremo: forças militares só se justificam para resistir a invasão direta do próprio território.',
      plain: 'Pergunta se ações armadas fora da defesa estrita contra invasão direta são quase sempre ilegítimas.',
      analogy: 'É como aceitar apenas o direito de defender a própria porta se alguém arrombá-la, nunca sair à rua para atacar.',
      agree: 'Bloqueia aventuras militares distantes e prioriza negociação contínua antes de qualquer disparo.',
      disagree: 'Limitar a defesa apenas ao próprio solo deixa aliados e rotas críticas indefesos contra expansionismo.',
      agreeEx: 'Política de defesa estritamente territorial e pacifismo constitucional japonês pós-1947.',
      disagreeEx: 'Defesa coletiva estendida e proteção de aliados externos.',
      note: 'Separa defesa territorial estrita de projeção militar ampla.'
    },
    en: {
      q: 'War should be treated as an extreme political failure: armed force is justified solely to repel a direct invasion of homeland territory.',
      plain: 'Asks whether military force should be strictly limited to direct homeland self-defense.',
      analogy: 'Like allowing defense only when an intruder breaks down your door, never launching armed actions outside.',
      agree: 'Prevents distant wars of choice and forces leaders to exhaust diplomacy first.',
      disagree: 'Restricting defense strictly to homeland borders abandons allies and vital trade lifelines.',
      agreeEx: 'Strictly defensive territorial doctrines like Japan’s postwar Article 9.',
      disagreeEx: 'Extended collective defense alliances.',
      note: 'Separates strict homeland defense from broader force projection.'
    }
  },
  {
    id: 'geopolitica_19', axisId: 'geopolitica', agreePole: 'LEFT', ctxPt: CTX_GEO_PT.defesa, ctxEn: CTX_GEO_EN.defesa,
    pt: {
      q: 'O país deve manter forças defensivas proporcionais e bem treinadas para dissuasão, mas rejeitar corridas armamentistas e intervenções militares ofensivas.',
      plain: 'Pergunta se você defende um meio-termo pragmático: nem desarmamento unilateral nem militarismo expansivo.',
      analogy: 'É como manter o carro revisado e seguro sem correr em alta velocidade nem sair batendo na estrada.',
      agree: 'Combina prudência realista contra ameaças reais com contenção fiscal e preferência pela paz diplomática.',
      disagree: 'Pacifistas radicais rejeitam qualquer força militar permanente, enquanto falcões querem supremacia armada sem limites.',
      agreeEx: 'Posturas defensivas proporcionais como Suécia histórica, Brasil contemporâneo ou Suíça neutra.',
      disagreeEx: 'Desmilitarização total (Costa Rica) ou supremacia militar global (grandes potências).',
      note: 'Item de ponto ideal (unfolding GGUM) para medir moderação realista equilibrada.'
    },
    en: {
      q: 'A country should keep proportional, well-trained defensive forces for deterrence while rejecting arms races and offensive wars.',
      plain: 'Asks whether you prefer a balanced stance: credible homeland defense without either disarmament or aggressive militarism.',
      analogy: 'Like keeping solid brakes and safety locks without turning the household into an armed fortress.',
      agree: 'Balances realistic protection against threats with fiscal restraint and peaceful diplomacy.',
      disagree: 'Strict pacifists oppose standing armed forces, while hard hawks insist on overwhelming offensive dominance.',
      agreeEx: 'Balanced defensive postures of neutral armed democracies.',
      disagreeEx: 'Total demilitarization or global military supremacy.',
      note: 'GGUM unfolding item tuned to identify balanced moderate deterrence.'
    }
  },
  {
    id: 'geopolitica_20', axisId: 'geopolitica', agreePole: 'RIGHT', ctxPt: CTX_GEO_PT.paz, ctxEn: CTX_GEO_EN.paz,
    pt: {
      q: 'A segurança nacional funciona melhor combinando diplomacia ativa e tratados verificáveis de controle de armas com uma força de defesa enxuta de reserva.',
      plain: 'Pergunta se negociação diplomática deve conduzir a estratégia de paz, mantendo defesa apenas como último seguro.',
      analogy: 'É como resolver tudo na conversa e em contratos claros, guardando apenas um extintor básico para emergências raras.',
      agree: 'Evita gastar demais com armas enquanto mantém proteção básica mínima em cenário imprevisível.',
      disagree: 'Extremos opostos preferem ou abolir forças armadas ou investir pesado em superioridade bélica.',
      agreeEx: 'Diplomacia cooperativa apoiada por defesa territorial modesta (Áustria, Canadá moderado).',
      disagreeEx: 'Pacifismo integral sem exército ou doutrina de superioridade militar total.',
      note: 'Segundo item de ponto ideal (unfolding GGUM) equilibrando o polo direito.'
    },
    en: {
      q: 'National security works best by prioritizing active diplomacy and verifiable arms-control treaties backed by a modest defensive reserve.',
      plain: 'Asks whether diplomacy-first security paired with minimal defensive insurance beats both full disarmament and heavy militarization.',
      analogy: 'Like solving disputes through clear neighborhood agreements while keeping just one basic fire extinguisher on hand.',
      agree: 'Prevents wasteful arms buildup while preserving modest insurance against unexpected crises.',
      disagree: 'Pure pacifists reject all armed reserves, whereas hawks demand dominant military power.',
      agreeEx: 'Cooperative diplomacy backed by modest territorial defense.',
      disagreeEx: 'Complete abolition of armies or heavy offensive military power.',
      note: 'Second GGUM unfolding item anchored near the moderate center.'
    }
  },

  // ── SOBERANIA (20: 10 LEFT=Soberanista, 10 RIGHT=Multilateralista) ──
  {
    id: 'soberania_01', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Nenhuma lei internacional ou decisão de organismo supranacional deveria se sobrepor às decisões aprovadas pelo Parlamento e pela Constituição do nosso país.',
      plain: 'Pergunta se a Constituição nacional deve ter sempre a última palavra acima de tratados e cortes internacionais.',
      analogy: 'É como o regimento interno da casa prevalecer sempre sobre recomendações de associações externas.',
      agree: 'Preserva a soberania popular democrática: cidadãos locais podem trocar seus governantes, mas não burocratas externos não eleitos.',
      disagree: 'Sem regras comuns vinculantes acima dos governos, cada país ignora direitos humanos, clima e acordos comerciais quando convém.',
      agreeEx: 'Soberania parlamentar nacional e rejeição à primazia jurídica automática de cortes supranacionais.',
      disagreeEx: 'Primazia jurídica supranacional de diretivas comuns na União Europeia.',
      note: 'Define a essência jurídica do eixo Soberanista vs. Multilateralista.'
    },
    en: {
      q: 'No international treaty or supranational ruling should override laws enacted under our national Constitution and Parliament.',
      plain: 'Asks whether domestic democratic institutions must always hold final legal supremacy over international bodies.',
      analogy: 'Like keeping your own household rules above external neighborhood-association mandates.',
      agree: 'Protects democratic accountability: local voters can vote out their own lawmakers, unlike distant international officials.',
      disagree: 'Without binding global rules, governments easily violate human rights, climate pacts, and shared standards whenever convenient.',
      agreeEx: 'Strict national constitutional supremacy doctrines.',
      disagreeEx: 'Binding supranational primacy of European Union law.',
      note: 'Core legal anchor of the Sovereignty vs. Multilateralism axis.'
    }
  },
  {
    id: 'soberania_02', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Problemas globais como mudanças climáticas, pandemias e evasão fiscal exigem órgãos internacionais com poderes efetivos vinculantes sobre os países.',
      plain: 'Pergunta se desafios sem fronteiras precisam de instituições globais fortes capazes de obrigar governos a cumprir metas comuns.',
      analogy: 'É como um condomínio precisar de regulamento obrigatório comum para consertar vazamentos no prédio inteiro.',
      agree: 'Sem regras vinculantes para todos, países poluidores ou paraísos fiscais lucram enquanto outros pagam a conta.',
      disagree: 'Entregar poderes vinculantes a agências globais distantes dilui a democracia nacional e cria monopólios burocráticos.',
      agreeEx: 'Fortalecimento de agências da ONU, OMS, painéis climáticos e acordos fiscais globais (OCDE/G20).',
      disagreeEx: 'Cooperação apenas voluntária caso a caso sem perda de autonomia nacional.',
      note: 'Ancora o polo Multilateralista em bens públicos globais.'
    },
    en: {
      q: 'Global challenges such as climate change, pandemics, and tax evasion require international institutions with real binding enforcement power.',
      plain: 'Asks whether borderless crises demand strong global governance rather than purely voluntary national action.',
      analogy: 'Like needing an enforceable building code across all units to fix shared plumbing and fire safety.',
      agree: 'Without binding shared rules, free-rider states pollute or shelter corporate taxes at everyone else’s expense.',
      disagree: 'Giving binding power to distant global agencies erodes democratic consent at home.',
      agreeEx: 'Binding OECD global minimum tax rules and enforceable climate/health treaties.',
      disagreeEx: 'Strictly voluntary bilateral coordination without supranational mandates.',
      note: 'Anchors the Multilateralist pole on global public goods.'
    }
  },
  {
    id: 'soberania_03', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'O país deve preservar política externa totalmente independente, evitando alinhar-se automaticamente às prioridades estratégicas de qualquer superpotência.',
      plain: 'Pergunta se a diplomacia nacional deve conversar com todos os blocos sem seguir ordens ou blocos geopolíticos fixos.',
      analogy: 'É como um comerciante independente que negocia livremente com todos os fornecedores em vez de assinar exclusividade.',
      agree: 'Amplia margem de manobra comercial e diplomática e protege o país de virar peão em disputas entre grandes potências.',
      disagree: 'Recusar alianças estratégicas claras deixa o país isolado e sem garantia mútua de apoio quando surge uma crise grave.',
      agreeEx: 'Política externa independente e não alinhamento ativo na Índia, Brasil e Suíça.',
      disagreeEx: 'Aliança estratégica integrada em blocos formais de segurança (ex.: OTAN).',
      note: 'Separa autonomia diplomática de alinhamento permanente a blocos.'
    },
    en: {
      q: 'Our country should follow an independent foreign policy, avoiding automatic alignment with any superpower bloc.',
      plain: 'Asks whether national diplomacy should stay non-aligned and flexible rather than locking into permanent geopolitical blocs.',
      analogy: 'Like an independent shopkeeper buying fairly from every supplier instead of signing an exclusive lock-in contract.',
      agree: 'Preserves diplomatic and trade flexibility and prevents becoming a pawn in great-power rivalries.',
      disagree: 'Sitting outside formal alliances leaves a nation isolated without allies if an aggressor strikes.',
      agreeEx: 'Strategic multi-alignment traditions in India, Brazil, and Switzerland.',
      disagreeEx: 'Deep collective alignment inside permanent security pacts.',
      note: 'Tests diplomatic non-alignment against permanent bloc integration.'
    }
  },
  {
    id: 'soberania_04', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Integração regional profunda — com mercados comuns, padrões regulatórios harmonizados e livre circulação coordenada — fortalece os países participantes.',
      plain: 'Pergunta se unir países vizinhos em blocos integrados estilo União Europeia traz mais força e estabilidade do que atuar sozinho.',
      analogy: 'É como pequenas oficinas da mesma cidade formarem uma cooperativa regional com padrões únicos para competir no mundo.',
      agree: 'Mercado integrado gera ganhos de escala, paz duradoura entre vizinhos e mais peso conjunto em negociações globais.',
      disagree: 'Blocos integrados impõem burocracia uniforme a países muito diferentes e retiram dos eleitores controle sobre suas próprias regras.',
      agreeEx: 'Mercado Único Europeu e projetos avançados de integração regional.',
      disagreeEx: 'Saída de blocos supranacionais (como o Brexit) para priorizar acordos bilaterais ágeis.',
      note: 'Mede adesão à integração supranacional regional.'
    },
    en: {
      q: 'Deep regional integration—with common markets, shared regulatory standards, and coordinated mobility—makes member nations stronger.',
      plain: 'Asks whether pooling regional market and legal standards in blocs like the EU benefits countries more than going it alone.',
      analogy: 'Like neighboring towns merging transit, safety codes, and trade rules to attract jobs and keep peace.',
      agree: 'Large integrated markets boost prosperity, cement peace among neighbors, and amplify joint global bargaining clout.',
      disagree: 'One-size-fits-all bloc regulations sideline local voters and punish nations with distinct economic needs.',
      agreeEx: 'The European Single Market and deep regional integration frameworks.',
      disagreeEx: 'Withdrawal from supranational blocs (e.g., Brexit) in favor of independent bilateral deals.',
      note: 'Measures support for regional supranational integration.'
    }
  },
  {
    id: 'soberania_05', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Infraestruturas críticas — como energia, telecomunicações, dados públicos e portos — não devem depender do controle de corporações ou governos estrangeiros.',
      plain: 'Pergunta se ativos estratégicos vitais devem ficar sob controle nacional para proteger a independência do país.',
      analogy: 'É como manter o quadro de força e a caixa d’água da própria empresa dentro do terreno, nunca trancados na casa de terceiros.',
      agree: 'Impede sabotagens, cortes de fornecimento ou chantagem geopolítica em momentos de tensão internacional.',
      disagree: 'Fechar infraestrutura a investimentos e tecnologia estrangeiros encarece modernizações e atrasa serviços essenciais.',
      agreeEx: 'Regras de segurança nacional barrando controle estrangeiro de redes 5G, portos e energia.',
      disagreeEx: 'Abertura plena de concessões de infraestrutura a operadores globais sem restrição de origem.',
      note: 'Distingue soberania sobre infraestrutura estratégica de protecionismo tarifário geral.'
    },
    en: {
      q: 'Critical infrastructure—such as power grids, telecom networks, public data, and ports—must never fall under foreign state or corporate control.',
      plain: 'Asks whether strategic utilities and data networks require domestic ownership rules rather than open global bidding.',
      analogy: 'Like keeping your home’s main breaker panel and water shutoff valve inside your own gates.',
      agree: 'Prevents foreign espionage, supply-chain cutoffs, and geopolitical leverage during crises.',
      disagree: 'Barring foreign capital and technology delays vital grid upgrades and raises costs for taxpayers.',
      agreeEx: 'National-security screening blocking foreign control over 5G networks, ports, and utilities.',
      disagreeEx: 'Open non-discriminatory global infrastructure concessions.',
      note: 'Targets strategic infrastructure sovereignty rather than general consumer tariffs.'
    }
  },
  {
    id: 'soberania_06', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Tribunais internacionais como o Tribunal Penal Internacional deveriam ter jurisdição efetiva sobre líderes de qualquer país que cometam crimes graves.',
      plain: 'Pergunta se cortes globais independentes devem poder julgar crimes contra a humanidade em qualquer Estado, sem veto nacional.',
      analogy: 'É como garantir que um juiz externo imparcial possa investigar abusos graves mesmo quando autoridades locais tentam encobrir.',
      agree: 'Rompe a impunidade de governantes que controlam a própria justiça local e protege vítimas indefesas.',
      disagree: 'Cortes internacionais podem ser instrumentalizadas politicamente e violam a soberania de países que não ratificaram sua autoridade.',
      agreeEx: 'Adesão plena ao Estatuto de Roma (TPI) e cortes regionais vinculantes de direitos humanos.',
      disagreeEx: 'Recusa dos EUA, China, Rússia e Índia em submeter seus nacionais à jurisdição do TPI.',
      note: 'Avalia aceitação de jurisdição penal supranacional.'
    },
    en: {
      q: 'International courts such as the International Criminal Court should hold binding jurisdiction over grave abuses regardless of national status.',
      plain: 'Asks whether global tribunals should hold leaders accountable even when domestic governments object.',
      analogy: 'Like letting an independent regional prosecutor step in when powerful local officials block justice at home.',
      agree: 'Prevents impunity for dictators or commanders who control local courts.',
      disagree: 'International courts risk politicized prosecutions against sovereign nations outside domestic voter accountability.',
      agreeEx: 'Full ratification of the Rome Statute (ICC) and binding regional human-rights courts.',
      disagreeEx: 'Sovereign non-participation doctrines keeping nationals strictly under domestic courts.',
      note: 'Measures acceptance of supranational judicial jurisdiction.'
    }
  },
  {
    id: 'soberania_07', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Os recursos públicos devem focar primeiro nas urgências domésticas antes de financiar agências internacionais ou programas no exterior.',
      plain: 'Pergunta se assistência e fundos externos devem ter prioridade muito menor que problemas internos do país.',
      analogy: 'É como consertar o telhado e a fiação da própria casa antes de doar verba para projetos de outros bairros.',
      agree: 'Contribuintes pagam impostos esperando retorno em escolas, hospitais e segurança locais primeiro.',
      disagree: 'Apoiar estabilidade, saúde global e redução da pobreza no exterior previne epidemias, crises migratórias e guerras futuras.',
      agreeEx: 'Cortes em orçamentos de ajuda externa para redirecionamento doméstico.',
      disagreeEx: 'Compromisso de investir 0,7% do PIB em cooperação e ajuda internacional (meta ONU).',
      note: 'Mede prioridade nacional interna sobre cooperação financeira externa.'
    },
    en: {
      q: 'Public tax revenue should focus on urgent domestic priorities before funding international agencies or foreign aid programs.',
      plain: 'Asks whether governments should sharply limit foreign aid until home infrastructure and social needs are met.',
      analogy: 'Like repairing your own leaky roof before contributing money to distant neighborhood improvements.',
      agree: 'Taxpayers fund government first and foremost to solve problems in their own towns and clinics.',
      disagree: 'Cutting international health and stability aid allows pandemics, refugees, and regional collapses to spill across borders.',
      agreeEx: 'Reducing foreign-aid budgets in favor of domestic spending.',
      disagreeEx: 'OECD pledges committing 0.7% of GDP to international development cooperation.',
      note: 'Measures domestic priority over international financial cooperation.'
    }
  },
  {
    id: 'soberania_08', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'O direito internacional moderno depende de os países aceitarem limitar voluntariamente parte da soberania em prol de regras globais previsíveis.',
      plain: 'Pergunta se o respeito a regras multilaterais estáveis vale mais do que preservar liberdade absoluta de ação unilateral.',
      analogy: 'É como motoristas aceitarem regras de trânsito comuns para que todos circulem sem colisões diárias.',
      agree: 'Países médios e pequenos prosperam e ficam mais seguros quando regras comuns impedem o arbítrio das grandes potências.',
      disagree: 'Regras escritas longe do cidadão acabam beneficiando interesses das grandes potências e elites burocráticas globais.',
      agreeEx: 'Doutrina institucionalista multilateral na OMC, ONU e pactos multilaterais.',
      disagreeEx: 'Doutrina soberanista rejeitando restrições multilaterais permanentes.',
      note: 'Fundamento normativo do multilateralismo baseado em regras.'
    },
    en: {
      q: 'A stable global order requires nations to accept shared multilateral limits on unilateral action in exchange for predictable rules.',
      plain: 'Asks whether rules-based international cooperation benefits society more than preserving unfettered national freedom of action.',
      analogy: 'Like every driver following shared traffic rules so everyone reaches their destination faster and more safely.',
      agree: 'Small and medium countries thrive when predictable international laws curb raw great-power bullying.',
      disagree: 'Global rulebooks drafted far from voters tend to lock in the preferences of dominant powers.',
      agreeEx: 'Rules-based multilateralism through international treaties and bodies.',
      disagreeEx: 'Sovereignist realism preserving unilateral freedom of maneuver.',
      note: 'Normative anchor of rules-based multilateralism.'
    }
  },
  {
    id: 'soberania_09', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'O país deve evitar pactos militares permanentes e tratados vinculantes que possam obrigá-lo a adotar sanções ou ações contra sua própria vontade.',
      plain: 'Pergunta se o Estado não deve entrar em pactos automáticos com outros países que amarrem sua decisão soberana.',
      analogy: 'É como recusar ser fiador automático em contrato de vizinhos para nunca responder por dívidas que não assumiu.',
      agree: 'Evita que decisões tomadas em capitais estrangeiras arrastem o país para rupturas comerciais ou crises militares.',
      disagree: 'Sem alianças firmes e compromissos prévios críveis, ninguém acudirá o país se ele sofrer agressão externa.',
      agreeEx: 'Neutralidade perpétua suíça e recusa de pactos militares vinculantes.',
      disagreeEx: 'Alianças de defesa mútua vinculante (como Artigo 5 da OTAN).',
      note: 'Avalia rejeição a compromissos estratégicos automáticos.'
    },
    en: {
      q: 'A nation should avoid permanent military pacts and binding treaties that could compel it to join sanctions or actions against its will.',
      plain: 'Asks whether countries should avoid binding alliances that automatically commit them to partner conflicts or sanctions.',
      analogy: 'Like refusing to co-sign automatic group guarantees so no partner’s crisis drags your household under.',
      agree: 'Prevents foreign capitals from locking the country into unwanted sanctions or distant confrontations.',
      disagree: 'Refusing mutual commitments leaves a country without dependable allies when threats arise.',
      agreeEx: 'Swiss permanent neutrality and non-pact diplomacy.',
      disagreeEx: 'Binding mutual-defense treaty alliances.',
      note: 'Tests rejection of automatic collective commitments.'
    }
  },
  {
    id: 'soberania_10', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Quando um governo pratica graves violações internas de direitos humanos ou genocídio, a comunidade internacional tem o dever de pressionar e intervir diplomaticamente ou por sanções.',
      plain: 'Pergunta se a proteção aos direitos humanos justifica ação e pressão internacional coordenada além da "não ingerência" absoluta.',
      analogy: 'É como a vizinhança acionar proteção ao menor diante de violência grave dentro de uma casa sem se calar por privacidade.',
      agree: 'Soberania estatal não deve servir de escudo para extermínio em massa ou perseguição brutal de populações civis.',
      disagree: 'A chamada "intervenção humanitária" costuma ser aplicada de forma seletiva contra países fracos e deixa caos pior depois.',
      agreeEx: 'Doutrina da Responsabilidade de Proteger (R2P) da ONU e missões de paz sob mandato multilateral.',
      disagreeEx: 'Princípio rígido de não ingerência em assuntos internos de Estados soberanos.',
      note: 'Contrasta Responsabilidade de Proteger multilateral com não ingerência soberanista.'
    },
    en: {
      q: 'When a regime commits mass atrocities or severe human-rights abuses, the international community has a duty to apply coordinated diplomatic pressure and sanctions.',
      plain: 'Asks whether universal human rights outweigh strict state non-interference when grave atrocities occur.',
      analogy: 'Like neighbors stepping in when severe violence breaks out inside a house rather than hiding behind "private property."',
      agree: 'State sovereignty must not act as a shield for mass slaughter or brutal internal repression.',
      disagree: 'Selective "humanitarian interventions" often serve great-power agendas and destabilize entire regions.',
      agreeEx: 'UN Responsibility to Protect (R2P) and multilateral human-rights sanctions.',
      disagreeEx: 'Strict Westphalian non-interference principles.',
      note: 'Contrasts R2P multilateralism with strict non-interference.'
    }
  },
  {
    id: 'soberania_11', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Moeda nacional própria e autonomia do banco central doméstico são vitais; o país não deveria abrir mão da própria moeda em uniões monetárias supranacionais.',
      plain: 'Pergunta se manter moeda e política monetária nacionais independentes importa mais do que integrar moedas regionais.',
      analogy: 'É como manter controle próprio do freio e do acelerador do seu carro em vez de compartilhar um painel único com dez motoristas.',
      agree: 'Permite ajustar juros e câmbio rapidamente à realidade econômica interna em choques regionais.',
      disagree: 'Moedas regionais comuns estáveis reduzem risco cambial, barateiam crédito e ampliam comércio e integração.',
      agreeEx: 'Decisão do Reino Unido, Suécia e Suíça de preservar libra, coroa e franco diante do euro.',
      disagreeEx: 'Adesão plena à Zona do Euro para estabilidade cambial e integração econômica.',
      note: 'Avalia soberania monetária nacional frente à integração cambial.'
    },
    en: {
      q: 'Maintaining an independent national currency and domestic monetary policy is vital; a country should never surrender them to a supranational currency union.',
      plain: 'Asks whether keeping independent currency control matters more than adopting shared regional currencies.',
      analogy: 'Like keeping your own steering wheel and brakes instead of letting a regional committee set one speed for diverse drivers.',
      agree: 'National currencies let policy adjust exchange rates and interest rates to fit local downturns.',
      disagree: 'Shared stable currencies slash exchange fees, anchor low inflation, and deepen trade integration.',
      agreeEx: 'Sweden, Switzerland, and the UK keeping independent currencies outside the Eurozone.',
      disagreeEx: 'Eurozone monetary union pooling currency stability.',
      note: 'Measures monetary sovereignty versus supranational currency pooling.'
    }
  },
  {
    id: 'soberania_12', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Organismos globais como a ONU deveriam passar por reformas para ganhar maior legitimidade representativa e poder real de mediação e paz.',
      plain: 'Pergunta se o caminho certo é fortalecer e democratizar a governança internacional em vez de esvaziá-la.',
      analogy: 'É como modernizar e tornar mais justo o conselho do bairro para que funcione melhor, em vez de fechá-lo.',
      agree: 'Sem instituições globais reformadas e fortes, restará apenas disputa caótica entre blocos armados rivais.',
      disagree: 'Reformar burocracias globais raramente dá certo e apenas concentra mais poder distante dos eleitores nacionais.',
      agreeEx: 'Propostas de reforma do Conselho de Segurança da ONU e fortalecimento do multilateralismo.',
      disagreeEx: 'Ceticismo soberanista e retorno à diplomacia estritamente bilateral.',
      note: 'Mede confiança na reforma multilateral internacional.'
    },
    en: {
      q: 'Global bodies like the United Nations should be reformed to become more representative and gain stronger peace-keeping authority.',
      plain: 'Asks whether the world needs upgraded, more representative multilateral institutions rather than weakening them.',
      analogy: 'Like reforming and broadening a flawed town council so it works fairly, rather than abolishing common meetings altogether.',
      agree: 'Stronger, representative global bodies offer the only reliable alternative to chaotic great-power rivalry.',
      disagree: 'Expanding distant global bureaucracies simply concentrates power further away from voters.',
      agreeEx: 'UN Security Council reform and multilateral governance upgrades.',
      disagreeEx: 'Sovereignist shifts back to strict bilateral diplomacy.',
      note: 'Measures commitment to strengthening global institutions.'
    }
  },
  {
    id: 'soberania_13', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Organizações não governamentais e grupos de lobby financiados do exterior devem enfrentar limites legais estritos para atuar em campanhas eleitorais ou influenciar políticas públicas internas.',
      plain: 'Pergunta se recursos financeiros vindos de outros países em campanhas ou lobby sobre políticas domésticas devem sofrer restrições rígidas por soberania.',
      analogy: 'É como restringir que residentes fora do município financiem propaganda eleitoral ou pressões legislativas na sua cidade.',
      agree: 'Garante que escolhas democráticas nacionais respondam aos eleitores locais, não a doadores ou governos estrangeiros.',
      disagree: 'Regras amplas sobre financiamento externo podem ser usadas para restringir imprensa independente, pesquisa acadêmica e direitos humanos.',
      agreeEx: 'Leis de transparência e restrição a financiamento político estrangeiro (como registros de agentes externos e vedações eleitorais).',
      disagreeEx: 'Livre cooperação e financiamento aberto da sociedade civil transnacional.',
      note: 'Explora equilíbrio entre soberania democrática interna e sociedade civil transnacional.'
    },
    en: {
      q: 'Foreign-funded NGOs and lobbying groups should face strict legal limits on participating in domestic election campaigns or shaping national policymaking.',
      plain: 'Asks whether foreign money backing domestic advocacy and election debates should be strictly capped to guard sovereignty.',
      analogy: 'Like curbing outside-town donors from bankrolling campaign flyers in your municipal election.',
      agree: 'Keeps national lawmaking accountable strictly to domestic citizens rather than external governments or donors.',
      disagree: 'Broad foreign-funding restrictions are frequently abused to stifle independent journalism and civic watchdogs.',
      agreeEx: 'Strict foreign-lobbying disclosure and election-finance bans.',
      disagreeEx: 'Open cross-border philanthropic support for civil society.',
      note: 'Balances domestic electoral sovereignty against transnational civil society.'
    }
  },
  {
    id: 'soberania_14', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Nações democráticas devem construir alianças permanentes de segurança e comércio para defender interesses e normas comuns em escala global.',
      plain: 'Pergunta se atuar permanentemente em blocos de nações aliadas traz mais proteção e influência do que o isolacionismo.',
      analogy: 'É como formar uma rede mútua de vizinhos confiáveis que se ajudam quando qualquer casa sofre ameaça.',
      agree: 'Coordenação contínua multiplica o poder de dissuasão, padroniza tecnologias e fortalece posições diplomáticas.',
      disagree: 'Blocos permanentes polarizam o mundo em campos hostis e sacrificam a flexibilidade de cada país negociar com todos.',
      agreeEx: 'Alianças estruturais integradas na OTAN, UE e pactos multilaterais permanentes.',
      disagreeEx: 'Neutralidade soberana sem blocos permanentes.',
      note: 'Reflete postura multilateral alinhada em coalizões.'
    },
    en: {
      q: 'Countries should build durable multilateral security and regulatory alliances to defend shared norms and stability worldwide.',
      plain: 'Asks whether permanent alliances and joint coalitions secure nations better than independent non-alignment.',
      analogy: 'Like forming a mutual neighborhood safety compact where partners stand together when trouble arrives.',
      agree: 'Standing alliances multiply deterrence, pool intelligence, and anchor predictable global stability.',
      disagree: 'Rigid blocs divide the world into hostile camps and drag members into each other’s disputes.',
      agreeEx: 'Permanent integrated security and trade alliances.',
      disagreeEx: 'Independent non-aligned sovereignty.',
      note: 'Captures preference for durable multilateral coalitions.'
    }
  },
  {
    id: 'soberania_15', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Em última instância, o país deve estar disposto a denunciar tratados internacionais e agir unilateralmente sempre que o interesse nacional vital estiver ameaçado.',
      plain: 'Pergunta se o interesse nacional imediato autoriza romper acordos internacionais quando julgar necessário.',
      analogy: 'É como rasgar um contrato de parceria no instante em que ele deixa de favorecer os interesses da própria família.',
      agree: 'Nenhum povo deve ficar preso para sempre a tratados assinados por governos antigos que hoje prejudicam o país.',
      disagree: 'Descartar tratados unilateralmente destrói a credibilidade diplomática do país e estimula o caos internacional.',
      agreeEx: 'Doutrina soberanista dura de saída unilateral de tratados climáticos, comerciais ou de segurança.',
      disagreeEx: 'Pacta sunt servanda: cumprimento estrito de compromissos internacionais ratificados.',
      note: 'Item de alta intensidade soberanista (nível 5).'
    },
    en: {
      q: 'Ultimately, a nation must be willing to withdraw from international treaties and act unilaterally whenever vital national interests are at stake.',
      plain: 'Asks whether core national self-interest overrides maintaining international treaty obligations.',
      analogy: 'Like tearing up a regional contract immediately whenever sticking to it puts your own household behind.',
      agree: 'Living nations cannot stay permanently shackled to outdated treaties negotiated by past governments.',
      disagree: 'Tearing up treaties destroys diplomatic trust and leaves every nation worse off in an anarchic world.',
      agreeEx: 'Hard sovereignist unilateral withdrawals from international agreements.',
      disagreeEx: 'Strict treaty compliance and predictable multilateralism.',
      note: 'High-intensity Sovereignist calibration item (Level 5).'
    }
  },
  {
    id: 'soberania_16', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'A longo prazo, evoluir para instituições políticas supranacionais mais fortes — até uma governança global federalizada em temas críticos — é desejável.',
      plain: 'Pergunta se caminhar gradualmente rumo a parlamentos ou regras globais comuns em temas-chave é um bom horizonte.',
      analogy: 'É como cidades vizinhas unificarem leis de água, ar e trânsito em uma autoridade metropolitana eleita comum.',
      agree: 'Clima, IA de fronteira, prevenção de pandemias e armas nucleares já não cabem em fronteiras nacionais do século XIX.',
      disagree: 'Concentração de poder em escala planetária ameaça virar tirania distante sem raízes nem controle cidadão real.',
      agreeEx: 'Cosmopolitismo institucional e parlamentos supranacionais estilo Parlamento Europeu ampliado.',
      disagreeEx: 'Preservação estrita do Estado-nação soberano como unidade política máxima.',
      note: 'Item de alta intensidade multilateralista (nível 5).'
    },
    en: {
      q: 'Over the long run, evolving toward stronger supranational governance—even democratic global rules on shared existential issues—is desirable.',
      plain: 'Asks whether Humanity should gradually build stronger cross-border democratic governance rather than keeping strictly separate nation-states.',
      analogy: 'Like neighboring towns pooling air, river, and safety laws under an elected regional authority.',
      agree: 'Climate stability, frontier AI risks, pandemics, and disarmament outgrow 19th-century national boundaries.',
      disagree: 'Centralizing power at planetary scale risks distant bureaucratic control detached from local voters.',
      agreeEx: 'Cosmopolitan institutionalism and strengthened supranational parliaments.',
      disagreeEx: 'Strict preservation of the sovereign nation-state.',
      note: 'High-intensity Multilateralist calibration item (Level 5).'
    }
  },
  {
    id: 'soberania_17', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'Políticas ambientais, tributárias e trabalhistas internas não devem ser moldadas por metas impostas por bancos estrangeiros ou blocos externos.',
      plain: 'Pergunta se um país deve definir seus próprios impostos, leis trabalhistas e normas ambientais sem condicionalidades externas.',
      analogy: 'É como decidir quanto poupar e como organizar o próprio trabalho sem aceitar exigências de credores de fora.',
      agree: 'Cada sociedade conhece seus custos locais e prioridades democráticas melhor do que auditores externos.',
      disagree: 'Padrões coordenados internacionais evitam uma corrida ao fundo em que países destroem salários e florestas para atrair capital.',
      agreeEx: 'Recusa de condicionalidades econômicas ou climáticas de organismos internacionais.',
      disagreeEx: 'Pactos globais coordenados sobre imposto mínimo corporativo, trabalho e desmatamento.',
      note: 'Mede autonomia regulatória doméstica frente a padrões globais coordenados.'
    },
    en: {
      q: 'Domestic tax, labor, and environmental rules should never be dictated by conditions attached by foreign lenders or international blocs.',
      plain: 'Asks whether domestic voters alone should decide internal regulations without external treaty or lender conditions.',
      analogy: 'Like choosing your own household budget rules without outside banks dictating how you manage daily life.',
      agree: 'Local voters know domestic priorities and economic conditions far better than distant international officials.',
      disagree: 'Coordinated global standards stop nations from undercutting wages and environmental rules in a race to the bottom.',
      agreeEx: 'Rejecting external policy conditions from foreign blocs or multilateral lenders.',
      disagreeEx: 'Coordinated global baselines on corporate taxation, labor, and emissions.',
      note: 'Measures domestic regulatory autonomy vs. coordinated global standards.'
    }
  },
  {
    id: 'soberania_18', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'Protocolos multilaterais de compartilhamento obrigatório de dados estratégicos de saúde e clima devem prevalecer sobre restrições nacionais de segurança ou jurisdição doméstica de dados.',
      plain: 'Pergunta se tratados internacionais vinculantes sobre dados epidemiológicos e climáticos devem se sobrepor a reservas legais domésticas de cada Estado.',
      analogy: 'É como exigir que hospitais de todas as cidades reportem surtos para uma rede central compartilhada acima de regras municipais isoladas.',
      agree: 'Respostas rápidas a pandemias e riscos climáticos transfronteiriços exigem padrões obrigatórios sem bloqueios jurisdicionais locais.',
      disagree: 'Impor transferência obrigatória de dados críticos enfraquece a jurisdição nacional e pode expor bases genéticas e estratégicas a potências externas.',
      agreeEx: 'Protocolos globais vinculantes de vigilância sanitária (OMS) e reporte climático internacional.',
      disagreeEx: 'Leis soberanas de localização de dados e revisão nacional caso a caso antes do compartilhamento.',
      note: 'Contrasta governança multilateral vinculante de bens públicos com jurisdição nacional de dados.'
    },
    en: {
      q: 'Binding multilateral sharing of strategic public-health and climate data should take priority over domestic data-jurisdiction rules and national-security restrictions.',
      plain: 'Asks whether enforceable global reporting pacts should override domestic data-sovereignty laws on health and climate monitoring.',
      analogy: 'Like requiring every city hospital to report outbreaks to a unified central network over local privacy or jurisdictional holds.',
      agree: 'Fast global responses to pandemics and cross-border hazards depend on enforceable shared reporting norms.',
      disagree: 'Mandatory external data transfers weaken domestic constitutional control and expose sensitive national health or resource records.',
      agreeEx: 'Binding multilateral health-reporting treaties and climate verification protocols.',
      disagreeEx: 'National data-localization statutes and sovereign security review before data transfer.',
      note: 'Contrasts binding global governance treaties against domestic data sovereignty.'
    }
  },
  {
    id: 'soberania_19', axisId: 'soberania', agreePole: 'LEFT', ctxPt: CTX_SOB_PT.autonomia, ctxEn: CTX_SOB_EN.autonomia,
    pt: {
      q: 'O país deve cooperar amplamente em tratados comerciais e ambientais benéficos, mantendo porém o direito constitucional último do próprio Parlamento de revisar ou recusar regras externas.',
      plain: 'Pergunta se você defende um equilíbrio pragmático: cooperação multilateral ativa, mas preservando a palavra constitucional final do país.',
      analogy: 'É como participar ativamente do clube e seguir suas regras práticas, mantendo o direito de sair ou vetar mudanças que firam seu estatuto.',
      agree: 'Permite colher benefícios da integração internacional sem abdicar da soberania democrática nacional.',
      disagree: 'Soberanistas radicais rejeitam tratados amplos, enquanto federalistas mundiais querem regras externas vinculantes sem veto local.',
      agreeEx: 'Cooperação internacional seletiva com controle parlamentar doméstico (modelo constitucional clássico).',
      disagreeEx: 'Isolacionismo jurídico completo ou entrega total de competências a governos supranacionais.',
      note: 'Item de ponto ideal (unfolding GGUM) calibrado no centro equilibrado.'
    },
    en: {
      q: 'A country should cooperate broadly in helpful trade and environmental pacts while keeping its national Parliament’s final constitutional power to review external rules.',
      plain: 'Asks whether you favor balanced pragmatism: active international treaties paired with domestic democratic oversight.',
      analogy: 'Like joining a neighborhood cooperative to share clear benefits while retaining a final local veto over major rule changes.',
      agree: 'Captures gains from global cooperation without surrendering domestic voter accountability.',
      disagree: 'Strict nationalists distrust broad treaties altogether, while global federalists oppose national vetoes.',
      agreeEx: 'Selective treaty cooperation subject to domestic parliamentary ratification.',
      disagreeEx: 'Complete unilateral isolation or full supranational subordination.',
      note: 'GGUM unfolding item tuned for moderate sovereign cooperation.'
    }
  },
  {
    id: 'soberania_20', axisId: 'soberania', agreePole: 'RIGHT', ctxPt: CTX_SOB_PT.tratados, ctxEn: CTX_SOB_EN.tratados,
    pt: {
      q: 'As regras multilaterais devem ter peso forte em temas realmente transfronteiriços — clima, oceanos e comércio —, deixando cultura, fiscalidade e leis locais sob soberania nacional.',
      plain: 'Pergunta se a governança deve seguir o princípio da subsidiariedade global: acordos vinculantes só no que nenhum país resolve sozinho.',
      analogy: 'É como delegar ao condomínio apenas a manutenção do telhado e do portão comum, mantendo total liberdade dentro de cada apartamento.',
      agree: 'Resolve problemas globais comuns de forma eficaz sem esmagar diferenças nacionais legítimas.',
      disagree: 'Centralistas globais querem normas uniformes amplas; nacionalistas puros rejeitam arbitragem externa mesmo no clima.',
      agreeEx: 'Princípio de subsidiariedade internacional focado em bens comuns globais.',
      disagreeEx: 'Recusa absoluta de metas externas ou unificação legislativa supranacional extensa.',
      note: 'Segundo item de ponto ideal (unfolding GGUM) medindo equilíbrio pragmático.'
    },
    en: {
      q: 'Multilateral rules should apply strongly to genuinely cross-border issues—climate, oceans, and trade—while leaving culture, taxes, and local laws under national sovereignty.',
      plain: 'Asks whether global agreements should focus strictly on borderless shared problems while preserving domestic autonomy everywhere else.',
      analogy: 'Like letting the building board govern shared roofs and water mains while every household runs its own home freely.',
      agree: 'Solves shared global challenges efficiently without crushing distinct national democratic traditions.',
      disagree: 'Global centralizers favor uniform rules broadly, while hard sovereignists reject even climate or ocean arbitration.',
      agreeEx: 'Global subsidiarity limited to genuinely cross-border commons.',
      disagreeEx: 'Complete rejection of binding treaties or sweeping supranational harmonization.',
      note: 'Second GGUM unfolding item anchored near the moderate center.'
    }
  }
]);
