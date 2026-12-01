import styled from 'styled-components';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

/* Keyframes will be declared inside the component to scope them */

// ── Cards de Divindade (grade na aba) ───────────────────────────────────

export const DivindadeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  margin-top: 24px;
`;

export const DivindadeCardButton = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgba(26, 22, 40, 0.96), rgba(18, 16, 29, 0.96));
  border: 1px solid rgba(190, 158, 95, 0.2);
  border-radius: 14px;
  overflow: hidden;
  position: relative;
  transition:
    border-color 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.03);

  &:hover {
    border-color: var(--border-hover);
    transform: translateY(-6px);
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45), 0 0 22px rgba(82, 104, 255, 0.06);
  }

  /* aura behind the card */
  @keyframes pulse {
    0% { opacity: 0.6; transform: scale(1); }
    50% { opacity: 0.85; transform: scale(1.03); }
    100% { opacity: 0.6; transform: scale(1); }
  }

  @keyframes slowFlow {
    0% { background-position: 0% 50%; }
    100% { background-position: 100% 50%; }
  }

  &::before {
    content: '';
    position: absolute;
    inset: -6% -10% -18% -10%;
    z-index: 0;
    border-radius: 18px;
    pointer-events: none;
    background: radial-gradient(closest-side, rgba(0,0,0,0) 40%, var(--cor, var(--color-accent))22 60%, rgba(0,0,0,0) 100%);
    filter: blur(22px) saturate(1.05);
    opacity: 0.28;
    transform: scale(1);
    transition: opacity 400ms ease, transform 600ms ease;
    animation: pulse 6.5s ease-in-out infinite;
  }

  /* subtle rim glow using accent color (animated) */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: 14px;
    box-shadow: 0 0 14px rgba(0,0,0,0.18) inset, 0 0 22px var(--cor, var(--color-accent))33;
    opacity: 0.75;
    transition: opacity 350ms ease, box-shadow 350ms ease;
    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.02) 40%, transparent 100%);
    background-size: 200% 100%;
    animation: slowFlow 9s linear infinite;
  }

  &:hover::before {
    opacity: 0.42;
    transform: scale(1.02);
  }

  &:hover::after {
    box-shadow: 0 0 26px var(--cor, var(--color-accent))66, 0 20px 40px rgba(0,0,0,0.48);
  }
`;

export const DivindadeImagem = styled.div`
  width: 100%;
  aspect-ratio: 16 / 9;
  background: linear-gradient(180deg, rgba(18, 16, 29, 0.92), rgba(8, 7, 13, 0.96));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  overflow: hidden;
  position: relative;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.45s ease, filter 0.45s ease;
    filter: saturate(1.03) contrast(0.98);
  }

  /* soft dark gradient at bottom so the title and text read better */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 36%;
    background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(2,6,10,0.66) 100%);
    pointer-events: none;
  }

  ${DivindadeCardButton}:hover & img {
    transform: scale(1.04);
  }
`;

export const DivindadeInfo = styled.div`
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const DivindadeNomeTitulo = styled.h3`
  margin: 0;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1.06rem;
  color: var(--cor, var(--status-gold-strong));
  font-weight: 800;
  letter-spacing: 0.6px;
  text-shadow: 0 0 10px rgba(232, 203, 133, 0.08);
  transition: text-shadow 260ms ease, transform 220ms ease;

  ${DivindadeCardButton}:hover & {
    text-shadow: 0 0 18px rgba(0,0,0,0), 0 0 18px var(--cor, rgba(232,203,133,0.16));
    transform: translateY(-1px);
  }

  /* center the title inside the info column without changing other layout */
  align-self: center;
  text-align: center;

  /* subtle luminous underline (premium detail) */
  &::after {
    content: '';
    display: block;
    width: 44px;
    height: 3px;
    margin: 8px auto 0;
    border-radius: 3px;
    background: linear-gradient(90deg, transparent, var(--cor, var(--color-accent)), transparent);
    opacity: 0.9;
    box-shadow: 0 4px 12px rgba(0,0,0,0.45), 0 0 12px var(--cor, rgba(82,104,255,0.12));
    transition: transform 320ms cubic-bezier(.2,.8,.2,1), opacity 260ms ease, box-shadow 300ms ease;
    transform: scaleX(1);
  }

  ${DivindadeCardButton}:hover &::after {
    opacity: 1;
    transform: scaleX(1.06);
    box-shadow: 0 8px 22px rgba(0,0,0,0.5), 0 0 18px var(--cor, rgba(82,104,255,0.18));
  }
`;

export const DivindadeDescricaoTexto = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 4px;
`;

export const DivindadeProgressoBadge = styled.span`
  align-self: center;
  display: inline-flex;
  align-items: center;
  text-align: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--text-primary);
  background: linear-gradient(90deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
  border: 1px solid rgba(255,255,255,0.04);
  border-radius: 999px;
  padding: 6px 12px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.18) inset;
  position: relative;

  &::before {
    content: '✦';
    color: var(--color-accent);
    font-size: 0.98rem;
    margin-right: 6px;
    display: inline-block;
  }

  /* visual track under the badge */
  &::after {
    content: '';
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: -10px;
    height: 6px;
    border-radius: 6px;
    background: rgba(255,255,255,0.03);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.02);
  }

  /* fill element: direct child span[aria-hidden='progress-fill'] */
  & > span[aria-hidden='progress-fill'] {
    position: absolute;
    left: 8px;
    bottom: -10px;
    height: 6px;
    border-radius: 6px;
    background: linear-gradient(90deg, var(--cor, var(--color-accent)), rgba(255,255,255,0.08));
    width: var(--progress, 0%);
    transition: width 600ms cubic-bezier(.2,.8,.2,1), opacity 350ms ease;
  }
`;

// ── Árvore de veias (modal) ──────────────────────────────────────────────

export const ArvoreScrollArea = styled.div`
  position: relative;
  overflow: auto;
  min-height: min(72vh, 860px);
  padding: 28px 18px 20px;
  background:
    linear-gradient(180deg, rgba(18, 16, 29, 0.72) 0%, rgba(12, 10, 18, 0.8) 100%),
    radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.12), transparent 60%);
  border-radius: 18px;
  border: 1px solid rgba(190, 158, 95, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02), 0 12px 26px rgba(0, 0, 0, 0.18);
  scrollbar-width: thin;
  scrollbar-color: rgba(120, 157, 255, 0.9) rgba(18, 14, 28, 0.45);

  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  &::-webkit-scrollbar-track {
    background: linear-gradient(180deg, rgba(18, 14, 28, 0.7), rgba(22, 18, 35, 0.45));
    border: 1px solid rgba(103, 118, 255, 0.18);
    border-radius: 999px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, rgba(108, 146, 255, 0.9), rgba(82, 104, 255, 0.8));
    border: 2px solid rgba(12, 13, 26, 0.7);
    border-radius: 999px;
    box-shadow:
      0 0 10px rgba(88, 130, 255, 0.45),
      inset 0 0 10px rgba(255, 255, 255, 0.14);
    transition: all 0.2s ease;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, rgba(134, 166, 255, 0.96), rgba(98, 117, 255, 0.88));
    box-shadow:
      0 0 12px rgba(116, 154, 255, 0.7),
      inset 0 0 12px rgba(255, 255, 255, 0.18);
  }

  &::-webkit-scrollbar-thumb:active {
    background: linear-gradient(180deg, rgba(156, 189, 255, 1), rgba(111, 131, 255, 0.95));
    box-shadow:
      0 0 16px rgba(137, 176, 255, 0.9),
      inset 0 0 12px rgba(255, 255, 255, 0.22);
  }

  &::-webkit-scrollbar-corner {
    background: transparent;
  }

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), rgba(0, 0, 0, 0.06));
    pointer-events: none;
  }
`;

// Marca d'água com a imagem da divindade — fixa (não rola com a árvore, já
// que fica fora de `ArvoreCanvas`), opacidade/saturação vêm de
// `ARVORE_FUNDO_OPACIDADE`/`ARVORE_FUNDO_SATURACAO` em `constants.js`.
export const ArvoreFundoImagem = styled.div`
  position: absolute;
  inset: -4%;
  z-index: 0;
  background-image: ${({ $src }) => ($src ? `url(${$src})` : 'none')};
  background-position: center center;
  background-repeat: no-repeat;
  background-size: cover;
  opacity: ${({ $opacidade }) => $opacidade};
  filter: saturate(${({ $saturacao }) => $saturacao});
  pointer-events: none;
`;

export const ArvoreCanvas = styled.div`
  position: relative;
  z-index: 1;
  margin: 0 auto;
`;

export const NoWrapper = styled.div`
  position: absolute;
  transform: translate(-50%, -50%);
  width: 72px;
  height: 72px;
  z-index: 1;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
`;

export const NoCirculo = styled.button`
  all: unset;
  box-sizing: border-box;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-size: 1.55rem;
  background: ${({ $desbloqueado, $cor }) =>
    $desbloqueado
      ? `radial-gradient(circle, ${$cor}38 0%, rgba(12,16,32,.92) 72%)`
      : 'radial-gradient(circle, rgba(44,48,72,.94), rgba(12,13,26,.98))'};
  border: 2px solid
    ${({ $desbloqueado, $disponivel, $selecionado, $cor }) =>
      $selecionado ? '#e8cb85'
      : $desbloqueado ? $cor
      : $disponivel ? `${$cor}cc`
      : 'rgba(190,190,210,.38)'};
  box-shadow:
    ${({ $desbloqueado, $selecionado, $disponivel, $cor }) =>
      $selecionado ? `0 0 0 4px ${$cor}24, 0 0 26px ${$cor}88, 0 12px 24px rgba(0,0,0,.48)`
      : $desbloqueado ? `0 0 18px ${$cor}55, 0 0 36px ${$cor}20, 0 10px 22px rgba(0,0,0,.42)`
      : $disponivel ? `0 0 16px ${$cor}44, 0 8px 18px rgba(0,0,0,.38)`
      : '0 7px 16px rgba(0,0,0,.46)'};
  opacity: ${({ $desbloqueado, $disponivel }) => ($desbloqueado || $disponivel ? 1 : 0.72)};
  filter: ${({ $desbloqueado }) => ($desbloqueado ? 'saturate(1.12) contrast(1.06)' : 'saturate(.72) contrast(1.02)')};
  transition: transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
  }

  &:hover {
    transform: scale(1.08);
    filter: brightness(1.18) contrast(1.05);
  }

  @media (prefers-reduced-motion: no-preference) {
    ${({ $desbloqueado, $podeDesbloquear }) =>
      $desbloqueado
        ? 'animation: veia-aura 3.2s ease-in-out infinite;'
        : $podeDesbloquear
          ? 'animation: veia-disponivel 2.1s ease-in-out infinite;'
          : ''}
  }

  @keyframes veia-disponivel {
    0%, 100% {
      box-shadow:
        0 0 12px ${({ $cor }) => $cor}44,
        0 0 24px ${({ $cor }) => $cor}18,
        0 8px 18px rgba(0,0,0,.38);
      filter: brightness(.96) saturate(.92);
    }
    50% {
      box-shadow:
        0 0 22px ${({ $cor }) => $cor}88,
        0 0 44px ${({ $cor }) => $cor}44,
        0 0 62px rgba(91,124,250,.16),
        0 8px 18px rgba(0,0,0,.38);
      filter: brightness(1.16) saturate(1.12);
    }
  }

  @keyframes veia-aura {
    0%, 100% { box-shadow: 0 0 16px ${({ $cor }) => $cor}55, 0 0 30px ${({ $cor }) => $cor}18, 0 10px 22px rgba(0,0,0,.42); }
    50% { box-shadow: 0 0 22px ${({ $cor }) => $cor}78, 0 0 42px ${({ $cor }) => $cor}28, 0 10px 22px rgba(0,0,0,.42); }
  }
`;

export const NoNomeLabel = styled.span`
  width: 150px;
  font-size: 0.7rem;
  text-align: center;
  line-height: 1.2;
  color: ${({ $desbloqueado }) => ($desbloqueado ? 'var(--text-primary)' : 'var(--text-muted)')};
`;

export const NoCustoBadge = styled.span`
  width: 150px;
  text-align: center;
  font-size: 0.62rem;
  font-weight: 700;
  color: var(--color-accent);
`;

// ── Dialog de informações/desbloqueio de uma veia ────────────────────────
// Cor do tema é a cor real da divindade (`divindade.cor`, ver constants.js);
// bloqueado/desbloqueado só muda o ícone/rótulo, não a cor do card.

export const VeiaDialogHeader = styled.div`
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid ${({ $cor }) => $cor}55;
  background:
    radial-gradient(circle at 18% 20%, ${({ $cor }) => $cor}22, transparent 38%),
    linear-gradient(180deg, rgba(20,24,48,.98), rgba(12,12,26,.96));

  @media (max-width: 599.95px) {
    padding: 12px;
  }
`;

export const VeiaDialogTitulo = styled.h3`
  margin: 0;
  max-width: 560px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: clamp(1.05rem, 2vw, 1.42rem);
  font-weight: 700;
  color: ${({ $cor }) => $cor};
  text-shadow: 0 0 16px ${({ $cor }) => $cor}66;

  @media (max-width: 599.95px) {
    max-width: 190px;
  }
`;

export const VeiaDialogFechar = styled.button`
  all: unset;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid ${({ $cor }) => $cor}88;
  border-radius: 9px;
  color: ${({ $cor }) => $cor};
  background: rgba(8,10,24,.58);

  &:hover { background: ${({ $cor }) => $cor}1a; }
`;

export const VeiaDialogBody = styled.div`
  min-height: 0;
  max-height: calc(92vh - 98px);
  overflow-y: auto;
  padding: 14px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;

  &::-webkit-scrollbar { width: 7px; }
  &::-webkit-scrollbar-thumb { background: rgba(232,203,133,.24); border-radius: 999px; }

  @media (max-width: 599.95px) {
    max-height: calc(92vh - 82px);
    padding: 12px;
  }
`;

export const VeiaSecaoLabel = styled.span`
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-accent);
  margin-bottom: 4px;
`;

export const VeiaSecaoTexto = styled.p`
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-primary);
  /* evita que o texto fique comprimido em telas muito largas */
  max-width: 720px;
`;

export const VeiaStatsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1px 1fr;
  align-items: stretch;
  background: linear-gradient(180deg, rgba(18, 16, 29, 0.96), rgba(12, 10, 20, 0.96));
  border: 1px solid rgba(190, 158, 95, 0.22);
  border-radius: 10px;
  overflow: hidden;
`;

export const VeiaStatDivisor = styled.div`
  background: var(--border-primary);
`;

export const VeiaStatCell = styled.div`
  padding: 12px 16px;
  text-align: center;
`;

export const VeiaStatLabel = styled.div`
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin-bottom: 4px;
`;

export const VeiaStatValor = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  color: ${({ $cor }) => $cor ?? 'var(--text-primary)'};
`;

export const VeiaEstadoRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-secondary);
`;

export const VeiaEstadoBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: ${({ $cor }) => $cor};
  border: 1px solid ${({ $cor }) => $cor};
  background: ${({ $cor }) => $cor}1f;

  svg {
    width: 14px;
    height: 14px;
  }
`;

export const VeiaDesbloquearBotao = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  padding: 12px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.95rem;
  color: #1c1830;
  background: linear-gradient(90deg, var(--status-gold) 0%, var(--color-accent) 100%);
  transition: filter 0.15s ease;

  &:hover {
    filter: brightness(1.08);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
    filter: none;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const VeiaBloquearBotao = styled(VeiaDesbloquearBotao)`
  color: #ef4444;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid #ef4444;

  &:hover {
    background: rgba(239, 68, 68, 0.22);
    filter: none;
  }
`;

export const VeiaAvisoInsuficiente = styled.p`
  margin: 0;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 600;
  color: #ef4444;
`;

// ── Núcleo Central (resumo de aprimoramentos ativos, FUNCIONALIDADES.md §20) ──

export const NucleoDialogSubtitulo = styled.div`
  text-align: center;
  margin-bottom: 20px;
`;

export const NucleoDialogTitulo = styled.h4`
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
`;

export const NucleoDialogContagem = styled.p`
  margin: 0;
  font-size: 0.82rem;
  color: var(--text-secondary);
`;

export const NucleoGrupoAccordion = styled(Accordion)`
  margin-bottom: 10px;
  overflow: hidden;
  background: var(--bg-card);
  border: 1px solid ${({ $cor }) => $cor}55;
  border-left: 3px solid ${({ $cor }) => $cor};
  border-radius: 10px;

  &::before { display: none; }
  &.Mui-expanded { margin: 0 0 10px; }
`;

export const NucleoGrupoSummary = styled(AccordionSummary)`
  min-height: 52px;

  &.MuiAccordionSummary-root { padding: 8px 12px; }
  & .MuiAccordionSummary-content { align-items: center; justify-content: space-between; gap: 12px; }
  & .MuiAccordionSummary-expandIconWrapper { color: ${({ $cor }) => $cor}; transition: transform 0.22s ease; }
  &.Mui-expanded .MuiAccordionSummary-expandIconWrapper { transform: rotate(180deg); }
`;

export const NucleoGrupo = styled.div`
  border-left: 3px solid ${({ $cor }) => $cor};
  padding-left: 16px;
  margin-bottom: 20px;
`;

export const NucleoGrupoHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
`;

export const NucleoGrupoDetails = styled(AccordionDetails)`
  max-height: ${({ $comRolagem }) => ($comRolagem ? '300px' : 'none')};
  overflow-y: ${({ $comRolagem }) => ($comRolagem ? 'auto' : 'visible')};
  overflow-x: hidden;
  padding: 4px 10px 10px;
  scrollbar-width: thin;
  scrollbar-color: rgba(232, 203, 133, 0.55) rgba(255, 255, 255, 0.04);

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.04); border-radius: 999px; }
  &::-webkit-scrollbar-thumb { background: rgba(232, 203, 133, 0.55); border-radius: 999px; }
`;

export const NucleoVeiaAccordion = styled(Accordion)`
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;

  &::before { display: none; }
  &.Mui-expanded { margin: 0 0 8px; }
`;

export const NucleoVeiaSummary = styled(AccordionSummary)`
  min-height: 48px;

  &.MuiAccordionSummary-root { gap: 10px; padding: 7px 10px; }
  & .MuiAccordionSummary-content { min-width: 0; align-items: center; }
  & .MuiAccordionSummary-expandIconWrapper { color: ${({ $cor }) => $cor}; transition: transform 0.22s ease; }
  &.Mui-expanded .MuiAccordionSummary-expandIconWrapper { transform: rotate(180deg); }
`;

export const NucleoVeiaDetails = styled(AccordionDetails)`
  display: grid;
  gap: 8px;
  padding: 4px 14px 12px;
  border-top: 1px solid var(--border-primary);
  color: var(--text-secondary);
  font-size: 0.84rem;
  line-height: 1.55;
  overflow-wrap: anywhere;

  strong { color: var(--text-primary); }
`;

export const NucleoVeiasConteudo = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(232, 203, 133, 0.55) rgba(255, 255, 255, 0.04);

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.04); border-radius: 999px; }
  &::-webkit-scrollbar-thumb { background: rgba(232, 203, 133, 0.55); border-radius: 999px; }
`;

export const NucleoVazio = styled.p`
  text-align: center;
  color: var(--text-muted);
  font-style: italic;
  padding: 24px 0;
`;

export const NucleoGrupoNome = styled.span`
  font-weight: 700;
  font-size: 0.95rem;
  color: ${({ $cor }) => $cor};
`;

export const NucleoGrupoContagem = styled.span`
  min-width: 24px;
  height: 24px;
  margin-left: auto;
  padding: 0 8px;
  border-radius: 999px;
  background: ${({ $cor }) => $cor}18;
  border: 1px solid ${({ $cor }) => $cor}55;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 700;
`;

export const NucleoVeiaCheck = styled.span`
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: ${({ $cor }) => $cor}22;
  color: ${({ $cor }) => $cor};
  border-radius: 50%;
  overflow: hidden;

  svg { width: 14px; height: 14px; }
`;

export const NucleoVeiaIcone = styled.div`
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  color: ${({ $cor }) => $cor};

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const NucleoVeiaTexto = styled.div`
  flex: 1;
  min-width: 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--text-secondary);
`;

export const NucleoVeiaNome = styled.span`
  font-weight: 700;
  color: ${({ $cor }) => $cor};
`;

export const NucleoVeiaNivel = styled.span`
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-left: 4px;
`;

export const NucleoDialogRodape = styled.div`
  flex: 0 0 auto;
  text-align: center;
  margin: 0;
  padding: 12px 16px 16px;
  border-top: 1px solid var(--border-primary);
  font-size: 0.85rem;
  color: var(--text-secondary);

  strong { color: var(--status-gold-strong); }
`;

export const VeiaModalHero = styled.div`
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 14px;
`;

export const VeiaModalImagem = styled.div`
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  border: 1px solid ${({ $cor }) => $cor}aa;
  color: ${({ $cor }) => $cor};
  background: ${({ $cor }) => $cor}12;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    width: 32px;
    height: 32px;
  }

  @media (max-width: 599.95px) {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
  }
`;

export const VeiaModalIdentidade = styled.div`
  min-width: 0;
`;

export const VeiaModalSubtitulo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  color: var(--text-secondary);
  font-size: 0.78rem;
`;

export const VeiaModalConteudo = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const VeiaModalSecao = styled.section`
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--border-primary);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
`;

export const VeiaRequisitosLista = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  @media (max-width: 599.95px) {
    grid-template-columns: 1fr;
  }
`;

export const VeiaRequisitoCard = styled.div`
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid ${({ $concluido, $cor }) => ($concluido ? `${$cor}88` : 'var(--border-primary)')};
  border-radius: 8px;
  background: ${({ $concluido, $cor }) => ($concluido ? `${$cor}12` : 'rgba(255, 255, 255, 0.02)')};
`;

export const VeiaRequisitoImagem = styled.div`
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  color: ${({ $concluido }) => ($concluido ? '#5eead4' : 'var(--text-muted)')};
  background: rgba(255, 255, 255, 0.04);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const VeiaRequisitoInfo = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

export const VeiaRequisitoNome = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 700;
`;

export const VeiaRequisitoEstado = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${({ $concluido }) => ($concluido ? '#5eead4' : 'var(--text-muted)')};
  font-size: 0.72rem;

  svg {
    width: 13px;
    height: 13px;
  }
`;

export const VeiaSemRequisitos = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 0.84rem;

  svg {
    width: 18px;
    height: 18px;
    color: #5eead4;
  }
`;

export const VeiaAcoes = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
`;

export const VeiaPcDisponivel = styled.span`
  color: var(--status-gold-strong);
  font-size: 0.9rem;
  font-weight: 700;
`;
