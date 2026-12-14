import {
  collection,
  doc,
  getDocs,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from 'service/firebase';
import {
  calcularBonusCultivoTotal,
  calcularLimiteArtsFinal,
  calcularPrimariosTotais,
} from 'common/utils/formulas';

const inteiroNaoNegativo = valor => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? Math.max(0, Math.trunc(numero)) : 0;
};

const idSeguro = valor => typeof valor === 'string' && valor.trim()
  ? valor.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
  : '';

export const resgatarRecompensaArteTransacional = async ({
  personagemId,
  arteCatalogoId,
  recompensaId,
  mestreConcedeuEspaco = false,
} = {}) => {
  const personagemSeguro = typeof personagemId === 'string' ? personagemId.trim() : '';
  const arteSegura = typeof arteCatalogoId === 'string' ? arteCatalogoId.trim() : '';
  const recompensaSegura = typeof recompensaId === 'string' ? recompensaId.trim() : '';

  if (!personagemSeguro || !arteSegura || !recompensaSegura) {
    throw new Error('Dados do resgate de recompensa de Arte inválidos.');
  }

  const progressoId = `arte__${idSeguro(arteSegura)}`;
  const artSnapshot = await getDocs(collection(db, 'personagens', personagemSeguro, 'arts'));
  const artsConhecidas = artSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemSeguro);
    const progressoRef = doc(db, 'personagens', personagemSeguro, 'progressoTreinamento', progressoId);
    const [personagemSnap, progressoSnap] = await Promise.all([
      transaction.get(personagemRef),
      transaction.get(progressoRef),
    ]);

    if (!personagemSnap.exists() || !progressoSnap.exists()) {
      return { resgateAplicado: false, idempotente: false, motivoBloqueio: 'recompensa-inexistente-ou-antiga' };
    }

    const personagemAtual = personagemSnap.data() ?? {};
    const progressoAtual = progressoSnap.data() ?? {};
    const recompensa = progressoAtual.recompensaPendente;

    if (!recompensa
      || typeof recompensa !== 'object'
      || recompensa.recompensaId !== recompensaSegura
      || recompensa.tipo !== 'arte_normal'
      || recompensa.arteCatalogoId !== arteSegura) {
      return { resgateAplicado: false, idempotente: false, motivoBloqueio: 'recompensa-inexistente-ou-antiga' };
    }

    const recompensasResgatadas = Array.isArray(progressoAtual.recompensasResgatadas)
      ? progressoAtual.recompensasResgatadas
      : [];
    if (recompensasResgatadas.includes(recompensaSegura)) {
      return { resgateAplicado: false, idempotente: true, motivoBloqueio: 'recompensa-ja-resgatada' };
    }

    const nucleoId = typeof recompensa.nucleoId === 'string' ? recompensa.nucleoId.trim() : '';
    if (!nucleoId) {
      return { resgateAplicado: false, idempotente: false, motivoBloqueio: 'nucleo-indisponivel', recompensaPermanecePendente: true };
    }

    const nucleoRef = doc(db, 'personagens', personagemSeguro, 'nucleos', nucleoId);
    const nucleoSnap = await transaction.get(nucleoRef);
    if (!nucleoSnap.exists()) {
      return { resgateAplicado: false, idempotente: false, motivoBloqueio: 'nucleo-indisponivel', recompensaPermanecePendente: true };
    }

    const bonusCultivo = calcularBonusCultivoTotal(personagemAtual.cultivoBonus ?? {});
    const primariosTotais = calcularPrimariosTotais(
      personagemAtual.atributosBase,
      personagemAtual.atributosExtra,
      personagemAtual.atributosBonus,
      bonusCultivo.primarios,
      personagemAtual.refinoCorporal,
      personagemAtual.marEspiritualNivel,
    );
    const adicionalAtual = inteiroNaoNegativo(personagemAtual.artsLimiteAdicional);
    const limiteSemConcessao = calcularLimiteArtsFinal(primariosTotais, adicionalAtual);

    const artRefs = artsConhecidas.map(art => doc(db, 'personagens', personagemSeguro, 'arts', art.id));
    const artsSnapshots = await Promise.all(artRefs.map(ref => transaction.get(ref)));
    const ativas = artsSnapshots.filter(snap => snap.exists() && snap.data()?.ativa === true).length;

    const adicionalProjetado = adicionalAtual + (mestreConcedeuEspaco ? 1 : 0);
    const limiteFinal = calcularLimiteArtsFinal(primariosTotais, adicionalProjetado);

    if (ativas >= limiteFinal) {
      return {
        resgateAplicado: false,
        idempotente: false,
        motivoBloqueio: 'limite-artes-sem-capacidade',
        recompensaPermanecePendente: true,
        limiteAtual: limiteSemConcessao,
        artsAtivas: ativas,
      };
    }

    const artIdNovo = `arte_catalogo__${idSeguro(arteSegura)}`;
    const artRef = doc(db, 'personagens', personagemSeguro, 'arts', artIdNovo);
    const artData = recompensa.artData && typeof recompensa.artData === 'object'
      ? recompensa.artData
      : {};

    transaction.set(artRef, {
      ...artData,
      origem: 'catalogo',
      arteId: arteSegura,
      nucleoId,
      dominio: 1,
      ativa: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const camposPersonagem = { updatedAt: serverTimestamp() };
    if (mestreConcedeuEspaco) {
      camposPersonagem.artsLimiteAdicional = adicionalProjetado;
    }
    transaction.update(personagemRef, camposPersonagem);

    transaction.update(progressoRef, {
      experienciaAtual: 0,
      recompensaPendente: null,
      recompensasResgatadas: [...recompensasResgatadas, recompensaSegura],
      ultimaRecompensaResgatadaId: recompensaSegura,
      updatedAt: serverTimestamp(),
    });

    return {
      resgateAplicado: true,
      idempotente: false,
      recompensaId: recompensaSegura,
      artId: artIdNovo,
      limiteAtual: limiteFinal,
      artsAtivas: ativas + 1,
      artsLimiteAdicional: mestreConcedeuEspaco ? adicionalProjetado : adicionalAtual,
    };
  });
};
