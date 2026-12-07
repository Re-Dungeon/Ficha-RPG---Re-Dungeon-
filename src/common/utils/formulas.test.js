import { describe, expect, it } from 'vitest';
import {
  aplicarFalhaTribulacao,
  aplicarXpCultivo,
  aplicarXpNivel,
  aplicarXpTreino,
  calcularBonusCultivoPorAtributo,
  calcularBonusNivel,
  calcularBonusPorSorte,
  calcularCadeiaBloqueio,
  calcularCustoDesbloqueio,
  calcularEfeitosReputacao,
  calcularEspacoInventario,
  calcularGanhoSecundarioPorNivel,
  calcularLimiteArts,
  calcularLimiteArtsFinal,
  calcularLimiteHabilidadesBasicas,
  calcularEspacosArts,
  calcularDominioMaximoVariacao,
  calcularMaximoAptidoes,
  calcularObstaculoTreino,
  calcularPcDisponivel,
  calcularPowerCombat,
  calcularPrimariosTotais,
  calcularProgressoCultivo,
  calcularProximoAptidaoEm,
  calcularResultadoTreino,
  calcularRolagemFortuna,
  calcularSecundarios,
  calcularStatusMaximos,
  calcularXpNecessario,
  calcularXpNecessarioNivel,
  dominioVarianteValido,
  ordenarReinosCultivo,
  removerBonusCultivoDosReinos,
  resolverMapaCultivoPorTrilhas,
  separarTrilhasCultivo,
  podeRolarFortunaHoje,
  reorganizarArts,
  removerBonusCultivoPorRank,
  podeAdicionarPontoCultivo,
  resolverPermissaoCultivoPorAtributo,
  resolverLimiteCultivoPorAtributo,
  avancarDuracaoCondicoes,
} from './formulas';

describe('regra de limite e permissão de cultivo', () => {
  it('retorna undefined quando o atributo não possui limite configurado', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: { permitido: true } },
        },
      },
    };

    expect(resolverLimiteCultivoPorAtributo(reino, 'primarios', 'forca')).toBeUndefined();
  });

  it('permite incrementar normalmente quando o atributo é permitido e não há limite', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: { permitido: true } },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(podeAdicionarPontoCultivo({ atual: 0, limite: undefined, permitido: true })).toBe(true);
    expect(podeAdicionarPontoCultivo({ atual: 4, limite: undefined, permitido: true })).toBe(true);
  });

  it('bloqueia apenas a ultrapassagem do limite por atributo e preserva o valor anterior', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: { permitido: true, limite: 5 } },
        },
      },
    };

    expect(resolverLimiteCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(5);
    expect(podeAdicionarPontoCultivo({ atual: 0, limite: 5, permitido: true })).toBe(true);
    expect(podeAdicionarPontoCultivo({ atual: 5, limite: 5, permitido: true })).toBe(false);
    expect(podeAdicionarPontoCultivo({ atual: 0, limite: 5, permitido: false })).toBe(false);
  });

  it('não mistura permissão com limite entre atributos diferentes', () => {
    expect(podeAdicionarPontoCultivo({ atual: 2, limite: 5, permitido: true })).toBe(true);
    expect(podeAdicionarPontoCultivo({ atual: 3, limite: 3, permitido: true })).toBe(false);
    expect(podeAdicionarPontoCultivo({ atual: 1, limite: 5, permitido: true })).toBe(true);
  });
});

describe('resolverPermissaoCultivoPorAtributo', () => {
  it('resolve permissões em regras.permissoes por categoria e alias do reino atual', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: true, agilidade: false },
          secundarios: { prontidao: true },
          status: { hp: true },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'agilidade')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'prontidao')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
  });

  it('libera todos os atributos do tópico quando o grupo inteiro está liberado', () => {
    const reino = { regras: { permissoes: { primarios: true } } };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'vitalidade')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'prontidao')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(false);
  });

  it('libera o tópico secundário inteiro quando o grupo está liberado sem permissão individual', () => {
    const reino = { regras: { permissoes: { secundarios: true } } };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'prontidao')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(false);
  });

  it('libera status quando o grupo está liberado e a regra do atributo não existe', () => {
    const reino = { regras: { permissoes: { status: true } } };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'prontidao')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
  });

  it('respeita alias de saúde bloqueada em status (saude/saúde/hp)', () => {
    const reino = {
      regras: {
        permissoes: {
          status: { saude: false },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'saude')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'saúde')).toBe(false);
  });

  it('usa regrasCultivo quando o reino vem em formato alternativo e a saúde está liberada', () => {
    const reino = {
      regras: {},
      regrasCultivo: {
        permissoes: {
          status: { saude: true },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'saude')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'saúde')).toBe(true);
  });

  it('respeita uma combinação de primários + status com atributo explicitamente permitido', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: true },
          status: { hp: true },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'vitalidade')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'energia')).toBe(false);
  });

  it('libera o grupo inteiro quando ele está habilitado e não bloqueia por conflitos de outros grupos', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: true,
          secundarios: { prontidao: true },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'vitalidade')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'agilidade')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'ataque')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'secundarios', 'prontidao')).toBe(true);
  });

  it('aceita listas individuais específicas, como força + agilidade + saúde', () => {
    const reino = {
      regras: {
        permissoes: {
          primarios: { forca: true, agilidade: true },
          status: { hp: true },
        },
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'forca')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'agilidade')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'primarios', 'vitalidade')).toBe(false);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'energia')).toBe(false);
  });

  it('resolve saúde permitida/limitada na lista plana `atributos` (formato real do catálogo, id "saude")', () => {
    const reino = {
      regrasCultivo: {
        pontos: 150,
        atributos: [
          { id: 'inteligencia', permitido: true, limite: 5 },
          { id: 'saude', permitido: true, limite: 100 },
          { id: 'energia', permitido: true, limite: 50 },
          { id: 'fadiga', permitido: false, limite: '' },
        ],
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(true);
    expect(resolverLimiteCultivoPorAtributo(reino, 'status', 'hp')).toBe(100);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'energia')).toBe(true);
    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'fadiga')).toBe(false);
  });

  it('bloqueia a saúde na lista plana `atributos` quando permitido é false', () => {
    const reino = {
      regrasCultivo: {
        pontos: 25,
        atributos: [{ id: 'saude', permitido: false, limite: '' }],
      },
    };

    expect(resolverPermissaoCultivoPorAtributo(reino, 'status', 'hp')).toBe(false);
    expect(resolverLimiteCultivoPorAtributo(reino, 'status', 'hp')).toBeUndefined();
  });
});

describe('calcularBonusCultivoPorAtributo', () => {
  it('soma os pontos de cultivo por atributo sem duplicar valores de outros ranks', () => {
    const cultivoBonus = {
      primarios: {
        forca: { rank1: 5, rank2: 3 },
        agilidade: { rank1: 2 },
      },
    };

    expect(calcularBonusCultivoPorAtributo(cultivoBonus, 'primarios', 'forca')).toBe(8);
    expect(calcularBonusCultivoPorAtributo(cultivoBonus, 'primarios', 'agilidade')).toBe(2);
  });

  it('ignora valores aninhados não numéricos e soma somente os números reais do bônus', () => {
    const cultivoBonus = {
      primarios: {
        forca: { rank1: { valor: 5 }, rank2: 3 },
        agilidade: { rank1: { valor: 2 }, rank2: { bonus: '4' } },
      },
    };

    expect(calcularBonusCultivoPorAtributo(cultivoBonus, 'primarios', 'forca')).toBe(8);
    expect(calcularBonusCultivoPorAtributo(cultivoBonus, 'primarios', 'agilidade')).toBe(6);
  });

  it('remove somente o rank selecionado e preserva os demais', () => {
    const cultivoBonus = {
      primarios: {
        forca: { rank1: 5, rank2: 3, rank3: 7 },
      },
    };

    const resultado = removerBonusCultivoPorRank(cultivoBonus, 'primarios', 'forca', 'rank2');

    expect(resultado.primarios.forca.rank1).toBe(5);
    expect(resultado.primarios.forca.rank2).toBeUndefined();
    expect(resultado.primarios.forca.rank3).toBe(7);
    expect(calcularBonusCultivoPorAtributo(resultado, 'primarios', 'forca')).toBe(12);
  });
});

describe('calcularPrimariosTotais', () => {
  it('soma base + extra + bônus de cada atributo primário', () => {
    const totais = calcularPrimariosTotais(
      { forca: 10, vitalidade: 5 },
      { forca: 2 },
      { vitalidade: 1 },
    );

    expect(totais).toEqual({
      forca: 12,
      vitalidade: 6,
      agilidade: 0,
      inteligencia: 0,
      percepcao: 0,
      sorte: 0,
    });
  });

  it('inclui o bônus de cultivo como fonte complementar sem misturar no bônus manual', () => {
    const totais = calcularPrimariosTotais(
      { forca: 20 },
      { forca: 2 },
      { forca: 3 },
      { forca: 5 },
    );

    expect(totais.forca).toBe(30);
  });
});

describe('calcularSecundarios', () => {
  const primariosTotais = {
    forca: 50,
    vitalidade: 40,
    agilidade: 60,
    inteligencia: 30,
    percepcao: 45,
    sorte: 20,
  };

  it('calcula os 6 secundários a partir dos totais dos primários (FUNCIONALIDADES.md §2)', () => {
    expect(calcularSecundarios(primariosTotais)).toEqual({
      prontidao: 65,
      ataque: 18,
      defesa: 14,
      reacao: 8,
      precisao: 3,
      evasao: 3,
    });
  });

  it('soma os ajustes manuais (base/extra/bônus) do próprio secundário', () => {
    const resultado = calcularSecundarios(
      primariosTotais,
      { ataque: 2 },
      {},
      { defesa: 1 },
    );

    expect(resultado.ataque).toBe(20);
    expect(resultado.defesa).toBe(15);
  });

  it('retorna tudo zero quando os primários totais são zero', () => {
    const zerado = calcularPrimariosTotais();
    expect(calcularSecundarios(zerado)).toEqual({
      prontidao: 0,
      ataque: 0,
      defesa: 0,
      reacao: 6,
      precisao: 0,
      evasao: 0,
    });
  });

  it('soma o bônus de cultivo aplicado aos atributos secundários', () => {
    const primariosTotais = {
      forca: 50,
      vitalidade: 40,
      agilidade: 60,
      inteligencia: 30,
      percepcao: 45,
      sorte: 20,
    };

    const resultado = calcularSecundarios(primariosTotais, {}, {}, {}, {
      ataque: 5,
      defesa: 2,
    });

    expect(resultado.ataque).toBe(23);
    expect(resultado.defesa).toBe(16);
  });

  it('aplica a nova escala de balanceamento para ATA e DEF em 250 e demais referências', () => {
    expect(
      calcularSecundarios({
        forca: 250,
        vitalidade: 250,
        agilidade: 250,
        inteligencia: 250,
        percepcao: 0,
        sorte: 250,
      }).ataque,
    ).toBe(100);

    expect(
      calcularSecundarios({
        forca: 0,
        vitalidade: 250,
        agilidade: 250,
        inteligencia: 0,
        percepcao: 0,
        sorte: 250,
      }).defesa,
    ).toBe(75);

    expect(
      calcularSecundarios({
        forca: 200,
        vitalidade: 0,
        agilidade: 0,
        inteligencia: 100,
        percepcao: 0,
        sorte: 0,
      }).ataque,
    ).toBe(68);

    expect(
      calcularSecundarios({
        forca: 0,
        vitalidade: 200,
        agilidade: 100,
        inteligencia: 0,
        percepcao: 0,
        sorte: 50,
      }).defesa,
    ).toBe(47);
  });

  it('mantém os resultados em zero, baixos e altos sem quebrar a escala de ATA/DEF', () => {
    const cenarios = [
      { primarios: { forca: 0, vitalidade: 0, agilidade: 0, inteligencia: 0, percepcao: 0, sorte: 0 }, ataque: 0, defesa: 0 },
      { primarios: { forca: 10, vitalidade: 10, agilidade: 10, inteligencia: 10, percepcao: 0, sorte: 10 }, ataque: 4, defesa: 3 },
      { primarios: { forca: 100, vitalidade: 100, agilidade: 100, inteligencia: 100, percepcao: 0, sorte: 100 }, ataque: 40, defesa: 30 },
      { primarios: { forca: 250, vitalidade: 250, agilidade: 250, inteligencia: 250, percepcao: 0, sorte: 250 }, ataque: 100, defesa: 75 },
      { primarios: { forca: 500, vitalidade: 500, agilidade: 500, inteligencia: 500, percepcao: 0, sorte: 500 }, ataque: 200, defesa: 150 },
      { primarios: { forca: 1000, vitalidade: 1000, agilidade: 1000, inteligencia: 1000, percepcao: 0, sorte: 1000 }, ataque: 400, defesa: 300 },
    ];

    cenarios.forEach(({ primarios, ataque, defesa }) => {
      const resultado = calcularSecundarios(primarios);
      expect(resultado.ataque).toBe(ataque);
      expect(resultado.defesa).toBe(defesa);
    });
  });
});

describe('calcularStatusMaximos', () => {
  const primariosTotais = {
    forca: 50,
    vitalidade: 40,
    agilidade: 60,
    inteligencia: 30,
    percepcao: 45,
    sorte: 20,
  };

  it('calcula HP/Energia/Fadiga máximos (FUNCIONALIDADES.md §3)', () => {
    expect(calcularStatusMaximos(primariosTotais)).toEqual({
      hp: 82,
      energia: 45,
      fadiga: 39,
    });
  });

  it('soma os ajustes manuais (base/extra/bônus) de cada status', () => {
    const resultado = calcularStatusMaximos(primariosTotais, {
      hp: { base: 10 },
      energia: { bonus: -5 },
    });

    expect(resultado.hp).toBe(92);
    expect(resultado.energia).toBe(40);
  });
});

describe('calcularPowerCombat', () => {
  it('combina ataque/defesa/reação/precisão/evasão com todos os primários e prontidão (FUNCIONALIDADES.md §4)', () => {
    const primariosTotais = {
      forca: 50,
      vitalidade: 40,
      agilidade: 60,
      inteligencia: 30,
      percepcao: 20,
      sorte: 10,
    };
    const secundariosTotais = {
      ataque: 4,
      defesa: 3,
      reacao: 2,
      precisao: 5,
      evasao: 1,
      prontidao: 10,
    };

    // (4+3+2+5+1)*0.6 + (50+40+60+30+20+10)*0.4 + 10*0.1 = 9 + 84 + 1 = 94
    expect(calcularPowerCombat(primariosTotais, secundariosTotais)).toBe(94);
  });

  it('usa floor (arredonda para baixo)', () => {
    const primariosTotais = {
      forca: 0,
      vitalidade: 0,
      agilidade: 0,
      inteligencia: 0,
      percepcao: 0,
      sorte: 0,
    };
    const secundariosTotais = { ataque: 2, defesa: 0, reacao: 0, precisao: 0, evasao: 0, prontidao: 0 };

    // 2*0.6 = 1.2 -> floor = 1
    expect(calcularPowerCombat(primariosTotais, secundariosTotais)).toBe(1);
  });
});

// Stub determinístico para as funções que dependem de rolarDadoFn: consome
// os valores da fila na ordem em que os dados são rolados.
const criarFilaDados = valores => {
  const fila = [...valores];
  return () => fila.shift();
};

describe('calcularRolagemFortuna', () => {
  it('soma N dados d6 (1 + floor(sorteTotal/20)) + bônus base floor(sorteTotal/25) (§6)', () => {
    const resultado = calcularRolagemFortuna(45, criarFilaDados([4, 4, 4]));

    expect(resultado.quantidadeDados).toBe(3);
    expect(resultado.somaDados).toBe(12);
    expect(resultado.bonusBase).toBe(1);
    expect(resultado.resultado).toBe(13);
  });

  it('com sorte baixa, rola só 1 dado e bônus base 0', () => {
    const resultado = calcularRolagemFortuna(5, criarFilaDados([3]));

    expect(resultado.quantidadeDados).toBe(1);
    expect(resultado.resultado).toBe(3);
  });
});

describe('calcularBonusPorSorte', () => {
  it('usa a mesma fórmula floor(sorteTotal/25) da Fortuna e do Treinamento', () => {
    expect(calcularBonusPorSorte(45)).toBe(1);
    expect(calcularBonusPorSorte(0)).toBe(0);
    expect(calcularBonusPorSorte(100)).toBe(4);
  });
});

describe('podeRolarFortunaHoje', () => {
  it('permite rolar quando a última rolagem foi em outro dia', () => {
    expect(podeRolarFortunaHoje('2026-07-18', '2026-07-19')).toBe(true);
  });

  it('bloqueia uma segunda rolagem no mesmo dia', () => {
    expect(podeRolarFortunaHoje('2026-07-19', '2026-07-19')).toBe(false);
  });
});

describe('calcularLimiteHabilidadesBasicas', () => {
  it('respeita a tabela de limites por raridade (§11), ignorando acentuação/caixa', () => {
    expect(calcularLimiteHabilidadesBasicas('Comum')).toBe(1);
    expect(calcularLimiteHabilidadesBasicas('Rara')).toBe(1);
    expect(calcularLimiteHabilidadesBasicas('Épica')).toBe(1);
    expect(calcularLimiteHabilidadesBasicas('Lendária')).toBe(2);
    expect(calcularLimiteHabilidadesBasicas('Mítica')).toBe(3);
    expect(calcularLimiteHabilidadesBasicas('celestial')).toBe(Infinity);
  });

  it('assume limite 1 para raridade desconhecida', () => {
    expect(calcularLimiteHabilidadesBasicas('Inexistente')).toBe(1);
  });
});

describe('calcularObstaculoTreino', () => {
  it('cresce 2 pontos a cada 25 níveis, começando em 5 (§13)', () => {
    expect(calcularObstaculoTreino(0)).toBe(5);
    expect(calcularObstaculoTreino(10)).toBe(5);
    expect(calcularObstaculoTreino(130)).toBe(15);
  });
});

describe('calcularXpNecessario', () => {
  it('cresce linearmente de 10 (nível 0) a 100 (nível 100), depois satura em 100', () => {
    expect(calcularXpNecessario(0)).toBe(10);
    expect(calcularXpNecessario(100)).toBe(100);
    expect(calcularXpNecessario(200)).toBe(100);
  });
});

describe('calcularResultadoTreino', () => {
  it('tier "sucesso" dá dado de XP 1d8 e +20% de XP (diferença > 0)', () => {
    // nivelAtual=10 -> obstaculo=5; rolagem=6 -> diferenca=1 (sucesso)
    const resultado = calcularResultadoTreino({
      nivelAtual: 10,
      horas: 2,
      rolarDadoFn: criarFilaDados([6, 5, 7]),
    });

    expect(resultado.tier).toBe('sucesso');
    expect(resultado.dadoXp).toBe(8);
    expect(resultado.rolagensXp).toEqual([5, 7]);
    expect(resultado.xpGanho).toBe(14); // round((5+7) * 1.2)
  });

  it('tier "falha" não recebe o bônus de +20%', () => {
    // nivelAtual=0 -> obstaculo=5; rolagem=1 -> diferenca=-4 (falha)
    const resultado = calcularResultadoTreino({
      nivelAtual: 0,
      horas: 1,
      rolarDadoFn: criarFilaDados([1, 3]),
    });

    expect(resultado.tier).toBe('falha');
    expect(resultado.dadoXp).toBe(4);
    expect(resultado.xpGanho).toBe(3);
  });

  it('tier "critico" quando a diferença é >= 5', () => {
    const resultado = calcularResultadoTreino({
      nivelAtual: 0,
      horas: 0,
      rolarDadoFn: criarFilaDados([10]),
    });

    expect(resultado.tier).toBe('critico');
    expect(resultado.dadoXp).toBe(10);
  });
});

describe('aplicarXpTreino', () => {
  it('acumula XP sem subir de nível quando abaixo do necessário', () => {
    expect(aplicarXpTreino(5, 8, 5)).toEqual({ nivel: 5, xpAtual: 13 });
  });

  it('sobe um nível quando o XP acumulado atinge o necessário', () => {
    expect(aplicarXpTreino(5, 8, 10)).toEqual({ nivel: 6, xpAtual: 4 });
  });

  it('sobe múltiplos níveis de uma vez se o XP for suficiente', () => {
    expect(aplicarXpTreino(0, 0, 25)).toEqual({ nivel: 2, xpAtual: 5 });
  });
});

const primariosTotais = {
  forca: 50,
  vitalidade: 40,
  agilidade: 60,
  inteligencia: 30,
  percepcao: 45,
  sorte: 999, // não deve influenciar Aptidões/Arts (§9, §10 não usam Sorte)
};

describe('calcularXpNecessarioNivel', () => {
  it('custo = 500 * nível alvo (nv1=500, nv2=1000, nv50=25.000)', () => {
    expect(calcularXpNecessarioNivel(0)).toBe(500);
    expect(calcularXpNecessarioNivel(1)).toBe(1000);
    expect(calcularXpNecessarioNivel(49)).toBe(25000);
  });
});

describe('calcularBonusNivel', () => {
  it('todo nível dá sempre 4 pontos principais', () => {
    expect(calcularBonusNivel(1).pontosPrincipais).toBe(4);
    expect(calcularBonusNivel(7).pontosPrincipais).toBe(4);
  });

  it('múltiplos ímpares de 5 (5, 15, 25...) dão 1 ponto de Sorte', () => {
    expect(calcularBonusNivel(5)).toEqual({ pontosPrincipais: 4, pontoSorte: 1, pontoSecundario: 0 });
    expect(calcularBonusNivel(15).pontoSorte).toBe(1);
    expect(calcularBonusNivel(25).pontoSorte).toBe(1);
  });

  it('múltiplos pares de 5 (10, 20, 30...) dão 1 ponto de secundário', () => {
    expect(calcularBonusNivel(10)).toEqual({ pontosPrincipais: 4, pontoSorte: 0, pontoSecundario: 1 });
    expect(calcularBonusNivel(20).pontoSecundario).toBe(1);
  });

  it('níveis fora de múltiplos de 5 (e o nível 0) não dão bônus extra', () => {
    expect(calcularBonusNivel(0)).toEqual({ pontosPrincipais: 4, pontoSorte: 0, pontoSecundario: 0 });
    expect(calcularBonusNivel(3)).toEqual({ pontosPrincipais: 4, pontoSorte: 0, pontoSecundario: 0 });
  });
});

describe('aplicarXpNivel', () => {
  it('acumula XP sem subir de nível quando abaixo do necessário', () => {
    expect(aplicarXpNivel(0, 100, 200)).toEqual({
      nivel: 0,
      xpAtual: 300,
      pontosPrincipaisGanhos: 0,
      pontosSorteGanhos: 0,
      pontosSecundariosGanhos: 0,
    });
  });

  it('sobe um nível quando o XP acumulado atinge o necessário (500 para nv1)', () => {
    expect(aplicarXpNivel(0, 0, 500)).toEqual({
      nivel: 1,
      xpAtual: 0,
      pontosPrincipaisGanhos: 4,
      pontosSorteGanhos: 0,
      pontosSecundariosGanhos: 0,
    });
  });

  it('sobe múltiplos níveis de uma vez, somando os bônus de cada nível cruzado', () => {
    // 500 (nv1) + 1000 (nv2) + 1500 (nv3) + 2000 (nv4) + 2500 (nv5) = 7500
    const resultado = aplicarXpNivel(0, 0, 7500);
    expect(resultado.nivel).toBe(5);
    expect(resultado.xpAtual).toBe(0);
    expect(resultado.pontosPrincipaisGanhos).toBe(20); // 4 * 5 níveis
    expect(resultado.pontosSorteGanhos).toBe(1); // nível 5 é múltiplo ímpar de 5
    expect(resultado.pontosSecundariosGanhos).toBe(0);
  });
});

describe('calcularGanhoSecundarioPorNivel', () => {
  it('Prontidão vale 5 por ponto investido', () => {
    expect(calcularGanhoSecundarioPorNivel('prontidao', 1)).toBe(5);
    expect(calcularGanhoSecundarioPorNivel('prontidao', 3)).toBe(15);
  });

  it('os outros secundários valem 1 por ponto investido', () => {
    expect(calcularGanhoSecundarioPorNivel('ataque', 3)).toBe(3);
    expect(calcularGanhoSecundarioPorNivel('defesa', 1)).toBe(1);
  });
});

describe('calcularMaximoAptidoes', () => {
  it('round((FOR+VIT+AGI+INT+PER)/20 + 3) + ganhas, ignorando Sorte (§9)', () => {
    expect(calcularMaximoAptidoes(primariosTotais, 2)).toBe(16);
  });

  it('sem "ganhas" informado, assume 0', () => {
    expect(calcularMaximoAptidoes(primariosTotais)).toBe(14);
  });
});

describe('calcularProximoAptidaoEm', () => {
  it('retorna quantos pontos de soma faltam para o próximo +1 no máximo', () => {
    expect(calcularProximoAptidaoEm(primariosTotais)).toBe(5);
  });
});

describe('calcularLimiteArts', () => {
  it('round((FOR+VIT+AGI+PER+INT) * 0.0293), ignorando Sorte (§10)', () => {
    expect(calcularLimiteArts(primariosTotais)).toBe(7);
  });
});

describe('calcularLimiteArtsFinal', () => {
  it('soma o bônus adicional ao cálculo original, sem alterar a fórmula base', () => {
    expect(calcularLimiteArtsFinal(primariosTotais, 3)).toBe(10);
    expect(calcularLimiteArtsFinal(primariosTotais, -2)).toBe(7);
    expect(calcularLimiteArtsFinal(primariosTotais)).toBe(7);
  });
});

describe('reorganizarArts', () => {
  it('mantém ativas as Arts mais antigas até o limite, bloqueia as mais recentes', () => {
    const arts = [
      { id: 'a', ativa: false, criadoEm: 100 },
      { id: 'b', ativa: true, criadoEm: 50 },
      { id: 'c', ativa: true, criadoEm: 150 },
    ];

    const resultado = reorganizarArts(arts, 2);

    expect(resultado.map(art => [art.id, art.ativa])).toEqual([
      ['b', true],
      ['a', true],
      ['c', false],
    ]);
  });

  it('com limite maior que a quantidade de Arts, todas ficam ativas', () => {
    const arts = [
      { id: 'a', ativa: false, criadoEm: 2 },
      { id: 'b', ativa: false, criadoEm: 1 },
    ];

    const resultado = reorganizarArts(arts, 5);

    expect(resultado.every(art => art.ativa)).toBe(true);
  });
});

describe('dominioVarianteValido', () => {
  it('válido quando o domínio da variante é menor que o da Art base', () => {
    expect(dominioVarianteValido(2, 3)).toBe(true);
  });

  it('inválido quando o domínio da variante é igual ou maior que o da Art base', () => {
    expect(dominioVarianteValido(3, 3)).toBe(false);
    expect(dominioVarianteValido(4, 3)).toBe(false);
  });
});

describe('calcularEspacoInventario', () => {
  it('espaço base = (FOR+VIT)/2/10; itens equipados não ocupam espaço; bonusEspaco soma sempre (§14)', () => {
    const primarios = { forca: 50, vitalidade: 40 };
    const itens = [
      { espaco: 2, quantidade: 3, equipado: false, bonusEspaco: 0 },
      { espaco: 5, quantidade: 1, equipado: true, bonusEspaco: 0 },
      { espaco: 0, quantidade: 1, equipado: false, bonusEspaco: 10 },
    ];

    const resultado = calcularEspacoInventario(primarios, itens);

    expect(resultado.espacoBase).toBe(4.5);
    expect(resultado.bonusArmazenamento).toBe(10);
    expect(resultado.espacoTotal).toBe(14.5);
    expect(resultado.espacoUsado).toBe(6);
    expect(resultado.espacoLivre).toBe(8.5);
  });

  it('espaço livre nunca fica negativo (satura em 0)', () => {
    const resultado = calcularEspacoInventario(
      { forca: 0, vitalidade: 0 },
      [{ espaco: 100, quantidade: 1, equipado: false }],
    );

    expect(resultado.espacoLivre).toBe(0);
  });

  it('sem itens, retorna só o espaço base', () => {
    const resultado = calcularEspacoInventario({ forca: 20, vitalidade: 20 });
    expect(resultado.espacoTotal).toBe(2);
    expect(resultado.espacoUsado).toBe(0);
  });
});

describe('calcularPcDisponivel', () => {
  it('PC atual menos PC já gasto em Veias Astrais', () => {
    expect(calcularPcDisponivel(130, 40)).toBe(90);
  });

  it('nunca fica negativo', () => {
    expect(calcularPcDisponivel(50, 80)).toBe(0);
  });
});

describe('calcularCustoDesbloqueio', () => {
  const nos = [
    { id: 'a', custo: 5, parentIds: [] },
    { id: 'b', custo: 3, parentIds: ['a'] },
    { id: 'c', custo: 2, parentIds: ['b'] },
  ];

  it('soma o custo de toda a cadeia até a raiz quando nada está desbloqueado (§20)', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', []);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['c', 'b', 'a']);
    expect(resultado.custoTotal).toBe(10);
  });

  it('para de subir a cadeia ao encontrar um nó já desbloqueado', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', ['a']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['c', 'b']);
    expect(resultado.custoTotal).toBe(5);
  });

  it('custo zero quando o próprio nó já está desbloqueado', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', ['c']);
    expect(resultado.cadeia).toEqual([]);
    expect(resultado.custoTotal).toBe(0);
  });

  it('soma o custo de 2+ requisitos (nó com múltiplos pais) sem duplicar ancestral compartilhado', () => {
    // raiz -> b, raiz -> c, e d exige b e c simultaneamente.
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCustoDesbloqueio(nosComConfluencia, 'd', []);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'c', 'd', 'raiz']);
    expect(resultado.custoTotal).toBe(14);
  });

  it('não inclui um pai já desbloqueado mesmo quando alcançável por outro pai ainda bloqueado', () => {
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCustoDesbloqueio(nosComConfluencia, 'd', ['raiz', 'b']);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['c', 'd']);
    expect(resultado.custoTotal).toBe(6);
  });
});

describe('calcularCadeiaBloqueio', () => {
  // a -> b -> c (cadeia linear) e a -> d (outro ramo, ainda bloqueado)
  const nos = [
    { id: 'a', custo: 5, parentIds: [] },
    { id: 'b', custo: 3, parentIds: ['a'] },
    { id: 'c', custo: 2, parentIds: ['b'] },
    { id: 'd', custo: 4, parentIds: ['a'] },
  ];

  it('bloqueia o nó e todos os descendentes desbloqueados em cascata (§20)', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'a', ['a', 'b', 'c']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['a', 'b', 'c']);
    expect(resultado.custoRecuperado).toBe(10);
  });

  it('não desce por um ramo que já está bloqueado', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'a', ['a']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['a']);
    expect(resultado.custoRecuperado).toBe(5);
  });

  it('bloqueando um nó do meio da cadeia não afeta o pai, só os filhos', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'b', ['a', 'b', 'c']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['b', 'c']);
    expect(resultado.custoRecuperado).toBe(5);
  });

  it('cadeia vazia quando o nó já está bloqueado', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'c', []);
    expect(resultado.cadeia).toEqual([]);
    expect(resultado.custoRecuperado).toBe(0);
  });

  it('bloqueia em cascata um descendente que exige o nó bloqueado junto de outro pai ainda desbloqueado', () => {
    // raiz -> b, raiz -> c, e d exige b e c simultaneamente (ambos desbloqueados).
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCadeiaBloqueio(nosComConfluencia, 'b', ['raiz', 'b', 'c', 'd']);

    // c continua desbloqueado (não dependia de b), mas d cai junto: precisava dos dois.
    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'd']);
    expect(resultado.custoRecuperado).toBe(7);
  });

  it('não processa o mesmo descendente duas vezes quando ele converge de dois pais bloqueados na mesma cascata', () => {
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCadeiaBloqueio(nosComConfluencia, 'raiz', ['raiz', 'b', 'c', 'd']);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'c', 'd', 'raiz']);
    expect(resultado.custoRecuperado).toBe(14);
  });
});

describe('calcularEfeitosReputacao', () => {
  // Fora de ordem de propósito — o catálogo `origens` não garante a ordem dos efeitos.
  const efeitos = [
    { quantidade: 30, efeito: 'NPCs pedem autógrafo' },
    { quantidade: 10, efeito: 'NPCs tratam com cordialidade' },
    { quantidade: 20, efeito: 'Descontos em lojas locais' },
  ];

  it('desbloqueia todos os efeitos com quantidade <= valor, ordenados', () => {
    const resultado = calcularEfeitosReputacao(efeitos, 20);
    expect(resultado.desbloqueados.map(item => item.quantidade)).toEqual([10, 20]);
  });

  it('conta o próprio limiar como desbloqueado (>=, não >)', () => {
    const resultado = calcularEfeitosReputacao(efeitos, 10);
    expect(resultado.desbloqueados.map(item => item.quantidade)).toEqual([10]);
  });

  it('aponta o próximo efeito ainda bloqueado', () => {
    const resultado = calcularEfeitosReputacao(efeitos, 15);
    expect(resultado.proximo.quantidade).toBe(20);
  });

  it('próximo é null quando todos os efeitos já foram desbloqueados', () => {
    const resultado = calcularEfeitosReputacao(efeitos, 999);
    expect(resultado.proximo).toBeNull();
    expect(resultado.desbloqueados).toHaveLength(3);
  });

  it('lista vazia quando não há efeitos cadastrados', () => {
    const resultado = calcularEfeitosReputacao([], 50);
    expect(resultado.desbloqueados).toEqual([]);
    expect(resultado.proximo).toBeNull();
  });

  it('usa 0 como padrão quando efeitos/valor não são passados', () => {
    expect(calcularEfeitosReputacao()).toEqual({ desbloqueados: [], proximo: null });
  });
});

describe('calcularProgressoCultivo', () => {
  const reino = { quantidadeSubReinos:  9, experienciaPorSubReino: 100 };

  it('expTotal = quantidadeSubReinos * experienciaPorSubReino', () => {
    expect(calcularProgressoCultivo({ xpAtual: 0, ...reino }).expTotal).toBe(900);
  });

  it('sem Cultivo, nenhuma estrela acesa e 0%', () => {
    const r = calcularProgressoCultivo({ xpAtual: 0, ...reino });
    expect(r.estrelas).toBe(0);
    expect(r.percentual).toBe(0);
    expect(r.noPico).toBe(false);
  });

  it('acende uma estrela a cada experienciaPorSubReino de Cultivo', () => {
    expect(calcularProgressoCultivo({ xpAtual: 100, ...reino }).estrelas).toBe(1);
    expect(calcularProgressoCultivo({ xpAtual: 250, ...reino }).estrelas).toBe(2);
    expect(calcularProgressoCultivo({ xpAtual: 899, ...reino }).estrelas).toBe(8);
  });

  it('a última estrela acende exatamente no Pico, liberando a Ruptura', () => {
    const r = calcularProgressoCultivo({ xpAtual: 900, ...reino });
    expect(r.estrelas).toBe(9);
    expect(r.noPico).toBe(true);
    expect(r.percentual).toBe(100);
    expect(r.faltante).toBe(0);
  });

  it('satura no Pico (excedente não conta como estrelas nem passa de 100%)', () => {
    const r = calcularProgressoCultivo({ xpAtual: 5000, ...reino });
    expect(r.xp).toBe(900);
    expect(r.estrelas).toBe(9);
    expect(r.percentual).toBe(100);
  });

  it('faltante = quanto de Cultivo ainda falta para o Pico', () => {
    expect(calcularProgressoCultivo({ xpAtual: 250, ...reino }).faltante).toBe(650);
  });

  it('não quebra sem dados do Reino (expTotal 0, sem estrelas, sem Pico)', () => {
    const r = calcularProgressoCultivo();
    expect(r).toMatchObject({ expTotal: 0, estrelas: 0, noPico: false, percentual: 0 });
  });
});

describe('aplicarXpCultivo', () => {
  it('soma o ganho ao Cultivo atual', () => {
    expect(aplicarXpCultivo(100, 250, 9, 100)).toBe(350);
  });

  it('satura no Pico (não transborda para o próximo Reino)', () => {
    expect(aplicarXpCultivo(800, 500, 9, 100)).toBe(900);
  });

  it('ignora ganho negativo e Cultivo negativo', () => {
    expect(aplicarXpCultivo(-50, -10, 9, 100)).toBe(0);
  });
});

describe('aplicarFalhaTribulacao', () => {
  it('desconta estrelasPerdidas * experienciaPorSubReino do Cultivo (Dou Zhi Qi: 3 estrelas = 300)', () => {
    expect(aplicarFalhaTribulacao(900, 3, 100)).toBe(600);
  });

  it('nunca fica negativo (satura em 0 mesmo perdendo mais estrelas do que o Cultivo cobre)', () => {
    expect(aplicarFalhaTribulacao(150, 5, 100)).toBe(0);
  });

  it('ignora estrelas perdidas negativas e Cultivo negativo', () => {
    expect(aplicarFalhaTribulacao(-50, -3, 100)).toBe(0);
  });

  it('0 estrelas perdidas não altera o Cultivo', () => {
    expect(aplicarFalhaTribulacao(500, 0, 100)).toBe(500);
  });
});

describe('ordenarReinosCultivo', () => {
  // Fora de ordem de propósito — só `reinoAnterior` define a sequência.
  const reinos = [
    { id: 'c', reinoAnterior: 'b', nome: 'Dou Shi' },
    { id: 'a', reinoAnterior: '', nome: 'Dou Zhi Qi' },
    { id: 'b', reinoAnterior: 'a', nome: 'Dou Zhe' },
  ];

  it('reconstrói a trilha a partir da raiz (reinoAnterior vazio) seguindo a lista ligada', () => {
    expect(ordenarReinosCultivo(reinos).map(r => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('trata como raiz um Reino cujo reinoAnterior aponta para fora do conjunto', () => {
    const soFilhos = [
      { id: 'y', reinoAnterior: 'x' },
      { id: 'z', reinoAnterior: 'y' },
    ];
    expect(ordenarReinosCultivo(soFilhos).map(r => r.id)).toEqual(['y', 'z']);
  });

  it('anexa Reinos órfãos ao fim em vez de descartá-los', () => {
    const comOrfao = [
      { id: 'a', reinoAnterior: '' },
      { id: 'b', reinoAnterior: 'a' },
      { id: 'orfao', reinoAnterior: 'inexistente-e-nao-raiz', nome: 'x' },
    ];
    const ordenados = ordenarReinosCultivo(comOrfao);
    expect(ordenados).toHaveLength(3);
    expect(ordenados.map(r => r.id)).toContain('orfao');
  });

  it('lista vazia devolve lista vazia', () => {
    expect(ordenarReinosCultivo([])).toEqual([]);
  });
});

describe('separarTrilhasCultivo', () => {
  // Três trilhas paralelas, embaralhadas (como em "Crônica da Luz e Sombras").
  const reinos = [
    { id: 'b2', reinoAnterior: 'b1', nome: 'Monstro' },
    { id: 'a1', reinoAnterior: '', nome: 'Aspirante' },
    { id: 'c1', reinoAnterior: '', nome: 'Dormant' },
    { id: 'a2', reinoAnterior: 'a1', nome: 'Adormecido' },
    { id: 'b1', reinoAnterior: '', nome: 'Besta' },
    { id: 'c2', reinoAnterior: 'c1', nome: 'Awakened' },
    { id: 'a3', reinoAnterior: 'a2', nome: 'Desperto' },
  ];

  it('separa cada raiz (reinoAnterior vazio) numa trilha própria, na ordem em que as raízes aparecem', () => {
    const trilhas = separarTrilhasCultivo(reinos);
    expect(trilhas.map(t => t.raiz.id)).toEqual(['a1', 'c1', 'b1']);
    expect(trilhas.map(t => t.reinos.map(r => r.id))).toEqual([
      ['a1', 'a2', 'a3'],
      ['c1', 'c2'],
      ['b1', 'b2'],
    ]);
  });

  it('com uma raiz só devolve uma trilha começando por ela, com o órfão no fim', () => {
    const comOrfao = [
      { id: 'orfao', reinoAnterior: 'inexistente' },
      { id: 'a', reinoAnterior: '' },
      { id: 'b', reinoAnterior: 'a' },
    ];
    const trilhas = separarTrilhasCultivo(comOrfao);
    expect(trilhas).toHaveLength(1);
    expect(trilhas[0].raiz.id).toBe('a');
    expect(trilhas[0].reinos.map(r => r.id)).toEqual(['a', 'b', 'orfao']);
  });

  it('reinoAnterior quebrado não vira trilha nova — o órfão vai pro fim da 1ª trilha', () => {
    const trilhas = separarTrilhasCultivo([...reinos, { id: 'x', reinoAnterior: 'nao-existe' }]);
    expect(trilhas).toHaveLength(3);
    expect(trilhas[0].reinos.map(r => r.id)).toEqual(['a1', 'a2', 'a3', 'x']);
  });

  it('lista vazia devolve nenhuma trilha', () => {
    expect(separarTrilhasCultivo([])).toEqual([]);
  });
});

describe('resolverMapaCultivoPorTrilhas', () => {
  const trilhas = [
    { raiz: { id: 'a1' }, reinos: [{ id: 'a1' }, { id: 'a2' }] },
    { raiz: { id: 'b1' }, reinos: [{ id: 'b1' }, { id: 'b2' }] },
  ];

  it('move o progresso legado de `principal` pra trilha que contém o Reino salvo', () => {
    const { mapa, migrou } = resolverMapaCultivoPorTrilhas(
      { principal: { reinoId: 'b2', xpAtual: 40 } },
      trilhas,
    );
    expect(migrou).toBe(true);
    expect(mapa).toEqual({ b1: { reinoId: 'b2', xpAtual: 40 } });
  });

  it('`principal` com reinoId vazio vai pra 1ª trilha', () => {
    const { mapa } = resolverMapaCultivoPorTrilhas({ principal: { reinoId: '', xpAtual: 5 } }, trilhas);
    expect(mapa).toEqual({ a1: { reinoId: '', xpAtual: 5 } });
  });

  it('não sobrescreve uma trilha que já tem progresso próprio', () => {
    const cultivo = { principal: { reinoId: 'b2', xpAtual: 40 }, b1: { reinoId: 'b1', xpAtual: 1 } };
    expect(resolverMapaCultivoPorTrilhas(cultivo, trilhas)).toEqual({ mapa: cultivo, migrou: false });
  });

  it('sem várias trilhas (ou sem `principal`) devolve o mapa intacto', () => {
    const cultivo = { principal: { reinoId: 'a2', xpAtual: 3 } };
    expect(resolverMapaCultivoPorTrilhas(cultivo, [trilhas[0]])).toEqual({ mapa: cultivo, migrou: false });
    expect(resolverMapaCultivoPorTrilhas({ a1: { reinoId: 'a1', xpAtual: 0 } }, trilhas).migrou).toBe(false);
  });
});

describe('removerBonusCultivoDosReinos', () => {
  const bonus = {
    primarios: { forca: { a1: 2, b1: 3 }, agilidade: { a2: 1 }, sorte: 4 },
    status: { hp: { a1: 5 } },
  };

  it('remove só os Reinos pedidos e limpa atributos/categorias vazios', () => {
    expect(removerBonusCultivoDosReinos(bonus, ['a1', 'a2'])).toEqual({
      primarios: { forca: { b1: 3 }, sorte: 4 },
    });
  });

  it('não muta o objeto original', () => {
    const copia = JSON.parse(JSON.stringify(bonus));
    removerBonusCultivoDosReinos(bonus, ['a1', 'b1', 'a2']);
    expect(bonus).toEqual(copia);
  });

  it('bônus vazio/ausente devolve objeto vazio', () => {
    expect(removerBonusCultivoDosReinos(undefined, ['a1'])).toEqual({});
  });
});

describe('avancarDuracaoCondicoes', () => {
  it('desconta 1 turno, remove as que chegam a 0 e ignora as sem duração', () => {
    const resultado = avancarDuracaoCondicoes([
      { condicaoId: 'veneno', stack: 2, duracaoRestante: 3 },
      { condicaoId: 'atordoado', stack: 1, duracaoRestante: 1 },
      { condicaoId: 'maldito', stack: 1, duracaoRestante: null },
      { condicaoId: 'velho', stack: 1, duracaoRestante: 0 },
    ]);
    expect(resultado.condicoesAtivas).toEqual([
      { condicaoId: 'veneno', stack: 2, duracaoRestante: 2 },
      { condicaoId: 'maldito', stack: 1, duracaoRestante: null },
    ]);
    expect(resultado.expiradas).toEqual(['atordoado', 'velho']);
    expect(resultado.mudou).toBe(true);
  });

  it('sem condições com duração, não muda nada', () => {
    const lista = [{ condicaoId: 'maldito', duracaoRestante: null }];
    expect(avancarDuracaoCondicoes(lista)).toEqual({ condicoesAtivas: lista, expiradas: [], mudou: false });
    expect(avancarDuracaoCondicoes(undefined)).toEqual({ condicoesAtivas: [], expiradas: [], mudou: false });
  });
});

describe('calcularDominioMaximoVariacao', () => {
  it('retorna o domínio máximo permitido pela Art base', () => {
    expect(calcularDominioMaximoVariacao(2)).toBe(1);
    expect(calcularDominioMaximoVariacao(5)).toBe(4);
  });
});

describe('calcularEspacosArts', () => {
  it('contabiliza apenas Arts ativas', () => {
    expect(calcularEspacosArts({ limite: 3, arts: [{ ativa: true }, { ativa: false }, { ativa: true }] }))
      .toMatchObject({ limite: 3, ativas: 2, disponiveis: 1 });
  });
});

describe('dominioVarianteValido', () => {
  it('válido quando o domínio da variante é menor que o da Art base', () => {
    expect(dominioVarianteValido(2, 3)).toBe(true);
  });

  it('inválido quando o domínio da variante é igual ou maior que o da Art base', () => {
    expect(dominioVarianteValido(3, 3)).toBe(false);
    expect(dominioVarianteValido(4, 3)).toBe(false);
  });
});

describe('calcularEspacoInventario', () => {
  it('espaço base = (FOR+VIT)/2/10; itens equipados não ocupam espaço; bonusEspaco soma sempre (§14)', () => {
    const primarios = { forca: 50, vitalidade: 40 };
    const itens = [
      { espaco: 2, quantidade: 3, equipado: false, bonusEspaco: 0 },
      { espaco: 5, quantidade: 1, equipado: true, bonusEspaco: 0 },
      { espaco: 0, quantidade: 1, equipado: false, bonusEspaco: 10 },
    ];

    const resultado = calcularEspacoInventario(primarios, itens);

    expect(resultado.espacoBase).toBe(4.5);
    expect(resultado.bonusArmazenamento).toBe(10);
    expect(resultado.espacoTotal).toBe(14.5);
    expect(resultado.espacoUsado).toBe(6);
    expect(resultado.espacoLivre).toBe(8.5);
  });

  it('espaço livre nunca fica negativo (satura em 0)', () => {
    const resultado = calcularEspacoInventario(
      { forca: 0, vitalidade: 0 },
      [{ espaco: 100, quantidade: 1, equipado: false }],
    );

    expect(resultado.espacoLivre).toBe(0);
  });

  it('sem itens, retorna só o espaço base', () => {
    const resultado = calcularEspacoInventario({ forca: 20, vitalidade: 20 });
    expect(resultado.espacoTotal).toBe(2);
    expect(resultado.espacoUsado).toBe(0);
  });
});

describe('calcularPcDisponivel', () => {
  it('PC atual menos PC já gasto em Veias Astrais', () => {
    expect(calcularPcDisponivel(130, 40)).toBe(90);
  });

  it('nunca fica negativo', () => {
    expect(calcularPcDisponivel(50, 80)).toBe(0);
  });
});

describe('calcularCustoDesbloqueio', () => {
  const nos = [
    { id: 'a', custo: 5, parentIds: [] },
    { id: 'b', custo: 3, parentIds: ['a'] },
    { id: 'c', custo: 2, parentIds: ['b'] },
  ];

  it('soma o custo de toda a cadeia até a raiz quando nada está desbloqueado (§20)', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', []);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['c', 'b', 'a']);
    expect(resultado.custoTotal).toBe(10);
  });

  it('para de subir a cadeia ao encontrar um nó já desbloqueado', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', ['a']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['c', 'b']);
    expect(resultado.custoTotal).toBe(5);
  });

  it('custo zero quando o próprio nó já está desbloqueado', () => {
    const resultado = calcularCustoDesbloqueio(nos, 'c', ['c']);
    expect(resultado.cadeia).toEqual([]);
    expect(resultado.custoTotal).toBe(0);
  });

  it('soma o custo de 2+ requisitos (nó com múltiplos pais) sem duplicar ancestral compartilhado', () => {
    // raiz -> b, raiz -> c, e d exige b e c simultaneamente.
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCustoDesbloqueio(nosComConfluencia, 'd', []);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'c', 'd', 'raiz']);
    expect(resultado.custoTotal).toBe(14);
  });

  it('não inclui um pai já desbloqueado mesmo quando alcançável por outro pai ainda bloqueado', () => {
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCustoDesbloqueio(nosComConfluencia, 'd', ['raiz', 'b']);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['c', 'd']);
    expect(resultado.custoTotal).toBe(6);
  });
});

describe('calcularCadeiaBloqueio', () => {
  // a -> b -> c (cadeia linear) e a -> d (outro ramo, ainda bloqueado)
  const nos = [
    { id: 'a', custo: 5, parentIds: [] },
    { id: 'b', custo: 3, parentIds: ['a'] },
    { id: 'c', custo: 2, parentIds: ['b'] },
    { id: 'd', custo: 4, parentIds: ['a'] },
  ];

  it('bloqueia o nó e todos os descendentes desbloqueados em cascata (§20)', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'a', ['a', 'b', 'c']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['a', 'b', 'c']);
    expect(resultado.custoRecuperado).toBe(10);
  });

  it('não desce por um ramo que já está bloqueado', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'a', ['a']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['a']);
    expect(resultado.custoRecuperado).toBe(5);
  });

  it('bloqueando um nó do meio da cadeia não afeta o pai, só os filhos', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'b', ['a', 'b', 'c']);
    expect(resultado.cadeia.map(no => no.id)).toEqual(['b', 'c']);
    expect(resultado.custoRecuperado).toBe(5);
  });

  it('cadeia vazia quando o nó já está bloqueado', () => {
    const resultado = calcularCadeiaBloqueio(nos, 'c', []);
    expect(resultado.cadeia).toEqual([]);
    expect(resultado.custoRecuperado).toBe(0);
  });

  it('bloqueia em cascata um descendente que exige o nó bloqueado junto de outro pai ainda desbloqueado', () => {
    // raiz -> b, raiz -> c, e d exige b e c simultaneamente (ambos desbloqueados).
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCadeiaBloqueio(nosComConfluencia, 'b', ['raiz', 'b', 'c', 'd']);

    // c continua desbloqueado (não dependia de b), mas d cai junto: precisava dos dois.
    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'd']);
    expect(resultado.custoRecuperado).toBe(7);
  });

  it('não processa o mesmo descendente duas vezes quando ele converge de dois pais bloqueados na mesma cascata', () => {
    const nosComConfluencia = [
      { id: 'raiz', custo: 5, parentIds: [] },
      { id: 'b', custo: 3, parentIds: ['raiz'] },
      { id: 'c', custo: 2, parentIds: ['raiz'] },
      { id: 'd', custo: 4, parentIds: ['b', 'c'] },
    ];

    const resultado = calcularCadeiaBloqueio(nosComConfluencia, 'raiz', ['raiz', 'b', 'c', 'd']);

    expect(resultado.cadeia.map(no => no.id).sort()).toEqual(['b', 'c', 'd', 'raiz']);
    expect(resultado.custoRecuperado).toBe(14);
  });
});