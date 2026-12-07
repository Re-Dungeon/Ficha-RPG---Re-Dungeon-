import { describe, expect, it } from 'vitest';

import {
  normalizarSessaoTreinamento,
  filtrarSessoesTreinamento,
  resumirSessoesTreinamento,
} from './historicoTreinamento';

describe('histórico unificado de treinamento', () => {
  it('normaliza sessão antiga sem campos novos', () => {
    const sessao = normalizarSessaoTreinamento({ id: 's1', modalidade: 'arte', resultado: { xpGanho: 20 } });
    expect(sessao.nomeObjetivo).toBe('Objetivo não registrado');
    expect(sessao.duracao).toBeNull();
  });

  it('filtra por modalidade e nome', () => {
    const sessoes = [
      normalizarSessaoTreinamento({ id: '1', modalidade: 'atributo', nomeObjetivo: 'Força' }),
      normalizarSessaoTreinamento({ id: '2', modalidade: 'arte', nomeObjetivo: 'Soco Celestial' }),
    ];
    expect(filtrarSessoesTreinamento(sessoes, { modalidade: 'artes', nome: 'soco' })).toHaveLength(1);
  });

  it('resume apenas os registros carregados', () => {
    const resumo = resumirSessoesTreinamento([
      normalizarSessaoTreinamento({ id: '1', duracao: 2, resultado: { xpGanho: 20, niveisEvoluidos: 1 } }),
      normalizarSessaoTreinamento({ id: '2', duracao: 1, resultado: { xpGanho: 10, evolucoes: [] } }),
    ]);
    expect(resumo).toEqual({ sessoes: 2, horas: 3, experienciaPrincipal: 30, sessoesComEvolucao: 1 });
  });
});
