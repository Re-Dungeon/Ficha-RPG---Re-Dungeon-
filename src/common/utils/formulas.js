import {
  calcularBonusDantian,
  calcularBonusMeridianos,
  calcularBonusMarEspiritual,
  calcularBonusRefinoCorporal,
} from './corpoImortal';

const PRIMARIOS = [
  'forca',
  'vitalidade',
  'agilidade',
  'inteligencia',
  'percepcao',
  'sorte',
];

export const normalizarPermissaoCultivo = valor => {
  if (typeof valor === 'boolean') {
    return valor;
  }

  if (typeof valor === 'number') {
    return valor > 0;
  }

  if (typeof valor === 'string') {
    const texto = valor.trim().toLowerCase();
    return ['true', 'yes', 'allow', 'allowed', 'permitido', 'permitida', 'ativo', 'enabled', 'on'].includes(
      texto,
    );
  }

  if (Array.isArray(valor)) {
    return valor.length > 0;
  }

  if (valor && typeof valor === 'object') {
    return Object.values(valor).some(item => normalizarPermissaoCultivo(item));
  }

  return false;
};

const normalizarChaveCultivo = texto =>
  String(texto ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_\s]+/g, '');

const chavesEquivalentesCultivo = (chaveA, chaveB) => {
  const normalizadas = [chaveA, chaveB].map(normalizarChaveCultivo);
  const alias = {
    hp: ['hp', 'saude', 'saúde', 'health', 'vida'],
    energia: ['energia', 'energy'],
    fadiga: ['fadiga', 'fatiga', 'fatigue'],
    prontidao: ['prontidao', 'prontidão'],
    ataque: ['ataque', 'attack'],
    defesa: ['defesa', 'defense'],
    reacao: ['reacao', 'reaction'],
    precisao: ['precisao', 'precision'],
    evasao: ['evasao', 'evade', 'evasão'],
    forca: ['forca', 'strength'],
    vitalidade: ['vitalidade', 'vitality'],
    agilidade: ['agilidade', 'agility'],
    inteligencia: ['inteligencia', 'intelligence'],
    percepcao: ['percepcao', 'perception'],
    sorte: ['sorte', 'luck'],
  };

  return normalizadas.some(chave =>
    Object.values(alias).some(valor => {
      const conjunto = new Set(valor);
      return conjunto.has(chave) && normalizadas.every(item => conjunto.has(item) || item === chave);
    }),
  );
};

const mesclarObjetosCultivo = (alvo, origem) => {
  if (!origem || typeof origem !== 'object') {
    return alvo;
  }

  Object.entries(origem).forEach(([chave, valor]) => {
    if (valor && typeof valor === 'object' && !Array.isArray(valor) && valor.constructor === Object) {
      alvo[chave] = alvo[chave] && typeof alvo[chave] === 'object' && !Array.isArray(alvo[chave])
        ? mesclarObjetosCultivo(alvo[chave], valor)
        : mesclarObjetosCultivo({}, valor);
      return;
    }

    alvo[chave] = valor;
  });

  return alvo;
};

export const resolverPermissaoCultivoPorAtributo = (reino, grupo, chave) => {
  const base = mesclarObjetosCultivo(
    {},
    reino?.regrasCultivo ?? {},
  );
  mesclarObjetosCultivo(base, reino?.regras ?? {});
  const gruposMap = {
    primarios: ['atributosPrincipais', 'principais', 'primarios'],
    secundarios: ['atributosSecundarios', 'secundarios'],
    status: ['status', 'statusPermitidos'],
  };

  const normalizarGrupo = valor => normalizarChaveCultivo(valor);
  const grupoBusca = normalizarGrupo(grupo);
  const aliases = (gruposMap[grupo] ?? [grupo]).map(normalizarGrupo);

  const extrairPermissaoDireta = valor => {
    if (valor === undefined || valor === null) {
      return undefined;
    }

    if (typeof valor === 'boolean' || typeof valor === 'number' || typeof valor === 'string') {
      return normalizarPermissaoCultivo(valor);
    }

    if (Array.isArray(valor)) {
      return valor.some(item => extrairPermissaoDireta(item) === true) ? true : undefined;
    }

    if (typeof valor === 'object') {
      const camposPermissao = ['permitido', 'permitida', 'enabled', 'ativo', 'allowed', 'valor', 'status'];
      for (const campo of camposPermissao) {
        if (valor[campo] !== undefined) {
          return normalizarPermissaoCultivo(valor[campo]);
        }
      }
      return undefined;
    }

    return undefined;
  };

  const encontrarPermissaoAtributoNoGrupo = (valorGrupo, chaveBusca) => {
    if (valorGrupo === undefined || valorGrupo === null) {
      return undefined;
    }

    if (typeof valorGrupo === 'boolean' || typeof valorGrupo === 'number' || typeof valorGrupo === 'string') {
      return undefined;
    }

    if (Array.isArray(valorGrupo)) {
      for (const item of valorGrupo) {
        const encontrado = encontrarPermissaoAtributoNoGrupo(item, chaveBusca);
        if (encontrado !== undefined) {
          return encontrado;
        }
      }
      return undefined;
    }

    if (typeof valorGrupo !== 'object') {
      return undefined;
    }

    for (const [chaveAtual, valor] of Object.entries(valorGrupo)) {
      if (chavesEquivalentesCultivo(chaveAtual, chaveBusca)) {
        return extrairPermissaoDireta(valor) ?? normalizarPermissaoCultivo(valor);
      }

      const encontrado = encontrarPermissaoAtributoNoGrupo(valor, chaveBusca);
      if (encontrado !== undefined) {
        return encontrado;
      }
    }

    return undefined;
  };

  const permissoesExplicitas = [
    base?.permissoes,
    base?.categorias,
    base?.configuracao,
    base?.rules,
    base,
  ].filter(item => item && typeof item === 'object');

  const grupoExplicito = permissoesExplicitas.find(item => {
    const entrada =
      item[grupoBusca] ??
      Object.entries(item).find(([key]) => chavesEquivalentesCultivo(key, grupoBusca))?.[1];
    return entrada !== undefined;
  });

  if (grupoExplicito) {
    const valorGrupo =
      grupoExplicito[grupoBusca] ??
      Object.entries(grupoExplicito).find(([key]) => chavesEquivalentesCultivo(key, grupoBusca))?.[1];

    if (
      typeof valorGrupo === 'boolean' ||
      typeof valorGrupo === 'number' ||
      typeof valorGrupo === 'string'
    ) {
      return normalizarPermissaoCultivo(valorGrupo);
    }

    const grupoPermitido = extrairPermissaoDireta(valorGrupo) ?? (valorGrupo && typeof valorGrupo === 'object' ? true : false);
    const permissaoAtributo = encontrarPermissaoAtributoNoGrupo(valorGrupo, chave);

    if (grupoPermitido === false) {
      return false;
    }

    if (permissaoAtributo === undefined) {
      return false;
    }

    return Boolean(grupoPermitido) && Boolean(permissaoAtributo);
  }

  const gruposEscolhidos = new Set([
    ...aliases,
    ...Object.keys(gruposMap).map(normalizarGrupo),
  ]);

  const grupoDiferenteExplicito = permissoesExplicitas.some(item => {
    const entradas = Object.entries(item).filter(([key]) => gruposEscolhidos.has(normalizarGrupo(key)));
    return entradas.some(([, valor]) => {
      const valorNormalizado = valor;
      return typeof valorNormalizado === 'boolean' || typeof valorNormalizado === 'number' || typeof valorNormalizado === 'string';
    });
  });

  if (grupoDiferenteExplicito) {
    return false;
  }

  const listaAtributos = Array.isArray(base?.atributos)
    ? base.atributos
    : Array.isArray(base?.atributosPermitidos)
      ? base.atributosPermitidos
      : [];

  const item = listaAtributos.find(entry => {
    const ids = [entry?.id, entry?.chave, entry?.nome, entry?.atributo, entry?.key].filter(Boolean);

    return ids.some(id => chavesEquivalentesCultivo(id, chave));
  });

  if (item && item.permitido !== undefined) {
    return normalizarPermissaoCultivo(item.permitido);
  }

  return false;
};

// Extrai um número válido de um valor que pode representar um limite.
// Retorna `undefined` quando não há limite válido (null/undefined/''/não-numérico).
export const extrairNumeroLimite = valor => {
  if (valor === null || valor === undefined) return undefined;
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : undefined;
  if (typeof valor === 'string') {
    const s = valor.trim();
    if (s === '') return undefined;
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
};

export const podeAdicionarPontoCultivo = ({
  atual = 0,
  proximo = atual + 1,
  limite,
  permitido = true,
}) => {
  if (permitido === false) {
    return false;
  }

  const limiteNumero = extrairNumeroLimite(limite);
  if (limiteNumero === undefined) {
    return true;
  }

  return Number(proximo) <= Number(limiteNumero);
};

// Resolve o limite (se existir) de Pontos de Cultivo para um atributo específico
// dentro da configuração de um Reino. Retorna um número (0 é válido) ou
// `undefined` quando não há limite configurado.
export const resolverLimiteCultivoPorAtributo = (reino, grupo, chave) => {
  const base = mesclarObjetosCultivo({}, reino?.regrasCultivo ?? {});
  mesclarObjetosCultivo(base, reino?.regras ?? {});

  const normalizarGrupo = valor => normalizarChaveCultivo(valor);
  const grupoBusca = normalizarGrupo(grupo);

  const extrairLimiteDireto = valor => {
    if (valor === undefined || valor === null) return undefined;
    if (typeof valor === 'object') {
      if (valor.limite !== undefined) return extrairNumeroLimite(valor.limite);
      if (valor.limit !== undefined) return extrairNumeroLimite(valor.limit);
      if (valor.max !== undefined) return extrairNumeroLimite(valor.max);
      return undefined;
    }
    return extrairNumeroLimite(valor);
  };

  const encontrarLimiteAtributoNoGrupo = (valorGrupo, chaveBusca) => {
    if (valorGrupo === undefined || valorGrupo === null) return undefined;
    if (typeof valorGrupo === 'boolean' || typeof valorGrupo === 'number' || typeof valorGrupo === 'string') {
      return undefined;
    }
    if (Array.isArray(valorGrupo)) {
      for (const item of valorGrupo) {
        const encontrado = encontrarLimiteAtributoNoGrupo(item, chaveBusca);
        if (encontrado !== undefined) return encontrado;
      }
      return undefined;
    }
    if (typeof valorGrupo !== 'object') return undefined;

    for (const [chaveAtual, valor] of Object.entries(valorGrupo)) {
      if (chavesEquivalentesCultivo(chaveAtual, chaveBusca)) {
        const direto = extrairLimiteDireto(valor);
        if (direto !== undefined) return direto;
        // Se não houver campo `limite` direto, mas o objeto for numérico/primário,
        // tente extrair diretamente (ex.: { forca: 5 }).
        const tentativa = extrairNumeroLimite(valor);
        if (tentativa !== undefined) return tentativa;
      }

      const encontrado = encontrarLimiteAtributoNoGrupo(valor, chaveBusca);
      if (encontrado !== undefined) return encontrado;
    }

    return undefined;
  };

  const permissoesExplicitas = [
    base?.permissoes,
    base?.categorias,
    base?.configuracao,
    base?.rules,
    base,
  ].filter(item => item && typeof item === 'object');

  const grupoExplicito = permissoesExplicitas.find(item => {
    const entrada =
      item[grupoBusca] ?? Object.entries(item).find(([key]) => chavesEquivalentesCultivo(key, grupoBusca))?.[1];
    return entrada !== undefined;
  });

  if (grupoExplicito) {
    const valorGrupo =
      grupoExplicito[grupoBusca] ??
      Object.entries(grupoExplicito).find(([key]) => chavesEquivalentesCultivo(key, grupoBusca))?.[1];

    const limiteAtributo = encontrarLimiteAtributoNoGrupo(valorGrupo, chave);
    if (limiteAtributo !== undefined) return limiteAtributo;
    return undefined;
  }

  // Busca fallback na lista plana `atributos`/`atributosPermitidos` como último recurso.
  const listaAtributos = Array.isArray(base?.atributos)
    ? base.atributos
    : Array.isArray(base?.atributosPermitidos)
      ? base.atributosPermitidos
      : [];

  const item = listaAtributos.find(entry => {
    const ids = [entry?.id, entry?.chave, entry?.nome, entry?.atributo, entry?.key].filter(Boolean);

    return ids.some(id => chavesEquivalentesCultivo(id, chave));
  });

  if (item && item.limite !== undefined) {
    return extrairNumeroLimite(item.limite);
  }

  return undefined;
};

const somar = (...campos) => campos.reduce((total, valor) => total + (valor ?? 0), 0);

export const arredondarResultado = valor => Math.round(Number(valor));

export const arredondarStatusMaximos = statusMaximos => {
  if (!statusMaximos || typeof statusMaximos !== 'object' || Array.isArray(statusMaximos)) {
    return statusMaximos;
  }

  const maximosArredondados = { ...statusMaximos };
  ['hp', 'saude', 'energia', 'fadiga'].forEach(chave => {
    const valor = statusMaximos[chave];
    if (valor !== undefined && valor !== null && Number.isFinite(Number(valor))) {
      maximosArredondados[chave] = arredondarResultado(valor);
    }
  });
  return maximosArredondados;
};

export const arredondarRecursosStatus = (status = {}, statusMaximos = {}) => {
  const maximoPorChave = { hp: 'hp', saude: 'hp', energia: 'energia', fadiga: 'fadiga' };
  if (!status || typeof status !== 'object' || Array.isArray(status)) {
    return status;
  }

  return Object.fromEntries(
    Object.entries(status).map(([chave, recurso]) => {
      if (
        !Object.hasOwn(maximoPorChave, chave) ||
        !recurso ||
        typeof recurso !== 'object' ||
        Array.isArray(recurso)
      ) {
        return [chave, recurso];
      }

      const recursoArredondado = { ...recurso };
      if (
        recurso.atual !== undefined &&
        recurso.atual !== null &&
        Number.isFinite(Number(recurso.atual))
      ) {
        recursoArredondado.atual = arredondarResultado(recurso.atual);
      }

      const maximo =
        statusMaximos[maximoPorChave[chave]] ?? statusMaximos[chave] ?? recurso.maximo;
      if (maximo !== undefined && maximo !== null && Number.isFinite(Number(maximo))) {
        recursoArredondado.maximo = arredondarResultado(maximo);
      }

      return [chave, recursoArredondado];
    }),
  );
};

const aplicarPercentualCorpoImortal = (valor, percentual = 0) =>
  arredondarResultado(valor * (1 + percentual));

export const calcularPrimariosTotais = (
  base = {},
  extra = {},
  bonus = {},
  bonusCultivo = {},
  refinoCorporal = {},
  marEspiritualNivel = 0,
) => {
  const bonusCorpo = calcularBonusRefinoCorporal(refinoCorporal);
  const bonusMarEspiritual = calcularBonusMarEspiritual(marEspiritualNivel);
  return Object.fromEntries(
    PRIMARIOS.map(chave => {
      const total = somar(
        base[chave],
        extra[chave],
        bonus[chave],
        bonusCultivo[chave],
        bonusCorpo.primarios[chave],
        bonusMarEspiritual.primarios[chave],
      );
      const percentualCombinado =
        (bonusCorpo.percentuais.primarios[chave] ?? 0) +
        (bonusMarEspiritual.percentuais.primarios[chave] ?? 0);
      return [chave, arredondarResultado(total * (1 + percentualCombinado))];
    }),
  );
};

const somarValoresNumericos = valor => {
  if (typeof valor === 'number') {
    return Number.isFinite(valor) ? valor : 0;
  }

  if (typeof valor === 'string') {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : 0;
  }

  if (Array.isArray(valor)) {
    return valor.reduce((total, item) => total + somarValoresNumericos(item), 0);
  }

  if (valor && typeof valor === 'object') {
    return Object.values(valor).reduce(
      (total, item) => total + somarValoresNumericos(item),
      0,
    );
  }

  return 0;
};

export const calcularBonusCultivoPorAtributo = (bonusCultivo = {}, categoria, atributo) => {
  const origem = bonusCultivo?.[categoria]?.[atributo];
  return somarValoresNumericos(origem);
};

export const calcularBonusCultivoTotal = (bonusCultivo = {}) => {
  const resultado = { primarios: {}, secundarios: {}, status: {} };
  const categorias = ['primarios', 'secundarios', 'status'];

  categorias.forEach(categoria => {
    const grupo = bonusCultivo?.[categoria] ?? {};
    Object.keys(grupo).forEach(atributo => {
      const total = calcularBonusCultivoPorAtributo(bonusCultivo, categoria, atributo);
      resultado[categoria][atributo] = total;
    });
  });

  return resultado;
};

export const removerBonusCultivoPorRank = (bonusCultivo = {}, categoria, atributo, rankKey) => {
  const proximo = JSON.parse(JSON.stringify(bonusCultivo ?? {}));
  const grupoCategoria = proximo?.[categoria];
  const grupoAtributo = grupoCategoria?.[atributo];

  if (!grupoAtributo || typeof grupoAtributo === 'number') {
    return proximo;
  }

  if (rankKey in grupoAtributo) {
    delete grupoAtributo[rankKey];
  }

  if (Object.keys(grupoAtributo).length === 0) {
    delete grupoCategoria[atributo];
  }

  if (grupoCategoria && Object.keys(grupoCategoria).length === 0) {
    delete proximo[categoria];
  }

  return proximo;
};

export const calcularSecundarios = (
  primariosTotais,
  base = {},
  extra = {},
  bonus = {},
  bonusCultivo = {},
  refinoCorporal = {},
  marEspiritualNivel = 0,
  dantianNivel = 0,
  meridianos = {},
) => {
  const { forca, vitalidade, agilidade, inteligencia, percepcao, sorte } =
    primariosTotais;
  const ajuste = chave => somar(base[chave], extra[chave], bonus[chave], bonusCultivo[chave]);
  const bonusCorpo = calcularBonusRefinoCorporal(refinoCorporal);
  const bonusMarEspiritual = calcularBonusMarEspiritual(marEspiritualNivel).percentuais
    .secundarios;
  const bonusDantian = calcularBonusDantian(dantianNivel).secundarios;
  const bonusMeridianos = calcularBonusMeridianos({ meridianos });
  const defesa =
    ((vitalidade * 0.6 + agilidade * 0.3 + sorte * 0.1) / 250) * 75 +
    ajuste('defesa') +
    bonusCorpo.secundarios.defesa;
  const reacao =
    ((agilidade * 0.5 + percepcao * 0.3 + sorte * 0.2) / 250) * 6 +
    6 +
    ajuste('reacao') +
    bonusMeridianos.secundarios.reacao;
  const prontidao =
    ((agilidade * 0.6 + percepcao * 0.3 + sorte * 0.1) / 250) * 315 +
    ajuste('prontidao') +
    bonusMeridianos.secundarios.prontidao;
  const ataque =
    ((forca * 0.7 + inteligencia * 0.3) / 250) * 100 +
    ajuste('ataque') +
    bonusMeridianos.secundarios.ataque;
  const precisao =
    ((agilidade * 0.3 + percepcao * 0.6 + sorte * 0.1) / 250) * 12 +
    ajuste('precisao') +
    bonusMeridianos.secundarios.precisao;

  return {
    prontidao: aplicarPercentualCorpoImortal(
      prontidao,
      (bonusMarEspiritual.prontidao ?? 0) +
        (bonusMeridianos.percentuais.secundarios.prontidao ?? 0),
    ),
    ataque: aplicarPercentualCorpoImortal(
      ataque,
      (bonusMarEspiritual.ataque ?? 0) + bonusDantian.ataque,
    ),
    defesa: aplicarPercentualCorpoImortal(
      defesa,
      (bonusCorpo.percentuais.secundarios.defesa ?? 0) + bonusDantian.defesa,
    ),
    reacao: arredondarResultado(reacao),
    precisao: aplicarPercentualCorpoImortal(precisao, bonusMarEspiritual.precisao),
    evasao: arredondarResultado(
      ((agilidade * 0.5 + percepcao * 0.4 + sorte * 0.1) / 250) * 12 +
        ajuste('evasao') +
        bonusMeridianos.secundarios.evasao,
    ),
  };
};

export const calcularStatusMaximos = (
  primariosTotais,
  status = {},
  bonusCultivo = {},
  refinoCorporal = {},
  dantianNivel = 0,
  marEspiritualNivel = 0,
  meridianos = {},
) => {
  const { forca, vitalidade, inteligencia, percepcao, sorte } = primariosTotais;
  const bonusCorpo = calcularBonusRefinoCorporal(refinoCorporal);
  const bonusMarEspiritual = calcularBonusMarEspiritual(marEspiritualNivel).percentuais
    .status;
  const bonusMeridianos = calcularBonusMeridianos({ meridianos });
  const ajuste = chave => {
    const campo = status[chave] ?? {};
    return somar(campo.base, campo.extra, campo.bonus, bonusCultivo[chave]);
  };
  const hp =
    (forca * 0.3 + vitalidade * 0.6 + sorte * 0.1) * 2 +
    ajuste('hp') +
    bonusCorpo.status.hp;
  const energia =
    (inteligencia * 0.6 + percepcao * 0.3 + sorte * 0.1) * 1.333 +
    ajuste('energia') +
    bonusMeridianos.status.energia;
  const bonusDantian = calcularBonusDantian(dantianNivel).status;

  return {
    hp: aplicarPercentualCorpoImortal(
      hp,
      (bonusCorpo.percentuais.status.hp ?? 0) + (bonusMarEspiritual.hp ?? 0),
    ),
    energia: aplicarPercentualCorpoImortal(
      energia,
      bonusDantian.energia + (bonusMarEspiritual.energia ?? 0),
    ),
    fadiga: aplicarPercentualCorpoImortal(
      forca * 0.3 +
        vitalidade * 0.5 +
        sorte * 0.2 +
        ajuste('fadiga') +
        bonusCorpo.status.fadiga +
        bonusMeridianos.status.fadiga,
      (bonusCorpo.percentuais.status.fadiga ?? 0) +
        bonusDantian.fadiga +
        (bonusMarEspiritual.fadiga ?? 0),
    ),
  };
};

export const calcularPowerCombat = (primariosTotais, secundariosTotais) => {
  const { forca, vitalidade, agilidade, inteligencia, percepcao, sorte } =
    primariosTotais;
  const { ataque, defesa, reacao, precisao, evasao, prontidao } = secundariosTotais;
  return arredondarResultado(
    (ataque + defesa + reacao + precisao + evasao) * 0.6 +
      (forca + vitalidade + agilidade + inteligencia + percepcao + sorte) * 0.4 +
      prontidao * 0.1,
  );
};

export const rolarDado = sides => 1 + Math.floor(Math.random() * sides);

// Divisor compartilhado por Fortuna (§6) e Treinamento (§13) — mesma fórmula
// "floor(Sorte Total / 25)" nos dois sistemas.
export const calcularBonusPorSorte = sorteTotal => Math.floor(sorteTotal / 25);

// ── Sorte e Fortuna (FUNCIONALIDADES.md §6) — fórmula totalmente especificada ──

export const calcularRolagemFortuna = (sorteTotal, rolarDadoFn = rolarDado) => {
  const quantidadeDados = 1 + Math.floor(sorteTotal / 20);
  const rolagens = Array.from({ length: quantidadeDados }, () => rolarDadoFn(6));
  const somaDados = rolagens.reduce((total, valor) => total + valor, 0);
  const bonusBase = calcularBonusPorSorte(sorteTotal);
  return {
    quantidadeDados,
    rolagens,
    somaDados,
    bonusBase,
    resultado: somaDados + bonusBase,
  };
};

export const podeRolarFortunaHoje = (
  ultimaRolagemData,
  hoje = new Date().toISOString().slice(0, 10),
) => ultimaRolagemData !== hoje;

// ── Raças — limite de habilidades básicas simultâneas por raridade (§11) ──
// Chaves no feminino ("rara", "epica", "lendaria", "mitica") pra bater com o
// campo `raridade` real das raças no Firestore (concorda com "raça").

const LIMITE_HABILIDADES_POR_RARIDADE = {
  comum: 1,
  rara: 1,
  epica: 1,
  lendaria: 2,
  mitica: 3,
  celestial: Infinity,
};

// Faixa Unicode das marcas diacríticas combinantes (acentos separados pelo
// normalize('NFD')), construída por código para evitar problemas de encoding
// com os caracteres combinantes em si.
const DIACRITICOS = new RegExp(
  `[${String.fromCharCode(0x0300)}-${String.fromCharCode(0x036f)}]`,
  'g',
);

const normalizarTexto = texto =>
  (texto ?? '').toString().normalize('NFD').replace(DIACRITICOS, '').toLowerCase();

export const calcularLimiteHabilidadesBasicas = raridade =>
  LIMITE_HABILIDADES_POR_RARIDADE[normalizarTexto(raridade)] ?? 1;

// ── Treinamento (FUNCIONALIDADES.md §13) ──────────────────────────────────
// ⚠️ A documentação não define os limiares exatos de crítico/sucesso/quase/
// falha, qual dado de XP (1d4-1d10) cada um usa, nem a tabela de XP por
// nível — só descreve o comportamento geral ("10 XP nos níveis iniciais,
// subindo até 100 XP nos avançados"). Os valores abaixo são uma escolha de
// design autoral, documentada aqui para poder ser recalibrada facilmente se
// não bater com as regras reais da mesa.

const DADO_XP_POR_TIER = { critico: 10, sucesso: 8, quase: 6, falha: 4 };

export const calcularObstaculoTreino = nivel => 5 + Math.floor(nivel / 25) * 2;

// Linear de 10 XP (nível 0) a 100 XP (nível 100+), conforme descrito no doc.
export const calcularXpNecessario = nivel =>
  Math.min(100, 10 + Math.floor(Math.max(0, nivel) * 0.9));

export const calcularResultadoTreino = ({
  nivelAtual,
  horas,
  bonusSorte = 0,
  bonusMestre = 0,
  bonusAptidao = 0,
  rolarDadoFn = rolarDado,
}) => {
  const obstaculo = calcularObstaculoTreino(nivelAtual);
  const rolagem = rolarDadoFn(6) + bonusAptidao + bonusSorte + bonusMestre;
  const diferenca = rolagem - obstaculo;

  let tier;
  if (diferenca >= 5) {
    tier = 'critico';
  } else if (diferenca >= 0) {
    tier = 'sucesso';
  } else if (diferenca >= -2) {
    tier = 'quase';
  } else {
    tier = 'falha';
  }

  const dadoXp = DADO_XP_POR_TIER[tier];
  const rolagensXp = Array.from({ length: horas }, () => rolarDadoFn(dadoXp));
  const xpBruto = rolagensXp.reduce((total, valor) => total + valor, 0);
  const xpGanho = diferenca > 0 ? Math.round(xpBruto * 1.2) : xpBruto;

  return { obstaculo, rolagem, diferenca, tier, dadoXp, rolagensXp, xpGanho };
};

// Aplica o XP ganho ao par (nível, xpAtual), subindo quantos níveis o XP
// acumulado permitir (a "escada" de XP necessário muda a cada nível).
export const aplicarXpTreino = (nivelAtual, xpAtualAntes, xpGanho) => {
  let nivel = nivelAtual;
  let xpAtual = xpAtualAntes + xpGanho;

  while (xpAtual >= calcularXpNecessario(nivel)) {
    xpAtual -= calcularXpNecessario(nivel);
    nivel += 1;
  }

  return { nivel, xpAtual };
};

// ── Nível Geral do Personagem (XP acumulado) ───────────────────────────────
// Custo de cada nível é linear: 500 XP * o nível alvo (nv1=500, nv2=1000,
// nv50=25.000) — diferente da curva de Treinamento (§13), que satura em 100.
export const calcularXpNecessarioNivel = nivel => 500 * (nivel + 1);

// A cada nível: sempre 4 pontos pra distribuir entre os 5 atributos
// principais (todos exceto Sorte). A cada 5 níveis, alternando: múltiplos
// ímpares de 5 (5, 15, 25...) dão 1 ponto de Sorte (aplicado direto, sem
// escolha do jogador); múltiplos pares de 5 (10, 20, 30...) dão 1 ponto pra
// escolher entre os 6 atributos secundários.
export const calcularBonusNivel = nivel => {
  if (nivel <= 0 || nivel % 5 !== 0) {
    return { pontosPrincipais: 4, pontoSorte: 0, pontoSecundario: 0 };
  }
  const multiplo = nivel / 5;
  return {
    pontosPrincipais: 4,
    pontoSorte: multiplo % 2 === 1 ? 1 : 0,
    pontoSecundario: multiplo % 2 === 0 ? 1 : 0,
  };
};

// Aplica o XP ganho ao par (nível, xpAtual), subindo quantos níveis o XP
// acumulado permitir (a "escada" de XP necessário muda a cada nível) e
// somando os bônus de todo nível cruzado no caminho.
export const aplicarXpNivel = (nivelAtual, xpAtualAntes, xpGanho) => {
  let nivel = nivelAtual;
  let xpAtual = xpAtualAntes + xpGanho;
  let pontosPrincipaisGanhos = 0;
  let pontosSorteGanhos = 0;
  let pontosSecundariosGanhos = 0;

  while (xpAtual >= calcularXpNecessarioNivel(nivel)) {
    xpAtual -= calcularXpNecessarioNivel(nivel);
    nivel += 1;
    const bonus = calcularBonusNivel(nivel);
    pontosPrincipaisGanhos += bonus.pontosPrincipais;
    pontosSorteGanhos += bonus.pontoSorte;
    pontosSecundariosGanhos += bonus.pontoSecundario;
  }

  return { nivel, xpAtual, pontosPrincipaisGanhos, pontosSorteGanhos, pontosSecundariosGanhos };
};

// Ponto de secundário ganho ao subir de nível: Prontidão vale 5 por ponto
// investido (os outros 5 secundários valem 1) — escolha autoral, sem base em
// FUNCIONALIDADES.md.
const MULTIPLICADOR_SECUNDARIO_POR_NIVEL = { prontidao: 5 };

export const calcularGanhoSecundarioPorNivel = (chave, quantidade) =>
  quantidade * (MULTIPLICADOR_SECUNDARIO_POR_NIVEL[chave] ?? 1);

// ── Aptidões (FUNCIONALIDADES.md §9) ───────────────────────────────────────
// Sem Sorte, ao contrário das outras fórmulas do sistema.

const somaAptidoesArts = primariosTotais => {
  const { forca, vitalidade, agilidade, inteligencia, percepcao } = primariosTotais;
  return forca + vitalidade + agilidade + inteligencia + percepcao;
};

export const calcularMaximoAptidoes = (primariosTotais, ganhas = 0) =>
  Math.round(somaAptidoesArts(primariosTotais) / 20 + 3) + ganhas;

// Quantos pontos a soma (FOR+VIT+AGI+INT+PER) ainda precisa subir para o
// Máximo de aptidões (sem contar "Ganhas") aumentar em +1.
export const calcularProximoAptidaoEm = primariosTotais => {
  const soma = somaAptidoesArts(primariosTotais);
  const maximoAtual = Math.round(soma / 20 + 3);
  let delta = 1;
  while (Math.round((soma + delta) / 20 + 3) <= maximoAtual) {
    delta += 1;
  }
  return delta;
};

// ── Arts / Habilidades — limite de Arts ativas (FUNCIONALIDADES.md §10) ───

export const calcularLimiteArts = primariosTotais =>
  Math.round(somaAptidoesArts(primariosTotais) * 0.0293);

export const calcularLimiteArtsFinal = (primariosTotais, adicional = 0) => {
  const bonusManual = Math.max(0, Number(adicional) || 0);
  return calcularLimiteArts(primariosTotais) + bonusManual;
};

// Reorganiza quais Arts ficam ativas quando o limite muda: mantém ativas as
// mais antigas até preencher o limite, bloqueia as mais recentes que sobrarem.
export const reorganizarArts = (arts, limite) => {
  const ordenadas = [...arts].sort((a, b) => (a.criadoEm ?? 0) - (b.criadoEm ?? 0));
  return ordenadas.map((art, index) => ({ ...art, ativa: index < limite }));
};

// Uma Variante só é válida se seu domínio for estritamente menor que o da Art base.
export const dominioVarianteValido = (dominioVariante, dominioArtBase) =>
  dominioVariante < dominioArtBase;

export const calcularDominioMaximoVariacao = dominioArtBase => {
  const dominio = Number(dominioArtBase);
  if (!Number.isInteger(dominio) || dominio < 1) return 0;
  return Math.max(0, Math.min(5, dominio - 1));
};

export const calcularEspacosArts = ({ limite, arts = [] } = {}) => {
  const limiteSeguro = Math.max(0, Number(limite) || 0);
  const ativas = Array.isArray(arts)
    ? arts.filter(art => art?.ativa === true).length
    : 0;
  return {
    limite: limiteSeguro,
    ativas,
    disponiveis: Math.max(0, limiteSeguro - ativas),
  };
};

// ── Inventário (FUNCIONALIDADES.md §14) ────────────────────────────────────
// `itensInventario` é a lista já resolvida (item do catálogo `itens` + dados
// do personagem mesclados): [{ espaco, bonusEspaco, quantidade, equipado }].
// Itens equipados não ocupam espaço; `bonusEspaco` (ex.: mochilas) soma à
// capacidade total independente de estar equipado.
export const calcularEspacoInventario = (primariosTotais, itensInventario = []) => {
  const espacoBase = (primariosTotais.forca + primariosTotais.vitalidade) / 2 / 10;
  const bonusArmazenamento = itensInventario.reduce(
    (total, item) => total + (item.bonusEspaco ?? 0) * (item.quantidade ?? 1),
    0,
  );
  const espacoTotal = espacoBase + bonusArmazenamento;
  const espacoUsado = itensInventario
    .filter(item => !item.equipado)
    .reduce((total, item) => total + (item.espaco ?? 0) * (item.quantidade ?? 1), 0);

  return {
    espacoBase,
    bonusArmazenamento,
    espacoTotal,
    espacoUsado,
    espacoLivre: Math.max(0, espacoTotal - espacoUsado),
  };
};

// ── Veias Astrais (FUNCIONALIDADES.md §20) ──────────────────────────────────
// Power Combat é a "moeda": pcDisponivel = PC atual − PC já gasto em nós.
export const calcularPcDisponivel = (powerCombatAtual, powerCombatGasto = 0) =>
  Math.max(0, powerCombatAtual - powerCombatGasto);

// Ao clicar num nó bloqueado, o custo real inclui todos os nós-pai ainda
// bloqueados no caminho até ele (subindo por `parentIds` — um nó pode ter 2+
// pais, então isso é uma busca em largura sobre um grafo, não uma cadeia
// linear — até a(s) raiz(es) ou até achar um nó já desbloqueado). `nos` é a
// lista plana de nós da constelação. `visitados` também deduplica pais
// compartilhados por mais de um descendente (ex. A é requisito de B e de C,
// que por sua vez são ambos requisito de D): A entra na cadeia uma única vez.
export const calcularCustoDesbloqueio = (nos, nodeId, idsDesbloqueados = []) => {
  const porId = new Map(nos.map(no => [no.id, no]));
  const cadeia = [];
  const visitados = new Set();
  const fila = [nodeId];

  while (fila.length > 0) {
    const atualId = fila.shift();
    if (!atualId || visitados.has(atualId) || idsDesbloqueados.includes(atualId)) {
      continue;
    }
    const no = porId.get(atualId);
    if (!no) {
      continue;
    }
    visitados.add(atualId);
    cadeia.push(no);
    fila.push(...(no.parentIds ?? []));
  }

  return { cadeia, custoTotal: cadeia.reduce((total, no) => total + (no.custo ?? 0), 0) };
};

// Ao bloquear um nó já desbloqueado, todo nó desbloqueado que dependa dele
// (filho, neto etc. — via `parentIds`, descendo o grafo) perde um dos seus
// requisitos e precisa ser bloqueado junto, devolvendo o PC de todos eles —
// mesmo que o filho tenha outro pai que continue desbloqueado, já que TODOS
// os requisitos precisam estar satisfeitos. `bloqueados` evita processar o
// mesmo descendente duas vezes quando ele é alcançado por mais de um pai
// bloqueado nesta cascata (ex. D exige B e C, e ambos descendem de A).
export const calcularCadeiaBloqueio = (nos, nodeId, idsDesbloqueados = []) => {
  const porId = new Map(nos.map(no => [no.id, no]));
  const filhosPorPai = new Map();
  nos.forEach(no => {
    (no.parentIds ?? []).forEach(pai => {
      if (!filhosPorPai.has(pai)) {
        filhosPorPai.set(pai, []);
      }
      filhosPorPai.get(pai).push(no);
    });
  });

  const cadeia = [];
  const bloqueados = new Set();
  const coletar = id => {
    if (bloqueados.has(id)) {
      return;
    }
    const no = porId.get(id);
    if (!no || !idsDesbloqueados.includes(id)) {
      return;
    }
    bloqueados.add(id);
    cadeia.push(no);
    (filhosPorPai.get(id) ?? []).forEach(filho => coletar(filho.id));
  };
  coletar(nodeId);

  return {
    cadeia,
    custoRecuperado: cadeia.reduce((total, no) => total + (no.custo ?? 0), 0),
  };
};

// ── Reputação (Fama/Terror por Origem) ─────────────────────────────────────
// `efeitos` vem direto do catálogo `origens` (campo `reputacao.fama` ou
// `reputacao.terror`, cada item `{ quantidade, efeito }`) — não garantido
// estar ordenado por quantidade, por isso ordena antes de avaliar.
export const calcularEfeitosReputacao = (efeitos = [], valor = 0) => {
  const ordenados = [...efeitos].sort(
    (a, b) => (a.quantidade ?? 0) - (b.quantidade ?? 0),
  );
  return {
    desbloqueados: ordenados.filter(efeito => valor >= (efeito.quantidade ?? 0)),
    proximo: ordenados.find(efeito => valor < (efeito.quantidade ?? 0)) ?? null,
  };
};

// ── Cultivo (Doupo Cangqiong) ───────────────────────────────────────────────
// Cada Reino (`reinosCultivo`) tem N estrelas (`quantidadeSubReinos`) e um custo
// de Cultivo por estrela (`experienciaPorSubReino`). O Cultivo total do Reino é
// N × custo; ao enchê-lo o personagem chega ao Pico e libera a Ruptura. As
// estrelas são derivadas do Cultivo acumulado (nunca persistidas): a k-ésima
// estrela acende a cada `experienciaPorSubReino` de Cultivo, e a última acende
// exatamente no Pico. A Ruptura é sempre manual, então o ganho satura no Pico.
export const calcularProgressoCultivo = ({
  xpAtual = 0,
  quantidadeSubReinos = 0,
  experienciaPorSubReino = 0,
} = {}) => {
  const expTotal = Math.max(0, quantidadeSubReinos) * Math.max(0, experienciaPorSubReino);
  const xp = Math.min(Math.max(0, xpAtual), expTotal);
  const estrelas =
    experienciaPorSubReino > 0
      ? Math.min(quantidadeSubReinos, Math.floor(xp / experienciaPorSubReino))
      : 0;
  return {
    expTotal,
    xp,
    estrelas,
    noPico: quantidadeSubReinos > 0 && expTotal > 0 && xp >= expTotal,
    percentual: expTotal > 0 ? Math.min(100, Math.round((xp / expTotal) * 100)) : 0,
    faltante: Math.max(0, expTotal - xp),
  };
};

// Aplica um ganho de Cultivo saturando no Pico (Ruptura é manual — o excedente
// não transborda para o próximo Reino).
export const aplicarXpCultivo = (xpAtual, ganho, quantidadeSubReinos, experienciaPorSubReino) => {
  const expTotal = Math.max(0, quantidadeSubReinos) * Math.max(0, experienciaPorSubReino);
  return Math.min(expTotal, Math.max(0, xpAtual) + Math.max(0, ganho));
};

// Falha na Tribulação: o personagem perde N estrelas (SubReinos) de Cultivo
// dentro do próprio Reino — não avança nem recua de Reino, só desconta
// N × experienciaPorSubReino do Cultivo acumulado, sem deixar ficar negativo.
export const aplicarFalhaTribulacao = (xpAtual, estrelasPerdidas, experienciaPorSubReino) =>
  Math.max(
    0,
    Math.max(0, xpAtual) - Math.max(0, estrelasPerdidas) * Math.max(0, experienciaPorSubReino),
  );

// A trilha de Reinos é uma lista ligada por `reinoAnterior` (id do Reino
// anterior; "" ou fora do conjunto = raiz). Reconstrói a ordem começando pela
// raiz e seguindo quem aponta para o Reino atual. Qualquer Reino órfão
// (ciclo/dados inconsistentes) é anexado ao fim para nunca sumir da lista.
export const ordenarReinosCultivo = (reinos = []) => {
  const ids = new Set(reinos.map(reino => reino.id));
  const proximoPorAnterior = new Map();
  reinos.forEach(reino => {
    proximoPorAnterior.set(reino.reinoAnterior ?? '', reino);
  });

  const raiz = reinos.find(reino => !reino.reinoAnterior || !ids.has(reino.reinoAnterior));
  const ordenados = [];
  const visitados = new Set();
  let atual = raiz;
  while (atual && !visitados.has(atual.id)) {
    visitados.add(atual.id);
    ordenados.push(atual);
    atual = proximoPorAnterior.get(atual.id);
  }
  reinos.forEach(reino => {
    if (!visitados.has(reino.id)) {
      ordenados.push(reino);
    }
  });
  return ordenados;
};

// Um universo sem `SubUniversos` pode ainda assim ter várias trilhas de Reinos
// paralelas (ex.: "Crônica da Luz e Sombras": Aspirante…, Besta…, Dormant…),
// todas com `subUniverso: ''` — cada Reino com `reinoAnterior` vazio inicia
// uma trilha própria. Só raízes ESTRITAS (`reinoAnterior` vazio) contam: um
// `reinoAnterior` apontando pra um id inexistente é dado quebrado, não um
// sistema novo. Reinos não alcançados por nenhuma raiz vão pro fim da 1ª
// trilha pra nunca sumirem; sem nenhuma raiz estrita, cai na trilha única de
// `ordenarReinosCultivo`.
export const separarTrilhasCultivo = (reinos = []) => {
  const raizes = reinos.filter(reino => !reino.reinoAnterior);
  if (raizes.length === 0) {
    const ordenados = ordenarReinosCultivo(reinos);
    return ordenados.length ? [{ raiz: ordenados[0], reinos: ordenados }] : [];
  }

  const proximoPorAnterior = new Map();
  reinos.forEach(reino => {
    if (reino.reinoAnterior) {
      proximoPorAnterior.set(reino.reinoAnterior, reino);
    }
  });

  const visitados = new Set();
  const trilhas = raizes.map(raiz => {
    const ordenados = [];
    let atual = raiz;
    while (atual && !visitados.has(atual.id)) {
      visitados.add(atual.id);
      ordenados.push(atual);
      atual = proximoPorAnterior.get(atual.id);
    }
    return { raiz, reinos: ordenados };
  });
  trilhas[0].reinos.push(...reinos.filter(reino => !visitados.has(reino.id)));
  return trilhas;
};

// Antes das trilhas paralelas serem detectadas, o progresso desses universos
// ficava todo na chave `principal` do mapa `cultivo`. Move esse progresso pra
// chave da trilha que contém o Reino salvo (id do Reino raiz; `reinoId: ''` =
// 1º Reino da 1ª trilha) — só se essa trilha ainda não tiver progresso próprio.
export const resolverMapaCultivoPorTrilhas = (cultivoMap = {}, trilhas = []) => {
  const { principal, ...resto } = cultivoMap;
  if (!principal || trilhas.length <= 1) {
    return { mapa: cultivoMap, migrou: false };
  }

  const trilha = principal.reinoId
    ? trilhas.find(t => t.reinos.some(reino => reino.id === principal.reinoId))
    : trilhas[0];
  if (!trilha || resto[trilha.raiz.id]) {
    return { mapa: cultivoMap, migrou: false };
  }

  return { mapa: { ...resto, [trilha.raiz.id]: principal }, migrou: true };
};

// `cultivoBonus` é `{ [categoria]: { [atributo]: { [reinoId]: pontos } } }` e
// é compartilhado por todos os sistemas (ids de Reino são únicos). Remove só as
// entradas dos Reinos pedidos — usado pelo Reset pra não apagar os pontos dos
// outros sistemas — limpando atributos/categorias que ficarem vazios.
export const removerBonusCultivoDosReinos = (cultivoBonus = {}, reinoIds = []) => {
  const remover = new Set(reinoIds);
  return Object.entries(cultivoBonus ?? {}).reduce((acc, [categoria, grupo]) => {
    const grupoFiltrado = Object.entries(grupo ?? {}).reduce((accGrupo, [atributo, porReino]) => {
      if (!porReino || typeof porReino !== 'object') {
        accGrupo[atributo] = porReino;
        return accGrupo;
      }
      const restantes = Object.fromEntries(
        Object.entries(porReino).filter(([reinoId]) => !remover.has(reinoId)),
      );
      if (Object.keys(restantes).length > 0) {
        accGrupo[atributo] = restantes;
      }
      return accGrupo;
    }, {});
    if (Object.keys(grupoFiltrado).length > 0) {
      acc[categoria] = grupoFiltrado;
    }
    return acc;
  }, {});
};

// Novo turno do personagem ("Iniciar novo turno" da ficha / "Seu turno!
// Restaurar PP" do grid): cada condição com `duracaoRestante` numérica perde 1
// turno; a que chega a 0 sai da ficha. `null` (sem duração) não muda.
// Devolve `{ condicoesAtivas, expiradas, mudou }` — `expiradas` são os
// `condicaoId` que saíram (para avisar o jogador).
export const avancarDuracaoCondicoes = condicoesAtivas => {
  const lista = Array.isArray(condicoesAtivas) ? condicoesAtivas : [];
  const expiradas = [];
  let mudou = false;
  const proximas = lista.flatMap(condicao => {
    const duracao = condicao?.duracaoRestante;
    if (duracao === null || duracao === undefined || duracao === '' || !Number.isFinite(Number(duracao))) {
      return [condicao];
    }
    mudou = true;
    const restante = Number(duracao) - 1;
    if (restante <= 0) {
      expiradas.push(condicao.condicaoId);
      return [];
    }
    return [{ ...condicao, duracaoRestante: restante }];
  });
  return { condicoesAtivas: proximas, expiradas, mudou };
};
