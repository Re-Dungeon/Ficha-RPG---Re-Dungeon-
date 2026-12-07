import { describe, expect, it } from 'vitest';

import {
  calcularCustoEvolucaoArte,
  calcularCustoEvolucaoAptidao,
  calcularExperienciaConquistada,
  distribuirExperienciaTreinamento,
  processarProgressaoTreinamento,
  obterConfiguracaoComplexidade,
} from './treinamento';

describe('motor de experiência e progressão', () => {
  it('usa todas as curvas oficiais de dominância das Artes', () => {
    expect([0, 1, 2, 3, 4].map(nivel => calcularCustoEvolucaoArte(nivel, 'Simples'))).toEqual([100, 250, 500, 1000, 2000]);
  });

  it('aplica multiplicadores de experiência sem alterar a dificuldade', () => {
    expect(calcularCustoEvolucaoArte(0, 'Complexa')).toBe(200);
    expect(calcularCustoEvolucaoArte(4, 'Transcendente')).toBe(10000);
  });

  it('centraliza os multiplicadores por complexidade', () => {
    expect(Object.fromEntries(['Simples', 'Comum', 'Incomum', 'Complexa', 'Superior', 'Avançada', 'Extrema', 'Transcendente'].map(nome => [nome, obterConfiguracaoComplexidade(nome).multiplicadorExperiencia]))).toEqual({
      Simples: 1,
      Comum: 1.25,
      Incomum: 1.5,
      Complexa: 2,
      Superior: 2.5,
      Avançada: 3,
      Extrema: 4,
      Transcendente: 5,
    });
  });

  it('calcula todos os custos de Aptidões até o teto de crescimento no nível 8', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20].map(nivel => calcularCustoEvolucaoAptidao(nivel, 'Simples'))).toEqual([
      50, 200, 450, 800, 1250, 1800, 2450, 3200, 3200, 3200, 3200, 3200, 3200,
    ]);
  });

  it('aplica multiplicadores às evoluções posteriores ao limite de crescimento', () => {
    expect(calcularCustoEvolucaoAptidao(7, 'Complexa')).toBe(6400);
    expect(calcularCustoEvolucaoAptidao(8, 'Complexa')).toBe(6400);
    expect(calcularCustoEvolucaoAptidao(15, 'Complexa')).toBe(6400);
  });

  it.each([9, 10, 15, 20])('preserva evolução além do nível 8 até o máximo %i', nivelMaximo => {
    const resultado = processarProgressaoTreinamento({
      modalidade: 'aptidoes',
      nivelInicial: nivelMaximo - 1,
      nivelMaximo,
      experienciaInicial: 0,
      experienciaConquistada: 3200,
      complexidade: 'Simples',
    });

    expect(resultado.novoNivel).toBe(nivelMaximo);
    expect(resultado.quantidadeEvolucoes).toBe(1);
    expect(resultado.nivelMaximoAtingido).toBe(true);
  });

  it('preserva aprendizado no nível 0 e distinguindo aprimoramento', () => {
    const aprendizado = processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 0, experienciaInicial: 80, experienciaConquistada: 70, complexidade: 'Simples' });
    expect(aprendizado).toMatchObject({ novoNivel: 1, experienciaExcedente: 50, quantidadeEvolucoes: 1, aprendizado: true, nivelMaximoAtingido: false });

    const aprimoramento = processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 2, experienciaInicial: 0, experienciaConquistada: 500, complexidade: 'Simples' });
    expect(aprimoramento.aprendizado).toBe(false);
    expect(aprimoramento.novoNivel).toBe(3);
  });

  it('não evolui com experiência insuficiente', () => {
    expect(processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 0, experienciaInicial: 20, experienciaConquistada: 79, complexidade: 'Simples' })).toMatchObject({ novoNivel: 0, experienciaExcedente: 99, quantidadeEvolucoes: 0 });
  });

  it('consome exatamente o custo sem deixar excedente indevido', () => {
    expect(processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 0, experienciaInicial: 50, experienciaConquistada: 50, complexidade: 'Simples' }).experienciaExcedente).toBe(0);
  });

  it('permite múltiplas evoluções e preserva excedente', () => {
    const resultado = processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 0, experienciaInicial: 0, experienciaConquistada: 400, complexidade: 'Simples' });
    expect(resultado.novoNivel).toBe(2);
    expect(resultado.quantidadeEvolucoes).toBe(2);
    expect(resultado.experienciaExcedente).toBe(50);
  });

  it('respeita o domínio máximo das Artes', () => {
    const resultado = processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 5, experienciaInicial: 100, experienciaConquistada: 1000, complexidade: 'Simples' });
    expect(resultado.nivelMaximoAtingido).toBe(true);
    expect(resultado.novoNivel).toBe(5);
    expect(resultado.experienciaExcedente).toBe(1100);
  });

  it('usa o nível máximo dinâmico das Aptidões e impede evolução inexistente', () => {
    const resultado = processarProgressaoTreinamento({ modalidade: 'aptidoes', nivelInicial: 7, nivelMaximo: 8, experienciaInicial: 0, experienciaConquistada: 10000, complexidade: 'Simples' });
    expect(resultado.novoNivel).toBe(8);
    expect(resultado.quantidadeEvolucoes).toBe(1);
  });

  it('rejeita níveis não sequenciais e níveis inválidos', () => {
    expect(() => processarProgressaoTreinamento({ modalidade: 'aptidoes', nivelInicial: 2, niveisValidos: [1, 3], experienciaConquistada: 100 })).toThrow(/sequenciais/i);
    expect(() => processarProgressaoTreinamento({ modalidade: 'artes', nivelInicial: 6, experienciaConquistada: 100 })).toThrow(/dominância/i);
  });

  it('preserva experiência quando requisitos bloqueiam evolução', () => {
    const resultado = processarProgressaoTreinamento({
      modalidade: 'artes', nivelInicial: 0, experienciaInicial: 0,
      experienciaConquistada: 400, complexidade: 'Simples',
      requisitosPorNivel: { 1: [{ tipo: 'atributo', atributo: 'forca', minimo: 20 }] },
      personagem: { atributosBase: { forca: 10 } },
    });
    expect(resultado.novoNivel).toBe(0);
    expect(resultado.experienciaExcedente).toBe(400);
    expect(resultado.requisitosImpeditivos).toHaveLength(1);
  });

  it('distribui experiência principal e adicional com arredondamento', () => {
    expect(distribuirExperienciaTreinamento({ experienciaPrincipal: 80, atributosAssociados: [{ atributoId: 'forca', percentual: 50 }, { atributoId: 'ataque', percentual: 25 }] })).toEqual({
      principal: 80,
      adicionais: [{ atributoId: 'forca', quantidade: 40 }, { atributoId: 'ataque', quantidade: 20 }],
    });
  });

  it('deduplica destinos e rejeita percentuais inválidos', () => {
    expect(distribuirExperienciaTreinamento({ experienciaPrincipal: 80, atributosAssociados: [{ atributoId: 'forca', percentual: 50 }, { atributoId: 'forca', percentual: 30 }] }).adicionais).toEqual([{ atributoId: 'forca', quantidade: 40 }]);
    expect(() => distribuirExperienciaTreinamento({ experienciaPrincipal: 80, atributosAssociados: [{ atributoId: 'forca', percentual: 101 }] })).toThrow(/percentual/i);
  });

  it('rejeita experiência negativa e valores não finitos', () => {
    expect(() => processarProgressaoTreinamento({ modalidade: 'artes', experienciaConquistada: -1 })).toThrow(/experiência/i);
    expect(() => distribuirExperienciaTreinamento({ experienciaPrincipal: Number.NaN, atributosAssociados: [] })).toThrow(/experiência/i);
  });

  it('mantém a experiência conquistada pelo motor atual dos atributos', () => {
    expect(calcularExperienciaConquistada({ diferenca: 1, xpBruto: 12 })).toBe(14);
    expect(calcularExperienciaConquistada({ diferenca: 0, xpBruto: 12 })).toBe(12);
  });

  it('não evolui Aptidão sem nível máximo válido', () => {
    expect(processarProgressaoTreinamento({ modalidade: 'aptidoes', nivelInicial: 1, experienciaConquistada: 500 })).toMatchObject({ novoNivel: 1, quantidadeEvolucoes: 0, proximoCusto: null });
  });
});

describe('progressão limitada de Artes e Variantes', () => {
  it('permite limitar uma Variação pelo domínio da Arte base', () => {
    const resultado = processarProgressaoTreinamento({
      modalidade: 'artes',
      nivelInicial: 0,
      experienciaInicial: 0,
      experienciaConquistada: 650,
      complexidade: 'Comum',
      nivelMaximo: 2,
    });

    expect(resultado.novoNivel).toBe(2);
    expect(resultado.nivelMaximoAtingido).toBe(true);
    expect(resultado.experienciaExcedente).toBe(212);
  });

  it('preserva a experiência ao atingir o limite da Variação', () => {
    const resultado = processarProgressaoTreinamento({
      modalidade: 'artes',
      nivelInicial: 1,
      experienciaInicial: 200,
      experienciaConquistada: 2500,
      complexidade: 'Comum',
      nivelMaximo: 2,
    });

    expect(resultado.novoNivel).toBe(2);
    expect(resultado.nivelMaximoAtingido).toBe(true);
    expect(resultado.experienciaExcedente).toBe(2387);
  });

  it('preserva 53 EXP ao evoluir uma Arte dominância 1 para 2 com ganho de 54', () => {
    const resultado = processarProgressaoTreinamento({
      modalidade: 'artes',
      nivelInicial: 1,
      experienciaInicial: 624,
      experienciaConquistada: 54,
      complexidade: 'Superior',
      nivelMaximo: 5,
    });

    expect(resultado.novoNivel).toBe(2);
    expect(resultado.experienciaConsumida).toBe(625);
    expect(resultado.experienciaExcedente).toBe(53);
  });
});
