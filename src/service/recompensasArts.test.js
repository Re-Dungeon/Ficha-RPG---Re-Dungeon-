import { beforeEach, describe, expect, it, vi } from 'vitest';
import { runTransaction, getDocs } from 'firebase/firestore';

vi.mock('service/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', async importOriginal => {
  const actual = await importOriginal();
  return {
    ...actual,
    collection: vi.fn((...partes) => ({ partes })),
    doc: vi.fn((...partes) => ({ id: partes.at(-1), partes })),
    getDocs: vi.fn(),
    runTransaction: vi.fn(),
    serverTimestamp: vi.fn(() => 'server-ts'),
  };
});

import { resgatarRecompensaArteTransacional } from './recompensasArts';

const snapshot = (exists, data = {}) => ({ exists: () => exists, data: () => data, id: data.id });

describe('resgate de recompensa de Arte', () => {
  beforeEach(() => vi.clearAllMocks());

  it('recupera domínio e EXP restante sem gerar domínio fixo 1', async () => {
    getDocs.mockResolvedValue({ docs: [] });
    const setMock = vi.fn();
    const updateMock = vi.fn();
    runTransaction.mockImplementation(async (_db, callback) => callback({
      get: vi.fn(ref => {
        if (ref.partes?.at(-1) === 'p1') {
          return Promise.resolve(snapshot(true, {
            atributosBase: { forca: 500, vitalidade: 500, agilidade: 500, inteligencia: 500, percepcao: 500 },
            atributosExtra: {}, atributosBonus: {}, cultivoBonus: {}, artsLimiteAdicional: 0,
          }));
        }
        if (ref.partes?.includes('progressoTreinamento')) {
          return Promise.resolve(snapshot(true, {
            experienciaAtual: 161,
            recompensasResgatadas: [],
            recompensaPendente: {
              recompensaId: 'art-1:1:origem-1', tipo: 'arte_normal', arteCatalogoId: 'art-1',
              nucleoId: 'n1', artData: { nome: 'Arte Teste' },
            },
          }));
        }
        if (ref.partes?.includes('nucleos')) return Promise.resolve(snapshot(true, { nome: 'Núcleo' }));
        return Promise.resolve(snapshot(false));
      }),
      set: setMock,
      update: updateMock,
    }));

    const resultado = await resgatarRecompensaArteTransacional({
      personagemId: 'p1', arteCatalogoId: 'art-1', recompensaId: 'art-1:1:origem-1', mestreConcedeuEspaco: false,
    });

    expect(resultado.resgateAplicado).toBe(true);
    expect(setMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ dominio: 1 }));
    expect(updateMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ experienciaAtual: 0 }));
  });
});
