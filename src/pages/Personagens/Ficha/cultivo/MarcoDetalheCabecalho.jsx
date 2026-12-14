import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const Cabecalho = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 112px;

  @media (max-width: 599.95px) {
    gap: 10px;
    min-height: 88px;
  }
`;

const Emblema = styled.span`
  position: relative;
  display: grid;
  flex: 0 0 100px;
  width: 100px;
  height: 100px;
  place-items: center;
  border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, currentColor 14%, transparent),
    rgba(10, 8, 18, 0.6) 72%
  );
  box-shadow:
    0 0 18px color-mix(in srgb, currentColor 16%, transparent),
    inset 0 0 12px color-mix(in srgb, currentColor 10%, transparent);
  color: var(--marco-cor);

  &::before,
  &::after {
    position: absolute;
    border-radius: 50%;
    content: '';
    pointer-events: none;
  }

  &::before {
    inset: 5px;
    border: 1px dashed color-mix(in srgb, currentColor 68%, transparent);
    opacity: 0.72;
  }

  &::after {
    inset: 12px;
    background: radial-gradient(
      circle,
      color-mix(in srgb, currentColor 22%, transparent),
      transparent 72%
    );
    filter: blur(7px);
  }

  > svg {
    position: relative;
    z-index: 1;
    width: 76px;
    height: 76px;
    overflow: visible;
  }

  @media (max-width: 599.95px) {
    flex-basis: 76px;
    width: 76px;
    height: 76px;

    > svg {
      width: 58px;
      height: 58px;
    }
  }
`;

const Identidade = styled.div`
  display: grid;
  gap: 4px;
  min-width: 0;

  > strong {
    color: var(--marco-cor);
    font-size: 1.25rem;
    line-height: 1;
  }

  h4 {
    margin: 0;
    color: var(--text-primary);
    font-family: 'Cinzel', Georgia, serif;
    font-size: 1rem;
  }

  > span {
    color: var(--marco-cor);
    font-size: 0.64rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  @media (max-width: 599.95px) {
    > strong {
      font-size: 1.1rem;
    }

    h4 {
      font-size: 0.86rem;
    }
  }
`;

const MarcoDetalheCabecalho = ({ emblema, estado, nome, progresso }) => (
  <Cabecalho>
    <Emblema className="cultivo-marco-detalhe-emblema">{emblema}</Emblema>
    <Identidade>
      <strong>{progresso}</strong>
      <h4>{nome}</h4>
      <span>{estado}</span>
    </Identidade>
  </Cabecalho>
);

MarcoDetalheCabecalho.propTypes = {
  emblema: PropTypes.node.isRequired,
  estado: PropTypes.string.isRequired,
  nome: PropTypes.string.isRequired,
  progresso: PropTypes.string.isRequired,
};

export default MarcoDetalheCabecalho;
