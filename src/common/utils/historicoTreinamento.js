const modalidadeNormalizada = sessao => {
  const valor = sessao?.modalidade ?? sessao?.resultado?.modalidade;
  if (valor === 'atributo' || valor === 'atributos') return 'atributos';
  if (valor === 'arte' || valor === 'artes') return 'artes';
  if (valor === 'aptidao' || valor === 'aptidoes') return 'aptidoes';
  return 'desconhecida';
};

export const normalizarSessaoTreinamento = sessao => {
  const resultado = sessao?.resultado && typeof sessao.resultado === 'object'
    ? sessao.resultado
    : {};
  const modalidade = modalidadeNormalizada(sessao);
  const data = sessao?.aplicadaEm ?? sessao?.concluidaEm ?? sessao?.updatedAt ?? null;

  return {
    id: sessao?.id || sessao?.sessaoId || '',
    personagemId: sessao?.personagemId || null,
    modalidade,
    objetivoId: sessao?.objetivoId ?? resultado.objetivoId ?? resultado.atributoId ?? resultado.arteId ?? resultado.aptidaoId ?? null,
    nomeObjetivo: sessao?.nomeObjetivo ?? resultado.nomeObjetivo ?? 'Objetivo não registrado',
    aplicada: sessao?.aplicada === true,
    data,
    duracao: sessao?.duracao ?? resultado.duracao ?? null,
    tipoTreinamento: sessao?.tipoTreinamento ?? resultado.tipoTreinamento ?? (resultado.adquiriuAgora ? 'aprendizado' : null),
    rolagemPrincipal: sessao?.rolagemPrincipal ?? resultado.rolagemPrincipal ?? resultado.rolagem ?? null,
    bonusSorte: sessao?.bonusSorte ?? resultado.bonusSorte ?? null,
    bonusMestre: sessao?.bonusMestre ?? resultado.bonusMestre ?? null,
    obstaculo: sessao?.obstaculo ?? resultado.obstaculo ?? null,
    diferenca: sessao?.diferenca ?? resultado.diferenca ?? null,
    tier: sessao?.tier ?? resultado.tier ?? null,
    dadoXp: sessao?.dadoXp ?? resultado.dadoXp ?? null,
    rolagensXp: Array.isArray(sessao?.rolagensXp)
      ? sessao.rolagensXp
      : Array.isArray(resultado.rolagensXp) ? resultado.rolagensXp : [],
    xpBruto: sessao?.xpBruto ?? resultado.xpBruto ?? null,
    xpFinal: sessao?.xpFinal ?? resultado.experienciaConquistada ?? resultado.xpGanho ?? resultado.xpFinal ?? null,
    experienciaAnterior: resultado.experienciaAnterior ?? null,
    experienciaConsumida: resultado.experienciaConsumida ?? null,
    experienciaExcedente: resultado.experienciaExcedente ?? null,
    experienciaAcumulada: resultado.experienciaAcumulada ?? resultado.experienciaAtual ?? null,
    nivelAnterior: resultado.nivelAnterior ?? resultado.dominioAnterior ?? null,
    nivelFinal: resultado.nivelAtual ?? resultado.dominioAtual ?? null,
    niveisEvoluidos: resultado.niveisEvoluidos != null ? resultado.niveisEvoluidos : null,
    evolucoes: Array.isArray(resultado.evolucoes) ? resultado.evolucoes : [],
    recompensasAdicionais: Array.isArray(resultado.atributos) ? resultado.atributos : Array.isArray(resultado.recompensasAdicionais) ? resultado.recompensasAdicionais : [],
    beneficiosDesbloqueados: Array.isArray(resultado.beneficiosDesbloqueados) ? resultado.beneficiosDesbloqueados : [],
    requisitosImpeditivos: Array.isArray(resultado.requisitosImpeditivos) ? resultado.requisitosImpeditivos : [],
  };
};

export const filtrarSessoesTreinamento = (sessoes = [], {
  modalidade = 'todas',
  nome = '',
  periodoInicio = null,
  periodoFim = null,
  classificacao = 'todas',
  tipo = 'todos',
  comEvolucao = false,
} = {}) => {
  const nomeNormalizado = (nome ?? '').toString().trim().toLowerCase();

  return sessoes.filter(sessao => {
    if (modalidade !== 'todas' && sessao.modalidade !== modalidade) return false;
    if (nomeNormalizado && !(sessao.nomeObjetivo ?? '').toLowerCase().includes(nomeNormalizado)) return false;

    if (periodoInicio || periodoFim) {
      const millis = sessao.data?.toMillis?.()
        ?? (Number.isFinite(Number(sessao.data?.seconds)) ? Number(sessao.data.seconds) * 1000 : null);
      if (millis == null) return false;
      if (periodoInicio && millis < periodoInicio) return false;
      if (periodoFim && millis > periodoFim) return false;
    }

    if (classificacao !== 'todas' && sessao.tier !== classificacao) return false;
    if (tipo !== 'todos') {
      if (tipo === 'aprendizado' && sessao.tipoTreinamento !== 'aprendizado' && !sessao.tipoTreinamento?.includes('aprendiz')) return false;
      if (tipo === 'aprimoramento' && sessao.tipoTreinamento !== 'aprimoramento') return false;
    }
    if (comEvolucao) {
      const evoluiu = (sessao.evolucoes?.length > 0)
        || (sessao.nivelAnterior != null && sessao.nivelFinal != null && sessao.nivelFinal > sessao.nivelAnterior);
      if (!evoluiu) return false;
    }
    return true;
  });
};

export const resumirSessoesTreinamento = sessoes => {
  const lista = Array.isArray(sessoes) ? sessoes : [];
  return {
    sessoes: lista.length,
    horas: lista.reduce((total, sessao) => total + (Number(sessao.duracao) || 0), 0),
    experienciaPrincipal: lista.reduce((total, sessao) => total + (Number(sessao.xpFinal) || 0), 0),
    sessoesComEvolucao: lista.filter(sessao =>
      (Number(sessao.niveisEvoluidos) > 0)
      || (Array.isArray(sessao.evolucoes) && sessao.evolucoes.length > 0)
      || (sessao.nivelAnterior != null && sessao.nivelFinal != null && sessao.nivelFinal > sessao.nivelAnterior)
    ).length,
  };
};
