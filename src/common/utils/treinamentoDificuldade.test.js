import { describe, expect, it } from 'vitest';

import {
  calcularDificuldadeHibrida,
  obterConfiguracaoAfinidade,
  obterConfiguracaoComplexidade,
  obterNiveisEfetivosAptidao,
  validarRequisitosTreinamento,
  normalizarModificadoresTreinamento,
  criarSessaoTreinamento,
  prepararDificuldadeHibridaSessao,
  normalizarConfiguracaoTreinamentoConteudo,
} from './treinamento';

describe('dificuldade híbrida', () => {
  it('calcula os exemplos principais da Etapa 03', () => {
    expect(calcularDificuldadeHibrida({ complexidade: 'Complexa', nivelAtual: 0, afinidade: 'Neutra' }).obstaculoFinal).toBe(8);
    expect(calcularDificuldadeHibrida({ complexidade: 'Complexa', nivelAtual: 2, afinidade: 'Alta', modalidade: 'artes' }).obstaculoFinal).toBe(11);
    expect(calcularDificuldadeHibrida({ complexidade: 'Comum', nivelAtual: 7, afinidade: 'Neutra', modalidade: 'aptidoes' }).obstaculoFinal).toBe(13);
    expect(calcularDificuldadeHibrida({ obstaculoBase: 5, complexidade: 'Simples', nivelAtual: 0, afinidade: 'Perfeita' }).obstaculoFinal).toBe(1);
  });

  it('preserva todas as classificações de complexidade', () => {
    expect(Object.fromEntries(Object.entries({
      Simples: 0, Comum: 1, Incomum: 2, Complexa: 3, Superior: 4,
      Avançada: 5, Extrema: 7, Transcendente: 10,
    }).map(([nome]) => [nome, obterConfiguracaoComplexidade(nome).modificador]))).toEqual({
      Simples: 0, Comum: 1, Incomum: 2, Complexa: 3, Superior: 4,
      Avançada: 5, Extrema: 7, Transcendente: 10,
    });
  });

  it('usa Comum e Neutra como fallback seguro', () => {
    expect(obterConfiguracaoComplexidade(null).nome).toBe('Comum');
    expect(obterConfiguracaoAfinidade(undefined).nome).toBe('Neutra');
  });

  it('preserva afinidades positivas e negativas', () => {
    expect(obterConfiguracaoAfinidade('Incompatível').modificador).toBe(5);
    expect(obterConfiguracaoAfinidade('Muito baixa').modificador).toBe(3);
    expect(obterConfiguracaoAfinidade('Baixa').modificador).toBe(1);
    expect(obterConfiguracaoAfinidade('Alta').modificador).toBe(-1);
    expect(obterConfiguracaoAfinidade('Muito alta').modificador).toBe(-2);
    expect(obterConfiguracaoAfinidade('Excepcional').modificador).toBe(-3);
    expect(obterConfiguracaoAfinidade('Perfeita').modificador).toBe(-5);
  });

  it('aplica nível 2× em Artes e nível direto em Aptidões', () => {
    expect(calcularDificuldadeHibrida({ modalidade: 'artes', nivelAtual: 4 }).modificadorNivel).toBe(8);
    expect(calcularDificuldadeHibrida({ modalidade: 'aptidoes', nivelAtual: 12 }).modificadorNivel).toBe(12);
  });

  it('rejeita níveis inválidos de dominância de Art', () => {
    expect(() => calcularDificuldadeHibrida({ modalidade: 'artes', nivelAtual: 6 })).toThrow(/dominância/i);
  });

  it('deduplica modificadores por identificador e soma apenas valores válidos', () => {
    const normalizados = normalizarModificadoresTreinamento([
      { identificador: 'manual', origem: 'mestre', descricao: 'Treino auxiliar', valor: -2, tipo: 'condicao', condicaoAtiva: true },
      { identificador: 'manual', origem: 'mestre', descricao: 'Duplicado', valor: -9, tipo: 'condicao', condicaoAtiva: true },
      { identificador: 'equipamento', valor: '3', condicaoAtiva: true },
      { identificador: 'invalido', valor: 'abc', condicaoAtiva: true },
      { identificador: 'inativo', valor: -4, condicaoAtiva: false },
    ]);

    expect(normalizados.modificadoresAdicionais).toBe(1);
    expect(normalizados.modificadores).toHaveLength(2);
  });

  it('normaliza base, valores ausentes e mínimos', () => {
    expect(calcularDificuldadeHibrida({ obstaculoBase: undefined }).obstaculoBase).toBe(5);
    expect(calcularDificuldadeHibrida({ obstaculoBase: -20 }).obstaculoFinal).toBe(2);
    expect(calcularDificuldadeHibrida({ obstaculoBase: 'inválido' }).obstaculoFinal).toBe(6);
  });

  it('deriva o próximo nível e rejeita progressões não sequenciais', () => {
    expect(obterNiveisEfetivosAptidao({ progressaoNiveis: [{ nivel: 1 }, { nivel: 2 }, { nivel: 3 }] }, 12)).toMatchObject({ valido: true, nivelMaximo: 3, proximoNivel: null, podeEvoluir: false });
    expect(obterNiveisEfetivosAptidao({ progressaoNiveis: [{ nivel: 1 }, { nivel: 3 }], nivelMaximo: 8 }, 1).valido).toBe(false);
  });

  it('não permite evolução além do nível máximo ou para níveis inexistentes', () => {
    const catalogo = { progressaoNiveis: [{ nivel: 1 }, { nivel: 2 }, { nivel: 3 }] };
    expect(obterNiveisEfetivosAptidao(catalogo, 3)).toMatchObject({ podeEvoluir: false, proximoNivel: null });
  });

  it('identifica registros antigos sem progressão como utilizáveis pelo nível máximo', () => {
    expect(obterNiveisEfetivosAptidao({ nivelMaximo: 8 }, 7)).toMatchObject({ valido: true, nivelMaximo: 8, proximoNivel: 8 });
  });

  it('valida requisitos simples por campo pontilhado', () => {
    const resultado = validarRequisitosTreinamento([
      { identificador: 'forca', tipo: 'atributo', atributo: 'forca', minimo: 10 },
    ], { atributosBase: { forca: 12 } });

    expect(resultado.atendidos).toBe(true);
    expect(resultado.requisitos).toHaveLength(1);
  });

  it('marca requisitos não atendidos e configurações textuais ambíguas', () => {
    expect(validarRequisitosTreinamento([
      { tipo: 'atributo', atributo: 'percepcao', minimo: 15 },
    ], { atributosBase: { percepcao: 8 } }).atendidos).toBe(false);

    expect(validarRequisitosTreinamento('Reino Prateado', {}).estado).toBe('indisponivel');
  });

  it('não trata registros antigos sem requisitos como bloqueados', () => {
    expect(validarRequisitosTreinamento(undefined, {})).toMatchObject({ atendidos: true, estado: 'sem_requisitos' });
  });

  it('prepara uma sessão híbrida sem liberar sua execução real', () => {
    const sessao = criarSessaoTreinamento({
      personagemId: 'p1', modalidade: 'artes', objetivoId: 'art-1',
      nivelAtual: 2, tempoHoras: 1,
      requisitos: [{ tipo: 'atributo', atributo: 'forca', minimo: 10 }],
    });

    const preparada = prepararDificuldadeHibridaSessao(sessao, {
      personagem: { atributosBase: { forca: 12 } },
      complexidade: 'Complexa', afinidade: 'Alta',
      modificadores: [{ identificador: 'manual', valor: 2 }],
    });

    expect(preparada.configuracao.dificuldadeHibrida.obstaculoFinal).toBe(13);
    expect(preparada.configuracao.requisitosValidacao.atendidos).toBe(true);
  });

  it('normaliza conteúdos sem campos de treinamento para os defaults padronizados', () => {
    expect(normalizarConfiguracaoTreinamentoConteudo({ id: 'conteudo-sem-configuracao' })).toMatchObject({
      obstaculoBase: 5,
      complexidade: 'Comum',
      afinidade: 'Neutra',
      modificadores: [],
      atributosAssociados: [],
      requisitosPorNivel: {},
    });
  });

  it('preserva campos opcionais específicos e usa default apenas nos ausentes', () => {
    expect(normalizarConfiguracaoTreinamentoConteudo({
      obstaculoBase: 7,
      complexidade: 'Complexa',
      afinidade: 'Alta',
      modificadoresDificuldade: [{ identificador: 'equipamento', valor: 2 }],
      requisitos: [{ tipo: 'atributo', atributo: 'forca', minimo: 10 }],
    })).toMatchObject({
      obstaculoBase: 7,
      complexidade: 'Complexa',
      afinidade: 'Alta',
      modificadores: [{ identificador: 'equipamento', valor: 2 }],
      requisitos: [{ tipo: 'atributo', atributo: 'forca', minimo: 10 }],
    });
  });
});
