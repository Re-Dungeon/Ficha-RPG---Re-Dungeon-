import { describe, expect, it } from 'vitest';

import {
  BONUS_NIVEIS_MERIDIANOS,
  calcularBonusDantian,
  calcularBonusMeridianos,
  calcularBonusMarEspiritual,
  calcularBonusRefinoCorporal,
  calcularDesbloqueiosMarcosMeridianos,
  contarRefinamentosCorporais,
  contarMeridianos,
  lerMeridianos,
  lerNivelDantian,
  lerNivelMarEspiritual,
  lerMarEspiritualEscolhas,
  lerPontosCorpoImortal,
  lerSaldosPci,
  lerInvestimentosPci,
  lerTotalPciDisponivel,
  NIVEIS_MAXIMOS_MERIDIANOS,
  prepararAprimoramentoDantian,
  prepararAprimoramentoMarEspiritual,
  prepararAjusteSaldoPci,
  prepararConsumoPci,
  prepararEscolhaMarEspiritual,
  prepararAprimoramentoMeridiano,
  prepararMigracaoPci,
  prepararResetGeralCorpoImortal,
  prepararResetSistemaCorpoImortal,
  resolverOrigemProximoPci,
  validarAtualizacaoMarEspiritualEscolhas,
  validarAtualizacaoPci,
  OPCOES_MARCOS_ALMA,
  PONTOS_CORPO_IMORTAL_INICIAIS,
  PROGRESSO_MAXIMO_MERIDIANOS,
} from './corpoImortal';

describe('lerPontosCorpoImortal', () => {
  it('usa o saldo inicial apenas quando o campo está ausente', () => {
    expect(lerPontosCorpoImortal({})).toBe(PONTOS_CORPO_IMORTAL_INICIAIS);
    expect(lerPontosCorpoImortal(undefined)).toBe(PONTOS_CORPO_IMORTAL_INICIAIS);
  });

  describe('saldos e investimentos de PCI', () => {
    it('migra uma vez o saldo legado para PCI Geral e registra os níveis antigos como investimento geral', () => {
      const legado = {
        pontosCorpoImortal: 0,
        refinoCorporal: { pele: 2 },
        dantianNivel: 1,
        meridianos: { absorcao: 1, circulacao: 2 },
        marEspiritualNivel: 3,
      };
      const migracao = prepararMigracaoPci(legado);

      expect(lerSaldosPci(legado)).toEqual({
        geral: 0,
        refinoCorporal: 0,
        dantian: 0,
        meridianos: 0,
        marEspiritual: 0,
      });
      expect(migracao.patch.pontosCorpoImortal).toBe(0);
      expect(migracao.patch.pontosCorpoImortalInvestimentos).toEqual({
        refinoCorporal: { geral: 2, especifico: 0 },
        dantian: { geral: 1, especifico: 0 },
        meridianos: { geral: 3, especifico: 0 },
        marEspiritual: { geral: 3, especifico: 0 },
      });
      expect(lerInvestimentosPci({ ...legado, ...migracao.patch })).toEqual(
        migracao.patch.pontosCorpoImortalInvestimentos,
      );
      expect(prepararMigracaoPci({ ...legado, ...migracao.patch }).patch).toEqual({});
      expect(lerTotalPciDisponivel({ ...legado, ...migracao.patch })).toBe(0);
    });

    it('prioriza o saldo específico e só então consome PCI Geral', () => {
      const personagem = {
        pontosCorpoImortal: 1,
        pontosCorpoImortalVersao: 1,
        pontosCorpoImortalSaldos: {
          refinoCorporal: 1,
          dantian: 2,
          meridianos: 0,
          marEspiritual: 0,
        },
        pontosCorpoImortalInvestimentos: {
          refinoCorporal: { geral: 0, especifico: 0 },
          dantian: { geral: 0, especifico: 0 },
          meridianos: { geral: 0, especifico: 0 },
          marEspiritual: { geral: 0, especifico: 0 },
        },
        refinoCorporal: {},
      };
      const consumoEspecifico = prepararConsumoPci(personagem, 'refinoCorporal');
      const aposEspecifico = {
        ...personagem,
        ...consumoEspecifico.patch,
        refinoCorporal: { pele: 1 },
      };
      const consumoGeral = prepararConsumoPci(aposEspecifico, 'refinoCorporal');

      expect(resolverOrigemProximoPci(personagem, 'refinoCorporal')).toBe('refinoCorporal');
      expect(consumoEspecifico.origem).toBe('refinoCorporal');
      expect(consumoEspecifico.patch.pontosCorpoImortalSaldos.refinoCorporal).toBe(0);
      expect(consumoEspecifico.patch.pontosCorpoImortal).toBe(1);
      expect(consumoEspecifico.patch.pontosCorpoImortalSaldos.dantian).toBe(2);
      expect(consumoGeral.origem).toBe('geral');
      expect(consumoGeral.patch.pontosCorpoImortal).toBe(0);
      expect(consumoGeral.patch.pontosCorpoImortalSaldos.dantian).toBe(2);
    });

    it('ajusta somente um saldo por clique e impede valores negativos', () => {
      const personagem = {
        pontosCorpoImortal: 1,
        pontosCorpoImortalVersao: 1,
        pontosCorpoImortalSaldos: {
          refinoCorporal: 2,
          dantian: 0,
          meridianos: 0,
          marEspiritual: 0,
        },
        pontosCorpoImortalInvestimentos: {
          refinoCorporal: { geral: 0, especifico: 0 },
          dantian: { geral: 0, especifico: 0 },
          meridianos: { geral: 0, especifico: 0 },
          marEspiritual: { geral: 0, especifico: 0 },
        },
      };
      const ajuste = prepararAjusteSaldoPci(personagem, 'refinoCorporal', -1);

      expect(ajuste.patch.pontosCorpoImortal).toBe(1);
      expect(ajuste.patch.pontosCorpoImortalSaldos.refinoCorporal).toBe(1);
      expect(ajuste.patch.pontosCorpoImortalSaldos.dantian).toBe(0);
      expect(prepararAjusteSaldoPci(personagem, 'dantian', -1)).toBeNull();
      expect(prepararAjusteSaldoPci(personagem, 'geral', 0)).toBeNull();
    });

    it('devolve investimentos mistos às origens e mantém os outros sistemas', () => {
      const personagem = {
        pontosCorpoImortal: 1,
        pontosCorpoImortalVersao: 1,
        pontosCorpoImortalSaldos: {
          refinoCorporal: 0,
          dantian: 2,
          meridianos: 0,
          marEspiritual: 0,
        },
        pontosCorpoImortalInvestimentos: {
          refinoCorporal: { geral: 1, especifico: 1 },
          dantian: { geral: 1, especifico: 0 },
          meridianos: { geral: 0, especifico: 0 },
          marEspiritual: { geral: 0, especifico: 0 },
        },
        refinoCorporal: { pele: 2 },
        dantianNivel: 1,
      };
      const reset = prepararResetSistemaCorpoImortal(personagem, 'refinoCorporal');

      expect(reset.patch.pontosCorpoImortal).toBe(2);
      expect(reset.patch.pontosCorpoImortalSaldos).toMatchObject({
        refinoCorporal: 1,
        dantian: 2,
      });
      expect(reset.patch.pontosCorpoImortalInvestimentos.refinoCorporal).toEqual({
        geral: 0,
        especifico: 0,
      });
      expect(reset.patch.dantianNivel).toBeUndefined();
      expect(reset.base.dantianNivel).toBe(1);
    });

    it.each([
      ['reset individual', prepararResetSistemaCorpoImortal, 'refinoCorporal'],
      ['reset geral', prepararResetGeralCorpoImortal, null],
    ])('preserva o talento inato após %s', (_nome, prepararReset, sistema) => {
      const talentoInato = {
        rolagem: 98,
        classificacao: 'Celestial',
        pciGerais: 8,
      };
      const personagem = { talentoInato, refinoCorporal: { pele: 1 } };
      const reset = sistema
        ? prepararReset(personagem, sistema)
        : prepararReset(personagem);

      expect(reset.patch).not.toHaveProperty('talentoInato');
      expect({ ...personagem, ...reset.patch }.talentoInato).toEqual(talentoInato);
    });

    it('rejeita uma segunda operação concorrente que tentaria gastar o mesmo PCI Geral', () => {
      const personagem = { pontosCorpoImortal: 1 };
      const consumoRefino = prepararConsumoPci(personagem, 'refinoCorporal');
      const aposRefino = {
        ...personagem,
        ...consumoRefino.patch,
        refinoCorporal: { pele: 1 },
      };
      const consumoDantianDesatualizado = prepararConsumoPci(personagem, 'dantian');
      const estadoConcorrente = {
        ...aposRefino,
        ...consumoDantianDesatualizado.patch,
        refinoCorporal: aposRefino.refinoCorporal,
        dantianNivel: 1,
        pontosCorpoImortalInvestimentos: {
          ...aposRefino.pontosCorpoImortalInvestimentos,
          dantian: consumoDantianDesatualizado.patch.pontosCorpoImortalInvestimentos.dantian,
        },
      };

      expect(validarAtualizacaoPci(aposRefino, estadoConcorrente)).toBe(false);
    });
  });

  it('preserva saldos existentes, inclusive zero', () => {
    expect(lerPontosCorpoImortal({ pontosCorpoImortal: 0 })).toBe(0);
    expect(lerPontosCorpoImortal({ pontosCorpoImortal: 7 })).toBe(7);
  });

  it('ignora valores existentes que não sejam inteiros seguros não negativos', () => {
    expect(lerPontosCorpoImortal({ pontosCorpoImortal: -1 })).toBe(0);
    expect(lerPontosCorpoImortal({ pontosCorpoImortal: 1.5 })).toBe(0);
    expect(lerPontosCorpoImortal({ pontosCorpoImortal: Number.MAX_SAFE_INTEGER + 1 })).toBe(0);
  });
});

describe('lerNivelDantian', () => {
  it('usa nível zero quando ausente e limita o valor ao intervalo válido', () => {
    expect(lerNivelDantian({})).toBe(0);
    expect(lerNivelDantian({ dantianNivel: 4 })).toBe(4);
    expect(lerNivelDantian({ dantianNivel: 8 })).toBe(8);
    expect(lerNivelDantian({ dantianNivel: 9 })).toBe(8);
    expect(lerNivelDantian({ dantianNivel: 2.5 })).toBe(0);
  });
});

describe('calcularBonusDantian', () => {
  it('acumula os bônus automáticos de todos os níveis de 0 a 8', () => {
    const esperados = [
      [0, 0, 0, 0],
      [0.1, 0, 0, 0],
      [0.25, 0, 0, 0],
      [0.25, 0, 0, 0],
      [0.25, 0, 0.1, 0],
      [0.25, 0.1, 0.1, 0],
      [0.4, 0.1, 0.1, 0],
      [0.4, 0.1, 0.1, 0.1],
      [0.5, 0.1, 0.2, 0.1],
    ];

    esperados.forEach(([energia, fadiga, ataque, defesa], nivel) => {
      expect(calcularBonusDantian(nivel)).toMatchObject({
        status: { energia, fadiga },
        secundarios: { ataque, defesa },
      });
    });
  });

  it('mantém a recuperação de Energia do nível 3 apenas como efeito consultivo', () => {
    const bonus = calcularBonusDantian(3);

    expect(bonus.status.energia).toBe(0.25);
    expect(bonus.consultivos).toEqual([
      expect.objectContaining({
        id: 'recuperacao-energia',
        nivel: 3,
        texto: '+10% de recuperação de Energia',
      }),
    ]);
  });
});

describe('prepararAprimoramentoDantian', () => {
  it('prepara nível e gasto de PCI juntos, usando os valores iniciais ausentes', () => {
    expect(prepararAprimoramentoDantian({ id: 'p1' })).toMatchObject({
      patch: { dantianNivel: 1, pontosCorpoImortal: 0 },
      base: { id: 'p1', dantianNivel: 0, pontosCorpoImortal: 1 },
    });
  });

  it('avança dos níveis 6 a 8 e bloqueia no limite sem PCI', () => {
    expect(
      prepararAprimoramentoDantian({ dantianNivel: 2, pontosCorpoImortal: 0 }),
    ).toBeNull();
    expect(prepararAprimoramentoDantian({ dantianNivel: 6, pontosCorpoImortal: 2 })).toMatchObject({
      patch: { dantianNivel: 7, pontosCorpoImortal: 1 },
      base: { dantianNivel: 6, pontosCorpoImortal: 2 },
    });
    expect(prepararAprimoramentoDantian({ dantianNivel: 7, pontosCorpoImortal: 1 })).toMatchObject({
      patch: { dantianNivel: 8, pontosCorpoImortal: 0 },
      base: { dantianNivel: 7, pontosCorpoImortal: 1 },
    });
    expect(
      prepararAprimoramentoDantian({ dantianNivel: 8, pontosCorpoImortal: 2 }),
    ).toBeNull();
  });
});

describe('Mar Espiritual', () => {
  it('consolida os bônus fixos e percentuais definitivos em cada nível de 0 a 12', () => {
    const niveisEsperados = [
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 5, 0, 0, 0, 0, 0, 0, 0, 0],
      [5, 5, 0, 0, 0, 0, 0, 0, 0, 0],
      [5, 5, 0, 0.1, 0, 0, 0, 0, 0, 0],
      [5, 5, 0.1, 0.1, 0, 0, 0, 0, 0, 0],
      [5, 5, 0.1, 0.1, 0.1, 0, 0, 0, 0, 0],
      [5, 5, 0.1, 0.1, 0.1, 0, 0, 0.15, 0, 0],
      [5, 5, 0.1, 0.1, 0.1, 0, 0, 0.15, 0.15, 0],
      [5, 5, 0.1, 0.1, 0.1, 0, 0, 0.15, 0.15, 0.15],
      [5, 5, 0.1, 0.1, 0.1, 0.15, 0, 0.15, 0.15, 0.15],
      [5, 5, 0.1, 0.1, 0.1, 0.15, 0, 0.15, 0.25, 0.15],
      [5, 5, 0.25, 0.25, 0.1, 0.15, 0, 0.15, 0.25, 0.15],
      [5, 5, 0.25, 0.25, 0.3, 0.15, 0.25, 0.15, 0.25, 0.15],
    ];

    niveisEsperados.forEach((esperado, nivel) => {
      const bonus = calcularBonusMarEspiritual(nivel);
      expect([
        bonus.primarios.inteligencia,
        bonus.primarios.percepcao,
        bonus.percentuais.primarios.inteligencia,
        bonus.percentuais.primarios.percepcao,
        bonus.percentuais.secundarios.prontidao,
        bonus.percentuais.secundarios.ataque,
        bonus.percentuais.secundarios.precisao,
        bonus.percentuais.status.hp,
        bonus.percentuais.status.energia,
        bonus.percentuais.status.fadiga,
      ]).toEqual(esperado);
    });

    expect(calcularBonusMarEspiritual(undefined)).toEqual({
      primarios: { inteligencia: 0, percepcao: 0 },
      percentuais: {
        primarios: { inteligencia: 0, percepcao: 0 },
        secundarios: { prontidao: 0, ataque: 0, precisao: 0 },
        status: { hp: 0, energia: 0, fadiga: 0 },
      },
    });
  });

  it('lê níveis ausentes como zero e limita o progresso entre zero e doze', () => {
    expect(lerNivelMarEspiritual({})).toBe(0);
    expect(lerNivelMarEspiritual({ marEspiritualNivel: 4 })).toBe(4);
    expect(lerNivelMarEspiritual({ marEspiritualNivel: 8 })).toBe(8);
    expect(lerNivelMarEspiritual({ marEspiritualNivel: 13 })).toBe(12);
    expect(lerNivelMarEspiritual({ marEspiritualNivel: -1 })).toBe(0);
    expect(lerNivelMarEspiritual({ marEspiritualNivel: 2.5 })).toBe(0);
  });

  it('prepara nível sequencial e gasto de PCI na mesma atualização', () => {
    expect(prepararAprimoramentoMarEspiritual({ id: 'p1' })).toMatchObject({
      patch: { marEspiritualNivel: 1, pontosCorpoImortal: 0 },
      base: { id: 'p1', marEspiritualNivel: 0, pontosCorpoImortal: 1 },
    });
    expect(
      prepararAprimoramentoMarEspiritual({
        id: 'p1',
        marEspiritualNivel: 4,
        pontosCorpoImortal: 2,
      }),
    ).toMatchObject({
      patch: { marEspiritualNivel: 5, pontosCorpoImortal: 1 },
      base: { id: 'p1', marEspiritualNivel: 4, pontosCorpoImortal: 2 },
    });
    expect(
      prepararAprimoramentoMarEspiritual({
        id: 'p1',
        marEspiritualNivel: 11,
        pontosCorpoImortal: 1,
      }),
    ).toMatchObject({
      patch: { marEspiritualNivel: 12, pontosCorpoImortal: 0 },
      base: { id: 'p1', marEspiritualNivel: 11, pontosCorpoImortal: 1 },
    });
  });

  it('bloqueia sem PCI ou no nível máximo', () => {
    expect(
      prepararAprimoramentoMarEspiritual({
        marEspiritualNivel: 2,
        pontosCorpoImortal: 0,
      }),
    ).toBeNull();
    expect(
      prepararAprimoramentoMarEspiritual({
        marEspiritualNivel: 12,
        pontosCorpoImortal: 2,
      }),
    ).toBeNull();
  });

  it('prepara uma escolha permitida sem consumir PCI', () => {
    const personagem = {
      id: 'p1',
      marEspiritualNivel: 7,
      pontosCorpoImortal: 4,
      marEspiritualEscolhas: { 3: 'percepcao-do-invisivel' },
    };

    expect(prepararEscolhaMarEspiritual(personagem, 7, 'memoria-da-alma')).toEqual({
      patch: {
        marEspiritualEscolhas: {
          3: 'percepcao-do-invisivel',
          7: 'memoria-da-alma',
        },
      },
      base: {
        ...personagem,
        marEspiritualEscolhas: { 3: 'percepcao-do-invisivel' },
      },
    });
    expect(personagem.pontosCorpoImortal).toBe(4);
  });

  it('bloqueia nível insuficiente, opções inválidas, escolha anterior e duplicadas', () => {
    expect(
      prepararEscolhaMarEspiritual(
        { marEspiritualNivel: 2 },
        3,
        OPCOES_MARCOS_ALMA[3][0].id,
      ),
    ).toBeNull();
    expect(prepararEscolhaMarEspiritual({ marEspiritualNivel: 12 }, 12, 'not-a-skill'))
      .toBeNull();
    expect(
      prepararEscolhaMarEspiritual(
        { marEspiritualNivel: 12, marEspiritualEscolhas: { 12: 'alma-indestrutivel' } },
        12,
        'consciencia-absoluta',
      ),
    ).toBeNull();
    expect(
      prepararEscolhaMarEspiritual(
        { marEspiritualNivel: 12, marEspiritualEscolhas: { 3: 'percepcao-do-invisivel' } },
        12,
        'percepcao-do-invisivel',
      ),
    ).toBeNull();
  });

  it('valida adições atômicas, sem substituições, remoções ou escolhas duplicadas', () => {
    const personagem = {
      marEspiritualNivel: 7,
      marEspiritualEscolhas: { 3: 'leitura-espiritual' },
    };

    expect(lerMarEspiritualEscolhas(personagem)).toEqual({ 3: 'leitura-espiritual' });
    expect(
      validarAtualizacaoMarEspiritualEscolhas(
        personagem,
        { 3: 'leitura-espiritual', 7: 'dilatacao-da-consciencia' },
        7,
      ),
    ).toBe(true);
    expect(
      validarAtualizacaoMarEspiritualEscolhas(
        personagem,
        { 3: 'percepcao-do-invisivel', 7: 'dilatacao-da-consciencia' },
        7,
      ),
    ).toBe(false);
    expect(
      validarAtualizacaoMarEspiritualEscolhas(
        personagem,
        { 3: 'leitura-espiritual', 7: 'dilatacao-da-consciencia', 12: 'alma-indestrutivel' },
        7,
      ),
    ).toBe(false);
    expect(
      validarAtualizacaoMarEspiritualEscolhas(
        { marEspiritualNivel: 12, marEspiritualEscolhas: { 3: 'leitura-espiritual' } },
        {},
        12,
      ),
    ).toBe(false);
    expect(
      validarAtualizacaoMarEspiritualEscolhas(
        { marEspiritualNivel: 12, marEspiritualEscolhas: { 3: 'leitura-espiritual' } },
        {},
        0,
      ),
    ).toBe(true);
  });
});

describe('Meridianos', () => {
  it('normaliza os três caminhos até seus limites e conta até 35 aprimoramentos', () => {
    expect(lerMeridianos({})).toEqual({
      absorcao: 0,
      circulacao: 0,
      distribuicao: 0,
    });
    expect(NIVEIS_MAXIMOS_MERIDIANOS).toEqual({
      absorcao: 7,
      circulacao: 21,
      distribuicao: 7,
    });
    expect(PROGRESSO_MAXIMO_MERIDIANOS).toBe(35);
    expect(
      lerMeridianos({
        meridianos: { absorcao: 99, circulacao: -1, distribuicao: 3 },
      }),
    ).toEqual({ absorcao: 7, circulacao: 0, distribuicao: 3 });
    expect(contarMeridianos({ absorcao: 7, circulacao: 21, distribuicao: 7 })).toBe(35);
  });

  it('desbloqueia cada marco pelo caminho correspondente e o supremo pelos 35 níveis', () => {
    expect(calcularDesbloqueiosMarcosMeridianos({ meridianos: {} })).toEqual({
      absorcaoCelestial: false,
      circulacaoPerfeita: false,
      liberacaoSuprema: false,
      meridianosDivinos: false,
    });
    expect(
      calcularDesbloqueiosMarcosMeridianos({
        meridianos: { absorcao: 7, circulacao: 0, distribuicao: 0 },
      }),
    ).toMatchObject({
      absorcaoCelestial: true,
      circulacaoPerfeita: false,
      liberacaoSuprema: false,
      meridianosDivinos: false,
    });
    expect(
      calcularDesbloqueiosMarcosMeridianos({
        meridianos: { absorcao: 0, circulacao: 21, distribuicao: 0 },
      }),
    ).toMatchObject({
      absorcaoCelestial: false,
      circulacaoPerfeita: true,
      liberacaoSuprema: false,
      meridianosDivinos: false,
    });
    expect(
      calcularDesbloqueiosMarcosMeridianos({
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 7 },
      }),
    ).toEqual({
      absorcaoCelestial: false,
      circulacaoPerfeita: false,
      liberacaoSuprema: true,
      meridianosDivinos: false,
    });
    expect(
      calcularDesbloqueiosMarcosMeridianos({
        meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
      }),
    ).toEqual({
      absorcaoCelestial: true,
      circulacaoPerfeita: true,
      liberacaoSuprema: true,
      meridianosDivinos: true,
    });
  });

  it('avança apenas o caminho escolhido, sequencialmente, por 1 PCI', () => {
    expect(
      prepararAprimoramentoMeridiano(
        {
          pontosCorpoImortal: 3,
          meridianos: { absorcao: 2, circulacao: 4, distribuicao: 1 },
        },
        'circulacao',
      ),
    ).toMatchObject({
      patch: {
        pontosCorpoImortal: 2,
        meridianos: { absorcao: 2, circulacao: 5, distribuicao: 1 },
      },
      base: {
        pontosCorpoImortal: 3,
        meridianos: { absorcao: 2, circulacao: 4, distribuicao: 1 },
      },
    });
  });

  it('bloqueia nível máximo, caminho inválido e saldo insuficiente', () => {
    expect(
      prepararAprimoramentoMeridiano({ pontosCorpoImortal: 3, meridianos: { absorcao: 7 } }, 'absorcao'),
    ).toBeNull();
    expect(
      prepararAprimoramentoMeridiano(
        { pontosCorpoImortal: 3, meridianos: { circulacao: 21 } },
        'circulacao',
      ),
    ).toBeNull();
    expect(prepararAprimoramentoMeridiano({ pontosCorpoImortal: 0 }, 'distribuicao')).toBeNull();
    expect(prepararAprimoramentoMeridiano({ pontosCorpoImortal: 3 }, 'outro')).toBeNull();
  });

  it('allows the final circulation level to consume exactly one PCI', () => {
    expect(
      prepararAprimoramentoMeridiano(
        { pontosCorpoImortal: 1, meridianos: { circulacao: 20 } },
        'circulacao',
      ).patch,
    ).toMatchObject({
      pontosCorpoImortal: 0,
      meridianos: { absorcao: 0, circulacao: 21, distribuicao: 0 },
    });
  });

  it('sums the exact automatic and consultative totals at 35/35', () => {
    expect(
      calcularBonusMeridianos({
        meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
      }),
    ).toEqual({
      primarios: {},
      secundarios: {
        ataque: 19,
        reacao: 3,
        prontidao: 0,
        precisao: 3,
        evasao: 3,
      },
      status: { energia: 50, fadiga: 50 },
      percentuais: {
        primarios: {},
        secundarios: { prontidao: 0.2 },
        status: {},
      },
      consultivos: {
        expCultivo: 7,
        recuperacaoEnergia: 25,
        consumoEnergia: -30,
      },
    });
    expect(BONUS_NIVEIS_MERIDIANOS.absorcao).toHaveLength(7);
    expect(BONUS_NIVEIS_MERIDIANOS.circulacao).toHaveLength(21);
    expect(BONUS_NIVEIS_MERIDIANOS.distribuicao).toHaveLength(7);
  });

  it('processes the mixed automatic and consultative effects of one level', () => {
    expect(
      calcularBonusMeridianos({
        meridianos: { circulacao: 21 },
      }),
    ).toMatchObject({
      secundarios: { reacao: 3 },
      consultivos: { expCultivo: 3.5, consumoEnergia: -30 },
    });
  });
});

describe('Corpo Imortal', () => {
  it('não concede bônus sem estruturas refinadas', () => {
    expect(calcularBonusRefinoCorporal({})).toEqual({
      primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
      secundarios: { defesa: 0 },
      status: { hp: 0, fadiga: 0 },
      percentuais: {
        primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
        secundarios: { defesa: 0 },
        status: { hp: 0, fadiga: 0 },
      },
    });
  });

  it.each([
    ['pele', 'secundarios', 'defesa', [7, 11, 15, 19, 23, 27]],
    ['musculos', 'primarios', 'forca', [5, 8, 11, 14, 17, 20]],
    ['ossos', 'primarios', 'vitalidade', [5, 8, 11, 14, 17, 20]],
    ['tendoes', 'primarios', 'agilidade', [5, 8, 11, 14, 17, 20]],
    ['orgaos', 'status', 'fadiga', [15, 25, 35, 45, 60, 70]],
    ['sangue', 'status', 'hp', [15, 25, 35, 45, 60, 70]],
  ])('acumula cada nível de %s de 0 a 6', (estrutura, grupo, atributo, valores) => {
    for (let nivel = 0; nivel <= 6; nivel += 1) {
      const refinamentos = { [estrutura]: nivel };
      const bonusEsperado = valores.slice(0, nivel).reduce((total, valor) => total + valor, 0);

      expect(calcularBonusRefinoCorporal(refinamentos)[grupo][atributo]).toBe(
        bonusEsperado,
      );
    }
  });

  it.each([
    [
      5,
      { pele: 5 },
      {
        primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
        secundarios: { defesa: 0 },
        status: { hp: 0, fadiga: 0 },
      },
    ],
    [
      6,
      { pele: 6 },
      {
        primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
        secundarios: { defesa: 0.05 },
        status: { hp: 0.05, fadiga: 0 },
      },
    ],
    [
      18,
      { musculos: 6, ossos: 6, tendoes: 6 },
      {
        primarios: { forca: 0.1, vitalidade: 0.1, agilidade: 0.1 },
        secundarios: { defesa: 0.05 },
        status: { hp: 0.05, fadiga: 0 },
      },
    ],
    [
      36,
      { pele: 6, musculos: 6, ossos: 6, tendoes: 6, orgaos: 6, sangue: 6 },
      {
        primarios: { forca: 0.1, vitalidade: 0.1, agilidade: 0.1 },
        secundarios: { defesa: 0.15 },
        status: { hp: 0.2, fadiga: 0.1 },
      },
    ],
  ])('aplica cumulativamente os modificadores do marco em %i/36', (progresso, refinamentos, esperado) => {
    expect(contarRefinamentosCorporais(refinamentos)).toBe(progresso);
    expect(calcularBonusRefinoCorporal(refinamentos).percentuais).toEqual(esperado);
  });

  it('soma todos os bônus diretos e percentuais em 36/36', () => {
    const bonus = calcularBonusRefinoCorporal({
      pele: 6,
      musculos: 6,
      ossos: 6,
      tendoes: 6,
      orgaos: 6,
      sangue: 6,
    });

    expect(bonus).toEqual({
      primarios: { forca: 75, vitalidade: 75, agilidade: 75 },
      secundarios: { defesa: 102 },
      status: { hp: 250, fadiga: 250 },
      percentuais: {
        primarios: { forca: 0.1, vitalidade: 0.1, agilidade: 0.1 },
        secundarios: { defesa: 0.15 },
        status: { hp: 0.2, fadiga: 0.1 },
      },
    });
  });

  describe('resets do Corpo Imortal', () => {
    const personagemDesenvolvido = {
      id: 'p1',
      pontosCorpoImortal: 4,
      refinoCorporal: { pele: 1, musculos: 1 },
      dantianNivel: 2,
      meridianos: { absorcao: 1, circulacao: 2, distribuicao: 0 },
      marEspiritualNivel: 5,
      marEspiritualEscolhas: { 3: 'percepcao-do-invisivel' },
      cultivo: { xpAtual: 125 },
      cultivoBonus: { primarios: { forca: { r1: 2 } } },
      atributosBase: { forca: 20 },
    };

    it('reseta os quatro sistemas, devolve investimentos e preserva cultivo e saldo disponível', () => {
      const resultado = prepararResetGeralCorpoImortal(personagemDesenvolvido);
      expect(resultado.patch).toMatchObject({
          refinoCorporal: {
            pele: 0,
            musculos: 0,
            ossos: 0,
            tendoes: 0,
            orgaos: 0,
            sangue: 0,
          },
          dantianNivel: 0,
          meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
          marEspiritualNivel: 0,
          marEspiritualEscolhas: {},
          pontosCorpoImortal: 16,
      });
      expect(resultado.patch.pontosCorpoImortalSaldos).toEqual({
        refinoCorporal: 0,
        dantian: 0,
        meridianos: 0,
        marEspiritual: 0,
      });
      expect(resultado.patch.pontosCorpoImortalInvestimentos).toEqual({
        refinoCorporal: { geral: 0, especifico: 0 },
        dantian: { geral: 0, especifico: 0 },
        meridianos: { geral: 0, especifico: 0 },
        marEspiritual: { geral: 0, especifico: 0 },
      });
      expect(resultado.base).toMatchObject({
        ...personagemDesenvolvido,
        meridianos: { absorcao: 1, circulacao: 2, distribuicao: 0 },
      });
      expect(resultado.patch).not.toHaveProperty('cultivo');
      expect(resultado.patch).not.toHaveProperty('cultivoBonus');
      expect(resultado.patch).not.toHaveProperty('atributosBase');
    });

    it.each([
      ['refinoCorporal', { pele: 0, musculos: 0, ossos: 0, tendoes: 0, orgaos: 0, sangue: 0 }, 6],
      ['dantian', 0, 6],
      ['meridianos', { absorcao: 0, circulacao: 0, distribuicao: 0 }, 7],
      ['marEspiritual', 0, 9],
    ])('reseta somente %s e devolve seus PCI investidos', (sistema, estadoReset, saldoEsperado) => {
      const resultado = prepararResetSistemaCorpoImortal(personagemDesenvolvido, sistema);
      const campo = {
        refinoCorporal: 'refinoCorporal',
        dantian: 'dantianNivel',
        meridianos: 'meridianos',
        marEspiritual: 'marEspiritualNivel',
      }[sistema];

      expect(resultado.patch).toMatchObject({
        [campo]: estadoReset,
        pontosCorpoImortal: saldoEsperado,
        ...(sistema === 'marEspiritual' ? { marEspiritualEscolhas: {} } : {}),
      });
      expect(resultado.base[campo]).toEqual(personagemDesenvolvido[campo]);
      expect(resultado.base.cultivo).toEqual(personagemDesenvolvido.cultivo);
      expect(resultado.base.atributosBase).toEqual(personagemDesenvolvido.atributosBase);
    });

    it('devolve os doze PCI investidos ao resetar o nível máximo do Mar Espiritual', () => {
      expect(
        prepararResetSistemaCorpoImortal(
          { marEspiritualNivel: 12, pontosCorpoImortal: 2 },
          'marEspiritual',
        ).patch,
      ).toMatchObject({
        marEspiritualNivel: 0,
        pontosCorpoImortal: 14,
        marEspiritualEscolhas: {},
      });
    });

    it('devolve os 35 PCI investidos ao resetar os Meridianos completos', () => {
      expect(
        prepararResetSistemaCorpoImortal(
          {
            pontosCorpoImortal: 0,
            meridianos: { absorcao: 7, circulacao: 21, distribuicao: 7 },
          },
          'meridianos',
        ).patch,
      ).toMatchObject({
        meridianos: { absorcao: 0, circulacao: 0, distribuicao: 0 },
        pontosCorpoImortal: 35,
      });
    });

    it('devolve os 36 PCI investidos ao resetar o Refino Corporal máximo', () => {
      expect(
        prepararResetSistemaCorpoImortal(
          {
            pontosCorpoImortal: 2,
            refinoCorporal: {
              pele: 6,
              musculos: 6,
              ossos: 6,
              tendoes: 6,
              orgaos: 6,
              sangue: 6,
            },
          },
          'refinoCorporal',
        ).patch,
      ).toMatchObject({
        refinoCorporal: {
          pele: 0,
          musculos: 0,
          ossos: 0,
          tendoes: 0,
          orgaos: 0,
          sangue: 0,
        },
        pontosCorpoImortal: 38,
      });
    });

    it('restitui os oito PCI investidos ao resetar o Dantian máximo', () => {
      expect(
        prepararResetSistemaCorpoImortal(
          { dantianNivel: 8, pontosCorpoImortal: 2 },
          'dantian',
        ).patch,
      ).toMatchObject({
        dantianNivel: 0,
        pontosCorpoImortal: 10,
      });
    });

    it('preserva saldo zero e não aceita um identificador de sistema desconhecido', () => {
      expect(
        prepararResetSistemaCorpoImortal(
          { pontosCorpoImortal: 0, marEspiritualNivel: 0 },
          'marEspiritual',
        ).patch.pontosCorpoImortal,
      ).toBe(0);
      expect(prepararResetSistemaCorpoImortal({}, 'cultivacao')).toBeNull();
    });
  });

  it('calcula bônus fixos de cada estrutura e o primeiro marco ao somar seis níveis', () => {
    expect(
      calcularBonusRefinoCorporal({
        pele: 1,
        musculos: 1,
        ossos: 1,
        tendoes: 1,
        orgaos: 1,
        sangue: 1,
      }),
    ).toEqual({
      primarios: { forca: 5, vitalidade: 5, agilidade: 5 },
      secundarios: { defesa: 7 },
      status: { hp: 15, fadiga: 15 },
      percentuais: {
        primarios: { forca: 0, vitalidade: 0, agilidade: 0 },
        secundarios: { defesa: 0.05 },
        status: { hp: 0.05, fadiga: 0 },
      },
    });
  });
});
