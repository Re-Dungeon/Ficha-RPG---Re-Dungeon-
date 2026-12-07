import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runTransaction } from 'firebase/firestore';

vi.mock('service/firebase', () => ({ db: {}, auth: {} }));
vi.mock('firebase/firestore', async importOriginal => {
  const actual = await importOriginal();
  return {
    ...actual,
    doc: vi.fn((...partes) => ({ id: partes.at(-1), partes })),
    collection: vi.fn((...partes) => ({ partes })),
    serverTimestamp: vi.fn(() => 'server-ts'),
    runTransaction: vi.fn(),
  };
});

import { publicarResultadoTreinamentoNoChat } from './storage';

describe('publicação idempotente de treinamento no chat', () => {
  beforeEach(() => vi.clearAllMocks());

  it('não publica quando a sessão ainda não foi aplicada', async () => {
    runTransaction.mockImplementation(async (_db, callback) => callback({
      get: vi.fn().mockResolvedValueOnce({ exists: () => true, data: () => ({ aplicada: false }) }).mockResolvedValueOnce({ exists: () => false }),
      set: vi.fn(),
    }));

    const resultado = await publicarResultadoTreinamentoNoChat('p1', 'c1', 's1', {});
    expect(resultado).toMatchObject({ publicada: false, motivo: 'sessao-nao-aplicada' });
  });

  it('publica uma mensagem determinística uma única vez', async () => {
    const set = vi.fn();
    runTransaction
      .mockImplementationOnce(async (_db, callback) => callback({
        get: vi.fn()
          .mockResolvedValueOnce({ exists: () => true, data: () => ({ aplicada: true, resultado: { tier: 'sucesso' } }) })
          .mockResolvedValueOnce({ exists: () => false }),
        set,
        update: vi.fn(),
      }))
      .mockImplementationOnce(async (_db, callback) => callback({
        get: vi.fn()
          .mockResolvedValueOnce({ exists: () => true, data: () => ({ aplicada: true, resultado: { tier: 'sucesso' } }) })
          .mockResolvedValueOnce({ exists: () => true, data: () => ({ tipo: 'treinamento' }) }),
        set,
        update: vi.fn(),
      }));

    const primeira = await publicarResultadoTreinamentoNoChat('p1', 'c1', 's1', { tipo: 'treinamento', texto: 'Força treinada' });
    const segunda = await publicarResultadoTreinamentoNoChat('p1', 'c1', 's1', { tipo: 'treinamento', texto: 'Força treinada' });

    expect(primeira).toMatchObject({ publicada: true, idempotente: false, mensagemId: 'treinamento_p1_s1' });
    expect(segunda).toMatchObject({ publicada: true, idempotente: true });
    expect(set).toHaveBeenCalledTimes(1);
  });
});
