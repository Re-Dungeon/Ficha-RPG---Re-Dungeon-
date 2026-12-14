import {
  aplicarXpTreino,
  calcularBonusPorSorte,
  calcularMaximoAptidoes,
  calcularObstaculoTreino,
  calcularPrimariosTotais,
  calcularResultadoTreino,
  calcularXpNecessario,
} from './formulas';

export const MODALIDADES_TREINAMENTO = Object.freeze({
  ATRIBUTOS: 'atributos',
  ARTES: 'artes',
  APTIDOES: 'aptidoes',
});

export const ESTADOS_TREINAMENTO = Object.freeze({
  AGUARDANDO_CONFIGURACAO: 'aguardando_configuracao',
  PREPARADO: 'preparado',
  EM_EXECUCAO: 'em_execucao',
  PROCESSANDO_RESULTADO: 'processando_resultado',
  FINALIZADO: 'finalizado',
  CANCELADO: 'cancelado',
  INTERROMPIDO: 'interrompido',
  ERRO: 'erro',
});

const TRANSICOES_VALIDAS = {
  [ESTADOS_TREINAMENTO.AGUARDANDO_CONFIGURACAO]: [ESTADOS_TREINAMENTO.PREPARADO, ESTADOS_TREINAMENTO.CANCELADO, ESTADOS_TREINAMENTO.ERRO],
  [ESTADOS_TREINAMENTO.PREPARADO]: [ESTADOS_TREINAMENTO.EM_EXECUCAO, ESTADOS_TREINAMENTO.CANCELADO, ESTADOS_TREINAMENTO.INTERROMPIDO, ESTADOS_TREINAMENTO.ERRO],
  [ESTADOS_TREINAMENTO.EM_EXECUCAO]: [ESTADOS_TREINAMENTO.PROCESSANDO_RESULTADO, ESTADOS_TREINAMENTO.CANCELADO, ESTADOS_TREINAMENTO.INTERROMPIDO, ESTADOS_TREINAMENTO.ERRO],
  [ESTADOS_TREINAMENTO.PROCESSANDO_RESULTADO]: [ESTADOS_TREINAMENTO.FINALIZADO, ESTADOS_TREINAMENTO.CANCELADO, ESTADOS_TREINAMENTO.INTERROMPIDO, ESTADOS_TREINAMENTO.ERRO],
  [ESTADOS_TREINAMENTO.FINALIZADO]: [],
  [ESTADOS_TREINAMENTO.CANCELADO]: [],
  [ESTADOS_TREINAMENTO.INTERROMPIDO]: [],
  [ESTADOS_TREINAMENTO.ERRO]: [ESTADOS_TREINAMENTO.CANCELADO],
};

const inteiroNaoNegativo = valor => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? Math.max(0, Math.trunc(numero)) : 0;
};

const criarIdSessao = () => {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `treino-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const validarModalidade = modalidade => {
  if (!Object.values(MODALIDADES_TREINAMENTO).includes(modalidade)) {
    throw new Error('Modalidade de treinamento inválida.');
  }
};

export const criarSessaoTreinamento = ({
  personagemId = '',
  modalidade,
  objetivoId,
  nomeObjetivo = '',
  nivelAtual = 0,
  nivelPretendido = null,
  experienciaInicial = 0,
  experienciaNecessaria = null,
  dificuldadeBase = null,
  complexidade = null,
  afinidade = null,
  tempoHoras = 1,
  bonusMestre = 0,
  sorteTotal = 0,
  modificadores = [],
  atributosAssociados = [],
  requisitos = [],
  personagemContexto = {},
  recompensas = [],
} = {}) => {
  validarModalidade(modalidade);
  if (!objetivoId) throw new Error('O objetivo do treinamento é obrigatório.');

  const horas = inteiroNaoNegativo(tempoHoras);
  if (horas < 1 || horas > 12) throw new Error('O tempo de treinamento deve estar entre 1 e 12 horas.');

  const nivel = inteiroNaoNegativo(nivelAtual);
  const nivelPretendidoCalculado = nivelPretendido == null ? nivel : inteiroNaoNegativo(nivelPretendido);

  return {
    identificador: criarIdSessao(),
    personagemId,
    nomeObjetivo,
    estado: ESTADOS_TREINAMENTO.AGUARDANDO_CONFIGURACAO,
    modalidade,
    objetivoId,
    progresso: {
      nivelAtual: nivel,
      nivelPretendido: nivelPretendidoCalculado,
      experienciaInicial: inteiroNaoNegativo(experienciaInicial),
      experienciaNecessaria: experienciaNecessaria == null ? null : inteiroNaoNegativo(experienciaNecessaria),
      experienciaConquistada: 0,
      etapaAtual: 0,
      quantidadeEtapas: horas,
      sucessos: 0,
      falhas: 0,
      progressoPercentual: 0,
    },
    configuracao: {
      tempoHoras: horas,
      dificuldadeBase,
      obstaculoFinal: null,
      complexidade,
      afinidade,
      bonusMestre: Math.min(20, Math.max(0, inteiroNaoNegativo(bonusMestre))),
      bonusSorte: inteiroNaoNegativo(calcularBonusPorSorte(inteiroNaoNegativo(sorteTotal))),
      modificadores: [...modificadores],
      atributosAssociados: [...atributosAssociados],
      requisitos: [...requisitos],
    },
    execucao: {
      obstaculos: [],
      rolagens: [],
    },
    resultado: null,
    recompensas: recompensas.map(recompensa => ({ ...recompensa, aplicada: false })),
    personagemContexto,
  };
};

export const transicionarSessaoTreinamento = (sessao, estadoNovo) => {
  if (!sessao?.estado) throw new Error('Sessão de treinamento inválida.');
  if (!Object.values(ESTADOS_TREINAMENTO).includes(estadoNovo)) {
    throw new Error('Estado de treinamento inválido.');
  }
  if (!TRANSICOES_VALIDAS[sessao.estado].includes(estadoNovo)) {
    throw new Error(`Transição inválida do estado ${sessao.estado} para ${estadoNovo}.`);
  }
  return { ...sessao, estado: estadoNovo };
};

export const ESTRATEGIA_ATRIBUTOS = Object.freeze({
  modalidade: MODALIDADES_TREINAMENTO.ATRIBUTOS,
  disponivel: true,
  preparar: sessao => {
    const nivel = sessao.progresso.nivelAtual;
    const obstaculo = calcularObstaculoTreino(nivel);
    const experienciaNecessaria = calcularXpNecessario(nivel);
    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PREPARADO,
      progresso: { ...sessao.progresso, experienciaNecessaria },
      configuracao: {
        ...sessao.configuracao,
        dificuldadeBase: sessao.configuracao.dificuldadeBase ?? obstaculo,
        obstaculoFinal: obstaculo,
      },
      execucao: { ...sessao.execucao, obstaculos: [obstaculo] },
    };
  },
  executar: (sessao, rolarDadoFn) => {
    const resultado = calcularResultadoTreino({
      nivelAtual: sessao.progresso.nivelAtual,
      horas: sessao.configuracao.tempoHoras,
      bonusSorte: sessao.configuracao.bonusSorte,
      bonusMestre: sessao.configuracao.bonusMestre,
      rolarDadoFn,
    });

    const { nivel, xpAtual } = aplicarXpTreino(
      sessao.progresso.nivelAtual,
      sessao.progresso.experienciaInicial,
      resultado.xpGanho,
    );

    const recompensa = {
      tipo: 'experiencia_atributo',
      destinoId: sessao.objetivoId,
      quantidade: resultado.xpGanho,
      origem: sessao.identificador,
      aplicada: false,
    };

    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PROCESSANDO_RESULTADO,
      progresso: {
        ...sessao.progresso,
        nivelPretendido: nivel,
        etapaAtual: sessao.configuracao.tempoHoras,
        experienciaConquistada: resultado.xpGanho,
        progressoPercentual: 100,
        sucessos: resultado.diferenca >= 0 ? 1 : 0,
        falhas: resultado.diferenca < 0 ? 1 : 0,
      },
      execucao: {
        ...sessao.execucao,
        rolagens: [resultado.rolagem, ...resultado.rolagensXp],
      },
      resultado: { ...resultado, nivelAnterior: sessao.progresso.nivelAtual, nivelNovo: nivel, xpAtual },
      recompensas: [recompensa],
    };
  },
});

export const ESTRATEGIA_ARTES = Object.freeze({
  modalidade: MODALIDADES_TREINAMENTO.ARTES,
  disponivel: true,
  preparar(sessao) {
    const dificuldade = calcularDificuldadeHibrida({
      modalidade: 'artes',
      obstaculoBase: sessao.configuracao.dificuldadeBase,
      complexidade: sessao.configuracao.complexidade,
      nivelAtual: sessao.progresso.nivelAtual,
      afinidade: sessao.configuracao.afinidade,
      modificadores: sessao.configuracao.modificadores,
    });
    const requisitos = validarRequisitosTreinamento(sessao.configuracao.requisitos, sessao.personagemContexto);
    if (!requisitos.atendidos) throw new Error('Requisitos obrigatórios da Arte não foram atendidos.');

    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PREPARADO,
      configuracao: {
        ...sessao.configuracao,
        dificuldadeBase: dificuldade.obstaculoBase,
        obstaculoFinal: dificuldade.obstaculoFinal,
        dificuldadeHibrida: dificuldade,
        requisitosValidacao: requisitos,
      },
      execucao: { ...sessao.execucao, obstaculos: [dificuldade.obstaculoFinal] },
    };
  },
  executar(sessao, rolarDadoFn) {
    const obstaculo = sessao.configuracao.obstaculoFinal;
    const rolar = rolarDadoFn || (lados => 1 + Math.floor(Math.random() * lados));
    const rolagem = rolar(6)
      + sessao.configuracao.bonusSorte
      + sessao.configuracao.bonusMestre;
    const diferenca = rolagem - obstaculo;

    let tier;
    if (diferenca >= 5) tier = 'critico';
    else if (diferenca >= 0) tier = 'sucesso';
    else if (diferenca >= -2) tier = 'quase';
    else tier = 'falha';

    const dadoXp = { critico: 10, sucesso: 8, quase: 6, falha: 4 }[tier];
    const rolagensXp = Array.from({ length: sessao.configuracao.tempoHoras }, () => rolar(dadoXp));
    const xpBruto = rolagensXp.reduce((total, valor) => total + valor, 0);
    const xpGanho = calcularExperienciaConquistada({ diferenca, xpBruto });

    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PROCESSANDO_RESULTADO,
      resultado: { obstaculo, rolagem, diferenca, tier, dadoXp, rolagensXp, xpGanho, nivelAnterior: sessao.progresso.nivelAtual },
      execucao: { ...sessao.execucao, rolagens: [rolagem, ...rolagensXp] },
      progresso: {
        ...sessao.progresso,
        etapaAtual: sessao.configuracao.tempoHoras,
        experienciaConquistada: xpGanho,
        progressoPercentual: 100,
        sucessos: diferenca >= 0 ? 1 : 0,
        falhas: diferenca < 0 ? 1 : 0,
      },
      recompensas: [{ tipo: 'experiencia_arte', destinoId: sessao.objetivoId, quantidade: xpGanho, origem: sessao.identificador, aplicada: false }],
    };
  },
});

export const ESTRATEGIA_APTIDOES = Object.freeze({
  modalidade: MODALIDADES_TREINAMENTO.APTIDOES,
  disponivel: true,
  preparar(sessao) {
    const dificuldade = calcularDificuldadeHibrida({
      modalidade: 'aptidoes', obstaculoBase: sessao.configuracao.dificuldadeBase,
      complexidade: sessao.configuracao.complexidade, nivelAtual: sessao.progresso.nivelAtual,
      afinidade: sessao.configuracao.afinidade, modificadores: sessao.configuracao.modificadores,
    });
    const requisitos = validarRequisitosTreinamento(sessao.configuracao.requisitos, sessao.personagemContexto);
    if (!requisitos.atendidos) throw new Error('Requisitos obrigatórios da Aptidão não foram atendidos.');
    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PREPARADO,
      configuracao: { ...sessao.configuracao, obstaculoFinal: dificuldade.obstaculoFinal, dificuldadeHibrida: dificuldade, requisitosValidacao: requisitos },
      execucao: { ...sessao.execucao, obstaculos: [dificuldade.obstaculoFinal] },
    };
  },
  executar(sessao, rolarDadoFn) {
    const obstaculo = sessao.configuracao.obstaculoFinal;
    const rolar = rolarDadoFn || (lados => 1 + Math.floor(Math.random() * lados));
    const rolagem = rolar(6) + sessao.configuracao.bonusSorte + sessao.configuracao.bonusMestre;
    const diferenca = rolagem - obstaculo;
    let tier;
    if (diferenca >= 5) tier = 'critico';
    else if (diferenca >= 0) tier = 'sucesso';
    else if (diferenca >= -2) tier = 'quase';
    else tier = 'falha';
    const dadoXp = { critico: 10, sucesso: 8, quase: 6, falha: 4 }[tier];
    const rolagensXp = Array.from({ length: sessao.configuracao.tempoHoras }, () => rolar(dadoXp));
    const xpBruto = rolagensXp.reduce((total, valor) => total + valor, 0);
    const xpGanho = calcularExperienciaConquistada({ diferenca, xpBruto });
    return {
      ...sessao,
      estado: ESTADOS_TREINAMENTO.PROCESSANDO_RESULTADO,
      resultado: { obstaculo, rolagem, diferenca, tier, dadoXp, rolagensXp, xpGanho, nivelAnterior: sessao.progresso.nivelAtual },
      execucao: { ...sessao.execucao, rolagens: [rolagem, ...rolagensXp] },
      progresso: { ...sessao.progresso, etapaAtual: sessao.configuracao.tempoHoras, experienciaConquistada: xpGanho, progressoPercentual: 100, sucessos: diferenca >= 0 ? 1 : 0, falhas: diferenca < 0 ? 1 : 0 },
      recompensas: [{ tipo: 'experiencia_aptidao', destinoId: sessao.objetivoId, quantidade: xpGanho, origem: sessao.identificador, aplicada: false }],
    };
  },
});

const estrategias = {
  [MODALIDADES_TREINAMENTO.ATRIBUTOS]: ESTRATEGIA_ATRIBUTOS,
  [MODALIDADES_TREINAMENTO.ARTES]: ESTRATEGIA_ARTES,
  [MODALIDADES_TREINAMENTO.APTIDOES]: ESTRATEGIA_APTIDOES,
};

export const prepararSessaoTreinamento = sessao => {
  if (!sessao?.modalidade) throw new Error('Sessão de treinamento inválida.');
  if (sessao.estado !== ESTADOS_TREINAMENTO.AGUARDANDO_CONFIGURACAO) {
    throw new Error('A sessão não está aguardando configuração.');
  }
  const estrategia = estrategias[sessao.modalidade];
  if (!estrategia?.disponivel) {
    throw new Error(`O treinamento de ${sessao.modalidade === 'artes' ? 'Artes' : 'Aptidões'} está indisponível nesta etapa.`);
  }
  return estrategia.preparar(sessao);
};

export const executarSessaoTreinamento = (sessao, { rolarDadoFn } = {}) => {
  if (sessao?.estado !== ESTADOS_TREINAMENTO.PREPARADO) {
    throw new Error('A sessão não está em estado preparado para execução.');
  }
  const estrategia = estrategias[sessao.modalidade];
  if (!estrategia?.disponivel) throw new Error('Esta modalidade está indisponível nesta etapa.');
  return estrategia.executar(sessao, rolarDadoFn);
};

export const calcularCustoEvolucaoArte = (nivelAtual = 0, complexidade = 'Comum') => {
  const nivel = inteiroNaoNegativo(nivelAtual);
  if (nivel > 4) throw new Error('A dominância máxima de uma Arte é 5.');
  const custoBase = CURVA_EXP_DOMINANCIA_ARTES[nivel];
  if (!Number.isFinite(custoBase)) throw new Error('Dominância inválida para a Arte.');
  const multiplicador = obterConfiguracaoComplexidade(complexidade).multiplicadorExperiencia;
  return Math.max(1, Math.round(custoBase * multiplicador));
};

export const calcularCustoEvolucaoAptidao = (nivelAtual = 0, complexidade = 'Comum') => {
  const nivel = inteiroNaoNegativo(nivelAtual);
  const custoBase = 50 * Math.pow(Math.min(nivel + 1, 8), 2);
  const multiplicador = obterConfiguracaoComplexidade(complexidade).multiplicadorExperiencia;
  return Math.max(1, Math.round(custoBase * multiplicador));
};

export const calcularExperienciaConquistada = ({ diferenca, xpBruto }) => {
  const bruto = Number(xpBruto);
  if (!Number.isFinite(bruto) || bruto < 0) throw new Error('Experiência bruta inválida.');
  if (!Number.isFinite(Number(diferenca))) throw new Error('Diferença da rolagem inválida.');
  return Number(diferenca) > 0 ? Math.round(bruto * 1.2) : bruto;
};

const atributoValido = atributoId => typeof atributoId === 'string' && atributoId.trim() !== '';

export const distribuirExperienciaTreinamento = ({ experienciaPrincipal, atributosAssociados = [] } = {}) => {
  const principal = Number(experienciaPrincipal);
  if (!Number.isFinite(principal) || principal < 0) throw new Error('Experiência principal inválida.');

  const vistos = new Set();
  const adicionais = [];
  if (!Array.isArray(atributosAssociados)) throw new Error('Atributos associados inválidos.');

  for (const configuracao of atributosAssociados) {
    if (!configuracao || typeof configuracao !== 'object') continue;
    const atributoId = typeof configuracao.atributoId === 'string' ? configuracao.atributoId.trim() : '';
    if (!atributoValido(atributoId)) throw new Error('Identificador do atributo associado inválido.');

    const percentual = Number(configuracao.percentual);
    if (!Number.isFinite(percentual) || percentual < 0 || percentual > 100) {
      throw new Error('Percentual de experiência inválido.');
    }
    if (vistos.has(atributoId)) continue;

    vistos.add(atributoId);
    adicionais.push({
      atributoId,
      quantidade: Math.round(principal * percentual / 100),
    });
  }

  return { principal: Math.trunc(principal), adicionais };
};

export const processarProgressaoTreinamento = ({
  modalidade,
  nivelInicial = 0,
  experienciaInicial = 0,
  experienciaConquistada = 0,
  complexidade = 'Comum',
  nivelMaximo = null,
  niveisValidos = null,
  requisitosPorNivel = {},
  personagem = {},
} = {}) => {
  if (!['artes', 'aptidoes'].includes(modalidade)) throw new Error('Modalidade de progressão inválida.');

  const nivel = Number(nivelInicial);
  const inicial = Number(experienciaInicial);
  const conquistada = Number(experienciaConquistada);
  if (!Number.isInteger(nivel) || nivel < 0) throw new Error('Nível inicial inválido.');
  if (!Number.isFinite(inicial) || inicial < 0 || !Number.isFinite(conquistada) || conquistada < 0) {
    throw new Error('Experiência inválida.');
  }
  if (modalidade === 'artes' && nivel > 5) throw new Error('A dominância máxima de uma Arte é 5.');

  let maximo = nivelMaximo;
  if (modalidade === 'artes') {
    const maximoArtistico = Number(nivelMaximo);
    maximo = nivelMaximo != null
      && Number.isInteger(maximoArtistico)
      && maximoArtistico >= 0
      ? Math.min(5, maximoArtistico)
      : 5;
  } else if (niveisValidos) {
    if (!Array.isArray(niveisValidos) || niveisValidos.length === 0) {
      throw new Error('Níveis válidos da Aptidão inválidos.');
    }
    const sequenciais = [...niveisValidos].map(Number).sort((a, b) => a - b);
    if (sequenciais.some((valor, indice) => !Number.isInteger(valor) || valor !== indice + 1)) {
      throw new Error('Os níveis da Aptidão devem ser sequenciais.');
    }
    maximo = sequenciais[sequenciais.length - 1];
  } else if (maximo == null) {
    return {
      nivelAnterior: nivel,
      novoNivel: nivel,
      experienciaAnterior: inicial,
      experienciaConquistada: conquistada,
      experienciaConsumida: 0,
      experienciaExcedente: inicial + conquistada,
      proximoCusto: null,
      quantidadeEvolucoes: 0,
      aprendizado: nivel === 0,
      nivelMaximoAtingido: false,
      progressoes: [],
      requisitosImpeditivos: [{ nivel: nivel + 1, requisitos: [], motivo: 'Nível máximo da Aptidão não informado.' }],
    };
  }

  let nivelAtual = nivel;
  let experienciaDisponivel = inicial + conquistada;
  let experienciaConsumida = 0;
  let quantidadeEvolucoes = 0;
  const progressoes = [];
  const requisitosImpeditivos = [];

  while (nivelAtual < maximo) {
    const proximoNivel = nivelAtual + 1;
    const custo = modalidade === 'artes'
      ? calcularCustoEvolucaoArte(nivelAtual, complexidade)
      : calcularCustoEvolucaoAptidao(nivelAtual, complexidade);

    if (experienciaDisponivel < custo) break;

    const requisitos = requisitosPorNivel?.[proximoNivel];
    if (requisitos) {
      const validacao = validarRequisitosTreinamento(requisitos, personagem);
      if (!validacao.atendidos) {
        requisitosImpeditivos.push({ nivel: proximoNivel, requisitos: validacao.requisitos });
        break;
      }
    }

    experienciaDisponivel -= custo;
    experienciaConsumida += custo;
    nivelAtual = proximoNivel;
    quantidadeEvolucoes += 1;
    progressoes.push({ nivelAnterior: proximoNivel - 1, novoNivel: proximoNivel, custo, excedenteDoNivel: experienciaDisponivel });

    if (nivelAtual >= maximo) break;
  }

  return {
    nivelAnterior: nivel,
    novoNivel: nivelAtual,
    experienciaAnterior: inicial,
    experienciaConquistada: conquistada,
    experienciaConsumida,
    experienciaExcedente: nivelAtual >= maximo ? experienciaDisponivel : experienciaDisponivel,
    proximoCusto: nivelAtual >= maximo ? null : (modalidade === 'artes'
      ? calcularCustoEvolucaoArte(nivelAtual, complexidade)
      : calcularCustoEvolucaoAptidao(nivelAtual, complexidade)),
    quantidadeEvolucoes,
    aprendizado: nivel === 0,
    nivelMaximoAtingido: nivelAtual >= maximo,
    progressoes,
    requisitosImpeditivos,
  };
};

export const finalizarSessaoTreinamento = (sessao, sessaoComRecompensas = sessao) => {
  if (sessao?.estado === ESTADOS_TREINAMENTO.FINALIZADO) {
    throw new Error('A sessão já está finalizada.');
  }
  if (sessaoComRecompensas?.estado === ESTADOS_TREINAMENTO.FINALIZADO) {
    throw new Error('A sessão já está finalizada.');
  }
  if (!sessaoComRecompensas.recompensas?.length) {
    throw new Error('Não há recompensas válidas para finalizar a sessão.');
  }
  if (!sessaoComRecompensas.recompensas.every(recompensa => recompensa.aplicada)) {
    throw new Error('Todas as recompensas devem ser aplicadas antes da finalização.');
  }
  return { ...sessaoComRecompensas, estado: ESTADOS_TREINAMENTO.FINALIZADO };
};

export const aplicarRecompensasTreinamento = sessao => {
  if (!sessao) throw new Error('Sessão de treinamento inválida.');
  if (sessao.estado === ESTADOS_TREINAMENTO.FINALIZADO) {
    throw new Error('Sessão já finalizada; recompensas não podem ser aplicadas novamente.');
  }
  if (!Array.isArray(sessao.recompensas) || sessao.recompensas.length === 0) {
    throw new Error('Não há recompensas válidas.');
  }
  if (sessao.recompensas.every(recompensa => recompensa.aplicada)) return sessao;

  return {
    ...sessao,
    recompensas: sessao.recompensas.map(recompensa => ({ ...recompensa, aplicada: true })),
  };
};

export const prepararPatchAtributoTreinamento = (sessao, personagemTreinamento = {}, personagemAtributos = {}) => {
  if (sessao.modalidade !== MODALIDADES_TREINAMENTO.ATRIBUTOS || !sessao.resultado) {
    throw new Error('Sessão não contém recompensas de atributo válidas.');
  }

  const objetivoId = sessao.objetivoId;
  const novoNivel = sessao.resultado.nivelNovo;
  const novoXp = sessao.resultado.xpAtual;

  return {
    treinamento: { ...personagemTreinamento, [objetivoId]: { nivel: novoNivel, xpAtual: novoXp } },
    atributosBase: { ...personagemAtributos, [objetivoId]: novoNivel },
  };
};

export const CONFIGURACOES_COMPLEXIDADE = Object.freeze({
  Simples: 0,
  Comum: 1,
  Incomum: 2,
  Complexa: 3,
  Superior: 4,
  Avançada: 5,
  Extrema: 7,
  Transcendente: 10,
});

export const CONFIGURACOES_AFINIDADE = Object.freeze({
  Incompatível: 5,
  'Muito baixa': 3,
  Baixa: 1,
  Neutra: 0,
  Alta: -1,
  'Muito alta': -2,
  Excepcional: -3,
  Perfeita: -5,
});

export const OBSTACULO_BASE_TREINAMENTO = 5;

export const MULTIPLICADORES_EXPERIENCIA_COMPLEXIDADE = Object.freeze({
  Simples: 1,
  Comum: 1.25,
  Incomum: 1.5,
  Complexa: 2,
  Superior: 2.5,
  Avançada: 3,
  Extrema: 4,
  Transcendente: 5,
});

export const CURVA_EXP_DOMINANCIA_ARTES = Object.freeze({
  0: 100,
  1: 250,
  2: 500,
  3: 1000,
  4: 2000,
});

const normalizarNomeConfiguracao = valor =>
  typeof valor === 'string'
    ? valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
    : '';

export const obterConfiguracaoComplexidade = valor => {
  const nome = typeof valor === 'string'
    ? Object.keys(CONFIGURACOES_COMPLEXIDADE).find(item => normalizarNomeConfiguracao(item) === normalizarNomeConfiguracao(valor))
    : null;
  const nomeValido = nome ?? 'Comum';
  return {
    nome: nomeValido,
    modificador: CONFIGURACOES_COMPLEXIDADE[nomeValido],
    multiplicadorExperiencia: MULTIPLICADORES_EXPERIENCIA_COMPLEXIDADE[nomeValido],
  };
};

export const obterConfiguracaoAfinidade = valor => {
  const nome = typeof valor === 'string'
    ? Object.keys(CONFIGURACOES_AFINIDADE).find(item => normalizarNomeConfiguracao(item) === normalizarNomeConfiguracao(valor))
    : null;
  const nomeValido = nome ?? 'Neutra';
  return { nome: nomeValido, modificador: CONFIGURACOES_AFINIDADE[nomeValido] };
};

export const normalizarModificadoresTreinamento = (modificadores = []) => {
  if (!Array.isArray(modificadores) || modificadores.length === 0) {
    return { modificadores: [], modificadoresAdicionais: 0 };
  }

  const vistos = new Set();
  const normalizados = modificadores.flatMap(modificador => {
    if (!modificador || typeof modificador !== 'object') return [];
    if (modificador.condicaoAtiva === false) return [];

    const identificador = typeof modificador.identificador === 'string'
      ? modificador.identificador.trim()
      : typeof modificador.id === 'string' ? modificador.id.trim() : '';
    if (identificador && vistos.has(identificador)) return [];

    const valor = Number(modificador.valor);
    if (!Number.isFinite(valor) || !Number.isInteger(valor)) return [];

    if (identificador) vistos.add(identificador);
    return [{
      identificador: identificador || null,
      origem: typeof modificador.origem === 'string' ? modificador.origem : 'desconhecida',
      descricao: typeof modificador.descricao === 'string' ? modificador.descricao : '',
      valor,
      tipo: typeof modificador.tipo === 'string' ? modificador.tipo : 'geral',
      condicaoAtiva: modificador.condicaoAtiva !== false,
    }];
  });

  return {
    modificadores: normalizados,
    modificadoresAdicionais: normalizados.reduce((total, modificador) => total + modificador.valor, 0),
  };
};

export const calcularDificuldadeHibrida = ({
  modalidade = null,
  obstaculoBase = OBSTACULO_BASE_TREINAMENTO,
  complexidade = 'Comum',
  nivelAtual = 0,
  afinidade = 'Neutra',
  modificadores = [],
} = {}) => {
  const baseNumero = Number(obstaculoBase);
  const obstaculoBaseNormalizado = Number.isFinite(baseNumero)
    ? Math.max(1, Math.trunc(baseNumero))
    : OBSTACULO_BASE_TREINAMENTO;

  const nivelNumero = Number(nivelAtual);
  if (!Number.isFinite(nivelNumero) || !Number.isInteger(nivelNumero) || nivelNumero < 0) {
    throw new Error('O nível atual da dificuldade híbrida é inválido.');
  }

  if (modalidade === 'artes' && nivelNumero > 5) {
    throw new Error('A dominância máxima de uma Arte é 5.');
  }

  const configuracaoComplexidade = obterConfiguracaoComplexidade(complexidade);
  const configuracaoAfinidade = obterConfiguracaoAfinidade(afinidade);
  const modificadorNivel = modalidade === 'artes'
    ? nivelNumero * 2
    : modalidade === 'aptidoes' ? nivelNumero : 0;
  const normalizados = normalizarModificadoresTreinamento(modificadores);

  const obstaculoFinal = Math.max(1, Math.round(
    obstaculoBaseNormalizado
    + configuracaoComplexidade.modificador
    + modificadorNivel
    + configuracaoAfinidade.modificador
    + normalizados.modificadoresAdicionais
  ));

  return {
    obstaculoBase: obstaculoBaseNormalizado,
    complexidade: configuracaoComplexidade.nome,
    modificadorComplexidade: configuracaoComplexidade.modificador,
    nivelAtual: nivelNumero,
    modificadorNivel,
    afinidade: configuracaoAfinidade.nome,
    modificadorAfinidade: configuracaoAfinidade.modificador,
    modificadoresAdicionais: normalizados.modificadoresAdicionais,
    modificadores: normalizados.modificadores,
    obstaculoFinal,
  };
};

export const obterNiveisEfetivosAptidao = (catalogo = null, nivelAtual = 0) => {
  const atual = inteiroNaoNegativo(nivelAtual);
  const progressao = Array.isArray(catalogo?.progressaoNiveis) ? catalogo.progressaoNiveis : [];

  if (progressao.length === 0) {
    const maximo = Number(catalogo?.nivelMaximo);
    if (Number.isFinite(maximo) && Number.isInteger(maximo) && maximo >= 0) {
      const podeEvoluir = atual < maximo;
      return { valido: true, nivelMaximo: maximo, proximoNivel: podeEvoluir ? atual + 1 : null, podeEvoluir };
    }
    return { valido: false, motivo: 'A Aptidão não possui níveis cadastrados nem nível máximo válido.', nivelMaximo: 0, proximoNivel: null, podeEvoluir: false };
  }

  const niveis = progressao.map(item => Number(item?.nivel)).filter(valor => Number.isInteger(valor) && valor >= 1);
  if (niveis.length !== progressao.length || new Set(niveis).size !== niveis.length) {
    return { valido: false, motivo: 'A progressão da Aptidão contém níveis inválidos ou duplicados.', nivelMaximo: 0, proximoNivel: null, podeEvoluir: false };
  }

  niveis.sort((a, b) => a - b);
  if (niveis[0] !== 1 || niveis.some((nivel, indice) => nivel !== indice + 1)) {
    return { valido: false, motivo: 'A progressão da Aptidão não é sequencial a partir do nível 1.', nivelMaximo: 0, proximoNivel: null, podeEvoluir: false };
  }

  const nivelMaximo = niveis[niveis.length - 1];
  const podeEvoluir = atual >= 0 && atual < nivelMaximo;
  return { valido: true, nivelMaximo, proximoNivel: podeEvoluir ? atual + 1 : null, podeEvoluir };
};

export const validarRequisitosTreinamento = (requisitos = undefined, personagem = {}) => {
  if (requisitos == null) return { atendidos: true, estado: 'sem_requisitos', requisitos: [] };
  if (!Array.isArray(requisitos)) return { atendidos: false, estado: 'indisponivel', motivo: 'Formato de requisitos não suportado.', requisitos: [] };
  if (requisitos.length === 0) return { atendidos: true, estado: 'sem_requisitos', requisitos: [] };

  const avaliados = requisitos.flatMap(requisito => {
    if (!requisito || typeof requisito !== 'object') return [];
    if (requisito.tipo === 'atributo') {
      const chave = typeof requisito.atributo === 'string' ? requisito.atributo : '';
      const minimo = Number(requisito.minimo);
      const atual = Number(personagem?.atributosBase?.[chave]);
      if (!chave || !Number.isFinite(minimo) || !Number.isFinite(atual)) {
        return [{ ...requisito, atendido: false, motivo: 'Requisito de atributo não pôde ser interpretado.' }];
      }
      return [{ ...requisito, atual, minimo, atendido: atual >= minimo }];
    }
    return [{ ...requisito, atendido: false, motivo: 'Tipo de requisito ainda não suportado.' }];
  });

  return {
    atendidos: avaliados.length > 0 && avaliados.every(requisito => requisito.atendido),
    estado: avaliados.every(requisito => requisito.atendido) ? 'atendidos' : 'nao_atendidos',
    requisitos: avaliados,
  };
};

export const prepararDificuldadeHibridaSessao = (sessao, {
  personagem = {},
  obstaculoBase = OBSTACULO_BASE_TREINAMENTO,
  complexidade = 'Comum',
  afinidade = 'Neutra',
  modificadores = [],
  requisitos = sessao?.configuracao?.requisitos,
} = {}) => {
  if (!sessao || ![MODALIDADES_TREINAMENTO.ARTES, MODALIDADES_TREINAMENTO.APTIDOES].includes(sessao.modalidade)) {
    throw new Error('A dificuldade híbrida está disponível apenas para Artes e Aptidões.');
  }

  const dificuldade = calcularDificuldadeHibrida({
    modalidade: sessao.modalidade,
    obstaculoBase,
    complexidade,
    nivelAtual: sessao.progresso.nivelAtual,
    afinidade,
    modificadores,
  });
  const requisitosValidacao = validarRequisitosTreinamento(requisitos, personagem);

  return {
    ...sessao,
    configuracao: {
      ...sessao.configuracao,
      dificuldadeBase: dificuldade.obstaculoBase,
      obstaculoFinal: dificuldade.obstaculoFinal,
      complexidade: dificuldade.complexidade,
      afinidade: dificuldade.afinidade,
      dificuldadeHibrida: dificuldade,
      requisitosValidacao,
    },
    execucao: { ...sessao.execucao, obstaculos: [dificuldade.obstaculoFinal] },
  };
};

export const criarIdProgressaoTreinamento = (modalidade, conteudoId) => {
  if (!['arte', 'aptidao'].includes(modalidade)) throw new Error('Modalidade de progresso inválida.');
  if (typeof conteudoId !== 'string' || !conteudoId.trim()) throw new Error('Identificador do conteúdo inválido.');
  const seguro = conteudoId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${modalidade}__${seguro}`;
};

export const normalizarAtributosAssociadosArte = (configuracoes = []) => {
  const aceitos = new Set(['forca', 'vitalidade', 'agilidade', 'inteligencia', 'percepcao', 'sorte']);
  if (!Array.isArray(configuracoes)) return [];

  const vistos = new Set();
  const normalizados = [];
  for (const configuracao of configuracoes) {
    if (!configuracao || typeof configuracao !== 'object') continue;
    const atributoId = typeof configuracao.atributoId === 'string' ? configuracao.atributoId.trim().toLowerCase() : '';
    const percentual = Number(configuracao.percentual);
    if (!aceitos.has(atributoId) || !Number.isFinite(percentual) || percentual < 0 || percentual > 100) continue;
    if (vistos.has(atributoId)) continue;
    vistos.add(atributoId);
    normalizados.push({ atributoId, percentual });
  }
  return normalizados;
};

export const validarNucleoArteTreinamento = (nucleos = [], nucleoId = '') => {
  if (typeof nucleoId !== 'string' || !nucleoId.trim()) {
    return { valido: false, nucleoId: null, motivo: 'Selecione um núcleo para adquirir a Arte.' };
  }
  const existe = Array.isArray(nucleos) && nucleos.some(nucleo => nucleo?.id === nucleoId);
  return existe
    ? { valido: true, nucleoId, motivo: null }
    : { valido: false, nucleoId: null, motivo: 'O núcleo selecionado não pertence ao personagem.' };
};

export const aplicarResultadoProgressaoArte = ({
  nivelAtual = 0,
  experienciaAtual = 0,
  experienciaConquistada = 0,
} = {}, complexidade = 'Comum') => {
  const nivel = Number(nivelAtual);
  const atual = Number(experienciaAtual);
  const conquistada = Number(experienciaConquistada);
  if (!Number.isInteger(nivel) || nivel < 0 || nivel > 5) throw new Error('Dominância da Arte inválida.');
  if (!Number.isFinite(atual) || atual < 0 || !Number.isFinite(conquistada) || conquistada < 0) throw new Error('Experiência da Arte inválida.');

  const resultado = processarProgressaoTreinamento({
    modalidade: 'artes',
    nivelInicial: nivel,
    experienciaInicial: atual,
    experienciaConquistada: conquistada,
    complexidade,
  });

  return {
    dominioNovo: resultado.novoNivel,
    experienciaExcedente: resultado.experienciaExcedente,
    experienciaAtual: atual + conquistada - resultado.experienciaConsumida,
    evoluiu: resultado.quantidadeEvolucoes > 0,
    adquirido: nivel >= 1 || resultado.novoNivel >= 1,
    progresso: resultado,
  };
};

export const normalizarOrigemNivelAptidao = origem =>
  origem === 'treinamento' ? 'treinamento' : 'pontos';

export const contarPontosAptidoesPorOrigem = (adquiridas = []) => {
  if (!Array.isArray(adquiridas)) return 0;
  return adquiridas.reduce((total, item) => {
    const nivel = Math.max(0, Number(item?.nivel ?? 0) || 0);
    if (nivel === 0) return total;
    const origens = item?.origemNiveis && typeof item.origemNiveis === 'object' ? item.origemNiveis : {};
    let pontos = 0;
    for (let nivelIterado = 1; nivelIterado <= nivel; nivelIterado += 1) {
      if (normalizarOrigemNivelAptidao(origens[nivelIterado]) === 'pontos') pontos += 1;
    }
    return total + pontos;
  }, 0);
};

export const obterBeneficiosAptidaoAteNivel = (catalogo = null, nivelAtual = 0) => {
  const nivel = inteiroNaoNegativo(nivelAtual);
  const niveis = Array.isArray(catalogo?.progressaoNiveis) ? catalogo.progressaoNiveis : [];
  const desbloqueados = niveis
    .filter(item => Number(item?.nivel) >= 1 && Number(item.nivel) <= nivel)
    .sort((a, b) => Number(a.nivel) - Number(b.nivel));

  return {
    bonusNumericos: desbloqueados.filter(item => item.possuiBonus === false).length,
    narrativos: desbloqueados
      .filter(item => item.possuiBonus === true)
      .map(item => item.bonus?.descricaoCompleta || item.bonus?.descricaoCurta || '')
      .filter(Boolean),
    niveis: desbloqueados,
  };
};

export const calcularResetAptidao = (origemNiveis = undefined, nivelAtual = null) => {
  let nivel = Number(nivelAtual);
  if (!Number.isInteger(nivel) || nivel < 0) {
    const origensNumericas = origemNiveis && typeof origemNiveis === 'object'
      ? Object.keys(origemNiveis).map(Number).filter(Number.isInteger)
      : [];
    nivel = origensNumericas.length ? Math.max(...origensNumericas) : 0;
  }

  const origens = origemNiveis && typeof origemNiveis === 'object' ? origemNiveis : {};
  const removidos = [];
  const treinados = [];

  for (let indice = 1; indice <= nivel; indice += 1) {
    if (Object.prototype.hasOwnProperty.call(origens, indice)
      && normalizarOrigemNivelAptidao(origens[indice]) === 'pontos') {
      removidos.push(indice);
    } else if (Object.prototype.hasOwnProperty.call(origens, indice)
      && normalizarOrigemNivelAptidao(origens[indice]) === 'treinamento') {
      treinados.push(indice);
    } else {
      removidos.push(indice);
    }
  }

  return {
    nivelNovo: treinados.length,
    pontosReembolsados: removidos.length,
    origemReorganizada: Object.fromEntries(treinados.map((_, indice) => [indice + 1, 'treinamento'])),
    niveisRemovidosPorPontos: removidos,
  };
};

export const validarConflitoSessaoAptidao = (sessaoPreparada = {}, registroAtual = null) => {
  if (!sessaoPreparada || typeof sessaoPreparada !== 'object') return { conflito: true, motivo: 'sessao-invalida' };
  if (registroAtual == null) return { conflito: true, motivo: 'registro-removido' };
  const nivelPreparado = Number(sessaoPreparada.nivelPreparado);
  const nivelAtual = Number(registroAtual.nivel);
  if (!Number.isFinite(nivelPreparado) || !Number.isFinite(nivelAtual)) return { conflito: true, motivo: 'nivel-invalido' };
  if (nivelPreparado !== nivelAtual) return { conflito: true, motivo: 'nivel-alterado' };
  return { conflito: false, motivo: null };
};

export const normalizarConfiguracaoTreinamentoConteudo = (conteudo = {}) => {
  const configuracao = conteudo && typeof conteudo === 'object' ? conteudo : {};
  const treinamento = configuracao.treinamento && typeof configuracao.treinamento === 'object'
    ? configuracao.treinamento
    : {};
  const obstaculoNumero = Number(configuracao.obstaculoBase ?? treinamento.obstaculoBase);

  return {
    obstaculoBase: Number.isFinite(obstaculoNumero)
      ? Math.max(1, Math.trunc(obstaculoNumero))
      : OBSTACULO_BASE_TREINAMENTO,
    complexidade: obterConfiguracaoComplexidade(configuracao.complexidade ?? treinamento.complexidade).nome,
    afinidade: obterConfiguracaoAfinidade(configuracao.afinidade ?? treinamento.afinidade).nome,
    modificadores: Array.isArray(configuracao.modificadoresDificuldade)
      ? configuracao.modificadoresDificuldade
      : Array.isArray(treinamento.modificadoresDificuldade)
        ? treinamento.modificadoresDificuldade
        : [],
    atributosAssociados: Array.isArray(treinamento.atributosAssociados)
      ? treinamento.atribulosAssociados
      : Array.isArray(configuracao.atributosAssociados)
        ? configuracao.atributosAssociados
        : [],
    requisitos: Array.isArray(configuracao.requisitos)
      ? configuracao.requisitos
      : Array.isArray(treinamento.requisitos)
        ? treinamento.requisitos
        : undefined,
    requisitosPorNivel: configuracao.requisitosPorNivel && typeof configuracao.requisitosPorNivel === 'object'
      ? configuracao.requisitosPorNivel
      : treinamento.requisitosPorNivel && typeof treinamento.requisitosPorNivel === 'object'
        ? treinamento.requisitosPorNivel
        : {},
  };
};

export const calcularRecompensaPendenteAptidao = ({
  nivelAtual = 0,
  nivelMaximo = null,
  progressaoNiveis = null,
  experienciaAcumulada = 0,
  experienciaConquistada = 0,
  complexidade = 'Comum',
} = {}) => {
  const nivel = inteiroNaoNegativo(nivelAtual);
  const acumulada = inteiroNaoNegativo(experienciaAcumulada);
  const conquistada = inteiroNaoNegativo(experienciaConquistada);
  let maximo = nivelMaximo == null ? null : inteiroNaoNegativo(nivelMaximo);

  if (Array.isArray(progressaoNiveis) && progressaoNiveis.length > 0) {
    const niveis = progressaoNiveis
      .map(item => Number(item?.nivel))
      .filter(Number.isInteger)
      .filter(valor => valor >= 1);

    if (niveis.length === progressaoNiveis.length
      && new Set(niveis).size === niveis.length
      && niveis.length > 0) {
      niveis.sort((a, b) => a - b);
      if (niveis[0] === 1 && niveis.every((valor, indice) => valor === indice + 1)) {
        maximo = niveis[niveis.length - 1];
      }
    }
  }

  const experienciaTotal = acumulada + conquistada;

  if (maximo == null || nivel >= maximo) {
    return {
      nivelAtual: nivel,
      nivelMaximo: maximo,
      proximoNivel: null,
      experienciaAcumulada: experienciaTotal,
      experienciaNecessaria: null,
      recompensaPendente: false,
      experienciaExcedentePotencial: 0,
      nivelMaximoAtingido: true,
      experienciaPreservada: experienciaTotal,
    };
  }

  const proximoNivel = nivel + 1;
  const experienciaNecessaria = calcularCustoEvolucaoAptidao(nivel, complexidade);
  const recompensaPendente = experienciaTotal >= experienciaNecessaria;

  return {
    nivelAtual: nivel,
    nivelMaximo: maximo,
    proximoNivel,
    experienciaAcumulada: experienciaTotal,
    experienciaNecessaria,
    recompensaPendente,
    experienciaExcedentePotencial: recompensaPendente
      ? experienciaTotal - experienciaNecessaria
      : 0,
    nivelMaximoAtingido: false,
    experienciaPreservada: experienciaTotal,
  };
};

export const validarPontosRecompensaAptidao = ({
  adquiridas = [],
  atributosBase = {},
  atributosExtra = {},
  atributosBonus = {},
  bonusCultivoPrimarios = {},
  refinoCorporal = {},
  marEspiritualNivel = 0,
  aptidoesGanhas = 0,
  recompensaPendente = false,
  mestreConcedeuPonto = false,
} = {}) => {
  if (!recompensaPendente) {
    const atualSemPendente = contarPontosAptidoesPorOrigem(adquiridas);
    const ganhasSemPendente = inteiroNaoNegativo(aptidoesGanhas);
    const primariosSemPendente = calcularPrimariosTotais(
      atributosBase,
      atributosExtra,
      atributosBonus,
      bonusCultivoPrimarios,
      refinoCorporal,
      marEspiritualNivel,
    );
    const maximoSemPendente = calcularMaximoAptidoes(primariosSemPendente, ganhasSemPendente);

    return {
      atualAntes: atualSemPendente,
      ganhasAntes: ganhasSemPendente,
      maximoAntes: maximoSemPendente,
      pontosDisponiveis: Math.max(0, maximoSemPendente - atualSemPendente),
      pontoAdicionalConcedido: false,
      resgatePermitido: false,
      atualProjetado: atualSemPendente,
      ganhasProjetado: ganhasSemPendente,
      maximoProjetado: maximoSemPendente,
      recompensaPermanecePendente: false,
      motivoBloqueio: 'recompensa-nao-pendente',
    };
  }

  const atualAntes = contarPontosAptidoesPorOrigem(adquiridas);
  const ganhasAntes = inteiroNaoNegativo(aptidoesGanhas);
  const primariosTotais = calcularPrimariosTotais(
    atributosBase,
    atributosExtra,
    atributosBonus,
    bonusCultivoPrimarios,
    refinoCorporal,
    marEspiritualNivel,
  );
  const maximoAntes = calcularMaximoAptidoes(primariosTotais, ganhasAntes);
  const pontoAdicionalConcedido = Boolean(mestreConcedeuPonto);
  const ganhasSimulado = pontoAdicionalConcedido
    ? ganhasAntes + 1
    : ganhasAntes;
  const maximoSimulado = calcularMaximoAptidoes(primariosTotais, ganhasSimulado);
  const pontosDisponiveisAntes = Math.max(0, maximoAntes - atualAntes);

  let resgatePermitido = false;
  let motivoBloqueio = null;

  if (atualAntes >= maximoAntes && !pontoAdicionalConcedido) {
    resgatePermitido = false;
    motivoBloqueio = 'limite-sem-ponto-disponivel';
  } else if (atualAntes >= maximoSimulado) {
    resgatePermitido = false;
    motivoBloqueio = 'limite-excedido-ou-atingido';
  } else {
    resgatePermitido = true;
  }

  const atualProjetado = resgatePermitido ? atualAntes + 1 : atualAntes;
  const ganhasProjetado = resgatePermitido ? ganhasSimulado : ganhasAntes;
  const maximoProjetado = resgatePermitido ? maximoSimulado : maximoAntes;

  return {
    atualAntes,
    ganhasAntes,
    maximoAntes,
    pontosDisponiveis: pontosDisponiveisAntes,
    pontoAdicionalConcedido,
    resgatePermitido,
    atualProjetado,
    ganhasProjetado,
    maximoProjetado,
    recompensaPermanecePendente: !resgatePermitido,
    motivoBloqueio,
  };
};
