import styled, { keyframes } from 'styled-components';

const marcoSymbolPulse = keyframes`
  0%, 100% { transform: scale(0.96); }
  50% { transform: scale(1.04); }
`;

const marcoAuraPulse = keyframes`
  0%, 100% { opacity: 0.18; }
  50% { opacity: 0.42; }
`;

const marcoOrbitTurn = keyframes`
  to { transform: rotate(360deg); }
`;

const marcoParticleTwinkle = keyframes`
  0%, 100% { opacity: 0.42; }
  50% { opacity: 1; }
`;

export const RefinoPainel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 8px;
  border-radius: 14px;
  background: rgba(5, 5, 12, 0.2);

  @media (prefers-reduced-motion: reduce) {
    &,
    & *,
    & *::before,
    & *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export const RefinoCabecalho = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  > div:first-child {
    min-width: 0;
  }

  p {
    margin: 6px 0 0;
    color: var(--text-secondary);
    font-size: 0.84rem;
  }

  @media (max-width: 599.95px) {
    flex-direction: column;
  }
`;

export const RefinoTitulo = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--status-gold-strong);
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1.02rem;
  letter-spacing: 0.03em;
`;

export const RefinoPontos = styled.div`
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  column-gap: 10px;
  padding: 9px 13px;
  border: 1px solid rgba(232, 203, 133, 0.32);
  border-radius: 14px;
  background: linear-gradient(
    135deg,
    rgba(232, 203, 133, 0.12),
    rgba(232, 203, 133, 0.03)
  );

  span {
    color: var(--text-secondary);
    font-size: 0.65rem;
    letter-spacing: 0.09em;
  }

  strong {
    grid-row: span 2;
    color: var(--status-gold-strong);
    font-size: 1.4rem;
    text-align: right;
  }

  small {
    color: var(--text-muted);
    font-size: 0.62rem;
  }
`;

export const RefinoContador = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px 14px;
  padding: 12px 14px;
  border: 1px solid var(--border-primary);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.025);

  span {
    color: var(--text-secondary);
    font-size: 0.8rem;
  }

  strong {
    color: var(--status-gold-strong);
    font-size: 0.9rem;
  }

  div {
    grid-column: 1 / -1;
    height: 5px;
    overflow: hidden;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.1);
  }

  i {
    display: block;
    width: 0;
    height: 100%;
    background: linear-gradient(90deg, #9b7335, var(--status-gold-strong));
  }
`;

export const RefinoGrade = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 9fr) minmax(0, 6fr);
  align-items: center;
  gap: 14px;

  @media (max-width: 780px) {
    grid-template-columns: minmax(0, 1fr) minmax(180px, 0.9fr);
  }

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const RefinoEstruturas = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 780px) and (min-width: 600px) {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 599.95px) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    order: 2;
  }
`;

export const RefinoEstruturaCard = styled.button`
  --estrutura-cor: ${({ $cor }) => $cor};
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid
    ${({ $selecionada, $refinada }) =>
      $selecionada || $refinada ? 'var(--estrutura-cor)' : 'rgba(255, 255, 255, 0.08)'};
  border-radius: 12px;
  background: ${({ $selecionada, $refinada }) =>
    $selecionada
      ? 'color-mix(in srgb, var(--estrutura-cor) 12%, rgba(12, 10, 20, 0.94))'
      : $refinada
        ? 'color-mix(in srgb, var(--estrutura-cor) 8%, rgba(12, 10, 20, 0.82))'
        : 'rgba(12, 10, 20, 0.62)'};
  color: ${({ $selecionada, $refinada }) =>
    $selecionada || $refinada ? 'var(--estrutura-cor)' : 'var(--text-secondary)'};
  box-shadow: ${({ $refinada }) =>
    $refinada
      ? '0 0 14px color-mix(in srgb, var(--estrutura-cor) 18%, transparent)'
      : 'none'};
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    transform 0.18s ease;

  &:hover {
    border-color: var(--estrutura-cor);
    transform: translateY(-1px);
  }

  > span {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  strong {
    overflow: hidden;
    color: var(--text-primary);
    font-size: 0.78rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    overflow: hidden;
    margin-top: 2px;
    color: var(--text-muted);
    font-size: 0.61rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  b {
    color: var(--estrutura-cor);
    font-size: 0.65rem;
  }

  @media (max-width: 599.95px) {
    gap: 6px;
    padding: 8px;

    small {
      white-space: normal;
    }
  }
`;

export const RefinoFigura = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  padding: 4px;

  > span {
    margin-top: -6px;
    color: var(--text-muted);
    font-size: 0.68rem;
    text-align: center;
  }

  @media (max-width: 599.95px) {
    order: 1;
  }
`;

export const RefinoFiguraStage = styled.svg`
  display: block;
  width: min(100%, 360px);
  height: auto;
  aspect-ratio: 2 / 3;
  flex-shrink: 0;
  overflow: visible;

  .refino-guia-glow,
  .refino-guia {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .refino-guia-glow {
    opacity: 0.24;
    stroke-width: 2px;
    filter: url(#refinoGuiaGlow);
  }

  .refino-guia {
    stroke-width: 0.75px;
  }

  .refino-anotacoes {
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    shape-rendering: geometricPrecision;
    text-rendering: geometricPrecision;
  }

  .refino-marcador {
    cursor: pointer;
    outline: none;
  }

  .refino-marcador-hitarea {
    fill: transparent;
    pointer-events: all;
  }

  .refino-marcador-ponto {
    transition:
      r 0.16s ease,
      stroke-width 0.16s ease;
  }

  .refino-marcador:focus-visible .refino-marcador-ponto {
    stroke: #fff;
    stroke-width: 0.8;
  }

  @media (max-width: 599.95px) {
    width: min(100%, 320px);
  }
`;

export const RefinoInfo = styled.aside`
  --estrutura-cor: ${({ $cor }) => $cor};
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 16px;
  border: 1px solid color-mix(in srgb, var(--estrutura-cor) 38%, transparent);
  border-radius: 16px;
  background: radial-gradient(
    circle at top right,
    color-mix(in srgb, var(--estrutura-cor) 12%, transparent),
    rgba(13, 11, 22, 0.96) 68%
  );
  box-shadow: inset 0 0 24px color-mix(in srgb, var(--estrutura-cor) 4%, transparent);

  .refino-info-titulo {
    display: flex;
    align-items: center;
    gap: 9px;
    color: var(--estrutura-cor);
  }

  h3 {
    margin: 0;
    color: var(--text-primary);
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 1.02rem;
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.8rem;
    line-height: 1.5;
  }

  dl {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 12px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  dl > div {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  dt {
    color: var(--text-muted);
    font-size: 0.66rem;
  }

  dd {
    margin: 0;
    color: var(--text-primary);
    font-size: 0.77rem;
  }

  .refino-aviso {
    color: var(--text-muted);
    font-size: 0.65rem;
    line-height: 1.4;
  }

  .refino-beneficios {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 10px 11px;
    border: 1px solid color-mix(in srgb, var(--estrutura-cor) 22%, transparent);
    border-radius: 11px;
    background: color-mix(in srgb, var(--estrutura-cor) 5%, rgba(5, 5, 12, 0.45));
  }

  .refino-beneficios > strong {
    color: var(--text-primary);
    font-size: 0.75rem;
  }

  .refino-beneficios > small {
    color: var(--text-muted);
    font-size: 0.61rem;
  }

  .refino-beneficios ul {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding-left: 17px;
    color: var(--text-secondary);
    font-size: 0.7rem;
  }

  @media (max-width: 780px) and (min-width: 600px) {
    grid-column: 1 / -1;
  }

  @media (max-width: 599.95px) {
    order: 3;
  }
`;

export const RefinoMarcos = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 599.95px) {
    gap: 6px;
  }
`;

export const RefinoMarco = styled.button`
  --marco-cor: ${({ $cor }) => $cor};
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 5px;
  width: 100%;
  min-width: 0;
  min-height: 198px;
  padding: 12px 10px;
  border: 1px solid
    ${({ $alcancado, $selecionado }) =>
      $alcancado || $selecionado
        ? 'color-mix(in srgb, var(--marco-cor) 72%, transparent)'
        : 'color-mix(in srgb, var(--marco-cor) 35%, transparent)'};
  border-radius: 12px;
  background: ${({ $alcancado, $selecionado }) =>
    $alcancado || $selecionado
      ? 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 20%, transparent), transparent 62%), linear-gradient(155deg, color-mix(in srgb, var(--marco-cor) 12%, #211d32), #0c0d1c 78%)'
      : 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 10%, transparent), transparent 62%), linear-gradient(155deg, #1d1a2c, #0c0d1c 78%)'};
  box-shadow: ${({ $alcancado, $selecionado }) =>
    $alcancado
      ? '0 0 18px color-mix(in srgb, var(--marco-cor) 35%, transparent)'
      : $selecionado
        ? '0 0 12px color-mix(in srgb, var(--marco-cor) 22%, transparent)'
        : 'none'};
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
  opacity: ${({ $alcancado }) => ($alcancado ? 1 : 0.86)};
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;

  &:hover {
    border-color: var(--marco-cor);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid var(--marco-cor);
    outline-offset: 2px;
  }

  .refino-marco-topo {
    position: relative;
    display: grid;
    flex: 0 0 100px;
    width: 100px;
    height: 100px;
    place-items: center;
    color: var(--marco-cor);
  }

  .refino-marco-emblema {
    position: relative;
    display: grid;
    width: 100px;
    height: 100px;
    place-items: center;
    background:
      radial-gradient(circle at 50% 3%, #fff0ff 0 1px, transparent 2px),
      radial-gradient(circle at 95% 28%, #fff0ff 0 1px, transparent 2px),
      radial-gradient(circle at 92% 72%, #fff0ff 0 1px, transparent 2px),
      radial-gradient(circle at 50% 97%, #fff0ff 0 1px, transparent 2px),
      radial-gradient(circle at 8% 72%, #fff0ff 0 1px, transparent 2px),
      radial-gradient(circle at 5% 28%, #fff0ff 0 1px, transparent 2px);
  }

  .refino-marco-emblema::before,
  .refino-marco-emblema::after {
    position: absolute;
    border-radius: 50%;
    content: '';
    pointer-events: none;
  }

  .refino-marco-emblema::before {
    inset: 12px;
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--marco-cor) 24%, transparent),
      transparent 72%
    );
    filter: blur(7px);
    opacity: 0.42;
  }

  .refino-marco-emblema::after {
    inset: 6px;
    border: 1px dashed color-mix(in srgb, var(--marco-cor) 70%, transparent);
    box-shadow: 0 0 0 7px color-mix(in srgb, var(--marco-cor) 9%, transparent);
    opacity: 0.64;
  }

  .refino-marco-emblema > svg {
    position: relative;
    z-index: 1;
    width: 90px;
    height: 90px;
    filter: drop-shadow(0 0 8px color-mix(in srgb, var(--marco-cor) 58%, transparent));
  }

  .refino-marco-indicador {
    position: absolute;
    top: 2px;
    right: 2px;
    width: 19px;
    height: 19px;
    padding: 3px;
    border: 1px solid color-mix(in srgb, var(--marco-cor) 48%, transparent);
    border-radius: 50%;
    background: rgba(12, 13, 28, 0.9);
    color: var(--marco-cor);
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--marco-cor) 38%, transparent));
  }

  > strong {
    color: var(--marco-cor);
    font-size: 0.83rem;
  }

  > .refino-marco-nome {
    color: var(--text-primary);
    font-size: 0.68rem;
    line-height: 1.3;
  }

  > .refino-marco-estado {
    color: ${({ $alcancado }) => ($alcancado ? 'var(--marco-cor)' : 'var(--text-muted)')};
    font-size: 0.61rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  &[data-alcancado='true'] .refino-marco-emblema::before {
    animation: ${marcoAuraPulse} 4s ease-in-out infinite;
  }

  &[data-alcancado='true'] .refino-marco-emblema::after {
    animation: ${marcoOrbitTurn} 30s linear infinite;
  }

  &[data-alcancado='true'] .refino-marco-emblema {
    animation: ${marcoParticleTwinkle} 3s ease-in-out infinite;
  }

  &[data-alcancado='true'] .refino-marco-emblema > svg {
    animation: ${marcoSymbolPulse} 4.5s ease-in-out infinite;
  }

  @media (max-width: 599.95px) {
    min-height: 158px;
    padding: 8px 4px;

    .refino-marco-topo,
    .refino-marco-emblema {
      flex-basis: 66px;
      width: 66px;
      height: 66px;
    }

    .refino-marco-emblema > svg {
      width: 60px;
      height: 60px;
    }

    .refino-marco-indicador {
      top: 0;
      right: -2px;
      width: 17px;
      height: 17px;
      padding: 2px;
    }

    > .refino-marco-nome {
      font-size: 0.6rem;
      line-height: 1.2;
    }

    > .refino-marco-estado {
      font-size: 0.5rem;
    }
  }
`;

export const RefinoMarcoDetalhes = styled.div`
  --marco-cor: ${({ $cor }) => $cor};
  display: grid;
  gap: 9px;
  margin-top: 10px;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--marco-cor) 48%, transparent);
  border-radius: 14px;
  background: radial-gradient(
    circle at top right,
    color-mix(in srgb, var(--marco-cor) 11%, transparent),
    rgba(10, 8, 18, 0.92) 72%
  );
  box-shadow: 0 0 16px color-mix(in srgb, var(--marco-cor) 12%, transparent);

  p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.75rem;
    line-height: 1.45;
  }

  .refino-marco-requisito {
    padding: 8px 10px;
    border-left: 2px solid var(--marco-cor);
    background: color-mix(in srgb, var(--marco-cor) 6%, transparent);
  }

  .refino-marco-requisito strong,
  > strong {
    color: var(--text-primary);
    font-size: 0.72rem;
  }

  ul {
    display: grid;
    gap: 5px;
    margin: 0;
    padding-left: 19px;
    color: var(--text-secondary);
    font-size: 0.73rem;
    line-height: 1.4;
  }

  small {
    color: var(--text-muted);
    font-size: 0.65rem;
  }
`;

export const RefinoEfeitosPassivos = styled.details`
  overflow: hidden;
  border: 1px solid rgba(232, 203, 133, 0.22);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);

  > summary {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 13px;
    color: var(--status-gold-strong);
    cursor: pointer;
    list-style: none;
    user-select: none;
  }

  > summary::-webkit-details-marker {
    display: none;
  }

  > summary::after {
    width: 7px;
    height: 7px;
    margin: -4px 3px 0 auto;
    border-right: 1.5px solid var(--status-gold-strong);
    border-bottom: 1.5px solid var(--status-gold-strong);
    content: '';
    transform: rotate(45deg);
    transition: transform 0.18s ease;
  }

  &[open] > summary::after {
    margin-top: 4px;
    transform: rotate(225deg);
  }

  > summary > svg {
    flex: 0 0 auto;
  }

  > summary > strong {
    font-size: 0.78rem;
  }

  > summary > span {
    display: grid;
    min-width: 22px;
    height: 22px;
    place-items: center;
    padding: 0 6px;
    border: 1px solid rgba(232, 203, 133, 0.24);
    border-radius: 999px;
    background: rgba(232, 203, 133, 0.08);
    color: var(--text-primary);
    font-size: 0.67rem;
  }

  .refino-efeitos-conteudo {
    display: grid;
    gap: 9px;
    padding: 0 13px 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
  }

  .refino-efeitos-conteudo > p {
    margin: 9px 0 0;
    color: var(--text-muted);
    font-size: 0.67rem;
  }

  .refino-efeitos-vazio {
    color: var(--text-secondary);
    font-size: 0.72rem;
  }
`;

export const RefinoEfeitosLista = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: minmax(80px, auto);
  gap: 7px;

  &[data-rolavel='true'] {
    box-sizing: border-box;
    max-height: 300px;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-right: 4px;
    scrollbar-color: rgba(187, 166, 255, 0.62) rgba(187, 166, 255, 0.08);
    scrollbar-width: thin;
  }

  &[data-rolavel='true']::-webkit-scrollbar {
    width: 7px;
  }

  &[data-rolavel='true']::-webkit-scrollbar-track {
    border-radius: 999px;
    background: rgba(187, 166, 255, 0.08);
  }

  &[data-rolavel='true']::-webkit-scrollbar-thumb {
    border: 1px solid rgba(12, 13, 28, 0.7);
    border-radius: 999px;
    background: linear-gradient(180deg, #d8c6ff, #7861b5);
  }

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);

    &[data-rolavel='true'] {
      max-height: min(540px, 60vh);
    }
  }
`;

export const RefinoEfeitoPassivo = styled.div`
  --efeito-cor: ${({ $cor }) => $cor};
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  align-items: start;
  gap: 8px;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid color-mix(in srgb, var(--efeito-cor) 24%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--efeito-cor) 5%, rgba(5, 5, 12, 0.48));

  > svg {
    margin-top: 1px;
    color: var(--efeito-cor);
  }

  > span {
    display: grid;
    gap: 3px;
    min-width: 0;
  }

  strong {
    color: var(--text-primary);
    font-size: 0.72rem;
  }

  small {
    color: var(--text-secondary);
    font-size: 0.68rem;
    line-height: 1.35;
  }
`;
