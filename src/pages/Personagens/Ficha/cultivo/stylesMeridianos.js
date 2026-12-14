import styled, { keyframes } from 'styled-components';

const núcleoPulse = keyframes`
  0%, 100% { transform: scale(0.94); opacity: 0.82; }
  50% { transform: scale(1.06); opacity: 1; }
`;

const nóBrilho = keyframes`
  0%, 100% { opacity: 0.68; }
  50% { opacity: 1; }
`;

const marcoAuraPulse = keyframes`
  0%, 100% { opacity: 0.18; }
  50% { opacity: 0.42; }
`;

const marcoOrbitTurn = keyframes`
  to { transform: rotate(360deg); }
`;

export const MeridianosPainel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px;
  border-radius: 14px;
  background: rgba(16, 13, 25, 0.62);

  @media (prefers-reduced-motion: reduce) {
    &,
    & *,
    & *::before,
    & *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export const MeridianosCabecalho = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;

  p {
    margin: 6px 0 0;
    color: #c4bdca;
    font-size: 0.82rem;
  }

  @media (max-width: 599.95px) {
    flex-direction: column;
  }
`;

export const MeridianosTitulo = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #ffe9b1;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 1.12rem;

  svg {
    color: #e5c578;
  }
`;

export const MeridianosPCI = styled.div`
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  column-gap: 10px;
  padding: 8px 12px;
  border: 1px solid rgba(229, 197, 120, 0.34);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(229, 197, 120, 0.12), rgba(229, 197, 120, 0.03));

  span {
    color: #c4bdca;
    font-size: 0.63rem;
    letter-spacing: 0.08em;
  }

  strong {
    grid-row: span 2;
    color: #ffe9b1;
    font-size: 1.3rem;
  }

  small {
    color: #a89fac;
    font-size: 0.61rem;
  }
`;

export const MeridianosContador = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 16px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 233, 177, 0.12);
  border-radius: 12px;
  background: rgba(32, 26, 42, 0.62);

  .meridianos-indicador {
    display: grid;
    gap: 7px;
    min-width: 0;
  }

  .meridianos-indicador > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  span {
    color: #c4bdca;
    font-size: 0.75rem;
    line-height: 1.25;
  }

  strong {
    color: #ffe9b1;
    font-size: 0.86rem;
  }

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MeridianosProgresso = styled.div`
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);

  i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #72c9a2, #75a7d9, #a98be8);
    transition: width 0.35s ease;
  }

`;

export const MeridianosGrade = styled.div`
  display: grid;
  grid-template-columns: minmax(230px, 0.9fr) minmax(300px, 1.35fr) minmax(220px, 0.75fr);
  align-items: stretch;
  gap: 12px;

  @media (max-width: 780px) {
    grid-template-columns: minmax(0, 1fr) minmax(260px, 1.25fr);
  }

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MeridianosLista = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;

  .meridianos-caminho {
    display: grid;
    gap: 6px;
  }

  .meridianos-caminho > strong {
    padding-left: 4px;
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  @media (max-width: 780px) {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MeridianosCamada = styled.button`
  --meridiano-cor: ${({ $cor }) => $cor};
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid
    ${({ $selecionada, $aprimorada }) =>
      $selecionada || $aprimorada
        ? 'var(--meridiano-cor)'
        : 'rgba(255, 255, 255, 0.08)'};
  border-radius: 10px;
  background:
    ${({ $selecionada }) =>
      $selecionada
        ? 'color-mix(in srgb, var(--meridiano-cor) 10%, rgba(16, 13, 25, 0.92))'
        : 'rgba(32, 26, 42, 0.68)'};
  box-shadow: ${({ $aprimorada }) =>
    $aprimorada
      ? '0 0 12px color-mix(in srgb, var(--meridiano-cor) 22%, transparent)'
      : 'none'};
  color: ${({ $bloqueada }) => ($bloqueada ? '#746c78' : 'var(--meridiano-cor)')};
  text-align: left;
  cursor: ${({ $bloqueada }) => ($bloqueada ? 'pointer' : 'pointer')};
  opacity: ${({ $bloqueada }) => ($bloqueada ? 0.72 : 1)};

  > span {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  small {
    color: var(--text-muted);
    font-size: 0.58rem;
    line-height: 1.3;
  }

  strong {
    overflow: hidden;
    color: var(--text-primary);
    font-size: 0.71rem;
    text-overflow: ellipsis;
  }

  &:hover,
  &:focus-visible {
    border-color: var(--meridiano-cor);
  }

  &:focus-visible {
    outline: 2px solid var(--meridiano-cor);
    outline-offset: 2px;
  }
`;

export const MeridianosNucleo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  overflow: hidden;
  border: 1px solid rgba(229, 197, 120, 0.12);
  border-radius: 16px;
  background:
    radial-gradient(ellipse at center, rgba(229, 197, 120, 0.08), transparent 68%),
    #100d19;

  .meridianos-svg {
    display: block;
    width: min(100%, 340px);
    height: auto;
    overflow: visible;
  }

  .meridianos-imagem {
    opacity: 0.78;
    filter: brightness(0.48) saturate(0.68);
  }

  .meridianos-trilha,
  .meridianos-trilha-luz {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .meridianos-trilha {
    stroke: color-mix(in srgb, currentColor 38%, #100d19);
    stroke-width: 2px;
    opacity: 0.62;
  }

  .meridianos-trilha-luz {
    stroke-width: 4px;
    filter: drop-shadow(0 0 5px currentColor);
  }

  .meridianos-no {
    cursor: pointer;
    outline: none;
  }

  .meridianos-area-toque {
    fill: transparent;
    pointer-events: all;
  }

  .meridianos-no[data-state='locked'] {
    opacity: 0.72;
  }

  .meridianos-no-aura {
    filter: drop-shadow(0 0 6px rgba(255, 233, 177, 0.7));
  }

  .meridianos-no-selecionado {
    stroke-width: 4px;
    stroke-dasharray: 12 12;
    animation: ${nóBrilho} 1.8s ease-in-out infinite;
  }

  .meridianos-nucleo-aura,
  .meridianos-nucleo {
    transform-box: fill-box;
    transform-origin: center;
  }

  .meridianos-nucleo-aura {
    animation: ${núcleoPulse} 3s ease-in-out infinite;
  }

  .meridianos-nucleo {
    filter: drop-shadow(0 0 6px rgba(255, 233, 177, 0.78));
  }

  .meridianos-particula {
    filter: drop-shadow(0 0 3px #ffe9b1);
  }

  @media (prefers-reduced-motion: reduce) {
    .meridianos-svg animateMotion {
      display: none;
    }
  }

  > span {
    margin: -4px 0 8px;
    color: #d7c58f;
    font-size: 0.67rem;
  }

  @media (max-width: 599.95px) {
    order: 1;
  }
`;

export const MeridianosDetalhes = styled.aside`
  --meridiano-cor: ${({ $cor }) => $cor};
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--meridiano-cor) 36%, transparent);
  border-radius: 14px;
  background: radial-gradient(
    circle at top right,
    color-mix(in srgb, var(--meridiano-cor) 12%, transparent),
    rgba(16, 13, 25, 0.94) 72%
  );

  .meridianos-detalhe-caminho {
    color: var(--meridiano-cor);
    font-size: 0.64rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  h3 {
    margin: 0;
    color: var(--text-primary);
    font-family: 'Cinzel', Georgia, serif;
    font-size: 0.95rem;
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.75rem;
    line-height: 1.45;
  }

  dl {
    display: grid;
    gap: 8px;
    margin: 0;
  }

  dl div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  dt {
    color: var(--text-muted);
    font-size: 0.62rem;
  }

  dd {
    margin: 0;
    color: var(--text-primary);
    font-size: 0.72rem;
  }

  .meridianos-beneficio {
    display: grid;
    gap: 6px;
  }

  .meridianos-beneficio strong {
    color: #ffe9b1;
    font-size: 0.75rem;
  }

  .meridianos-beneficio ul {
    display: grid;
    gap: 5px;
    margin: 0;
    padding-left: 18px;
    color: var(--text-secondary);
    font-size: 0.72rem;
    line-height: 1.4;
  }

  > button {
    min-height: 38px;
    margin-top: auto;
    border: 1px solid var(--meridiano-cor);
    border-radius: 10px;
    background: linear-gradient(
      115deg,
      color-mix(in srgb, var(--meridiano-cor) 28%, #201a2a),
      #201a2a
    );
    color: var(--text-primary);
    font: inherit;
    font-size: 0.72rem;
    cursor: pointer;
  }

  > button:disabled {
    border-color: rgba(255, 255, 255, 0.09);
    background: rgba(32, 26, 42, 0.72);
    color: var(--text-muted);
    cursor: default;
  }

  @media (max-width: 599.95px) {
    order: 3;
  }
`;

export const MeridianosCamadas = styled.div`
  display: flex;
  justify-content: center;

  > span {
    color: #d7c58f;
    font-size: 0.68rem;
  }
`;

export const MeridianosNotaRede = styled.p`
  margin: 0;
  padding: 11px 14px;
  border: 1px solid rgba(255, 233, 177, 0.12);
  border-radius: 11px;
  background: rgba(32, 26, 42, 0.52);
  color: #bdb4c2;
  font-size: 0.72rem;
  line-height: 1.5;
`;

export const MeridianosMarcos = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;

  .meridianos-marco-emblema {
    position: relative;
    display: grid;
    place-items: center;
  }

  .meridianos-marco-emblema::before,
  .meridianos-marco-emblema::after {
    position: absolute;
    border-radius: 50%;
    content: '';
    pointer-events: none;
  }

  .meridianos-marco-emblema::before {
    inset: 12px;
    background: radial-gradient(
      circle,
      color-mix(in srgb, currentColor 24%, transparent),
      transparent 72%
    );
    filter: blur(7px);
    opacity: 0.42;
  }

  .meridianos-marco-emblema::after {
    inset: 6px;
    border: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
    box-shadow: 0 0 0 7px color-mix(in srgb, currentColor 9%, transparent);
    opacity: 0.64;
  }

  .meridianos-marco-emblema svg {
    position: relative;
    z-index: 1;
    width: 112px;
    height: 112px;
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.2px;
  }

  .meridianos-marco-orbita {
    fill: none;
  }

  .meridianos-marco-orbita-externa {
    stroke: color-mix(in srgb, currentColor 64%, transparent);
    stroke-dasharray: 1.5 4;
    stroke-width: 0.85px;
  }

  .meridianos-marco-orbita-interna {
    stroke: color-mix(in srgb, currentColor 38%, transparent);
    stroke-width: 0.8px;
  }

  .meridianos-marco-orbita-divina {
    stroke: color-mix(in srgb, currentColor 56%, transparent);
    stroke-dasharray: 1 3;
    stroke-width: 0.9px;
  }

  .meridianos-marco-fluxos path {
    filter: drop-shadow(0 0 2px color-mix(in srgb, currentColor 68%, transparent));
    stroke: currentColor;
    stroke-width: 1.45px;
  }

  .meridianos-marco-uniao path {
    filter: drop-shadow(0 0 3px color-mix(in srgb, currentColor 78%, transparent));
    stroke: currentColor;
    stroke-width: 1.65px;
  }

  .meridianos-marco-uniao-centro {
    fill: currentColor;
    filter: drop-shadow(0 0 5px currentColor);
    stroke: color-mix(in srgb, currentColor 72%, white);
    stroke-width: 0.9px;
  }

  .meridianos-marco-no {
    fill: currentColor;
    filter: drop-shadow(0 0 2px currentColor);
    stroke: none;
  }

  .meridianos-marco-nucleo-aura {
    fill: currentColor;
    filter: drop-shadow(0 0 8px currentColor);
    opacity: 0.28;
    stroke: none;
  }

  .meridianos-marco-nucleo {
    fill: currentColor;
    filter: drop-shadow(0 0 5px currentColor);
    stroke: color-mix(in srgb, currentColor 72%, white);
    stroke-width: 0.7px;
  }
`;

export const MeridianosMarcosGrade = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: stretch;
  gap: 10px;

  @media (max-width: 599.95px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
`;

export const MeridianosMarcosCabecalho = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;

  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: #fff0ff;
    font-family: 'Cinzel', Georgia, serif;
    font-size: 0.9rem;
  }

  h3 svg {
    color: #bba6ff;
  }

  > span {
    color: #b7adbd;
    font-size: 0.67rem;
  }

  @media (max-width: 599.95px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

export const MeridianosMarcoCard = styled.button`
  --marco-cor: ${({ $cor }) => $cor};
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 246px;
  padding: 12px 10px;
  border: 1px solid
    ${({ $desbloqueado, $selecionado }) =>
      $desbloqueado || $selecionado
        ? 'color-mix(in srgb, var(--marco-cor) 70%, transparent)'
        : 'color-mix(in srgb, var(--marco-cor) 32%, transparent)'};
  border-radius: 12px;
  background: ${({ $desbloqueado, $selecionado }) =>
    $desbloqueado || $selecionado
      ? 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 20%, transparent), transparent 62%), linear-gradient(155deg, color-mix(in srgb, var(--marco-cor) 12%, #211d32), #0c0d1c 78%)'
      : 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 10%, transparent), transparent 62%), linear-gradient(155deg, #1d1a2c, #0c0d1c 78%)'};
  box-shadow: ${({ $desbloqueado, $selecionado }) =>
    $desbloqueado
      ? '0 0 18px color-mix(in srgb, var(--marco-cor) 35%, transparent)'
      : $selecionado
        ? '0 0 12px color-mix(in srgb, var(--marco-cor) 22%, transparent)'
        : 'none'};
  color: var(--text-primary);
  font: inherit;
  text-align: center;
  opacity: ${({ $desbloqueado }) => ($desbloqueado ? 1 : 0.8)};
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease,
    opacity 0.2s ease,
    transform 0.2s ease;

  &:hover {
    border-color: var(--marco-cor);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid var(--marco-cor);
    outline-offset: 2px;
  }

  .meridianos-marco-topo {
    position: relative;
    display: grid;
    flex: 0 0 112px;
    width: 112px;
    height: 112px;
    place-items: center;
    color: var(--marco-cor);
  }

  .meridianos-marco-emblema {
    width: 112px;
    height: 112px;
  }

  .meridianos-marco-indicador {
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

  > small {
    color: var(--marco-cor);
    font-size: 1.05rem;
    font-weight: 700;
    line-height: 1;
  }

  .meridianos-marco-nome {
    font-size: 0.75rem;
    line-height: 1.3;
  }

  .meridianos-marco-estado {
    color: ${({ $desbloqueado }) => ($desbloqueado ? 'var(--marco-cor)' : 'var(--text-muted)')};
    font-size: 0.61rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  &[data-desbloqueado='true'] .meridianos-marco-emblema::before {
    animation: ${marcoAuraPulse} 4s ease-in-out infinite;
  }

  &[data-desbloqueado='true'] .meridianos-marco-emblema::after {
    animation: ${marcoOrbitTurn} 30s linear infinite;
  }

  &[data-desbloqueado='true'] .meridianos-marco-emblema {
    animation: ${nóBrilho} 3s ease-in-out infinite;
  }

  &[data-desbloqueado='true'] .meridianos-marco-emblema svg {
    animation: ${núcleoPulse} 4.5s ease-in-out infinite;
  }

  &[data-selecionado='true'] .meridianos-marco-emblema::before {
    opacity: 0.72;
  }

  &[data-selecionado='true'] .meridianos-marco-emblema::after {
    opacity: 0.92;
  }

  @media (max-width: 599.95px) {
    min-height: 214px;
    padding: 8px 5px;

    .meridianos-marco-topo,
    .meridianos-marco-emblema {
      flex-basis: 88px;
      width: 88px;
      height: 88px;
    }

    .meridianos-marco-emblema svg {
      width: 88px;
      height: 88px;
    }

    .meridianos-marco-indicador {
      top: 0;
      right: -2px;
      width: 17px;
      height: 17px;
      padding: 2px;
    }

    .meridianos-marco-nome {
      font-size: 0.68rem;
    }

    .meridianos-marco-estado {
      font-size: 0.56rem;
    }
  }
`;

export const MeridianosMarcoDetalhes = styled.section`
  --marco-cor: ${({ $cor }) => $cor};
  display: flex;
  flex-direction: column;
  gap: 12px;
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

  .meridianos-marco-detalhe-cabecalho {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 112px;
  }

  .meridianos-marco-emblema-detalhe {
    flex: 0 0 100px;
    width: 100px;
    height: 100px;
    color: var(--marco-cor);
  }

  .meridianos-marco-emblema-detalhe::before {
    inset: 7px;
    opacity: 0.72;
  }

  .meridianos-marco-emblema-detalhe::after {
    inset: 3px;
  }

  .meridianos-marco-emblema-detalhe svg {
    width: 100px;
    height: 100px;
  }

  .meridianos-marco-detalhe-identidade {
    display: grid;
    gap: 4px;
    min-width: 0;
  }

  .meridianos-marco-progresso {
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

  .meridianos-marco-estado-detalhe {
    color: var(--marco-cor);
    font-size: 0.64rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .meridianos-marco-descricao,
  .meridianos-marco-requisito,
  .meridianos-marco-habilidade {
    margin: 0;
    padding-top: 12px;
    border-top: 1px solid color-mix(in srgb, var(--marco-cor) 24%, transparent);
  }

  .meridianos-marco-descricao,
  .meridianos-marco-requisito,
  .meridianos-marco-habilidade p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.78rem;
    line-height: 1.45;
  }

  .meridianos-marco-requisito {
    padding-left: 10px;
    border-left: 2px solid var(--marco-cor);
    border-top: 0;
    background: color-mix(in srgb, var(--marco-cor) 6%, transparent);
  }

  .meridianos-marco-habilidade > strong {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--marco-cor);
    font-size: 0.86rem;
  }

  .meridianos-marco-habilidade > strong svg {
    flex: 0 0 auto;
  }

  .meridianos-marco-habilidade p {
    margin-top: 8px;
  }

  .meridianos-marco-habilidade > small {
    display: block;
    margin-top: 10px;
    color: var(--text-muted);
    font-size: 0.68rem;
  }

  @media (max-width: 599.95px) {
    .meridianos-marco-detalhe-cabecalho {
      gap: 10px;
      min-height: 88px;
    }

    .meridianos-marco-emblema-detalhe {
      flex-basis: 76px;
      width: 76px;
      height: 76px;
    }

    .meridianos-marco-emblema-detalhe svg {
      width: 76px;
      height: 76px;
    }

    .meridianos-marco-progresso {
      font-size: 1.1rem;
    }

    h4 {
      font-size: 0.86rem;
    }
  }
`;

export const MeridianosEfeitos = styled.details`
  overflow: hidden;
  border: 1px solid rgba(187, 166, 255, 0.22);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);

  > summary {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 13px;
    color: #d8c6ff;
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
    border-right: 1.5px solid #d8c6ff;
    border-bottom: 1.5px solid #d8c6ff;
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
    border: 1px solid rgba(187, 166, 255, 0.24);
    border-radius: 999px;
    background: rgba(187, 166, 255, 0.08);
    color: var(--text-primary);
    font-size: 0.67rem;
  }
`;

export const MeridianosEfeitosConteudo = styled.div`
  display: grid;
  gap: 9px;
  padding: 0 13px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);

  > p {
    margin: 9px 0 0;
    color: var(--text-muted);
    font-size: 0.67rem;
  }

  .meridianos-efeitos-vazio {
    color: var(--text-secondary);
    font-size: 0.72rem;
  }
`;

export const MeridianosEfeitosLista = styled.div`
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

export const MeridianosEfeitoItem = styled.div`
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
