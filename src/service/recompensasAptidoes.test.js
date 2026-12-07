import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDocsFromServer, runTransaction } from 'firebase/firestore';

vi.mock('service/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', async importOriginal => {
  const actual = await importOriginal();
  return {
    ...actual,
    collection: vi.fn((...partes) => ({ partes })),
    doc: vi.fn((...partes) => ({ id: partes.at(-1), partes })),
    getDocsFromServer: vi.fn(),
    runTransaction: vi.fn(),
    serverTimestamp: vi.fn(() => 'server-ts'),
  };
});

import { resgatarRecompensaAptidaoTransacional } from './recompensasAptidoes';

const snapshot = (exists, data = {}) => ({
  exists: () => exists,
  data: () => data,
  id: data.id,
});

const progressoPendente = ({
  recompensaId = 'foco-arcano:1:origem-1',
  nivelOrigem = 0,
  proximoNivel = 1,
  experienciaAtual = 250,
  sessaoOrigemId = 'origem-1',
} = {}) => ({
  modalidade: 'aptidao',
  conteudoId: 'foco-arcano',
  experienciaAtual,
  recompensaPendente: {
    recompensaId,
    aptidaoCatalogoId: 'foco-arcano',
    nivelOrigem,
    proximoNivel,
    experienciaDisponivel: experienciaAtual,
    sessaoOrigemId,
    complexidade: 'Comum',
    nivelMaximo: 5,
    progressaoNiveis: [
      { nivel: 1 },
      { nivel: 2 },
      { nivel: 3 },
      { nivel: 4 },
      { nivel: 5 },
    ],
  },
  recompensasResgatadas: [],
});

const personagem = {
  uid: 'u1',
  campanhas: ['c1'],
  aptidoesGanhas: 0,
  atributosBase: { forca: 500, vitalidade: 0, agilidade: 0, inteligencia: 0, percepcao: 0 },
  atributosExtra: {},
  atributosBonus: {},
  cultivoBonus: { primarios: {} },
};

const configurarTransacao = ({
  personagemData = personagem,
  progressoData = progressoPendente(),
  aptidaoData = null,
  aptidaoExiste = false,
  aptidoesSnapshot = [],
} = {}) => {
  getDocsFromServer.mockResolvedValue({
    docs: aptidoesSnapshot.map(item => ({
      id: item.id,
      data: () => ({ nivel: item.nivel, origemNiveis: item.origemNiveis }),
    })),
  });

  runTransaction.mockImplementation(async (_db, callback) => callback({
    get: vi.fn(ref => {
      if (ref.partes?.includes('personagens') && ref.partes?.at(-1) === 'p1') {
        return Promise.resolve(snapshot(true, personagemData));
      }
      if (ref.partes?.includes('progressoTreinamento')) {
        return Promise.resolve(snapshot(true, progressoData));
      }
      if (ref.partes?.includes('aptidoesAdquiridas')) {
        return Promise.resolve(snapshot(aptidaoExiste, aptidaoData ?? {}));
      }
      return Promise.resolve(snapshot(false));
    }),
    update: vi.fn(),
    set: vi.fn(),
  }));
};

describe('resgate isolado de recompensas de Aptidões', () => {
  beforeEach(() => vi.clearAllMocks());

  it('aprende o nível 1 com ponto disponível', async () => {
    configurarTransacao({
      aptidoesSnapshot: Array.from({ length: 27 }, (_, indice) => ({ id: `a${indice}`, nivel: 1, origemNiveis: { 1: 'pontos' } })),
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(true);
    expect(resultado.nivelAnterior).toBe(0);
    expect(resultado.nivelResultante).toBe(1);
    expect(resultado.experienciaConsumida).toBe(63);
  });

  it('aprimora uma Aptidão existente e registra origem pontos', async () => {
    configurarTransacao({
      progressoData: progressoPendente({ nivelOrigem: 1, proximoNivel: 2, recompensaId: 'foco-arcano:2:origem-1', experienciaAtual: 250 }),
      aptidaoExiste: true,
      aptidaoData: { nivel: 1, origemNiveis: { 1: 'pontos' } },
      aptidoesSnapshot: [{ id: 'foco-arcano', nivel: 1, origemNiveis: { 1: 'pontos' } }],
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      aptidaoIdExistente: 'foco-arcano',
      recompensaId: 'foco-arcano:2:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(true);
    expect(resultado.nivelResultante).toBe(2);
  });

  it('preserva dados quando não há ponto disponível', async () => {
    configurarTransacao({
      personagemData: { ...personagem, aptidoesGanhas: 0 },
      aptidoesSnapshot: Array.from({ length: 28 }, (_, indice) => ({ id: `a${indice}`, nivel: 1, origemNiveis: { 1: 'pontos' } })),
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(false);
    expect(resultado.motivoBloqueio).toBe('limite-sem-ponto-disponivel');
  });

  it('incrementa Ganhas apenas quando ponto adicional autoriza evolução', async () => {
    configurarTransacao({
      aptidoesSnapshot: Array.from({ length: 28 }, (_, indice) => ({ id: `a${indice}`, nivel: 1, origemNiveis: { 1: 'pontos' } })),
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: true,
    });

    expect(resultado.resgateAplicado).toBe(true);
    expect(resultado.ganhasAnterior).toBe(0);
    expect(resultado.ganhasResultante).toBe(1);
  });

  it('impede resgate duplicado da mesma recompensa', async () => {
    configurarTransacao({
      progressoData: {
        ...progressoPendente(),
        recompensasResgatadas: ['foco-arcano:1:origem-1'],
      },
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.idempotente).toBe(true);
    expect(resultado.resgateAplicado).toBe(false);
  });

  it('bloqueia recompensa inexistente ou antiga', async () => {
    configurarTransacao({
      progressoData: progressoPendente({ recompensaId: 'foco-arcano:1:outra-sessao' }),
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(false);
    expect(resultado.motivoBloqueio).toBe('recompensa-inexistente-ou-antiga');
  });

  it('cria a Aptidão adquirida pelo ID oficial do catálogo', async () => {
    const progressoSeducao = progressoPendente({ recompensaId: 'seducao:1:origem-1', experienciaAtual: 250 });
    progressoSeducao.conteudoId = 'seducao';
    progressoSeducao.recompensaPendente.recompensaId = 'seducao:1:origem-1';
    progressoSeducao.recompensaPendente.aptidaoCatalogoId = 'seducao';
    configurarTransacao({ aptidoesSnapshot: [], progressoData: progressoSeducao });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'seducao',
      aptidaoIdExistente: '',
      recompensaId: 'seducao:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(true);
  });

  it('preserva o identificador antigo do registro existente', async () => {
    configurarTransacao({
      aptidaoExiste: true,
      aptidaoData: { nivel: 0, origemNiveis: {} },
      aptidoesSnapshot: [{ id: 'registro-legado-foco', nivel: 0, origemNiveis: {} }],
    });

    const resultado = await resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      aptidaoIdExistente: 'registro-legado-foco',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    });

    expect(resultado.resgateAplicado).toBe(true);
  });

  it('não efetua gravações parciais quando a transação falha', async () => {
    configurarTransacao({
      aptidoesSnapshot: Array.from({ length: 27 }, (_, indice) => ({ id: `a${indice}`, nivel: 1, origemNiveis: { 1: 'pontos' } })),
    });
    runTransaction.mockImplementationOnce(async () => {
      throw new Error('falha-firebase');
    });

    await expect(resgatarRecompensaAptidaoTransacional({
      personagemId: 'p1',
      aptidaoCatalogoId: 'foco-arcano',
      recompensaId: 'foco-arcano:1:origem-1',
      mestreConcedeuPonto: false,
    })).rejects.toThrow('falha-firebase');
  });
});
