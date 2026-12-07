export const criarIdMensagemTreinamento = (personagemId, sessaoId) => {
  const personagemSeguro = String(personagemId || 'personagem').replace(/[^a-zA-Z0-9_-]/g, '_');
  const sessaoSegura = String(sessaoId || 'sessao').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `treinamento_${personagemSeguro}_${sessaoSegura}`;
};

export const resumirResultadoTreinamento = ({ modalidade = null, nomeObjetivo = null, resultado = {} } = {}) => {
  const nome = nomeObjetivo || resultado.nomeObjetivo || 'Objetivo não registrado';
  const modalidadeNome = modalidade === 'atributo' ? 'Atributo' : modalidade === 'arte' ? 'Arte' : modalidade === 'aptidao' ? 'Aptidão' : 'Treinamento';
  const resultadoNome = resultado.tier ? ` — ${resultado.tier}` : '';
  const experiencia = Number.isFinite(Number(resultado.experienciaConquistada ?? resultado.xpGanho))
    ? `${Number(resultado.experienciaConquistada ?? resultado.xpGanho)} EXP`
    : 'EXP não registrada';
  return `⚔ Treinamento de ${modalidadeNome}: ${nome}${resultadoNome} — ${experiencia}`;
};

export const criarMensagemTreinamento = ({
  personagemId,
  autorId,
  autorNome,
  autorAvatar = null,
  sessaoId,
  modalidade,
  nomeObjetivo,
  imagemConteudo = null,
  tipoTreinamento,
  duracao,
  resultado = {},
} = {}) => {
  const resultadoSeguro = resultado && typeof resultado === 'object' ? resultado : {};
  const dadosTreinamento = {
    sessaoId: sessaoId || null,
    personagemId: personagemId || null,
    modalidade: modalidade || null,
    nomeObjetivo: nomeObjetivo || resultadoSeguro.nomeObjetivo || 'Objetivo não registrado',
    imagemConteudo: resultadoSeguro.imagemConteudo ?? imagemConteudo,
    tipoTreinamento: tipoTreinamento || resultadoSeguro.tipoTreinamento || null,
    duracao: duracao ?? resultadoSeguro.duracao ?? null,
    rolagemPrincipal: resultadoSeguro.rolagemPrincipal ?? resultadoSeguro.rolagem ?? null,
    bonusSorte: resultadoSeguro.bonusSorte ?? null,
    bonusMestre: resultadoSeguro.bonusMestre ?? null,
    obstaculo: resultadoSeguro.obstaculo ?? null,
    diferenca: resultadoSeguro.diferenca ?? null,
    tier: resultadoSeguro.tier ?? null,
    dadoXp: resultadoSeguro.dadoXp ?? null,
    rolagensXp: Array.isArray(resultadoSeguro.rolagensXp) ? resultadoSeguro.rolagensXp : [],
    xpBruto: resultadoSeguro.xpBruto ?? null,
    experienciaConquistada: resultadoSeguro.experienciaConquistada ?? resultadoSeguro.xpGanho ?? null,
    experienciaExcedente: resultadoSeguro.experienciaExcedente ?? null,
    nivelAnterior: resultadoSeguro.nivelAnterior ?? resultadoSeguro.dominioAnterior ?? null,
    nivelAtual: resultadoSeguro.nivelAtual ?? resultadoSeguro.dominioAtual ?? null,
    nivelMaximoAtingido: resultadoSeguro.nivelMaximoAtingido ?? false,
    evolucoes: Array.isArray(resultadoSeguro.evolucoes) ? resultadoSeguro.evolucoes : [],
    recompensasAdicionais: Array.isArray(resultadoSeguro.atributos)
      ? resultadoSeguro.atributos
      : Array.isArray(resultadoSeguro.recompensasAdicionais) ? resultadoSeguro.recompensasAdicionais : [],
    beneficiosDesbloqueados: Array.isArray(resultadoSeguro.beneficiosDesbloqueados)
      ? resultadoSeguro.beneficiosDesbloqueados
      : [],
    requisitosImpeditivos: Array.isArray(resultadoSeguro.requisitosImpeditivos)
      ? resultadoSeguro.requisitosImpeditivos
      : [],
  };

  return {
    uid: autorId,
    personagemId,
    autorNome,
    autorAvatar,
    isMestre: false,
    persona: 'jogador',
    tipo: 'treinamento',
    texto: resumirResultadoTreinamento({ modalidade, nomeObjetivo: dadosTreinamento.nomeObjetivo, resultado: dadosTreinamento }),
    url: null,
    sessaoId,
    treinamento: dadosTreinamento,
  };
};

export default criarMensagemTreinamento;
