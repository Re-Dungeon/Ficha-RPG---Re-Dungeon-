import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';

import { calcularCadeiaBloqueio, calcularCustoDesbloqueio } from 'common/utils/formulas';
import { getNome } from 'common/utils/resolveNome';
import { PAPER_TELA_CHEIA } from 'common/styles/breakpoints';

import DesbloquearNoDialog from './DesbloquearNoDialog';
import NoNode from './NoNode';
import { calcularLayoutArvore } from './arvoreLayout';
import { ARVORE_FUNDO_OPACIDADE, ARVORE_FUNDO_SATURACAO, corDivindade } from './constants';
import { ArvoreCanvas, ArvoreFundoImagem, ArvoreScrollArea } from './styles';
import { PowerCombatBadge, StatusValueRow } from '../styles';

const VEIAS_PADRAO = [];

const ConstelacaoArvoreModal = ({
  open,
  veias = VEIAS_PADRAO,
  divindade = null,
  idsDesbloqueados,
  pcDisponivel,
  onClose,
  onDesbloquear,
  onBloquear,
}) => {
  const [noSelecionadoId, setNoSelecionadoId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [gridVisible, setGridVisible] = useState(true);
  const [layer, setLayer] = useState(0);

  const nos = veias;
  const layout = useMemo(() => calcularLayoutArvore(nos), [nos]);
  const cor = corDivindade(divindade);

  const noSelecionado = nos.find(no => no.id === noSelecionadoId) ?? null;
  const jaDesbloqueado = noSelecionado ? idsDesbloqueados.includes(noSelecionado.id) : false;
  const desbloqueioInfo =
    noSelecionado && !jaDesbloqueado ? calcularCustoDesbloqueio(nos, noSelecionado.id, idsDesbloqueados) : null;
  const bloqueioInfo =
    noSelecionado && jaDesbloqueado ? calcularCadeiaBloqueio(nos, noSelecionado.id, idsDesbloqueados) : null;
  const nomeDivindade = (getNome(divindade) || 'Veias Astrais').toUpperCase();

  const handleDesbloquear = async () => {
    if (!desbloqueioInfo || desbloqueioInfo.cadeia.length === 0) {
      return;
    }
    try {
      await onDesbloquear(desbloqueioInfo.cadeia, desbloqueioInfo.custoTotal);
      setNoSelecionadoId(null);
    } catch {
      // Falha já avisada pelo `executar` do SavingContext (snackbar); o nó segue
      // selecionado para tentar de novo.
    }
  };

  const handleBloquear = async () => {
    if (!bloqueioInfo || bloqueioInfo.cadeia.length === 0) {
      return;
    }
    try {
      await onBloquear(
        bloqueioInfo.cadeia.map(no => no.id),
        bloqueioInfo.custoRecuperado,
      );
      setNoSelecionadoId(null);
    } catch {
      // Idem: já avisada pelo `executar`; o nó segue selecionado.
    }
  };

  const scrollRef = useRef(null);

  useEffect(() => {
    if (layout.zValores.length > 0 && !layout.zValores.includes(layer)) {
      setLayer(layout.zValores[0]);
    }
  }, [layout.zValores, layer]);

  const handleZoomIn = () => {
    setZoom(prevZoom => Math.min(prevZoom * 1.2, 2));
  };

  const handleZoomOut = () => {
    setZoom(prevZoom => Math.max(prevZoom / 1.2, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    requestAnimationFrame(() => {
      const area = scrollRef.current;
      if (!area) return;
      area.scrollLeft = Math.max(0, (layout.largura - area.clientWidth) / 2);
      area.scrollTop = Math.max(0, (layout.altura - area.clientHeight) / 2);
    });
  };

  const handlePointerDown = event => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest?.('button')) return;

    const startX = event.clientX;
    const startY = event.clientY;
    const initialOffsetX = offsetX;
    const initialOffsetY = offsetY;

    const handlePointerMove = moveEvent => {
      setOffsetX(initialOffsetX + moveEvent.clientX - startX);
      setOffsetY(initialOffsetY + moveEvent.clientY - startY);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="xl"
        scroll="paper"
        slotProps={{
          paper: {
            sx: {
              width: 'min(95vw, 1500px)',
              maxWidth: '95vw',
              maxHeight: '92vh',
              m: 2,
              overflow: 'hidden',
              borderRadius: '22px',
              background: 'linear-gradient(180deg, rgba(33, 27, 52, 0.94), rgba(18, 14, 28, 0.94))',
              border: '1px solid rgba(255, 255, 255, 0.10)',
              boxShadow: '0 24px 60px rgba(8, 6, 17, 0.38)',
              ...PAPER_TELA_CHEIA,
            },
          },
        }}
      >
        <div
          style={{
            position: 'relative',
            padding: '22px 24px 18px',
            background: `linear-gradient(180deg, rgba(17, 13, 24, 0.98) 0%, rgba(13, 10, 20, 0.92) 100%)`,
            borderBottom: `1px solid ${cor}55`,
            boxShadow: `inset 0 -1px 0 ${cor}22, 0 18px 32px rgba(0, 0, 0, 0.18)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 50% 20%, ${cor}28 0%, transparent 52%)`,
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 94,
            }}
          >
            <div
              style={{
                width: '100%',
                textAlign: 'center',
                minWidth: 0,
                paddingRight: 190,
                paddingLeft: 190,
              }}
            >
              <div
                style={{
                  margin: 0,
                  fontFamily: "'Cinzel', Georgia, 'Times New Roman', serif",
                  fontSize: 'clamp(1.3rem, 2.1vw, 2.7rem)',
                  lineHeight: 1.08,
                  letterSpacing: '0.12em',
                  color: cor,
                  textTransform: 'uppercase',
                  textShadow: `0 0 18px ${cor}66, 0 0 42px ${cor}33`,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {nomeDivindade}
              </div>

            </div>

            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <PowerCombatBadge
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  background: `linear-gradient(180deg, rgba(15, 20, 35, 0.9), rgba(17, 14, 24, 0.8))`,
                  border: `1px solid ${cor}88`,
                  boxShadow: `0 0 18px ${cor}33, inset 0 0 10px rgba(255,255,255,0.04)`,
                  fontSize: '0.76rem',
                  letterSpacing: '0.08em',
                  whiteSpace: 'nowrap',
                }}
              >
                <span aria-hidden="true">✦</span>
                {pcDisponivel} PC
              </PowerCombatBadge>

              <button
                type="button"
                aria-label="Fechar"
                onClick={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  border: `1px solid ${cor}88`,
                  background: `rgba(15, 18, 30, 0.68)`,
                  color: cor,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  boxShadow: `0 0 12px ${cor}22`,
                  flexShrink: 0,
                }}
                onMouseEnter={event => {
                  event.currentTarget.style.background = `rgba(255,255,255,0.06)`;
                  event.currentTarget.style.boxShadow = `0 0 18px ${cor}55`;
                  event.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={event => {
                  event.currentTarget.style.background = 'rgba(15, 18, 30, 0.68)';
                  event.currentTarget.style.boxShadow = `0 0 12px ${cor}22`;
                  event.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <CloseIcon fontSize="small" />
              </button>
            </div>
          </div>
        </div>

        <DialogContent sx={{ p: '18px 20px 20px', background: 'rgba(8, 7, 14, 0.4)' }}>
          {divindade?.descricao && (
            <div
              style={{
                margin: '0 0 18px',
                padding: '14px 18px',
                borderRadius: 12,
                border: `1px solid ${cor}33`,
                background: `linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))`,
                boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.02), 0 10px 24px rgba(0,0,0,0.12)`,
              }}
            >
              <StatusValueRow
                style={{
                  display: 'block',
                  lineHeight: 1.75,
                  fontSize: '0.98rem',
                  letterSpacing: '0.02em',
                  color: 'rgba(255,255,255,0.86)',
                }}
              >
                {divindade.descricao}
              </StatusValueRow>
            </div>
          )}

          {nos.length === 0 ? (
            <StatusValueRow>Nenhuma veia cadastrada para esta divindade.</StatusValueRow>
          ) : (
            <ArvoreScrollArea
              ref={scrollRef}
              onPointerDown={handlePointerDown}
              style={{ background: `radial-gradient(circle at 50% 0%, ${cor}22, transparent 60%)` }}
            >
              <ArvoreFundoImagem
                $src={divindade?.linkImagem}
                $opacidade={ARVORE_FUNDO_OPACIDADE}
                $saturacao={ARVORE_FUNDO_SATURACAO}
              />
              <ArvoreCanvas
                style={{
                  width: layout.largura,
                  height: layout.altura,
                  transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
                  transformOrigin: 'top left',
                }}
              >
                <svg
                  id="arvore-svg"
                  width={layout.largura}
                  height={layout.altura}
                  style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
                >
                  {gridVisible && (
                    <g style={{ pointerEvents: 'none' }}>
                      {layout.xValores.map(x => {
                        const px = 75 + (x - layout.minX) * 150;
                        return (
                          <g key={`grid-x-${x}`}>
                            <line x1={px} y1={0} x2={px} y2={layout.altura} stroke="rgba(255, 255, 255, 0.10)" strokeWidth={0.8} strokeDasharray="4 5" />
                            <text x={px + 4} y={18} fill="rgba(255,255,255,0.38)" fontSize="11">X {x}</text>
                          </g>
                        );
                      })}
                      {layout.yValores.map(y => {
                        const py = 55 + (y - layout.minY) * 110;
                        return (
                          <g key={`grid-y-${y}`}>
                            <line x1={0} y1={py} x2={layout.largura} y2={py} stroke="rgba(255, 255, 255, 0.10)" strokeWidth={0.8} strokeDasharray="4 5" />
                            <text x={8} y={py - 6} fill="rgba(255,255,255,0.38)" fontSize="11">Y {y}</text>
                          </g>
                        );
                      })}
                      {layout.xValores.length > 0 && layout.yValores.length > 0 && (
                        <circle cx={75} cy={55} r={5} fill="none" stroke={`${cor}88`} strokeWidth={1} />
                      )}
                    </g>
                  )}

                  {nos.flatMap(no =>
                    (no.parentIds ?? [])
                      .filter(parentId => layout.posicoes.has(parentId))
                      .map(parentId => {
                        const de = layout.posicoes.get(parentId);
                        const ate = layout.posicoes.get(no.id);
                        const desbloqueado = idsDesbloqueados.includes(no.id);
                        return (
                          <line
                            key={`${parentId}-${no.id}`}
                            x1={de.x}
                            y1={de.y}
                            x2={ate.x}
                            y2={ate.y}
                            strokeWidth={de.z !== ate.z ? 1.5 : 2}
                            strokeDasharray={de.z !== ate.z ? '7 5' : undefined}
                            style={{ stroke: desbloqueado ? cor : 'rgba(255, 255, 255, 0.15)' }}
                          />
                        );
                      }),
                  )}
                </svg>

                {nos.map(no => {
                  const pos = layout.posicoes.get(no.id);
                  const desbloqueado = idsDesbloqueados.includes(no.id);
                  const disponivel =
                    !desbloqueado && (no.parentIds ?? []).every(parentId => idsDesbloqueados.includes(parentId));
                  return (
                    <NoNode
                      key={no.id}
                      no={no}
                      x={pos.x}
                      y={pos.y}
                      semCoordenadas={pos.semCoordenadas}
                      z={pos.z}
                      zAtual={layer}
                      desbloqueado={desbloqueado}
                      disponivel={disponivel}
                      cor={cor}
                      onClick={() => setNoSelecionadoId(no.id)}
                    />
                  );
                })}
              </ArvoreCanvas>
            </ArvoreScrollArea>
          )}
        </DialogContent>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 18px',
            borderTop: `1px solid ${cor}33`,
            background: `linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.02), 0 -1px 4px rgba(0,0,0,0.12)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              opacity: gridVisible ? 1 : 0.6,
              transition: 'opacity 0.2s ease',
            }}
          >
            <button
              type="button"
              aria-pressed={gridVisible}
              aria-label="Alternar grade de coordenadas"
              onClick={() => setGridVisible(value => !value)}
              style={{
                height: 32,
                borderRadius: 8,
                border: `1px solid ${cor}88`,
                background: gridVisible ? `rgba(15, 18, 30, 0.68)` : 'transparent',
                color: cor,
                cursor: 'pointer',
                padding: '0 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                whiteSpace: 'nowrap',
                fontSize: '0.76rem',
              }}
            >
              <span aria-hidden="true">#</span>
              Grade: {gridVisible ? 'Ativada' : 'Desativada'}
            </button>

            {layout.zValores.length > 1 && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                Camada Z
                <select
                  aria-label="Camada Z"
                  value={layer}
                  onChange={event => setLayer(Number(event.target.value))}
                  style={{
                    height: 32,
                    borderRadius: 8,
                    border: `1px solid ${cor}88`,
                    background: 'rgba(15, 18, 30, 0.68)',
                    color: 'var(--text-primary)',
                    padding: '0 8px',
                  }}
                >
                  {layout.zValores.map(z => <option key={z} value={z}>Z {z}</option>)}
                </select>
              </label>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <button
              type="button"
              aria-label="Zoom in"
              onClick={handleZoomIn}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: `1px solid ${cor}88`,
                background: `rgba(15, 18, 30, 0.68)`,
                color: cor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                boxShadow: `0 0 12px ${cor}22`,
                flexShrink: 0,
              }}
              onMouseEnter={event => {
                event.currentTarget.style.background = `rgba(255,255,255,0.06)`;
                event.currentTarget.style.boxShadow = `0 0 18px ${cor}55`;
                event.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={event => {
                event.currentTarget.style.background = `rgba(15, 18, 30, 0.68)`;
                event.currentTarget.style.boxShadow = `0 0 12px ${cor}22`;
                event.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <ZoomInIcon fontSize="small" />
            </button>

            <button
              type="button"
              aria-label="Zoom out"
              onClick={handleZoomOut}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: `1px solid ${cor}88`,
                background: `rgba(15, 18, 30, 0.68)`,
                color: cor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                boxShadow: `0 0 12px ${cor}22`,
                flexShrink: 0,
              }}
              onMouseEnter={event => {
                event.currentTarget.style.background = `rgba(255,255,255,0.06)`;
                event.currentTarget.style.boxShadow = `0 0 18px ${cor}55`;
                event.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={event => {
                event.currentTarget.style.background = `rgba(15, 18, 30, 0.68)`;
                event.currentTarget.style.boxShadow = `0 0 12px ${cor}22`;
                event.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <ZoomOutIcon fontSize="small" />
            </button>

            <button
              type="button"
              aria-label="Centralizar"
              onClick={handleResetZoom}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: `1px solid ${cor}88`,
                background: `rgba(15, 18, 30, 0.68)`,
                color: cor,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                boxShadow: `0 0 12px ${cor}22`,
                flexShrink: 0,
              }}
              onMouseEnter={event => {
                event.currentTarget.style.background = `rgba(255,255,255,0.06)`;
                event.currentTarget.style.boxShadow = `0 0 18px ${cor}55`;
                event.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={event => {
                event.currentTarget.style.background = `rgba(15, 18, 30, 0.68)`;
                event.currentTarget.style.boxShadow = `0 0 12px ${cor}22`;
                event.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <CenterFocusStrongIcon fontSize="small" />
            </button>
          </div>
        </div>
      </Dialog>

      <DesbloquearNoDialog
        open={Boolean(noSelecionado)}
        no={noSelecionado}
        cor={cor}
        jaDesbloqueado={jaDesbloqueado}
        cadeia={desbloqueioInfo?.cadeia ?? []}
        custoTotal={desbloqueioInfo?.custoTotal ?? 0}
        cadeiaBloqueio={bloqueioInfo?.cadeia ?? []}
        custoRecuperado={bloqueioInfo?.custoRecuperado ?? 0}
        pcDisponivel={pcDisponivel}
        idsDesbloqueados={idsDesbloqueados}
        veiasCatalogo={nos}
        onClose={() => setNoSelecionadoId(null)}
        onDesbloquear={handleDesbloquear}
        onBloquear={handleBloquear}
      />
    </>
  );
};

ConstelacaoArvoreModal.propTypes = {
  open: PropTypes.bool.isRequired,
  veias: PropTypes.array,
  divindade: PropTypes.object,
  idsDesbloqueados: PropTypes.array.isRequired,
  pcDisponivel: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onDesbloquear: PropTypes.func.isRequired,
  onBloquear: PropTypes.func.isRequired,
};

export default ConstelacaoArvoreModal;
