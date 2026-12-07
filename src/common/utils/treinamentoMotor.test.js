import { describe, expect, it } from 'vitest';

import {
  ESTADOS_TREINAMENTO,
  aplicarRecompensasTreinamento,
  criarSessaoTreinamento,
  executarSessaoTreinamento,
  finalizarSessaoTreinamento,
  prepararSessaoTreinamento,
  transicionarSessaoTreinamento,
} from './treinamento';

const filaDados = valores => {
  let indice = 0;
  return lados => valores[indice++] ?? lados;
};

describe('motor unificado de treinamento', () => {
  it('inicializa e prepara uma sessão de atributo usando as fórmulas atuais', () => {
    const sessao = criarSessaoTreinamento({
      personagemId: 'p1',
      modalidade: 'atributos',
      objetivoId: 'forca',
      nomeObjetivo: 'Força',
      nivelAtual: 10,
      experienciaInicial: 3,
      tempoHoras: 2,
      bonusMestre: 0,
      sorteTotal: 50,
    });

    const preparada = prepararSessaoTreinamento(sessao);

    expect(preparada.estado).toBe(ESTADOS_TREINAMENTO.PREPARADO);
    expect(preparada.configuracao.obstaculoFinal).toBe(5);
    expect(preparada.progresso.experienciaNecessaria).toBe(19);
  });

  it('processa rolagens controladas e calcula o mesmo resultado do sistema anterior', () => {
    const preparada = prepararSessaoTreinamento(criarSessaoTreinamento({
      personagemId: 'p1', modalidade: 'atributos', objetivoId: 'forca',
      nivelAtual: 10, experienciaInicial: 3, tempoHoras: 2, bonusMestre: 0,
    }));

    const executada = executarSessaoTreinamento(preparada, {
      rolarDadoFn: filaDados([6, 5, 7]),
    });

    expect(executada.execucao.rolagens).toHaveLength(3);
    expect(executada.resultado.tier).toBe('sucesso');
    expect(executada.resultado.xpGanho).toBe(14);
    expect(executada.recompensas[0]).toMatchObject({
      tipo: 'experiencia_atributo', destinoId: 'forca', quantidade: 14,
      aplicada: false,
    });
  });

  it('aplica uma recompensa uma única vez e impede finalização duplicada', () => {
    const preparada = prepararSessaoTreinamento(criarSessaoTreinamento({
      personagemId: 'p1', modalidade: 'atributos', objetivoId: 'forca',
      nivelAtual: 0, experienciaInicial: 0, tempoHoras: 1,
    }));
    const executada = executarSessaoTreinamento(preparada, { rolarDadoFn: filaDados([1, 3]) });

    const finalizada = finalizarSessaoTreinamento(executada, aplicarRecompensasTreinamento(executada));
    expect(finalizada.estado).toBe(ESTADOS_TREINAMENTO.FINALIZADO);
    expect(finalizada.recompensas.every(recompensa => recompensa.aplicada)).toBe(true);

    expect(() => finalizarSessaoTreinamento(finalizada, {})).toThrow(/finalizada|estado/i);
  });

  it('habilita preparação funcional de Artes e Aptidões', () => {
    const arte = prepararSessaoTreinamento(criarSessaoTreinamento({ modalidade: 'artes', objetivoId: 'art-1', personagemContexto: {} }));
    const aptidao = prepararSessaoTreinamento(criarSessaoTreinamento({ modalidade: 'aptidoes', objetivoId: 'apt-1', personagemContexto: {} }));
    expect(arte.estado).toBe(ESTADOS_TREINAMENTO.PREPARADO);
    expect(aptidao.estado).toBe(ESTADOS_TREINAMENTO.PREPARADO);
  });

  it('valida estado, duração e modalidade', () => {
    expect(() => criarSessaoTreinamento({ modalidade: 'outra', objetivoId: 'x' }))
      .toThrow(/modalidade/i);
    expect(() => criarSessaoTreinamento({ modalidade: 'atributos', objetivoId: 'forca', tempoHoras: 13 }))
      .toThrow(/1 e 12/i);

    const cancelada = transicionarSessaoTreinamento(
      criarSessaoTreinamento({ modalidade: 'atributos', objetivoId: 'forca' }),
      ESTADOS_TREINAMENTO.CANCELADO,
    );
    expect(cancelada.estado).toBe(ESTADOS_TREINAMENTO.CANCELADO);
  });

  it('cancelamento posterior não permite execução', () => {
    const cancelada = transicionarSessaoTreinamento(
      criarSessaoTreinamento({ modalidade: 'atributos', objetivoId: 'forca' }),
      ESTADOS_TREINAMENTO.CANCELADO,
    );
    expect(() => executarSessaoTreinamento(cancelada)).toThrow(/estado/i);
  });

  it('valores inválidos são normalizados ou rejeitados', () => {
    const sessao = criarSessaoTreinamento({
      personagemId: 'p1', modalidade: 'atributos', objetivoId: 'forca',
      nivelAtual: -5, experienciaInicial: -2, tempoHoras: 1, bonusMestre: -20,
    });
    expect(sessao.progresso.nivelAtual).toBe(0);
    expect(sessao.progresso.experienciaInicial).toBe(0);
    expect(sessao.configuracao.bonusMestre).toBe(0);
  });
});
