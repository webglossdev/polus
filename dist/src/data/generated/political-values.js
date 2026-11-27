// SPDX-License-Identifier: AGPL-3.0-or-later
export default {
  "pt": [
    {
      "id": "politicos",
      "label": "Política",
      "axes": [
        "estrutura",
        "representacao",
        "poder"
      ],
      "values": [
        {
          "id": "autocracia",
          "name": "Autocracia",
          "description": "Poder concentrado em uma pessoa ou grupo, sem eleições livres nem limites institucionais.",
          "profile": {
            "estrutura": 10,
            "representacao": 8,
            "poder": 85
          }
        },
        {
          "id": "anarquismo",
          "name": "Anarquismo",
          "description": "Sociedade organizada sem governo central, por acordos voluntários e autogestão.",
          "profile": {
            "estrutura": 92,
            "representacao": 85,
            "poder": 6
          }
        },
        {
          "id": "minarquismo",
          "name": "Minarquismo",
          "description": "Poder público reduzido ao mínimo: segurança, justiça e defesa, e mais nada.",
          "profile": {
            "estrutura": 90,
            "representacao": 83,
            "poder": 6,
            "economia": 10
          }
        },
        {
          "id": "democracia",
          "name": "Democracia",
          "description": "Governo escolhido por eleições livres, com direitos garantidos e limites ao poder.",
          "profile": {
            "estrutura": 50,
            "representacao": 85,
            "poder": 40
          }
        },
        {
          "id": "conselhos",
          "name": "Conselhos",
          "description": "Decisões tomadas por conselhos de trabalhadores e comunidades, eleitos de baixo para cima.",
          "profile": {
            "estrutura": 72,
            "representacao": 90,
            "poder": 18,
            "economia": 85
          }
        },
        {
          "id": "monarquismo-absoluto",
          "name": "Monarquismo Absoluto",
          "description": "Um monarca com poder total, herdado e sem limites constitucionais.",
          "profile": {
            "estrutura": 1,
            "representacao": 6,
            "poder": 82,
            "moral": 8
          }
        },
        {
          "id": "monarquismo-constitucional",
          "name": "Monarquismo Constitucional",
          "description": "Um monarca com papel simbólico ou limitado, dentro de uma constituição e de um parlamento.",
          "profile": {
            "estrutura": 31,
            "representacao": 66,
            "poder": 45,
            "moral": 38
          }
        },
        {
          "id": "tecnocracia",
          "name": "Tecnocracia",
          "description": "Decisões conduzidas por especialistas e pelo conhecimento técnico, mais do que por disputas políticas.",
          "profile": {
            "estrutura": 28,
            "representacao": 38,
            "poder": 48,
            "tecnologia": 70
          }
        },
        {
          "id": "federalismo",
          "name": "Federalismo",
          "description": "Poder dividido entre um governo central e regiões com autonomia própria.",
          "profile": {
            "estrutura": 80,
            "representacao": 79,
            "poder": 25
          }
        },
        {
          "id": "confederalismo",
          "name": "Confederalismo",
          "description": "Regiões ou povos soberanos que se unem por um pacto, com um centro fraco.",
          "profile": {
            "estrutura": 88,
            "representacao": 65,
            "poder": 40
          }
        },
        {
          "id": "municipalismo",
          "name": "Municipalismo",
          "description": "As decisões políticas mais importantes ficam nas cidades e nas comunidades locais.",
          "profile": {
            "estrutura": 97,
            "representacao": 75,
            "poder": 29
          }
        },
        {
          "id": "neocameralismo",
          "name": "Neocameralismo",
          "description": "O território administrado como uma empresa, com uma direção que responde a acionistas.",
          "profile": {
            "estrutura": 42,
            "representacao": 5,
            "poder": 66,
            "economia": 16
          }
        },
        {
          "id": "aristocracia",
          "name": "Aristocracia",
          "description": "Governo de uma elite escolhida por nascimento, tradição ou mérito reconhecido.",
          "profile": {
            "estrutura": 21,
            "representacao": 19,
            "poder": 76,
            "moral": 16
          }
        },
        {
          "id": "ditadura-do-proletariado",
          "name": "Ditadura do Proletariado",
          "description": "Poder político exercido de forma centralizada pela classe trabalhadora, para transformar a economia.",
          "profile": {
            "estrutura": 17,
            "representacao": 28,
            "poder": 75,
            "economia": 94
          }
        },
        {
          "id": "comunismo",
          "name": "Comunismo",
          "description": "Sociedade sem classes e com propriedade coletiva, conduzida por um partido ou movimento.",
          "profile": {
            "estrutura": 30,
            "representacao": 43,
            "poder": 66,
            "economia": 91
          }
        },
        {
          "id": "neutralidade-politica",
          "name": "Neutralidade política",
          "description": "Posições variadas, sem um padrão político dominante entre estrutura, representação e poder.",
          "neutral": true,
          "profile": {
            "estrutura": 50,
            "representacao": 50,
            "poder": 50
          }
        },
        {
          "id": "teocracia",
          "name": "Teocracia",
          "description": "Governo conduzido por líderes religiosos ou por leis religiosas.",
          "profile": {
            "estrutura": 11,
            "representacao": 16,
            "poder": 85,
            "religiao": 4
          }
        },
        {
          "id": "democracia-securitaria",
          "name": "Democracia Securitária",
          "description": "Eleições livres combinadas com um poder central forte e ênfase em ordem e segurança.",
          "profile": {
            "estrutura": 30,
            "representacao": 79,
            "poder": 75
          }
        },
        {
          "id": "monarquismo-libertario",
          "name": "Monarquismo Libertário",
          "description": "Defende um monarca ou uma ordem hereditária, com propriedade privada forte e poder público mínimo.",
          "profile": {
            "estrutura": 91,
            "representacao": 44,
            "poder": 9,
            "economia": 8,
            "moral": 22
          }
        },
        {
          "id": "corporacao-governamental",
          "name": "Corporação Governamental",
          "description": "Pequenos territórios governados como empresas de tecnologia, com um executivo forte e sem eleições, competindo por moradores.",
          "profile": {
            "estrutura": 77,
            "representacao": 17,
            "poder": 46,
            "economia": 22,
            "tecnologia": 87
          }
        },
        {
          "id": "federalismo-autoritario",
          "name": "Federalismo autoritário",
          "description": "Poder dividido entre regiões, mas com autoridade forte e pouca liberdade individual em cada nível de governo.",
          "profile": {
            "estrutura": 72,
            "representacao": 28,
            "poder": 74
          }
        },
        {
          "id": "democracia-moderada",
          "name": "Democracia moderada",
          "description": "Governo escolhido em eleições, com participação limitada e atenção à ordem e à estabilidade.",
          "profile": {
            "estrutura": 40,
            "representacao": 68,
            "poder": 55
          }
        },
        {
          "id": "governo-forte",
          "name": "Governo forte",
          "description": "Um governo central forte, com representação limitada e ênfase em segurança e ordem.",
          "profile": {
            "estrutura": 24,
            "representacao": 42,
            "poder": 72
          }
        },
        {
          "id": "democracia-central",
          "name": "Democracia central",
          "description": "Eleições livres e amplas liberdades, com as decisões concentradas em um governo central.",
          "profile": {
            "estrutura": 32,
            "representacao": 85,
            "poder": 24
          }
        },
        {
          "id": "democracia-direta",
          "name": "Democracia direta",
          "description": "Decisões importantes tomadas diretamente pelos cidadãos, por plebiscitos e referendos, com o poder descentralizado.",
          "profile": {
            "estrutura": 78,
            "representacao": 91,
            "poder": 33
          }
        },
        {
          "id": "autoritarismo-desenvolvimentista",
          "name": "Autoritarismo desenvolvimentista",
          "description": "Poder centralizado e fechado à disputa política, usado para dirigir a economia e a modernização do país.",
          "profile": {
            "estrutura": 10,
            "representacao": 26,
            "poder": 82,
            "controle": 80
          }
        },
        {
          "id": "democracia-social",
          "name": "Democracia social",
          "description": "Eleições livres com atenção aos direitos sociais e à redução das desigualdades, com um governo central mais atuante.",
          "profile": {
            "estrutura": 28,
            "representacao": 63,
            "poder": 34
          }
        },
        {
          "id": "autoritarismo-misto",
          "name": "Autoritarismo misto",
          "description": "Autoridade forte e pouca competição política, com o poder dividido entre o centro e as regiões.",
          "profile": {
            "estrutura": 49,
            "representacao": 16,
            "poder": 82
          }
        }
      ]
    },
    {
      "id": "externa",
      "label": "Política externa",
      "axes": [
        "diplomacia",
        "intervencao"
      ],
      "values": [
        {
          "id": "imperialismo",
          "name": "Imperialismo",
          "description": "Expandir a influência ou o controle do país sobre outros territórios e povos, pela força e pela política.",
          "profile": {
            "diplomacia": 91,
            "intervencao": 9
          }
        },
        {
          "id": "expansionismo",
          "name": "Expansionismo",
          "description": "Ampliar o território ou a esfera de influência do país, com forte uso do poder militar.",
          "profile": {
            "diplomacia": 85,
            "intervencao": 18
          }
        },
        {
          "id": "nacionalismo",
          "name": "Nacionalismo",
          "description": "Prioridade aos interesses e à soberania da própria nação, inclusive no comércio com o exterior.",
          "profile": {
            "diplomacia": 71,
            "intervencao": 30,
            "comercio": 77
          }
        },
        {
          "id": "realismo-politico",
          "name": "Realismo Político",
          "description": "As relações entre países são guiadas por interesse e poder, não por ideais.",
          "profile": {
            "diplomacia": 60,
            "intervencao": 42
          }
        },
        {
          "id": "neutralidade-armada",
          "name": "Neutralidade armada",
          "description": "Ficar fora das guerras alheias, mantendo forças armadas fortes para defender o próprio território.",
          "profile": {
            "diplomacia": 70,
            "intervencao": 85
          }
        },
        {
          "id": "neutralidade",
          "name": "Neutralidade",
          "description": "Sem inclinação firme entre força e diplomacia, nem entre atuar no exterior ou ficar de fora.",
          "neutral": true,
          "profile": {
            "diplomacia": 50,
            "intervencao": 50
          }
        },
        {
          "id": "pacifismo",
          "name": "Pacifismo",
          "description": "Recusa a guerra e a força militar como meio, priorizando a paz e a negociação.",
          "profile": {
            "diplomacia": 5,
            "intervencao": 92
          }
        },
        {
          "id": "internacionalismo",
          "name": "Internacionalismo",
          "description": "Cooperação entre países por meio de organismos e acordos comuns, com comércio aberto.",
          "profile": {
            "diplomacia": 15,
            "intervencao": 56,
            "comercio": 21
          }
        },
        {
          "id": "isolacionismo",
          "name": "Isolacionismo",
          "description": "Manter o país afastado de alianças e conflitos externos, e protegido no comércio.",
          "profile": {
            "diplomacia": 40,
            "intervencao": 88,
            "comercio": 80
          }
        },
        {
          "id": "intervencionismo-humanitario",
          "name": "Intervencionismo Humanitário",
          "description": "Atuar no exterior, inclusive com força, para impedir abusos graves e proteger populações.",
          "profile": {
            "diplomacia": 30,
            "intervencao": 28
          }
        },
        {
          "id": "nao-alinhamento",
          "name": "Não alinhamento",
          "description": "Não se aliar a blocos de poder, mantendo uma política externa independente e relações com vários países.",
          "profile": {
            "diplomacia": 48,
            "intervencao": 74
          }
        },
        {
          "id": "nao-intervencionismo",
          "name": "Não intervencionismo",
          "description": "Não interferir em assuntos de outros países, evitando guerras e envolvimentos fora das próprias fronteiras.",
          "profile": {
            "diplomacia": 20,
            "intervencao": 80
          }
        },
        {
          "id": "militarismo",
          "name": "Militarismo",
          "description": "Forças armadas fortes e prioridade ao poder militar na política externa, sem buscar necessariamente expansão.",
          "profile": {
            "diplomacia": 77,
            "intervencao": 45
          }
        },
        {
          "id": "diplomacia-moderada",
          "name": "Diplomacia moderada",
          "description": "Prefere a cooperação entre países, aceitando agir no exterior de forma limitada e negociada.",
          "profile": {
            "diplomacia": 29,
            "intervencao": 59
          }
        },
        {
          "id": "militarismo-defensivo",
          "name": "Militarismo defensivo",
          "description": "Mantém forças armadas fortes para defender o próprio território e os próprios interesses, sem buscar expansão.",
          "profile": {
            "diplomacia": 66,
            "intervencao": 60
          }
        }
      ]
    },
    {
      "id": "economicos",
      "label": "Economia",
      "axes": [
        "economia",
        "controle",
        "comercio"
      ],
      "values": [
        {
          "id": "socialismo-planificado",
          "name": "Socialismo Planificado",
          "description": "Meios de produção públicos ou coletivos, com a economia planejada de forma centralizada.",
          "profile": {
            "economia": 94,
            "controle": 96,
            "comercio": 80
          }
        },
        {
          "id": "socialismo-de-mercado",
          "name": "Socialismo de Mercado",
          "description": "Empresas de propriedade pública ou coletiva competindo em um mercado, com planejamento geral e preços em boa parte livres.",
          "profile": {
            "economia": 78,
            "controle": 70,
            "comercio": 61
          }
        },
        {
          "id": "desenvolvimentismo",
          "name": "Desenvolvimentismo",
          "description": "Investimento e planejamento públicos para industrializar o país, protegendo a indústria nacional enquanto ela cresce.",
          "profile": {
            "economia": 66,
            "controle": 80,
            "comercio": 67
          }
        },
        {
          "id": "geosocialismo",
          "name": "Geosocialismo",
          "description": "A terra e os recursos naturais pertencem a todos, com a renda deles distribuída à coletividade e o comércio aberto.",
          "profile": {
            "economia": 73,
            "controle": 59,
            "comercio": 18
          }
        },
        {
          "id": "liberalismo-social",
          "name": "Liberalismo Social",
          "description": "Mercado como base da economia, com serviços essenciais garantidos a todos e regras para reduzir desigualdades.",
          "profile": {
            "economia": 60,
            "controle": 56,
            "comercio": 40
          }
        },
        {
          "id": "pragmatismo",
          "name": "Pragmatismo",
          "description": "Sem preferência firme entre propriedade pública e privada, planejamento e mercado, proteção e abertura: avalia caso a caso.",
          "neutral": true,
          "profile": {
            "economia": 50,
            "controle": 50,
            "comercio": 50
          }
        },
        {
          "id": "sindicalismo",
          "name": "Sindicalismo",
          "description": "A economia organizada por sindicatos e organizações de trabalhadores, que gerem a produção e negociam em nome de cada setor.",
          "profile": {
            "economia": 93,
            "controle": 83,
            "comercio": 66
          }
        },
        {
          "id": "trabalhismo",
          "name": "Trabalhismo",
          "description": "Defesa dos direitos dos trabalhadores e de uma economia nacional coordenada para garantir emprego e renda.",
          "profile": {
            "economia": 71,
            "controle": 76,
            "comercio": 78
          }
        },
        {
          "id": "social-democracia",
          "name": "Social-democracia",
          "description": "Economia de mercado com forte rede de proteção social, serviços públicos amplos e redistribuição de renda.",
          "profile": {
            "economia": 65,
            "controle": 70,
            "comercio": 51
          }
        },
        {
          "id": "distributismo",
          "name": "Distributismo",
          "description": "Propriedade amplamente distribuída entre famílias e pequenos produtores, em vez de concentrada em grandes empresas ou em um centro único.",
          "profile": {
            "economia": 60,
            "controle": 51,
            "comercio": 73
          }
        },
        {
          "id": "liberalismo",
          "name": "Liberalismo",
          "description": "Propriedade privada e livre concorrência como base da economia, com regras claras e intervenção limitada.",
          "profile": {
            "economia": 29,
            "controle": 25,
            "comercio": 21
          }
        },
        {
          "id": "ordoliberalismo",
          "name": "Ordoliberalismo",
          "description": "Mercado livre dentro de regras firmes que garantem a concorrência e impedem monopólios.",
          "profile": {
            "economia": 41,
            "controle": 40,
            "comercio": 28
          }
        },
        {
          "id": "neoliberalismo",
          "name": "Neoliberalismo",
          "description": "Mercados abertos, privatizações, desregulamentação e disciplina fiscal como caminho para o crescimento.",
          "profile": {
            "economia": 23,
            "controle": 14,
            "comercio": 14
          }
        },
        {
          "id": "liberal-desenvolvimentismo",
          "name": "Liberal-desenvolvimentismo",
          "description": "Mercado e iniciativa privada como motor do crescimento, com apoio pontual do poder público à indústria e à infraestrutura.",
          "profile": {
            "economia": 31,
            "controle": 50,
            "comercio": 28
          }
        },
        {
          "id": "protecionismo",
          "name": "Protecionismo",
          "description": "Proteção da produção nacional contra a concorrência externa, por meio de tarifas, cotas e preferência a produtos do país.",
          "profile": {
            "economia": 72,
            "controle": 85,
            "comercio": 95
          }
        },
        {
          "id": "capitalismo",
          "name": "Capitalismo",
          "description": "Propriedade privada dos meios de produção, busca de lucro e preços definidos pela oferta e pela demanda.",
          "profile": {
            "economia": 19,
            "controle": 19,
            "comercio": 19
          }
        },
        {
          "id": "corporativismo",
          "name": "Corporativismo",
          "description": "Setores econômicos organizados em corporações de patrões e trabalhadores que negociam e coordenam a produção nacional.",
          "profile": {
            "economia": 61,
            "controle": 73,
            "comercio": 78
          }
        },
        {
          "id": "liberalismo-austriaco",
          "name": "Liberalismo Austríaco",
          "description": "Preços e escolhas individuais livres, com propriedade privada forte e o mínimo de interferência na economia.",
          "profile": {
            "economia": 5,
            "controle": 5,
            "comercio": 8
          }
        },
        {
          "id": "georgismo",
          "name": "Georgismo",
          "description": "Propriedade privada do que se produz, mas a renda da terra e dos recursos naturais é cobrada em benefício de todos.",
          "profile": {
            "economia": 56,
            "controle": 31,
            "comercio": 18
          }
        },
        {
          "id": "mercantilismo",
          "name": "Mercantilismo",
          "description": "Riqueza nacional acumulada por exportações, reservas e proteção da produção do país.",
          "profile": {
            "economia": 39,
            "controle": 49,
            "comercio": 79
          }
        },
        {
          "id": "mutualismo",
          "name": "Mutualismo",
          "description": "Troca justa entre produtores, com cooperativas, crédito mútuo e propriedade ligada ao uso e ao trabalho.",
          "profile": {
            "economia": 55,
            "controle": 23,
            "comercio": 36
          }
        },
        {
          "id": "socialismo-internacionalista",
          "name": "Socialismo internacionalista",
          "description": "Propriedade coletiva e planejamento da economia, com cooperação e comércio abertos entre os povos.",
          "profile": {
            "economia": 86,
            "controle": 82,
            "comercio": 35
          }
        },
        {
          "id": "capitalismo-protecionista",
          "name": "Capitalismo protecionista",
          "description": "Propriedade privada e mercado livre dentro do país, com a produção nacional protegida da concorrência externa.",
          "profile": {
            "economia": 28,
            "controle": 35,
            "comercio": 74
          }
        },
        {
          "id": "dirigismo",
          "name": "Dirigismo",
          "description": "Mistura de propriedade privada e coordenação central da economia, com planos nacionais e proteção da produção do país.",
          "profile": {
            "economia": 40,
            "controle": 66,
            "comercio": 72
          }
        },
        {
          "id": "livre-mercado-moderado",
          "name": "Livre mercado moderado",
          "description": "Preços e concorrência definidos pelo mercado, com propriedade mista e abertura moderada ao comércio exterior.",
          "profile": {
            "economia": 40,
            "controle": 20,
            "comercio": 45
          }
        },
        {
          "id": "coletivismo",
          "name": "Coletivismo",
          "description": "Propriedade e decisões econômicas nas mãos da coletividade, com planejamento moderado e comércio aberto.",
          "profile": {
            "economia": 80,
            "controle": 54,
            "comercio": 42
          }
        },
        {
          "id": "liberalismo-pragmatico",
          "name": "Liberalismo pragmático",
          "description": "Mercado como base da economia, com regras e ajustes práticos conforme a situação e abertura comercial moderada.",
          "profile": {
            "economia": 31,
            "controle": 39,
            "comercio": 52
          }
        },
        {
          "id": "libertarianismo-social",
          "name": "Libertarianismo social",
          "description": "Preços livres e comércio muito aberto, com propriedade mista e preocupação com a justiça social.",
          "profile": {
            "economia": 43,
            "controle": 11,
            "comercio": 5
          }
        },
        {
          "id": "liberalismo-nacional",
          "name": "Liberalismo nacional",
          "description": "Mercado livre e propriedade privada, com abertura comercial moderada e prioridade aos interesses da própria nação.",
          "profile": {
            "economia": 14,
            "controle": 13,
            "comercio": 41
          }
        }
      ]
    },
    {
      "id": "imigracao",
      "label": "Imigração",
      "axes": [
        "imigracao"
      ],
      "values": [
        {
          "id": "cosmopolitismo",
          "name": "Cosmopolitismo",
          "description": "Vê a humanidade como uma só comunidade, com fronteiras abertas e livre circulação de pessoas.",
          "profile": {
            "imigracao": 5
          }
        },
        {
          "id": "multiculturalismo",
          "name": "Multiculturalismo",
          "description": "Valoriza a convivência de várias culturas no mesmo país, cada uma mantendo suas tradições.",
          "profile": {
            "imigracao": 18
          }
        },
        {
          "id": "pluralismo",
          "name": "Pluralismo",
          "description": "Aceita a diversidade cultural dentro de regras e valores comuns a todos.",
          "profile": {
            "imigracao": 30
          }
        },
        {
          "id": "integracao-civica",
          "name": "Integração cívica",
          "description": "Quem chega se integra pelas leis, pela língua e pela cidadania, mantendo seus costumes na vida privada.",
          "profile": {
            "imigracao": 40
          }
        },
        {
          "id": "equilibrio-migratorio",
          "name": "Equilíbrio",
          "description": "Sem inclinação firme entre preservar a cultura nacional e acolher a diversidade.",
          "neutral": true,
          "profile": {
            "imigracao": 50
          }
        },
        {
          "id": "integracao-cultural",
          "name": "Integração cultural",
          "description": "Quem chega deve adotar em boa parte a cultura, a língua e os costumes do país.",
          "profile": {
            "imigracao": 62
          }
        },
        {
          "id": "assimilacionismo",
          "name": "Assimilacionismo",
          "description": "Quem chega deve se assimilar por completo à cultura nacional, deixando de lado a de origem.",
          "profile": {
            "imigracao": 75
          }
        },
        {
          "id": "preservacionismo-cultural",
          "name": "Preservacionismo cultural",
          "description": "Prioriza preservar a cultura nacional existente, com limites firmes à imigração.",
          "profile": {
            "imigracao": 86
          }
        },
        {
          "id": "nacionalismo-etnico",
          "name": "Nacionalismo Étnico",
          "description": "A nação é definida por origem e ascendência comuns, e a imigração deve ser fortemente restrita.",
          "profile": {
            "imigracao": 95
          }
        }
      ]
    },
    {
      "id": "sociedade",
      "label": "Sociedade",
      "axes": [
        "moral",
        "religiao"
      ],
      "values": [
        {
          "id": "tradicionalismo-religioso",
          "name": "Tradicionalismo religioso",
          "description": "Defende que a fé e as tradições herdadas sustentam a sociedade e devem orientar costumes e leis.",
          "profile": {
            "moral": 8,
            "religiao": 10
          }
        },
        {
          "id": "tradicionalismo-secular",
          "name": "Tradicionalismo secular",
          "description": "Defende preservar costumes e instituições herdados pelo valor que têm para a sociedade, sem depender da religião.",
          "profile": {
            "moral": 8,
            "religiao": 58
          }
        },
        {
          "id": "tradicionalismo-irreligioso",
          "name": "Tradicionalismo irreligioso",
          "description": "Defende preservar costumes e tradições herdados, e não vê a religião como base moral.",
          "profile": {
            "moral": 8,
            "religiao": 90
          }
        },
        {
          "id": "conservadorismo-religioso",
          "name": "Conservadorismo religioso",
          "description": "Prefere mudanças graduais e cautelosas nos costumes, com a fé como base moral.",
          "profile": {
            "moral": 25,
            "religiao": 20
          }
        },
        {
          "id": "conservadorismo-secular",
          "name": "Conservadorismo secular",
          "description": "Prefere mudanças graduais e cautelosas nos costumes, sem apoio na religião.",
          "profile": {
            "moral": 25,
            "religiao": 58
          }
        },
        {
          "id": "conservadorismo-irreligioso",
          "name": "Conservadorismo irreligioso",
          "description": "Prefere mudanças graduais e cautelosas nos costumes, e não atribui papel à religião.",
          "profile": {
            "moral": 25,
            "religiao": 88
          }
        },
        {
          "id": "conservadorismo-moderado",
          "name": "Conservadorismo moderado",
          "description": "Valoriza costumes e instituições estabelecidos, mas aceita mudanças quando há motivo claro.",
          "profile": {
            "moral": 38,
            "religiao": 50
          }
        },
        {
          "id": "moderado",
          "name": "Moderado",
          "description": "Sem inclinação firme entre tradição e mudança nos costumes, nem entre religião e secularismo.",
          "neutral": true,
          "profile": {
            "moral": 50,
            "religiao": 50
          }
        },
        {
          "id": "moderado-religioso",
          "name": "Moderado religioso",
          "description": "Sem inclinação firme entre tradição e mudança nos costumes, com a fé como parte importante da vida.",
          "profile": {
            "moral": 50,
            "religiao": 12
          }
        },
        {
          "id": "moderado-irreligioso",
          "name": "Moderado irreligioso",
          "description": "Sem inclinação firme entre tradição e mudança nos costumes, e não vê a religião como base moral.",
          "profile": {
            "moral": 50,
            "religiao": 90
          }
        },
        {
          "id": "progressismo-moderado",
          "name": "Progressismo moderado",
          "description": "Apoia mudanças nos costumes e nos direitos individuais de forma gradual e equilibrada.",
          "profile": {
            "moral": 62,
            "religiao": 55
          }
        },
        {
          "id": "progressismo-religioso",
          "name": "Progressismo religioso",
          "description": "Apoia mudanças nos costumes e nos direitos individuais, com a fé como parte da vida e dos valores.",
          "profile": {
            "moral": 75,
            "religiao": 15
          }
        },
        {
          "id": "progressismo",
          "name": "Progressismo",
          "description": "Apoia mudanças nos costumes e a ampliação dos direitos individuais, com religião e vida pública separadas.",
          "profile": {
            "moral": 85,
            "religiao": 68
          }
        },
        {
          "id": "progressismo-irreligioso",
          "name": "Progressismo irreligioso",
          "description": "Apoia mudanças nos costumes e a ampliação dos direitos individuais, e não vê a religião como base moral.",
          "profile": {
            "moral": 88,
            "religiao": 92
          }
        },
        {
          "id": "tradicionalismo-cultural",
          "name": "Tradicionalismo cultural",
          "description": "Defende preservar tradições e costumes herdados, vendo a religião mais como herança cultural do que como fé.",
          "profile": {
            "moral": 18,
            "religiao": 40
          }
        },
        {
          "id": "progressismo-moderado-irreligioso",
          "name": "Progressismo moderado irreligioso",
          "description": "Apoia mudanças graduais nos costumes e nos direitos individuais, e não vê a religião como base moral.",
          "profile": {
            "moral": 68,
            "religiao": 90
          }
        },
        {
          "id": "moderado-secular",
          "name": "Moderado secular",
          "description": "Sem inclinação firme entre tradição e mudança nos costumes, com a religião fora da vida pública.",
          "profile": {
            "moral": 50,
            "religiao": 72
          }
        },
        {
          "id": "conservadorismo-moderado-religioso",
          "name": "Conservadorismo moderado religioso",
          "description": "Valoriza a tradição e a fé como base dos costumes, mas aceita mudanças graduais.",
          "profile": {
            "moral": 43,
            "religiao": 28
          }
        },
        {
          "id": "progressismo-moderado-secular",
          "name": "Progressismo moderado secular",
          "description": "Apoia mudanças graduais nos costumes e nos direitos individuais, com a religião separada da vida pública.",
          "profile": {
            "moral": 69,
            "religiao": 71
          }
        }
      ]
    },
    {
      "id": "tecnologicos",
      "label": "Tecnologia",
      "axes": [
        "tecnologia"
      ],
      "values": [
        {
          "id": "primitivismo",
          "name": "Primitivismo",
          "description": "Rejeita a tecnologia industrial e moderna, defendendo uma vida próxima da natureza e em pequena escala.",
          "profile": {
            "tecnologia": 3
          }
        },
        {
          "id": "naturalismo",
          "name": "Naturalismo",
          "description": "Prefere soluções naturais e uma vida em harmonia com a natureza, usando tecnologia só quando necessária.",
          "profile": {
            "tecnologia": 15
          }
        },
        {
          "id": "ambientalismo",
          "name": "Ambientalismo",
          "description": "Aceita a tecnologia desde que limitada pela proteção do meio ambiente.",
          "profile": {
            "tecnologia": 28
          }
        },
        {
          "id": "cautela-tecnologica",
          "name": "Cautela tecnológica",
          "description": "Aceita novas tecnologias, mas com cautela, regras e atenção aos riscos.",
          "profile": {
            "tecnologia": 38
          }
        },
        {
          "id": "equilibrio-tecnologico",
          "name": "Equilíbrio tecnológico",
          "description": "Sem inclinação firme entre confiar mais na tecnologia ou mais na natureza.",
          "neutral": true,
          "profile": {
            "tecnologia": 50
          }
        },
        {
          "id": "modernismo-tecnologico",
          "name": "Modernismo tecnológico",
          "description": "A tecnologia é o caminho para melhorar a vida e resolver problemas coletivos.",
          "profile": {
            "tecnologia": 68
          }
        },
        {
          "id": "industrialismo",
          "name": "Industrialismo",
          "description": "Valoriza a indústria e a produção em larga escala como base do progresso.",
          "profile": {
            "tecnologia": 77
          }
        },
        {
          "id": "otimismo-tecnologico",
          "name": "Otimismo tecnológico",
          "description": "Confia que a tecnologia resolverá a maior parte dos problemas humanos e ambientais.",
          "profile": {
            "tecnologia": 83
          }
        },
        {
          "id": "futurismo",
          "name": "Futurismo",
          "description": "Orienta a sociedade ao futuro, priorizando inovação e mudança tecnológica rápida.",
          "profile": {
            "tecnologia": 91
          }
        },
        {
          "id": "aceleracionismo",
          "name": "Aceleracionismo",
          "description": "Defende acelerar o avanço tecnológico ao máximo, mesmo que transforme a sociedade profundamente.",
          "profile": {
            "tecnologia": 97
          }
        }
      ]
    }
  ],
  "en": [
    {
      "id": "economicos",
      "label": "Economy"
    },
    {
      "id": "socialismo-planificado",
      "name": "Planned Socialism",
      "description": "Publicly or collectively owned means of production, with the economy planned centrally."
    },
    {
      "id": "socialismo-de-mercado",
      "name": "Market Socialism",
      "description": "Publicly or collectively owned firms competing in a market, with overall planning and largely free prices."
    },
    {
      "id": "desenvolvimentismo",
      "name": "Developmentalism",
      "description": "Public investment and planning to industrialize the country, protecting domestic industry while it grows."
    },
    {
      "id": "geosocialismo",
      "name": "Geosocialism",
      "description": "Land and natural resources belong to everyone, with their rent shared by the community and trade left open."
    },
    {
      "id": "liberalismo-social",
      "name": "Social Liberalism",
      "description": "A market-based economy, with essential services guaranteed to all and rules that reduce inequality."
    },
    {
      "id": "pragmatismo",
      "name": "Pragmatism",
      "description": "No firm preference between public and private ownership, planning and markets, protection and openness: judges case by case."
    },
    {
      "id": "sindicalismo",
      "name": "Syndicalism",
      "description": "An economy organized by trade unions and workers' organizations, which run production and bargain for each sector."
    },
    {
      "id": "trabalhismo",
      "name": "Laborism",
      "description": "Defense of workers' rights and a coordinated national economy that secures jobs and income."
    },
    {
      "id": "social-democracia",
      "name": "Social Democracy",
      "description": "A market economy with a strong social safety net, broad public services and income redistribution."
    },
    {
      "id": "distributismo",
      "name": "Distributism",
      "description": "Property widely spread among families and small producers, rather than concentrated in large firms or a single center."
    },
    {
      "id": "liberalismo",
      "name": "Liberalism",
      "description": "Private property and free competition as the base of the economy, with clear rules and limited intervention."
    },
    {
      "id": "ordoliberalismo",
      "name": "Ordoliberalism",
      "description": "A free market within firm rules that protect competition and prevent monopolies."
    },
    {
      "id": "neoliberalismo",
      "name": "Neoliberalism",
      "description": "Open markets, privatization, deregulation and fiscal discipline as the path to growth."
    },
    {
      "id": "liberal-desenvolvimentismo",
      "name": "Liberal Developmentalism",
      "description": "Markets and private initiative drive growth, with targeted public support for industry and infrastructure."
    },
    {
      "id": "protecionismo",
      "name": "Protectionism",
      "description": "Shielding domestic production from foreign competition through tariffs, quotas and preference for national goods."
    },
    {
      "id": "capitalismo",
      "name": "Capitalism",
      "description": "Private ownership of the means of production, profit-seeking and prices set by supply and demand."
    },
    {
      "id": "corporativismo",
      "name": "Corporatism",
      "description": "Economic sectors organized into corporations of employers and workers that negotiate and coordinate national production."
    },
    {
      "id": "liberalismo-austriaco",
      "name": "Austrian Liberalism",
      "description": "Free prices and individual choice, with strong private property and minimal interference in the economy."
    },
    {
      "id": "georgismo",
      "name": "Georgism",
      "description": "Private ownership of what people produce, while the rent from land and natural resources is collected for everyone's benefit."
    },
    {
      "id": "mercantilismo",
      "name": "Mercantilism",
      "description": "National wealth built through exports, reserves and protection of domestic production."
    },
    {
      "id": "mutualismo",
      "name": "Mutualism",
      "description": "Fair exchange among producers, with cooperatives, mutual credit and property tied to use and labor."
    },
    {
      "id": "sociedade",
      "label": "Society"
    },
    {
      "id": "tradicionalismo-religioso",
      "name": "Religious Traditionalism",
      "description": "Holds that faith and inherited traditions hold society together and should guide customs and laws."
    },
    {
      "id": "tradicionalismo-secular",
      "name": "Secular Traditionalism",
      "description": "Defends preserving inherited customs and institutions for the value they give society, without relying on religion."
    },
    {
      "id": "tradicionalismo-irreligioso",
      "name": "Irreligious Traditionalism",
      "description": "Defends preserving inherited customs and traditions, and does not see religion as a moral foundation."
    },
    {
      "id": "conservadorismo-religioso",
      "name": "Religious Conservatism",
      "description": "Prefers gradual, cautious change in customs, with faith as the moral base."
    },
    {
      "id": "conservadorismo-secular",
      "name": "Secular Conservatism",
      "description": "Prefers gradual, cautious change in customs, without leaning on religion."
    },
    {
      "id": "conservadorismo-irreligioso",
      "name": "Irreligious Conservatism",
      "description": "Prefers gradual, cautious change in customs, and gives religion no role."
    },
    {
      "id": "conservadorismo-moderado",
      "name": "Moderate Conservatism",
      "description": "Values established customs and institutions, but accepts change when there is a clear reason."
    },
    {
      "id": "moderado",
      "name": "Moderate",
      "description": "No firm lean between tradition and change in customs, nor between religion and secularism."
    },
    {
      "id": "progressismo-moderado",
      "name": "Moderate Progressivism",
      "description": "Supports change in customs and individual rights, gradually and with balance."
    },
    {
      "id": "progressismo-religioso",
      "name": "Religious Progressivism",
      "description": "Supports change in customs and individual rights, with faith as part of life and values."
    },
    {
      "id": "progressismo",
      "name": "Progressivism",
      "description": "Supports change in customs and broader individual rights, with religion and public life kept separate."
    },
    {
      "id": "progressismo-irreligioso",
      "name": "Irreligious Progressivism",
      "description": "Supports change in customs and broader individual rights, and does not see religion as a moral foundation."
    },
    {
      "id": "moderado-religioso",
      "name": "Religious Moderate",
      "description": "No firm lean between tradition and change in customs, with faith as an important part of life."
    },
    {
      "id": "moderado-irreligioso",
      "name": "Irreligious Moderate",
      "description": "No firm lean between tradition and change in customs, and does not see religion as a moral foundation."
    },
    {
      "id": "politicos",
      "label": "Politics"
    },
    {
      "id": "autocracia",
      "name": "Autocracy",
      "description": "Power concentrated in one person or group, without free elections or institutional limits."
    },
    {
      "id": "anarquismo",
      "name": "Anarchism",
      "description": "Society organized without a central government, through voluntary agreements and self-management."
    },
    {
      "id": "minarquismo",
      "name": "Minarchism",
      "description": "Public power reduced to the minimum: security, justice and defense, and nothing more."
    },
    {
      "id": "democracia",
      "name": "Democracy",
      "description": "Government chosen by free elections, with guaranteed rights and limits on power."
    },
    {
      "id": "conselhos",
      "name": "Councils",
      "description": "Decisions made by councils of workers and communities, elected from the bottom up."
    },
    {
      "id": "monarquismo-absoluto",
      "name": "Absolute Monarchism",
      "description": "A monarch with total, inherited power and no constitutional limits."
    },
    {
      "id": "monarquismo-constitucional",
      "name": "Constitutional Monarchism",
      "description": "A monarch with a symbolic or limited role, within a constitution and a parliament."
    },
    {
      "id": "tecnocracia",
      "name": "Technocracy",
      "description": "Decisions led by experts and technical knowledge rather than political contests."
    },
    {
      "id": "federalismo",
      "name": "Federalism",
      "description": "Power divided between a central government and self-governing regions."
    },
    {
      "id": "confederalismo",
      "name": "Confederalism",
      "description": "Sovereign regions or peoples joined by a pact, with a weak center."
    },
    {
      "id": "municipalismo",
      "name": "Municipalism",
      "description": "The most important political decisions rest with cities and local communities."
    },
    {
      "id": "neocameralismo",
      "name": "Neocameralism",
      "description": "Territory run like a company, with a board answerable to shareholders."
    },
    {
      "id": "aristocracia",
      "name": "Aristocracy",
      "description": "Rule by an elite chosen by birth, tradition or recognized merit."
    },
    {
      "id": "ditadura-do-proletariado",
      "name": "Dictatorship of the Proletariat",
      "description": "Political power held in a centralized way by the working class, to transform the economy."
    },
    {
      "id": "comunismo",
      "name": "Communism",
      "description": "A classless society with collective ownership, led by a party or movement."
    },
    {
      "id": "neutralidade-politica",
      "name": "Political Neutrality",
      "description": "Mixed positions, with no dominant political pattern across structure, representation and power."
    },
    {
      "id": "teocracia",
      "name": "Theocracy",
      "description": "Government run by religious leaders or religious law."
    },
    {
      "id": "democracia-securitaria",
      "name": "Security Democracy",
      "description": "Free elections combined with a strong central power and an emphasis on order and security."
    },
    {
      "id": "monarquismo-libertario",
      "name": "Libertarian Monarchism",
      "description": "Favors a monarch or hereditary order, with strong private property and minimal public power."
    },
    {
      "id": "corporacao-governamental",
      "name": "Government Corporation",
      "description": "Small territories run like technology companies, with a strong executive and no elections, competing for residents."
    },
    {
      "id": "externa",
      "label": "Foreign policy"
    },
    {
      "id": "imperialismo",
      "name": "Imperialism",
      "description": "Expanding the country's influence or control over other territories and peoples, by force and by politics."
    },
    {
      "id": "expansionismo",
      "name": "Expansionism",
      "description": "Widening the country's territory or sphere of influence, with heavy use of military power."
    },
    {
      "id": "nacionalismo",
      "name": "Nationalism",
      "description": "Priority to the interests and sovereignty of one's own nation, including in trade with other countries."
    },
    {
      "id": "realismo-politico",
      "name": "Political Realism",
      "description": "Relations between countries are guided by interest and power, not by ideals."
    },
    {
      "id": "neutralidade-armada",
      "name": "Armed Neutrality",
      "description": "Staying out of other people's wars while keeping strong armed forces to defend one's own territory."
    },
    {
      "id": "neutralidade",
      "name": "Neutrality",
      "description": "No firm lean between force and diplomacy, nor between acting abroad or staying out."
    },
    {
      "id": "pacifismo",
      "name": "Pacifism",
      "description": "Rejects war and military force as a means, putting peace and negotiation first."
    },
    {
      "id": "internacionalismo",
      "name": "Internationalism",
      "description": "Cooperation among countries through shared institutions and agreements, with open trade."
    },
    {
      "id": "isolacionismo",
      "name": "Isolationism",
      "description": "Keeping the country out of foreign alliances and conflicts, and protected in trade."
    },
    {
      "id": "intervencionismo-humanitario",
      "name": "Humanitarian Interventionism",
      "description": "Acting abroad, including with force, to stop serious abuses and protect populations."
    },
    {
      "id": "tecnologicos",
      "label": "Technology"
    },
    {
      "id": "primitivismo",
      "name": "Primitivism",
      "description": "Rejects industrial and modern technology, favoring a life close to nature and on a small scale."
    },
    {
      "id": "naturalismo",
      "name": "Naturalism",
      "description": "Prefers natural solutions and a life in harmony with nature, using technology only when needed."
    },
    {
      "id": "ambientalismo",
      "name": "Environmentalism",
      "description": "Accepts technology as long as it is limited by environmental protection."
    },
    {
      "id": "cautela-tecnologica",
      "name": "Technological Caution",
      "description": "Accepts new technologies, but with caution, rules and attention to risks."
    },
    {
      "id": "equilibrio-tecnologico",
      "name": "Technological Balance",
      "description": "No firm lean between trusting technology more or nature more."
    },
    {
      "id": "modernismo-tecnologico",
      "name": "Technological Modernism",
      "description": "Technology is the way to improve life and solve collective problems."
    },
    {
      "id": "industrialismo",
      "name": "Industrialism",
      "description": "Values industry and large-scale production as the basis of progress."
    },
    {
      "id": "otimismo-tecnologico",
      "name": "Technological Optimism",
      "description": "Trusts that technology will solve most human and environmental problems."
    },
    {
      "id": "futurismo",
      "name": "Futurism",
      "description": "Orients society toward the future, prioritizing innovation and fast technological change."
    },
    {
      "id": "aceleracionismo",
      "name": "Accelerationism",
      "description": "Advocates speeding up technological advance as much as possible, even if it deeply transforms society."
    },
    {
      "id": "imigracao",
      "label": "Immigration"
    },
    {
      "id": "cosmopolitismo",
      "name": "Cosmopolitanism",
      "description": "Sees humanity as one community, with open borders and free movement of people."
    },
    {
      "id": "multiculturalismo",
      "name": "Multiculturalism",
      "description": "Values several cultures living in the same country, each keeping its own traditions."
    },
    {
      "id": "pluralismo",
      "name": "Pluralism",
      "description": "Accepts cultural diversity within rules and values shared by all."
    },
    {
      "id": "integracao-civica",
      "name": "Civic Integration",
      "description": "Newcomers integrate through law, language and citizenship, while keeping their customs in private life."
    },
    {
      "id": "equilibrio-migratorio",
      "name": "Balance",
      "description": "No firm lean between preserving the national culture and welcoming diversity."
    },
    {
      "id": "integracao-cultural",
      "name": "Cultural Integration",
      "description": "Newcomers should largely adopt the country's culture, language and customs."
    },
    {
      "id": "assimilacionismo",
      "name": "Assimilationism",
      "description": "Newcomers should fully assimilate into the national culture, leaving their original one behind."
    },
    {
      "id": "preservacionismo-cultural",
      "name": "Cultural Preservationism",
      "description": "Prioritizes preserving the existing national culture, with firm limits on immigration."
    },
    {
      "id": "nacionalismo-etnico",
      "name": "Ethnic Nationalism",
      "description": "The nation is defined by common origin and ancestry, and immigration should be tightly restricted."
    },
    {
      "id": "federalismo-autoritario",
      "name": "Authoritarian Federalism",
      "description": "Power divided among regions, but with strong authority and little individual freedom at every level of government."
    },
    {
      "id": "democracia-moderada",
      "name": "Moderate Democracy",
      "description": "Government chosen in elections, with limited participation and attention to order and stability."
    },
    {
      "id": "governo-forte",
      "name": "Strong Government",
      "description": "A strong central government, with limited representation and an emphasis on security and order."
    },
    {
      "id": "democracia-central",
      "name": "Central Democracy",
      "description": "Free elections and broad freedoms, with decisions concentrated in a central government."
    },
    {
      "id": "socialismo-internacionalista",
      "name": "Internationalist Socialism",
      "description": "Collective ownership and economic planning, with cooperation and open trade among peoples."
    },
    {
      "id": "capitalismo-protecionista",
      "name": "Protectionist Capitalism",
      "description": "Private ownership and free markets at home, with national production shielded from foreign competition."
    },
    {
      "id": "dirigismo",
      "name": "Dirigisme",
      "description": "A mix of private ownership and central coordination of the economy, with national plans and protection of domestic production."
    },
    {
      "id": "tradicionalismo-cultural",
      "name": "Cultural Traditionalism",
      "description": "Defends preserving inherited traditions and customs, seeing religion more as cultural heritage than as faith."
    },
    {
      "id": "progressismo-moderado-irreligioso",
      "name": "Irreligious Moderate Progressivism",
      "description": "Supports gradual change in customs and individual rights, and does not see religion as a moral foundation."
    },
    {
      "id": "moderado-secular",
      "name": "Secular Moderate",
      "description": "No firm lean between tradition and change in customs, keeping religion out of public life."
    },
    {
      "id": "nao-alinhamento",
      "name": "Non-Alignment",
      "description": "Staying out of power blocs, keeping an independent foreign policy and relations with many countries."
    },
    {
      "id": "nao-intervencionismo",
      "name": "Non-Interventionism",
      "description": "Not interfering in other countries' affairs, avoiding wars and involvements beyond one's own borders."
    },
    {
      "id": "militarismo",
      "name": "Militarism",
      "description": "Strong armed forces and priority to military power in foreign policy, without necessarily seeking expansion."
    },
    {
      "id": "democracia-direta",
      "name": "Direct Democracy",
      "description": "Important decisions made directly by citizens through plebiscites and referendums, with power decentralized."
    },
    {
      "id": "livre-mercado-moderado",
      "name": "Moderate Free Market",
      "description": "Prices and competition set by the market, with mixed ownership and moderate openness to foreign trade."
    },
    {
      "id": "coletivismo",
      "name": "Collectivism",
      "description": "Economic ownership and decisions in the hands of the community, with moderate planning and open trade."
    },
    {
      "id": "liberalismo-pragmatico",
      "name": "Pragmatic Liberalism",
      "description": "The market as the base of the economy, with practical rules and adjustments as circumstances require, and moderate trade openness."
    },
    {
      "id": "libertarianismo-social",
      "name": "Social Libertarianism",
      "description": "Free prices and very open trade, with mixed ownership and concern for social justice."
    },
    {
      "id": "liberalismo-nacional",
      "name": "National Liberalism",
      "description": "Free markets and private property, with moderate trade openness and priority to the nation's own interests."
    },
    {
      "id": "diplomacia-moderada",
      "name": "Moderate Diplomacy",
      "description": "Prefers cooperation among countries, accepting limited, negotiated action abroad."
    },
    {
      "id": "militarismo-defensivo",
      "name": "Defensive Militarism",
      "description": "Keeps strong armed forces to defend its own territory and interests, without seeking expansion."
    },
    {
      "id": "conservadorismo-moderado-religioso",
      "name": "Religious Moderate Conservatism",
      "description": "Values tradition and faith as the base of customs, but accepts gradual change."
    },
    {
      "id": "progressismo-moderado-secular",
      "name": "Secular Moderate Progressivism",
      "description": "Supports gradual change in customs and individual rights, with religion kept separate from public life."
    },
    {
      "id": "autoritarismo-desenvolvimentista",
      "name": "Developmentalist Authoritarianism",
      "description": "Centralized power, closed to political competition, used to direct the economy and the country's modernization."
    },
    {
      "id": "democracia-social",
      "name": "Social Democracy",
      "description": "Free elections with attention to social rights and reducing inequality, with a more active central government."
    },
    {
      "id": "autoritarismo-misto",
      "name": "Mixed Authoritarianism",
      "description": "Strong authority and little political competition, with power shared between the center and the regions."
    }
  ]
};
