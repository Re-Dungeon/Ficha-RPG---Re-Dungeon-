import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';

import {
  concluirTreinamentoArteTransacional,
} from 'service/storage';
import { resgatarRecompensaArteTransacional } from 'service/recompensasArts';
import { useSaving } from 'context/SavingContext';
import { useAuth } from 'context/AuthContext';
import { useRolagemFicha } from 'context/RolagemFichaContext';
import { getNome } from 'common/utils/resolveNome';
import { miniaturaImagem } from 'common/utils/grid';
import {
  calcularBonusCultivoTotal,
  calcularBonusPorSorte,
  calcularDominioMaximoVariacao,
  calcularEspacosArts,
  calcularLimiteArtsFinal,
  calcularPrimariosTotais,
} from 'common/utils/formulas';
import {
  calcularCustoEvolucaoArte,
  calcularDificuldadeHibrida,
  criarSessaoTreinamento,
  executarSessaoTreinamento,
  normalizarAtributosAssociadosArte,
  normalizarConfiguracaoTreinamentoConteudo,
  prepararSessaoTreinamento,
  validarRequisitosTreinamento,
} from 'common/utils/treinamento';
import { publicarTreinamentoConcluido } from 'common/utils/publicarTreinamentoChat';
import {
  ConfiguracaoGrid,
  ConfiguracaoItem,
  Descricao,
  DificuldadeLinha,
  ObjetivoImagem,
  ObjetivoTitulo,
  ObjetivoTopo,
  ResultadoTitulo,
} from './TreinamentoCentralStyles';
import { DOMINIO_LABELS } from '../arts/constants';

const TreinamentoArteDialog = ({
  open,
  selecionada,
  recompensa,
  personagem,
  arts,
  variantes,
  nucleos,
  progressos,
  onClose,
  onUpdated,
  onCompleted,
  onAviso,
}) => {
  const [tipoAprendizado, setTipoAprendizado] = useState('arte_normal');
  const [nucleoId, setNucleoId] = useState('');
  const [varianteArtBaseId, setVarianteArtBaseId] = useState('');
  const [horas, setHoras] = useState(1);
  const [bonusMestre, setBonusMestre] = useState(0);
  const [mestreConcedeuEspaco, setMestreConcedeuEspaco] = useState(null);
  const [processando, setProcessando] = useState(false);
  const [erroLocal, setErroLocal] = useState(null);
  const [confirmarEspacoAntes, setConfirmarEspacoAntes] = useState(false);
  const { executar } = useSaving();
  const { currentUser } = useAuth() ?? {};
  const { campanhaPreferida } = useRolagemFicha();

  useEffect(() => {
    if (!open) return;
    setTipoAprendizado('arte_normal');
    setNucleoId(nucleos[0]?.id ?? '');
    setVarianteArtBaseId(arts.find(art => Number(art.dominio ?? 0) >= 2)?.id ?? '');
    setHoras(1);
    setBonusMestre(0);
    setMestreConcedeuEspaco(null);
    setConfirmarEspacoAntes(false);
    setErroLocal(null);
  }, [open, nucleos, arts]);

  const basesElegiveis = useMemo(
    () => arts.filter(art => Number(art.dominio ?? 0) >= 2),
    [arts],
  );

  const limiteArts = useMemo(() => {
    const bonusCultivo = calcularBonusCultivoTotal(personagem.cultivoBonus ?? {});
    const primarios = calcularPrimariosTotais(
      personagem.atributosBase,
      personagem.atributosExtra,
      personagem.atributosBonus,
      bonusCultivo.primarios,
      personagem.refinoCorporal,
      personagem.marEspiritualNivel,
    );
    const limite = calcularLimiteArtsFinal(
      primarios,
      Number(personagem.artsLimiteAdicional ?? 0) || 0,
    );
    return calcularEspacosArts({ limite, arts });
  }, [arts, personagem]);

  const baseSelecionada = useMemo(
    () => basesElegiveis.find(art => art.id === varianteArtBaseId) ?? null,
    [basesElegiveis, varianteArtBaseId],
  );

  const dominioMaximoVariacao = useMemo(
    () => calcularDominioMaximoVariacao(baseSelecionada?.dominio ?? 0),
    [baseSelecionada],
  );

  const handleTreinar = useCallback(async () => {
    if (!selecionada) return;
    const { item, registro, nivelAtual } = selecionada;
    const progresso = progressos.find(prog => prog.conteudoId === item.id);

    if (tipoAprendizado === 'variacao') {
      if (!varianteArtBaseId) {
        setErroLocal('Selecione uma Arte base existente para a Variação.');
        return;
      }
      const varianteExistente = variantes.find(variante =>
        variante.arteCatalogoId === item.id
        && variante.artId === varianteArtBaseId,
      );
      if (varianteExistente && varianteExistente.dominio >= dominioMaximoVariacao) {
        setErroLocal('Esta Variação já atingiu o domínio máximo permitido pela Arte base.');
        return;
      }
    } else if (!registro && !nucleoId) {
      setErroLocal('Selecione um núcleo para adquirir a Arte.');
      return;
    }

    const requisicao = validarRequisitosTreinamento(item.requisitos, personagem);
    if (!requisicao.atendidos) {
      setErroLocal(requisicao.estado === 'indisponivel'
        ? `Requisitos indisponíveis: ${requisicao.motivo}`
        : 'Requisitos obrigatórios não atendidos.');
      return;
    }

    const progressoRecompensa = progresso?.recompensaPendente;
    if (progressoRecompensa) {
      setErroLocal('Você possui uma recompensa de treinamento pendente. Resgate-a antes de continuar treinando esta Arte.');
      return;
    }

    const xpAtualAntesDaSessao = Math.max(0, Number(progresso?.experienciaAtual ?? 0) || 0);
    const configuracaoAntesDaSessao = normalizarConfiguracaoTreinamentoConteudo(item);
    const custoInicial = calcularCustoEvolucaoArte(nivelAtual, configuracaoAntesDaSessao.complexidade);
    if (!registro && tipoAprendizado === 'arte_normal' && xpAtualAntesDaSessao >= custoInicial && mestreConcedeuEspaco === null) {
      setConfirmarEspacoAntes(true);
      setErroLocal(null);
      return;
    }

    setProcessando(true);
    setErroLocal(null);;

    try {
      const sessaoId = globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `arte-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const xpAtual = Math.max(0, Number(progresso?.experienciaAtual ?? 0) || 0);
      const configuracao = normalizarConfiguracaoTreinamentoConteudo(item);
      const varianteExistente = variantes.find(variante =>
        variante.arteCatalogoId === item.id
        && variante.artId === varianteArtBaseId,
      );

      let sessao = criarSessaoTreinamento({
        personagemId: personagem.id,
        modalidade: 'artes',
        objetivoId: item.id,
        nomeObjetivo: getNome(item),
        imagemConteudo: item.linkImagem || item.imagem || null,
        tipoTreinamento: 'arte',
        nivelAtual: tipoAprendizado === 'variacao'
          ? Number(varianteExistente?.dominio ?? 0)
          : nivelAtual,
        experienciaInicial: xpAtual,
        experienciaNecessaria: tipoAprendizado === 'variacao'
          ? calcularCustoEvolucaoArte(
              Number(varianteExistente?.dominio ?? 0),
              configuracao.complexidade,
            )
          : calcularCustoEvolucaoArte(nivelAtual, configuracao.complexidade),
        dificuldadeBase: configuracao.obstaculoBase,
        complexidade: configuracao.complexidade,
        afinidade: configuracao.afinidade,
        tempoHoras: horas,
        bonusMestre,
        sorteTotal: personagem.atributosBase?.sorte ?? 0,
        modificadores: configuracao.modificadores,
        atributosAssociados: normalizarAtributosAssociadosArte(configuracao.atributosAssociados),
        requisitos: configuracao.requisitos,
        personagemContexto: personagem,
      });

      sessao = prepararSessaoTreinamento(sessao);
      sessao = executarSessaoTreinamento(sessao);

      const nivelMaximoVariacao = tipoAprendizado === 'variacao'
        ? dominioMaximoVariacao
        : 5;

      const varianteData = {
        artId: varianteArtBaseId,
        arteCatalogoId: item.id,
        nome: getNome(item),
        tipo: item.classificacao ?? item.tipo ?? '',
        tipoCusto: item.tipoCusto ?? '',
        tipoAcao: item.acao ?? item.tipoAcao ?? '',
        ...Object.fromEntries(['dominio', 'custo', 'tipoCusto', 'dados', 'recarga', 'duracao', 'alcance', 'alvos', 'descricao', 'imagem', 'cantico', 'circuloMagico']
          .filter(campo => item[campo] !== undefined)
          .map(campo => [campo, item[campo]])),
          imagem: item.linkImagem || item.imagem || '',
      };

      const resultadoPersistido = await executar(() => concluirTreinamentoArteTransacional(personagem.id, {
        sessaoId,
        arteCatalogoId: item.id,
        artIdExistente: tipoAprendizado === 'arte_normal' ? registro?.id || '' : '',
        varianteIdExistente: tipoAprendizado === 'variacao' ? varianteExistente?.id || '' : '',
        tipoAprendizado,
        varianteArtBaseId: tipoAprendizado === 'variacao' ? varianteArtBaseId : '',
        mestreConcedeuEspaco: tipoAprendizado === 'arte_normal' ? mestreConcedeuEspaco : false,
        xpConquistada: sessao.resultado.xpGanho,
        complexidade: configuracao.complexidade,
        atributosAssociados: configuracao.atributosAssociados,
        nucleoId: tipoAprendizado === 'arte_normal' ? nucleoId : '',
        nivelMaximoVariacao,
        artData: {
          origem: 'catalogo',
          arteId: item.id,
          nome: getNome(item),
          nucleoId,
          ...Object.fromEntries(['dominio', 'custo', 'tipoCusto', 'dados', 'recarga', 'duracao', 'alcance', 'alvos', 'descricao', 'imagem', 'cantico', 'circuloMagico']
            .filter(campo => item[campo] !== undefined)
            .map(campo => [campo, item[campo]])),
            imagem: item.linkImagem || item.imagem || '',
        },
        varianteData,
        requisitosPorNivel: item.requisitosPorNivel,
        rolagemPrincipal: sessao.resultado.rolagem,
        obstaculo: sessao.resultado.obstaculo,
        tier: sessao.resultado.tier,
        duracao: horas,
      }));

      try {
        await publicarTreinamentoConcluido({
          personagem,
          campanhaPreferida,
          currentUser,
          sessaoId,
          modalidade: 'artes',
          nomeObjetivo: getNome(item),
          imagemConteudo: item.linkImagem || item.imagem || null,
          tipoTreinamento: 'arte',
          duracao: horas,
          resultado: resultadoPersistido.resultado,
        });
      } catch {
        onAviso?.('Treinamento salvo, mas o resultado não pôde ser publicado no chat.');
      }

      onUpdated?.();
      onCompleted?.(resultadoPersistido.resultado);
      onClose?.();
    } catch (erroExecucao) {
      setErroLocal(erroExecucao?.message || 'Não foi possível concluir o treinamento da Arte.');
    } finally {
      setProcessando(false);
    }
  }, [bonusMestre, campanhaPreferida, currentUser, dominioMaximoVariacao, executar, horas, mestreConcedeuEspaco, nucleoId, onAviso, onClose, onCompleted, onUpdated, personagem, progressos, selecionada, tipoAprendizado, varianteArtBaseId, variantes]);

  const handleResgatar = useCallback(async mestreConcedeuEspacoResgate => {
    if (!recompensa || !selecionada) return;
    setProcessando(true);
    setErroLocal(null);
    try {
      const resultado = await executar(() => resgatarRecompensaArteTransacional({
        personagemId: personagem.id,
        arteCatalogoId: selecionada.item.id,
        recompensaId: recompensa.recompensaId,
        mestreConcedeuEspaco: mestreConcedeuEspacoResgate,
      }));

      if (resultado.resgateAplicado) {
        onUpdated?.();
        onCompleted?.({
          modalidade: 'arte',
          conteudoId: selecionada.item.id,
          adquiriuAgora: true,
          tier: 'sucesso',
        });
        onClose?.();
      } else if (resultado.idempotente) {
        onAviso?.('Esta recompensa já foi resgatada.');
      } else {
        onAviso?.(
          resultado.motivoBloqueio === 'limite-artes-sem-capacidade'
            ? 'Não há espaço disponível no Limite de Arts. O mestre pode conceder um espaço adicional.'
            : 'Não foi possível resgatar a recompensa no estado atual da Arte.',
        );
      }
    } catch (erroExecucao) {
      onAviso?.(erroExecucao?.message || 'Não foi possível resgatar a recompensa da Arte.');
    } finally {
      setProcessando(false);
    }
  }, [executar, onAviso, onClose, onCompleted, onUpdated, personagem.id, recompensa, selecionada]);

  if (recompensa && selecionada) {
    return (
      <Dialog open={open} onClose={() => !processando && onClose?.()} fullWidth maxWidth="xs">
        <DialogContent sx={{ pt: 3, textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 1.25 }}>
          <CardGiftcardIcon sx={{ fontSize: 42, color: '#e8cb85' }} />
          <ResultadoTitulo>Resgatar recompensa</ResultadoTitulo>
          <Descricao sx={{ mt: 0, minHeight: 0, textAlign: 'center' }}>O mestre concedeu um espaço adicional no Limite de Arts?</Descricao>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 1, pb: 2 }}>
          <Button onClick={() => handleResgatar(false)} disabled={processando}>Não</Button>
          <Button variant="contained" onClick={() => handleResgatar(true)} disabled={processando}>Sim</Button>
        </DialogActions>
      </Dialog>
    );
  }

  if (!selecionada) return null;

  const { item, registro, nivelAtual } = selecionada;
  const configuracao = normalizarConfiguracaoTreinamentoConteudo(item);
  const dificuldade = calcularDificuldadeHibrida({
    modalidade: 'artes',
    obstaculoBase: configuracao.obstaculoBase,
    complexidade: configuracao.complexidade,
    nivelAtual,
    afinidade: configuracao.afinidade,
    modificadores: configuracao.modificadores,
  });
  const xpAtual = progressos.find(prog => prog.conteudoId === item.id)?.experienciaAtual ?? 0;
  const requisicao = validarRequisitosTreinamento(configuracao.requisitos, personagem);

  if (confirmarEspacoAntes && !registro) {
    return (
      <Dialog open={open} onClose={() => setConfirmarEspacoAntes(false)} fullWidth maxWidth="xs">
        <DialogContent sx={{ pt: 3, textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 1.25 }}>
          <CardGiftcardIcon sx={{ fontSize: 42, color: '#e8cb85' }} />
          <ResultadoTitulo>Confirmar espaço adicional</ResultadoTitulo>
          <Descricao sx={{ mt: 0, minHeight: 0, textAlign: 'center' }}>O mestre concedeu um espaço adicional no Limite de Arts?</Descricao>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 1, pb: 2 }}>
          <Button onClick={() => setConfirmarEspacoAntes(false)}>Não</Button>
          <Button variant="contained" onClick={() => {
            setMestreConcedeuEspaco(true);
            setConfirmarEspacoAntes(false);
          }}>Sim</Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={() => !processando && onClose?.()} fullWidth maxWidth="sm">
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
        <ObjetivoTopo sx={{ alignItems: 'center', padding: '12px', border: '1px solid var(--border-primary)', borderRadius: '12px', background: 'rgba(255,255,255,.025)' }}>
          <ObjetivoImagem sx={{ width: 64, height: 64, flexBasis: 64, borderRadius: '12px', borderColor: 'rgba(232,203,133,.35)' }}>
            {item.linkImagem || item.imagem
              ? <img src={miniaturaImagem(item.linkImagem || item.imagem, 'm')} alt="" />
              : '🎴'}
          </ObjetivoImagem>
          <ObjetivoTitulo>
            <h3>{getNome(item)}</h3>
            <p>{nivelAtual === 0 ? 'Aprendizado' : 'Aprimoramento'} — {configuracao.complexidade}</p>
          </ObjetivoTitulo>
        </ObjetivoTopo>

        <ConfiguracaoGrid sx={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <ConfiguracaoItem $cor="#e8cb85"><span>Limite de Arts</span><strong>{limiteArts.limite}</strong></ConfiguracaoItem>
          <ConfiguracaoItem $cor="#5b7cfa"><span>Arts Ativas</span><strong>{limiteArts.ativas}</strong></ConfiguracaoItem>
          <ConfiguracaoItem $cor="#4ade80"><span>Espaços disponíveis</span><strong>{limiteArts.disponiveis}</strong></ConfiguracaoItem>
          <ConfiguracaoItem $cor="#f87171"><span>Obstáculo</span><strong>{dificuldade.obstaculoFinal}</strong></ConfiguracaoItem>
          <ConfiguracaoItem $cor="#4ade80"><span>Bônus da Sorte</span><strong>+{calcularBonusPorSorte(personagem.atributosBase?.sorte ?? 0)}</strong></ConfiguracaoItem>
          <ConfiguracaoItem $cor="#a855f7"><span>Bônus do mestre</span><strong>+{bonusMestre}</strong></ConfiguracaoItem>
          <ConfiguracaoItem style={{ gridColumn: '1 / -1', width: '100%' }} $cor="#e8cb85">
            <span>Experiência acumulada</span>
            <strong>{xpAtual} / {nivelAtual >= 5 ? 'Máximo' : `${calcularCustoEvolucaoArte(nivelAtual, configuracao.complexidade)} EXP`}</strong>
            {nivelAtual < 5 && (
              <div style={{ height: 7, marginTop: 8, borderRadius: 999, overflow: 'hidden', background: 'rgba(255,255,255,.08)' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (xpAtual / calcularCustoEvolucaoArte(nivelAtual, configuracao.complexidade)) * 100)}%`, background: 'linear-gradient(90deg,#5b7cfa,#e8cb85)' }} />
              </div>
            )}
          </ConfiguracaoItem>
        </ConfiguracaoGrid>

        {!registro && (
          <TextField
            select
            size="small"
            label="Tipo de aprendizado"
            value={tipoAprendizado}
            onChange={event => setTipoAprendizado(event.target.value)}
            fullWidth
          >
            <MenuItem value="arte_normal">Arte normal</MenuItem>
            <MenuItem value="variacao">Variação</MenuItem>
          </TextField>
        )}

        {!registro && tipoAprendizado === 'variacao' && (
          <>
            <TextField
              select
              size="small"
              label="Arte base da Variação"
              value={varianteArtBaseId}
              onChange={event => setVarianteArtBaseId(event.target.value)}
              fullWidth
              disabled={basesElegiveis.length === 0}
            >
              {basesElegiveis.map(art => (
                <MenuItem key={art.id} value={art.id}>
                  {getNome(art)} — Domínio {art.dominio}
                </MenuItem>
              ))}
            </TextField>
            <DificuldadeLinha>
              <span>Domínio máximo permitido</span>
              <strong>{dominioMaximoVariacao > 0 ? `${dominioMaximoVariacao} — ${DOMINIO_LABELS[dominioMaximoVariacao]}` : 'Nenhum'}</strong>
            </DificuldadeLinha>
          </>
        )}

        {!registro && tipoAprendizado === 'arte_normal' && (
          <>
            <TextField
              select
              size="small"
              label="Núcleo da Arte"
              value={nucleoId}
              onChange={event => setNucleoId(event.target.value)}
              fullWidth
              disabled={nucleos.length === 0}
            >
              {nucleos.map(nucleo => (
                <MenuItem key={nucleo.id} value={nucleo.id}>{nucleo.nome}</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="O mestre concedeu um espaço adicional no Limite de Arts?"
              value={mestreConcedeuEspaco ? 'sim' : 'nao'}
              onChange={event => setMestreConcedeuEspaco(event.target.value === 'sim')}
              fullWidth
            >
              <MenuItem value="nao">Não</MenuItem>
              <MenuItem value="sim">Sim</MenuItem>
            </TextField>
          </>
        )}

        <ConfiguracaoGrid sx={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <TextField
            select
            size="small"
            label="Duração"
            value={horas}
            onChange={event => setHoras(Number(event.target.value))}
            fullWidth
            slotProps={{
              select: {
                MenuProps: {
                  slotProps: {
                    paper: {
                      sx: {
                        maxHeight: 240,
                        scrollbarWidth: 'thin',
                        scrollbarColor: 'rgba(123, 151, 255, 0.9) rgba(16, 14, 24, 0.7)',
                        '&::-webkit-scrollbar': { width: 8 },
                        '&::-webkit-scrollbar-track': {
                          background: 'rgba(16, 14, 24, 0.7)',
                          borderRadius: 999,
                        },
                        '&::-webkit-scrollbar-thumb': {
                          background: 'linear-gradient(180deg, rgba(108, 146, 255, 0.92), rgba(81, 104, 255, 0.8))',
                          border: '2px solid rgba(12, 13, 26, 0.7)',
                          borderRadius: 999,
                        },
                      },
                    },
                  },
                },
              },
            }}
          >
            {Array.from({ length: 12 }, (_, indice) => indice + 1).map(valor => (
              <MenuItem key={valor} value={valor}>{valor} hora{valor === 1 ? '' : 's'}</MenuItem>
            ))}
          </TextField>

          <TextField
            type="number"
            size="small"
            label="Bônus do mestre"
            value={bonusMestre}
            onChange={event => setBonusMestre(Math.min(20, Math.max(0, Number(event.target.value) || 0)))}
            slotProps={{ htmlInput: { min: 0, max: 20 } }}
            fullWidth
          />
        </ConfiguracaoGrid>

        {!requisicao.atendidos && (
          <Descricao role="alert">
            Requisitos obrigatórios não atendidos.
          </Descricao>
        )}
        {erroLocal && <Descricao role="alert">{erroLocal}</Descricao>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={processando}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleTreinar}
          disabled={processando || !requisicao.atendidos}
        >
          {processando ? 'Treinando…' : 'Iniciar treinamento'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

TreinamentoArteDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  selecionada: PropTypes.shape({
    item: PropTypes.object,
    registro: PropTypes.object,
    nivelAtual: PropTypes.number,
  }),
  recompensa: PropTypes.object,
  personagem: PropTypes.object.isRequired,
  arts: PropTypes.array.isRequired,
  variantes: PropTypes.array.isRequired,
  nucleos: PropTypes.array.isRequired,
  progressos: PropTypes.array.isRequired,
  onClose: PropTypes.func.isRequired,
  onUpdated: PropTypes.func,
  onCompleted: PropTypes.func,
  onAviso: PropTypes.func,
};

export default TreinamentoArteDialog;
