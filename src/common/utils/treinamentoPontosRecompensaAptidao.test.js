import { describe, expect, it } from 'vitest';

import {
  calcularPrimariosTotais,
  calcularMaximoAptidoes,
} from './formulas';
import {
  contarPontosAptidoesPorOrigem,
  validarPontosRecompensaAptidao,
} from './treinamento';

const atributosBaseParaLimite = limiteSemGanhas => {
  const soma = (limiteSemGanhas - 3) * 20;
  return {
    forca: soma,
    vitalidade: 0,
    agilidade: 0,
    inteligencia: 0,
    percepcao: 0,
  };
};

const adquirirPontos = quantidade => Array.from({ length: quantidade }, (_, indice) => ({
  id: `ponto-${indice + 1}`,
  nivel: 1,
  origemNiveis: { 1: 'pontos' },
}));

describe('validação de pontos de recompensa de Aptidão', () => {
  it('permite resgate com ponto disponível', () => {
    const atributosBase = atributosBaseParaLimite(28);
    const adquiridas = adquirirPontos(27);
    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    const primarios = calcularPrimariosTotais(atributosBase);
    expect(resultado.atualAntes).toBe(27);
    expect(resultado.ganhasAntes).toBe(0);
    expect(resultado.maximoAntes).toBe(calcularMaximoAptidoes(primarios, 0));
    expect(resultado.resgatePermitido).toBe(true);
    expect(resultado.atualProjetado).toBe(28);
  });

  it('bloqueia resgate sem ponto disponível', () => {
    const atributosBase = atributosBaseParaLimite(28);
    const adquiridas = adquirirPontos(28);
    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgatePermitido).toBe(false);
    expect(resultado.atualProjetado).toBe(28);
    expect(resultado.ganhasProjetado).toBe(0);
    expect(resultado.maximoProjetado).toBe(28);
    expect(resultado.motivoBloqueio).toBe('limite-sem-ponto-disponivel');
  });

  it('permite resgate com ponto adicional concedido pelo mestre', () => {
    const atributosBase = atributosBaseParaLimite(28);
    const adquiridas = adquirirPontos(28);
    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: true,
    });

    expect(resultado.resgatePermitido).toBe(true);
    expect(resultado.atualProjetado).toBe(29);
    expect(resultado.ganhasProjetado).toBe(1);
    expect(resultado.maximoProjetado).toBe(29);
  });

  it('bloqueia personagem acima do limite mesmo com ponto adicional', () => {
    const atributosBase = atributosBaseParaLimite(28);
    const adquiridas = adquirirPontos(29);
    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: true,
    });

    expect(resultado.resgatePermitido).toBe(false);
    expect(resultado.atualAntes).toBe(29);
    expect(resultado.maximoAntes).toBe(28);
    expect(resultado.maximoProjetado).toBe(28);
    expect(resultado.ganhasProjetado).toBe(0);
  });

  it('retorna bloqueio quando não existe recompensa pendente', () => {
    const resultado = validarPontosRecompensaAptidao({
      adquiridas: adquirirPontos(20),
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: false,
      mestreConcedeuPonto: true,
    });

    expect(resultado.resgatePermitido).toBe(false);
    expect(resultado.motivoBloqueio).toBe('recompensa-nao-pendente');
  });

  it('conta somente níveis adquiridos por pontos', () => {
    const adquiridas = [
      { id: 'a', nivel: 3, origemNiveis: { 1: 'pontos', 2: 'pontos', 3: 'treinamento' } },
      { id: 'b', nivel: 2, origemNiveis: { 1: 'treinamento', 2: 'pontos' } },
    ];

    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(contarPontosAptidoesPorOrigem(adquiridas)).toBe(3);
    expect(resultado.atualAntes).toBe(3);
  });

  it('preserva níveis antigos sem origemNiveis como pontos', () => {
    const adquiridas = [{ id: 'legada', nivel: 5 }];

    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(resultado.atualAntes).toBe(5);
  });

  it('mantém compatibilidade com a contagem usada pelo reset', () => {
    const adquiridas = [
      { id: 'a', nivel: 5, origemNiveis: { 1: 'pontos', 2: 'treinamento', 3: 'pontos', 4: 'treinamento', 5: 'treinamento' } },
    ];

    const resultado = validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(resultado.atualAntes).toBe(2);
  });

  it('não altera os objetos recebidos', () => {
    const adquiridas = adquirirPontos(27);
    const atributosBase = atributosBaseParaLimite(28);
    const adquiridasAntes = structuredClone(adquiridas);
    const atributosAntes = structuredClone(atributosBase);

    validarPontosRecompensaAptidao({
      adquiridas,
      atributosBase,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: true,
    });

    expect(adquiridas).toEqual(adquiridasAntes);
    expect(atributosBase).toEqual(atributosAntes);
  });

  it('projeta apenas um nível por recompensa', () => {
    const resultado = validarPontosRecompensaAptidao({
      adquiridas: adquirirPontos(27),
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(resultado.atualProjetado - resultado.atualAntes).toBe(1);
  });

  it('utiliza calcularMaximoAptidoes com atributos primários totais oficiais', () => {
    const atributosBase = atributosBaseParaLimite(28);
    const atributosExtra = { forca: 20, vitalidade: 0, agilidade: 0, inteligencia: 0, percepcao: 0 };
    const resultado = validarPontosRecompensaAptidao({
      adquiridas: adquirirPontos(27),
      atributosBase,
      atributosExtra,
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    const primarios = calcularPrimariosTotais(atributosBase, atributosExtra);
    expect(resultado.maximoAntes).toBe(calcularMaximoAptidoes(primarios, 0));
  });

  it('preserva os valores de Ganhas e Máximo atuais em um bloqueio', () => {
    const resultado = validarPontosRecompensaAptidao({
      adquiridas: adquirirPontos(28),
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgatePermitido).toBe(false);
    expect(resultado.ganhasProjetado).toBe(0);
    expect(resultado.ganhasAntes).toBe(0);
  });

  it('bloqueia ponto adicional insuficiente para liberar evolução', () => {
    const resultado = validarPontosRecompensaAptidao({
      adquiridas: adquirirPontos(29),
      atributosBase: atributosBaseParaLimite(28),
      aptidoesGanhas: 0,
      recompensaPendente: true,
      mestreConcedeuPonto: true,
    });

    expect(resultado.resgatePermitido).toBe(false);
    expect(resultado.recompensaPermanecePendente).toBe(true);
  });

  it('não altera funções existentes de contagem ou reset', () => {
    const adquiridas = [{ id: 'a', nivel: 2, origemNiveis: { 1: 'pontos', 2: 'treinamento' } }];

    expect(contarPontosAptidoesPorOrigem(adquiridas)).toBe(1);
    expect(adquiridas[0]).toEqual({ id: 'a', nivel: 2, origemNiveis: { 1: 'pontos', 2: 'treinamento' } });
  });
});
