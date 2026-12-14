import styled, { keyframes } from 'styled-components';

const orbit = keyframes`
  from {
    transform: rotate(var(--orbit-angle));
  }
  to {
    transform: rotate(calc(var(--orbit-angle) + 360deg));
  }
`;

const nucleusPulse = keyframes`
  0%, 100% {
    transform: scale(0.96);
    opacity: 0.88;
  }
  50% {
    transform: scale(1.04);
    opacity: 1;
  }
`;

const particleGlow = keyframes`
  0%, 100% {
    opacity: 0.58;
    filter: drop-shadow(0 0 1px var(--layer-color));
  }
  50% {
    opacity: 1;
    filter: drop-shadow(0 0 4px var(--layer-color));
  }
`;

const backgroundStarTwinkle = keyframes`
  0%, 100% {
    opacity: 0.12;
    filter: drop-shadow(0 0 1px #a9cfff);
  }
  50% {
    opacity: 0.42;
    filter: drop-shadow(0 0 3px #dceaff);
  }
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

export const DantianPainel = styled.div`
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

export const DantianCabecalho = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;

  > div:first-child {
    min-width: 0;
  }

  p {
    margin: 6px 0 0;
    color: #c4bdca;
    font-size: 0.82rem;
  }

  @media (max-width: 599.95px) {
    flex-direction: column;
  }
`;

export const DantianTitulo = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #ffe9b1;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1.12rem;

  svg {
    color: #e5c578;
  }
`;

export const DantianPCI = styled.div`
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
    text-align: right;
  }

  small {
    color: #a89fac;
    font-size: 0.61rem;
  }
`;

export const DantianContador = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px 12px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 233, 177, 0.12);
  border-radius: 12px;
  background: rgba(32, 26, 42, 0.62);

  > span {
    color: #c4bdca;
    font-size: 0.77rem;
  }

  > strong {
    color: #ffe9b1;
    font-size: 0.88rem;
    font-variant-numeric: tabular-nums;
  }
`;

export const DantianProgresso = styled.div`
  grid-column: 1 / -1;
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);

  > i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #a77a34, #e5c578, #ffe9b1);
    box-shadow: 0 0 10px rgba(229, 197, 120, 0.5);
    transition: width 0.35s ease;
  }
`;

export const DantianGrade = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
  align-items: stretch;
  gap: 16px;

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const DantianNucleo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 4px 8px;
  overflow: hidden;
  border: 1px solid rgba(229, 197, 120, 0.12);
  border-radius: 16px;
  background:
    radial-gradient(ellipse at center, rgba(229, 197, 120, 0.08), transparent 68%),
    #100d19;

  .dantian-svg {
    display: block;
    width: min(100%, 430px);
    height: auto;
    overflow: visible;
  }

  .dantian-layer {
    color: #4b3d40;
  }

  .dantian-ring {
    fill: none;
    stroke: #4b3d40;
    stroke-width: 1.05;
    stroke-dasharray: 2.5 4;
    transition:
      stroke 0.55s ease,
      stroke-width 0.55s ease,
      filter 0.55s ease,
      opacity 0.55s ease;
  }

  .dantian-layer-next .dantian-ring {
    stroke: var(--layer-color);
    stroke-width: 1.15;
    stroke-dasharray: 3 4;
  }

  .dantian-layer-unlocked .dantian-ring {
    stroke: var(--layer-color);
    stroke-width: 1.6;
    stroke-dasharray: none;
    filter: drop-shadow(0 0 3px var(--layer-color));
  }

  .dantian-orbit {
    fill: none;
    stroke: #4b3d40;
    stroke-width: 0.85;
    stroke-dasharray: 2 4.5;
    transform-box: fill-box;
    transform-origin: center;
    animation: ${orbit} var(--orbit-duration, 42s) linear infinite;
    transition:
      stroke 0.55s ease,
      stroke-width 0.55s ease,
      filter 0.55s ease;
  }

  .dantian-layer-next .dantian-orbit {
    stroke: var(--layer-color);
    stroke-dasharray: 2 4;
  }

  .dantian-layer-unlocked .dantian-orbit {
    stroke: var(--layer-color);
    stroke-width: 1.15;
    stroke-dasharray: none;
    filter: drop-shadow(0 0 3px var(--layer-color));
  }

  .dantian-particle {
    fill: #4b3d40;
    opacity: 0.42;
    transition:
      fill 0.55s ease,
      opacity 0.55s ease,
      filter 0.55s ease;
  }

  .dantian-layer-next .dantian-particle {
    fill: var(--layer-color);
    opacity: 0.62;
  }

  .dantian-layer-unlocked .dantian-particle {
    fill: var(--layer-color);
    animation: ${particleGlow} 2.7s ease-in-out infinite;
  }

  .dantian-background-star {
    fill: #dceaff;
    animation: ${backgroundStarTwinkle} 5s ease-in-out infinite;
  }

  .dantian-core-aura {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${nucleusPulse} 3.2s ease-in-out infinite;
    filter: drop-shadow(0 0 8px var(--core-color));
    transition:
      opacity 0.65s ease,
      filter 0.65s ease;
  }

  .dantian-core {
    stroke: #ffe9b1;
    stroke-width: 1.1;
    filter: drop-shadow(0 0 6px rgba(255, 233, 177, 0.9));
  }

  .dantian-star {
    fill: #e5c578;
    filter: drop-shadow(0 0 3px rgba(255, 233, 177, 0.9));
  }

  .dantian-star-highlight {
    fill: #fff9e8;
    opacity: 0.92;
  }

  > span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: -6px;
    color: #d7c58f;
    font-size: 0.67rem;
    letter-spacing: 0.04em;
  }

  @media (prefers-reduced-motion: reduce) {
    .dantian-orbit,
    .dantian-particle,
    .dantian-core-aura,
    .dantian-background-star {
      animation: none;
    }

    .dantian-orbit {
      transform: rotate(var(--orbit-angle));
    }
  }
`;

export const DantianCamadas = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 7px;
  min-width: 0;
  min-height: 0;
`;

export const DantianListaCamadas = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  max-height: 350px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 4px;
  scrollbar-color: rgba(229, 197, 120, 0.62) rgba(229, 197, 120, 0.08);
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    width: 7px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 999px;
    background: rgba(229, 197, 120, 0.08);
  }

  &::-webkit-scrollbar-thumb {
    border: 1px solid rgba(32, 26, 42, 0.7);
    border-radius: 999px;
    background: linear-gradient(180deg, #ffe9b1, #a77a34);
  }

  @media (max-width: 599.95px) {
    flex: 0 1 auto;
    max-height: min(360px, 50vh);
  }
`;

export const DantianCamada = styled.div`
  --camada-cor: ${({ $estado }) =>
    $estado === 'aprimorada' ? '#e5c578' : $estado === 'proxima' ? '#c0a76e' : '#4b3d40'};
  display: grid;
  flex: 0 0 auto;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-width: 0;
  min-height: 60px;
  box-sizing: border-box;
  padding: 4px 9px;
  border: 1px solid
    ${({ $estado }) =>
      $estado === 'aprimorada'
        ? 'rgba(229, 197, 120, 0.52)'
        : $estado === 'proxima'
          ? 'rgba(192, 167, 110, 0.35)'
          : 'rgba(75, 61, 64, 0.5)'};
  border-radius: 11px;
  background: ${({ $estado }) =>
    $estado === 'aprimorada'
      ? 'linear-gradient(120deg, rgba(229, 197, 120, 0.11), #201a2a 64%)'
      : $estado === 'proxima'
        ? 'linear-gradient(120deg, rgba(192, 167, 110, 0.08), #201a2a 64%)'
        : '#201a2a'};
  opacity: ${({ $estado }) => ($estado === 'bloqueada' ? 0.68 : 1)};
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    opacity 0.2s ease;

  .dantian-camada-numero {
    display: grid;
    width: 26px;
    height: 26px;
    place-items: center;
    border: 1px solid color-mix(in srgb, var(--camada-cor) 55%, transparent);
    border-radius: 50%;
    color: var(--camada-cor);
    font-size: 0.72rem;
    font-weight: 700;
  }

  .dantian-camada-conteudo {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .dantian-camada-conteudo strong {
    color: ${({ $estado }) => ($estado === 'bloqueada' ? '#c0b7bd' : '#fff1c7')};
    font-size: 0.72rem;
  }

  .dantian-camada-conteudo small {
    color: #b7adbd;
    font-size: 0.62rem;
    line-height: 1.3;
  }

  .dantian-camada-conteudo b {
    color: var(--camada-cor);
    font-size: 0.61rem;
    line-height: 1.25;
  }

  .dantian-camada-estado {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--camada-cor);
  }

  .dantian-camada-estado small {
    font-size: 0.56rem;
    white-space: nowrap;
  }
`;

export const DantianBotaoAprimorar = styled.button`
  position: sticky;
  z-index: 2;
  bottom: 8px;
  width: 100%;
  min-height: 42px;
  margin-top: 3px;
  padding: 9px 14px;
  border: 1px solid rgba(255, 233, 177, 0.58);
  border-radius: 12px;
  background: linear-gradient(115deg, #a77a34, #e5c578 58%, #ffe9b1);
  box-shadow: 0 5px 18px rgba(229, 197, 120, 0.18);
  color: #201a2a;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    filter 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    filter: brightness(1.08);
    box-shadow: 0 7px 22px rgba(229, 197, 120, 0.3);
  }

  &:focus-visible {
    outline: 2px solid #fff9e8;
    outline-offset: 2px;
  }

  &:disabled {
    border-color: rgba(255, 233, 177, 0.2);
    background: #4b3d40;
    box-shadow: none;
    color: #c0b7bd;
    cursor: default;
  }
`;

export const DantianMarcos = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 599.95px) {
    gap: 6px;
  }
`;

export const DantianMarco = styled.button`
  --marco-cor: ${({ $cor }) => $cor};
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 5px;
  height: 100%;
  min-width: 0;
  min-height: 198px;
  padding: 12px 10px;
  border: 1px solid
    ${({ $alcancado, $selecionado }) =>
      $alcancado || $selecionado
        ? 'color-mix(in srgb, var(--marco-cor) 72%, transparent)'
        : 'color-mix(in srgb, var(--marco-cor) 34%, transparent)'};
  border-radius: 12px;
  background:
    ${({ $alcancado }) =>
      $alcancado
        ? 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 20%, transparent), transparent 62%), linear-gradient(155deg, color-mix(in srgb, var(--marco-cor) 12%, #211d32), #0c0d1c 78%)'
        : 'radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--marco-cor) 10%, transparent), transparent 62%), linear-gradient(155deg, #1d1a2c, #0c0d1c 78%)'};
  box-shadow: ${({ $alcancado }) =>
    $alcancado
      ? '0 0 18px color-mix(in srgb, var(--marco-cor) 32%, transparent)'
      : 'none'};
  color: inherit;
  font: inherit;
  text-align: center;
  opacity: ${({ $alcancado }) => ($alcancado ? 1 : 0.84)};
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;

  .dantian-marco-topo {
    position: relative;
    display: grid;
    flex: 0 0 100px;
    width: 100px;
    height: 100px;
    place-items: center;
    color: var(--marco-cor);
  }

  .dantian-marco-emblema {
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

  .dantian-marco-emblema::before,
  .dantian-marco-emblema::after {
    position: absolute;
    border-radius: 50%;
    content: '';
    pointer-events: none;
  }

  .dantian-marco-emblema::before {
    inset: 12px;
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--marco-cor) 24%, transparent),
      transparent 72%
    );
    filter: blur(7px);
    opacity: 0.42;
  }

  .dantian-marco-emblema::after {
    inset: 6px;
    border: 1px dashed color-mix(in srgb, var(--marco-cor) 70%, transparent);
    box-shadow: 0 0 0 7px color-mix(in srgb, var(--marco-cor) 9%, transparent);
    opacity: 0.64;
  }

  .dantian-marco-nucleo {
    position: relative;
    z-index: 1;
    width: 100px;
    height: 100px;
    overflow: visible;
    filter: drop-shadow(0 0 8px color-mix(in srgb, var(--marco-cor) 58%, transparent));
  }

  .dantian-marco-nucleo circle,
  .dantian-marco-nucleo ellipse,
  .dantian-marco-nucleo path {
    fill: none;
    stroke: currentColor;
  }

  .dantian-marco-nucleo circle:nth-of-type(2) {
    fill: color-mix(in srgb, var(--marco-cor) 18%, transparent);
  }

  .dantian-marco-nucleo path {
    fill: currentColor;
    stroke: none;
  }

  .dantian-marco-indicador {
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
    font-size: 0.82rem;
  }

  > .dantian-marco-nome {
    color: var(--text-primary);
    font-size: 0.72rem;
    line-height: 1.3;
  }

  > .dantian-marco-estado {
    color: ${({ $alcancado }) => ($alcancado ? 'var(--marco-cor)' : 'var(--text-muted)')};
    font-size: 0.61rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  > small {
    color: var(--text-secondary);
    font-size: 0.61rem;
    line-height: 1.3;
  }

  &[data-alcancado='true'] .dantian-marco-emblema::before {
    animation: ${marcoAuraPulse} 4s ease-in-out infinite;
  }

  &[data-alcancado='true'] .dantian-marco-emblema::after {
    animation: ${marcoOrbitTurn} 30s linear infinite;
  }

  &[data-alcancado='true'] .dantian-marco-emblema {
    animation: ${marcoParticleTwinkle} 3s ease-in-out infinite;
  }

  &[data-alcancado='true'] .dantian-marco-nucleo {
    animation: ${nucleusPulse} 4.5s ease-in-out infinite;
  }

  &:hover {
    border-color: var(--marco-cor);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid var(--marco-cor);
    outline-offset: 2px;
  }

  @media (max-width: 599.95px) {
    min-height: 158px;
    padding: 8px 4px;

    .dantian-marco-topo,
    .dantian-marco-emblema {
      flex-basis: 66px;
      width: 66px;
      height: 66px;
    }

    .dantian-marco-nucleo {
      width: 66px;
      height: 66px;
    }

    .dantian-marco-indicador {
      top: 0;
      right: -2px;
      width: 17px;
      height: 17px;
      padding: 2px;
    }

    > .dantian-marco-nome {
      font-size: 0.6rem;
      line-height: 1.2;
    }

    > .dantian-marco-estado {
      font-size: 0.5rem;
    }

    > small {
      min-height: 3.9em;
    }
  }
`;

export const DantianMarcoDetalhes = styled.div`
  --marco-cor: ${({ $cor }) => $cor};
  display: grid;
  gap: 8px;
  margin-top: 10px;
  padding: 13px;
  border: 1px solid color-mix(in srgb, var(--marco-cor) 48%, transparent);
  border-radius: 12px;
  background: radial-gradient(
    circle at top right,
    color-mix(in srgb, var(--marco-cor) 11%, transparent),
    rgba(16, 13, 25, 0.94) 72%
  );

  .cultivo-marco-detalhe-emblema .dantian-marco-nucleo circle,
  .cultivo-marco-detalhe-emblema .dantian-marco-nucleo ellipse,
  .cultivo-marco-detalhe-emblema .dantian-marco-nucleo path {
    fill: none;
    stroke: currentColor;
  }

  .cultivo-marco-detalhe-emblema .dantian-marco-nucleo circle:nth-of-type(2) {
    fill: color-mix(in srgb, currentColor 18%, transparent);
  }

  .cultivo-marco-detalhe-emblema .dantian-marco-nucleo path {
    fill: currentColor;
    stroke: none;
  }

  p,
  ul,
  > strong {
    color: var(--text-secondary);
    font-size: 0.72rem;
  }

  p {
    margin: 0;
  }

  ul {
    display: grid;
    gap: 4px;
    margin: 0;
    padding-left: 18px;
  }
`;

export const DantianBeneficiosAdquiridos = styled.details`
  overflow: hidden;
  border: 1px solid rgba(229, 197, 120, 0.24);
  border-radius: 12px;
  background: rgba(32, 26, 42, 0.58);

  > summary {
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 42px;
    padding: 9px 12px;
    color: #ffe9b1;
    cursor: pointer;
    list-style: none;
  }

  > summary::-webkit-details-marker {
    display: none;
  }

  > summary::after {
    width: 7px;
    height: 7px;
    margin: -4px 3px 0 auto;
    border-right: 1.5px solid #e5c578;
    border-bottom: 1.5px solid #e5c578;
    content: '';
    transform: rotate(45deg);
  }

  &[open] > summary::after {
    margin-top: 3px;
    transform: rotate(225deg);
  }

  > summary > strong {
    font-size: 0.78rem;
  }

  > summary > span {
    display: grid;
    min-width: 22px;
    height: 22px;
    place-items: center;
    border: 1px solid rgba(229, 197, 120, 0.25);
    border-radius: 999px;
    color: var(--text-primary);
    font-size: 0.67rem;
  }

  .dantian-beneficios-conteudo {
    display: grid;
    gap: 8px;
    padding: 0 12px 12px;
  }

  .dantian-beneficios-conteudo > p,
  .dantian-beneficios-conteudo > small {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.67rem;
  }
`;

export const DantianBeneficiosLista = styled.div`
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

export const DantianBeneficioItem = styled.div`
  --beneficio-cor: ${({ $cor }) => $cor};
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 8px;
  padding: 9px 10px;
  border: 1px solid color-mix(in srgb, var(--beneficio-cor) 28%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--beneficio-cor) 5%, rgba(16, 13, 25, 0.7));

  > svg {
    color: var(--beneficio-cor);
  }

  > span {
    display: grid;
    gap: 3px;
  }

  strong {
    color: var(--text-primary);
    font-size: 0.72rem;
  }

  small {
    color: var(--text-secondary);
    font-size: 0.68rem;
  }
`;
