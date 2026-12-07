import { describe, expect, it } from 'vitest';

import {
  calcularCustoEvolucaoAptidao,
  calcularRecompensaPendenteAptidao,
} from './treinamento';

const progressaoAte = nivelMaximo => ({
  progressaoNiveis: Array.from({ length: nivelMaximo }, (_, indice) => ({ nivel: indice + 1 })),
});

describe('recompensa pendente de Aptidão', () => {
  it('não aprende uma Aptidão de nível 0 com experiência insuficiente', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 0,
      nivelMaximo: 5,
      experienciaAcumulada: 40,
      experienciaConquistada: 10,
      complexidade: 'Comum',
    });

    expect(resultado).toEqual({
      nivelAtual: 0,
      nivelMaximo: 5,
      proximoNivel: 1,
      experienciaAcumulada: 50,
      experienciaNecessaria: calcularCustoEvolucaoAptidao(0, 'Comum'),
      recompensaPendente: false,
      experienciaExcedentePotencial: 0,
      nivelMaximoAtingido: false,
      experienciaPreservada: 50,
    });
  });

  it('identifica aprendizagem pendente no nível 0 com experiência suficiente', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 0,
      nivelMaximo: 5,
      experienciaAcumulada: 60,
      experienciaConquistada: 10,
      complexidade: 'Comum',
    });

    expect(resultado.recompensaPendente).toBe(true);
    expect(resultado.proximoNivel).toBe(1);
    expect(resultado.experienciaExcedentePotencial).toBe(70 - calcularCustoEvolucaoAptidao(0, 'Comum'));
    expect(resultado.nivelAtual).toBe(0);
  });

  it('identifica aquisição pendente em nível adquirido com experiência insuficiente', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 3,
      nivelMaximo: 8,
      experienciaAcumulada: 100,
      experienciaConquistada: 100,
      complexidade: 'Comum',
    });

    expect(resultado.recompensaPendente).toBe(false);
    expect(resultado.proximoNivel).toBe(4);
    expect(resultado.experienciaNecessaria).toBe(calcularCustoEvolucaoAptidao(3, 'Comum'));
  });

  it('identifica recompensa exatamente igual ao custo', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 1,
      nivelMaximo: 5,
      experienciaAcumulada: 200,
      experienciaConquistada: 50,
      complexidade: 'Comum',
    });

    expect(resultado.recompensaPendente).toBe(true);
    expect(resultado.experienciaExcedentePotencial).toBe(0);
  });

  it('calcula experiência excedente potencial', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 1,
      nivelMaximo: 5,
      experienciaAcumulada: 200,
      experienciaConquistada: 100,
      complexidade: 'Comum',
    });

    expect(resultado.experienciaAcumulada).toBe(300);
    expect(resultado.experienciaNecessaria).toBe(250);
    expect(resultado.recompensaPendente).toBe(true);
    expect(resultado.experienciaExcedentePotencial).toBe(50);
  });

  it('identifica apenas a próxima evolução com experiência suficiente para várias evoluções', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 1,
      nivelMaximo: 5,
      experienciaAcumulada: 400,
      experienciaConquistada: 100,
      complexidade: 'Comum',
    });

    expect(resultado.proximoNivel).toBe(2);
    expect(resultado.recompensaPendente).toBe(true);
    expect(resultado.experienciaExcedentePotencial).toBe(250);
  });

  it('marca uma Aptidão no nível máximo sem recompensa pendente', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 5,
      nivelMaximo: 5,
      experienciaAcumulada: 999,
      experienciaConquistada: 999,
      complexidade: 'Comum',
    });

    expect(resultado.nivelMaximoAtingido).toBe(true);
    expect(resultado.recompensaPendente).toBe(false);
    expect(resultado.proximoNivel).toBeNull();
    expect(resultado.experienciaNecessaria).toBeNull();
  });

  it('deriva nível máximo da progressão existente acima do nível 8', () => {
    const catalogo = progressaoAte(10);
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 9,
      nivelMaximo: 10,
      progressaoNiveis: catalogo.progressaoNiveis,
      experienciaAcumulada: 3199,
      experienciaConquistada: 1,
      complexidade: 'Comum',
    });

    expect(resultado.nivelMaximo).toBe(10);
    expect(resultado.proximoNivel).toBe(10);
    expect(resultado.experienciaNecessaria).toBe(calcularCustoEvolucaoAptidao(9, 'Comum'));
  });

  it('preserva o multiplicador de complexidade', () => {
    const normal = calcularRecompensaPendenteAptidao({
      nivelAtual: 1,
      nivelMaximo: 5,
      experienciaAcumulada: 0,
      experienciaConquistada: 250,
      complexidade: 'Comum',
    });
    const superior = calcularRecompensaPendenteAptidao({
      nivelAtual: 1,
      nivelMaximo: 5,
      experienciaAcumulada: 0,
      experienciaConquistada: 250,
      complexidade: 'Superior',
    });

    expect(normal.experienciaNecessaria).toBe(calcularCustoEvolucaoAptidao(1, 'Comum'));
    expect(superior.experienciaNecessaria).toBe(calcularCustoEvolucaoAptidao(1, 'Superior'));
    expect(normal.recompensaPendente).toBe(true);
    expect(normal.experienciaExcedentePotencial).toBe(250 - calcularCustoEvolucaoAptidao(1, 'Comum'));
    expect(superior.recompensaPendente).toBe(false);
    expect(superior.experienciaExcedentePotencial).toBe(0);
  });

  it('mantém toda a experiência acumulada sem alterar o nível', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 4,
      nivelMaximo: 6,
      experienciaAcumulada: 100,
      experienciaConquistada: 400,
      complexidade: 'Comum',
    });

    expect(resultado.nivelAtual).toBe(4);
    expect(resultado.experienciaPreservada).toBe(500);
  });

  it('não faz evolução automática ou consumo antecipado', () => {
    const resultado = calcularRecompensaPendenteAptidao({
      nivelAtual: 2,
      nivelMaximo: 5,
      experienciaAcumulada: 300,
      experienciaConquistada: 900,
      complexidade: 'Comum',
    });

    expect(resultado.nivelAtual).toBe(2);
    expect(resultado.experienciaAcumulada).toBe(1200);
    expect(resultado.experienciaExcedentePotencial).toBe(1200 - calcularCustoEvolucaoAptidao(2, 'Comum'));
  });
});
