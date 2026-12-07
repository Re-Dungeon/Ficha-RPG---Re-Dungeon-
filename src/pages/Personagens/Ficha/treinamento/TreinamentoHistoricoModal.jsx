import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Box from '@mui/material/Box';

import {
  getAptidoesPorUniverso,
  getArtesPorUniverso,
  getSessoesTreinamentoPaginadas,
} from 'service/storage';
import {
  filtrarSessoesTreinamento,
  normalizarSessaoTreinamento,
  resumirSessoesTreinamento,
} from 'common/utils/historicoTreinamento';
import { getNome } from 'common/utils/resolveNome';
import { PRIMARIOS_LABELS } from '../constants';
import { MOBILE } from 'common/styles/breakpoints';

const labelModalidade = modalidade => ({
  atributos: 'Atributo',
  artes: 'Arte',
  aptidoes: 'Aptidão',
  desconhecida: 'Não registrado',
}[modalidade] ?? 'Não registrado');

const resolverNomeObjetivo = (sessao, nomesArte, nomesAptidao) => {
  const nomeRegistrado = String(sessao?.nomeObjetivo ?? '').trim();
  const objetivoId = String(
    sessao?.objetivoId
    ?? sessao?.resultado?.objetivoId
    ?? sessao?.resultado?.aptidaoId
    ?? sessao?.resultado?.conteudoId
    ?? sessao?.resultado?.arteId
    ?? sessao?.resultado?.artId
    ?? sessao?.resultado?.atributoId
    ?? '',
  ).trim();

  if (sessao.modalidade === 'atributos') {
    const atributoId = objetivoId || nomeRegistrado;
    return PRIMARIOS_LABELS[atributoId] ?? (nomeRegistrado || objetivoId || 'Objetivo não registrado');
  }
  if (sessao.modalidade === 'artes') {
    const candidatos = [objetivoId, sessao?.resultado?.artId, sessao?.resultado?.arteId, sessao?.resultado?.conteudoId, nomeRegistrado]
      .map(valor => String(valor ?? '').trim())
      .filter(Boolean);
    const nomeCatalogo = candidatos.map(id => nomesArte.get(id)).find(Boolean);
    if (nomeCatalogo) return nomeCatalogo;
  }
  if (sessao.modalidade === 'aptidoes') {
    const candidatos = [objetivoId, sessao?.resultado?.aptidaoId, sessao?.resultado?.conteudoId, nomeRegistrado]
      .map(valor => String(valor ?? '').trim())
      .filter(Boolean);
    const nomeCatalogo = candidatos.map(id => nomesAptidao.get(id)).find(Boolean);
    if (nomeCatalogo) return nomeCatalogo;
  }

  if (nomeRegistrado
    && !['Objetivo não registrado', 'Não registrado'].includes(nomeRegistrado)
  ) {
    return nomeRegistrado;
  }
  return objetivoId || 'Objetivo não registrado';
};

const labelData = data => {
  if (!data) return 'Data não registrada';
  const millis = data?.toMillis?.() ?? (Number(data?.seconds) * 1000);
  if (!Number.isFinite(millis)) return 'Data não registrada';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short', timeStyle: 'short',
  }).format(new Date(millis));
};

const TreinamentoHistoricoModal = ({ open, onClose, personagem }) => {
  const [sessoes, setSessoes] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [modalidade, setModalidade] = useState('todas');
  const [nome, setNome] = useState('');
  const [classificacao, setClassificacao] = useState('todas');
  const [tipo, setTipo] = useState('todos');
  const [periodoInicio, setPeriodoInicio] = useState('');
  const [periodoFim, setPeriodoFim] = useState('');
  const [comEvolucao, setComEvolucao] = useState(false);
  const [nomesArte, setNomesArte] = useState(new Map());
  const [nomesAptidao, setNomesAptidao] = useState(new Map());

  const carregarPrimeiraPagina = useCallback(async () => {
    if (!personagem?.id) return;
    setCarregando(true);
    setErro(null);
    try {
      const pagina = await getSessoesTreinamentoPaginadas(personagem.id, { limite: 20 });
      setSessoes(pagina.itens.map(normalizarSessaoTreinamento));
      setCursor(pagina.cursor);
      setTemMais(pagina.temMais);
    } catch (erroConsulta) {
      setErro(erroConsulta?.message || 'Não foi possível carregar o histórico.');
    } finally {
      setCarregando(false);
    }
  }, [personagem?.id]);

  useEffect(() => {
    if (!open) return;
    setSessoes([]);
    setCursor(null);
    carregarPrimeiraPagina();
  }, [open, carregarPrimeiraPagina]);

  const carregarMais = useCallback(async () => {
    if (!personagem?.id || !cursor || carregando) return;
    setCarregando(true);
    setErro(null);
    try {
      const pagina = await getSessoesTreinamentoPaginadas(personagem.id, { limite: 20, cursor });
      setSessoes(atual => [...atual, ...pagina.itens.map(normalizarSessaoTreinamento)]);
      setCursor(pagina.cursor);
      setTemMais(pagina.temMais);
    } catch (erroConsulta) {
      setErro(erroConsulta?.message || 'Não foi possível carregar mais sessões.');
    } finally {
      setCarregando(false);
    }
  }, [carregando, cursor, personagem?.id]);

  const sessoesNormalizadas = useMemo(() => sessoes.map(sessao => ({
    ...sessao,
    nomeObjetivo: resolverNomeObjetivo(sessao, nomesArte, nomesAptidao),
  })), [nomesAptidao, nomesArte, sessoes]);

  const sessoesFiltradas = useMemo(() => filtrarSessoesTreinamento(sessoesNormalizadas, {
    modalidade,
    nome,
    classificacao,
    tipo,
    periodoInicio: periodoInicio ? new Date(`${periodoInicio}T00:00:00`).getTime() : null,
    periodoFim: periodoFim ? new Date(`${periodoFim}T23:59:59.999`).getTime() : null,
    comEvolucao,
  }), [classificacao, comEvolucao, modalidade, nome, periodoFim, periodoInicio, sessoesNormalizadas, tipo]);

  const resumo = useMemo(() => resumirSessoesTreinamento(sessoesFiltradas), [sessoesFiltradas]);

  useEffect(() => {
    if (!open || !personagem?.universo) {
      setNomesArte(new Map());
      setNomesAptidao(new Map());
      return undefined;
    }

    let ativo = true;
    Promise.all([
      getArtesPorUniverso(personagem.universo),
      getAptidoesPorUniverso(personagem.universo),
    ]).then(([artes, aptidoes]) => {
      if (!ativo) return;
      setNomesArte(new Map((artes ?? []).map(item => [item.id, getNome(item)])));
      setNomesAptidao(new Map((aptidoes ?? []).map(item => [item.id, getNome(item)])));
    }).catch(() => {
      if (ativo) {
        setNomesArte(new Map());
        setNomesAptidao(new Map());
      }
    });

    return () => { ativo = false; };
  }, [open, personagem?.universo]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
        <div>
          <h2 style={{ margin: 0 }}>Histórico de treinamento</h2>
          <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)' }}>Resumo parcial dos registros carregados e filtrados nesta página. Não representa todo o histórico.</p>
        </div>

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 1,
          [MOBILE]: { gridTemplateColumns: '1fr' },
        }}>
          <div><strong>{resumo.sessoes}</strong><br/><small>Sessões carregadas</small></div>
          <div><strong>{resumo.horas}</strong><br/><small>Horas</small></div>
          <div><strong>{resumo.experienciaPrincipal}</strong><br/><small>EXP principal</small></div>
          <div><strong>{resumo.sessoesComEvolucao}</strong><br/><small>Com evolução</small></div>
        </Box>

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 1,
          [MOBILE]: { gridTemplateColumns: '1fr' },
        }}>
          <TextField select size="small" label="Modalidade" value={modalidade} onChange={event => setModalidade(event.target.value)}>
            <MenuItem value="todas">Todas</MenuItem>
            <MenuItem value="atributos">Atributos</MenuItem>
            <MenuItem value="artes">Artes</MenuItem>
            <MenuItem value="aptidoes">Aptidões</MenuItem>
          </TextField>
          <TextField size="small" label="Nome do objetivo" value={nome} onChange={event => setNome(event.target.value)} />
          <TextField select size="small" label="Classificação" value={classificacao} onChange={event => setClassificacao(event.target.value)}>
            <MenuItem value="todas">Todas</MenuItem>
            <MenuItem value="critico">Crítico</MenuItem>
            <MenuItem value="sucesso">Sucesso</MenuItem>
            <MenuItem value="quase">Quase</MenuItem>
            <MenuItem value="falha">Falha</MenuItem>
          </TextField>
          <TextField select size="small" label="Tipo" value={tipo} onChange={event => setTipo(event.target.value)}>
            <MenuItem value="todos">Todos</MenuItem>
            <MenuItem value="aprendizado">Aprendizado</MenuItem>
            <MenuItem value="aprimoramento">Aprimoramento</MenuItem>
          </TextField>
        </Box>

        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1,
          [MOBILE]: { gridTemplateColumns: '1fr' },
        }}>
          <TextField
            size="small"
            label="Período início"
            type="date"
            value={periodoInicio}
            onChange={event => setPeriodoInicio(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            size="small"
            label="Período fim"
            type="date"
            value={periodoFim}
            onChange={event => setPeriodoFim(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={comEvolucao} onChange={event => setComEvolucao(event.target.checked)} />
          Somente sessões com evolução
        </label>

        {erro ? <div role="alert">{erro}</div> : null}
        {carregando && sessoes.length === 0 ? <div>Carregando histórico…</div> : null}
        {!carregando && sessoes.length === 0 ? <div>Nenhuma sessão registrada.</div> : null}

        {sessoesFiltradas.map(sessao => (
          <Accordion key={sessao.id}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <strong>{resolverNomeObjetivo(sessao, nomesArte, nomesAptidao)}</strong>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                  {labelModalidade(sessao.modalidade)} · {labelData(sessao.data)} · {sessao.duracao ?? '—'}h · {sessao.tier || 'sem classificação'} · {sessao.xpFinal ?? 'EXP não registrada'} EXP
                </span>
              </div>
            </AccordionSummary>
            <AccordionDetails>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                <span>Rolagem: {sessao.rolagemPrincipal ?? 'Não registrada'}</span>
                <span>Obstáculo: {sessao.obstaculo ?? 'Não registrado'}</span>
                <span>Diferença: {sessao.diferenca ?? 'Não registrada'}</span>
                <span>Bônus da Sorte: {sessao.bonusSorte ?? 'Não registrado'}</span>
                <span>Bônus do mestre: {sessao.bonusMestre ?? 'Não registrado'}</span>
                <span>Dados de EXP: {sessao.dadoXp ?? 'Não registrado'}</span>
                <span>EXP bruta: {sessao.xpBruto ?? 'Não registrada'}</span>
                <span>EXP final: {sessao.xpFinal ?? 'Não registrada'}</span>
                <span>EXP excedente: {sessao.experienciaExcedente ?? 'Não registrada'}</span>
                <span>Nível anterior: {sessao.nivelAnterior ?? 'Não registrado'}</span>
                <span>Nível final: {sessao.nivelFinal ?? 'Não registrado'}</span>
              </div>
            </AccordionDetails>
          </Accordion>
        ))}

        {temMais && (
          <Button variant="outlined" onClick={carregarMais} disabled={carregando}>
            Carregar mais
          </Button>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
};

TreinamentoHistoricoModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  personagem: PropTypes.object.isRequired,
};

export default TreinamentoHistoricoModal;
