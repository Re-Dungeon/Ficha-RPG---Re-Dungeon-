import React, { useCallback, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { keyframes, styled } from 'styled-components';

import { useRolagemFicha } from 'context/RolagemFichaContext';
import { useSaving } from 'context/SavingContext';
import { campanhaIdsDosPersonagens } from 'common/utils/chat';
import { campanhaDeRolagem } from 'common/utils/campanhaDeRolagem';
import { classificarTalentoInato, rolarD100 } from 'common/utils/talentoInato';
import {
  despertarTalentoPersonagem,
  publicarDespertarTalentoNoChat,
} from 'service/storage';

const pulsar = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.13); opacity: 1; }
`;

const girar = keyframes`
  to { transform: rotate(360deg); }
`;

const energia = keyframes`
  0%, 100% { opacity: 0.84; filter: drop-shadow(0 0 5px currentColor); }
  50% { opacity: 1; filter: drop-shadow(0 0 11px currentColor); }
`;

const CartaoTalento = styled.section`
  --talento-cor: ${({ $cor }) => $cor};
  display: grid;
  justify-items: center;
  gap: 9px;
  width: 100%;
  max-width: 380px;
  min-width: 0;
  box-sizing: border-box;
  margin-inline: auto;
  padding: 16px;
  border: 1px solid color-mix(in srgb, var(--talento-cor) 38%, transparent);
  border-radius: 17px;
  background:
    radial-gradient(ellipse at 50% 24%, color-mix(in srgb, var(--talento-cor) 10%, transparent), transparent 64%),
    linear-gradient(155deg, rgba(24, 21, 37, 0.94), rgba(10, 9, 18, 0.96));
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.22),
    0 0 20px color-mix(in srgb, var(--talento-cor) 7%, transparent),
    inset 0 1px rgba(255, 255, 255, 0.035);
  text-align: center;

  @media (max-width: 599.95px) {
    padding: 15px 13px;
  }
`;

const MandalaEspiritual = styled.svg`
  display: block;
  width: 106px;
  height: 106px;
  overflow: visible;
  color: var(--talento-cor);
  animation: ${energia} 3.6s ease-in-out infinite;

  .petala,
  .anel {
    fill: none;
    stroke: currentColor;
    stroke-linejoin: round;
  }

  .petala {
    stroke-width: 0.9;
    opacity: 0.83;
  }

  .anel {
    stroke-width: 0.8;
    opacity: 0.62;
  }

  .anel-externo {
    stroke-dasharray: 1 4;
    stroke-linecap: round;
    transform-origin: 54px 54px;
    animation: ${girar} 48s linear infinite;
  }

  text {
    fill: currentColor;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 19px;
    font-weight: 400;
    text-anchor: middle;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;

    .anel-externo {
      animation: none;
    }
  }
`;

const TituloTalento = styled.h3`
  margin: 0;
  color: var(--talento-cor);
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1rem;
  line-height: 1.35;
`;

const ResultadoTalento = styled.div`
  display: grid;
  gap: 5px;
  justify-items: center;

  strong {
    color: var(--talento-cor);
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 1.4rem;
    line-height: 1.25;
    text-shadow: 0 0 18px color-mix(in srgb, var(--talento-cor) 42%, transparent);
  }

  span {
    color: var(--text-secondary);
    font-size: 0.78rem;
  }
`;

const RecompensaTalento = styled.strong`
  color: #e8cb85;
  font-size: 1.45rem;
  line-height: 1.2;
  text-shadow: 0 0 16px rgba(232, 203, 133, 0.22);
`;

const EstadoDespertado = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #8bdab0;
  font-size: 0.76rem;
  line-height: 1.3;

  svg {
    width: 14px;
    height: 14px;
  }
`;

const DescricaoTalento = styled.p`
  max-width: 300px;
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.8rem;
  line-height: 1.45;
`;

const DadoAnimado = styled.div`
  color: var(--talento-cor);
  font-size: 1.5rem;
  font-weight: 900;
  animation: ${pulsar} 0.42s ease-in-out infinite;
`;

const MensagemEstado = styled.p`
  margin: 0;
  color: ${({ $erro }) => ($erro ? '#f87171' : 'var(--text-secondary)')} !important;
  font-size: 0.76rem;
`;

const BotaoEstilizado = styled(Button)`
  && {
    width: 100%;
    min-height: 42px;
    border-radius: 11px;
    border-color: color-mix(in srgb, var(--talento-cor) 44%, transparent);
    background: color-mix(in srgb, var(--talento-cor) 8%, transparent);
    margin: 0;
    color: var(--talento-cor);
    font-weight: 600;
    text-transform: none;

    &:hover {
      border-color: color-mix(in srgb, var(--talento-cor) 72%, transparent);
      background: color-mix(in srgb, var(--talento-cor) 13%, transparent);
    }
  }
`;

const esperarAnimacao = () => new Promise(resolve => setTimeout(resolve, 700));

const TalentoInato = ({ personagem }) => {
  const { executar, salvando } = useSaving();
  const { campanhaPreferida } = useRolagemFicha();
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);
  const [rolando, setRolando] = useState(false);
  const [talentoLocal, setTalentoLocal] = useState(null);
  const [erro, setErro] = useState('');
  const [estadoPublicacao, setEstadoPublicacao] = useState('');
  const despertarPendenteRef = useRef(false);
  const talento = personagem.talentoInato ?? talentoLocal;
  const campanhas = campanhaIdsDosPersonagens([personagem]);
  const campanhaIdFallback = campanhaDeRolagem(personagem, campanhaPreferida) ?? campanhas[0] ?? null;

  const publicar = useCallback(async () => {
    if (!campanhaIdFallback || estadoPublicacao === 'publicando') return;

    setEstadoPublicacao('publicando');
    try {
      await publicarDespertarTalentoNoChat(personagem.id, campanhaIdFallback);
      setEstadoPublicacao('publicada');
    } catch (errorPublicacao) {
      // eslint-disable-next-line no-console
      console.error('Falha ao publicar despertar do talento:', errorPublicacao);
      setEstadoPublicacao('falha');
    }
  }, [campanhaIdFallback, estadoPublicacao, personagem.id]);

  const handleConfirmarDespertar = useCallback(async () => {
    if (!personagem.id || despertarPendenteRef.current || salvando) return;

    despertarPendenteRef.current = true;
    setConfirmacaoAberta(false);
    setErro('');
    setRolando(true);
    try {
      const resultadoRolagem = rolarD100();
      const persistido = await executar(() =>
        despertarTalentoPersonagem(personagem.id, resultadoRolagem, campanhaIdFallback),
      );
      if (!persistido?.talentoInato) {
        throw new Error('O despertar não retornou um resultado persistido.');
      }
      await esperarAnimacao();
      setTalentoLocal(persistido.talentoInato);
      if (campanhaIdFallback) {
        publicar();
      }
    } catch (erroDespertar) {
      // eslint-disable-next-line no-console
      console.error('Falha ao persistir despertar do talento:', erroDespertar);
      setErro('Não foi possível registrar o despertar. Nenhum resultado foi confirmado; tente novamente.');
    } finally {
      setRolando(false);
      despertarPendenteRef.current = false;
    }
  }, [campanhaIdFallback, executar, personagem.id, publicar, salvando]);

  const cor = talento
    ? classificarTalentoInato(talento.rolagem).cor
    : '#e8cb85';

  return (
    <>
      <CartaoTalento
        $cor={cor}
        aria-label="Talento Inato"
        aria-busy={rolando || estadoPublicacao === 'publicando'}
      >
        <MandalaEspiritual
          viewBox="0 0 108 108"
          role="img"
          aria-label={talento ? 'Mandala do talento despertado' : 'Mandala do talento adormecido'}
        >
          <g>
            {Array.from({ length: 8 }, (_, indice) => (
              <path
                key={indice}
                className="petala"
                d="M54 14 C46 23 45 37 54 49 C63 37 62 23 54 14 Z"
                transform={`rotate(${indice * 45} 54 54)`}
              />
            ))}
            <circle className="anel" cx="54" cy="54" r="13" />
            <circle className="anel" cx="54" cy="54" r="23" />
            <circle className="anel" cx="54" cy="54" r="32" />
            <circle className="anel anel-externo" cx="54" cy="54" r="43" />
          </g>
          {talento ? (
            <path
              d="M54 41 L58.5 49.5 L67 54 L58.5 58.5 L54 67 L49.5 58.5 L41 54 L49.5 49.5 Z"
              fill="currentColor"
            />
          ) : (
            <text x="54" y="60">?</text>
          )}
        </MandalaEspiritual>
        {rolando ? (
          <>
            <TituloTalento>Despertando Talento</TituloTalento>
            <DadoAnimado $cor={cor} aria-label="Rolagem do talento em andamento">
              🎲 ✦ 🎲
            </DadoAnimado>
            <DescricaoTalento>As veias espirituais respondem ao chamado do destino...</DescricaoTalento>
          </>
        ) : talento ? (
          <>
            <ResultadoTalento>
              <strong>{talento.classificacao}</strong>
              <span>Rolagem: {talento.rolagem}/100</span>
            </ResultadoTalento>
            <RecompensaTalento>+{talento.pciGerais} PCI Gerais</RecompensaTalento>
            <EstadoDespertado>
              <CheckCircleOutlineIcon aria-hidden="true" />
              Talento despertado
            </EstadoDespertado>
            {estadoPublicacao === 'publicando' && (
              <MensagemEstado role="status">Publicando resultado no chat...</MensagemEstado>
            )}
            {(estadoPublicacao === 'falha' ||
              (!talento.chatPublicada && !estadoPublicacao && campanhaIdFallback)) && (
              <>
                {estadoPublicacao === 'falha' ? (
                  <MensagemEstado $erro role="alert">
                    O talento foi salvo, mas não foi possível publicar no chat.
                  </MensagemEstado>
                ) : (
                  <MensagemEstado role="status">
                    Resultado registrado; a publicação no chat ainda está pendente.
                  </MensagemEstado>
                )}
                <BotaoEstilizado
                  type="button"
                  variant="outlined"
                  onClick={publicar}
                >
                  {estadoPublicacao === 'falha'
                    ? 'Tentar publicar novamente'
                    : 'Publicar resultado no chat'}
                </BotaoEstilizado>
              </>
            )}
            {!campanhaIdFallback && (
              <MensagemEstado role="status">
                Vincule uma campanha para publicar este resultado no chat.
              </MensagemEstado>
            )}
            {(estadoPublicacao === 'publicada' || talento.chatPublicada) && (
              <MensagemEstado role="status">Resultado oficial publicado no chat.</MensagemEstado>
            )}
          </>
        ) : (
          <>
            <TituloTalento>Talento Adormecido</TituloTalento>
            <DescricaoTalento>Seu potencial ainda não foi revelado.</DescricaoTalento>
            <BotaoEstilizado
              type="button"
              variant="outlined"
              disabled={salvando}
              onClick={() => setConfirmacaoAberta(true)}
            >
              <AutoAwesomeIcon sx={{ mr: 0.8, fontSize: 17 }} aria-hidden="true" />
              Despertar Talento
            </BotaoEstilizado>
            {erro && <MensagemEstado $erro role="alert">{erro}</MensagemEstado>}
          </>
        )}
      </CartaoTalento>

      <Dialog
        open={confirmacaoAberta}
        onClose={() => {
          if (!salvando) setConfirmacaoAberta(false);
        }}
        maxWidth="xs"
        fullWidth
        aria-labelledby="talento-inato-confirmacao-titulo"
      >
        <DialogTitle id="talento-inato-confirmacao-titulo">
          Confirmar despertar?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            A rolagem do Talento Inato é definitiva e só pode ser realizada uma vez
            para este personagem. Deseja continuar?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            type="button"
            onClick={() => setConfirmacaoAberta(false)}
            disabled={salvando}
          >
            Voltar
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={handleConfirmarDespertar}
            disabled={salvando || despertarPendenteRef.current}
          >
            Confirmar rolagem definitiva
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

TalentoInato.propTypes = {
  personagem: PropTypes.object.isRequired,
};

export default TalentoInato;
