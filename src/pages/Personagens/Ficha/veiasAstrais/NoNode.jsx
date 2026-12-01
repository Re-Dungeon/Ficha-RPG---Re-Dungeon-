import React from 'react';
import PropTypes from 'prop-types';
import Tooltip from '@mui/material/Tooltip';

import { NoCirculo, NoCustoBadge, NoNomeLabel, NoWrapper } from './styles';

const NoNode = ({ no, desbloqueado, disponivel, podeDesbloquear = false, selecionado = false, cor, x, y, semCoordenadas = false, onClick }) => {
  const nome = no.nome ?? `Nó ${no.id}`;
  const posicao = no.posicao ?? {};
  const xTexto = Number.isFinite(Number(posicao.x)) ? String(posicao.x) : '—';
  const yTexto = Number.isFinite(Number(posicao.y)) ? String(posicao.y) : '—';
  const zTexto = Number.isFinite(Number(posicao.z)) ? String(posicao.z) : '—';

  return (
    <NoWrapper
      style={{
        left: x,
        top: y,
        opacity: semCoordenadas ? 0.82 : 1,
        filter: semCoordenadas ? 'none' : 'grayscale(0.55)',
      }}
    >
      <Tooltip
        arrow
        placement="top"
        enterTouchDelay={0}
        leaveTouchDelay={2500}
        title={
          <div style={{ lineHeight: 1.45, whiteSpace: 'nowrap', fontSize: '0.72rem', textAlign: 'center' }}>
            Veia Astral: {nome}
            <br />
            X: {xTexto} | Y: {yTexto} | Z: {zTexto}
          </div>
        }
        slotProps={{
          tooltip: {
            sx: {
              backgroundColor: 'rgba(12, 10, 18, 0.96)',
              border: '1px solid rgba(232, 203, 133, 0.32)',
              borderRadius: '7px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.38)',
              px: 1,
              py: 0.75,
              color: 'var(--text-primary)',
            },
          },
          arrow: { sx: { color: 'rgba(12, 10, 18, 0.96)' } },
        }}
      >
        <NoCirculo
          type="button"
          $desbloqueado={desbloqueado}
          $disponivel={disponivel}
          $selecionado={selecionado}
          $cor={cor}
          $podeDesbloquear={podeDesbloquear}
          onClick={onClick}
          aria-label={nome}
        >
          {no.linkImagem ? <img src={no.linkImagem} alt="" draggable={false} /> : desbloqueado ? '⭐' : '🔒'}
        </NoCirculo>
      </Tooltip>
      <div
        style={{
          position: 'absolute',
          top: 78,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 150,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <NoNomeLabel $desbloqueado={desbloqueado}>{nome}</NoNomeLabel>
        <NoCustoBadge>{no.custo} PC</NoCustoBadge>
      </div>
    </NoWrapper>
  );
};

NoNode.propTypes = {
  no: PropTypes.object.isRequired,
  desbloqueado: PropTypes.bool.isRequired,
  disponivel: PropTypes.bool.isRequired,
  selecionado: PropTypes.bool,
  cor: PropTypes.string.isRequired,
  x: PropTypes.number.isRequired,
  y: PropTypes.number.isRequired,
  onClick: PropTypes.func.isRequired,
  semCoordenadas: PropTypes.bool,
  podeDesbloquear: PropTypes.bool,
};

export default NoNode;
