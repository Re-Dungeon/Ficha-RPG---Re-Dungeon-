import styled from 'styled-components';
import { MOBILE } from 'common/styles/breakpoints';

export const CentralWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const Modalidades = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  ${MOBILE} {
    grid-template-columns: 1fr;
  }
`;

export const ModalidadeBotao = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  min-height: 68px;
  border-radius: 12px;
  border: 1px solid ${({ $ativo }) => ($ativo ? 'var(--color-primary)' : 'var(--border-primary)')};
  background: ${({ $ativo }) => ($ativo ? 'linear-gradient(135deg, rgba(232,203,133,.16), rgba(91,124,250,.14))' : 'var(--bg-card)')};
  color: ${({ $ativo }) => ($ativo ? 'var(--color-primary)' : 'var(--text-secondary)')};
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  transition: 160ms ease;

  &:hover { border-color: var(--border-hover); }
`;

export const Filtros = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const FiltroBotao = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  padding: 7px 10px;
  border-radius: 999px;
  border: 1px solid ${({ $ativo }) => ($ativo ? 'var(--color-accent)' : 'var(--border-primary)')};
  background: ${({ $ativo }) => ($ativo ? 'rgba(91,124,250,.16)' : 'rgba(0,0,0,.12)')};
  color: ${({ $ativo }) => ($ativo ? 'var(--text-primary)' : 'var(--text-secondary)')};
  font-size: .78rem;
  font-weight: 700;

  ${MOBILE} { padding: 7px 8px; }
`;

export const CatalogoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;

  ${MOBILE} { grid-template-columns: 1fr; }
`;

export const ObjetivoCard = styled.article`
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(18,16,29,.96), rgba(12,10,20,.96));
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
`;

export const ObjetivoTopo = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
`;

export const ObjetivoImagem = styled.div`
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-primary);
  background: rgba(0,0,0,.25);
  display: grid;
  place-items: center;
  font-size: 1.7rem;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const ObjetivoTitulo = styled.div`
  min-width: 0;
  flex: 1;

  h3 { margin: 0 0 4px; font-size: 1rem; color: var(--text-primary); }
  p { margin: 0; color: var(--text-secondary); font-size: .76rem; }
`;

export const BadgeEstado = styled.span`
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  border: 1px solid ${({ $cor }) => $cor};
  color: ${({ $cor }) => $cor};
  background: ${({ $cor }) => $cor}18;
  padding: 3px 8px;
  font-size: .68rem;
  font-weight: 800;
  white-space: nowrap;
`;

export const Descricao = styled.p`
  margin: 0;
  min-height: 38px;
  color: var(--text-secondary);
  font-size: .78rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
`;

export const BarraTrack = styled.div`
  height: 7px;
  border-radius: 999px;
  background: var(--status-track-bg);
  overflow: hidden;
`;

export const BarraFill = styled.div`
  height: 100%;
  width: ${({ $percentual }) => $percentual}%;
  background: linear-gradient(90deg, #5b7cfa, #e8cb85);
  transition: width .25s ease;
`;

export const ProgressoLinha = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: .75rem;
  color: var(--text-secondary);
`;

export const Indisponivel = styled.div`
  text-align: center;
  border: 1px dashed var(--border-hover);
  border-radius: 8px;
  padding: 9px;
  color: var(--text-muted);
  background: rgba(0,0,0,.14);
  font-size: .74rem;
  font-weight: 700;
`;

export const DificuldadeBox = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  border: 1px solid rgba(91, 124, 250, 0.28);
  border-radius: 8px;
  background: rgba(91, 124, 250, 0.06);
  padding: 8px;

  ${MOBILE} { grid-template-columns: 1fr; }
`;

export const DificuldadeLinha = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.72rem;
  color: ${({ $cor }) => $cor ?? 'var(--text-secondary)'};

  strong { color: ${({ $cor }) => $cor ?? 'var(--text-primary)'}; }
`;

export const EstadoLeitura = styled.div`
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  padding: 22px;
  text-align: center;
  color: var(--text-secondary);
`;

export const BarraHistorico = styled.div`
  display: flex;
  justify-content: flex-end;

  ${MOBILE} {
    justify-content: stretch;
  }
`;

export const BotaoHistorico = styled.button`
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  border: 1px solid var(--border-primary);
  border-radius: 999px;
  background: var(--bg-card);
  color: var(--text-secondary);
  padding: 8px 12px;
  font-size: 0.78rem;
  font-weight: 800;

  &:hover { border-color: var(--border-hover); color: var(--color-primary); }

  ${MOBILE} {
    width: 100%;
    text-align: center;
  }
`;

export const ConfiguracaoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  ${MOBILE} { grid-template-columns: 1fr; }
`;

export const ConfiguracaoItem = styled.div`
  min-width: 0;
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.16);
  padding: 9px 10px;

  span {
    display: block;
    margin-bottom: 3px;
    color: var(--text-secondary);
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }

  strong {
    color: ${({ $cor }) => $cor ?? 'var(--text-primary)'};
    font-size: 0.82rem;
  }
`;

export const ResultadoTitulo = styled.h3`
  margin: 0;
  color: var(--text-primary);
`;

export const ResultadoTier = styled.div`
  border: 1px solid ${({ $cor }) => $cor};
  border-radius: 10px;
  background: ${({ $cor }) => $cor}12;
  color: ${({ $cor }) => $cor};
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-weight: 800;
`;

export const AptidaoCard = styled.article`
  min-width: 0;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 12px;
  border: 1px solid var(--border-primary);
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(18,16,29,.96), rgba(12,10,20,.96));

  ${MOBILE} { min-height: 0; }
`;

export const AptidaoTopo = styled.div`
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
`;

export const AptidaoImagem = styled.div`
  width: 54px;
  height: 54px;
  border: 1px solid rgba(91, 124, 250, 0.28);
  border-radius: 10px;
  overflow: hidden;
  background: rgba(91, 124, 250, 0.08);
  display: grid;
  place-items: center;
  color: #7dd3fc;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const AptidaoTitulo = styled.div`
  min-width: 0;

  h3 {
    margin: 0;
    color: var(--text-primary);
    font-size: 0.94rem;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
`;

export const AptidaoCorpo = styled.div`
  display: grid;
  gap: 7px;
  flex: 1;
`;

export const AptidaoNivelLinha = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 0.76rem;

  strong { color: var(--text-primary); }
`;

export const AptidaoAcao = styled.div`
  margin-top: auto;

  button { width: 100%; }
`;

export const AptidaoAviso = styled.div`
  border: 1px solid rgba(248,113,113,.38);
  border-radius: 8px;
  background: rgba(248,113,113,.08);
  color: #fca5a5;
  padding: 7px 8px;
  font-size: 0.72rem;
  line-height: 1.35;
`;
