import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addDoc, collection, doc, getDoc, getDocs, runTransaction, where } from 'firebase/firestore';
import { prepararAprimoramentoDantian } from 'common/utils/corpoImortal';
import { removerBonusCultivoDosReinos } from 'common/utils/formulas';

vi.mock('service/firebase', () => ({
  auth: { currentUser: { uid: 'user-1', email: 'user@example.com' } },
  db: {},
}));

vi.mock('firebase/firestore', async () => {
  const actual = await vi.importActual('firebase/firestore');

  return {
    ...actual,
    addDoc: vi.fn(),
    collection: vi.fn((dbRef, name) => ({ dbRef, name })),
    doc: vi.fn((dbRef, ...segmentos) => ({
      dbRef,
      name: segmentos[0],
      id: segmentos[segmentos.length - 1],
    })),
    query: vi.fn((...args) => args),
    serverTimestamp: vi.fn(() => 'server-ts'),
    where: vi.fn((field, op, value) => ({ field, op, value })),
    getDoc: vi.fn(),
    getDocs: vi.fn(),
    runTransaction: vi.fn(async (_db, callback) => {
      const transaction = {
        get: vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) }),
        update: vi.fn(),
      };
      await callback(transaction);
      return transaction;
    }),
  };
});

import {
  addPersonagem,
  addSupportTicket,
  atualizarRecursoAtualPersonagem,
  despertarTalentoPersonagem,
  getChatMensagensAntes,
  consumirRecursosPersonagem,
  getBeneficios,
  getBeneficiosPorUniverso,
  getCatalogoItem,
  getReinosCultivo,
  getClassesPorUniverso,
  getDivindades,
  getOrigensPorUniverso,
  getPersonagens,
  limparCacheCatalogos,
  normalizarPersonagemCarregado,
  publicarDespertarTalentoNoChat,
  updatePersonagem,
} from './storage';

describe('PCI do personagem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.mocked(runTransaction).mockImplementation(async (_db, callback) => {
      const transaction = {
        get: vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) }),
        update: vi.fn(),
      };
      await callback(transaction);
      return transaction;
    });
  });

  it('inicializa um personagem novo com zero PCI Geral e os saldos específicos em zero', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'novo-personagem' });

    await addPersonagem({ uid: 'user-1', nome: 'Novo personagem' });

    const payload = vi.mocked(addDoc).mock.calls[0][1];
    expect(payload).toMatchObject({
      pontosCorpoImortal: 0,
      pontosCorpoImortalSaldos: {
        refinoCorporal: 0,
        dantian: 0,
        meridianos: 0,
        marEspiritual: 0,
      },
      pontosCorpoImortalInvestimentos: {
        refinoCorporal: { geral: 0, especifico: 0 },
        dantian: { geral: 0, especifico: 0 },
        meridianos: { geral: 0, especifico: 0 },
        marEspiritual: { geral: 0, especifico: 0 },
      },
      pontosCorpoImortalVersao: 1,
    });
  });

  it('concede o resultado e os PCI Gerais juntos, preservando investimentos legados', async () => {
    let personagemAtual = {
      uid: 'user-1',
      nome: 'Cultivador',
      pontosCorpoImortal: 4,
      refinoCorporal: { pele: 2 },
    };
    const atualizacoes = [];
    vi.mocked(runTransaction).mockImplementation(async (_db, callback) => {
      const transaction = {
        get: vi.fn().mockResolvedValue({
          exists: () => true,
          data: () => personagemAtual,
        }),
        update: vi.fn((_ref, patch) => {
          atualizacoes.push(patch);
          personagemAtual = { ...personagemAtual, ...patch };
        }),
      };
      return callback(transaction);
    });

    const primeiro = await despertarTalentoPersonagem('p1', 95, 'camp-1');
    const segundo = await despertarTalentoPersonagem('p1', 100, 'camp-1');

    expect(primeiro).toMatchObject({
      despertado: true,
      talentoInato: {
        rolagem: 95,
        classificacao: 'Prodígio',
        pciGerais: 6,
        campanhaId: 'camp-1',
      },
    });
    expect(segundo).toMatchObject({
      despertado: false,
      talentoInato: primeiro.talentoInato,
    });
    expect(atualizacoes).toHaveLength(1);
    expect(atualizacoes[0]).toMatchObject({
      pontosCorpoImortal: 10,
      pontosCorpoImortalInvestimentos: {
        refinoCorporal: { geral: 2, especifico: 0 },
      },
      talentoInato: primeiro.talentoInato,
    });
  });

  it('publica o despertar usando um único documento estável no chat', async () => {
    let personagemAtual = {
      uid: 'user-1',
      nome: 'Cultivador',
      talentoInato: {
        rolagem: 95,
        classificacao: 'Prodígio',
        pciGerais: 6,
        campanhaId: 'camp-1',
        chatPublicada: false,
      },
    };
    const mensagens = [];
    vi.mocked(runTransaction).mockImplementation(async (_db, callback) => {
      const transaction = {
        get: vi.fn(async ref => {
          const existe = ref.name === 'personagens' || mensagens.length > 0;
          return {
            exists: () => existe,
            data: () => ref.name === 'personagens' ? personagemAtual : undefined,
          };
        }),
        set: vi.fn((ref, mensagem) => mensagens.push({ ref, mensagem })),
        update: vi.fn((_ref, patch) => {
          personagemAtual = { ...personagemAtual, ...patch };
        }),
      };
      return callback(transaction);
    });

    const primeira = await publicarDespertarTalentoNoChat('p1');
    const segunda = await publicarDespertarTalentoNoChat('p1');

    expect(primeira).toMatchObject({ publicada: true, idempotente: false });
    expect(segunda).toMatchObject({ publicada: true, idempotente: true });
    expect(mensagens).toHaveLength(1);
    expect(mensagens[0].ref.id).toBe('despertar_talento_p1');
    expect(mensagens[0].mensagem).toMatchObject({
      uid: 'user-1',
      personagemId: 'p1',
      autorNome: 'Cultivador',
      tipo: 'texto',
      texto: expect.stringContaining('Talento Inato: Prodígio'),
    });
    expect(personagemAtual.talentoInato.chatPublicada).toBe(true);
  });
});

describe('support ticket write contract', () => {
  beforeEach(() => {
    vi.mocked(addDoc).mockClear();
  });

  it('grava a categoria pelo id padronizado e adminResponse nulo', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'ticket-2' });

    await addSupportTicket({ userId: 'u1', category: 'question', title: 't', description: 'd' });

    const payloadEnviado = vi.mocked(addDoc).mock.calls[0][1];
    expect(payloadEnviado).toMatchObject({ category: 'question', adminResponse: null });
  });

  it('converte o rótulo antigo da categoria para o id padronizado', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'ticket-3' });

    await addSupportTicket({ userId: 'u1', category: 'Sugestão', title: 't', description: 'd' });

    expect(vi.mocked(addDoc).mock.calls[0][1].category).toBe('suggestion');
  });

  it('não repassa timestamps do cliente e usa o serverTimestamp do Firestore', async () => {
    vi.mocked(addDoc).mockResolvedValue({ id: 'ticket-1' });

    await addSupportTicket({
      userId: 'u1',
      userEmail: 'aline@example.com',
      userDisplayName: 'Aline',
      sourceApp: 'player-sheet',
      sourceAppName: 'Ficha de Jogador',
      sourceUrl: 'https://ficha.test',
      category: 'bug',
      title: 'Erro ao salvar',
      description: 'Não salva',
      attachments: ['https://example.com/anexo'],
      status: 'open',
      adminResponse: null,
      respondedAt: null,
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
      updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    });

    expect(addDoc).toHaveBeenCalledTimes(1);

    const payloadEnviado = vi.mocked(addDoc).mock.calls[0][1];
    expect(payloadEnviado).toMatchObject({
      userId: 'u1',
      category: 'bug',
      status: 'open',
      adminResponse: null,
      respondedAt: null,
      createdAt: 'server-ts',
      updatedAt: 'server-ts',
    });
    expect(payloadEnviado.createdAt).not.toEqual(new Date('2024-01-01T00:00:00.000Z'));
    expect(payloadEnviado.updatedAt).not.toEqual(new Date('2024-01-01T00:00:00.000Z'));
  });
});

describe('storage benefit catalog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    limparCacheCatalogos();
    getDocs.mockResolvedValue({
      docs: [{ id: 'b1', data: () => ({ universo: 'u1', nome: 'Benefício do universo', universos: ['u1'] }) }],
    });
  });

  it('usa somente a coleção oficial tricksterCoin para a Loja da Trapaça', async () => {
    const itens = await getBeneficiosPorUniverso('u1');

    expect(itens).toHaveLength(1);
    expect(collection).toHaveBeenCalledTimes(2);
    expect(collection).toHaveBeenNthCalledWith(1, expect.any(Object), 'tricksterCoin');
    expect(collection).toHaveBeenNthCalledWith(2, expect.any(Object), 'tricksterCoin');
    expect(where).toHaveBeenCalledTimes(2);
    expect(getDocs).toHaveBeenCalledTimes(2);
  });
});

describe('cache de documentos e consultas de catálogo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    limparCacheCatalogos();
  });

  it('getCatalogoItem lê o documento uma vez e devolve cópias', async () => {
    vi.mocked(getDoc).mockResolvedValue({
      exists: () => true,
      id: 'r1',
      data: () => ({ Nome: 'Elfo' }),
    });

    const primeira = await getCatalogoItem('racas', 'r1');
    primeira.Nome = 'Alterado';
    const segunda = await getCatalogoItem('racas', 'r1');

    expect(segunda).toEqual({ id: 'r1', Nome: 'Elfo' });
    expect(getDoc).toHaveBeenCalledTimes(1);
    expect(doc).toHaveBeenCalledWith(expect.any(Object), 'racas', 'r1');
  });

  it('getCatalogoItem separa coleções e ids, e devolve null se o documento não existe', async () => {
    vi.mocked(getDoc).mockResolvedValue({ exists: () => false });

    expect(await getCatalogoItem('classes', 'c1')).toBeNull();
    expect(await getCatalogoItem('classes', 'c1')).toBeNull();
    await getCatalogoItem('classes', 'c2');
    await getCatalogoItem('racas', 'c1');

    expect(getDoc).toHaveBeenCalledTimes(3);
  });

  it('getCatalogoItem descarta a falha e tenta de novo na chamada seguinte', async () => {
    vi.mocked(getDoc).mockRejectedValueOnce(new Error('offline'));
    vi.mocked(getDoc).mockResolvedValueOnce({ exists: () => true, id: 'r1', data: () => ({ Nome: 'Elfo' }) });

    await expect(getCatalogoItem('racas', 'r1')).rejects.toThrow('offline');
    expect(await getCatalogoItem('racas', 'r1')).toEqual({ id: 'r1', Nome: 'Elfo' });
  });

  it('getBeneficios e getReinosCultivo passam pelo cache', async () => {
    vi.mocked(getDocs).mockResolvedValue({ docs: [{ id: 'x1', data: () => ({ nome: 'X' }) }] });

    await getBeneficios();
    await getBeneficios();
    await getReinosCultivo('u1', 'sub');
    await getReinosCultivo('u1', 'sub');
    await getReinosCultivo('u1', 'outro');

    // 1 de tricksterCoin + 2 reinosCultivo (subUniversos diferentes)
    expect(getDocs).toHaveBeenCalledTimes(3);
  });
});

describe('origin catalog compatibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    limparCacheCatalogos();
  });

  it('filtra origens por universo legado e por arrays multiuniverso sem duplicar registros', async () => {
    const origemGlobal = { id: 'o-global', nome: 'Origem Global', universo: 're', universos: ['re'] };
    const origemMulti = { id: 'o-multi', nome: 'Origem Multi', universos: ['u1', 'u2'] };
    const origemLegada = { id: 'o-legacy', nome: 'Origem Legada', universo: 'u1' };

    getDocs.mockImplementation(async query => {
      const filtro = query?.[1]?.value ?? query?.[0]?.value ?? null;
      const docs = [
        { id: origemGlobal.id, data: () => origemGlobal },
        { id: origemMulti.id, data: () => origemMulti },
        { id: origemLegada.id, data: () => origemLegada },
      ];

      return {
        docs: docs.filter(doc => {
          const item = doc.data();
          const universos = Array.isArray(item.universos) ? item.universos : [];
          const universoLegado = item.universo ?? item.universoId ?? item.universo_id;
          if (filtro === 'u1') {
            return universos.includes('u1') || universoLegado === 'u1';
          }
          return true;
        }),
      };
    });

    const itens = await getOrigensPorUniverso('u1');

    expect(itens.map(item => item.id)).toEqual(expect.arrayContaining(['o-multi', 'o-legacy']));
    expect(itens.map(item => item.id)).not.toContain('o-global');
    expect(itens).toHaveLength(2);
  });
});

describe('resource consumption invariants', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('mantém o status atual quando todos os custos são zero ou inválidos', async () => {
    vi.mocked(runTransaction).mockImplementation(async (_db, callback) => {
      const transaction = {
        get: vi.fn().mockResolvedValue({
          exists: () => true,
          data: () => ({
            status: {
              energia: { atual: 42, maximo: 60 },
              fadiga: { atual: 7, maximo: 10 },
              hp: { atual: 80, maximo: 100 },
            },
            statusMaximos: {
              energia: 60,
              fadiga: 10,
              hp: 100,
            },
          }),
        }),
        update: vi.fn(),
      };

      return callback(transaction);
    });

    const resultado = await consumirRecursosPersonagem('p1', { energia: 0, fadiga: 0, saude: 0 });

    expect(resultado).toMatchObject({
      energia: { atual: 42, maximo: 60 },
      fadiga: { atual: 7, maximo: 10 },
      gastoEnergia: 0,
      gastoFadiga: 0,
      gastoSaude: 0,
      saude: { atual: 80, maximo: 100 },
    });

    const transactionArg = vi.mocked(runTransaction).mock.calls[0][1];
    const updateSpy = vi.fn();
    const getSpy = vi.fn().mockResolvedValue({
      exists: () => true,
      data: () => ({
        status: { energia: { atual: 42, maximo: 60 }, fadiga: { atual: 7, maximo: 10 }, hp: { atual: 80, maximo: 100 } },
        statusMaximos: { energia: 60, fadiga: 10, hp: 100 },
      }),
    });

    await transactionArg({ get: getSpy, update: updateSpy });

    expect(updateSpy).not.toHaveBeenCalled();
    expect(runTransaction).toHaveBeenCalledTimes(1);
  });
});

describe('combat persistence compatibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normaliza campos planos do combate em um personagem carregado', () => {
    const personagem = {
      id: 'p1',
      nome: 'Nerak',
      prontidaoMaximaEfetiva: 315,
      prontidaoAtual: 240,
      ppGastosTurno: 75,
      turnoNumero: 3,
      historicoAcoes: [{ nome: 'Atacar', custo: '-75 PP', turno: 'Turno 3' }],
    };

    const resultado = normalizarPersonagemCarregado(personagem);

    expect(resultado.estadoCombate).toMatchObject({
      ppAtual: 240,
      turno: 3,
      historicoAcoes: personagem.historicoAcoes,
    });
    expect(resultado.prontidaoMaximaEfetiva).toBe(315);
    expect(resultado.prontidaoAtual).toBe(240);
  });

  it('persiste dados de combate no formato compatível com o Re sem sobrescrever outros campos', async () => {
    const payload = {
      nome: 'Nerak',
      estadoCombate: {
        ppAtual: 240,
        turno: 3,
        historicoAcoes: [{ nome: 'Atacar', custo: '-75 PP', turno: 'Turno 3' }],
      },
    };

    await updatePersonagem('p1', payload);

    expect(runTransaction).toHaveBeenCalledTimes(1);
    expect(doc).toHaveBeenCalledWith(expect.any(Object), 'personagens', 'p1');

    const transaction = vi.mocked(runTransaction).mock.results[0].value;
    await transaction.then?.(value => value);

    const transactionArg = vi.mocked(runTransaction).mock.calls[0][1];
    const updateSpy = vi.fn();
    const getSpy = vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) });
    await transactionArg({ get: getSpy, update: updateSpy });

    expect(updateSpy).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        nome: 'Nerak',
        estadoCombate: expect.objectContaining({
          ppAtual: 240,
          turno: 3,
          historicoAcoes: payload.estadoCombate.historicoAcoes,
        }),
        prontidaoMaximaEfetiva: 0,
        prontidaoAtual: 240,
        ppGastosTurno: 0,
        turnoNumero: 3,
        historicoAcoes: payload.estadoCombate.historicoAcoes,
      }),
    );
  });
});

describe('persistência imutável das especializações do Mar Espiritual', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const executarComPersonagem = (personagem, callback) => {
    const transaction = {
      get: vi.fn().mockResolvedValue({
        exists: () => true,
        data: () => personagem,
      }),
      update: vi.fn(),
    };
    vi.mocked(runTransaction).mockImplementationOnce(async (_db, executar) => {
      await executar(transaction);
      return transaction;
    });
    return callback(transaction);
  };

  it('persiste a remoção dos pontos de Cultivo no reset completo', async () => {
    const personagem = {
      id: 'p1',
      cultivoBonus: {
        primarios: { forca: { r1: 3 } },
        secundarios: { ataque: { r1: 2 } },
        status: { hp: { r1: 1 } },
      },
    };
    const patch = {
      cultivoBonus: removerBonusCultivoDosReinos(personagem.cultivoBonus, ['r1']),
    };

    await executarComPersonagem(personagem, async transaction => {
      await updatePersonagem('p1', patch, { base: personagem });

      expect(transaction.update).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({ cultivoBonus: {} }),
      );
    });
  });

  it('rejeita consumo concorrente quando o PCI Geral já foi investido em outro sistema', async () => {
    const personagemAtual = {
      pontosCorpoImortal: 0,
      pontosCorpoImortalVersao: 1,
      pontosCorpoImortalSaldos: {
        refinoCorporal: 0,
        dantian: 0,
        meridianos: 0,
        marEspiritual: 0,
      },
      pontosCorpoImortalInvestimentos: {
        refinoCorporal: { geral: 1, especifico: 0 },
        dantian: { geral: 0, especifico: 0 },
        meridianos: { geral: 0, especifico: 0 },
        marEspiritual: { geral: 0, especifico: 0 },
      },
      refinoCorporal: { pele: 1 },
      dantianNivel: 0,
    };
    const consumoDesatualizado = prepararAprimoramentoDantian({
      pontosCorpoImortal: 1,
      dantianNivel: 0,
    });

    await executarComPersonagem(personagemAtual, async transaction => {
      await expect(
        updatePersonagem('p1', consumoDesatualizado.patch, {
          base: consumoDesatualizado.base,
        }),
      ).rejects.toThrow('saldos e investimentos de PCI');
      expect(transaction.update).not.toHaveBeenCalled();
    });
  });

  it('grava uma escolha permitida no documento existente sem alterar PCI', async () => {
    const personagem = { id: 'p1', marEspiritualNivel: 3, pontosCorpoImortal: 0 };
    const patch = {
      marEspiritualEscolhas: { 3: 'consciencia-paralela' },
    };

    await executarComPersonagem(personagem, async transaction => {
      await updatePersonagem('p1', patch, {
        base: { ...personagem, marEspiritualEscolhas: {} },
      });

      expect(transaction.update).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          marEspiritualEscolhas: { 3: 'consciencia-paralela' },
          pontosCorpoImortal: 0,
        }),
      );
    });
  });

  it('rejeita substituição concorrente de uma escolha já vinculada', async () => {
    const personagem = {
      id: 'p1',
      marEspiritualNivel: 3,
      marEspiritualEscolhas: { 3: 'percepcao-do-invisivel' },
    };
    const patch = {
      marEspiritualEscolhas: { 3: 'consciencia-paralela' },
    };

    await executarComPersonagem(personagem, async transaction => {
      await expect(
        updatePersonagem('p1', patch, {
          base: {
            ...personagem,
            marEspiritualEscolhas: {},
          },
        }),
      ).rejects.toThrow('não é válida ou já foi vinculada');
      expect(transaction.update).not.toHaveBeenCalled();
    });
  });

  it('limpa escolhas no reset transacional do Mar Espiritual', async () => {
    const personagem = {
      id: 'p1',
      marEspiritualNivel: 7,
      marEspiritualEscolhas: {
        3: 'percepcao-do-invisivel',
        7: 'memoria-da-alma',
      },
    };

    await executarComPersonagem(personagem, async transaction => {
      await updatePersonagem(
        'p1',
        { marEspiritualNivel: 0, marEspiritualEscolhas: {} },
        { base: personagem },
      );

      expect(transaction.update).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({
          marEspiritualNivel: 0,
          marEspiritualEscolhas: {},
        }),
      );
    });
  });
});

describe('atualizarRecursoAtualPersonagem', () => {
  const executar = async (dados, recurso, valor) => {
    const update = vi.fn();
    vi.mocked(runTransaction).mockImplementationOnce(async (_db, callback) =>
      callback({
        get: vi.fn().mockResolvedValue({ exists: () => true, data: () => dados }),
        update,
      }),
    );
    const gravado = await atualizarRecursoAtualPersonagem('p1', recurso, valor);
    return { gravado, update };
  };

  it('grava só status.hp.atual por caminho pontilhado, limitado ao máximo', async () => {
    const { gravado, update } = await executar(
      { status: { hp: { atual: 5, base: 3 } }, statusMaximos: { hp: 20 } },
      'pv',
      99,
    );
    expect(gravado).toBe(20);
    const alteracoes = update.mock.calls[0][1];
    expect(alteracoes['status.hp.atual']).toBe(20);
    expect(Object.keys(alteracoes).sort()).toEqual(['status.hp.atual', 'updatedAt']);
  });

  it('respeita o legado: só saude grava status.saude.atual; com os dois, grava os dois', async () => {
    let r = await executar(
      { status: { saude: { atual: 5 } }, statusMaximos: { saude: { maximo: 8 } } },
      'pv',
      3,
    );
    expect(r.update.mock.calls[0][1]['status.saude.atual']).toBe(3);
    expect(r.update.mock.calls[0][1]['status.hp.atual']).toBeUndefined();
    r = await executar(
      { status: { hp: { atual: 5 }, saude: { atual: 5 } }, statusMaximos: { hp: 8 } },
      'pv',
      -4,
    );
    expect(r.update.mock.calls[0][1]).toMatchObject({
      'status.hp.atual': 0,
      'status.saude.atual': 0,
    });
  });

  it('serve energia e fadiga e rejeita recurso ou valor inválido', async () => {
    const r = await executar({ status: { fadiga: { atual: 2, maximo: 10 } } }, 'fadiga', 6);
    expect(r.update.mock.calls[0][1]['status.fadiga.atual']).toBe(6);
    await expect(atualizarRecursoAtualPersonagem('p1', 'ouro', 1)).rejects.toThrow();
    await expect(atualizarRecursoAtualPersonagem('p1', 'pv', 'x')).rejects.toThrow();
  });
});

describe('cache dos catálogos de referência', () => {
  const respostaClasses = [{ id: 'c1', data: () => ({ universo: 'u1', nome: 'Guerreiro' }) }];

  beforeEach(() => {
    vi.clearAllMocks();
    limparCacheCatalogos();
    getDocs.mockResolvedValue({ docs: respostaClasses });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('a segunda leitura do mesmo catálogo e universo não vai ao Firestore', async () => {
    const primeira = await getClassesPorUniverso('u1');
    const segunda = await getClassesPorUniverso('u1');

    expect(getDocs).toHaveBeenCalledTimes(1);
    expect(segunda).toEqual(primeira);
  });

  it('universos e catálogos diferentes têm entradas separadas', async () => {
    await getClassesPorUniverso('u1');
    await getClassesPorUniverso('u2');
    await getDivindades();

    expect(getDocs).toHaveBeenCalledTimes(3);
  });

  it('duas leituras simultâneas dividem a mesma consulta', async () => {
    await Promise.all([getClassesPorUniverso('u1'), getClassesPorUniverso('u1')]);
    expect(getDocs).toHaveBeenCalledTimes(1);
  });

  it('devolve cópia: alterar a lista recebida não suja o cache', async () => {
    const primeira = await getClassesPorUniverso('u1');
    primeira.push({ id: 'lixo' });
    primeira.length = 0;

    const segunda = await getClassesPorUniverso('u1');
    expect(segunda).toHaveLength(1);
  });

  it('falha não fica guardada: a próxima chamada tenta de novo', async () => {
    getDocs.mockRejectedValueOnce(new Error('offline'));

    await expect(getClassesPorUniverso('u1')).rejects.toThrow('offline');
    const lista = await getClassesPorUniverso('u1');

    expect(lista).toHaveLength(1);
    expect(getDocs).toHaveBeenCalledTimes(2);
  });

  it('expira depois de 10 minutos', async () => {
    vi.useFakeTimers();
    await getClassesPorUniverso('u1');
    vi.advanceTimersByTime(10 * 60 * 1000 + 1);
    await getClassesPorUniverso('u1');

    expect(getDocs).toHaveBeenCalledTimes(2);
  });

  it('limparCacheCatalogos força uma nova leitura', async () => {
    await getClassesPorUniverso('u1');
    limparCacheCatalogos();
    await getClassesPorUniverso('u1');

    expect(getDocs).toHaveBeenCalledTimes(2);
  });

  it('personagens nunca passam pelo cache', async () => {
    await getPersonagens('user-1');
    await getPersonagens('user-1');

    expect(getDocs).toHaveBeenCalledTimes(2);
  });
});

describe('getChatMensagensAntes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lê a página anterior à referência e devolve em ordem cronológica', async () => {
    const referencia = { seconds: 1700000000 };
    getDocs.mockResolvedValue({
      // a consulta vem do mais novo para o mais antigo (desc)
      docs: [
        { id: 'm3', data: () => ({ texto: 'terceira' }) },
        { id: 'm2', data: () => ({ texto: 'segunda' }) },
        { id: 'm1', data: () => ({ texto: 'primeira' }) },
      ],
    });

    const mensagens = await getChatMensagensAntes('camp-1', referencia, 3);

    expect(collection).toHaveBeenCalledWith(expect.anything(), 'rmCampanhas', 'camp-1', 'chatMensagens');
    expect(where).toHaveBeenCalledWith('createdAt', '<', referencia);
    expect(mensagens.map(m => m.id)).toEqual(['m1', 'm2', 'm3']);
    expect(mensagens[0]).toMatchObject({ id: 'm1', texto: 'primeira' });
  });

  it('devolve lista vazia quando não há mensagens anteriores', async () => {
    getDocs.mockResolvedValue({ docs: [] });
    expect(await getChatMensagensAntes('camp-1', { seconds: 1 })).toEqual([]);
  });
});
