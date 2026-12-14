import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  startAfter,
} from 'firebase/firestore';
import { auth, db } from 'service/firebase';
import { DESENHO_VALIDADE_MS } from 'common/utils/gridDesenho';
import {
  mesclarTresVias,
  mesclarTresViasComRemocoes,
} from 'common/utils/mesclaTresVias';
import { normalizeSupportTicketCategory } from 'common/utils/supportTickets';
import {
  lerInvestimentosPci,
  lerSaldosPci,
  prepararMigracaoPci,
  SISTEMAS_PCI,
  validarAtualizacaoMarEspiritualEscolhas,
  validarAtualizacaoPci,
} from 'common/utils/corpoImortal';
import { classificarTalentoInato } from 'common/utils/talentoInato';
import {
  aplicarXpTreino,
  arredondarResultado,
  calcularBonusCultivoTotal,
  calcularLimiteArtsFinal,
  calcularPrimariosTotais,
  dominioVarianteValido,
} from 'common/utils/formulas';
import {
  distribuirExperienciaTreinamento,
  processarProgressaoTreinamento,
  calcularRecompensaPendenteAptidao,
} from 'common/utils/treinamento';
import {
  CHAT_JANELA_MENSAGENS,
  CHAT_LIMITE_SECRETAS_MEMBRO,
  CHAT_PAGINA_ANTERIORES,
  membroChatAtivo,
  montarMensagemTexto,
} from 'common/utils/chat';

export const getFirestoreItems = async (collectionName, ...queryConstraints) => {
  const itemsQuery = query(collection(db, collectionName), ...queryConstraints);
  const snapshot = await getDocs(itemsQuery);
  return snapshot.docs.map(docSnapshot => ({
    id: docSnapshot.id,
    ...docSnapshot.data(),
  }));
};

export const getFirestoreItem = async (collectionName, id) => {
  const snapshot = await getDoc(doc(db, collectionName, id));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const addFirestoreItem = async (collectionName, data) => {
  const docRef = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateFirestoreItem = (collectionName, id, data) =>
  updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });

export const removeFirestoreItem = (collectionName, id) =>
  deleteDoc(doc(db, collectionName, id));

const getProntidaoMaximaEfetiva = (personagem = {}, estadoCombate = {}) => {
  const valorExplicito = Number(
    personagem?.prontidaoMaximaEfetiva ??
      estadoCombate?.prontidaoMaximaEfetiva ??
      personagem?.secundariostotais?.prontidao ??
      personagem?.secundariosTotais?.prontidao ??
      personagem?.prontidao ??
      0,
  ) || 0;

  return Math.max(0, valorExplicito);
};

export const normalizarPersonagemCarregado = (personagem = {}) => {
  if (!personagem || typeof personagem !== 'object') {
    return personagem;
  }

  const estadoCombate = personagem.estadoCombate && typeof personagem.estadoCombate === 'object'
    ? { ...personagem.estadoCombate }
    : {};
  const prontidaoMaximaEfetiva = getProntidaoMaximaEfetiva(personagem, estadoCombate);
  const prontidaoAtual = Number(
    personagem?.prontidaoAtual ??
      estadoCombate?.ppAtual ??
      personagem?.estadoCombate?.ppAtual ??
      0,
  ) || 0;
  const turnoNumero = Number(
    personagem?.turnoNumero ??
      estadoCombate?.turno ??
      1,
  ) || 1;
  const historicoAcoes = Array.isArray(personagem?.historicoAcoes)
    ? personagem.historicoAcoes
    : Array.isArray(estadoCombate?.historicoAcoes)
      ? estadoCombate.historicoAcoes
      : [];

  return {
    ...personagem,
    prontidaoMaximaEfetiva,
    prontidaoAtual: Math.min(Math.max(0, prontidaoAtual), prontidaoMaximaEfetiva || Math.max(0, prontidaoAtual)),
    ppGastosTurno: prontidaoMaximaEfetiva > 0 ? Math.max(0, prontidaoMaximaEfetiva - Math.min(Math.max(0, prontidaoAtual), prontidaoMaximaEfetiva)) : 0,
    turnoNumero,
    historicoAcoes,
    estadoCombate: {
      ...estadoCombate,
      ppAtual: Math.min(Math.max(0, prontidaoAtual), prontidaoMaximaEfetiva || Math.max(0, prontidaoAtual)),
      turno: turnoNumero,
      historicoAcoes,
    },
  };
};

const normalizarPersistenciaCombate = (personagemAtual = {}, dados = {}) => {
  const estadoCombate = dados?.estadoCombate && typeof dados.estadoCombate === 'object'
    ? { ...dados.estadoCombate }
    : { ...(personagemAtual?.estadoCombate ?? {}) };
  const prontidaoMaximaEfetiva = Math.max(
    0,
    Number(
      dados?.prontidaoMaximaEfetiva ??
        personagemAtual?.prontidaoMaximaEfetiva ??
        personagemAtual?.secundariostotais?.prontidao ??
        personagemAtual?.secundariosTotais?.prontidao ??
        estadoCombate?.prontidaoMaximaEfetiva ??
        0,
    ) || 0,
  );
  const prontidaoAtual = Math.min(
    Math.max(0, Number(estadoCombate?.ppAtual ?? dados?.prontidaoAtual ?? personagemAtual?.prontidaoAtual ?? 0) || 0),
    prontidaoMaximaEfetiva || Math.max(0, Number(estadoCombate?.ppAtual ?? dados?.prontidaoAtual ?? personagemAtual?.prontidaoAtual ?? 0) || 0),
  );
  const turnoNumero = Number(estadoCombate?.turno ?? dados?.turnoNumero ?? personagemAtual?.turnoNumero ?? 1) || 1;
  const historicoAcoes = Array.isArray(estadoCombate?.historicoAcoes)
    ? estadoCombate.historicoAcoes
    : Array.isArray(dados?.historicoAcoes)
      ? dados.historicoAcoes
      : Array.isArray(personagemAtual?.historicoAcoes)
        ? personagemAtual.historicoAcoes
        : [];

  return {
    ...dados,
    estadoCombate: {
      ...estadoCombate,
      ppAtual: prontidaoAtual,
      turno: turnoNumero,
      historicoAcoes: historicoAcoes.slice(0, 12),
    },
    prontidaoMaximaEfetiva,
    prontidaoAtual,
    ppGastosTurno: prontidaoMaximaEfetiva > 0 ? Math.max(0, prontidaoMaximaEfetiva - prontidaoAtual) : 0,
    turnoNumero,
    historicoAcoes: historicoAcoes.slice(0, 12),
  };
};

export const getPersonagens = async uid => {
  const personagens = await getFirestoreItems('personagens', where('uid', '==', uid));
  return personagens.map(normalizarPersonagemCarregado);
};

export const getPersonagem = async id => {
  const personagem = await getFirestoreItem('personagens', id);
  return normalizarPersonagemCarregado(personagem);
};

export const addPersonagem = data => {
  const dados = data ?? {};
  const dadosComPciInicial = Object.hasOwn(dados, 'pontosCorpoImortal')
    ? dados
    : { ...dados, pontosCorpoImortal: 0 };
  const migracaoPci = prepararMigracaoPci(dadosComPciInicial);
  const payload = normalizarPersistenciaCombate(
    {},
    { ...dadosComPciInicial, ...migracaoPci.patch },
  );
  return addFirestoreItem('personagens', payload);
};

export const despertarTalentoPersonagem = async (personagemId, rolagem, campanhaId = null) => {
  if (!personagemId) throw new Error('Personagem inválido para despertar o talento.');
  const resultado = classificarTalentoInato(rolagem);

  return runTransaction(db, async transaction => {
    const ref = doc(db, 'personagens', personagemId);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      throw new Error('Personagem não encontrado para despertar o talento.');
    }

    const atual = snapshot.data();
    if (atual.talentoInato) {
      return { despertado: false, talentoInato: atual.talentoInato };
    }

    const migracao = prepararMigracaoPci(atual);
    const base = { ...atual, ...migracao.patch };
    const saldos = lerSaldosPci(base);
    const novosSaldos = { ...saldos, geral: saldos.geral + resultado.pciGerais };
    if (!Number.isSafeInteger(novosSaldos.geral)) {
      throw new Error('O saldo PCI Geral ultrapassaria o limite permitido.');
    }

    const pci = {
      ...migracao.patch,
      pontosCorpoImortal: novosSaldos.geral,
      pontosCorpoImortalSaldos: Object.fromEntries(
        SISTEMAS_PCI.map(sistema => [sistema, novosSaldos[sistema]]),
      ),
      pontosCorpoImortalInvestimentos: lerInvestimentosPci(base),
      pontosCorpoImortalVersao: 1,
    };
    const talentoInato = {
      rolagem: resultado.rolagem,
      classificacao: resultado.classificacao,
      pciGerais: resultado.pciGerais,
      cor: resultado.cor,
      campanhaId: campanhaId || null,
      chatPublicada: false,
    };
    const proximo = { ...base, ...pci };

    if (!validarAtualizacaoPci(base, proximo)) {
      throw new Error('Os saldos e investimentos atuais de PCI são inconsistentes.');
    }

    transaction.update(ref, {
      ...pci,
      talentoInato,
      updatedAt: serverTimestamp(),
    });

    return { despertado: true, talentoInato };
  });
};

// `base` (opcional): o personagem a partir do qual a tela montou o patch. Com
// ele, o patch é mesclado em três vias sobre o documento mais novo
// (common/utils/mesclaTresVias.js) — o que o usuário não mudou mantém o valor
// do Firestore, então salvar o `status` inteiro não desfaz um PV alterado pelo
// grid nem por outra aba/aparelho. Devolve o documento gravado.
export const updatePersonagem = async (id, data, { base } = {}) => {
  if (!id || !data || typeof data !== 'object') {
    return null;
  }

  return runTransaction(db, async transaction => {
    const ref = doc(db, 'personagens', id);
    const snapshot = await transaction.get(ref);
    const atual = snapshot.exists() ? snapshot.data() : {};
    if (
      Object.hasOwn(data, 'marEspiritualEscolhas') &&
      !validarAtualizacaoMarEspiritualEscolhas(
        atual,
        data.marEspiritualEscolhas,
        data.marEspiritualNivel,
      )
    ) {
      throw new Error('A escolha do marco do Mar Espiritual não é válida ou já foi vinculada.');
    }

    const patchMesclado = mesclarTresVias(base, data, atual);
    if (Object.hasOwn(data, 'cultivoBonus')) {
      patchMesclado.cultivoBonus = mesclarTresViasComRemocoes(
        base?.cultivoBonus,
        data.cultivoBonus,
        atual.cultivoBonus,
      );
    }
    if (Object.hasOwn(data, 'marEspiritualEscolhas')) {
      patchMesclado.marEspiritualEscolhas = data.marEspiritualEscolhas;
    }
    const merged = { ...atual, ...patchMesclado };
    if (
      Object.hasOwn(data, 'pontosCorpoImortalVersao') &&
      !validarAtualizacaoPci(atual, merged)
    ) {
      throw new Error('Os saldos e investimentos de PCI não correspondem à progressão atual.');
    }
    const payload = normalizarPersistenciaCombate(atual, merged);

    transaction.update(ref, {
      ...payload,
      updatedAt: serverTimestamp(),
    });

    return payload;
  });
};

export const removePersonagem = id => removeFirestoreItem('personagens', id);

export const getProgressoTreinamentoArtes = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'progressoTreinamento');

export const getSessoesTreinamento = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'sessoesTreinamento');

export const getSupportAppContext = () => {
  const sourceApp = String(import.meta.env.VITE_SUPPORT_APP_ID || 'player-sheet');
  const sourceAppName = 'Ficha de Jogador';
  const sourceUrl = String(import.meta.env.VITE_SUPPORT_PLAYER_SHEET_URL || window.location.origin || 'https://ficha.re-dungeon.com');

  return {
    sourceApp,
    sourceAppName,
    sourceUrl,
  };
};

export const getSupportTicketsByUser = async userId => {
  if (!userId) {
    return [];
  }

  const items = await getFirestoreItems('supportTickets', where('userId', '==', userId));
  return items.sort((a, b) => {
    const aValue = a.createdAt?.seconds ?? a.createdAt ?? 0;
    const bValue = b.createdAt?.seconds ?? b.createdAt ?? 0;
    return Number(bValue) - Number(aValue);
  });
};

export const addSupportTicket = async payload => {
  const payloadSemTimestamps = payload ? { ...payload } : {};
  delete payloadSemTimestamps.createdAt;
  delete payloadSemTimestamps.updatedAt;

  const sanitized = {
    ...payloadSemTimestamps,
    attachments: Array.isArray(payloadSemTimestamps.attachments)
      ? payloadSemTimestamps.attachments.filter(item => typeof item === 'string' ? item.trim() : Boolean(item))
      : [],
    category: normalizeSupportTicketCategory(payloadSemTimestamps.category),
    status: payloadSemTimestamps.status || 'open',
    adminResponse: payloadSemTimestamps.adminResponse || null,
    respondedAt: payloadSemTimestamps.respondedAt ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const id = await addFirestoreItem('supportTickets', sanitized);
  return id;
};

// Grava SÓ o valor atual de PV/Energia/Fadiga (edição pelo token do grid),
// por caminho pontilhado (`status.hp.atual`): base/extra/bônus e o resto da
// ficha ficam intactos. Respeita o legado (`saude` = nome antigo de `hp`; se a
// ficha tem os dois, grava os dois). Limita a 0..máximo da ficha e devolve o
// valor gravado.
const CHAVES_STATUS_RECURSO = { pv: ['hp', 'saude'], energia: ['energia'], fadiga: ['fadiga'] };

export const atualizarRecursoAtualPersonagem = async (personagemId, recurso, valor) => {
  const chaves = CHAVES_STATUS_RECURSO[recurso];
  const numero = Math.round(Number(valor));
  if (!personagemId || !chaves || !Number.isFinite(numero)) {
    throw new Error('Recurso inválido para atualizar.');
  }

  return runTransaction(db, async transaction => {
    const ref = doc(db, 'personagens', personagemId);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      throw new Error('Personagem não encontrado para atualizar os recursos.');
    }

    const dados = snapshot.data() ?? {};
    const status = dados.status ?? {};
    const maximos = dados.statusMaximos ?? {};
    let existentes = chaves.filter(chave => status[chave] && typeof status[chave] === 'object');
    if (!existentes.length) existentes = [chaves[0]];

    const maximoDe = valorMax =>
      valorMax && typeof valorMax === 'object' ? valorMax.maximo : valorMax;
    let maximo = NaN;
    for (const chave of chaves) {
      const candidato = Number(maximoDe(maximos[chave]) ?? status[chave]?.maximo);
      if (Number.isFinite(candidato)) {
        maximo = candidato;
        break;
      }
    }
    const atual = Math.min(
      Math.max(numero, 0),
      Number.isFinite(maximo) ? Math.max(maximo, 0) : numero,
    );

    const alteracoes = { updatedAt: serverTimestamp() };
    existentes.forEach(chave => {
      alteracoes[`status.${chave}.atual`] = atual;
    });
    transaction.update(ref, alteracoes);
    return atual;
  });
};

export const consumirRecursosPersonagem = async (personagemId, recursos = {}) => {
  const gastoEnergia = Math.max(0, Number(recursos?.energia ?? 0) || 0);
  const gastoFadiga = Math.max(0, Number(recursos?.fadiga ?? 0) || 0);
  const gastoSaude = Math.max(0, Number(recursos?.saude ?? recursos?.hp ?? 0) || 0);

  return runTransaction(db, async transaction => {
    const ref = doc(db, 'personagens', personagemId);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      throw new Error('Personagem não encontrado para atualizar os recursos.');
    }

    const personagemAtual = snapshot.data() ?? {};
    const statusAtual = personagemAtual.status ?? {};
    const statusMaximosAtual = personagemAtual.statusMaximos ?? {};
    const saudeStatusAtual = statusAtual?.hp ?? statusAtual?.saude ?? {};
    const saudeStatusMaximoAtual = statusMaximosAtual?.hp ?? statusMaximosAtual?.saude ?? {};
    const energiaAtual = Number(statusAtual?.energia?.atual ?? 0);
    const energiaMaxima = Number(
      statusMaximosAtual?.energia ?? statusAtual?.energia?.maximo ?? 0,
    );
    const fadigaAtual = Number(statusAtual?.fadiga?.atual ?? 0);
    const fadigaMaxima = Number(
      statusMaximosAtual?.fadiga ?? statusAtual?.fadiga?.maximo ?? 0,
    );
    const saudeAtual = Number(saudeStatusAtual?.atual ?? 0);
    const saudeMaxima = Number(
      saudeStatusMaximoAtual?.maximo ?? saudeStatusMaximoAtual ?? saudeStatusAtual?.maximo ?? 0,
    );
    const maximoEnergiaNormalizado = arredondarResultado(
      energiaMaxima || Number((statusAtual.energia ?? {}).maximo ?? energiaAtual),
    );
    const maximoFadigaNormalizado = arredondarResultado(
      fadigaMaxima || Number((statusAtual.fadiga ?? {}).maximo ?? fadigaAtual),
    );
    const maximoSaudeNormalizado = arredondarResultado(
      saudeMaxima || Number((statusAtual.hp ?? statusAtual.saude ?? {}).maximo ?? saudeAtual),
    );

    const temGastoPositivo = gastoEnergia > 0 || gastoFadiga > 0 || gastoSaude > 0;
    if (!temGastoPositivo) {
      const resultado = {
        energia: { atual: arredondarResultado(energiaAtual), maximo: maximoEnergiaNormalizado },
        fadiga: { atual: arredondarResultado(fadigaAtual), maximo: maximoFadigaNormalizado },
        gastoEnergia: 0,
        gastoFadiga: 0,
        gastoSaude: 0,
      };
      if (Object.prototype.hasOwnProperty.call(statusAtual, 'hp') || Object.prototype.hasOwnProperty.call(statusAtual, 'saude')) {
        resultado.saude = {
          atual: arredondarResultado(saudeAtual),
          maximo: maximoSaudeNormalizado,
        };
      }
      return resultado;
    }

    if (gastoEnergia > 0 && energiaAtual < gastoEnergia) {
      throw new Error('Energia insuficiente para realizar a ação.');
    }

    if (gastoFadiga > 0 && fadigaAtual < gastoFadiga) {
      throw new Error('Fadiga insuficiente para realizar a ação.');
    }

    if (gastoSaude > 0 && saudeAtual < gastoSaude) {
      throw new Error('Saúde insuficiente para realizar a ação.');
    }

    const proximaEnergia = Math.max(0, arredondarResultado(energiaAtual - gastoEnergia));
    const proximaFadiga = Math.max(0, arredondarResultado(fadigaAtual - gastoFadiga));
    const proximaSaude = Math.max(0, arredondarResultado(saudeAtual - gastoSaude));
    const proximoStatus = {
      ...statusAtual,
      hp: {
        ...((statusAtual.hp ?? statusAtual.saude ?? {})),
        atual: proximaSaude,
        maximo: maximoSaudeNormalizado || proximaSaude,
      },
      ...(Object.prototype.hasOwnProperty.call(statusAtual, 'saude') || Object.prototype.hasOwnProperty.call(statusMaximosAtual, 'saude')
        ? {
            saude: {
              ...((statusAtual.saude ?? statusAtual.hp ?? {})),
              atual: proximaSaude,
              maximo: maximoSaudeNormalizado || proximaSaude,
            },
          }
        : {}),
      energia: {
        ...((statusAtual.energia ?? {})),
        atual: proximaEnergia,
        maximo: maximoEnergiaNormalizado || proximaEnergia,
      },
      fadiga: {
        ...((statusAtual.fadiga ?? {})),
        atual: proximaFadiga,
        maximo: maximoFadigaNormalizado || proximaFadiga,
      },
    };

    transaction.update(ref, {
      status: proximoStatus,
      statusMaximos: {
        ...statusMaximosAtual,
        hp: maximoSaudeNormalizado || proximaSaude,
        ...(Object.prototype.hasOwnProperty.call(statusMaximosAtual, 'saude') || Object.prototype.hasOwnProperty.call(statusAtual, 'saude')
          ? {
              saude: maximoSaudeNormalizado || proximaSaude,
            }
          : {}),
        energia: maximoEnergiaNormalizado || proximaEnergia,
        fadiga: maximoFadigaNormalizado || proximaFadiga,
      },
      updatedAt: serverTimestamp(),
    });

    const resultado = {
      energia: { atual: proximaEnergia, maximo: maximoEnergiaNormalizado || proximaEnergia },
      fadiga: { atual: proximaFadiga, maximo: maximoFadigaNormalizado || proximaFadiga },
      gastoEnergia,
      gastoFadiga,
      gastoSaude,
    };

    if (gastoSaude > 0 || Object.prototype.hasOwnProperty.call(statusAtual, 'hp') || Object.prototype.hasOwnProperty.call(statusAtual, 'saude')) {
      resultado.saude = {
        atual: proximaSaude,
        maximo: maximoSaudeNormalizado || proximaSaude,
      };
    }

    return resultado;
  });
};

export const consumirEnergiaPersonagem = async (personagemId, custoEnergia) => {
  const gasto = Math.max(0, Number(custoEnergia) || 0);
  if (gasto <= 0) {
    return { atual: 0, gasto: 0 };
  }

  const resultado = await consumirRecursosPersonagem(personagemId, { energia: gasto, fadiga: 0 });
  return { atual: resultado.energia.atual, gasto, maximo: resultado.energia.maximo };
};

// Companheiros são outro doc top-level de `personagens` com `companheiroDe`
// apontando pro id do personagem "base" — não uma subcoleção (ver
// MIGRACAO-REACT-FIREBASE.md §5). Os dois filtros são necessários porque
// `firestore.rules` restringe list queries a `uid == request.auth.uid`.
export const getCompanheiros = (uid, personagemId) =>
  getFirestoreItems(
    'personagens',
    where('uid', '==', uid),
    where('companheiroDe', '==', personagemId),
  );

// ── historicoSorte — subcoleção personagens/{id}/historicoSorte (§6, §5.1) ──

export const getHistoricoSorte = async personagemId => {
  const historicoQuery = query(
    collection(db, 'personagens', personagemId, 'historicoSorte'),
    orderBy('timestamp', 'desc'),
    limit(10),
  );
  const snapshot = await getDocs(historicoQuery);
  return snapshot.docs.map(docSnapshot => ({
    id: docSnapshot.id,
    ...docSnapshot.data(),
  }));
};

export const addHistoricoSorte = (personagemId, evento) =>
  addDoc(collection(db, 'personagens', personagemId, 'historicoSorte'), {
    ...evento,
    timestamp: serverTimestamp(),
  });

// ── efeitosGuardados — subcoleção personagens/{id}/efeitosGuardados (§15) ─
// Guarda cada benefício comprado em uma entrada própria da ficha, com
// `beneficioId` + `quantidade` + timestamps. Mantém o layout compatível com os
// dados antigos em `personagem.lojaTrapaça.efeitosAtivos` sem duplicar o
// catálogo em si.
export const getEfeitosGuardados = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'efeitosGuardados');

export const setEfeitoGuardado = (personagemId, beneficioId, data) =>
  setDoc(doc(db, 'personagens', personagemId, 'efeitosGuardados', beneficioId), {
    beneficioId,
    quantidade: Number(data.quantidade ?? 0),
    usosPeriodo: Number(data.usosPeriodo ?? 0),
    referenciaPeriodo: data.referenciaPeriodo ?? null,
    nome: data.nome ?? null,
    categoria: data.categoria ?? null,
    adquiridoEm: data.adquiridoEm ?? null,
    ...data,
    createdAt: data.createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const removeEfeitoGuardado = (personagemId, beneficioId) =>
  deleteDoc(doc(db, 'personagens', personagemId, 'efeitosGuardados', beneficioId));

const getSubcolecaoItems = async (parentCollection, parentId, subcollectionName) => {
  const snapshot = await getDocs(
    collection(db, parentCollection, parentId, subcollectionName),
  );
  return snapshot.docs.map(docSnapshot => ({
    id: docSnapshot.id,
    ...docSnapshot.data(),
  }));
};

// Cache em memória (só leitura) das subcoleções que a calculadora de ataque/
// defesa, a Central de Ações e as rolagens do chat leem a cada abertura: arts,
// variantes, itensInventario, combosAtaque e combosDefesa. Exceção à regra de
// que subcoleções nunca passam por cache — por isso a invalidação é obrigatória:
// TODA escrita dessas subcoleções neste app vive aqui no storage.js e chama
// `comInvalidacaoSubcolecao` (add/update/remove/duplicate). A promise fica
// guardada (aberturas simultâneas dividem a leitura; falha sai do cache) e quem
// chama recebe cópias. Escritas feitas em outro dispositivo só aparecem depois
// do TTL. Chave "personagemId|subcolecao".
const SUBCOLECAO_TTL_MS = 60 * 60 * 1000;
const cacheSubcolecoes = new Map();

export const limparCacheSubcolecoes = personagemId =>
  [...cacheSubcolecoes.keys()].forEach(chave => {
    if (personagemId === undefined || chave.startsWith(`${personagemId}|`)) {
      cacheSubcolecoes.delete(chave);
    }
  });

const getSubcolecaoPersonagemComCache = (personagemId, subcolecao) => {
  const chave = `${personagemId}|${subcolecao}`;
  let guardado = cacheSubcolecoes.get(chave);
  if (!guardado || Date.now() - guardado.em > SUBCOLECAO_TTL_MS) {
    const promessa = getSubcolecaoItems('personagens', personagemId, subcolecao);
    guardado = { promessa, em: Date.now() };
    cacheSubcolecoes.set(chave, guardado);
    promessa.catch(() => {
      if (cacheSubcolecoes.get(chave)?.promessa === promessa) cacheSubcolecoes.delete(chave);
    });
  }
  return guardado.promessa.then(itens => itens.map(item => ({ ...item })));
};

// Invalida antes (leitura que comece durante a escrita não fica com a lista
// velha) e de novo ao terminar (leitura que terminou no meio da escrita).
const comInvalidacaoSubcolecao = async (personagemId, subcolecao, escrever) => {
  const chave = `${personagemId}|${subcolecao}`;
  cacheSubcolecoes.delete(chave);
  try {
    return await escrever();
  } finally {
    cacheSubcolecoes.delete(chave);
  }
};

// ── aptidoesAdquiridas — subcoleção personagens/{id}/aptidoesAdquiridas (§9) ─
// Doc id = id da aptidão no catálogo `aptidoes`; campo `nivel` só (sem bônus).

export const getAptidoesAdquiridas = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'aptidoesAdquiridas');

export const setAptidaoAdquirida = (personagemId, aptidaoId, nivel) =>
  setDoc(doc(db, 'personagens', personagemId, 'aptidoesAdquiridas', aptidaoId), {
    nivel,
    updatedAt: serverTimestamp(),
  });

export const removeAptidaoAdquirida = (personagemId, aptidaoId) =>
  deleteDoc(doc(db, 'personagens', personagemId, 'aptidoesAdquiridas', aptidaoId));

// ── nucleos — subcoleção personagens/{id}/nucleos (§10) ─────────────────────
// Pré-requisito de toda Art: nome, tipo, bonus (curto), descricao (essência), imagem.

export const getNucleos = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'nucleos');

export const addNucleo = (personagemId, data) =>
  addDoc(collection(db, 'personagens', personagemId, 'nucleos'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateNucleo = (personagemId, nucleoId, data) =>
  updateDoc(doc(db, 'personagens', personagemId, 'nucleos', nucleoId), {
    ...data,
    updatedAt: serverTimestamp(),
  });

export const removeNucleo = (personagemId, nucleoId) =>
  deleteDoc(doc(db, 'personagens', personagemId, 'nucleos', nucleoId));

// ── arts — subcoleção personagens/{id}/arts (§10, §5.1) ─────────────────────
// Cada doc tem `origem: 'autoral' | 'classe' | 'catalogo'` + os campos
// correspondentes a essa origem, e sempre um `nucleoId` (obrigatório em
// qualquer origem — ver MIGRACAO-REACT-FIREBASE.md §5.1).

export const getArts = personagemId => getSubcolecaoPersonagemComCache(personagemId, 'arts');

export const addArt = (personagemId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'arts', () =>
    addDoc(collection(db, 'personagens', personagemId, 'arts'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

export const updateArt = (personagemId, artId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'arts', () =>
    updateDoc(doc(db, 'personagens', personagemId, 'arts', artId), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  );

export const removeArt = (personagemId, artId) =>
  comInvalidacaoSubcolecao(personagemId, 'arts', () =>
    deleteDoc(doc(db, 'personagens', personagemId, 'arts', artId)),
  );

// ── variantes — subcoleção personagens/{id}/variantes (§10) ─────────────────
// Sub-versão de uma Art (`artId`), domínio sempre menor que o da Art base
// (dominioVarianteValido em common/utils/formulas.js); não conta no limite de
// Arts ativas por viver numa coleção própria.

export const getVariantes = personagemId =>
  getSubcolecaoPersonagemComCache(personagemId, 'variantes');

export const addVariante = (personagemId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'variantes', () =>
    addDoc(collection(db, 'personagens', personagemId, 'variantes'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

export const updateVariante = (personagemId, varianteId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'variantes', () =>
    updateDoc(doc(db, 'personagens', personagemId, 'variantes', varianteId), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  );

export const removeVariante = (personagemId, varianteId) =>
  comInvalidacaoSubcolecao(personagemId, 'variantes', () =>
    deleteDoc(doc(db, 'personagens', personagemId, 'variantes', varianteId)),
  );

// ── itensInventario — subcoleção personagens/{id}/itensInventario (§14) ─────
// Cada doc é uma cópia própria do personagem (nunca uma referência viva ao
// catálogo `itens`) — `origem: 'autoral' | 'catalogo'` + `itemId` opcional
// (só proveniência/rastreio, nunca relido pra exibir). Mesmo padrão de arts/
// nucleos/variantes: escolher do catálogo copia os campos pro doc do
// personagem, que passa a ser livremente editável sem tocar o catálogo.

export const getItensInventario = personagemId =>
  getSubcolecaoPersonagemComCache(personagemId, 'itensInventario');

export const addItemInventario = (personagemId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'itensInventario', () =>
    addDoc(collection(db, 'personagens', personagemId, 'itensInventario'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

export const updateItemInventario = (personagemId, itemInventarioId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'itensInventario', () =>
    updateDoc(doc(db, 'personagens', personagemId, 'itensInventario', itemInventarioId), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  );

export const removeItemInventario = (personagemId, itemInventarioId) =>
  comInvalidacaoSubcolecao(personagemId, 'itensInventario', () =>
    deleteDoc(doc(db, 'personagens', personagemId, 'itensInventario', itemInventarioId)),
  );

// ── materiaisInventario — subcoleção personagens/{id}/materiaisInventario ──
// Mesmo padrão de itensInventario: cópia própria do personagem, nunca uma
// referência viva ao catálogo `materiais` — `origem: 'autoral' | 'catalogo'`
// + `materialId` opcional (só proveniência).

export const getMateriaisInventario = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'materiaisInventario');

export const addMaterialInventario = (personagemId, data) =>
  addDoc(collection(db, 'personagens', personagemId, 'materiaisInventario'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateMaterialInventario = (personagemId, materialInventarioId, data) =>
  updateDoc(
    doc(db, 'personagens', personagemId, 'materiaisInventario', materialInventarioId),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
  );

export const removeMaterialInventario = (personagemId, materialInventarioId) =>
  deleteDoc(
    doc(db, 'personagens', personagemId, 'materiaisInventario', materialInventarioId),
  );

// ── receitasInventario — subcoleção personagens/{id}/receitasInventario ────
// Mesmo padrão de itensInventario/materiaisInventario — `origem: 'autoral' |
// 'catalogo'` + `receitaId` opcional (só proveniência).

export const getReceitasInventario = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'receitasInventario');

export const addReceitaInventario = (personagemId, data) =>
  addDoc(collection(db, 'personagens', personagemId, 'receitasInventario'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateReceitaInventario = (personagemId, receitaInventarioId, data) =>
  updateDoc(
    doc(db, 'personagens', personagemId, 'receitasInventario', receitaInventarioId),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
  );

export const removeReceitaInventario = (personagemId, receitaInventarioId) =>
  deleteDoc(
    doc(db, 'personagens', personagemId, 'receitasInventario', receitaInventarioId),
  );

// ── notas — subcoleção personagens/{id}/notas (novas notas do personagem)
// Estrutura: { title, content, plainText, coverImage, isFavorite, createdAt, updatedAt }
export const getNotas = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'notas');

export const getNota = async (personagemId, notaId) => {
  const snapshot = await getDoc(doc(db, 'personagens', personagemId, 'notas', notaId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const addNota = (personagemId, data) =>
  addDoc(collection(db, 'personagens', personagemId, 'notas'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateNota = (personagemId, notaId, data) =>
  updateDoc(doc(db, 'personagens', personagemId, 'notas', notaId), {
    ...data,
    updatedAt: serverTimestamp(),
  });

export const removeNota = (personagemId, notaId) =>
  deleteDoc(doc(db, 'personagens', personagemId, 'notas', notaId));

export const duplicateNota = async (personagemId, notaId) => {
  const nota = await getNota(personagemId, notaId);
  if (!nota) return null;
  const rest = { ...nota };
  delete rest.id;
  delete rest.createdAt;
  delete rest.updatedAt;
  const ref = await addDoc(collection(db, 'personagens', personagemId, 'notas'), {
    ...rest,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

// ── combosAtaque — subcoleção personagens/{id}/combosAtaque ──
export const getCombosAtaque = personagemId =>
  getSubcolecaoPersonagemComCache(personagemId, 'combosAtaque');

export const getComboAtaque = async (personagemId, comboId) => {
  const snapshot = await getDoc(doc(db, 'personagens', personagemId, 'combosAtaque', comboId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const addComboAtaque = (personagemId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'combosAtaque', () =>
    addDoc(collection(db, 'personagens', personagemId, 'combosAtaque'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

export const updateComboAtaque = (personagemId, comboId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'combosAtaque', () =>
    updateDoc(doc(db, 'personagens', personagemId, 'combosAtaque', comboId), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  );

export const removeComboAtaque = (personagemId, comboId) =>
  comInvalidacaoSubcolecao(personagemId, 'combosAtaque', () =>
    deleteDoc(doc(db, 'personagens', personagemId, 'combosAtaque', comboId)),
  );

export const duplicateComboAtaque = async (personagemId, comboId) => {
  const combo = await getComboAtaque(personagemId, comboId);
  if (!combo) return null;
  const rest = { ...combo };
  delete rest.id;
  delete rest.createdAt;
  delete rest.updatedAt;
  const ref = await comInvalidacaoSubcolecao(personagemId, 'combosAtaque', () =>
    addDoc(collection(db, 'personagens', personagemId, 'combosAtaque'), {
      ...rest,
      nome: `${rest.nome ?? 'Combinação'} (cópia)`,
      custoFadiga: Number(rest.custoFadiga ?? 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  return ref.id;
};

// ── combosDefesa — subcoleção personagens/{id}/combosDefesa ──
export const getCombosDefesa = personagemId =>
  getSubcolecaoPersonagemComCache(personagemId, 'combosDefesa');

export const getComboDefesa = async (personagemId, comboId) => {
  const snapshot = await getDoc(doc(db, 'personagens', personagemId, 'combosDefesa', comboId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const addComboDefesa = (personagemId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'combosDefesa', () =>
    addDoc(collection(db, 'personagens', personagemId, 'combosDefesa'), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

export const updateComboDefesa = (personagemId, comboId, data) =>
  comInvalidacaoSubcolecao(personagemId, 'combosDefesa', () =>
    updateDoc(doc(db, 'personagens', personagemId, 'combosDefesa', comboId), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  );

export const removeComboDefesa = (personagemId, comboId) =>
  comInvalidacaoSubcolecao(personagemId, 'combosDefesa', () =>
    deleteDoc(doc(db, 'personagens', personagemId, 'combosDefesa', comboId)),
  );

export const duplicateComboDefesa = async (personagemId, comboId) => {
  const combo = await getComboDefesa(personagemId, comboId);
  if (!combo) return null;
  const rest = { ...combo };
  delete rest.id;
  delete rest.createdAt;
  delete rest.updatedAt;
  const ref = await comInvalidacaoSubcolecao(personagemId, 'combosDefesa', () =>
    addDoc(collection(db, 'personagens', personagemId, 'combosDefesa'), {
      ...rest,
      nome: `${rest.nome ?? 'Combinação'} (cópia)`,
      custoFadiga: Number(rest.custoFadiga ?? 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  return ref.id;
};

// ── Coleções de referência do projeto administrativo — somente leitura ─────
// Compartilhadas no mesmo Firestore; nunca add*/update*/remove* a partir
// deste site (ver MIGRACAO-REACT-FIREBASE.md §4).

// Cache em memória dos catálogos: eles mudam raramente (só o admin os edita) e
// cada aba/modal da ficha os relê ao abrir. Chave "coleção|universo" → promise
// da consulta + validade. A promise (não o resultado) fica guardada para duas
// aberturas simultâneas dividirem a mesma leitura; se ela falhar, a entrada sai
// e a próxima chamada tenta de novo. Quem chama recebe uma cópia da lista, então
// não consegue alterar o que está no cache. Só catálogos de referência passam
// por aqui — personagens, rm* e subcoleções sempre vão ao Firestore.
const CATALOGO_TTL_MS = 10 * 60 * 1000;
const cacheCatalogos = new Map();

export const limparCacheCatalogos = () => cacheCatalogos.clear();

const comCacheCatalogo = async (chave, carregar) => {
  const agora = Date.now();
  let entrada = cacheCatalogos.get(chave);
  if (!entrada || entrada.expiraEm <= agora) {
    const promessa = carregar();
    entrada = { promessa, expiraEm: agora + CATALOGO_TTL_MS };
    cacheCatalogos.set(chave, entrada);
    promessa.catch(() => {
      if (cacheCatalogos.get(chave) === entrada) cacheCatalogos.delete(chave);
    });
  }
  const resultado = await entrada.promessa;
  if (Array.isArray(resultado)) return [...resultado];
  return resultado ? { ...resultado } : resultado;
};

// Um documento de catálogo (raça, classe, universo...) pelo id, pelo mesmo cache
// dos catálogos. Somente leitura. Devolve uma cópia, ou null se não existir.
export const getCatalogoItem = (collectionName, id) =>
  comCacheCatalogo(`${collectionName}|id:${id}`, () => getFirestoreItem(collectionName, id));

const getColecaoPorUniverso = (collectionName, universoId) =>
  comCacheCatalogo(`${collectionName}|${universoId}`, () =>
    getFirestoreItems(collectionName, where('universo', '==', universoId)),
  );

export const getUniverso = () => comCacheCatalogo('Universo|', () => getFirestoreItems('Universo'));
export const getOrigens = () => comCacheCatalogo('origens|', () => getFirestoreItems('origens'));
export const getDivindades = () => comCacheCatalogo('divindades|', () => getFirestoreItems('divindades'));

export const getRacasPorUniverso = universoId =>
  getColecaoPorUniverso('racas', universoId);

// `rmCampanhas` é do módulo Re:Master e usa `universoId` (não `universo`
// como os catálogos do Re-Dungeon acima) — não reaproveita getColecaoPorUniverso.
export const getRmCampanhasPorUniverso = universoId =>
  getFirestoreItems('rmCampanhas', where('universoId', '==', universoId));

export const getOrigensPorUniverso = universoId =>
  getColecaoMultiUniversoPorUniverso('origens', universoId);

export const getClassesPorUniverso = universoId =>
  getColecaoPorUniverso('classes', universoId);

export const getCorposEspeciaisPorUniverso = universoId =>
  getColecaoPorUniverso('corposEspeciais', universoId);

// Aptidões, Condições e Regras podem pertencer a mais de um universo — o
// projeto administrativo migrou o campo de `universo` (string) para `universos`
// (array) nesses três catálogos, mas documentos antigos ainda não recadastrados
// pelo novo formulário continuam só com `universo`. Consulta os dois formatos e
// mescla, removendo duplicatas por id (mesmo padrão validado em 2026-07-22 para
// aptidoes, estendido em 2026-07-23 quando condicoes/regras ganharam o mesmo
// campo `universos` no admin, commit dd0d038).
const carregarColecaoMultiUniverso = async (collectionName, universoId) => {
  const [porUniversos, porUniversoLegado] = await Promise.all([
    getFirestoreItems(collectionName, where('universos', 'array-contains', universoId)),
    getFirestoreItems(collectionName, where('universo', '==', universoId)),
  ]);

  const matchesUniverso = item => {
    const universos = Array.isArray(item.universos) ? item.universos : [];
    const universoLegado = item.universo ?? item.universoId ?? item.universo_id;
    return universos.includes(universoId) || universoLegado === universoId;
  };

  const vistos = new Set();
  return [...porUniversos, ...porUniversoLegado].filter(item => {
    if (!matchesUniverso(item)) {
      return false;
    }
    if (vistos.has(item.id)) {
      return false;
    }
    vistos.add(item.id);
    return true;
  });
};

const getColecaoMultiUniversoPorUniverso = (collectionName, universoId) =>
  comCacheCatalogo(`${collectionName}|${universoId}|multi`, () =>
    carregarColecaoMultiUniverso(collectionName, universoId),
  );

export const getCondicoesPorUniverso = universoId =>
  getColecaoMultiUniversoPorUniverso('condicoes', universoId);

export const getAptidoesPorUniverso = universoId =>
  getColecaoMultiUniversoPorUniverso('aptidoes', universoId);

export const getVeiasAstraisPorUniverso = universoId =>
  getColecaoPorUniverso('veiasAstrais', universoId);

// `itens` continua com `universo` singular (não migrado para `universos` no
// admin), mas ganhou o booleano `mostrarNaLoja` (commit dd0d038, 2026-07-23):
// só itens marcados por lá devem aparecer na Loja e no catálogo de "Adicionar
// Item" da aba Inventário — os dois únicos consumidores deste catálogo no site
// (LojaModal.jsx e CriarItemDialog.jsx). Filtro feito em memória (não via query
// Firestore) para não exigir um índice composto novo.
export const getItensPorUniverso = async universoId => {
  const itens = await getColecaoPorUniverso('itens', universoId);
  return itens.filter(item => item.mostrarNaLoja === true);
};

export const getMateriaisPorUniverso = universoId =>
  getColecaoPorUniverso('materiais', universoId);

export const getReceitasPorUniverso = universoId =>
  getColecaoPorUniverso('receitas', universoId);

export const getArtesPorUniverso = universoId =>
  getColecaoPorUniverso('artes', universoId);

// `regras` é filtrada por universo (confirmado pelo usuário — corrige a
// suposição cautelosa de MIGRACAO-REACT-FIREBASE.md §4.1, que a listava como
// possivelmente compartilhada) e agora também pode pertencer a mais de um
// universo — mesmo padrão `universos`/`universo` legado de condicoes/aptidoes.
// Usada pelo Códex Mágico (§21).
export const getRegrasPorUniverso = universoId =>
  getColecaoMultiUniversoPorUniverso('regras', universoId);

// `tricksterCoin` é a coleção oficial do catálogo de benefícios no projeto
// administrativo Re. A ficha do jogador usa o mesmo formato de catálogo em
// `universos`/`universo` legado, mas a fonte de dados deve ser única para evitar
// consultas redundantes e erros de permissão em coleções antigas.
export const getBeneficios = async () => {
  try {
    return await comCacheCatalogo('tricksterCoin|', () => getFirestoreItems('tricksterCoin'));
  } catch {
    return [];
  }
};

export const getBeneficiosPorUniverso = async universoId => {
  if (!universoId) {
    return [];
  }

  try {
    return await getColecaoMultiUniversoPorUniverso('tricksterCoin', universoId);
  } catch {
    return [];
  }
};

// `reinosCultivo` — catálogo dos Reinos do Sistema de Cultivo. Deixou de ser
// exclusivo do universo Cultivo (confirmado por doc de teste em `reinosCultivo`
// com `universo` de outro universo e `subUniverso: ''`): todo universo pode ter
// sua própria trilha de Reinos, filtrada primeiro por `universo`. Universos com
// múltiplos sistemas paralelos (ex.: Cultivo, que tem "Doupo Cangqiong",
// "Martial Peak" etc. no campo `SubUniversos` do doc `Universo`) também
// filtram por `subUniverso`; universos sem esse campo não têm o seletor de
// sistema — os Reinos têm `subUniverso: ''` e o filtro é só por `universo`
// (ainda assim podem formar várias trilhas paralelas — ver `separarTrilhasCultivo`).
export const getReinosCultivo = (universoId, subUniverso = '') => {
  const constraints = [where('universo', '==', universoId)];
  if (subUniverso) {
    constraints.push(where('subUniverso', '==', subUniverso));
  }
  return comCacheCatalogo(`reinosCultivo|${universoId}|${subUniverso}`, () =>
    getFirestoreItems('reinosCultivo', ...constraints),
  );
};

// ── Chat da campanha — rmCampanhas/{id}/chatMembros e chatMensagens ───────
// Única escrita do player site em coleções `rm*`: só essas duas subcoleções,
// e o `firestore.rules` confere em cada operação que o personagem apontado é
// do usuário e ainda tem a campanha em `campanhas` (o mestre acessa via
// `mestreId`). `chatMembros/{uid}` é só um ponteiro `{uid, personagemId}`
// usado pela regra de leitura — criado ao abrir o chat, sem migração.
export const CHAT_LIMITE_MENSAGENS = CHAT_JANELA_MENSAGENS;

// Doc da campanha (nome, mestreId, universoId — mudam raramente e só o mestre
// edita, pelo Re:Master): lido pelo cache dos catálogos (10 min, promise
// compartilhada, cópia, falha não fica). Somente leitura.
export const getRmCampanha = id =>
  comCacheCatalogo(`rmCampanhas|id:${id}`, () => getFirestoreItem('rmCampanhas', id));

export const setChatMembro = (campanhaId, uid, personagemId) =>
  setDoc(doc(db, 'rmCampanhas', campanhaId, 'chatMembros', uid), {
    uid,
    personagemId,
    updatedAt: serverTimestamp(),
  });

// Apaga o ponteiro chatMembros/{uid} se ele aponta para este personagem. As
// regras do chat/grid conferem só a existência do ponteiro (o personagem é
// validado quando ele é gravado), então desmarcar a campanha na ficha ou
// excluir o personagem precisa apagá-lo para cortar o acesso. Ponteiro de
// outro personagem do mesmo usuário fica (ele continua na campanha).
export const removerChatMembroDoPersonagem = async (campanhaId, uid, personagemId) => {
  const ref = doc(db, 'rmCampanhas', campanhaId, 'chatMembros', uid);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists() || snapshot.data().personagemId !== personagemId) return false;
  await deleteDoc(ref);
  return true;
};

// Primeiro listener em tempo real do projeto: devolve o `unsubscribe` do
// `onSnapshot` — chame-o no cleanup do `useEffect`. As mensagens chegam em
// ordem cronológica (mais antiga primeiro), já limitadas às últimas 100.
export const subscribeChatMensagens = (campanhaId, onChange, onError) => {
  const mensagensQuery = query(
    collection(db, 'rmCampanhas', campanhaId, 'chatMensagens'),
    orderBy('createdAt', 'desc'),
    limit(CHAT_LIMITE_MENSAGENS),
  );
  return onSnapshot(
    mensagensQuery,
    snapshot => {
      const mensagens = snapshot.docs.map(docSnapshot => ({
        id: docSnapshot.id,
        ...docSnapshot.data({ serverTimestamps: 'estimate' }),
      }));
      onChange(mensagens.reverse());
    },
    onError,
  );
};

// Página de mensagens ANTERIORES à janela ao vivo ("Carregar anteriores"):
// leitura única (getDocs) das até `limite` mensagens com `createdAt` anterior a
// `antesDe` (o `createdAt` da mensagem mais antiga que a tela já tem), devolvidas
// em ordem cronológica (mais antiga primeiro). A regra de leitura é por
// documento, então a consulta não precisa de regra nova. Mensagens com o mesmo
// `createdAt` exato da referência ficam de fora (empate raro; a tela deduplica
// por id).
export const getChatMensagensAntes = async (
  campanhaId,
  antesDe,
  limite = CHAT_PAGINA_ANTERIORES,
) => {
  const anterioresQuery = query(
    collection(db, 'rmCampanhas', campanhaId, 'chatMensagens'),
    where('createdAt', '<', antesDe),
    orderBy('createdAt', 'desc'),
    limit(limite),
  );
  const snapshot = await getDocs(anterioresQuery);
  return snapshot.docs
    .map(docSnapshot => ({
      id: docSnapshot.id,
      ...docSnapshot.data({ serverTimestamps: 'estimate' }),
    }))
    .reverse();
};

export const addChatMensagem = (campanhaId, mensagem) =>
  addDoc(collection(db, 'rmCampanhas', campanhaId, 'chatMensagens'), {
    ...mensagem,
    createdAt: serverTimestamp(),
  });

export const publicarDespertarTalentoNoChat = async (personagemId, campanhaIdFallback = null) => {
  const uid = auth.currentUser?.uid;
  if (!personagemId || !uid) {
    throw new Error('É necessário estar autenticado para publicar o despertar.');
  }

  const personagemRef = doc(db, 'personagens', personagemId);
  const mensagemId = `despertar_talento_${String(personagemId).replace(/[^a-zA-Z0-9_-]/g, '_')}`;

  return runTransaction(db, async transaction => {
    const personagemSnap = await transaction.get(personagemRef);
    if (!personagemSnap.exists()) {
      throw new Error('Personagem não encontrado para publicar o despertar.');
    }

    const personagem = personagemSnap.data();
    const talento = personagem.talentoInato;
    if (!talento) {
      throw new Error('O talento inato ainda não foi persistido.');
    }
    if (personagem.uid !== uid) {
      throw new Error('O personagem não pertence ao usuário autenticado.');
    }
    const campanhaId = talento.campanhaId || campanhaIdFallback;
    if (!campanhaId) return { publicada: false, motivo: 'sem-campanha' };
    if (talento.chatPublicada && talento.campanhaId === campanhaId) {
      return { publicada: true, idempotente: true, mensagemId };
    }

    const mensagemRef = doc(
      db,
      'rmCampanhas',
      campanhaId,
      'chatMensagens',
      mensagemId,
    );
    const mensagemSnap = await transaction.get(mensagemRef);
    if (!mensagemSnap.exists()) {
      const resultado = classificarTalentoInato(talento.rolagem);
      const texto = [
        '✦ DESPERTAR DO TALENTO ✦',
        '',
        `👤 Cultivador: ${personagem.nome ?? 'Cultivador'}`,
        `🎲 Rolagem: ${resultado.rolagem}/100`,
        `✨ Talento Inato: ${resultado.classificacao}`,
        `🌟 Recompensa: +${resultado.pciGerais} PCI Gerais`,
        '',
        'O talento é concedido pelo destino, mas a grandeza é conquistada pelo cultivador.',
      ].join('\n');
      transaction.set(
        mensagemRef,
        {
          ...montarMensagemTexto(
            {
              uid,
              personagemId,
              autorNome: personagem.nome ?? 'Cultivador',
              autorAvatar: personagem.linkImagem ?? null,
              isMestre: false,
            },
            texto,
          ),
          createdAt: serverTimestamp(),
        },
      );
    }

    transaction.update(personagemRef, {
      talentoInato: { ...talento, campanhaId, chatPublicada: true },
      updatedAt: serverTimestamp(),
    });

    return {
      publicada: true,
      idempotente: mensagemSnap.exists(),
      mensagemId,
    };
  });
};

export const removeChatMensagem = (campanhaId, mensagemId) =>
  deleteDoc(doc(db, 'rmCampanhas', campanhaId, 'chatMensagens', mensagemId));

// ── Rolagens secretas — rmCampanhas/{id}/chatSecretas/{uid}/rolagens ──────
// Uma pasta por usuário (só ele e o mestre leem): consultas de lista numa
// coleção única seriam recusadas inteiras pelas regras para quem não pode ver
// todas as secretas, e uma coleção por usuário dispensa índice composto.
export const CHAT_LIMITE_SECRETAS = 50;

const rolagensSecretasRef = (campanhaId, donoUid) =>
  collection(db, 'rmCampanhas', campanhaId, 'chatSecretas', donoUid, 'rolagens');

// Mensagens chegam marcadas com `secreta: true` e `donoUid` (necessário para
// apagar). Ordem: mais recente primeiro (quem consome mescla com
// `mesclarMensagens` de common/utils/chat.js).
export const subscribeChatSecretasDoUsuario = (
  campanhaId,
  donoUid,
  onChange,
  onError,
  limite = CHAT_LIMITE_SECRETAS,
) =>
  onSnapshot(
    query(
      rolagensSecretasRef(campanhaId, donoUid),
      orderBy('createdAt', 'desc'),
      limit(limite),
    ),
    snapshot =>
      onChange(
        snapshot.docs.map(docSnapshot => ({
          id: docSnapshot.id,
          ...docSnapshot.data({ serverTimestamps: 'estimate' }),
          secreta: true,
          donoUid,
        })),
      ),
    onError,
  );

// Mestre: ouve as próprias secretas e as dos jogadores de `chatMembros` com
// atividade recente (`membroChatAtivo`; um listener por pasta, limite menor que
// o da própria). Membro novo ou que voltou a usar o chat entra em tempo real;
// quem sai da janela segue ouvido até o cleanup. Devolve um único `unsubscribe`.
export const subscribeChatSecretasDoMestre = (
  campanhaId,
  mestreUid,
  onChange,
  onError,
) => {
  const porDono = new Map();
  const emitir = () =>
    onChange([...porDono.values()].flatMap(entrada => entrada.mensagens));
  const ouvir = (donoUid, limite = CHAT_LIMITE_SECRETAS) => {
    if (porDono.has(donoUid)) return;
    const entrada = { mensagens: [], unsubscribe: () => {} };
    porDono.set(donoUid, entrada);
    entrada.unsubscribe = subscribeChatSecretasDoUsuario(
      campanhaId,
      donoUid,
      mensagens => {
        entrada.mensagens = mensagens;
        emitir();
      },
      onError,
      limite,
    );
  };

  ouvir(mestreUid);
  const pararMembros = onSnapshot(
    collection(db, 'rmCampanhas', campanhaId, 'chatMembros'),
    snapshot =>
      snapshot.docs.forEach(docSnapshot => {
        // Só quem usou o chat há pouco (CHAT_MEMBRO_ATIVO_DIAS) ganha listener.
        if (membroChatAtivo(docSnapshot.data({ serverTimestamps: 'estimate' })))
          ouvir(docSnapshot.id, CHAT_LIMITE_SECRETAS_MEMBRO);
      }),
    onError,
  );

  return () => {
    pararMembros();
    porDono.forEach(entrada => entrada.unsubscribe());
    porDono.clear();
  };
};

export const addChatRolagemSecreta = (campanhaId, donoUid, mensagem) =>
  addDoc(rolagensSecretasRef(campanhaId, donoUid), {
    ...mensagem,
    createdAt: serverTimestamp(),
  });

export const removeChatRolagemSecreta = (campanhaId, donoUid, rolagemId) =>
  deleteDoc(
    doc(db, 'rmCampanhas', campanhaId, 'chatSecretas', donoUid, 'rolagens', rolagemId),
  );

// ── Sussurros (/w) — rmCampanhas/{id}/chatSecretas/{jogadorUid}/sussurros ──
// Mensagem privada entre o mestre e UM jogador, na pasta do jogador (como as
// rolagens secretas: só o dono e o mestre leem). São `tipo: 'texto'` com
// `sussurro: true` (common/utils/chat.js — montarMensagemSussurro). O jogador
// escreve só na própria pasta; o mestre, em qualquer uma.
export const CHAT_LIMITE_SUSSURROS = 50;

const sussurrosRef = (campanhaId, jogadorUid) =>
  collection(db, 'rmCampanhas', campanhaId, 'chatSecretas', jogadorUid, 'sussurros');

// As mensagens chegam com `donoUid` (a pasta — necessário para apagar). Ordem:
// mais recente primeiro (quem consome mescla com `mesclarMensagens`).
export const subscribeChatSussurros = (
  campanhaId,
  jogadorUid,
  onChange,
  onError,
  limite = CHAT_LIMITE_SUSSURROS,
) =>
  onSnapshot(
    query(
      sussurrosRef(campanhaId, jogadorUid),
      orderBy('createdAt', 'desc'),
      limit(limite),
    ),
    snapshot =>
      onChange(
        snapshot.docs.map(docSnapshot => ({
          id: docSnapshot.id,
          ...docSnapshot.data({ serverTimestamps: 'estimate' }),
          donoUid: jogadorUid,
        })),
      ),
    onError,
  );

// Mestre: ouve a pasta dos jogadores de `chatMembros` com atividade recente
// (`membroChatAtivo`), no mesmo esquema das secretas. Devolve um único
// `unsubscribe`.
export const subscribeChatSussurrosDoMestre = (campanhaId, onChange, onError) => {
  const porJogador = new Map();
  const emitir = () =>
    onChange([...porJogador.values()].flatMap(entrada => entrada.mensagens));
  const ouvir = (jogadorUid, limite = CHAT_LIMITE_SUSSURROS) => {
    if (porJogador.has(jogadorUid)) return;
    const entrada = { mensagens: [], unsubscribe: () => {} };
    porJogador.set(jogadorUid, entrada);
    entrada.unsubscribe = subscribeChatSussurros(
      campanhaId,
      jogadorUid,
      mensagens => {
        entrada.mensagens = mensagens;
        emitir();
      },
      onError,
      limite,
    );
  };

  const pararMembros = onSnapshot(
    collection(db, 'rmCampanhas', campanhaId, 'chatMembros'),
    snapshot =>
      snapshot.docs.forEach(docSnapshot => {
        if (membroChatAtivo(docSnapshot.data({ serverTimestamps: 'estimate' })))
          ouvir(docSnapshot.id, CHAT_LIMITE_SECRETAS_MEMBRO);
      }),
    onError,
  );

  return () => {
    pararMembros();
    porJogador.forEach(entrada => entrada.unsubscribe());
    porJogador.clear();
  };
};

export const addChatSussurro = (campanhaId, jogadorUid, mensagem) =>
  addDoc(sussurrosRef(campanhaId, jogadorUid), {
    ...mensagem,
    createdAt: serverTimestamp(),
  });

export const removeChatSussurro = (campanhaId, jogadorUid, sussurroId) =>
  deleteDoc(
    doc(db, 'rmCampanhas', campanhaId, 'chatSecretas', jogadorUid, 'sussurros', sussurroId),
  );

// ── Macros Lua — rmCampanhas/{id}/macros ───────────────────────────────────
// Só o mestre da campanha cria/edita/apaga (as regras garantem); membros leem
// as que não são `somenteMestre`. O jogador PRECISA filtrar por
// `somenteMestre == false` na consulta — sem o filtro a regra recusa a lista
// inteira. Sem `orderBy` (evita índice composto): ordene com `ordenarMacros`
// (common/utils/macros.js). Executar uma macro nunca grava aqui.
const macrosRef = campanhaId => collection(db, 'rmCampanhas', campanhaId, 'macros');

const lerChatMacros = async (
  campanhaId,
  { incluirSomenteMestre = false } = {},
) => {
  const filtros = incluirSomenteMestre ? [] : [where('somenteMestre', '==', false)];
  const snapshot = await getDocs(query(macrosRef(campanhaId), ...filtros));
  return snapshot.docs.map(docSnapshot => ({
    id: docSnapshot.id,
    ...docSnapshot.data(),
  }));
};

// Cache por sessão da página (campanha + modo), com a promise guardada: reabrir
// o chat/mesa não relê a coleção inteira. add/update/removeChatMacro invalidam.
const MACROS_CACHE_MS = 5 * 60 * 1000;
const macrosCache = new Map();

export const limparCacheMacros = campanhaId =>
  [...macrosCache.keys()].forEach(chave => {
    if (campanhaId === undefined || chave.startsWith(`${campanhaId}|`)) {
      macrosCache.delete(chave);
    }
  });

export const getChatMacros = (campanhaId, { incluirSomenteMestre = false } = {}) => {
  const chave = `${campanhaId}|${incluirSomenteMestre}`;
  let guardado = macrosCache.get(chave);
  if (!guardado || Date.now() - guardado.em > MACROS_CACHE_MS) {
    const promessa = lerChatMacros(campanhaId, { incluirSomenteMestre });
    guardado = { promessa, em: Date.now() };
    macrosCache.set(chave, guardado);
    promessa.catch(() => {
      if (macrosCache.get(chave)?.promessa === promessa) macrosCache.delete(chave);
    });
  }
  // Cópia: quem chama pode ordenar/alterar a lista sem sujar o cache.
  return guardado.promessa.then(macros => macros.map(macro => ({ ...macro })));
};

export const addChatMacro = async (campanhaId, macro) => {
  const docRef = await addDoc(macrosRef(campanhaId), {
    ...macro,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  limparCacheMacros(campanhaId);
  return docRef.id;
};

export const updateChatMacro = async (campanhaId, macroId, patch) => {
  await updateDoc(doc(db, 'rmCampanhas', campanhaId, 'macros', macroId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
  limparCacheMacros(campanhaId);
};

export const removeChatMacro = async (campanhaId, macroId) => {
  await deleteDoc(doc(db, 'rmCampanhas', campanhaId, 'macros', macroId));
  limparCacheMacros(campanhaId);
};

// ── Grid da campanha — rmCampanhas/{id}/grid/atual e gridCenas ────────────
// Em CENAS: `gridCenas/{cenaId}` (nome, imagem, grade) com os próprios tokens
// em `gridCenas/{cenaId}/tokens`; `grid/atual` = {cenaAtivaId}, a única cena
// que os jogadores veem. Tudo é do mestre, que gerencia no Re:Master. Daqui
// o jogador só LÊ a cena ativa (mesmo acesso do chat: ponteiro
// chatMembros/{uid}) e MOVE os tokens atribuídos a ele (`donos`) — a regra só
// deixa mudar `col`/`lin` e o rastro do movimento (`rastro`/`movidoEm`). Tokens `oculto` não chegam ao jogador: a consulta
// dele PRECISA filtrar `oculto == false` (senão a regra recusa a lista).
// O jogador também grava o próprio sinal no mapa (`gridCenas/{cenaId}/pings/
// {uid}`, setGridPing) e lê ao vivo as fichas dos tokens de jogador
// (subscribePersonagem, somente leitura) para as barras de PV/Energia/Fadiga.
// Combate (Fase 3A): lê `gridCenas/{cenaId}/combate/atual` e só passa o
// PRÓPRIO turno (alterarGridCombate — índice +1 e a mensagem de combate na
// mesma transação); o `travamento` da cena limita quando ele move.
const gridRef = campanhaId => doc(db, 'rmCampanhas', campanhaId, 'grid', 'atual');
const gridCenaRef = (campanhaId, cenaId) =>
  doc(db, 'rmCampanhas', campanhaId, 'gridCenas', cenaId);
const gridTokensRef = (campanhaId, cenaId) =>
  collection(db, 'rmCampanhas', campanhaId, 'gridCenas', cenaId, 'tokens');

// Opção do mestre em `grid/atual` (só ele grava, no Re:Master): as ações da
// Central de Ações feitas pelo Grid em combate aparecem no chat. Chama
// `onChange(boolean)` — campo ausente = false.
export const subscribeGridAvisarAcoesChat = (campanhaId, onChange, onError) =>
  onSnapshot(
    gridRef(campanhaId),
    snapshot => onChange(snapshot.exists() && snapshot.data().avisarAcoesChat === true),
    onError,
  );

// Chama `onChange(cenaAtivaId | null)`.
export const subscribeGridCenaAtiva = (campanhaId, onChange, onError) =>
  onSnapshot(
    gridRef(campanhaId),
    snapshot =>
      onChange(snapshot.exists() ? (snapshot.data().cenaAtivaId ?? null) : null),
    onError,
  );

// Chama `onChange({ id, ...dados } | null)` — null se a cena não existe mais.
export const subscribeGridCena = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    gridCenaRef(campanhaId, cenaId),
    snapshot =>
      onChange(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null),
    onError,
  );

// `docSnapshot.data()` com o padrão serverTimestamps 'none': numa escrita
// local ainda pendente, `movidoEm` (serverTimestamp) chega null — é assim que
// useGridCampanha distingue o próprio movimento pendente da confirmação. Não
// troque por 'estimate': o valor muda na confirmação e o rastro piscaria 2x.
export const subscribeGridTokens = (
  campanhaId,
  cenaId,
  { incluirOcultos = false } = {},
  onChange,
  onError,
) => {
  const filtros = incluirOcultos ? [] : [where('oculto', '==', false)];
  return onSnapshot(
    query(gridTokensRef(campanhaId, cenaId), ...filtros),
    snapshot =>
      onChange(
        snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() })),
      ),
    onError,
  );
};

// Com `rastro` ([{col, lin}], common/utils/grid.js — montarRastro), grava
// também o rastro do movimento e `movidoEm` (horário do servidor), que todos
// os clientes usam para mostrar o caminho por alguns segundos.
export const moverGridToken = (campanhaId, cenaId, tokenId, col, lin, rastro = null) =>
  updateDoc(doc(gridTokensRef(campanhaId, cenaId), tokenId), {
    col,
    lin,
    ...(rastro ? { rastro, movidoEm: serverTimestamp() } : {}),
    updatedAt: serverTimestamp(),
  });

const gridPingsRef = (campanhaId, cenaId) =>
  collection(gridCenaRef(campanhaId, cenaId), 'pings');

// Chama `onChange([{ uid, x, y, puxar, nome, criadoEm }])`. serverTimestamps
// 'none' (padrão): o meu sinal pendente chega com `criadoEm` null
// (detectarPings ignora).
export const subscribeGridPings = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    gridPingsRef(campanhaId, cenaId),
    snapshot =>
      onChange(
        snapshot.docs.map(docSnapshot => ({
          uid: docSnapshot.id,
          ...docSnapshot.data(),
        })),
      ),
    onError,
  );

// Um doc por pessoa (id = uid), sobrescrito a cada sinal (sem acúmulo/TTL).
// `puxar` (centralizar a vista de todos) só o mestre — a regra garante.
export const setGridPing = (
  campanhaId,
  cenaId,
  uid,
  { x, y, puxar = false, nome = null },
) =>
  setDoc(doc(gridPingsRef(campanhaId, cenaId), uid), {
    x,
    y,
    puxar: Boolean(puxar),
    ...(nome ? { nome } : {}),
    criadoEm: serverTimestamp(),
  });

const gridAreasRef = (campanhaId, cenaId) =>
  collection(gridCenaRef(campanhaId, cenaId), 'templates');

// Templates de área da cena (common/utils/gridAreas.js). Chama
// `onChange([{ id, ...dados }])`; quem lê normaliza (normalizarArea).
// Tetos de segurança (limit) acima dos limites de UI: AREAS_POR_CENA_MAX = 50,
// MARCADORES_POR_CENA_MAX = 100, DESENHOS_POR_USUARIO_MAX = 20 por pessoa.
export const GRID_LIMITE_AREAS = 50;
export const GRID_LIMITE_MARCADORES = 100;
export const GRID_LIMITE_DESENHOS = 300;

export const subscribeGridAreas = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    query(gridAreasRef(campanhaId, cenaId), limit(GRID_LIMITE_AREAS)),
    snapshot =>
      onChange(snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }))),
    onError,
  );

// `area` = montarArea(...) (sem timestamps). Devolve o id do novo template.
export const addGridArea = async (campanhaId, cenaId, area) => {
  const ref = await addDoc(gridAreasRef(campanhaId, cenaId), {
    ...area,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

// Só origem/alvo mudam (a regra garante); `alvo` null apaga o campo.
export const updateGridArea = (campanhaId, cenaId, areaId, { origem, alvo }) =>
  updateDoc(doc(gridAreasRef(campanhaId, cenaId), areaId), {
    origem,
    alvo: alvo ?? deleteField(),
    updatedAt: serverTimestamp(),
  });

export const removeGridArea = (campanhaId, cenaId, areaId) =>
  deleteDoc(doc(gridAreasRef(campanhaId, cenaId), areaId));

// "Remover todos": lotes de 400 (limite do Firestore é 500 por lote).
export const removeGridAreas = async (campanhaId, cenaId, ids) => {



  for (let i =     0; i < ids.length; i += 400) {
    const lote = writeBatch(db);
    ids
      .slice(i, i + 400)
      .forEach(id => lote.delete(doc(gridAreasRef(campanhaId, cenaId), id)));
    await lote.commit();
  }
};

// Ficha ao vivo (somente leitura — a regra deixa qualquer usuário logado ler
// `personagens`). Chama `onChange({ id, ...dados } | null)`.
export const subscribePersonagem = (personagemId, onChange, onError) =>
  onSnapshot(
    doc(db, 'personagens', personagemId),
    snapshot =>
      onChange(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null),
    onError,
  );

// Combate da cena (common/utils/gridCombate.js): existe enquanto há combate.
const gridCombateRef = (campanhaId, cenaId) =>
  doc(gridCenaRef(campanhaId, cenaId), 'combate', 'atual');

// Chama `onChange(dados | null)`. serverTimestamps 'none' (padrão): a minha
// troca de turno pendente chega com `turnoEm` null.
export const subscribeGridCombate = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    gridCombateRef(campanhaId, cenaId),
    snapshot => onChange(snapshot.exists() ? snapshot.data() : null),
    onError,
  );

// Transação sobre o combate: `calcular(docAtual)` → null (nada a fazer) |
// { patch, mensagem = null, mudouTurno = false }. `mudouTurno` grava
// `turnoEm` (horário do servidor); `mensagem` (montarMensagemCombate) entra
// no chat na mesma escrita — a regra confere isso para o jogador. Resolve
// true se gravou.
export const alterarGridCombate = (campanhaId, cenaId, calcular) =>
  runTransaction(db, async transacao => {
    const ref = gridCombateRef(campanhaId, cenaId);
    const snapshot = await transacao.get(ref);
    const resultado = snapshot.exists() ? calcular(snapshot.data()) : null;
    if (!resultado) return false;
    transacao.update(ref, {
      ...resultado.patch,
      ...(resultado.mudouTurno ? { turnoEm: serverTimestamp() } : {}),
      updatedAt: serverTimestamp(),
    });
    if (resultado.mensagem) {
      transacao.set(doc(collection(db, 'rmCampanhas', campanhaId, 'chatMensagens')), {
        ...resultado.mensagem,
        createdAt: serverTimestamp(),
      });
    }
    return true;
  });

// ── Grid — camadas (paredes/névoa), marcadores e desenhos (Fase 3B) ─────────
// Mesmo acesso do grid: o jogador só lê (e desenha). Quem grava camadas e
// marcadores é o mestre (Re:Master). serverTimestamps 'none' (padrão): um
// createdAt pendente chega null (ordene esses por último).
const gridCamadasRef = (campanhaId, cenaId) =>
  collection(gridCenaRef(campanhaId, cenaId), 'camadas');
const gridMarcadoresRef = (campanhaId, cenaId) =>
  collection(gridCenaRef(campanhaId, cenaId), 'marcadores');
const gridDesenhosRef = (campanhaId, cenaId) =>
  collection(gridCenaRef(campanhaId, cenaId), 'desenhos');

// Um listener na coleção: `onChange({ paredes, nevoa })` — dados crus do doc
// ou null para cada um.
export const subscribeGridCamadas = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    gridCamadasRef(campanhaId, cenaId),
    snapshot => {
      const camadas = { paredes: null, nevoa: null };
      snapshot.docs.forEach(docSnapshot => {
        if (docSnapshot.id in camadas) camadas[docSnapshot.id] = docSnapshot.data();
      });
      onChange(camadas);
    },
    onError,
  );

// Substitui o doc inteiro (`dados` = campos da camada, sem datas).
export const setGridCamada = (campanhaId, cenaId, camadaId, dados) =>
  setDoc(doc(gridCamadasRef(campanhaId, cenaId), camadaId), {
    ...dados,
    updatedAt: serverTimestamp(),
  });

// Chama `onChange([{ id, ...dados }])`. Sem `incluirSecretos` filtra
// `secreto == false` (senão a regra recusa a consulta).
export const subscribeGridMarcadores = (
  campanhaId,
  cenaId,
  { incluirSecretos = false } = {},
  onChange,
  onError,
) =>
  onSnapshot(
    query(
      gridMarcadoresRef(campanhaId, cenaId),
      ...(incluirSecretos ? [] : [where('secreto', '==', false)]),
      limit(GRID_LIMITE_MARCADORES),
    ),
    snapshot =>
      onChange(snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }))),
    onError,
  );

export const addGridMarcador = async (campanhaId, cenaId, marcador) => {
  const ref = await addDoc(gridMarcadoresRef(campanhaId, cenaId), {
    ...marcador,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateGridMarcador = (campanhaId, cenaId, marcadorId, patch) =>
  updateDoc(doc(gridMarcadoresRef(campanhaId, cenaId), marcadorId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });

export const removeGridMarcador = (campanhaId, cenaId, marcadorId) =>
  deleteDoc(doc(gridMarcadoresRef(campanhaId, cenaId), marcadorId));

// Um doc por traço, só os RECENTES (`createdAt` > agora − DESENHO_VALIDADE_MS):
// os antigos nem são lidos nem cobrados. Faixa de um único campo — índice
// automático; `orderBy` desc + `limit` mantêm os mais novos se passar do teto.
// Chama `onChange([{ id, ...dados }])`, sem ordenação. O traço que acabo de
// criar só entra aqui depois da confirmação do servidor (o serverTimestamp
// pendente não casa com o filtro no cache local) — o hook cuida do eco local.
export const subscribeGridDesenhos = (campanhaId, cenaId, onChange, onError) =>
  onSnapshot(
    query(
      gridDesenhosRef(campanhaId, cenaId),
      where('createdAt', '>', Timestamp.fromMillis(Date.now() - DESENHO_VALIDADE_MS)),
      orderBy('createdAt', 'desc'),
      limit(GRID_LIMITE_DESENHOS),
    ),
    snapshot =>
      onChange(snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }))),
    onError,
  );

// `expiraEm` (Timestamp) alimenta a política de TTL do Firestore sobre o grupo
// de coleções `desenhos` (apaga o doc de verdade). Se as regras publicadas
// ainda não aceitam o campo (app novo antes das regras), a escrita volta a ser
// feita sem ele e o app lembra disso — o desenho continua funcionando e some
// pela validade de `createdAt`, só não é apagado fisicamente.
let desenhoAceitaExpiraEm = true;

// Cria o traço `{ uid, cor, pontos }` e, no mesmo lote, apaga `idsParaApagar`
// (o excedente do limite por pessoa). Devolve o id do novo. `aoCriarLocal(id)`
// roda antes do envio, para quem chama mostrar o traço sem esperar o servidor.
export const addGridDesenho = async (
  campanhaId,
  cenaId,
  { uid, cor, pontos },
  idsParaApagar = [],
  { aoCriarLocal } = {},
) => {
  const novoRef = doc(gridDesenhosRef(campanhaId, cenaId));
  const enviar = async comExpiraEm => {
    const lote = writeBatch(db);
    lote.set(novoRef, {
      uid,
      cor,
      pontos,
      createdAt: serverTimestamp(),
      ...(comExpiraEm
        ? { expiraEm: Timestamp.fromMillis(Date.now() + DESENHO_VALIDADE_MS) }
        : {}),
    });
    idsParaApagar.forEach(id => lote.delete(doc(gridDesenhosRef(campanhaId, cenaId), id)));
    await lote.commit();
  };
  aoCriarLocal?.(novoRef.id);
  if (!desenhoAceitaExpiraEm) {
    await enviar(false);
    return novoRef.id;
  }
  try {
    await enviar(true);
  } catch (error) {
    if (error?.code !== 'permission-denied') throw error;
    await enviar(false); // regras antigas: sem `expiraEm`
    desenhoAceitaExpiraEm = false;
  }
  return novoRef.id;
};

// "Apagar meus/todos": lotes de 450 (limite do Firestore é 500 por lote).
export const removeGridDesenhos = async (campanhaId, cenaId, ids) => {
  for (let i = 0; i < ids.length; i += 450) {
    const lote = writeBatch(db);
    ids
      .slice(i, i + 450)
      .forEach(id => lote.delete(doc(gridDesenhosRef(campanhaId, cenaId), id)));
    await lote.commit();
  }
};

// ── Música da mesa — rmCampanhas/{id}/audio/atual ──────────────────────────
// Estado da faixa do YouTube que toca para todos com a mesa aberta (modelo em
// common/utils/audioMesa.js). Mesmo acesso do chat para ler; só o mestre da
// campanha grava (as regras garantem) — inclusive daqui, quando o mestre
// abre o chat pelo site dos jogadores. `referenciaEm` (horário do servidor na
// gravação) chega como milissegundos para o cálculo da posição.
const audioMesaRef = campanhaId => doc(db, 'rmCampanhas', campanhaId, 'audio', 'atual');

// Chama `onChange(estado | null)` — null enquanto nunca tocou nada.
export const subscribeAudioMesa = (campanhaId, onChange, onError) =>
  onSnapshot(
    audioMesaRef(campanhaId),
    snapshot => {
      if (!snapshot.exists()) {
        onChange(null);
        return;
      }
      const dados = snapshot.data({ serverTimestamps: 'estimate' });
      onChange({ ...dados, referenciaEm: dados.referenciaEm?.toMillis?.() ?? null });
    },
    onError,
  );

// `estado` = um dos montarAudio* (ou AUDIO_PARADO) de common/utils/audioMesa.js.
export const setAudioMesa = (campanhaId, estado) =>
  setDoc(audioMesaRef(campanhaId), {
    ...estado,
    referenciaEm: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

const idSeguroTreinamento = valor =>
  typeof valor === 'string' && valor.trim()
    ? valor.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
    : '';

export const concluirTreinamentoArteTransacional = async (personagemId, dadosSessao = {}) => {
  const sessaoId = typeof dadosSessao.sessaoId === 'string' ? dadosSessao.sessaoId.trim() : '';
  const arteCatalogoId = typeof dadosSessao.arteCatalogoId === 'string' ? dadosSessao.arteCatalogoId.trim() : '';
  if (!personagemId || !sessaoId || !arteCatalogoId) throw new Error('Dados da sessão de treinamento de Arte inválidos.');

  const xpConquistada = Number(dadosSessao.xpConquistada);
  if (!Number.isFinite(xpConquistada) || xpConquistada < 0) throw new Error('Experiência conquistada da Arte inválida.');

  const tipoAprendizado = dadosSessao.tipoAprendizado === 'variacao' ? 'variacao' : 'arte_normal';
  const varianteArtBaseId = typeof dadosSessao.varianteArtBaseId === 'string' ? dadosSessao.varianteArtBaseId.trim() : '';
  const varianteIdExistente = typeof dadosSessao.varianteIdExistente === 'string' ? dadosSessao.varianteIdExistente.trim() : '';
  const varianteIdNovo = `variante_catalogo__${idSeguroTreinamento(arteCatalogoId)}__${idSeguroTreinamento(varianteArtBaseId)}`;
  const progressoId = tipoAprendizado === 'variacao'
    ? `variacao__${idSeguroTreinamento(arteCatalogoId)}__${idSeguroTreinamento(varianteArtBaseId)}`
    : `arte__${idSeguroTreinamento(arteCatalogoId)}`;
  const artIdExistente = typeof dadosSessao.artIdExistente === 'string' ? dadosSessao.artIdExistente.trim() : '';
  const artIdNovo = `arte_catalogo__${idSeguroTreinamento(arteCatalogoId)}`;

  const artsSnapshot = tipoAprendizado === 'arte_normal'
    ? await getDocs(collection(db, 'personagens', personagemId, 'arts'))
    : null;

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemId);
    const sessaoRef = doc(db, 'personagens', personagemId, 'sessoesTreinamento', sessaoId);
    const progressoRef = doc(db, 'personagens', personagemId, 'progressoTreinamento', progressoId);
    const artRef = doc(db, 'personagens', personagemId, 'arts', artIdExistente || artIdNovo);
    const varianteRef = doc(db, 'personagens', personagemId, 'variantes', varianteIdExistente || varianteIdNovo);

    const registroRef = tipoAprendizado === 'variacao' ? varianteRef : artRef;
    const baseRef = varianteArtBaseId
      ? doc(db, 'personagens', personagemId, 'arts', varianteArtBaseId)
      : null;

    const [personagemSnap, sessaoSnap, progressoSnap, registroSnap, baseSnap, ...artsSnap] = await Promise.all([
      transaction.get(personagemRef),
      transaction.get(sessaoRef),
      transaction.get(progressoRef),
      transaction.get(registroRef),
      baseRef ? transaction.get(baseRef) : Promise.resolve({ exists: () => false }),
      ...(artsSnapshot?.docs.map(item => transaction.get(doc(db, 'personagens', personagemId, 'arts', item.id))) ?? []),
    ]);

    if (sessaoSnap.exists() && sessaoSnap.data()?.aplicada === true) {
      const sessaoExistente = sessaoSnap.data();
      return {
        idempotente: true,
        sessaoId,
        resultado: sessaoExistente.resultado ?? null,
        artId: sessaoExistente.artId ?? artIdExistente ?? artIdNovo,
      };
    }

    if (!personagemSnap.exists()) throw new Error('Personagem não encontrado.');

    const personagemAtual = personagemSnap.data() ?? {};
    const progressoAtual = progressoSnap.exists() ? progressoSnap.data() ?? {} : {};
    if (progressoAtual.recompensaPendente && typeof progressoAtual.recompensaPendente === 'object') {
      throw new Error('Você possui uma recompensa de treinamento pendente. Resgate-a antes de continuar treinando esta Arte.');
    }

    const registroAtual = registroSnap.exists() ? registroSnap.data() ?? null : null;
    let nivelAtual = 0;

    if (tipoAprendizado === 'variacao') {
      if (!baseRef || !baseSnap.exists()) throw new Error('Selecione uma Arte base existente para a Variação.');
      const baseAtual = baseSnap.data() ?? {};
      const dominioBase = Math.max(0, Number(baseAtual.dominio ?? 0) || 0);
      if (!dominioVarianteValido(1, dominioBase)) {
        throw new Error('A Arte base ainda não possui domínio suficiente para uma Variação de domínio 1.');
      }
      nivelAtual = registroAtual ? Math.max(0, Number(registroAtual.dominio ?? 0) || 0) : 0;
    } else {
      nivelAtual = registroAtual ? Math.max(0, Number(registroAtual.dominio ?? 0) || 0) : 0;
      if (registroAtual?.arteId && registroAtual.arteId !== arteCatalogoId) {
        throw new Error('A Arte registrada não corresponde ao catálogo selecionado.');
      }
    }

    const experienciaAtual = Math.max(0, Number(progressoAtual.experienciaAtual ?? 0) || 0);
    let nivelMaximo = 5;
    if (tipoAprendizado === 'variacao') {
      const dominioBaseAtual = Math.max(0, Number(baseSnap.data()?.dominio ?? 0) || 0);
      nivelMaximo = Math.max(0, Math.min(5, dominioBaseAtual - 1));
    }

    const progresso = processarProgressaoTreinamento({
      modalidade: 'artes',
      nivelInicial: nivelAtual,
      nivelMaximo,
      experienciaInicial: experienciaAtual,
      experienciaConquistada: xpConquistada,
      complexidade: typeof dadosSessao.complexidade === 'string' ? dadosSessao.complexidade : 'Comum',
      requisitosPorNivel: dadosSessao.requisitosPorNivel ?? {},
      personagem: personagemAtual,
    });

    const distribuicao = distribuirExperienciaTreinamento({
      experienciaPrincipal: xpConquistada,
      atributosAssociados: Array.isArray(dadosSessao.atributosAssociados) ? dadosSessao.atributosAssociados : [],
    });

    const treinamentoAtual = personagemAtual.treinamento && typeof personagemAtual.treinamento === 'object'
      ? { ...personagemAtual.treinamento } : {};
    const atributosBaseAtual = personagemAtual.atributosBase && typeof personagemAtual.atributosBase === 'object'
      ? { ...personagemAtual.atributosBase } : {};
    const atributosEvolucoes = [];

    for (const adicional of distribuicao.adicionais) {
      const chave = adicional.atributoId;
      const nivelAtributo = Math.max(0, Number(atributosBaseAtual[chave] ?? 0) || 0);
      const xpAtributo = Math.max(0, Number(treinamentoAtual[chave]?.xpAtual ?? 0) || 0);
      const evolucao = aplicarXpTreino(nivelAtributo, xpAtributo, adicional.quantidade);
      treinamentoAtual[chave] = { nivel: evolucao.nivel, xpAtual: evolucao.xpAtual };
      atributosBaseAtual[chave] = evolucao.nivel;
      atributosEvolucoes.push({ atributoId: chave, experiencia: adicional.quantidade, nivelAnterior: nivelAtributo, nivelNovo: evolucao.nivel });
    }

    let artFinalId = artIdExistente;
    let varianteFinalId = varianteIdExistente;
    let adquiriuAgora = false;

    if (tipoAprendizado === 'variacao') {
      if (progresso.novoNivel >= 1) {
        const varianteData = dadosSessao.varianteData && typeof dadosSessao.varianteData === 'object'
          ? dadosSessao.varianteData
          : {};
        if (registroAtual) {
          if (registroAtual.dominio !== progresso.novoNivel) {
            transaction.update(varianteRef, { dominio: progresso.novoNivel, updatedAt: serverTimestamp() });
          }
          varianteFinalId = varianteIdExistente || varianteRef.id;
        } else {
          transaction.set(varianteRef, {
            ...varianteData,
            artId: varianteArtBaseId,
            arteCatalogoId: arteCatalogoId,
            nome: varianteData.nome,
            dominio: progresso.novoNivel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          varianteFinalId = varianteRef.id;
          adquiriuAgora = true;
        }
      }
    } else if (progresso.novoNivel >= 1) {
      if (registroAtual) {
        if (registroAtual.dominio !== progresso.novoNivel) {
          transaction.update(artRef, { dominio: progresso.novoNivel, updatedAt: serverTimestamp() });
        }
        artFinalId = artIdExistente || artRef.id;
      } else {
        const bonusCultivo = calcularBonusCultivoTotal(personagemAtual.cultivoBonus ?? {});
        const primariosTotais = calcularPrimariosTotais(personagemAtual.atributosBase, personagemAtual.atributosExtra, personagemAtual.atributosBonus, bonusCultivo.primarios, personagemAtual.refinoCorporal, personagemAtual.marEspiritualNivel);
        const adicionalAtual = Math.max(0, Number(personagemAtual.artsLimiteAdicional ?? 0) || 0);
        const concedeuEspaco = dadosSessao.mestreConcedeuEspaco === true;
        const limiteProjetado = calcularLimiteArtsFinal(primariosTotais, adicionalAtual + (concedeuEspaco ? 1 : 0));
        const ativas = artsSnap.filter(snap => snap.exists() && snap.data()?.ativa === true).length;

        if (ativas >= limiteProjetado) {
          const artData = dadosSessao.artData && typeof dadosSessao.artData === 'object' ? dadosSessao.artData : {};
          const nucleoId = typeof dadosSessao.nucleoId === 'string' ? dadosSessao.nucleoId.trim() : '';
          if (!nucleoId) throw new Error('Selecione um núcleo para adquirir a Arte.');
          const recompensaId = `${arteCatalogoId}:1:${sessaoId}`;
          const recompensaPendente = {
            recompensaId,
            tipo: 'arte_normal',
            arteCatalogoId,
            nucleoId,
            artData,
            nivelOrigem: 0,
            experienciaDisponivel: experienciaAtual + xpConquistada,
            sessaoOrigemId: sessaoId,
            complexidade: typeof dadosSessao.complexidade === 'string' ? dadosSessao.complexidade : 'Comum',
          };
          transaction.set(progressoRef, {
            modalidade: 'arte',
            conteudoId: arteCatalogoId,
            experienciaAtual: experienciaAtual + xpConquistada,
            recompensaPendente,
            recompensasResgatadas: Array.isArray(progressoAtual.recompensasResgatadas) ? progressoAtual.recompensasResgatadas : [],
            ultimaSessaoId: sessaoId,
            updatedAt: serverTimestamp(),
          });
        } else {
          const nucleoId = typeof dadosSessao.nucleoId === 'string' ? dadosSessao.nucleoId.trim() : '';
          if (!nucleoId) throw new Error('Selecione um núcleo para adquirir a Arte.');
          const artData = dadosSessao.artData && typeof dadosSessao.artData === 'object' ? dadosSessao.artData : {};
          transaction.set(artRef, {
            ...artData,
            origem: artData.origem || 'catalogo',
            arteId: arteCatalogoId,
            nucleoId,
            dominio: progresso.novoNivel,
            ativa: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          artFinalId = artRef.id;
          adquiriuAgora = true;
          if (concedeuEspaco) {
            transaction.update(personagemRef, { artsLimiteAdicional: adicionalAtual + 1, updatedAt: serverTimestamp() });
          }
        }
      }
    }

    const houveRecompensa = tipoAprendizado === 'arte_normal'
      && !registroAtual
      && progresso.novoNivel >= 1
      && (() => {
        const bonusCultivo = calcularBonusCultivoTotal(personagemAtual.cultivoBonus ?? {});
        const primarios = calcularPrimariosTotais(personagemAtual.atributosBase, personagemAtual.atributosExtra, personagemAtual.atributosBonus, bonusCultivo.primarios, personagemAtual.refinoCorporal, personagemAtual.marEspiritualNivel);
        const adicional = Math.max(0, Number(personagemAtual.artsLimiteAdicional ?? 0) || 0);
        const concedeu = dadosSessao.mestreConcedeuEspaco === true;
        const limite = calcularLimiteArtsFinal(primarios, adicional + (concedeu ? 1 : 0));
        const ativas = artsSnapshot?.docs.length
          ? artsSnapshot.docs.filter((item, index) => artsSnap[index]?.exists() && artsSnap[index].data()?.ativa === true).length
          : 0;
        return ativas >= limite;
      })();

    if (!houveRecompensa) {
      const experienciaArmazenada = progresso.nivelMaximoAtingido ? 0 : progresso.experienciaExcedente;
      transaction.set(progressoRef, {
        modalidade: tipoAprendizado === 'variacao' ? 'variacao' : 'arte',
        conteudoId: arteCatalogoId,
        artBaseId: tipoAprendizado === 'variacao' ? varianteArtBaseId : null,
        varianteId: tipoAprendizado === 'variacao' ? varianteFinalId || varianteRef.id : null,
        experienciaAtual: experienciaArmazenada,
        recompensaPendente: null,
        recompensasResgatadas: Array.isArray(progressoAtual.recompensasResgatadas) ? progressoAtual.recompensasResgatadas : [],
        ultimaSessaoId: sessaoId,
        updatedAt: serverTimestamp(),
      });
    }

    transaction.update(personagemRef, {
      treinamento: treinamentoAtual,
      atributosBase: atributosBaseAtual,
      updatedAt: serverTimestamp(),
    });

    const recompensaPendente = houveRecompensa
      ? {
          recompensaId: `${arteCatalogoId}:1:${sessaoId}`,
          tipo: 'arte_normal',
          arteCatalogoId,
        }
      : null;

    const resultado = {
      modalidade: tipoAprendizado === 'variacao' ? 'variacao' : 'arte',
      conteudoId: arteCatalogoId,
      artId: tipoAprendizado === 'variacao' ? varianteFinalId : artFinalId,
      artBaseId: tipoAprendizado === 'variacao' ? varianteArtBaseId : null,
      adquiriuAgora,
      nivelAnterior: progresso.nivelAnterior,
      dominioAnterior: nivelAtual,
      dominioAtual: progresso.novoNivel,
      experienciaAnterior: experienciaAtual,
      experienciaConquistada: xpConquistada,
      experienciaConsumida: houveRecompensa ? 0 : progresso.experienciaConsumida,
      experienciaExcedente: houveRecompensa ? experienciaAtual + xpConquistada : progresso.experienciaExcedente,
      experienciaAtual: houveRecompensa ? experienciaAtual + xpConquistada : (progresso.nivelMaximoAtingido ? 0 : progresso.experienciaExcedente),
      nivelMaximoAtingido: tipoAprendizado === 'variacao' ? progresso.nivelMaximoAtingido : progresso.nivelMaximoAtingido,
      evolucoes: progresso.progressoes,
      atributos: atributosEvolucoes,
      requisitosImpeditivos: progresso.requisitosImpeditivos,
      recompensaPendente,
      rolagemPrincipal: dadosSessao.rolagemPrincipal ?? null,
      obstaculo: dadosSessao.obstaculo ?? null,
      tier: dadosSessao.tier ?? null,
      duracao: dadosSessao.duracao ?? null,
    };

    transaction.set(sessaoRef, {
      personagemId,
      modalidade: tipoAprendizado === 'variacao' ? 'variacao' : 'arte',
      objetivoId: arteCatalogoId,
      sessaoId,
      aplicada: true,
      resultado,
      aplicadaEm: serverTimestamp(),
    });

    return { idempotente: false, sessaoId, resultado, artId: tipoAprendizado === 'variacao' ? varianteFinalId : artFinalId };
  });
};
export const concluirTreinamentoAptidaoTransacional = async (personagemId, dadosSessao = {}) => {
  const sessaoId = typeof dadosSessao.sessaoId === 'string' ? dadosSessao.sessaoId.trim() : '';
  const aptidaoCatalogoId = typeof dadosSessao.aptidaoCatalogoId === 'string' ? dadosSessao.aptidaoCatalogoId.trim() : '';
  if (!personagemId || !sessaoId || !aptidaoCatalogoId) throw new Error('Dados da sessão de treinamento de Aptidão inválidos.');

  const xpConquistada = Number(dadosSessao.xpConquistada);
  if (!Number.isFinite(xpConquistada) || xpConquistada < 0) throw new Error('Experiência conquistada da Aptidão inválida.');

  const progressoId = `aptidao__${idSeguroTreinamento(aptidaoCatalogoId)}`;
  const aptidaoIdExistente = typeof dadosSessao.aptidaoIdExistente === 'string' ? dadosSessao.aptidaoIdExistente.trim() : '';
  const aptidaoIdNovo = `aptidao_catalogo__${idSeguroTreinamento(aptidaoCatalogoId)}`;

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemId);
    const sessaoRef = doc(db, 'personagens', personagemId, 'sessoesTreinamento', sessaoId);
    const progressoRef = doc(db, 'personagens', personagemId, 'progressoTreinamento', progressoId);
    const aptidaoRef = doc(db, 'personagens', personagemId, 'aptidoesAdquiridas', aptidaoIdExistente || aptidaoIdNovo);

    const [personagemSnap, sessaoSnap, progressoSnap, aptidaoSnap] = await Promise.all([
      transaction.get(personagemRef),
      transaction.get(sessaoRef),
      transaction.get(progressoRef),
      transaction.get(aptidaoRef),
    ]);

    if (sessaoSnap.exists() && sessaoSnap.data()?.aplicada === true) {
      const sessaoExistente = sessaoSnap.data();
      return { idempotente: true, sessaoId, resultado: sessaoExistente.resultado ?? null, aptidaoId: aptidaoCatalogoId };
    }

    if (!personagemSnap.exists()) throw new Error('Personagem não encontrado.');

    const progressoAtual = progressoSnap.exists() ? progressoSnap.data() ?? {} : {};
    const aptidaoAtual = aptidaoSnap.exists() ? aptidaoSnap.data() ?? {} : null;
    const nivelAtual = aptidaoAtual ? Math.max(0, Number(aptidaoAtual.nivel ?? 0) || 0) : 0;
    const experienciaAtual = Math.max(0, Number(progressoAtual.experienciaAtual ?? 0) || 0);

    if (progressoAtual.recompensaPendente && typeof progressoAtual.recompensaPendente === 'object') {
      throw new Error('Você possui uma recompensa de treinamento pendente. Resgate-a antes de continuar treinando esta Aptidão.');
    }

    const nivelMaximo = Number.isFinite(Number(dadosSessao.nivelMaximo))
      ? Number(dadosSessao.nivelMaximo)
      : null;
    const progressaoNiveis = Array.isArray(dadosSessao.niveisValidos)
      ? dadosSessao.niveisValidos.map(nivel => ({ nivel }))
      : null;
    const complexidade = typeof dadosSessao.complexidade === 'string'
      ? dadosSessao.complexidade
      : 'Comum';

    const recompensa = calcularRecompensaPendenteAptidao({
      nivelAtual,
      nivelMaximo,
      progressaoNiveis,
      experienciaAcumulada: experienciaAtual,
      experienciaConquistada: xpConquistada,
      complexidade,
    });

    const recompensaPendente = recompensa.recompensaPendente
      ? {
          recompensaId: `${aptidaoCatalogoId}:${recompensa.proximoNivel}:${sessaoId}`,
          aptidaoCatalogoId,
          nivelOrigem: nivelAtual,
          proximoNivel: recompensa.proximoNivel,
          experienciaDisponivel: recompensa.experienciaAcumulada,
          sessaoOrigemId: sessaoId,
          complexidade,
          nivelMaximo: recompensa.nivelMaximo,
          progressaoNiveis,
          requisitosPorNivel: dadosSessao.requisitosPorNivel ?? {},
        }
      : null;

    transaction.set(progressoRef, {
      modalidade: 'aptidao',
      conteudoId: aptidaoCatalogoId,
      experienciaAtual: recompensa.experienciaPreservada,
      recompensaPendente,
      recompensasResgatadas: Array.isArray(progressoAtual.recompensasResgatadas)
        ? progressoAtual.recompensasResgatadas
        : [],
      ultimaSessaoId: sessaoId,
      updatedAt: serverTimestamp(),
    });

    const resultado = {
      modalidade: 'aptidao',
      conteudoId: aptidaoCatalogoId,
      aptidaoId: aptidaoCatalogoId,
      adquiriuAgora: false,
      nivelAnterior: nivelAtual,
      nivelAtual,
      tipoTreinamento: nivelAtual === 0 ? 'aprendizado' : 'aprimoramento',
      experienciaAnterior: experienciaAtual,
      experienciaConquistada: xpConquistada,
      experienciaConsumida: 0,
      experienciaExcedente: recompensa.experienciaPreservada,
      experienciaAtual: recompensa.experienciaPreservada,
      evolucoes: [],
      requisitosImpeditivos: [],
      recompensaPendente: recompensaPendente
        ? {
            recompensaId: recompensaPendente.recompensaId,
            aptidaoCatalogoId,
            nivelOrigem: nivelAtual,
            proximoNivel: recompensa.proximoNivel,
          }
        : null,
      beneficiosDesbloqueados: dadosSessao.beneficiosDesbloqueados ?? [],
      rolagemPrincipal: dadosSessao.rolagemPrincipal ?? null,
      obstaculo: dadosSessao.obstaculo ?? null,
      tier: dadosSessao.tier ?? null,
      duracao: dadosSessao.duracao ?? null,
    };

    transaction.set(sessaoRef, {
      personagemId,
      sessaoId,
      modalidade: 'aptidao',
      objetivoId: aptidaoCatalogoId,
      nomeObjetivo: dadosSessao.nomeObjetivo ?? aptidaoCatalogoId,
      tipoTreinamento: 'atributo',
      aplicada: true,
      resultado,
      aplicadaEm: serverTimestamp(),
    });

    return { idempotente: false, sessaoId, resultado, aptidaoId: aptidaoCatalogoId };
  });
};

export const resetAptidaoTransacional = async (personagemId, aptidaoId, sessaoId = '') => {
  if (!personagemId || !aptidaoId) throw new Error('Dados do reset de Aptidão inválidos.');

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemId);
    const aptidaoRef = doc(db, 'personagens', personagemId, 'aptidoesAdquiridas', aptidaoId);
    const progressoRef = doc(db, 'personagens', personagemId, 'progressoTreinamento', `aptidao__${idSeguroTreinamento(aptidaoId)}`);

    const [personagemSnap, aptidaoSnap, progressoSnap] = await Promise.all([
      transaction.get(personagemRef),
      transaction.get(aptidaoRef),
      transaction.get(progressoRef),
    ]);

    if (!personagemSnap.exists()) throw new Error('Personagem não encontrado.');
    if (!aptidaoSnap.exists()) return { resetado: false, motivo: 'registro-inexistente' };

    transaction.update(aptidaoRef, {
      nivel: 0,
      origemNiveis: [],
      updatedAt: serverTimestamp(),
    });

    if (progressoSnap.exists()) {
      transaction.update(progressoRef, {
        ultimaSessaoId: sessaoId || progressoSnap.data()?.ultimaSessaoId || '',
        updatedAt: serverTimestamp(),
      });
    }

    return {
      resetado: true,
      nivelAnterior: Math.max(0, Number(aptidaoSnap.data()?.nivel ?? 0) || 0),
      nivelNovo: 0,
      pontosReembolsados: 0,
      niveisRemovidosPorPontos: 0,
      origemReorganizada: [],
    };
  });
};

export const removerAptidaoTransacional = async (personagemId, aptidaoId) => {
  if (!personagemId || !aptidaoId) throw new Error('Dados da remoção de Aptidão inválidos.');

  return runTransaction(db, async transaction => {
    const aptidaoRef = doc(db, 'personagens', personagemId, 'aptidoesAdquiridas', aptidaoId);
    const progressoRef = doc(db, 'personagens', personagemId, 'progressoTreinamento', `aptidao__${idSeguroTreinamento(aptidaoId)}`);

    const [aptidaoSnap, progressoSnap] = await Promise.all([
      transaction.get(aptidaoRef),
      transaction.get(progressoRef),
    ]);

    if (!aptidaoSnap.exists()) return { removida: false, motivo: 'registro-inexistente' };

    transaction.delete(aptidaoRef);
    if (progressoSnap.exists()) transaction.delete(progressoRef);

    return {
      removida: true,
      nivelAnterior: Math.max(0, Number(aptidaoSnap.data()?.nivel ?? 0) || 0),
      progressoRemovido: progressoSnap.exists(),
    };
  });
};

export const getProgressoTreinamento = personagemId =>
  getSubcolecaoItems('personagens', personagemId, 'progressoTreinamento');

export const getSessoesTreinamentoPaginadas = async (personagemId, { limite = 20, cursor = null } = {}) => {
  if (!personagemId) return { itens: [], cursor: null, temMais: false };

  const ref = collection(db, 'personagens', personagemId, 'sessoesTreinamento');
  const restricoes = [orderBy('aplicadaEm', 'desc')];
  if (cursor) restricoes.push(startAfter(cursor));
  restricoes.push(limit(limite + 1));

  const snapshot = await getDocs(query(ref, ...restricoes));
  const docs = snapshot.docs;
  const temMais = docs.length > limite;
  const pagina = temMais ? docs.slice(0, limite) : docs;

  return {
    itens: pagina.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() })),
    cursor: pagina.length ? pagina[pagina.length - 1] : null,
    temMais,
  };
};

export const concluirTreinamentoAtributoTransacional = async (personagemId, dadosSessao = {}) => {
  const sessaoId = typeof dadosSessao.sessaoId === 'string' ? dadosSessao.sessaoId.trim() : '';
  const atributoId = typeof dadosSessao.atributoId === 'string' ? dadosSessao.atributoId.trim() : '';
  const atributosValidos = new Set(['forca', 'vitalidade', 'agilidade', 'inteligencia', 'percepcao', 'sorte']);
  if (!personagemId || !sessaoId || !atributosValidos.has(atributoId)) {
    throw new Error('Dados da sessão de treinamento de Atributo inválidos.');
  }

  const xpConquistada = Number(dadosSessao.xpConquistada);
  if (!Number.isFinite(xpConquistada) || xpConquistada < 0) {
    throw new Error('Experiência conquistada do atributo inválida.');
  }

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemId);
    const sessaoRef = doc(db, 'personagens', personagemId, 'sessoesTreinamento', sessaoId);
    const [personagemSnap, sessaoSnap] = await Promise.all([
      transaction.get(personagemRef), transaction.get(sessaoRef),
    ]);

    if (sessaoSnap.exists() && sessaoSnap.data()?.aplicada === true) {
      const existente = sessaoSnap.data();
      return { idempotente: true, sessaoId, resultado: existente.resultado ?? null };
    }
    if (!personagemSnap.exists()) throw new Error('Personagem não encontrado.');

    const atual = personagemSnap.data() ?? {};
    const atributosBase = atual.atributosBase && typeof atual.atributosBase === 'object' ? { ...atual.atributosBase } : {};
    const treinamentoAtual = atual.treinamento && typeof atual.treinamento === 'object' ? { ...atual.treinamento } : {};
    const nivelAnterior = Math.max(0, Number(dadosSessao.nivelAnterior ?? atributosBase[atributoId] ?? 0) || 0);
    const xpAnterior = Math.max(0, Number(dadosSessao.xpAnterior ?? treinamentoAtual[atributoId]?.xpAtual ?? 0) || 0);
    const evolucao = aplicarXpTreino(nivelAnterior, xpAnterior, xpConquistada);

    atributosBase[atributoId] = evolucao.nivel;
    treinamentoAtual[atributoId] = { nivel: evolucao.nivel, xpAtual: evolucao.xpAtual };

    transaction.update(personagemRef, {
      atributosBase,
      treinamento: treinamentoAtual,
      updatedAt: serverTimestamp(),
    });

    const resultado = {
      modalidade: 'atributo',
      atributoId,
      nomeObjetivo: dadosSessao.nomeObjetivo ?? atributoId,
      tipoTreinamento: 'atributo',
      nivelAnterior,
      nivelAtual: evolucao.nivel,
      niveisEvoluidos: Math.max(0, evolucao.nivel - nivelAnterior),
      experienciaAnterior: xpAnterior,
      experienciaAcumulada: evolucao.xpAtual,
      experienciaConquistada: xpConquistada,
      xpBruto: dadosSessao.xpBruto ?? null,
      xpFinal: xpConquistada,
      rolagemPrincipal: dadosSessao.rolagemPrincipal ?? null,
      bonusSorte: dadosSessao.bonusSorte ?? 0,
      bonusMestre: dadosSessao.bonusMestre ?? 0,
      obstaculo: dadosSessao.obstaculo ?? null,
      diferenca: dadosSessao.diferenca ?? null,
      tier: dadosSessao.tier ?? null,
      dadoXp: dadosSessao.dadoXp ?? null,
      rolagensXp: Array.isArray(dadosSessao.rolagensXp) ? dadosSessao.rolagensXp : [],
      duracao: dadosSessao.duracao ?? null,
      recompensasAdicionais: [],
      beneficiosDesbloqueados: [],
      requisitosImpeditivos: [],
    };

    transaction.set(sessaoRef, {
      personagemId,
      sessaoId,
      modalidade: 'atributo',
      objetivoId: atributoId,
      nomeObjetivo: dadosSessao.nomeObjetivo ?? atributoId,
      tipoTreinamento: 'atributo',
      aplicada: true,
      resultado,
      aplicadaEm: serverTimestamp(),
    });

    return { idempotente: false, sessaoId, resultado };
  });
};

export const publicarResultadoTreinamentoNoChat = async (personagemId, campanhaId, sessaoId, mensagem) => {
  if (!personagemId || !campanhaId || !sessaoId) {
    return { publicada: false, motivo: 'parametros-invalidos' };
  }

  const personagemSeguro = String(personagemId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const sessaoSegura = String(sessaoId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const mensagemId = `treinamento_${personagemSeguro}_${sessaoSegura}`;

  return runTransaction(db, async transaction => {
    const sessaoRef = doc(db, 'personagens', personagemId, 'sessoesTreinamento', sessaoId);
    const mensagemRef = doc(db, 'rmCampanhas', campanhaId, 'chatMensagens', mensagemId);
    const [sessaoSnap, mensagemSnap] = await Promise.all([
      transaction.get(sessaoRef),
      transaction.get(mensagemRef),
    ]);

    if (mensagemSnap.exists()) return { publicada: true, idempotente: true, mensagemId };
    if (!sessaoSnap.exists() || sessaoSnap.data()?.aplicada !== true) {
      return { publicada: false, motivo: 'sessao-nao-aplicada' };
    }

    const resultadoPersistido = sessaoSnap.data()?.resultado ?? null;
    if (!resultadoPersistido) return { publicada: false, motivo: 'resultado-invalido' };

    transaction.set(mensagemRef, {
      ...mensagem,
      personagemId,
      sessaoId,
      tipo: 'treinamento',
      treinamento: {
        ...(mensagem?.treinamento ?? {}),
        sessaoId,
        personagemId,
        resultadoPersistido,
      },
      createdAt: serverTimestamp(),
    });
    transaction.update(sessaoRef, {
      chatPublicacao: {
        campanhaId,
        mensagemId,
        publicadaEm: serverTimestamp(),
      },
    });

    return { publicada: true, idempotente: false, mensagemId, resultadoPersistido };
  });
};
