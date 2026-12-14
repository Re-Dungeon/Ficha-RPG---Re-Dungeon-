const IDS_ESTRUTURAS_REFINO = [
  'pele',
  'musculos',
  'ossos',
  'tendoes',
  'orgaos',
  'sangue',
];

export const PONTOS_CORPO_IMORTAL_INICIAIS = 1;
export const VERSAO_PCI = 1;
export const TIPOS_PCI = [
  { id: 'geral', nome: 'PCI Geral' },
  { id: 'refinoCorporal', nome: 'Refino Corporal' },
  { id: 'dantian', nome: 'Dantian' },
  { id: 'meridianos', nome: 'Meridianos' },
  { id: 'marEspiritual', nome: 'Mar Espiritual' },
];
export const SISTEMAS_PCI = TIPOS_PCI.filter(tipo => tipo.id !== 'geral').map(tipo => tipo.id);
export const NIVEL_MAXIMO_REFINO_CORPORAL = 6;
export const PROGRESSO_MAXIMO_REFINO_CORPORAL =
  IDS_ESTRUTURAS_REFINO.length * NIVEL_MAXIMO_REFINO_CORPORAL;
export const NIVEL_MAXIMO_DANTIAN = 8;
export const NIVEL_MAXIMO_MAR_ESPIRITUAL = 12;
export const IDS_CAMINHOS_MERIDIANOS = ['absorcao', 'circulacao', 'distribuicao'];
export const NIVEIS_MAXIMOS_MERIDIANOS = {
  absorcao: 7,
  circulacao: 21,
  distribuicao: 7,
};
export const PROGRESSO_MAXIMO_MERIDIANOS = Object.values(
  NIVEIS_MAXIMOS_MERIDIANOS,
).reduce((total, nivel) => total + nivel, 0);

const bonusExpCultivo = () => ({
  id: 'expCultivo',
  tipo: 'consultivo',
  nome: 'EXP de Cultivo',
  valor: 0.5,
  percentual: true,
});
const bonusConsultivo = (id, nome, valor) => ({
  id,
  tipo: 'consultivo',
  nome,
  valor,
  percentual: true,
});
const bonusAutomatico = (id, nome, valor, grupo, atributo, percentual = false) => ({
  id,
  tipo: 'automatico',
  nome,
  valor,
  grupo,
  atributo,
  percentual,
});

export const BONUS_NIVEIS_MERIDIANOS = {
  absorcao: [
    [bonusExpCultivo()],
    [bonusExpCultivo(), bonusAutomatico('energia', 'Energia Máxima', 5, 'status', 'energia')],
    [
      bonusExpCultivo(),
      bonusConsultivo('recuperacaoEnergia', 'Recuperação de Energia', 10),
    ],
    [bonusExpCultivo(), bonusAutomatico('energia', 'Energia Máxima', 10, 'status', 'energia')],
    [bonusExpCultivo()],
    [bonusExpCultivo(), bonusAutomatico('energia', 'Energia Máxima', 15, 'status', 'energia')],
    [
      bonusExpCultivo(),
      bonusConsultivo('recuperacaoEnergia', 'Recuperação de Energia', 15),
    ],
  ],
  circulacao: [
    [bonusAutomatico('fadiga', 'Fadiga Máxima', 5, 'status', 'fadiga')],
    [bonusAutomatico('reacao', 'Reação', 1, 'secundarios', 'reacao')],
    [bonusAutomatico('evasao', 'Evasão', 1, 'secundarios', 'evasao')],
    [bonusAutomatico('energia', 'Energia Máxima', 5, 'status', 'energia')],
    [bonusExpCultivo()],
    [bonusConsultivo('consumoEnergia', 'Consumo de Energia', -5)],
    [bonusAutomatico('reacao', 'Reação', 1, 'secundarios', 'reacao')],
    [bonusAutomatico('fadiga', 'Fadiga Máxima', 10, 'status', 'fadiga')],
    [bonusAutomatico('evasao', 'Evasão', 1, 'secundarios', 'evasao')],
    [bonusExpCultivo()],
    [bonusExpCultivo()],
    [bonusAutomatico('fadiga', 'Fadiga Máxima', 15, 'status', 'fadiga')],
    [bonusConsultivo('consumoEnergia', 'Consumo de Energia', -10)],
    [bonusAutomatico('evasao', 'Evasão', 1, 'secundarios', 'evasao')],
    [bonusAutomatico('energia', 'Energia Máxima', 15, 'status', 'energia')],
    [bonusExpCultivo()],
    [bonusAutomatico('fadiga', 'Fadiga Máxima', 20, 'status', 'fadiga')],
    [bonusExpCultivo()],
    [bonusExpCultivo()],
    [bonusConsultivo('consumoEnergia', 'Consumo de Energia', -15)],
    [
      bonusAutomatico('reacao', 'Reação', 1, 'secundarios', 'reacao'),
      bonusExpCultivo(),
    ],
  ],
  distribuicao: [
    [bonusAutomatico('ataque', 'Ataque', 3, 'secundarios', 'ataque')],
    [bonusAutomatico('precisao', 'Precisão', 1, 'secundarios', 'precisao')],
    [bonusAutomatico('precisao', 'Precisão', 1, 'secundarios', 'precisao')],
    [bonusAutomatico('ataque', 'Ataque', 5, 'secundarios', 'ataque')],
    [bonusAutomatico('precisao', 'Precisão', 1, 'secundarios', 'precisao')],
    [
      bonusAutomatico('prontidao', 'Prontidão', 20, 'secundarios', 'prontidao', true),
    ],
    [bonusAutomatico('ataque', 'Ataque', 11, 'secundarios', 'ataque')],
  ],
};

export const BONUS_NIVEIS_REFINO_CORPORAL = {
  pele: { grupo: 'secundarios', atributo: 'defesa', nome: 'Defesa', valores: [7, 11, 15, 19, 23, 27] },
  musculos: { grupo: 'primarios', atributo: 'forca', nome: 'Força', valores: [5, 8, 11, 14, 17, 20] },
  ossos: { grupo: 'primarios', atributo: 'vitalidade', nome: 'Vitalidade', valores: [5, 8, 11, 14, 17, 20] },
  tendoes: { grupo: 'primarios', atributo: 'agilidade', nome: 'Agilidade', valores: [5, 8, 11, 14, 17, 20] },
  orgaos: { grupo: 'status', atributo: 'fadiga', nome: 'Fadiga Máxima', valores: [15, 25, 35, 45, 60, 70] },
  sangue: { grupo: 'status', atributo: 'hp', nome: 'Saúde Máxima', valores: [15, 25, 35, 45, 60, 70] },
};
export const MARCOS_REFINO_CORPORAL = [
  {
    progresso: 6,
    nome: 'Corpo Temperado',
    descricao: 'O corpo ganha uma base firme para suportar os desafios do cultivo.',
    beneficios: [
      {
        grupo: 'status',
        atributo: 'hp',
        percentual: 5,
        texto: '+5% de Saúde Máxima',
      },
      {
        grupo: 'secundarios',
        atributo: 'defesa',
        percentual: 5,
        texto: '+5% de Defesa',
      },
    ],
  },
  {
    progresso: 18,
    nome: 'Corpo Transcendente',
    descricao: 'O corpo aprimorado converte sua estrutura em potência física superior.',
    beneficios: [
      {
        grupo: 'primarios',
        atributo: 'forca',
        percentual: 10,
        texto: '+10% de Força',
      },
      {
        grupo: 'primarios',
        atributo: 'vitalidade',
        percentual: 10,
        texto: '+10% de Vitalidade',
      },
      {
        grupo: 'primarios',
        atributo: 'agilidade',
        percentual: 10,
        texto: '+10% de Agilidade',
      },
    ],
  },
  {
    progresso: 36,
    nome: 'Corpo Imortal',
    descricao: 'A constituição alcança seu ápice em Saúde, Defesa e Fadiga máximas.',
    beneficios: [
      {
        grupo: 'status',
        atributo: 'hp',
        percentual: 15,
        texto: '+15% de Saúde Máxima',
      },
      {
        grupo: 'secundarios',
        atributo: 'defesa',
        percentual: 10,
        texto: '+10% de Defesa',
      },
      {
        grupo: 'status',
        atributo: 'fadiga',
        percentual: 10,
        texto: '+10% de Fadiga Máxima',
      },
    ],
  },
];
export const NIVEIS_DANTIAN = [
  {
    nome: 'Abertura do Dantian',
    descricao: 'Estabelecimento do núcleo energético.',
    beneficios: [
      {
        id: 'energia-maxima',
        tipo: 'automatico',
        nome: 'Energia Máxima',
        texto: '+10% de Energia Máxima',
        grupo: 'status',
        atributo: 'energia',
        percentual: 10,
      },
    ],
  },
  {
    nome: 'Expansão Espiritual',
    descricao: 'Ampliação da capacidade de armazenamento de Energia.',
    beneficios: [
      {
        id: 'energia-maxima',
        tipo: 'automatico',
        nome: 'Energia Máxima',
        texto: '+15% de Energia Máxima',
        grupo: 'status',
        atributo: 'energia',
        percentual: 15,
      },
    ],
  },
  {
    nome: 'Purificação do Qi',
    descricao: 'Aprimoramento consultivo da recuperação de Energia.',
    beneficios: [
      {
        id: 'recuperacao-energia',
        tipo: 'consultivo',
        nome: 'Recuperação de Energia',
        texto: '+10% de recuperação de Energia',
        descricao: 'Efeito consultivo; não altera automaticamente a ficha.',
      },
    ],
  },
  {
    nome: 'Condensação Espiritual',
    descricao: 'Aumento da densidade energética.',
    beneficios: [
      {
        id: 'ataque',
        tipo: 'automatico',
        nome: 'Ataque',
        texto: '+10% de Ataque',
        grupo: 'secundarios',
        atributo: 'ataque',
        percentual: 10,
      },
    ],
  },
  {
    nome: 'Estabilização do Núcleo',
    descricao: 'Maior estabilidade e eficiência energética.',
    beneficios: [
      {
        id: 'fadiga-maxima',
        tipo: 'automatico',
        nome: 'Fadiga Máxima',
        texto: '+10% de Fadiga Máxima',
        grupo: 'status',
        atributo: 'fadiga',
        percentual: 10,
      },
    ],
  },
  {
    nome: 'Dantian Celestial',
    descricao: 'Desenvolvimento máximo da fundação energética.',
    beneficios: [
      {
        id: 'energia-maxima',
        tipo: 'automatico',
        nome: 'Energia Máxima',
        texto: '+15% de Energia Máxima',
        grupo: 'status',
        atributo: 'energia',
        percentual: 15,
      },
    ],
  },
  {
    nome: 'Núcleo Transcendente',
    descricao: 'A energia espiritual alcança uma nova etapa de estabilidade e expansão.',
    beneficios: [
      {
        id: 'defesa',
        tipo: 'automatico',
        nome: 'Defesa',
        texto: '+10% de Defesa',
        grupo: 'secundarios',
        atributo: 'defesa',
        percentual: 10,
      },
    ],
  },
  {
    nome: 'Dantian Primordial',
    descricao: 'A fundação do Dantian culmina em uma essência primordial.',
    beneficios: [
      {
        id: 'energia-maxima',
        tipo: 'automatico',
        nome: 'Energia Máxima',
        texto: '+10% de Energia Máxima',
        grupo: 'status',
        atributo: 'energia',
        percentual: 10,
      },
      {
        id: 'ataque',
        tipo: 'automatico',
        nome: 'Ataque',
        texto: '+10% de Ataque',
        grupo: 'secundarios',
        atributo: 'ataque',
        percentual: 10,
      },
    ],
  },
];
export const MARCOS_DANTIAN = [
  {
    progresso: 2,
    nome: 'Núcleo Espiritual',
    beneficios: [
      {
        id: 'fluxo-residual',
        nome: 'Fluxo Residual',
        descricao:
          'Uma vez por combate, caso uma técnica seja interrompida antes de produzir seus efeitos, o cultivador poderá recuperar metade da Energia consumida em sua execução.',
      },
    ],
    descricao: 'O núcleo passa a sustentar uma reserva espiritual mais ampla.',
    cor: '#75A7D9',
  },
  {
    progresso: 5,
    nome: 'Núcleo Dourado',
    beneficios: [
      {
        id: 'nucleo-inviolavel',
        nome: 'Núcleo Inviolável',
        descricao:
          'Uma vez por combate, o cultivador poderá anular um efeito externo que provoque drenagem, roubo ou perda forçada de Energia. Não se aplica aos custos das próprias técnicas.',
      },
    ],
    descricao: 'A energia espiritual circula e se recompõe com maior equilíbrio.',
    cor: '#E5C578',
  },
  {
    progresso: 8,
    nome: 'Núcleo Primordial',
    beneficios: [
      {
        id: 'renascimento-energetico',
        nome: 'Renascimento Energético',
        descricao:
          'Uma vez por descanso longo, ao atingir zero de Energia, o cultivador poderá restaurar imediatamente 25% de sua Energia Máxima.',
      },
    ],
    descricao: 'O núcleo primordial resiste à queda completa da reserva espiritual.',
    cor: '#A98BE8',
  },
];
const BONUS_MAR_ESPIRITUAL_POR_NIVEL = [
  { primarios: { percepcao: 5 } },
  { primarios: { inteligencia: 5 } },
  { percentuais: { primarios: { percepcao: 10 } } },
  { percentuais: { primarios: { inteligencia: 10 } } },
  { percentuais: { secundarios: { prontidao: 10 } } },
  { percentuais: { status: { hp: 15 } } },
  { percentuais: { status: { energia: 15 } } },
  { percentuais: { status: { fadiga: 15 } } },
  { percentuais: { secundarios: { ataque: 15 } } },
  { percentuais: { status: { energia: 10 } } },
  {
    percentuais: {
      primarios: { inteligencia: 15, percepcao: 15 },
    },
  },
  {
    percentuais: {
      secundarios: { prontidao: 20, precisao: 25 },
    },
  },
];
export const OPCOES_MARCOS_ALMA = {
  3: [
    {
      id: 'percepcao-do-invisivel',
      nome: 'Percepção do Invisível',
      descricao:
        'Percebe presenças invisíveis, manifestações espirituais e perturbações energéticas em um raio de 30 pés.',
    },
    {
      id: 'consciencia-paralela',
      nome: 'Consciência Paralela',
      descricao:
        'Mantém concentração em até duas técnicas simultaneamente, desde que sejam compatíveis.',
    },
    {
      id: 'leitura-espiritual',
      nome: 'Leitura Espiritual',
      descricao:
        'Após observar uma criatura durante um turno completo, identifica seu rank de cultivo e condição energética, caso não estejam ocultos.',
    },
  ],
  7: [
    {
      id: 'dilatacao-da-consciencia',
      nome: 'Dilatação da Consciência',
      descricao: 'Uma vez por combate, realiza uma reação adicional durante uma rodada.',
    },
    {
      id: 'memoria-da-alma',
      nome: 'Memória da Alma',
      descricao:
        'Memoriza a estrutura energética de uma técnica presenciada, facilitando sua análise e aprendizado posterior.',
    },
    {
      id: 'vontade-inquebrantavel',
      nome: 'Vontade Inquebrável',
      descricao:
        'Uma vez por combate, realiza um novo teste de resistência ao sofrer uma condição que impeça suas ações.',
    },
  ],
  12: [
    {
      id: 'consciencia-absoluta',
      nome: 'Consciência Absoluta',
      descricao:
        'Uma vez por descanso longo, executa uma técnica conhecida sem consumir Energia, respeitando os demais requisitos e custos.',
    },
    {
      id: 'alma-indestrutivel',
      nome: 'Alma Indestrutível',
      descricao:
        'Uma vez por descanso longo, permanece consciente durante um turno adicional ao atingir zero de Saúde, sem impedir a morte.',
    },
    {
      id: 'dominio-da-consciencia',
      nome: 'Domínio da Consciência',
      descricao:
        'Uma vez por descanso longo, obtém imunidade a medo, ilusões, possessão e controle mental durante três rodadas.',
    },
    {
      id: 'transcendencia-mental',
      nome: 'Transcendência Mental',
      descricao: 'Uma vez por descanso longo, realiza uma ação adicional durante seu turno.',
    },
  ],
};

const normalizarEscolhasMarEspiritual = escolhas => {
  if (escolhas === undefined || escolhas === null) {
    return {};
  }
  if (typeof escolhas !== 'object' || Array.isArray(escolhas)) {
    return null;
  }

  const normalizadas = {};
  const habilidadesUsadas = new Set();
  for (const [marco, habilidadeId] of Object.entries(escolhas)) {
    const opcoes = OPCOES_MARCOS_ALMA[marco];
    if (
      !opcoes ||
      typeof habilidadeId !== 'string' ||
      !opcoes.some(opcao => opcao.id === habilidadeId) ||
      habilidadesUsadas.has(habilidadeId)
    ) {
      return null;
    }
    habilidadesUsadas.add(habilidadeId);
    normalizadas[marco] = habilidadeId;
  }

  return normalizadas;
};

export const lerMarEspiritualEscolhas = personagem =>
  normalizarEscolhasMarEspiritual(personagem?.marEspiritualEscolhas) ?? {};

export const prepararEscolhaMarEspiritual = (personagem, marco, habilidadeId) => {
  const estado = personagem ?? {};
  const marcoId = String(marco);
  const nivelNecessario = Number(marcoId);
  const escolhas = normalizarEscolhasMarEspiritual(estado.marEspiritualEscolhas);
  const opcoes = OPCOES_MARCOS_ALMA[marcoId];

  if (
    !opcoes ||
    !Number.isSafeInteger(nivelNecessario) ||
    lerNivelMarEspiritual(estado) < nivelNecessario ||
    !escolhas ||
    Object.hasOwn(escolhas, marcoId) ||
    Object.values(escolhas).includes(habilidadeId) ||
    !opcoes.some(opcao => opcao.id === habilidadeId)
  ) {
    return null;
  }

  const marEspiritualEscolhas = { ...escolhas, [marcoId]: habilidadeId };
  return {
    patch: { marEspiritualEscolhas },
    base: {
      ...estado,
      marEspiritualEscolhas: escolhas,
    },
  };
};

export const validarAtualizacaoMarEspiritualEscolhas = (
  personagem,
  escolhasPropostas,
  nivelProposto,
) => {
  const propostas = normalizarEscolhasMarEspiritual(escolhasPropostas);
  if (!propostas) {
    return false;
  }
  if (Number(nivelProposto) === 0 && Object.keys(propostas).length === 0) {
    return true;
  }

  const atuais = normalizarEscolhasMarEspiritual(personagem?.marEspiritualEscolhas);
  if (!atuais) {
    return false;
  }

  const mesmasEscolhas =
    Object.keys(atuais).length === Object.keys(propostas).length &&
    Object.entries(atuais).every(([marco, habilidadeId]) => propostas[marco] === habilidadeId);
  if (mesmasEscolhas) {
    return true;
  }

  if (
    Object.entries(atuais).some(([marco, habilidadeId]) => propostas[marco] !== habilidadeId)
  ) {
    return false;
  }

  const marcosNovos = Object.keys(propostas).filter(marco => !Object.hasOwn(atuais, marco));
  if (marcosNovos.length !== 1) {
    return false;
  }

  const marcoNovo = marcosNovos[0];
  const preparada = prepararEscolhaMarEspiritual(
    personagem,
    marcoNovo,
    propostas[marcoNovo],
  );
  return Boolean(
    preparada &&
      Object.keys(preparada.patch.marEspiritualEscolhas).length ===
        Object.keys(propostas).length &&
      Object.entries(preparada.patch.marEspiritualEscolhas).every(
        ([marco, habilidadeId]) => propostas[marco] === habilidadeId,
      ),
  );
};

export const lerPontosCorpoImortal = personagem => {
  const estado = personagem ?? {};
  if (!Object.hasOwn(estado, 'pontosCorpoImortal')) {
    return PONTOS_CORPO_IMORTAL_INICIAIS;
  }

  const pontos = Number(estado.pontosCorpoImortal);
  return Number.isSafeInteger(pontos) && pontos >= 0 ? pontos : 0;
};

export const lerNivelDantian = personagem => {
  const nivel = Number(personagem?.dantianNivel);
  if (!Number.isSafeInteger(nivel) || nivel < 0) {
    return 0;
  }
  return Math.min(nivel, NIVEL_MAXIMO_DANTIAN);
};

export const calcularBonusDantian = dantianNivel => {
  const nivel = lerNivelDantian({ dantianNivel });
  const bonus = {
    secundarios: { ataque: 0, defesa: 0 },
    status: { energia: 0, fadiga: 0 },
    consultivos: [],
  };

  NIVEIS_DANTIAN.slice(0, nivel).forEach((etapa, indice) => {
    etapa.beneficios.forEach(beneficio => {
      if (beneficio.tipo === 'consultivo') {
        bonus.consultivos.push({ ...beneficio, nivel: indice + 1 });
        return;
      }

      bonus[beneficio.grupo][beneficio.atributo] += beneficio.percentual / 100;
    });
  });

  return bonus;
};

export const prepararAprimoramentoDantian = personagem => {
  const estado = personagem ?? {};
  const nivel = lerNivelDantian(estado);
  const consumoPci = prepararConsumoPci(estado, 'dantian');
  if (nivel >= NIVEL_MAXIMO_DANTIAN || !consumoPci) {
    return null;
  }

  return {
    patch: {
      ...consumoPci.patch,
      dantianNivel: nivel + 1,
    },
    base: {
      ...consumoPci.base,
      dantianNivel: nivel,
    },
  };
};

export const lerNivelMarEspiritual = personagem => {
  const nivel = Number(personagem?.marEspiritualNivel);
  if (!Number.isSafeInteger(nivel) || nivel < 0) {
    return 0;
  }
  return Math.min(nivel, NIVEL_MAXIMO_MAR_ESPIRITUAL);
};

export const calcularBonusMarEspiritual = marEspiritualNivel => {
  const nivel = lerNivelMarEspiritual({ marEspiritualNivel });
  const bonus = {
    primarios: { inteligencia: 0, percepcao: 0 },
    percentuais: {
      primarios: { inteligencia: 0, percepcao: 0 },
      secundarios: { prontidao: 0, ataque: 0, precisao: 0 },
      status: { hp: 0, energia: 0, fadiga: 0 },
    },
  };

  BONUS_MAR_ESPIRITUAL_POR_NIVEL.slice(0, nivel).forEach(nivelBonus => {
    Object.entries(nivelBonus.primarios ?? {}).forEach(([atributo, valor]) => {
      bonus.primarios[atributo] += valor;
    });

    ['primarios', 'secundarios', 'status'].forEach(grupo => {
      Object.entries(nivelBonus.percentuais?.[grupo] ?? {}).forEach(
        ([atributo, valor]) => {
          bonus.percentuais[grupo][atributo] += valor;
        },
      );
    });
  });

  return {
    primarios: bonus.primarios,
    percentuais: {
      primarios: Object.fromEntries(
        Object.entries(bonus.percentuais.primarios).map(([atributo, valor]) => [
          atributo,
          valor / 100,
        ]),
      ),
      secundarios: Object.fromEntries(
        Object.entries(bonus.percentuais.secundarios).map(([atributo, valor]) => [
          atributo,
          valor / 100,
        ]),
      ),
      status: Object.fromEntries(
        Object.entries(bonus.percentuais.status).map(([atributo, valor]) => [
          atributo,
          valor / 100,
        ]),
      ),
    },
  };
};

export const prepararAprimoramentoMarEspiritual = personagem => {
  const estado = personagem ?? {};
  const nivel = lerNivelMarEspiritual(estado);
  const consumoPci = prepararConsumoPci(estado, 'marEspiritual');
  if (nivel >= NIVEL_MAXIMO_MAR_ESPIRITUAL || !consumoPci) {
    return null;
  }

  return {
    patch: {
      ...consumoPci.patch,
      marEspiritualNivel: nivel + 1,
    },
    base: {
      ...consumoPci.base,
      marEspiritualNivel: nivel,
    },
  };
};

export const lerMeridianos = personagem => {
  const meridianos = personagem?.meridianos;
  const estado = meridianos && typeof meridianos === 'object' && !Array.isArray(meridianos)
    ? meridianos
    : {};

  return IDS_CAMINHOS_MERIDIANOS.reduce((resultado, id) => {
    const nivel = Number(estado[id]);
    resultado[id] = Number.isSafeInteger(nivel)
      ? Math.max(0, Math.min(NIVEIS_MAXIMOS_MERIDIANOS[id], nivel))
      : 0;
    return resultado;
  }, {});
};

export const contarMeridianos = meridianos => {
  const estado = lerMeridianos({ meridianos });
  return IDS_CAMINHOS_MERIDIANOS.reduce(
    (total, id) => total + estado[id],
    0,
  );
};

export const calcularDesbloqueiosMarcosMeridianos = personagem => {
  const meridianos = lerMeridianos(personagem);

  return {
    absorcaoCelestial: meridianos.absorcao === NIVEIS_MAXIMOS_MERIDIANOS.absorcao,
    circulacaoPerfeita: meridianos.circulacao === NIVEIS_MAXIMOS_MERIDIANOS.circulacao,
    liberacaoSuprema:
      meridianos.distribuicao === NIVEIS_MAXIMOS_MERIDIANOS.distribuicao,
    meridianosDivinos:
      contarMeridianos(meridianos) === PROGRESSO_MAXIMO_MERIDIANOS,
  };
};

export const calcularBonusMeridianos = personagem => {
  const meridianos = lerMeridianos(personagem);
  const bonus = {
    primarios: {},
    secundarios: {
      ataque: 0,
      reacao: 0,
      prontidao: 0,
      precisao: 0,
      evasao: 0,
    },
    status: {
      energia: 0,
      fadiga: 0,
    },
    percentuais: {
      primarios: {},
      secundarios: { prontidao: 0 },
      status: {},
    },
    consultivos: {
      expCultivo: 0,
      recuperacaoEnergia: 0,
      consumoEnergia: 0,
    },
  };

  IDS_CAMINHOS_MERIDIANOS.forEach(caminhoId => {
    BONUS_NIVEIS_MERIDIANOS[caminhoId]
      .slice(0, meridianos[caminhoId])
      .flat()
      .forEach(beneficio => {
        if (beneficio.tipo === 'consultivo') {
          bonus.consultivos[beneficio.id] += beneficio.valor;
          return;
        }

        const grupo = beneficio.percentual
          ? bonus.percentuais[beneficio.grupo]
          : bonus[beneficio.grupo];
        grupo[beneficio.atributo] =
          (grupo[beneficio.atributo] ?? 0) +
          (beneficio.percentual ? beneficio.valor / 100 : beneficio.valor);
      });
  });

  return bonus;
};

export const prepararAprimoramentoMeridiano = (personagem, caminhoId) => {
  if (!IDS_CAMINHOS_MERIDIANOS.includes(caminhoId)) {
    return null;
  }

  const estado = personagem ?? {};
  const meridianos = lerMeridianos(estado);
  const nivelAtual = meridianos[caminhoId];
  const consumoPci = prepararConsumoPci(estado, 'meridianos');

  if (
    !consumoPci ||
    nivelAtual >= NIVEIS_MAXIMOS_MERIDIANOS[caminhoId]
  ) {
    return null;
  }

  const novoNivel = nivelAtual + 1;
  const novosMeridianos = { ...meridianos, [caminhoId]: novoNivel };
  return {
    patch: {
      ...consumoPci.patch,
      meridianos: novosMeridianos,
    },
    base: {
      ...consumoPci.base,
      meridianos,
    },
  };
};

export const lerRefinamentosCorporais = personagem => {
  const refinamentos = personagem?.refinoCorporal;
  return refinamentos && typeof refinamentos === 'object' && !Array.isArray(refinamentos)
    ? refinamentos
    : {};
};

export const lerNivelRefinamentoCorporal = valor => {
  const nivel = Number(valor);
  return Number.isFinite(nivel)
    ? Math.min(NIVEL_MAXIMO_REFINO_CORPORAL, Math.max(0, Math.floor(nivel)))
    : 0;
};

export const estruturaFoiRefinada = valor => lerNivelRefinamentoCorporal(valor) > 0;

export const contarRefinamentosCorporais = refinamentos =>
  IDS_ESTRUTURAS_REFINO.reduce(
    (total, id) => total + lerNivelRefinamentoCorporal(refinamentos?.[id]),
    0,
  );

const refinamentosZerados = () =>
  Object.fromEntries(IDS_ESTRUTURAS_REFINO.map(id => [id, 0]));

const meridianosZerados = () =>
  Object.fromEntries(IDS_CAMINHOS_MERIDIANOS.map(id => [id, 0]));

const lerPciInteiro = valor => {
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero >= 0 ? numero : 0;
};

const lerProgressoSistemaPci = (personagem, sistema) => {
  if (sistema === 'refinoCorporal') {
    return contarRefinamentosCorporais(lerRefinamentosCorporais(personagem));
  }
  if (sistema === 'dantian') return lerNivelDantian(personagem);
  if (sistema === 'meridianos') return contarMeridianos(personagem?.meridianos);
  if (sistema === 'marEspiritual') return lerNivelMarEspiritual(personagem);
  return 0;
};

const criarInvestimentosLegados = personagem =>
  Object.fromEntries(
    SISTEMAS_PCI.map(sistema => [
      sistema,
      { geral: lerProgressoSistemaPci(personagem, sistema), especifico: 0 },
    ]),
  );

const lerInvestimentosNormalizados = investimentos =>
  Object.fromEntries(
    SISTEMAS_PCI.map(sistema => {
      const entrada = investimentos?.[sistema] ?? {};
      return [
        sistema,
        {
          geral: lerPciInteiro(entrada.geral),
          especifico: lerPciInteiro(entrada.especifico),
        },
      ];
    }),
  );

export const lerSaldosPci = personagem => {
  const estado = personagem ?? {};
  const saldosEspecificos =
    estado.pontosCorpoImortalVersao === VERSAO_PCI
      ? estado.pontosCorpoImortalSaldos
      : null;

  return {
    geral: lerPontosCorpoImortal(estado),
    ...Object.fromEntries(
      SISTEMAS_PCI.map(sistema => [
        sistema,
        lerPciInteiro(saldosEspecificos?.[sistema]),
      ]),
    ),
  };
};

export const lerInvestimentosPci = personagem => {
  const estado = personagem ?? {};
  if (estado.pontosCorpoImortalVersao !== VERSAO_PCI) {
    return criarInvestimentosLegados(estado);
  }
  return lerInvestimentosNormalizados(estado.pontosCorpoImortalInvestimentos);
};

export const lerTotalPciDisponivel = personagem =>
  Object.values(lerSaldosPci(personagem)).reduce((total, saldo) => total + saldo, 0);

export const resolverOrigemProximoPci = (personagem, sistema) => {
  if (!SISTEMAS_PCI.includes(sistema)) return null;
  const saldos = lerSaldosPci(personagem);
  if (saldos[sistema] > 0) return sistema;
  if (saldos.geral > 0) return 'geral';
  return null;
};

export const prepararMigracaoPci = personagem => {
  const estado = personagem ?? {};
  if (estado.pontosCorpoImortalVersao === VERSAO_PCI) {
    return { patch: {}, base: { ...estado } };
  }

  const pontosCorpoImortal = lerPontosCorpoImortal(estado);
  const pontosCorpoImortalSaldos = Object.fromEntries(SISTEMAS_PCI.map(id => [id, 0]));
  const pontosCorpoImortalInvestimentos = criarInvestimentosLegados(estado);
  const pci = {
    pontosCorpoImortal,
    pontosCorpoImortalSaldos,
    pontosCorpoImortalInvestimentos,
    pontosCorpoImortalVersao: VERSAO_PCI,
  };

  return { patch: pci, base: { ...estado, ...pci } };
};

export const prepararConsumoPci = (personagem, sistema) => {
  if (!SISTEMAS_PCI.includes(sistema)) return null;

  const migracao = prepararMigracaoPci(personagem);
  const base = { ...(personagem ?? {}), ...migracao.patch };
  const origem = resolverOrigemProximoPci(base, sistema);
  if (!origem) return null;

  const saldos = lerSaldosPci(base);
  const investimentos = lerInvestimentosPci(base);
  const saldoKey = origem === 'geral' ? 'geral' : sistema;
  const novosInvestimentos = {
    ...investimentos,
    [sistema]: {
      ...investimentos[sistema],
      [origem === 'geral' ? 'geral' : 'especifico']:
        investimentos[sistema][origem === 'geral' ? 'geral' : 'especifico'] + 1,
    },
  };
  const novosSaldos = { ...saldos, [saldoKey]: saldos[saldoKey] - 1 };

  return {
    origem,
    patch: {
      ...migracao.patch,
      pontosCorpoImortal: novosSaldos.geral,
      pontosCorpoImortalSaldos: Object.fromEntries(
        SISTEMAS_PCI.map(id => [id, novosSaldos[id]]),
      ),
      pontosCorpoImortalInvestimentos: novosInvestimentos,
      pontosCorpoImortalVersao: VERSAO_PCI,
    },
    base,
  };
};

export const prepararAjusteSaldoPci = (personagem, tipo, ajuste) => {
  if (
    !TIPOS_PCI.some(item => item.id === tipo) ||
    !Number.isSafeInteger(ajuste) ||
    ajuste === 0
  ) {
    return null;
  }

  const migracao = prepararMigracaoPci(personagem);
  const base = { ...(personagem ?? {}), ...migracao.patch };
  const saldos = lerSaldosPci(base);
  const novoSaldo = saldos[tipo] + ajuste;
  if (!Number.isSafeInteger(novoSaldo) || novoSaldo < 0) return null;

  const novosSaldos = { ...saldos, [tipo]: novoSaldo };
  return {
    patch: {
      ...migracao.patch,
      pontosCorpoImortal: novosSaldos.geral,
      pontosCorpoImortalSaldos: Object.fromEntries(
        SISTEMAS_PCI.map(id => [id, novosSaldos[id]]),
      ),
      pontosCorpoImortalInvestimentos: lerInvestimentosPci(base),
      pontosCorpoImortalVersao: VERSAO_PCI,
    },
    base,
  };
};

const progressoTotalPci = personagem =>
  SISTEMAS_PCI.reduce(
    (total, sistema) => total + lerProgressoSistemaPci(personagem, sistema),
    0,
  );

export const validarAtualizacaoPci = (anterior, proximo) => {
  const investimentosAnteriores = lerInvestimentosPci(anterior);
  const investimentosPosteriores = lerInvestimentosPci(proximo);
  if (
    SISTEMAS_PCI.some(
      sistema =>
        investimentosPosteriores[sistema].geral +
          investimentosPosteriores[sistema].especifico !==
        lerProgressoSistemaPci(proximo, sistema),
    )
  ) {
    return false;
  }

  const progressoAnterior = progressoTotalPci(anterior);
  const progressoProximo = progressoTotalPci(proximo);
  const investimentoAnterior = SISTEMAS_PCI.reduce(
    (total, sistema) =>
      total +
      investimentosAnteriores[sistema].geral +
      investimentosAnteriores[sistema].especifico,
    0,
  );
  const investimentoProximo = SISTEMAS_PCI.reduce(
    (total, sistema) =>
      total +
      investimentosPosteriores[sistema].geral +
      investimentosPosteriores[sistema].especifico,
    0,
  );
  const saldoAnterior = lerTotalPciDisponivel(anterior);
  const saldoProximo = lerTotalPciDisponivel(proximo);
  const deltaProgresso = progressoProximo - progressoAnterior;
  const deltaInvestimento = investimentoProximo - investimentoAnterior;
  const deltaSaldo = saldoProximo - saldoAnterior;

  if (progressoProximo !== investimentoProximo) return false;
  if (
    deltaProgresso === deltaInvestimento &&
    deltaSaldo === -deltaInvestimento
  ) {
    return true;
  }

  return (
    deltaProgresso === 0 &&
    deltaInvestimento === 0 &&
    Number.isSafeInteger(deltaSaldo) &&
    deltaSaldo !== 0
  );
};

export const prepararResetSistemaCorpoImortal = (personagem, sistema) => {
  const estado = personagem ?? {};
  const migracao = prepararMigracaoPci(estado);
  const base = { ...estado, ...migracao.patch };
  const saldos = lerSaldosPci(base);
  const investimentos = lerInvestimentosPci(base);
  let campo;
  let valorAtual;
  let valorReset;

  if (sistema === 'refinoCorporal') {
    campo = 'refinoCorporal';
    valorAtual = lerRefinamentosCorporais(base);
    valorReset = refinamentosZerados();
  } else if (sistema === 'dantian') {
    campo = 'dantianNivel';
    valorAtual = lerNivelDantian(base);
    valorReset = 0;
  } else if (sistema === 'meridianos') {
    campo = 'meridianos';
    valorAtual = lerMeridianos(base);
    valorReset = meridianosZerados();
  } else if (sistema === 'marEspiritual') {
    campo = 'marEspiritualNivel';
    valorAtual = lerNivelMarEspiritual(base);
    valorReset = 0;
  } else {
    return null;
  }

  const investimentoSistema = investimentos[sistema];
  const novosSaldos = {
    ...saldos,
    geral: saldos.geral + investimentoSistema.geral,
    [sistema]: saldos[sistema] + investimentoSistema.especifico,
  };
  const novosInvestimentos = {
    ...investimentos,
    [sistema]: { geral: 0, especifico: 0 },
  };
  if (
    !Number.isSafeInteger(novosSaldos.geral) ||
    !Number.isSafeInteger(novosSaldos[sistema])
  ) {
    return null;
  }

  return {
    patch: {
      ...migracao.patch,
      [campo]: valorReset,
      pontosCorpoImortal: novosSaldos.geral,
      pontosCorpoImortalSaldos: Object.fromEntries(
        SISTEMAS_PCI.map(id => [id, novosSaldos[id]]),
      ),
      pontosCorpoImortalInvestimentos: novosInvestimentos,
      pontosCorpoImortalVersao: VERSAO_PCI,
      ...(sistema === 'marEspiritual' ? { marEspiritualEscolhas: {} } : {}),
    },
    base: {
      ...base,
      [campo]: valorAtual,
    },
  };
};

export const prepararResetGeralCorpoImortal = personagem => {
  const estado = personagem ?? {};
  const migracao = prepararMigracaoPci(estado);
  const base = { ...estado, ...migracao.patch };
  const saldos = lerSaldosPci(base);
  const investimentos = lerInvestimentosPci(base);
  const saldosDevolvidos = SISTEMAS_PCI.reduce(
    (resultado, sistema) => ({
      ...resultado,
      geral: resultado.geral + investimentos[sistema].geral,
      [sistema]: resultado[sistema] + investimentos[sistema].especifico,
    }),
    { ...saldos },
  );
  return {
    patch: {
      ...migracao.patch,
      refinoCorporal: refinamentosZerados(),
      dantianNivel: 0,
      meridianos: meridianosZerados(),
      marEspiritualNivel: 0,
      marEspiritualEscolhas: {},
      pontosCorpoImortal: saldosDevolvidos.geral,
      pontosCorpoImortalSaldos: Object.fromEntries(
        SISTEMAS_PCI.map(id => [id, saldosDevolvidos[id]]),
      ),
      pontosCorpoImortalInvestimentos: Object.fromEntries(
        SISTEMAS_PCI.map(id => [id, { geral: 0, especifico: 0 }]),
      ),
      pontosCorpoImortalVersao: VERSAO_PCI,
    },
    base: {
      ...base,
      refinoCorporal: lerRefinamentosCorporais(estado),
      dantianNivel: lerNivelDantian(estado),
      meridianos: lerMeridianos(estado),
      marEspiritualNivel: lerNivelMarEspiritual(estado),
    },
  };
};

export const calcularBonusRefinoCorporal = refinamentos => {
  const estado = lerRefinamentosCorporais({ refinoCorporal: refinamentos });
  const progresso = contarRefinamentosCorporais(estado);
  const bonus = {
    primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
    secundarios: { defesa: 0 },
    status: { hp: 0, fadiga: 0 },
    percentuais: {
      primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
      secundarios: { defesa: 0 },
      status: { hp: 0, fadiga: 0 },
    },
  };

  Object.entries(BONUS_NIVEIS_REFINO_CORPORAL).forEach(
    ([estrutura, { grupo, atributo, valores }]) => {
      const nivel = lerNivelRefinamentoCorporal(estado[estrutura]);
      bonus[grupo][atributo] = valores
        .slice(0, nivel)
        .reduce((total, valor) => total + valor, 0);
    },
  );

  MARCOS_REFINO_CORPORAL.filter(marco => progresso >= marco.progresso)
    .flatMap(({ beneficios }) => beneficios)
    .forEach(({ grupo, atributo, percentual }) => {
      bonus.percentuais[grupo][atributo] += percentual;
    });

  Object.values(bonus.percentuais).forEach(grupo => {
    Object.keys(grupo).forEach(atributo => {
      grupo[atributo] /= 100;
    });
  });

  return bonus;
};
