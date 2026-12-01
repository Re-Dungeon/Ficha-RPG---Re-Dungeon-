import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Dialog from '@mui/material/Dialog';

import { calcularCadeiaBloqueio, calcularCustoDesbloqueio } from 'common/utils/formulas';

import NoNode from './NoNode';
import { calcularLayoutArvore } from './arvoreLayout';
import { corDivindade } from './constants';

const View = styled.section`
  width: 100%;
  min-height: 620px;
  display: flex;
  flex-direction: column;
  margin: -4px 0 0;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid ${({ $cor }) => $cor}33;
  background: linear-gradient(145deg, rgba(10, 12, 28, 0.82), rgba(8, 7, 18, 0.94));

  @media (max-width: 599.95px) {
    min-height: calc(100vh - 150px);
  }
`;

const Header = styled.header`
  min-height: 58px;
  display: grid;
  grid-template-columns: auto minmax(180px, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-bottom: 1px solid ${({ $cor }) => $cor}35;
  background: linear-gradient(180deg, rgba(20, 24, 47, 0.96), rgba(12, 12, 26, 0.94));

  @media (max-width: 599.95px) {
    grid-template-columns: auto 1fr auto;
  }
`;

const HeaderTitle = styled.div`
  min-width: 0;
  text-align: center;

  strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: ${({ $cor }) => $cor};
    font-family: 'Cinzel', Georgia, serif;
    font-size: clamp(0.92rem, 1.4vw, 1.25rem);
    letter-spacing: 0.06em;
  }

  span {
    color: var(--text-secondary);
    font-size: 0.72rem;
  }
`;

const IconButton = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid ${({ $cor }) => $cor}66;
  background: rgba(8, 10, 24, 0.72);
  color: ${({ $cor }) => $cor};
  display: inline-grid;
  place-items: center;
  cursor: pointer;

  &:hover { background: ${({ $cor }) => $cor}18; }

  &:disabled { opacity: 0.38; cursor: not-allowed; }
`;

const TextButton = styled.button`
  height: 34px;
  border-radius: 9px;
  border: 1px solid ${({ $cor }) => $cor}66;
  background: rgba(8, 10, 24, 0.72);
  color: ${({ $cor }) => $cor};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  cursor: pointer;
  white-space: nowrap;

  @media (max-width: 599.95px) { span { display: none; } }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;

  @media (max-width: 599.95px) {
    max-width: 82px;
    flex-wrap: wrap;
  }
`;

const GridToggle = styled.button`
  height: 34px;
  border-radius: 9px;
  border: 1px solid ${({ $cor }) => $cor}66;
  background: ${({ $ativo, $cor }) => ($ativo ? `${$cor}18` : 'rgba(8,10,24,.72)')};
  color: ${({ $cor }) => $cor};
  padding: 0 8px;
  cursor: pointer;
  font-size: 0.72rem;

  @media (max-width: 599.95px) { span { display: none; } }
`;

const Workspace = styled.div`
  min-height: 560px;
  flex: 1;
  display: grid;
  grid-template-columns: 1fr;
  overflow: hidden;

  @media (max-width: 599.95px) {
    min-height: 560px;
    grid-template-columns: 1fr;
    position: relative;
  }
`;

const CanvasArea = styled.div`
  position: relative;
  min-width: 0;
  min-height: 560px;
  overflow: auto;
  border-right: 1px solid ${({ $cor }) => $cor}20;
  background:
    ${({ $src }) => ($src
      ? `linear-gradient(180deg, rgba(8,10,26,.52), rgba(5,6,15,.68)), radial-gradient(ellipse at 50% 48%, rgba(7,8,22,.18) 0%, rgba(5,6,16,.34) 78%), url("${$src}")`
      : 'linear-gradient(180deg, rgba(12,14,32,.62), rgba(6,7,17,.76))')};
  background-position: center, center, center;
  background-size: cover, cover, cover;
  background-repeat: no-repeat, no-repeat, no-repeat;

  @media (max-width: 599.95px) { border-right: 0; }
`;

const Canvas = styled.div`
  position: relative;
  z-index: 2;
  margin: 0 auto;
`;

const DetailPanel = styled.aside`
  min-width: 0;
  max-height: 82vh;
  overflow-y: auto;
  padding: 14px;
  border: 0;
  background: linear-gradient(180deg, rgba(15, 18, 38, 0.97), rgba(8, 8, 20, 0.98));

  @media (max-width: 599.95px) {
    position: absolute;
    z-index: 20;
    right: 8px;
    bottom: 8px;
    left: 8px;
    max-height: 48%;
    border: 1px solid ${({ $cor }) => $cor}55;
    border-radius: 12px;
    box-shadow: 0 16px 38px rgba(0, 0, 0, 0.52);
  }
`;

const DetailHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;

  h3 {
    margin: 0;
    color: ${({ $cor }) => $cor};
    font-family: 'Cinzel', Georgia, serif;
    font-size: 1rem;
  }
`;

const DetailSection = styled.section`
  margin-top: 12px;

  h4 {
    margin: 0 0 5px;
    color: var(--color-accent);
    font-size: 0.64rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  p {
    margin: 0;
    color: var(--text-primary);
    font-size: 0.78rem;
    line-height: 1.55;
  }
`;

const Stats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;

  div {
    border: 1px solid rgba(232, 203, 133, 0.15);
    border-radius: 9px;
    padding: 8px;
    text-align: center;
  }

  span { display: block; color: var(--text-secondary); font-size: 0.62rem; text-transform: uppercase; }
  strong { color: var(--color-accent); font-size: 0.95rem; }
`;

const Requisitos = styled.div`
  display: grid;
  gap: 6px;
  max-height: 150px;
  overflow-y: auto;
`;

const Requisito = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px;
  border: 1px solid ${({ $concluido }) => ($concluido ? 'rgba(94,234,212,.25)' : 'rgba(202,167,106,.22)')};
  border-radius: 8px;
  color: ${({ $concluido }) => ($concluido ? '#5eead4' : '#caa76a')};
  font-size: 0.72rem;

  span { min-width: 0; flex: 1; color: var(--text-primary); }
  svg { width: 15px; height: 15px; }
`;

const ActionButton = styled.button`
  width: 100%;
  min-height: 38px;
  margin-top: 12px;
  border: 1px solid ${({ $bloquear }) => ($bloquear ? '#ef4444' : '#d8bd7d')};
  border-radius: 9px;
  background: ${({ $bloquear }) => ($bloquear ? 'rgba(239,68,68,.12)' : 'linear-gradient(90deg,#d8bd7d,#5b7cfa)')};
  color: ${({ $bloquear }) => ($bloquear ? '#ef4444' : '#17142a')};
  font-weight: 800;
  cursor: pointer;

  &:disabled { opacity: 0.45; cursor: not-allowed; filter: grayscale(.5); }
`;

const ConstelacaoArvoreView = ({
  veias,
  divindade,
  idsDesbloqueados,
  pcDisponivel,
  onVoltar,
  onFechar,
  onDesbloquear,
  onBloquear,
}) => {
  const [noSelecionadoId, setNoSelecionadoId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [gridVisible, setGridVisible] = useState(true);
  const [arrastando, setArrastando] = useState(false);
  const scrollRef = useRef(null);
  const arrasteRef = useRef(null);
  const idsNivel1Ref = useRef('');
  const indiceNivel1Ref = useRef(-1);
  const layout = useMemo(() => calcularLayoutArvore(veias), [veias]);
  const cor = corDivindade(divindade);
  const nome = divindade?.nome ?? 'Caminho de Cultivo';
  const totalDesbloqueado = veias.filter(no => idsDesbloqueados.includes(no.id)).length;

  useEffect(() => {
    const finalizarPorPerdaDeFoco = () => {
      const ativo = arrasteRef.current;
      ativo?.finalizar();
    };

    window.addEventListener('blur', finalizarPorPerdaDeFoco);
    document.addEventListener('visibilitychange', finalizarPorPerdaDeFoco);

    return () => {
      arrasteRef.current?.finalizar();
      window.removeEventListener('blur', finalizarPorPerdaDeFoco);
      document.removeEventListener('visibilitychange', finalizarPorPerdaDeFoco);
    };
  }, []);

  const noSelecionado = veias.find(no => no.id === noSelecionadoId) ?? null;
  const jaDesbloqueado = noSelecionado ? idsDesbloqueados.includes(noSelecionado.id) : false;
  const desbloqueioInfo = noSelecionado && !jaDesbloqueado
    ? calcularCustoDesbloqueio(veias, noSelecionado.id, idsDesbloqueados)
    : null;
  const bloqueioInfo = noSelecionado && jaDesbloqueado
    ? calcularCadeiaBloqueio(veias, noSelecionado.id, idsDesbloqueados)
    : null;

  const handleCentralizar = () => {
    const nosNivel1 = veias
      .filter(no => Number(no.nivel) === 1 && layout.posicoes.has(no.id))
      .sort((a, b) => {
        const posA = layout.posicoes.get(a.id);
        const posB = layout.posicoes.get(b.id);
        if (posA.y !== posB.y) return posA.y - posB.y;
        return posA.x - posB.x;
      });

    if (nosNivel1.length === 0) return;

    const idsNivel1 = nosNivel1.map(no => no.id).join('|');
    if (idsNivel1Ref.current !== idsNivel1) {
      idsNivel1Ref.current = idsNivel1;
      indiceNivel1Ref.current = -1;
    }

    indiceNivel1Ref.current = (indiceNivel1Ref.current + 1) % nosNivel1.length;
    const noDestino = nosNivel1[indiceNivel1Ref.current];
    const posDestino = layout.posicoes.get(noDestino.id);

    const area = scrollRef.current;
    if (!area) return;

    const novoOffsetX = area.clientWidth / 2 - posDestino.x * zoom;
    const novoOffsetY = area.clientHeight / 2 - posDestino.y * zoom;

    setOffsetX(novoOffsetX);
    setOffsetY(novoOffsetY);
  };

  const handlePointerDown = event => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest?.('button')) return;

    arrasteRef.current?.finalizar();

    const area = event.currentTarget;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const initialX = offsetX;
    const initialY = offsetY;

    const finalizar = () => {
      if (arrasteRef.current?.pointerId !== pointerId) return;

      area.removeEventListener('pointermove', mover);
      area.removeEventListener('pointerup', finalizar);
      area.removeEventListener('pointercancel', finalizar);
      area.removeEventListener('lostpointercapture', finalizar);
      window.removeEventListener('pointerup', finalizar);
      window.removeEventListener('pointercancel', finalizar);

      if (area.hasPointerCapture?.(pointerId)) {
        area.releasePointerCapture(pointerId);
      }

      arrasteRef.current = null;
      setArrastando(false);
      window.getSelection?.()?.removeAllRanges();
    };

    const mover = moveEvent => {
      if (moveEvent.pointerId !== pointerId) return;
      setOffsetX(initialX + moveEvent.clientX - startX);
      setOffsetY(initialY + moveEvent.clientY - startY);
    };

    arrasteRef.current = { pointerId, finalizar };
    setArrastando(true);

    area.addEventListener('pointermove', mover);
    area.addEventListener('pointerup', finalizar);
    area.addEventListener('pointercancel', finalizar);
    area.addEventListener('lostpointercapture', finalizar);
    window.addEventListener('pointerup', finalizar);
    window.addEventListener('pointercancel', finalizar);

    try {
      area.setPointerCapture?.(pointerId);
    } catch {
      // Pointer já encerrado: os listeners do window continuam como fallback.
    }
  };

  const handleDesbloquear = async () => {
    if (!desbloqueioInfo?.cadeia?.length) return;
    await onDesbloquear(desbloqueioInfo.cadeia, desbloqueioInfo.custoTotal);
  };

  const handleBloquear = async () => {
    if (!bloqueioInfo?.cadeia?.length) return;
    await onBloquear(bloqueioInfo.cadeia.map(no => no.id), bloqueioInfo.custoRecuperado);
  };

  return (
    <View $cor={cor}>
      <Header $cor={cor}>
        <TextButton type="button" $cor={cor} onClick={onVoltar}>
          <ArrowBackIcon fontSize="small" /><span>Voltar</span>
        </TextButton>
        <HeaderTitle $cor={cor}>
          <strong>{nome}</strong>
          <span>{totalDesbloqueado}/{veias.length} desbloqueadas · {pcDisponivel} PC</span>
        </HeaderTitle>
        <Controls>
          <IconButton type="button" $cor={cor} aria-label="Diminuir zoom" onClick={() => setZoom(value => Math.max(.5, value / 1.2))}><ZoomOutIcon fontSize="small" /></IconButton>
          <IconButton type="button" $cor={cor} aria-label="Aumentar zoom" onClick={() => setZoom(value => Math.min(2, value * 1.2))}><ZoomInIcon fontSize="small" /></IconButton>
          <IconButton type="button" $cor={cor} aria-label="Centralizar árvore" onClick={handleCentralizar}><CenterFocusStrongIcon fontSize="small" /></IconButton>
          <GridToggle type="button" $cor={cor} $ativo={gridVisible} aria-pressed={gridVisible} onClick={() => setGridVisible(value => !value)}># <span>Grade</span></GridToggle>
          <IconButton type="button" $cor={cor} aria-label="Fechar árvore" onClick={onFechar}><CloseIcon fontSize="small" /></IconButton>
        </Controls>
      </Header>

      <Workspace>
        <CanvasArea
          data-veias-canvas-area
          ref={scrollRef}
          $cor={cor}
          $src={divindade?.linkImagem}
          onPointerDown={handlePointerDown}
          onDragStart={event => event.preventDefault()}
          $arrastando={arrastando}
        >
          <Canvas
            data-veias-canvas
            style={{
              width: layout.largura,
              height: layout.altura,
              transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            <svg
              width={layout.largura}
              height={layout.altura}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
            >
              <defs>
                <linearGradient id="veia-ativa" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor={cor} stopOpacity="0.72" />
                  <stop offset="1" stopColor="#76d9ff" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {gridVisible && layout.xValores.map(x => {
                const px = 75 + (x - layout.minX) * 150;
                return <line key={`x-${x}`} x1={px} y1={0} x2={px} y2={layout.altura} stroke="rgba(190,205,255,.24)" strokeWidth="1.2" strokeDasharray="5 5" />;
              })}
              {gridVisible && layout.yValores.map(y => {
                const py = 55 + (y - layout.minY) * 110;
                return <line key={`y-${y}`} x1={0} y1={py} x2={layout.largura} y2={py} stroke="rgba(190,205,255,.24)" strokeWidth="1.2" strokeDasharray="5 5" />;
              })}

              {veias.flatMap(no => (no.parentIds ?? []).filter(id => layout.posicoes.has(id)).map(parentId => {
                const de = layout.posicoes.get(parentId);
                const ate = layout.posicoes.get(no.id);
                const paiAtivo = idsDesbloqueados.includes(parentId);
                const filhoAtivo = idsDesbloqueados.includes(no.id);
                const disponivel = !filhoAtivo && (no.parentIds ?? []).every(id => idsDesbloqueados.includes(id));
                const ativo = paiAtivo && filhoAtivo;
                const mx = (de.x + ate.x) / 2;
                const path = `M ${de.x} ${de.y} C ${mx} ${de.y}, ${mx} ${ate.y}, ${ate.x} ${ate.y}`;
                return (
                  <g key={`${parentId}-${no.id}`}>
                    {ativo && <path d={path} fill="none" stroke={cor} strokeWidth="7" strokeOpacity="0.08" />}
                    <path
                      d={path}
                      fill="none"
                      stroke={ativo ? 'url(#veia-ativa)' : disponivel ? `${cor}b8` : 'rgba(157,160,188,.38)'}
                      strokeWidth={ativo ? 3 : disponivel ? 2.2 : 1.4}
                      strokeDasharray={de.z !== ate.z ? '8 5' : ativo ? undefined : disponivel ? '6 4' : '3 5'}
                    />
                  </g>
                );
              }))}
            </svg>

            {veias.map(no => {
              const pos = layout.posicoes.get(no.id);
              const desbloqueado = idsDesbloqueados.includes(no.id);
              const disponivel = !desbloqueado && (no.parentIds ?? []).every(id => idsDesbloqueados.includes(id));
              const custoDesbloqueio = calcularCustoDesbloqueio(veias, no.id, idsDesbloqueados).custoTotal;
              const podeDesbloquear = disponivel && custoDesbloqueio <= pcDisponivel;
              return (
                <NoNode
                  key={no.id}
                  no={no}
                  x={pos.x}
                  y={pos.y}
                  semCoordenadas={pos.semCoordenadas}
                  desbloqueado={desbloqueado}
                  disponivel={disponivel}
                  selecionado={noSelecionadoId === no.id}
                  cor={cor}
                  podeDesbloquear={podeDesbloquear}
                  onClick={() => setNoSelecionadoId(no.id)}
                />
              );
            })}
          </Canvas>
        </CanvasArea>

        {noSelecionado && (
          <Dialog
            open
            onClose={() => setNoSelecionadoId(null)}
            maxWidth="sm"
            fullWidth
            slotProps={{
              paper: {
                sx: {
                  width: 'min(560px, 92vw)',
                  maxHeight: '82vh',
                  margin: { xs: 1, sm: 2 },
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: `1px solid ${cor}66`,
                  background: 'linear-gradient(145deg, rgba(14,18,38,.98), rgba(8,7,18,.99))',
                  boxShadow: `0 24px 70px rgba(0,0,0,.62), 0 0 34px ${cor}20`,
                },
              },
            }}
          >
          <DetailPanel $cor={cor}>
              <DetailHeader $cor={cor}>
                <h3>{noSelecionado.nome ?? 'Veia Astral'}</h3>
                <IconButton type="button" $cor={cor} aria-label="Fechar detalhes" onClick={() => setNoSelecionadoId(null)}><CloseIcon fontSize="small" /></IconButton>
              </DetailHeader>

              {noSelecionado.descricao && <DetailSection><h4>Descrição</h4><p>{noSelecionado.descricao}</p></DetailSection>}
              {noSelecionado.aprimoramento && <DetailSection><h4>Aprimoramento</h4><p>{noSelecionado.aprimoramento}</p></DetailSection>}

              <Stats>
                <div><span>Custo de PC</span><strong>{jaDesbloqueado ? noSelecionado.custo ?? 0 : desbloqueioInfo?.custoTotal ?? noSelecionado.custo ?? 0} PC</strong></div>
                <div><span>Nível atual</span><strong>{noSelecionado.nivel ?? '-'}</strong></div>
              </Stats>

              <DetailSection>
                <h4>Requisitos para desbloquear</h4>
                {(noSelecionado.parentIds ?? []).length === 0 ? (
                  <Requisito $concluido><CheckCircleIcon /><span>Não existem requisitos adicionais.</span></Requisito>
                ) : (
                  <Requisitos>
                    {(noSelecionado.parentIds ?? []).map(id => {
                      const requisito = veias.find(item => item.id === id);
                      if (!requisito) return null;
                      const concluido = idsDesbloqueados.includes(id);
                      return <Requisito key={id} $concluido={concluido}>{concluido ? <CheckCircleIcon /> : <LockIcon />}<span>{requisito.nome ?? 'Veia Astral'}</span></Requisito>;
                    })}
                  </Requisitos>
                )}
              </DetailSection>

              {jaDesbloqueado ? (
                <ActionButton type="button" $bloquear onClick={handleBloquear}><LockIcon fontSize="small" /> Bloquear Veia</ActionButton>
              ) : (
                <ActionButton
                  type="button"
                  disabled={(desbloqueioInfo?.custoTotal ?? 0) > pcDisponivel}
                  onClick={handleDesbloquear}
                >
                  <LockOpenIcon fontSize="small" /> Desbloquear Veia
                </ActionButton>
              )}
            </DetailPanel>
          </Dialog>
        )}
      </Workspace>
    </View>
  );
};

ConstelacaoArvoreView.propTypes = {
  veias: PropTypes.array,
  divindade: PropTypes.object,
  idsDesbloqueados: PropTypes.array.isRequired,
  pcDisponivel: PropTypes.number.isRequired,
  onVoltar: PropTypes.func.isRequired,
  onFechar: PropTypes.func.isRequired,
  onDesbloquear: PropTypes.func.isRequired,
  onBloquear: PropTypes.func.isRequired,
};

export default ConstelacaoArvoreView;
