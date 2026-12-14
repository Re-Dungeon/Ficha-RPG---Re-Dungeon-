import styled, { keyframes } from 'styled-components';

const auraPulse = keyframes`
  0%, 100% {
    transform: scale(0.9);
    opacity: 0.68;
  }
  50% {
    transform: scale(1.12);
    opacity: 1;
  }
`;

const starTwinkle = keyframes`
  0%, 100% { opacity: 0.28; }
  50% { opacity: 1; }
`;

const waveFlow = keyframes`
  to { stroke-dashoffset: -96; }
`;

const waveBreath = keyframes`
  0%, 100% { opacity: 0.48; }
  50% { opacity: 0.94; }
`;

const platformPulse = keyframes`
  0%, 100% { opacity: 0.72; }
  50% { opacity: 0.96; }
`;

const orbitTurn = keyframes`
  to { transform: rotate(360deg); }
`;

const marcoLotusPulse = keyframes`
  0%, 100% { transform: scale(0.96); }
  50% { transform: scale(1.04); }
`;

const marcoAuraPulse = keyframes`
  0%, 100% { opacity: 0.18; }
  50% { opacity: 0.42; }
`;

const marcoParticleTwinkle = keyframes`
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
`;

export const MarEspiritualPainel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px;
  border-radius: 14px;
  background: rgba(12, 13, 28, 0.72);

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

export const MarEspiritualCabecalho = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;

  > div:first-child {
    min-width: 0;
  }

  p {
    margin: 6px 0 0;
    color: #c3bfd5;
    font-size: 0.82rem;
  }

  @media (max-width: 599.95px) {
    flex-direction: column;
  }
`;

export const MarEspiritualTitulo = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #fff0ff;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1.12rem;

  svg {
    color: #bba6ff;
  }
`;

export const MarEspiritualPCI = styled.div`
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  column-gap: 10px;
  padding: 8px 12px;
  border: 1px solid rgba(187, 166, 255, 0.34);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(187, 166, 255, 0.13), rgba(92, 111, 190, 0.04));

  span {
    color: #c3bfd5;
    font-size: 0.63rem;
    letter-spacing: 0.08em;
  }

  strong {
    grid-row: span 2;
    color: #fff0ff;
    font-size: 1.3rem;
    text-align: right;
  }

  small {
    color: #a8a5be;
    font-size: 0.61rem;
  }
`;

export const MarEspiritualContador = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px 12px;
  padding: 10px 12px;
  border: 1px solid rgba(187, 166, 255, 0.17);
  border-radius: 12px;
  background: rgba(27, 24, 44, 0.75);

  > span {
    color: #c3bfd5;
    font-size: 0.77rem;
  }

  > strong {
    color: #e2d6ff;
    font-size: 0.88rem;
    font-variant-numeric: tabular-nums;
  }
`;

export const MarEspiritualProgresso = styled.div`
  grid-column: 1 / -1;
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);

  > i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #5c6fbe, #bba6ff, #fff0ff);
    box-shadow: 0 0 10px rgba(187, 166, 255, 0.55);
    transition: width 0.35s ease;
  }
`;

export const MarEspiritualGrade = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(300px, 1.05fr);
  align-items: start;
  gap: 16px;

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MarEspiritualOceano = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-width: 0;
  padding: 8px;
  overflow: hidden;
  border: 1px solid rgba(187, 166, 255, 0.22);
  border-radius: 16px;
  background:
    radial-gradient(ellipse at 50% 16%, rgba(187, 166, 255, 0.16), transparent 46%),
    linear-gradient(180deg, #10182f, #070a15 78%, #10182f);

  .mar-espiritual-svg {
    display: block;
    width: min(100%, 500px);
    height: auto;
    overflow: visible;
  }

  .mar-espiritual-cielo {
    fill: url(#mar-espiritual-fundo);
  }

  .mar-espiritual-estrela {
    fill: #e8e8ff;
    filter: drop-shadow(0 0 2px rgba(205, 223, 255, 0.86));
    animation: ${starTwinkle} 4s ease-in-out infinite;
  }

  .mar-espiritual-nevoa {
    mix-blend-mode: screen;
    opacity: 0.78;
  }

  .mar-espiritual-feixe-aura {
    fill: none;
    stroke-linecap: round;
    opacity: var(--aura-intensity);
    filter: drop-shadow(0 0 9px rgba(187, 166, 255, 0.5));
  }

  .mar-espiritual-feixe {
    fill: none;
    stroke-linecap: round;
    filter: drop-shadow(0 0 4px rgba(216, 198, 255, 0.55));
  }

  .mar-espiritual-onda {
    fill: none;
    stroke: var(--profundidade-cor);
    stroke-width: 1.4;
    stroke-dasharray: 5 10;
    opacity: 0.08;
  }

  .mar-espiritual-plataforma {
    fill: rgba(5, 9, 20, 0.76);
    stroke: rgba(130, 145, 180, 0.24);
    stroke-width: 1.1;
  }

  .mar-espiritual-corrente {
    fill: none;
    stroke: rgba(154, 168, 205, 0.16);
    stroke-width: 0.8;
    stroke-dasharray: 3 8;
  }

  .mar-espiritual-nucleo-aura {
    fill: url(#mar-espiritual-nucleo);
    opacity: 0.08;
  }

  .mar-espiritual-nucleo {
    fill: #11182a;
    stroke: rgba(160, 174, 207, 0.38);
    stroke-width: 1;
  }

  .mar-espiritual-numero-fundo {
    fill: #080c18;
    stroke: rgba(151, 165, 198, 0.36);
    stroke-width: 1;
  }

  .mar-espiritual-numero-svg {
    fill: #8993ad;
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 8px;
    font-weight: 700;
    text-anchor: middle;
  }

  .mar-espiritual-marco-svg {
    fill: var(--profundidade-cor);
    filter: drop-shadow(0 0 3px color-mix(in srgb, var(--profundidade-cor) 70%, transparent));
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 6px;
    font-weight: 700;
    letter-spacing: 0.3px;
    text-anchor: middle;
  }

  .mar-espiritual-estado-bloqueada {
    opacity: 0.54;
  }

  .mar-espiritual-estado-proxima .mar-espiritual-plataforma {
    fill: color-mix(in srgb, var(--profundidade-cor) 7%, #080c18);
    stroke: color-mix(in srgb, var(--profundidade-cor) 52%, #35405a);
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--profundidade-cor) 30%, transparent));
  }

  .mar-espiritual-estado-proxima .mar-espiritual-corrente {
    stroke: color-mix(in srgb, var(--profundidade-cor) 70%, transparent);
    opacity: 0.4;
  }

  .mar-espiritual-estado-proxima .mar-espiritual-nucleo-aura {
    opacity: 0.46;
    filter: drop-shadow(0 0 5px var(--profundidade-cor));
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-onda {
    stroke: var(--profundidade-cor);
    stroke-width: 1.8;
    stroke-dasharray: 10 8;
    opacity: 0.82;
    filter: drop-shadow(0 0 4px var(--profundidade-cor));
    animation:
      ${waveFlow} 9s linear infinite,
      ${waveBreath} 4s ease-in-out infinite;
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-plataforma {
    fill: color-mix(in srgb, var(--profundidade-cor) 12%, #080c18);
    stroke: var(--profundidade-cor);
    stroke-width: 1.5;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--profundidade-cor) 72%, transparent));
    animation: ${platformPulse} 4s ease-in-out infinite;
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-corrente {
    stroke: var(--profundidade-cor);
    stroke-width: 1.25;
    stroke-dasharray: 8 5;
    opacity: 0.9;
    filter: drop-shadow(0 0 4px var(--profundidade-cor));
    animation: ${waveFlow} 9s linear infinite;
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-nucleo-aura {
    opacity: 0.88;
    filter: drop-shadow(0 0 6px var(--profundidade-cor));
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-nucleo {
    fill: #fff8ff;
    stroke: var(--profundidade-cor);
    filter: drop-shadow(0 0 5px var(--profundidade-cor));
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-numero-fundo {
    fill: color-mix(in srgb, var(--profundidade-cor) 18%, #080c18);
    stroke: var(--profundidade-cor);
  }

  .mar-espiritual-estado-desbloqueada .mar-espiritual-numero-svg {
    fill: #fff8ff;
  }

  .mar-espiritual-alma-aura {
    fill: url(#mar-espiritual-alma);
    opacity: var(--aura-intensity);
    filter: drop-shadow(0 0 12px rgba(187, 166, 255, 0.9));
    transform-box: fill-box;
    transform-origin: center;
    animation: ${auraPulse} 5s ease-in-out infinite;
  }

  .mar-espiritual-orbita {
    fill: none;
    stroke: rgba(226, 221, 255, 0.46);
    stroke-width: 0.9;
    transform-box: fill-box;
    transform-origin: center;
  }

  .mar-espiritual-orbita-externa {
    stroke-dasharray: 2 5;
    animation: ${orbitTurn} 38s linear infinite;
  }

  .mar-espiritual-orbita-interna {
    stroke: rgba(123, 201, 255, 0.52);
    stroke-dasharray: 1 4;
    animation: ${orbitTurn} 28s linear infinite reverse;
  }

  .mar-espiritual-lotus {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${auraPulse} 5s ease-in-out infinite;
  }

  .mar-espiritual-petala {
    fill: url(#mar-espiritual-alma);
    stroke: rgba(255, 248, 255, 0.88);
    stroke-width: 1;
    opacity: 0.78;
    filter: drop-shadow(0 0 5px rgba(187, 166, 255, 0.84));
  }

  .mar-espiritual-alma-centro {
    fill: #fff8ff;
    stroke: #e3d8ff;
    stroke-width: 1.5;
    filter: drop-shadow(0 0 8px #fff0ff);
  }

  .mar-espiritual-estrela-alma {
    fill: #f4d58e;
    stroke: #fff8e6;
    stroke-width: 0.8;
    filter: drop-shadow(0 0 5px #f4d58e);
  }

  > span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-top: -6px;
    color: #d6cbff;
    font-size: 0.67rem;
    letter-spacing: 0.04em;
  }

  @media (prefers-reduced-motion: reduce) {
    .mar-espiritual-estrela,
    .mar-espiritual-onda,
    .mar-espiritual-corrente,
    .mar-espiritual-alma-aura,
    .mar-espiritual-lotus,
    .mar-espiritual-orbita,
    .mar-espiritual-estado-desbloqueada .mar-espiritual-plataforma {
      animation: none;
    }
  }
`;

export const MarEspiritualProfundidades = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  max-height: 568px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 4px;
  scrollbar-color: rgba(187, 166, 255, 0.42) rgba(255, 255, 255, 0.04);
  scrollbar-width: thin;

  @media (max-width: 760px) {
    max-height: 58vh;
  }
`;

export const MarEspiritualProfundidade = styled.div`
  --profundidade-cor: ${({ $estado }) =>
    $estado === 'aprimorada' ? '#d8c6ff' : $estado === 'proxima' ? '#a695d3' : '#55516c'};
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid
    ${({ $estado }) =>
      $estado === 'aprimorada'
        ? 'rgba(187, 166, 255, 0.52)'
        : $estado === 'proxima'
          ? 'rgba(166, 149, 211, 0.38)'
          : 'rgba(85, 81, 108, 0.46)'};
  border-radius: 11px;
  background: ${({ $estado }) =>
    $estado === 'aprimorada'
      ? 'linear-gradient(120deg, rgba(187, 166, 255, 0.13), #1b182c 64%)'
      : $estado === 'proxima'
        ? 'linear-gradient(120deg, rgba(166, 149, 211, 0.09), #1b182c 64%)'
        : '#1b182c'};
  opacity: ${({ $estado }) => ($estado === 'bloqueada' ? 0.68 : 1)};
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    opacity 0.2s ease;

  .mar-espiritual-numero {
    display: grid;
    width: 26px;
    height: 26px;
    place-items: center;
    border: 1px solid color-mix(in srgb, var(--profundidade-cor) 55%, transparent);
    border-radius: 50%;
    color: var(--profundidade-cor);
    font-size: 0.72rem;
    font-weight: 700;
  }

  .mar-espiritual-conteudo {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .mar-espiritual-conteudo strong {
    color: ${({ $estado }) => ($estado === 'bloqueada' ? '#c1bdcc' : '#fff0ff')};
    font-size: 0.72rem;
  }

  .mar-espiritual-conteudo small {
    color: #aaa6bb;
    font-size: 0.62rem;
    line-height: 1.3;
  }

  .mar-espiritual-beneficio {
    color: #d8c6ff;
    font-size: 0.62rem;
    line-height: 1.3;
  }

  .mar-espiritual-estado {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--profundidade-cor);
  }

  .mar-espiritual-estado small {
    font-size: 0.56rem;
    white-space: nowrap;
  }
`;

export const MarEspiritualBotaoExpandir = styled.button`
  width: 100%;
  min-height: 42px;
  margin-top: 3px;
  padding: 9px 14px;
  border: 1px solid rgba(255, 240, 255, 0.62);
  border-radius: 12px;
  background: linear-gradient(115deg, #6956ad, #bba6ff 58%, #fff0ff);
  box-shadow: 0 5px 18px rgba(187, 166, 255, 0.2);
  color: #17162f;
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
    box-shadow: 0 7px 22px rgba(187, 166, 255, 0.32);
  }

  &:focus-visible {
    outline: 2px solid #fff0ff;
    outline-offset: 2px;
  }

  &:disabled {
    border-color: rgba(255, 240, 255, 0.2);
    background: #55516c;
    box-shadow: none;
    color: #c1bdcc;
    cursor: default;
  }
`;

export const MarEspiritualSecaoTitulo = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 9px;
  color: #fff0ff;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 0.9rem;

  svg {
    color: #bba6ff;
  }
`;

export const MarEspiritualMarcos = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 599.95px) {
    gap: 6px;
  }
`;

export const MarEspiritualMarco = styled.button`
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

  .mar-espiritual-marco-topo {
    position: relative;
    display: grid;
    flex: 0 0 100px;
    width: 100px;
    height: 100px;
    place-items: center;
    color: var(--marco-cor);
  }

  .mar-espiritual-marco-topo > svg:first-child {
    width: 100px;
    height: 100px;
    overflow: visible;
  }

  .mar-espiritual-lotus-aura {
    fill: var(--marco-cor);
    opacity: 0.2;
    filter: drop-shadow(0 0 12px color-mix(in srgb, var(--marco-cor) 68%, transparent));
  }

  .mar-espiritual-lotus-orbita {
    fill: none;
    stroke: color-mix(in srgb, var(--marco-cor) 72%, #fff0ff);
    stroke-width: 0.45;
    opacity: 0.66;
    transform-box: fill-box;
    transform-origin: center;
  }

  .mar-espiritual-lotus-orbita-externa {
    stroke-dasharray: 1.5 2.5;
    opacity: 0.46;
  }

  .mar-espiritual-lotus-orbita-interna {
    stroke-dasharray: 1 3;
    opacity: 0.68;
  }

  .mar-espiritual-lotus-particulas {
    fill: #fff0ff;
    filter: drop-shadow(0 0 2px var(--marco-cor));
  }

  .mar-espiritual-lotus-particulas circle {
    opacity: 0.52;
  }

  .mar-espiritual-lotus-petalas {
    fill: color-mix(in srgb, var(--marco-cor) 68%, #fff0ff);
    stroke: var(--marco-cor);
    stroke-width: 0.8;
    opacity: 0.9;
    transform-box: fill-box;
    transform-origin: center;
  }

  .mar-espiritual-lotus-centro {
    fill: #fff0ff;
    filter: drop-shadow(0 0 3px var(--marco-cor));
  }

  .mar-espiritual-marco-indicador {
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

  strong {
    color: var(--marco-cor);
    font-size: 0.83rem;
  }

  .mar-espiritual-marco-nome {
    color: var(--text-primary);
    font-size: 0.68rem;
    line-height: 1.3;
  }

  .mar-espiritual-marco-estado {
    color: ${({ $alcancado }) => ($alcancado ? 'var(--marco-cor)' : 'var(--text-muted)')};
    font-size: 0.61rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-aura {
    animation: ${marcoAuraPulse} 4s ease-in-out infinite;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-orbita-externa {
    animation: ${orbitTurn} 30s linear infinite;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-orbita-interna {
    animation: ${orbitTurn} 22s linear infinite reverse;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-petalas {
    animation: ${marcoLotusPulse} 4.5s ease-in-out infinite;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-particulas circle {
    animation: ${marcoParticleTwinkle} 3s ease-in-out infinite;
  }

  &[data-alcancado='true'] .mar-espiritual-lotus-particulas circle:nth-child(2n) {
    animation-delay: -1.5s;
  }

  @media (max-width: 599.95px) {
    min-height: 158px;
    padding: 8px 4px;

    .mar-espiritual-marco-nome {
      font-size: 0.6rem;
      line-height: 1.2;
    }

    .mar-espiritual-marco-topo {
      flex-basis: 66px;
      width: 66px;
      height: 66px;
    }

    .mar-espiritual-marco-topo > svg:first-child {
      width: 66px;
      height: 66px;
    }

    .mar-espiritual-marco-indicador {
      top: 0;
      right: -2px;
      width: 17px;
      height: 17px;
      padding: 2px;
    }

    .mar-espiritual-marco-estado {
      font-size: 0.5rem;
    }
  }
`;

export const MarEspiritualMarcoDetalhes = styled.div`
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

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-aura {
    fill: var(--marco-cor);
    opacity: 0.2;
    filter: drop-shadow(0 0 12px color-mix(in srgb, var(--marco-cor) 68%, transparent));
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-orbita {
    fill: none;
    stroke: color-mix(in srgb, var(--marco-cor) 72%, #fff0ff);
    stroke-width: 0.45;
    opacity: 0.66;
    transform-box: fill-box;
    transform-origin: center;
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-orbita-externa {
    stroke-dasharray: 1.5 2.5;
    opacity: 0.46;
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-orbita-interna {
    stroke-dasharray: 1 3;
    opacity: 0.68;
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-particulas {
    fill: #fff0ff;
    filter: drop-shadow(0 0 2px var(--marco-cor));
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-particulas circle {
    opacity: 0.52;
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-petalas {
    fill: color-mix(in srgb, var(--marco-cor) 68%, #fff0ff);
    stroke: var(--marco-cor);
    stroke-width: 0.8;
    opacity: 0.9;
    transform-box: fill-box;
    transform-origin: center;
  }

  .cultivo-marco-detalhe-emblema .mar-espiritual-lotus-centro {
    fill: #fff0ff;
    filter: drop-shadow(0 0 3px var(--marco-cor));
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.75rem;
    line-height: 1.45;
  }

  .mar-espiritual-marco-requisito {
    padding: 8px 10px;
    border-left: 2px solid var(--marco-cor);
    background: color-mix(in srgb, var(--marco-cor) 6%, transparent);
  }

  .mar-espiritual-marco-requisito strong,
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

export const MarEspiritualEfeitosAdquiridos = styled.details`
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

  .mar-espiritual-efeitos-conteudo {
    display: grid;
    gap: 9px;
    padding: 0 13px 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
  }

  .mar-espiritual-efeitos-conteudo > p {
    margin: 9px 0 0;
    color: var(--text-muted);
    font-size: 0.67rem;
  }

  .mar-espiritual-efeitos-vazio {
    color: var(--text-secondary);
    font-size: 0.72rem;
  }
`;

export const MarEspiritualEfeitosLista = styled.div`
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

export const MarEspiritualEfeitoItem = styled.div`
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

export const MarEspiritualHabilidades = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const MarEspiritualHabilidade = styled.button`
  --habilidade-cor: ${({ $estado }) =>
    $estado === 'bloqueada' ? 'rgba(177, 174, 193, 0.68)' : 'var(--marco-cor)'};
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) 18px;
  align-items: start;
  gap: 8px;
  min-width: 0;
  padding: 10px;
  border: 1px solid
    ${({ $estado }) =>
      $estado === 'vinculada'
        ? 'color-mix(in srgb, var(--marco-cor) 82%, transparent)'
        : $estado === 'selecionada'
          ? 'color-mix(in srgb, var(--marco-cor) 62%, transparent)'
          : 'color-mix(in srgb, var(--habilidade-cor) 28%, transparent)'};
  border-radius: 11px;
  background: ${({ $estado }) =>
    $estado === 'vinculada'
      ? 'linear-gradient(125deg, color-mix(in srgb, var(--marco-cor) 19%, #171526), #100f1c)'
      : $estado === 'selecionada'
        ? 'linear-gradient(125deg, color-mix(in srgb, var(--marco-cor) 15%, #171526), #100f1c)'
        : 'rgba(10, 10, 18, 0.68)'};
  box-shadow: ${({ $estado }) =>
    $estado === 'vinculada'
      ? '0 0 14px color-mix(in srgb, var(--marco-cor) 27%, transparent)'
      : 'none'};
  color: var(--text-primary);
  font: inherit;
  text-align: left;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $estado }) => ($estado === 'bloqueada' ? 0.58 : 1)};
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;

  &:hover:not(:disabled) {
    border-color: var(--marco-cor);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid var(--marco-cor);
    outline-offset: 2px;
  }

  .mar-espiritual-habilidade-icone {
    margin-top: 2px;
    color: var(--habilidade-cor);
  }

  .mar-espiritual-habilidade-conteudo {
    display: grid;
    gap: 4px;
    min-width: 0;
  }

  .mar-espiritual-habilidade-conteudo strong {
    color: var(--text-primary);
    font-size: 0.73rem;
    line-height: 1.3;
  }

  .mar-espiritual-habilidade-conteudo small {
    color: var(--text-secondary);
    font-size: 0.68rem;
    line-height: 1.4;
  }

  .mar-espiritual-habilidade-conteudo em {
    color: var(--habilidade-cor);
    font-size: 0.61rem;
    font-style: normal;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  > svg:last-child {
    margin-top: 2px;
    color: var(--marco-cor);
  }
`;

export const MarEspiritualSalvarEscolha = styled.button`
  justify-self: end;
  min-height: 38px;
  padding: 8px 14px;
  border: 1px solid rgba(255, 240, 255, 0.54);
  border-radius: 10px;
  background: linear-gradient(115deg, color-mix(in srgb, var(--marco-cor) 76%, #18142a), #d8c6ff);
  color: #17162f;
  font: inherit;
  font-size: 0.73rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    filter 0.18s ease,
    transform 0.18s ease,
    opacity 0.18s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    filter: brightness(1.08);
  }

  &:focus-visible {
    outline: 2px solid #fff0ff;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 599.95px) {
    justify-self: stretch;
  }
`;
