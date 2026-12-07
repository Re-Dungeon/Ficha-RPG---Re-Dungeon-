import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const MOBILE = '@media (max-width: 599.95px)';

const MODALIDADES = {
  atributo: { cor: '#e8cb85', fraca: 'rgba(232, 203, 133, 0.16)', icone: '◆', label: 'Atributo' },
  arte: { cor: '#c084fc', fraca: 'rgba(192, 132, 252, 0.16)', icone: '✦', label: 'Arte' },
  aptidao: { cor: '#7dd3fc', fraca: 'rgba(125, 211, 252, 0.16)', icone: '◇', label: 'Aptidão' },
};

const TIER_META = {
  critico: { label: 'Crítico', cor: '#e8cb85', icone: '◆' },
  sucesso: { label: 'Sucesso', cor: '#4ade80', icone: '✓' },
  quase: { label: 'Quase', cor: '#facc15', icone: '◈' },
  falha: { label: 'Falha', cor: '#f87171', icone: '×' },
};

const EMOJIS_ATRIBUTOS = {
  forca: '💪',
  vitalidade: '❤️',
  agilidade: '⚡',
  inteligencia: '🧠',
  percepcao: '👁️',
  sorte: '🍀',
  força: '💪',
  inteligência: '🧠',
  percepção: '👁️',
};

const CardTreinamento = styled.section`
  position: relative;
  display: grid;
  gap: 10px;
  min-width: 0;
  width: min(100%, 520px);
  overflow: hidden;
  border: 1px solid ${props => props.$fraca};
  border-radius: 14px;
  background:
    radial-gradient(circle at 100% 0%, ${props => props.$fraca}, transparent 42%),
    linear-gradient(145deg, rgba(18, 15, 31, 0.98), rgba(10, 9, 18, 0.98));
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22);
  padding-bottom: 12px;

  ${MOBILE} {
    width: 100%;
    gap: 8px;
    border-radius: 12px;
    padding-bottom: 12px;
  }
`;

const Cabecalho = styled.header`
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 12px 12px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);

  ${MOBILE} {
    grid-template-columns: 42px minmax(0, 1fr);
    gap: 8px;
    padding: 10px;
  }
`;

const IconeOuImagem = styled.div`
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 1px solid ${props => props.$fraca};
  border-radius: 12px;
  background: ${props => props.$fraca};
  color: ${props => props.$cor};
  font-size: 1.35rem;
  font-weight: 900;

  img {
    width: 100%;
    height: 100%;
    border-radius: 11px;
    object-fit: cover;
  }

  ${MOBILE} { width: 42px; height: 42px; border-radius: 10px; }
`;

const CabecalhoTexto = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;

  span { overflow-wrap: anywhere; }
`;

const ModalidadeLabel = styled.span`
  color: ${props => props.$cor};
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

const NomeObjetivo = styled.span`
  color: var(--text-primary);
  font-size: 1rem;
  line-height: 1.25;
  font-weight: 900;

  ${MOBILE} { font-size: 0.94rem; }
`;

const EstadoTreinamento = styled.span`
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 700;

  ${MOBILE} { font-size: 0.72rem; }
`;

const ResultadoPrincipal = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  margin: 0 12px;
  padding: 10px 11px;
  border: 1px solid ${props => `${props.$cor}38`};
  border-radius: 11px;
  background: ${props => `${props.$cor}10`};

  ${MOBILE} {
    margin: 0 10px;
    padding: 9px;
  }
`;

const ResultadoNome = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: ${props => props.$cor};
  font-size: 0.9rem;
  font-weight: 900;

  ${MOBILE} { font-size: 0.84rem; }
`;

const ResultadoIcone = styled.span`
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  border-radius: 50%;
  background: ${props => `${props.$cor}20`};
`;

const ExperienciaPrincipal = styled.div`
  display: grid;
  justify-items: end;
  color: var(--color-primary);
  line-height: 1;

  strong {
    font-size: 1.18rem;
    letter-spacing: -0.02em;
  }

  span {
    margin-top: 4px;
    color: var(--text-secondary);
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  ${MOBILE} strong { font-size: 1.08rem; }
`;

const GradeSessao = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  margin: 0 12px;

  ${MOBILE} {
    margin: 0 10px;
    gap: 5px;
  }
`;

const BlocoSessao = styled.div`
  display: grid;
  justify-items: center;
  gap: 2px;
  min-width: 0;
  min-height: 48px;
  padding: 7px 4px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.025);

  strong { color: var(--text-primary); font-size: 0.94rem; }
  span { color: var(--text-muted); font-size: 0.64rem; font-weight: 800; }

  ${MOBILE} {
    min-height: 44px;
    strong { font-size: 0.88rem; }
  }
`;

const BonusLinha = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 5px;
  margin: 0 12px;

  ${MOBILE} { margin: 0 10px; }
`;

const Bonus = styled.span`
  border: 1px solid rgba(232, 203, 133, 0.18);
  border-radius: 999px;
  background: rgba(232, 203, 133, 0.07);
  color: var(--text-secondary);
  padding: 3px 7px;
  font-size: 0.66rem;

  strong { color: var(--color-primary); }
`;

const SecaoProgresso = styled.div`
  display: grid;
  gap: 7px;
  margin: 0 12px 12px;
  padding: 10px;
  border: 1px solid ${props => props.$fraca};
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.025);

  ${MOBILE} { margin: 0 10px 10px; padding: 9px; }
`;

const LinhaProgresso = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 8px;

  span { color: var(--text-secondary); font-size: 0.72rem; }
  strong { color: var(--text-primary); font-size: 0.78rem; text-align: right; }

  ${MOBILE} {
    span { font-size: 0.69rem; }
    strong { font-size: 0.72rem; }
  }
`;

const BarraTrack = styled.div`
  height: 7px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
`;

const BarraFill = styled.div`
  width: ${props => props.$porcentagem}%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, ${props => props.$cor}, var(--color-primary));
  box-shadow: 0 0 10px ${props => `${props.$cor}55`};
`;

const BarraRodape = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: var(--text-muted);
  font-size: 0.68rem;

  strong { color: ${props => props.$cor}; }
`;

const Evolucoes = styled.div`
  display: grid;
  gap: 5px;
  margin: 0 12px 12px;

  ${MOBILE} { margin: 0 10px 10px; }
`;

const Destaque = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  min-width: 0;
  border: 1px solid ${props => props.$fraca};
  border-radius: 9px;
  background: ${props => props.$fraca};
  color: ${props => props.$cor};
  padding: 7px 9px;
  font-size: 0.74rem;
  font-weight: 900;
  overflow-wrap: anywhere;

  span:last-child { color: var(--text-primary); }
`;

const SecaoRecompensas = styled.div`
  display: grid;
  gap: 5px;
  margin: 0 12px 12px;
  padding-top: 9px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);

  ${MOBILE} { margin: 0 10px 10px; }
`;

const TituloRecompensas = styled.div`
  color: var(--text-muted);
  font-size: 0.62rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

const ListaRecompensas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;

  span {
    border-radius: 7px;
    background: rgba(168, 85, 247, 0.11);
    color: #d8b4fe;
    padding: 5px 7px;
    font-size: 0.68rem;
    font-weight: 800;
  }
`;

const NumeroMaximo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 0 12px 12px;
  min-height: 42px;
  border: 1px solid rgba(232, 203, 133, 0.28);
  border-radius: 11px;
  background: linear-gradient(90deg, rgba(232, 203, 133, 0.10), rgba(168, 85, 247, 0.10));
  color: var(--color-primary);
  font-size: 0.78rem;
  font-weight: 900;

  ${MOBILE} { margin: 0 10px 10px; }
`;

const numero = valor => {
  if (valor === null || valor === undefined || valor === '') return null;
  const numeroValor = Number(valor);
  return Number.isFinite(numeroValor) ? numeroValor : null;
};

const formatarPorcentagem = valor => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%`;

const primeiraImagemValida = valores => valores
  .map(valor => typeof valor === 'string' ? valor.trim() : '')
  .find(valor => valor.length > 0) ?? null;

const TreinamentoMensagem = ({ mensagem }) => {
  const treinamento = mensagem.treinamento ?? {};
  const resultado = treinamento.resultadoPersistido ?? treinamento;
  const modalidadeValor = resultado.modalidade ?? treinamento.modalidade ?? null;
  const modalidade = modalidadeValor === 'artes' ? 'arte'
    : modalidadeValor === 'aptidoes' ? 'aptidao'
      : modalidadeValor === 'atributos' ? 'atributo'
        : modalidadeValor;
  const identidade = MODALIDADES[modalidade] ?? { cor: '#c084fc', fraca: 'rgba(192, 132, 252, 0.16)', icone: '✦', label: 'Treinamento' };

  const nivelAnterior = numero(resultado.nivelAnterior ?? resultado.dominioAnterior ?? treinamento.nivelAnterior ?? null);
  const nivelAtual = numero(resultado.nivelAtual ?? resultado.dominioAtual ?? treinamento.nivelAtual ?? null);
  const tierValor = resultado.tier ?? treinamento.tier ?? null;
  const tier = tierValor ? TIER_META[tierValor] ?? TIER_META[String(tierValor).toLowerCase()] : null;
  const experiencia = numero(resultado.experienciaConquistada ?? treinamento.experienciaConquistada ?? null);
  const experienciaAcumulada = modalidade === 'atributo'
    ? numero(resultado.experienciaAcumulada ?? resultado.experienciaAtual ?? null)
    : numero(resultado.experienciaAtual ?? resultado.experienciaExcedente ?? treinamento.experienciaAtual ?? treinamento.experienciaExcedente ?? null);
  const experienciaNecessaria = numero(resultado.experienciaNecessaria ?? treinamento.experienciaNecessaria);
  const nivelMaximoAtingido = Boolean(
    (resultado.nivelMaximoAtingido ?? treinamento.nivelMaximoAtingido)
    || (modalidade === 'arte' && nivelAtual === 5)
  );
  const imagem = primeiraImagemValida([
    resultado.imagemConteudo,
    resultado.linkImagem,
    resultado.imagem,
    resultado.imagemUrl,
    treinamento.imagemConteudo,
    treinamento.linkImagem,
    treinamento.imagem,
    treinamento.imagemUrl,
  ]);
  const duracao = resultado.duracao ?? treinamento.duracao ?? null;
  const rolagem = resultado.rolagemPrincipal ?? resultado.rolagem ?? treinamento.rolagemPrincipal ?? null;
  const obstaculo = resultado.obstaculo ?? treinamento.obstaculo ?? null;
  const bonusSorte = numero(resultado.bonusSorte ?? treinamento.bonusSorte);
  const bonusMestre = numero(resultado.bonusMestre ?? treinamento.bonusMestre);
  const adquiriuAgora = Boolean(resultado.adquiriuAgora);
  const tipoTreinamento = resultado.tipoTreinamento ?? treinamento.tipoTreinamento ?? null;
  const atributoId = String(resultado.atributoId ?? treinamento.atributoId ?? '').trim().toLowerCase();
  const nomeAtributo = String(treinamento.nomeObjetivo || resultado.nomeObjetivo || '').trim().toLowerCase();
  const emojiAtributo = modalidade === 'atributo'
    ? (EMOJIS_ATRIBUTOS[atributoId] ?? EMOJIS_ATRIBUTOS[nomeAtributo] ?? '◆')
    : null;

  const recompensas = Array.isArray(resultado.recompensasAdicionais)
    ? resultado.recompensasAdicionais
    : Array.isArray(resultado.atributos)
      ? resultado.atributos
      : Array.isArray(treinamento.recompensasAdicionais)
        ? treinamento.recompensasAdicionais
        : [];

  const evoluiu = nivelAnterior !== null && nivelAtual !== null && nivelAtual > nivelAnterior;
  const evolucaoLabel = evoluiu
    ? modalidade === 'atributo'
      ? 'Atributo aprimorado'
      : modalidade === 'arte'
        ? (adquiriuAgora || nivelAnterior === 0 ? 'Arte aprendida' : 'Dominância aprimorada')
        : (adquiriuAgora || tipoTreinamento === 'aprendizado' || nivelAnterior === 0
          ? 'Aptidão aprendida'
          : 'Aptidão aprimorada')
    : null;

  const tipoLabel = tipoTreinamento === 'aprendizado'
    ? 'Aprendizado'
    : tipoTreinamento === 'aprimoramento'
      ? 'Aprimoramento'
      : evoluiu
        ? 'Aprimoramento'
        : modalidade === 'arte'
          ? 'Dominância'
          : 'Treinamento';

  const porcentagem = experienciaNecessaria && experienciaNecessaria > 0 && experienciaAcumulada !== null
    ? Math.max(0, Math.min(100, (experienciaAcumulada / experienciaNecessaria) * 100))
    : null;

  const recompensaLabels = recompensas
    .map(item => {
      if (typeof item === 'string') return item;
      if (!item || typeof item !== 'object') return null;
      const atributo = item.atributoId || item.nome || 'Atributo';
      const quantidade = numero(item.experiencia ?? item.quantidade);
      return quantidade !== null ? `${atributo}: +${quantidade} EXP` : null;
    })
    .filter(Boolean);
  const evolucaoDetalhe = evolucaoLabel && evoluiu
    ? (modalidade === 'arte' ? 'Dominância' : 'Nível')
      + ` ${nivelAnterior} → ${nivelAtual}`
    : null;

  return (
    <CardTreinamento $cor={identidade.cor} $fraca={identidade.fraca}>
      <Cabecalho>
        <IconeOuImagem $cor={identidade.cor} $fraca={identidade.fraca}>
          {modalidade === 'atributo'
            ? <span aria-hidden="true">{emojiAtributo}</span>
            : imagem
              ? <img src={imagem} alt="" />
              : <span aria-hidden="true">{identidade.icone}</span>}
        </IconeOuImagem>
        <CabecalhoTexto>
          <ModalidadeLabel $cor={identidade.cor}>{identidade.label}</ModalidadeLabel>
          <NomeObjetivo>{treinamento.nomeObjetivo || resultado.nomeObjetivo || 'Treinamento concluído'}</NomeObjetivo>
          <EstadoTreinamento>{tipoLabel}</EstadoTreinamento>
        </CabecalhoTexto>
      </Cabecalho>

      {(tier || experiencia !== null) && (
        <ResultadoPrincipal $cor={tier?.cor || identidade.cor}>
          {tier
            ? <ResultadoNome $cor={tier.cor}><ResultadoIcone $cor={tier.cor}>{tier.icone}</ResultadoIcone><span>{tier.label}</span></ResultadoNome>
            : <ResultadoNome $cor={identidade.cor}><ResultadoIcone $cor={identidade.cor}>◆</ResultadoIcone><span>Resultado</span></ResultadoNome>}
          {experiencia !== null && (
            <ExperienciaPrincipal>
              <strong>+{experiencia} EXP</strong>
              <span>Conquistada</span>
            </ExperienciaPrincipal>
          )}
        </ResultadoPrincipal>
      )}

      {(rolagem !== null || obstaculo !== null || duracao != null) && (
        <GradeSessao>
          {rolagem !== null && <BlocoSessao><strong>{rolagem}</strong><span>Rolagem</span></BlocoSessao>}
          {obstaculo !== null && <BlocoSessao><strong>{obstaculo}</strong><span>Obstáculo</span></BlocoSessao>}
          {duracao != null && <BlocoSessao><strong>{duracao}h</strong><span>Duração</span></BlocoSessao>}
        </GradeSessao>
      )}

      {((bonusSorte !== null && bonusSorte !== 0) || (bonusMestre !== null && bonusMestre !== 0)) && (
        <BonusLinha>
          {bonusSorte !== null && bonusSorte !== 0 && <Bonus>Bônus da Sorte: <strong>{bonusSorte > 0 ? '+' : ''}{bonusSorte}</strong></Bonus>}
          {bonusMestre !== null && bonusMestre !== 0 && <Bonus>Bônus do Mestre: <strong>{bonusMestre > 0 ? '+' : ''}{bonusMestre}</strong></Bonus>}
        </BonusLinha>
      )}

      {nivelMaximoAtingido ? (
        <NumeroMaximo><span aria-hidden="true">◆</span><span>Nível máximo alcançado</span></NumeroMaximo>
      ) : (experienciaAcumulada !== null || experienciaNecessaria !== null) && (
        <SecaoProgresso $fraca={identidade.fraca}>
          {experienciaAcumulada !== null && (
            <LinhaProgresso>
              <span>Experiência acumulada</span>
              <strong>{experienciaAcumulada}{experienciaNecessaria !== null ? ` / ${experienciaNecessaria} EXP` : ' EXP'}</strong>
            </LinhaProgresso>
          )}
          {porcentagem !== null && (
            <>
              <BarraTrack><BarraFill $porcentagem={porcentagem} $cor={identidade.cor} /></BarraTrack>
              <BarraRodape $cor={identidade.cor}>
                <span>{modalidade === 'aptidao' && evoluiu && nivelAnterior !== null && nivelAtual !== null
                  ? `Nível ${nivelAnterior} → ${nivelAtual}`
                  : evoluiu && nivelAtual !== null
                    ? `${modalidade === 'arte' ? 'Dominância atual' : 'Nível atual'}: ${nivelAtual}`
                    : 'Progresso'}</span>
                <strong>{formatarPorcentagem(porcentagem)}</strong>
              </BarraRodape>
            </>
          )}
          {porcentagem === null && evoluiu && nivelAtual !== null && (
            <BarraRodape $cor={identidade.cor}>
              <span>{modalidade === 'arte' ? 'Dominância atual' : 'Nível atual'}</span>
              <strong>{nivelAtual}</strong>
            </BarraRodape>
          )}
        </SecaoProgresso>
      )}

      {(evolucaoDetalhe || evolucaoLabel) && modalidade !== 'aptidao' && (
        <Evolucoes>
          <Destaque $cor={identidade.cor} $fraca={identidade.fraca}>
            <span aria-hidden="true">✦</span>
            {evolucaoLabel && <span>{evolucaoLabel}</span>}
            {evolucaoDetalhe && <span>{evolucaoDetalhe}</span>}
          </Destaque>
        </Evolucoes>
      )}

      {modalidade !== 'aptidao' && recompensaLabels.length > 0 && (
        <SecaoRecompensas>
          <TituloRecompensas>EXP adicional de atributos</TituloRecompensas>
          <ListaRecompensas>
            {recompensaLabels.map((label, index) => <span key={`recompensa-${index}`}>{label}</span>)}
          </ListaRecompensas>
        </SecaoRecompensas>
      )}

    </CardTreinamento>
  );
};

TreinamentoMensagem.propTypes = {
  mensagem: PropTypes.shape({
    texto: PropTypes.string,
    treinamento: PropTypes.object,
  }).isRequired,
};

export default TreinamentoMensagem;
