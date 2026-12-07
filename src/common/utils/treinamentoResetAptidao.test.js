import { describe, expect, it } from 'vitest';

import {
  calcularResetAptidao,
  validarConflitoSessaoAptidao,
} from './treinamento';

describe('reset e remoção de Aptidões', () => {
  it('preserva níveis treinados e remove apenas níveis por pontos', () => {
    expect(calcularResetAptidao({ 1: 'pontos', 2: 'treinamento', 3: 'pontos', 4: 'treinamento', 5: 'treinamento' }, 5)).toEqual({
      nivelNovo: 3,
      pontosReembolsados: 2,
      origemReorganizada: { 1: 'treinamento', 2: 'treinamento', 3: 'treinamento' },
      niveisRemovidosPorPontos: [1, 3],
    });
  });

  it('registros antigos sem origem são considerados pontos', () => {
    expect(calcularResetAptidao(undefined, 5).pontosReembolsados).toBe(5);
  });

  it('não reembolsa níveis exclusivamente treinados', () => {
    expect(calcularResetAptidao({ 1: 'treinamento', 2: 'treinamento' }, 2).pontosReembolsados).toBe(0);
  });

  it('detecta reset concorrente após preparação da sessão', () => {
    expect(validarConflitoSessaoAptidao({ nivelPreparado: 3 }, { nivel: 5 })).toMatchObject({ conflito: true, motivo: 'nivel-alterado' });
  });

  it('detecta remoção concorrente da Aptidão', () => {
    expect(validarConflitoSessaoAptidao({ nivelPreparado: 2 }, null)).toMatchObject({ conflito: true, motivo: 'registro-removido' });
  });

  it('permite sessão quando o nível oficial permanece compatível', () => {
    expect(validarConflitoSessaoAptidao({ nivelPreparado: 2 }, { nivel: 2 })).toMatchObject({ conflito: false });
  });
});
