import {
  collection,
  doc,
  getDocsFromServer,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from 'service/firebase';
import {
  calcularBonusCultivoTotal,
  calcularPrimariosTotais,
} from 'common/utils/formulas';
import {
  calcularCustoEvolucaoAptidao,
  validarPontosRecompensaAptidao,
  validarRequisitosTreinamento,
} from 'common/utils/treinamento';

const inteiroNaoNegativo = valor => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? Math.max(0, Math.trunc(numero)) : 0;
};

const idSeguro = valor => typeof valor === 'string' && valor.trim()
  ? valor.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
  : '';

const origemNiveisNormalizada = origem => {
  if (!origem || typeof origem !== 'object' || Array.isArray(origem)) return {};
  return { ...origem };
};

export const resgatarRecompensaAptidaoTransacional = async ({
  personagemId,
  aptidaoCatalogoId,
  aptidaoIdExistente = '',
  recompensaId,
  mestreConcedeuPonto = false,
} = {}) => {
  const personagemSeguro = typeof personagemId === 'string' ? personagemId.trim() : '';
  const aptidaoCatalogoSegura = typeof aptidaoCatalogoId === 'string' ? aptidaoCatalogoId.trim() : '';
  const recompensaSegura = typeof recompensaId === 'string' ? recompensaId.trim() : '';

  if (!personagemSeguro || !aptidaoCatalogoSegura || !recompensaSegura) {
    throw new Error('Dados do resgate de recompensa de Aptidão inválidos.');
  }

  const aptidoesSnapshot = await getDocsFromServer(
    collection(db, 'personagens', personagemSeguro, 'aptidoesAdquiridas'),
  );
  const adquiridasConhecidas = aptidoesSnapshot.docs.map(docSnapshot => ({
    id: docSnapshot.id,
    ...docSnapshot.data(),
  }));

  const registroInformado = typeof aptidaoIdExistente === 'string'
    ? aptidaoIdExistente.trim()
    : '';
  const registroCatalogo = acquired => acquired.find(item => item.id === aptidaoCatalogoSegura)?.id;
  const registroLegado = acquired => acquired.find(item => {
    if (item.arteId) return false;
    return item.id === registroInformado;
  })?.id;
  const registroConhecido = registroCatalogo(adquiridasConhecidas)
    || registroLegado(adquiridasConhecidas)
    || registroInformado
    || aptidaoCatalogoSegura;

  const progressoId = `aptidao__${idSeguro(aptidaoCatalogoSegura)}`;
  const recompensaIdInvalida = 'recompensa-inexistente-ou-antiga';

  return runTransaction(db, async transaction => {
    const personagemRef = doc(db, 'personagens', personagemSeguro);
    const progressoRef = doc(db, 'personagens', personagemSeguro, 'progressoTreinamento', progressoId);
    const aptidaoRef = doc(db, 'personagens', personagemSeguro, 'aptidoesAdquiridas', registroConhecido);

    const refsConhecidas = adquiridasConhecidas.map(item => ({
      item,
      ref: doc(db, 'personagens', personagemSeguro, 'aptidoesAdquiridas', item.id),
    }));

    const [personagemSnap, progressoSnap, aptidaoSnap, ...aptidoesSnapshots] = await Promise.all([
      transaction.get(personagemRef),
      transaction.get(progressoRef),
      transaction.get(aptidaoRef),
      ...refsConhecidas.map(({ ref }) => transaction.get(ref)),
    ]);

    if (!personagemSnap.exists()) throw new Error('Personagem não encontrado.');
    if (!progressoSnap.exists()) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        motivoBloqueio: recompensaIdInvalida,
      };
    }

    const personagemAtual = personagemSnap.data() ?? {};
    const progressoAtual = progressoSnap.data() ?? {};
    const recompensaPendente = progressoAtual.recompensaPendente;

    if (!recompensaPendente
      || typeof recompensaPendente !== 'object'
      || recompensaPendente.recompensaId !== recompensaSegura
      || recompensaPendente.aptidaoCatalogoId !== aptidaoCatalogoSegura) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        motivoBloqueio: recompensaIdInvalida,
      };
    }

    const recompensasResgatadas = Array.isArray(progressoAtual.recompensasResgatadas)
      ? progressoAtual.recompensasResgatadas
      : [];

    if (recompensasResgatadas.includes(recompensaSegura)) {
      return {
        resgateAplicado: false,
        idempotente: true,
        recompensaId: recompensaSegura,
        motivoBloqueio: 'recompensa-ja-resgatada',
      };
    }

    const aptidaoAtual = aptidaoSnap.exists() ? aptidaoSnap.data() ?? {} : null;
    const nivelAnterior = aptidaoAtual
      ? inteiroNaoNegativo(aptidaoAtual.nivel)
      : inteiroNaoNegativo(recompensaPendente.nivelOrigem);

    if (nivelAnterior !== inteiroNaoNegativo(recompensaPendente.nivelOrigem)) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        nivelAnterior,
        motivoBloqueio: 'conflito-nivel-oficial',
      };
    }

    const proximoNivel = inteiroNaoNegativo(recompensaPendente.proximoNivel);
    if (proximoNivel !== nivelAnterior + 1) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        motivoBloqueio: 'proximo-nivel-invalido',
      };
    }

    const nivelMaximo = inteiroNaoNegativo(recompensaPendente.nivelMaximo);
    if (proximoNivel > nivelMaximo) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        motivoBloqueio: 'nivel-maximo-alcancado',
      };
    }

    const requisitosPorNivel = recompensaPendente.requisitosPorNivel;
    const requisitoDoNivel = requisitosPorNivel && typeof requisitosPorNivel === 'object'
      ? requisitosPorNivel[proximoNivel]
      : recompensaPendente.requisitos;

    if (requisitoDoNivel) {
      const validacaoRequisitos = validarRequisitosTreinamento(requisitoDoNivel, personagemAtual);
      if (!validacaoRequisitos.atendidos) {
        return {
          resgateAplicado: false,
          idempotente: false,
          recompensaId: recompensaSegura,
          motivoBloqueio: 'requisitos-nao-atendidos',
        };
      }
    }

    const adquiridasAtuais = refsConhecidas.map(({ item }, indice) => {
      const data = aptidoesSnapshots[indice].exists()
        ? aptidoesSnapshots[indice].data() ?? {}
        : item;
      return { id: item.id, ...data };
    });

    const bonusCultivo = calcularBonusCultivoTotal(personagemAtual.cultivoBonus ?? {});
    const primariosTotais = calcularPrimariosTotais(
      personagemAtual.atributosBase,
      personagemAtual.atributosExtra,
      personagemAtual.atributosBonus,
      bonusCultivo.primarios,
      personagemAtual.refinoCorporal,
      personagemAtual.marEspiritualNivel,
    );

    const ganhasAntes = inteiroNaoNegativo(personagemAtual.aptidoesGanhas);
    const validacaoPontos = validarPontosRecompensaAptidao({
      adquiridas: adquiridasAtuais,
      atributosBase: personagemAtual.atributosBase,
      atributosExtra: personagemAtual.atributosExtra,
      atributosBonus: personagemAtual.atributosBonus,
      bonusCultivoPrimarios: bonusCultivo.primarios,
      refinoCorporal: personagemAtual.refinoCorporal,
      marEspiritualNivel: personagemAtual.marEspiritualNivel,
      aptidoesGanhas: ganhasAntes,
      recompensaPendente: true,
      mestreConcedeuPonto: Boolean(mestreConcedeuPonto),
    });

    if (!validacaoPontos.resgatePermitido) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        nivelAnterior,
        nivelResultante: nivelAnterior,
        experienciaConsumida: 0,
        experienciaRestante: inteiroNaoNegativo(progressoAtual.experienciaAtual),
        ganhasAnterior: ganhasAntes,
        ganhasResultante: ganhasAntes,
        atualAnterior: validacaoPontos.atualAntes,
        atualResultante: validacaoPontos.atualAntes,
        maximoAnterior: validacaoPontos.maximoAntes,
        maximoResultante: validacaoPontos.maximoAntes,
        motivoBloqueio: validacaoPontos.motivoBloqueio,
        recompensaPermanecePendente: true,
        maximoProjetado: primariosTotais,
      };
    }

    const experienciaDisponivel = inteiroNaoNegativo(
      recompensaPendente.experienciaDisponivel
      ?? progressoAtual.experienciaAtual
      ?? 0,
    );
    const complexidade = typeof recompensaPendente.complexidade === 'string'
      ? recompensaPendente.complexidade
      : 'Comum';
    const custo = calcularCustoEvolucaoAptidao(nivelAnterior, complexidade);

    if (experienciaDisponivel < custo) {
      return {
        resgateAplicado: false,
        idempotente: false,
        recompensaId: recompensaSegura,
        motivoBloqueio: 'experiencia-insuficiente',
        recompensaPermanecePendente: true,
      };
    }

    const experienciaRestante = experienciaDisponivel - custo;
    const origemAnterior = origemNiveisNormalizada(aptidaoAtual?.origemNiveis);
    const origemAtualizada = {
      ...origemAnterior,
      [proximoNivel]: 'pontos',
    };

    if (aptidaoAtual) {
      transaction.update(aptidaoRef, {
        nivel: proximoNivel,
        origemNiveis: origemAtualizada,
        updatedAt: serverTimestamp(),
      });
    } else {
      transaction.set(aptidaoRef, {
        nivel: proximoNivel,
        origemNiveis: origemAtualizada,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (mestreConcedeuPonto) {
      transaction.update(personagemRef, {
        aptidoesGanhas: validacaoPontos.ganhasProjetado,
        updatedAt: serverTimestamp(),
      });
    }

    const novaRecompensa = experienciaRestante > 0
      ? {
          recompensaId: `${aptidaoCatalogoSegura}:${proximoNivel + 1}:${recompensaPendente.sessaoOrigemId || 'sem-sessao'}`,
          aptidaoCatalogoId: aptidaoCatalogoSegura,
          nivelOrigem: proximoNivel,
          proximoNivel: proximoNivel + 1,
          experienciaDisponivel: experienciaRestante,
          sessaoOrigemId: recompensaPendente.sessaoOrigemId || null,
          complexidade,
          nivelMaximo,
          progressaoNiveis: recompensaPendente.progressaoNiveis ?? null,
          requisitosPorNivel,
        }
      : null;

    transaction.update(progressoRef, {
      modalidade: 'aptidao',
      conteudoId: aptidaoCatalogoSegura,
      experienciaAtual: experienciaRestante,
      recompensaPendente: experienciaRestante >= calcularCustoEvolucaoAptidao(proximoNivel, complexidade)
        && proximoNivel < nivelMaximo
        ? novaRecompensa
        : null,
      recompensasResgatadas: [...recompensasResgatadas, recompensaSegura],
      ultimaRecompensaResgatadaId: recompensaSegura,
      updatedAt: serverTimestamp(),
    });

    return {
      resgateAplicado: true,
      idempotente: false,
      recompensaId: recompensaSegura,
      nivelAnterior,
      nivelResultante: proximoNivel,
      experienciaConsumida: custo,
      experienciaRestante,
      ganhasAnterior: ganhasAntes,
      ganhasResultante: validacaoPontos.ganhasProjetado,
      atualAnterior: validacaoPontos.atualAntes,
      atualResultante: validacaoPontos.atualProjetado,
      maximoAnterior: validacaoPontos.maximoAntes,
      maximoResultante: validacaoPontos.maximoProjetado,
      existeNovaRecompensaPendente: Boolean(novaRecompensa
        && proximoNivel < nivelMaximo
        && experienciaRestante >= calcularCustoEvolucaoAptidao(proximoNivel, complexidade)),
      recompensaPermanecePendente: false,
    };
  });
};

export default resgatarRecompensaAptidaoTransacional;
