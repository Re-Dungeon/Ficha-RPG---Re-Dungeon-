import styled, { createGlobalStyle } from 'styled-components';
import cultivoCardImg from 'pages/Personagens/Ficha/assets/cultivo-card.webp';

// Layout de duas colunas: painel principal (Reino atual + progresso) e a trilha
// "Caminho do Cultivo" à direita. Empilha em telas estreitas.
export const CultivoLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;

  @media (min-width: 860px) {
    grid-template-columns: minmax(0, 1.6fr) minmax(240px, 1fr);
  }
`;

export const CultivoMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
`;

export const CultivoAside = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
`;

export const ReinoHero = styled.img`
  width: 100%;
  max-height: 300px;
  object-fit: cover;
  object-position: top center;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.03), 0 18px 42px rgba(0, 0, 0, 0.22);
`;

export const ReinoTitulo = styled.h2`
  margin: 0;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1.75rem;
  font-weight: 700;
  text-align: center;
  color: var(--status-gold-strong);
  text-shadow: 0 0 18px rgba(232, 203, 133, 0.35);
`;

export const ReinoBanner = styled.img`
  width: 100%;
  border-radius: 18px;
  object-fit: cover;
  margin-top: 18px;
  max-height: 220px;
`;

export const CultivoCard = styled.div`
  background-image: linear-gradient(rgba(16, 12, 24, 0.88), rgba(16, 12, 24, 0.88)), url(${cultivoCardImg});
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: 0 50px 70px rgba(0, 0, 0, 0.24);
`;

export const CultivoActionRow = styled.div`
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
`;

export const CultivoStatusRow = styled.div`
  display: flex;
  gap: 14px;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
`;

const coresFundacao = {
  corporal: '#e98972',
  dantian: '#d9a441',
  meridianos: '#6fbf9f',
  espiritual: '#8b9cf5',
};

export const CentralCultivo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const CentralCultivoTopo = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 599.95px) {
    align-items: stretch;
    flex-direction: column;
  }
`;

export const CentralCultivoTitulo = styled.div`
  h2 {
    margin: 0;
    color: var(--status-gold-strong);
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 1.35rem;
  }

  p {
    margin: 6px 0 0;
    color: var(--text-secondary);
    font-size: 0.88rem;
  }
`;

export const PontosCorpoCard = styled.button`
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-shrink: 0;
  width: min(100%, 300px, calc(100vw - 330px));
  min-height: 60px;
  padding: 10px 14px;
  border: 1px solid rgba(232, 203, 133, 0.28);
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(232, 203, 133, 0.12), rgba(232, 203, 133, 0.03));
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;

  @media (max-width: 599.95px) {
    width: 100%;
  }

  &:hover {
    border-color: rgba(232, 203, 133, 0.58);
    background: linear-gradient(135deg, rgba(232, 203, 133, 0.17), rgba(232, 203, 133, 0.05));
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid rgba(232, 203, 133, 0.8);
    outline-offset: 3px;
  }

  .pci-total {
    color: var(--status-gold-strong);
    font-size: 1rem;
    font-weight: 800;
    white-space: nowrap;
  }

  .pci-manage {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--text-secondary);
    font-size: 0.76rem;
    white-space: nowrap;

    svg {
      color: var(--status-gold-strong);
      font-size: 1.15rem;
    }
  }
`;

export const ResetarSistemaButton = styled.button`
  all: unset;
  box-sizing: border-box;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(233, 137, 114, 0.22);
  border-radius: 8px;
  background: rgba(233, 137, 114, 0.04);
  color: #e98972;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: rgba(233, 137, 114, 0.5);
    background: rgba(233, 137, 114, 0.12);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const ResetConfirmacaoMensagem = styled.span`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  color: var(--text-primary);

  .reset-confirmacao-resumo {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px;
    border: 1px solid rgba(233, 137, 114, 0.3);
    border-radius: 12px;
    background: linear-gradient(
      120deg,
      rgba(233, 137, 114, 0.12),
      rgba(233, 137, 114, 0.035)
    );
  }

  .reset-confirmacao-icone {
    display: grid;
    flex: 0 0 32px;
    width: 32px;
    height: 32px;
    place-items: center;
    border: 1px solid rgba(233, 137, 114, 0.32);
    border-radius: 10px;
    background: rgba(233, 137, 114, 0.1);
    color: #f0a08a;
  }

  .reset-confirmacao-texto {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .reset-confirmacao-texto strong {
    color: #f0c2b5;
    font-size: 0.82rem;
  }

  .reset-confirmacao-texto small {
    color: var(--text-secondary);
    font-size: 0.74rem;
    line-height: 1.5;
  }

  .reset-confirmacao-lista {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .reset-confirmacao-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 10px;
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.025);
    color: var(--text-secondary);
    font-size: 0.72rem;
    line-height: 1.45;
  }

  .reset-confirmacao-item svg {
    flex: 0 0 auto;
    margin-top: 1px;
    color: #d3a08d;
    font-size: 0.95rem;
  }
`;

export const ResetConfirmacaoDialogEspacamento = createGlobalStyle`
  .MuiDialog-paper:has(.reset-confirmacao-resumo) > form > #confirm-dialog-titulo {
    padding-top: 24px;
  }

  .MuiDialog-paper:has(.reset-confirmacao-resumo) > form > .MuiDialogContent-root {
    padding-top: 16px;
  }
`;

export const PciSaldosGrade = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const PciDialogResumo = styled.div`
  margin-bottom: 14px;
  padding: 10px 12px;
  border: 1px solid rgba(232, 203, 133, 0.18);
  border-radius: 10px;
  background: rgba(232, 203, 133, 0.05);
  color: var(--text-secondary);
  font-size: 0.82rem;

  strong {
    color: var(--status-gold-strong);
  }
`;

export const PciSaldoItem = styled.div`
  --pci-cor: #e8cb85;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding: 10px;
  border: 1px solid color-mix(in srgb, var(--pci-cor) 40%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--pci-cor) 8%, transparent);

  &[data-pci='refinoCorporal'] {
    --pci-cor: #e98972;
  }

  &[data-pci='dantian'] {
    --pci-cor: #e5c578;
  }

  &[data-pci='meridianos'] {
    --pci-cor: #6fbf9f;
  }

  &[data-pci='marEspiritual'] {
    --pci-cor: #bba6ff;
  }

  .pci-saldo-info {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .pci-icon {
    display: grid;
    flex: 0 0 34px;
    width: 34px;
    height: 34px;
    place-items: center;
    border: 1px solid color-mix(in srgb, var(--pci-cor) 45%, transparent);
    border-radius: 10px;
    background: color-mix(in srgb, var(--pci-cor) 14%, transparent);
    color: var(--pci-cor);
  }

  .pci-detalhe {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pci-detalhe strong {
    overflow: hidden;
    color: var(--text-primary);
    font-size: 0.78rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .pci-detalhe span {
    color: var(--text-secondary);
    font-size: 0.67rem;
  }

  .pci-quantidade {
    color: var(--pci-cor);
    font-size: 1rem;
  }

  .pci-saldo-controles {
    display: flex;
    flex: 0 0 auto;
    gap: 6px;
  }

  .pci-saldo-controles button {
    display: grid;
    width: 32px;
    height: 32px;
    place-items: center;
    border: 1px solid color-mix(in srgb, var(--pci-cor) 45%, transparent);
    border-radius: 9px;
    background: color-mix(in srgb, var(--pci-cor) 10%, transparent);
    color: var(--pci-cor);
    font-size: 1.15rem;
    line-height: 1;
    cursor: pointer;
    transition: background 0.18s ease, opacity 0.18s ease;
  }

  .pci-saldo-controles button:hover:not(:disabled) {
    background: color-mix(in srgb, var(--pci-cor) 22%, transparent);
  }

  .pci-saldo-controles button:focus-visible {
    outline: 2px solid var(--pci-cor);
    outline-offset: 2px;
  }

  .pci-saldo-controles button:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
`;

export const CentralCultivacaoCard = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  width: 100%;
  padding: 20px;
  border: 1px solid rgba(232, 203, 133, 0.42);
  border-radius: 20px;
  background-image: linear-gradient(90deg, rgba(13, 10, 20, 0.9), rgba(13, 10, 20, 0.58)),
    url(${cultivoCardImg});
  background-size: cover;
  background-position: center;
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: var(--status-gold-strong);
    transform: translateY(-2px);
  }

  @media (max-width: 599.95px) {
    align-items: flex-start;
    flex-direction: column;
    padding: 16px;
  }
`;

export const CentralCultivacaoInfo = styled.div`
  min-width: 0;

  h3 {
    margin: 0;
    color: var(--status-gold-strong);
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
    font-size: 1.2rem;
  }

  p {
    margin: 6px 0 0;
    color: var(--text-secondary);
    font-size: 0.86rem;
  }
`;

export const CentralCultivacaoReino = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  color: var(--text-secondary);
  font-size: 0.82rem;

  strong {
    color: var(--text-primary);
    font-size: 0.96rem;
  }

  @media (max-width: 599.95px) {
    align-items: flex-start;
  }
`;

export const FundacaoTitulo = styled.h3`
  margin: 4px 0 -6px;
  color: var(--text-primary);
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 1rem;
  letter-spacing: 0.04em;
`;

export const FundacaoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 599.95px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const FundacaoCard = styled.button`
  --fundacao-cor: ${({ $tipo }) => coresFundacao[$tipo] ?? 'var(--status-gold)'};
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--fundacao-cor) 35%, transparent);
  border-radius: 16px;
  background: linear-gradient(145deg, color-mix(in srgb, var(--fundacao-cor) 10%, transparent), rgba(16, 14, 28, 0.92));
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: var(--fundacao-cor);
    transform: translateY(-2px);
  }
`;

export const FundacaoIcone = styled.span`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--fundacao-cor) 15%, transparent);
  color: var(--fundacao-cor);
`;

export const FundacaoConteudo = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;

  strong {
    font-size: 0.92rem;
  }

  > span {
    margin-top: 4px;
    color: var(--text-secondary);
    font-size: 0.76rem;
    line-height: 1.4;
  }
`;

export const FundacaoProgresso = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--fundacao-cor);
  font-size: 0.72rem;
  font-weight: 700;

  i {
    display: block;
    flex: 1;
    height: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.13);
  }
`;

export const FundacaoPlaceholder = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border: 1px solid color-mix(in srgb, ${({ $tipo }) => coresFundacao[$tipo] ?? 'var(--status-gold)'} 35%, transparent);
  border-radius: 18px;
  background: radial-gradient(circle at top left, color-mix(in srgb, ${({ $tipo }) => coresFundacao[$tipo] ?? 'var(--status-gold)'} 12%, transparent), rgba(16, 14, 28, 0.96));

  h2 {
    margin: 0;
    color: ${({ $tipo }) => coresFundacao[$tipo] ?? 'var(--status-gold)'};
    font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.55;
  }
`;

export const CaminhoCard = styled.div`
  background: radial-gradient(circle at top, rgba(91, 124, 250, 0.05), rgba(18, 15, 32, 0.98));
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 28px;
  padding: 22px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02), 0 26px 60px rgba(0, 0, 0, 0.25);
  min-height: 100%;
`;

export const EstrelasRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px;
  color: var(--color-primary);
`;

export const GanharRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
`;

export const ProximoReinoRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

export const CaminhoTitulo = styled.h3`
  margin: 0 0 12px;
  font-family: 'Cinzel', Georgia, 'Times New Roman', serif;
  font-size: 0.9rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  text-align: center;
  color: var(--status-gold-strong);
`;

export const ResetList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
  max-height: 320px;
  overflow-y: auto;
  padding-right: 4px;
`;

export const ResetCard = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: ${({ $selected, $atual }) =>
    $selected ? 'rgba(232, 203, 133, 0.12)' : $atual ? 'rgba(255, 255, 255, 0.04)' : 'rgba(17, 15, 28, 0.72)'};
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  box-shadow: ${({ $selected }) => ($selected ? '0 10px 24px rgba(232, 203, 133, 0.12)' : 'none')};

  &:hover {
    border-color: rgba(232, 203, 133, 0.45);
    background: rgba(255, 255, 255, 0.06);
    transform: translateY(-1px);
  }
`;

export const ResetCardIconWrap = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(232, 203, 133, 0.45);
  overflow: hidden;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.15), rgba(13, 12, 20, 0.9));
`;

export const ResetCardImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

export const ResetCardContent = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
`;

export const ResetCardTitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

export const ResetCardTitle = styled.span`
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
`;

export const ResetCardBadge = styled.span`
  flex-shrink: 0;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 0.62rem;
  letter-spacing: 1px;
  text-transform: uppercase;
  background: rgba(232, 203, 133, 0.12);
  color: var(--status-gold-strong);
  border: 1px solid rgba(232, 203, 133, 0.35);
`;

export const ResetCardSubtitle = styled.span`
  margin-top: 4px;
  font-size: 0.75rem;
  color: var(--text-secondary);
`;

export const ResetCardHint = styled.span`
  margin-top: 6px;
  font-size: 0.69rem;
  color: var(--status-gold-strong);
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

export const ResetActionDivider = styled.div`
  margin: 12px 0 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
`;

export const ResetCompleteAction = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid rgba(232, 203, 133, 0.3);
  background: rgba(255, 255, 255, 0.02);
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: rgba(232, 203, 133, 0.5);
    background: rgba(232, 203, 133, 0.08);
    transform: translateY(-1px);
  }
`;

export const ResetCompleteTitle = styled.span`
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--status-gold-strong);
`;

export const ResetCompleteText = styled.span`
  font-size: 0.74rem;
  color: var(--text-secondary);
`;

// Um item da trilha. `$status`: 'concluido' | 'atual' | 'bloqueado'.
export const CaminhoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 18px;
  border-radius: 20px;
  border: 1px solid
    ${({ $status }) => ($status === 'atual' ? 'rgba(232, 203, 133, 0.45)' : 'rgba(255, 255, 255, 0.08)')};
  background: ${({ $status }) =>
    $status === 'atual'
      ? 'rgba(232, 203, 133, 0.13)'
      : $status === 'concluido'
        ? 'rgba(255, 255, 255, 0.04)'
        : 'rgba(255, 255, 255, 0.02)'};
  opacity: ${({ $status }) => ($status === 'bloqueado' ? 0.8 : 1)};
  box-shadow: ${({ $status }) =>
    $status === 'atual'
      ? '0 18px 45px rgba(232, 203, 133, 0.12)'
      : '0 16px 30px rgba(0, 0, 0, 0.12)'};
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    background: rgba(255, 255, 255, 0.08);
  }
`;

export const CaminhoMarcador = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: ${({ $status }) =>
    $status === 'atual'
      ? 'linear-gradient(135deg, rgba(232, 203, 133, 0.95), rgba(255, 255, 255, 0.18))'
      : $status === 'concluido'
        ? 'rgba(232, 203, 133, 0.14)'
        : 'rgba(255, 255, 255, 0.06)'};
  color: ${({ $status }) =>
    $status === 'atual'
      ? 'var(--text-primary)'
      : $status === 'concluido'
        ? 'var(--status-gold)'
        : 'var(--text-muted)'};
  border: 1px solid rgba(255, 255, 255, 0.12);
`;

export const CaminhoMarcadorImage = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
`;

export const CaminhoSeta = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 4px 0;
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.15rem;
`;

export const CaminhoInfo = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const CaminhoNome = styled.span`
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CaminhoStatusLabel = styled.span`
  font-size: 0.75rem;
  color: ${({ $status }) =>
    $status === 'atual' ? 'var(--color-primary)' : 'var(--text-muted)'};
`;
