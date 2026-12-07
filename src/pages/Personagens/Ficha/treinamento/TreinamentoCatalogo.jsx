import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import InputAdornment from '@mui/material/InputAdornment';

import {
  concluirTreinamentoAptidaoTransacional,
  concluirTreinamentoArteTransacional,
  getArtesPorUniverso,
  getArts,
  getVariantes,
  getAptidoesAdquiridas,
  getAptidoesPorUniverso,
  getNucleos,
  getProgressoTreinamento,
  limparCacheSubcolecoes,
} from 'service/storage';
import { resgatarRecompensaAptidaoTransacional } from 'service/recompensasAptidoes';
import { getNome } from 'common/utils/resolveNome';
import { miniaturaImagem } from 'common/utils/grid';
import { useSaving } from 'context/SavingContext';
import {
  calcularCustoEvolucaoArte,
  calcularCustoEvolucaoAptidao,
  calcularDificuldadeHibrida,
  criarSessaoTreinamento,
  executarSessaoTreinamento,
  normalizarAtributosAssociadosArte,
  normalizarConfiguracaoTreinamentoConteudo,
  prepararSessaoTreinamento,
  validarRequisitosTreinamento,
} from 'common/utils/treinamento';
import { calcularBonusPorSorte, calcularDominioMaximoVariacao } from 'common/utils/formulas';
import { DOMINIO_LABELS } from '../arts/constants';
import {
  AptidaoAcao,
  AptidaoAviso,
  AptidaoCard,
  AptidaoCorpo,
  AptidaoImagem,
  AptidaoNivelLinha,
  AptidaoTitulo,
  AptidaoTopo,
  BadgeEstado,
  BarraFill,
  BarraTrack,
  CatalogoGrid,
  ConfiguracaoGrid,
  ConfiguracaoItem,
  Descricao,
  DificuldadeBox,
  DificuldadeLinha,
  EstadoLeitura,
  FiltroBotao,
  Filtros,
  ResultadoTier,
  ObjetivoTopo,
  ObjetivoImagem,
  ObjetivoTitulo,
  ResultadoTitulo,
} from './TreinamentoCentralStyles';
import { useAuth } from 'context/AuthContext';
import { useRolagemFicha } from 'context/RolagemFichaContext';
import { publicarTreinamentoConcluido } from 'common/utils/publicarTreinamentoChat';
import TreinamentoArteDialog from './TreinamentoArteDialog';

const RESULTADO_META = {
  critico: { label: 'Crítico', cor: '#e8cb85', icone: '⚡' },
  sucesso: { label: 'Sucesso', cor: '#4ade80', icone: '✓' },
  quase: { label: 'Quase', cor: '#facc15', icone: '◇' },
  falha: { label: 'Falha', cor: '#f87171', icone: '✕' },
};

const niveisAptidao = aptidao => {
  const niveis = Array.isArray(aptidao?.progressaoNiveis)
    ? aptidao.progressaoNiveis.map(item => Number(item.nivel)).filter(Number.isFinite)
    : [];
  return niveis.length ? Math.max(...niveis) : Math.max(0, Number(aptidao?.nivelMaximo ?? 0));
};

const normalizarPesquisaTreinamento = valor => String(valor ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLowerCase()
  .replace(/\s+/g, ' ');

const descricoesNiveisAptidao = (aptidao, nivelAtual, nivelProximo) => {
  const niveis = Array.isArray(aptidao?.progressaoNiveis) ? aptidao.progressaoNiveis : [];
  const atual = niveis.find(item => Number(item.nivel) === nivelAtual);
  const proximo = niveis.find(item => Number(item.nivel) === nivelProximo);
  const beneficio = item => item?.possuiBonus
    ? item.bonus?.descricaoCompleta || item.bonus?.descricaoCurta || 'Benefício cadastrado'
    : '+1 bônus nos testes desta aptidão';
  return { atual: atual ? beneficio(atual) : 'Sem benefício cadastrado', proximo: proximo ? beneficio(proximo) : 'Sem benefício cadastrado' };
};

const nivelMaximoDaAptidao = aptidao => {
  const niveis = Array.isArray(aptidao?.progressaoNiveis)
    ? aptidao.progressaoNiveis.map(item => Number(item.nivel)).filter(Number.isInteger)
    : [];
  if (niveis.length) return Math.max(...niveis);
  const legado = Number(aptidao?.nivelMaximo);
  return Number.isFinite(legado) ? legado : 0;
};

const resolverProgressoArt = (itemId, registro, variantes, progressosPorConteudo, progressosVariacoes) => {
  const registroVariacao = variantes.find(variante => variante.arteCatalogoId === itemId);
  if (registroVariacao) {
    const artBaseId = registroVariacao.artId ?? '';
    return progressosVariacoes.get(`${itemId}|${artBaseId}`)
      ?? progressosPorConteudo.get(itemId)
      ?? null;
  }
  return progressosPorConteudo.get(itemId) ?? null;
};

const TreinamentoCatalogo = ({ modalidade, personagem }) => {
  const [itens, setItens] = useState([]);
  const [adquiridos, setAdquiridos] = useState([]);
  const [progressos, setProgressos] = useState([]);
  const [variantesAdquiridas, setVariantesAdquiridas] = useState([]);
  const [nucleos, setNucleos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [filtro, setFiltro] = useState('Todas');
  const [selecionada, setSelecionada] = useState(null);
  const [detalheAptidao, setDetalheAptidao] = useState(null);
  const [recompensaArteEmDialogo, setRecompensaArteEmDialogo] = useState(null);
  const [horas, setHoras] = useState(1);
  const [bonusMestre, setBonusMestre] = useState(0);
  const [processando, setProcessando] = useState(false);
  const [resultadoTreinamento, setResultadoTreinamento] = useState(null);
  const [avisoPublicacao, setAvisoPublicacao] = useState(null);
  const [confirmacaoRecompensa, setConfirmacaoRecompensa] = useState(null);
  const [processandoRecompensa, setProcessandoRecompensa] = useState(false);
  const [avisoRecompensaTreino, setAvisoRecompensaTreino] = useState(null);
  const [pesquisa, setPesquisa] = useState('');
  const { executar } = useSaving();
  const { currentUser } = useAuth() ?? {};
  const { campanhaPreferida } = useRolagemFicha();

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);

    const carregar = modalidade === 'artes'
      ? Promise.all([
          personagem.universo ? getArtesPorUniverso(personagem.universo) : Promise.resolve([]),
          getArts(personagem.id),
          getVariantes(personagem.id),
          getProgressoTreinamento(personagem.id),
          getNucleos(personagem.id),
        ])
      : Promise.all([
          personagem.universo ? getAptidoesPorUniverso(personagem.universo) : Promise.resolve([]),
          getAptidoesAdquiridas(personagem.id),
          getProgressoTreinamento(personagem.id),
          Promise.resolve([]),
        ]);

    carregar
      .then((resposta) => {
        if (!ativo) return;
        if (modalidade === 'artes') {
          const [catalogo, registros, variacoesCarregadas = [], progressosCarregados = [], nucleosCarregados = []] = resposta;
          setItens(catalogo);
          setAdquiridos(registros);
          setVariantesAdquiridas(variacoesCarregadas);
          setProgressos(progressosCarregados);
          setNucleos(nucleosCarregados);
        } else {
          const [catalogo, registros, progressosCarregados = []] = resposta;
          setItens(catalogo);
          setAdquiridos(registros);
          setVariantesAdquiridas([]);
          setProgressos(progressosCarregados);
        }
      })
      .catch(() => {
        if (ativo) setErro(`Não foi possível carregar ${modalidade === 'artes' ? 'as Artes' : 'as Aptidões'}.`);
      })
      .finally(() => { if (ativo) setCarregando(false); });

    return () => { ativo = false; };
  }, [modalidade, personagem.id, personagem.universo]);

  const registrosPorId = useMemo(
    () => new Map(adquiridos.map(item => [item.arteId || item.id, item])),
    [adquiridos],
  );

  const progressosPorConteudo = useMemo(
    () => new Map(progressos.map(item => [item.conteudoId, item])),
    [progressos],
  );

  const progressosArtsNormaisPorConteudo = useMemo(
    () => new Map(progressos
      .filter(item => item.modalidade !== 'variacao' && !item.artBaseId && !item.varianteId)
      .map(item => [item.conteudoId, item])),
    [progressos],
  );

  const progressosVariacoesPorArteBase = useMemo(
    () => new Map(progressos
      .filter(item => item.modalidade === 'variacao' || item.artBaseId || item.varianteId)
      .map(item => [`${item.conteudoId}|${item.artBaseId ?? ''}`, item])),
    [progressos],
  );

  const filtros = modalidade === 'artes'
    ? ['Todas', 'Disponíveis', 'Em aprendizado', 'Aprendidas', 'Em aprimoramento', 'Nível máximo', 'Bloqueadas', 'Recompensas pendentes']
    : ['Todas', 'Disponíveis', 'Em aprendizado', 'Aprendidas', 'Em aprimoramento', 'Nível máximo', 'Bloqueadas', 'Recompensas pendentes'];

  const classificados = useMemo(() => itens.map(item => {
    const registro = registrosPorId.get(item.id);
    const progresso = modalidade === 'artes'
      ? resolverProgressoArt(item.id, registro, variantesAdquiridas, progressosArtsNormaisPorConteudo, progressosVariacoesPorArteBase)
      : progressosPorConteudo.get(item.id);
    const xpAtual = Math.max(0, Number(progresso?.experienciaAtual ?? 0) || 0);
    const recompensaPendente = Boolean(progresso?.recompensaPendente);

    if (modalidade === 'artes') {
      const configuracao = normalizarConfiguracaoTreinamentoConteudo(item);
      const requisitosValidacao = validarRequisitosTreinamento(configuracao.requisitos, personagem);

      const variantesDaArte = variantesAdquiridas.filter(variante => variante.arteCatalogoId === item.id);

      let nivelAtual = 0;
      let nivelMaximo = 5;
      let registroEfetivo = registro;

      if (variantesDaArte.length > 0 && !registro) {
        const variante = variantesDaArte[0];
        registroEfetivo = variante;
        nivelAtual = Math.max(0, Number(variante.dominio ?? 0) || 0);

        const artBaseId = variante.artId;
        const artBase = adquiridos.find(art => art.id === artBaseId);
        const dominioBase = Math.max(0, Number(artBase?.dominio ?? 0) || 0);
        nivelMaximo = calcularDominioMaximoVariacao(dominioBase);
      } else {
        nivelAtual = registroEfetivo ? Math.max(0, Number(registroEfetivo.dominio ?? item.dominio ?? 0) || 0) : 0;
        nivelMaximo = 5;
      }

      const aprendida = Boolean(registroEfetivo);
      let estado = 'Não aprendida';
      if (!requisitosValidacao.atendidos) estado = 'Bloqueada';
      else if (recompensaPendente) estado = 'Recompensa pendente';
      else if (aprendida && nivelAtual >= nivelMaximo) estado = 'Nível máximo';
      else if (aprendida && xpAtual > 0) estado = 'Em aprimoramento';
      else if (aprendida) estado = 'Aprendida';
      else if (xpAtual > 0) estado = 'Em aprendizado';

      return {
        item,
        registro: registroEfetivo,
        estado,
        nivelAtual,
        nivelProximo: Math.min(nivelMaximo, nivelAtual + 1),
        nivelMaximo,
        xpAtual,
        progresso,
        recompensaPendente,
        requisitosValidacao,
      };
    }

    const nivelAtual = Number(registro?.nivel ?? 0);
    const nivelMaximo = niveisAptidao(item);
    const requisitosValidacao = validarRequisitosTreinamento(
      normalizarConfiguracaoTreinamentoConteudo(item).requisitos,
      personagem,
    );

    let estado = nivelAtual > 0 ? 'Aprendida' : 'Não aprendida';
    if (!requisitosValidacao.atendidos) estado = 'Bloqueada';
    else if (recompensaPendente) estado = 'Recompensa pendente';
    else if (nivelAtual === 0 && xpAtual > 0) estado = 'Em aprendizado';
    else if (nivelAtual > 0 && nivelAtual < nivelMaximo && xpAtual > 0) estado = 'Em aprimoramento';
    else if (nivelAtual > 0 && nivelMaximo > 0 && nivelAtual >= nivelMaximo) estado = 'Nível máximo';

    return {
      item,
      registro,
      estado,
      nivelAtual,
      nivelProximo: nivelAtual + 1,
      nivelMaximo,
      xpAtual,
      recompensaPendente,
      requisitosValidacao,
    };
  }), [adquiridos, itens, modalidade, personagem, progressosArtsNormaisPorConteudo, progressosPorConteudo, progressosVariacoesPorArteBase, registrosPorId, variantesAdquiridas]);

  const termoPesquisa = normalizarPesquisaTreinamento(pesquisa);

  const filtrados = classificados.filter(({ item, estado, nivelAtual, nivelMaximo, xpAtual, registro, recompensaPendente, requisitosValidacao }) => {
    const nomeNormalizado = normalizarPesquisaTreinamento(getNome(item));
    if (termoPesquisa && !nomeNormalizado.includes(termoPesquisa)) return false;

    if (filtro === 'Todas') return true;
    if (filtro === 'Disponíveis') {
      return !registro
        && xpAtual === 0
        && !recompensaPendente
        && requisitosValidacao.atendidos;
    }
    if (filtro === 'Em aprendizado') {
      return nivelAtual === 0
        && xpAtual > 0
        && !recompensaPendente;
    }
    if (filtro === 'Aprendidas') {
      return Boolean(registro);
    }
    if (filtro === 'Em aprimoramento') {
      return Boolean(registro)
        && nivelAtual > 0
        && nivelAtual < nivelMaximo
        && xpAtual > 0
        && !recompensaPendente;
    }
    if (filtro === 'Nível máximo') {
      return Boolean(registro)
        && nivelMaximo > 0
        && nivelAtual >= nivelMaximo;
    }
    if (filtro === 'Bloqueadas') return !requisitosValidacao.atendidos;
    if (filtro === 'Recompensas pendentes') return recompensaPendente;
    return estado === filtro;
  });

  useEffect(() => {
    setFiltro('Todas');
    setPesquisa('');
  }, [modalidade]);

  const abrirTreinamentoArte = useCallback((item, registro, nivelAtual) => {
    if (nivelAtual >= 5) return;
    setSelecionada({ item, registro, nivelAtual });
    setHoras(1);
    setBonusMestre(0);
  }, []);

  const fecharTreinamentoArte = useCallback(() => {
    setSelecionada(null);
  }, []);

  const abrirConfirmacaoRecompensa = useCallback((item, registro) => {
    const progressoExistente = progressosPorConteudo.get(item.id);
    const recompensa = progressoExistente?.recompensaPendente;
    if (!recompensa) return;
    setConfirmacaoRecompensa({ item, registro, recompensa });
  }, [progressosPorConteudo]);

  const resgatarRecompensa = useCallback(async mestreConcedeuPonto => {
    if (!confirmacaoRecompensa) return;
    const { item, registro, recompensa } = confirmacaoRecompensa;
    setProcessandoRecompensa(true);
    setErro(null);
    try {
      const resultado = await executar(() => resgatarRecompensaAptidaoTransacional({
        personagemId: personagem.id,
        aptidaoCatalogoId: item.id,
        aptidaoIdExistente: registro?.id || '',
        recompensaId: recompensa.recompensaId,
        mestreConcedeuPonto,
      }));
      setConfirmacaoRecompensa(null);

      if (resultado.resgateAplicado) {
        const [novosAdquiridos, novoProgresso] = await Promise.all([
          getAptidoesAdquiridas(personagem.id),
          getProgressoTreinamento(personagem.id),
        ]);
        setAdquiridos(novosAdquiridos);
        setProgressos(novoProgresso);
        setResultadoTreinamento({
          modalidade: 'aptidao',
          conteudoId: item.id,
          nivelAnterior: resultado.nivelAnterior,
          nivelAtual: resultado.nivelResultante,
          experienciaAtual: resultado.experienciaRestante,
          experienciaConquistada: resultado.experienciaConsumida,
          adquiriuAgora: resultado.nivelAnterior === 0,
          tier: 'sucesso',
        });
      } else if (resultado.idempotente) {
        setAvisoRecompensaTreino('Esta recompensa já foi resgatada.');
      } else {
        setAvisoRecompensaTreino(resultado.motivoBloqueio === 'limite-sem-ponto-disponivel'
          ? 'Não há pontos disponíveis para resgatar esta recompensa. O mestre pode conceder um ponto adicional.'
          : 'Não foi possível resgatar a recompensa no estado atual da Aptidão.');
      }
    } catch (erroExecucao) {
      setAvisoRecompensaTreino(erroExecucao?.message || 'Não foi possível resgatar a recompensa da Aptidão.');
    } finally {
      setProcessandoRecompensa(false);
    }
  }, [confirmacaoRecompensa, executar, personagem.id]);

  const iniciarTreinamentoArte = useCallback(async () => {
    if (!selecionada) return;
    const { item, registro, nivelAtual } = selecionada;

    const progressoExistente = modalidade === 'aptidoes'
      ? progressosPorConteudo.get(item.id)
      : null;
    if (progressoExistente?.recompensaPendente) {
      setErro('Você possui uma recompensa de treinamento pendente. Resgate-a antes de continuar treinando esta Aptidão.');
      return;
    }

    if (nivelAtual >= 5) {
      setErro('A Arte já atingiu a dominância máxima.');
      return;
    }

    const registrosDaModalidade = modalidade === 'artes'
      ? adquiridos.filter(art => art.arteId === item.id)
      : adquiridos.filter(aptidao => aptidao.id === item.id);
    if (registrosDaModalidade.length > 1) {
      setErro(modalidade === 'artes'
        ? 'Existem registros duplicados desta Arte. Resolva a inconsistência antes de treinar.'
        : 'Existem registros duplicados desta Aptidão. Resolva a inconsistência antes de treinar.');
      return;
    }

    const requisicao = validarRequisitosTreinamento(item.requisitos, personagem);
    if (!requisicao.atendidos) {
      setErro(requisicao.estado === 'indisponivel'
        ? `Requisitos indisponíveis: ${requisicao.motivo}`
        : 'Requisitos obrigatórios não atendidos.');
      return;
    }

    if (modalidade === 'artes' && !registro) {
      setErro('Selecione um núcleo para adquirir a Arte ao concluir o aprendizado.');
      return;
    }

    setProcessando(true);
    setErro(null);

    try {
      const sessaoId = globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `arte-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const progresso = progressosPorConteudo.get(item.id);
      const xpAtual = Math.max(0, Number(progresso?.experienciaAtual ?? 0) || 0);
      const configuracaoTreinamento = normalizarConfiguracaoTreinamentoConteudo(item);

      let sessao = criarSessaoTreinamento({
        personagemId: personagem.id,
        modalidade: modalidade === 'artes' ? 'artes' : 'aptidoes',
        objetivoId: item.id,
        nomeObjetivo: getNome(item),
        imagemConteudo: item.linkImagem || item.imagem || null,
        tipoTreinamento: modalidade === 'artes' ? 'arte' : 'aptidao',
        nivelAtual,
        experienciaInicial: xpAtual,
        experienciaNecessaria: modalidade === 'artes'
          ? (nivelAtual < 5 ? calcularCustoEvolucaoArte(nivelAtual, configuracaoTreinamento.complexidade) : null)
          : calcularCustoEvolucaoAptidao(nivelAtual, configuracaoTreinamento.complexidade),
        dificuldadeBase: configuracaoTreinamento.obstaculoBase,
        complexidade: configuracaoTreinamento.complexidade,
        afinidade: configuracaoTreinamento.afinidade,
        tempoHoras: horas,
        bonusMestre,
        sorteTotal: personagem.atributosBase?.sorte ?? 0,
        modificadores: configuracaoTreinamento.modificadores,
        atributosAssociados: normalizarAtributosAssociadosArte(configuracaoTreinamento.atributosAssociados),
        requisitos: configuracaoTreinamento.requisitos,
        personagemContexto: personagem,
      });

      sessao = prepararSessaoTreinamento(sessao);
      sessao = executarSessaoTreinamento(sessao);

      const resultadoPersistido = modalidade === 'artes'
        ? await executar(() => concluirTreinamentoArteTransacional(personagem.id, {
            sessaoId,
            arteCatalogoId: item.id,
            artIdExistente: registro?.id || '',
            xpConquistada: sessao.resultado.xpGanho,
            complexidade: configuracaoTreinamento.complexidade,
            atributosAssociados: configuracaoTreinamento.atributosAssociados,
            nucleoId: null,
            artData: {
              origem: 'catalogo', arteId: item.id, nome: getNome(item), nucleoId: null,
              ...Object.fromEntries(['dominio', 'custo', 'tipoCusto', 'dados', 'recarga', 'duracao', 'alcance', 'alvos', 'descricao', 'imagem', 'cantico', 'circuloMagico'].filter(campo => item[campo] !== undefined).map(campo => [campo, item[campo]])),
            },
            requisitosPorNivel: item.requisitosPorNivel,
            rolagemPrincipal: sessao.resultado.rolagem,
            obstaculo: sessao.resultado.obstaculo,
            tier: sessao.resultado.tier,
            duracao: horas,
          }))
        : await executar(() => concluirTreinamentoAptidaoTransacional(personagem.id, {
            sessaoId,
            aptidaoCatalogoId: item.id,
            xpConquistada: sessao.resultado.xpGanho,
            complexidade: configuracaoTreinamento.complexidade,
            nivelMaximo: niveisAptidao(item),
            niveisValidos: (item.progressaoNiveis ?? []).map(nivelInfo => Number(nivelInfo.nivel)).filter(Number.isInteger),
            requisitosPorNivel: configuracaoTreinamento.requisitosPorNivel,
            beneficiosDesbloqueados: (item.progressaoNiveis ?? []).filter(nivelInfo => Number(nivelInfo.nivel) > nivelAtual).map(nivelInfo => nivelInfo.possuiBonus ? nivelInfo.bonus?.descricaoCompleta || '' : '+1 bônus'),
            rolagemPrincipal: sessao.resultado.rolagem,
            obstaculo: sessao.resultado.obstaculo,
            tier: sessao.resultado.tier,
            duracao: horas,
            aptidaoIdExistente: registro?.id || '',
          }));

      setResultadoTreinamento(resultadoPersistido.resultado);
      setSelecionada(null);

      if (resultadoPersistido.resultado?.recompensaPendente) {
        setConfirmacaoRecompensa({
          item,
          registro,
          recompensa: resultadoPersistido.resultado.recompensaPendente,
        });
      } else {
        setResultadoTreinamento(resultadoPersistido.resultado);
      }

      const [novosRegistros, novoProgresso] = await Promise.all([
        modalidade === 'artes'
          ? getArts(personagem.id)
          : getAptidoesAdquiridas(personagem.id),
        getProgressoTreinamento(personagem.id),
      ]);
      setAdquiridos(novosRegistros);
      setProgressos(novoProgresso);

      try {
        const publicacao = await publicarTreinamentoConcluido({
          personagem,
          campanhaPreferida,
          currentUser,
          sessaoId,
          modalidade,
          nomeObjetivo: getNome(item),
          imagemConteudo: item.linkImagem || item.imagem || null,
          tipoTreinamento: modalidade === 'artes' ? 'arte' : 'aptidao',
          duracao: horas,
          resultado: resultadoPersistido.resultado,
        });
        if (publicacao?.publicada === false) {
          setAvisoPublicacao(publicacao.motivo === 'sem-campanha'
            ? 'Treinamento salvo sem publicação no chat: nenhuma campanha vinculada.'
            : 'Treinamento salvo, mas o resultado não pôde ser publicado no chat.');
        }
      } catch {
        setAvisoPublicacao('Treinamento salvo, mas o resultado não pôde ser publicado no chat.');
      }
    } catch (erroExecucao) {
      setErro(erroExecucao?.message || 'Não foi possível concluir o treinamento da Arte.');
    } finally {
      setProcessando(false);
    }
  }, [adquiridos, bonusMestre, campanhaPreferida, currentUser, executar, horas, modalidade, personagem, progressosPorConteudo, selecionada]);

  const configuracaoSelecionada = useMemo(
    () => selecionada ? normalizarConfiguracaoTreinamentoConteudo(selecionada.item) : null,
    [selecionada],
  );

  const dificuldadeSelecionada = useMemo(() => {
    if (!selecionada || !configuracaoSelecionada) return null;
    return calcularDificuldadeHibrida({
      modalidade,
      obstaculoBase: configuracaoSelecionada.obstaculoBase,
      complexidade: configuracaoSelecionada.complexidade,
      nivelAtual: selecionada.nivelAtual,
      afinidade: configuracaoSelecionada.afinidade,
      modificadores: configuracaoSelecionada.modificadores,
    });
  }, [configuracaoSelecionada, modalidade, selecionada]);

  const xpSelecionadoAtual = useMemo(() => {
    if (!selecionada) return 0;
    return Math.max(0, Number(progressosPorConteudo.get(selecionada.item.id)?.experienciaAtual ?? 0) || 0);
  }, [progressosPorConteudo, selecionada]);

  if (carregando) return <EstadoLeitura>Carregando catálogo…</EstadoLeitura>;
  if (erro) return <EstadoLeitura role="alert">{erro}</EstadoLeitura>;

  return (
    <>
      <TextField
        value={pesquisa}
        onChange={event => setPesquisa(event.target.value)}
        size="small"
        fullWidth
        placeholder={modalidade === 'artes' ? 'Pesquisar Artes...' : 'Pesquisar Aptidões...'}
        aria-label={modalidade === 'artes' ? 'Pesquisar Artes' : 'Pesquisar Aptidões'}
        slotProps={{
          htmlInput: {
            'aria-label': modalidade === 'artes' ? 'Pesquisar Artes' : 'Pesquisar Aptidões',
          },
          input: {
            startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
            endAdornment: pesquisa ? (
              <InputAdornment position="end">
                <IconButton size="small" aria-label="Limpar pesquisa" onClick={() => setPesquisa('')}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
          },
        }}
        sx={{ mb: 0.5 }}
      />

      <div style={{ color: 'var(--text-secondary)', fontSize: '.78rem', fontWeight: 700 }}>
        {filtrados.length} {filtrados.length === 1 ? 'conteúdo encontrado' : 'conteúdos encontrados'}
      </div>

      <Filtros aria-label="Filtros de treinamento">
        {filtros.map(nome => (
          <FiltroBotao key={nome} type="button" $ativo={filtro === nome} onClick={() => setFiltro(nome)}>
            {nome}
          </FiltroBotao>
        ))}
      </Filtros>

      {filtrados.length === 0 ? (
        <EstadoLeitura>
          <div>Nenhuma {modalidade === 'artes' ? 'Arte' : 'Aptidão'} encontrada.</div>
          <Button
            type="button"
            size="small"
            variant="outlined"
            onClick={() => {
              setPesquisa('');
              setFiltro('Todas');
            }}
            sx={{ mt: 1.5 }}
          >Limpar filtros</Button>
        </EstadoLeitura>
      ) : (
        <CatalogoGrid>
          {filtrados.map(({ item, registro, estado, nivelAtual, nivelProximo, nivelMaximo, xpAtual: xpPersistido, progresso }) => {
            const xpAtual = Math.max(0, Number(xpPersistido ?? progresso?.experienciaAtual ?? 0) || 0);
            const configuracaoTreinamento = normalizarConfiguracaoTreinamentoConteudo(item);
            const xpNecessario = nivelAtual >= nivelMaximo
              ? 0
              : modalidade === 'artes'
                ? calcularCustoEvolucaoArte(nivelAtual, configuracaoTreinamento.complexidade)
                : calcularCustoEvolucaoAptidao(nivelAtual, configuracaoTreinamento.complexidade);
            const percentual = xpNecessario > 0 ? Math.min(100, (xpAtual / xpNecessario) * 100) : 0;
            const imagem = item.linkImagem || item.imagem;
            const dificuldade = calcularDificuldadeHibrida({
              modalidade,
              obstaculoBase: configuracaoTreinamento.obstaculoBase,
              complexidade: configuracaoTreinamento.complexidade,
              nivelAtual,
              afinidade: configuracaoTreinamento.afinidade,
              modificadores: configuracaoTreinamento.modificadores,
            });
            const requisitosValidacao = validarRequisitosTreinamento(configuracaoTreinamento.requisitos, personagem);
            const corEstado = estado === 'Bloqueada' ? '#f87171' : estado.includes('aprimor') || estado.includes('Aprendiz') ? '#a78bfa' : estado === 'Dominada' || estado === 'Nível máximo' ? '#e8cb85' : '#4ade80';
            const recompensaArtePendente = modalidade === 'artes' ? progresso?.recompensaPendente ?? null : null;
            const estadoArteVisual = modalidade === 'artes' && recompensaArtePendente ? 'Recompensa pendente' : estado;
            if (modalidade === 'aptidoes') {
              const nivelMaximoAlcancado = nivelAtual >= nivelMaximo;
              const recompensaPendente = progressosPorConteudo.get(item.id)?.recompensaPendente;

              const avisoRequisitos = !requisitosValidacao.atendidos
                ? requisitosValidacao.estado === 'indisponivel'
                  ? 'Requisitos indisponíveis para esta Aptidão.'
                  : requisitosValidacao.requisitos
                    .filter(requisito => requisito.atendido === false)
                    .map(requisito => requisito.motivo || `${requisito.atributo || 'Atributo'} mínimo ${requisito.minimo}`)
                    .join(' ')
                : '';

              return (
                <AptidaoCard key={item.id}>
                  <AptidaoTopo>
                    <AptidaoImagem>{imagem ? <img src={miniaturaImagem(imagem, 'm')} alt="" loading="lazy" /> : '◇'}</AptidaoImagem>
                    <AptidaoTitulo><h3>{getNome(item) || 'Sem nome'}</h3></AptidaoTitulo>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap', height: 36 }}>
                      <IconButton
                        size="small"
                        aria-label={`Ver detalhes de ${getNome(item)}`}
                        onClick={() => setDetalheAptidao({ modalidade: 'aptidoes', item, nivelAtual, nivelProximo, nivelMaximo, dificuldade, requisitosValidacao, xpAtual, xpNecessario, percentual })}
                        sx={{ width: 36, height: 36, p: 0, flex: '0 0 36px', color: 'var(--text-secondary)', border: '1px solid var(--border-primary)' }}
                      ><InfoOutlinedIcon fontSize="small" /></IconButton>
                      {recompensaPendente && (
                        <IconButton
                          size="small"
                          aria-label={`Resgatar recompensa de ${getNome(item)}`}
                          onClick={() => abrirConfirmacaoRecompensa(item, registro)}
                          sx={{ width: 36, height: 36, p: 0, flex: '0 0 36px', color: '#e8cb85', border: '1px solid rgba(232,203,133,.55)' }}
                        ><CardGiftcardIcon fontSize="small" /></IconButton>
                      )}
                    </div>
                  </AptidaoTopo>

                  <AptidaoCorpo>
                    <BadgeEstado $cor={corEstado} style={{ width: '100%', justifyContent: 'center' }}>{estado}</BadgeEstado>
                    <AptidaoNivelLinha><span>Nível atual</span><strong>{nivelAtual}</strong></AptidaoNivelLinha>
                    {!nivelMaximoAlcancado && <AptidaoNivelLinha><span>Próximo nível</span><strong>{nivelProximo}</strong></AptidaoNivelLinha>}
                    <AptidaoNivelLinha><span>Obstáculo final</span><strong>{dificuldade.obstaculoFinal}</strong></AptidaoNivelLinha>
                    <AptidaoNivelLinha><span>Experiência</span><strong>{xpAtual} / {xpNecessario > 0 ? `${xpNecessario} EXP` : 'Máximo'}</strong></AptidaoNivelLinha>
                    <BarraTrack><BarraFill $percentual={nivelMaximoAlcancado ? 100 : percentual} /></BarraTrack>
                    <AptidaoNivelLinha><span>Progresso</span><strong>{nivelMaximoAlcancado ? 'Nível máximo alcançado' : `${percentual.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`}</strong></AptidaoNivelLinha>
                    {avisoRequisitos && <AptidaoAviso>{avisoRequisitos}</AptidaoAviso>}
                  </AptidaoCorpo>

                  {!nivelMaximoAlcancado && (
                    <AptidaoAcao>
                      <Button
                        type="button"
                        variant="contained"
                        disabled={estado === 'Bloqueada' || !requisitosValidacao.atendidos}
                        onClick={() => {
                          if (recompensaPendente) {
                            setAvisoRecompensaTreino('Você possui uma recompensa de treinamento pendente. Resgate-a antes de continuar treinando esta Aptidão.');
                            return;
                          }
                          abrirTreinamentoArte(item, registro, nivelAtual);
                        }}
                      >{nivelAtual === 0 ? 'Aprender Aptidão' : 'Aprimorar Aptidão'}</Button>
                    </AptidaoAcao>
                  )}
                </AptidaoCard>
              );
            }

            return (
              <AptidaoCard key={item.id}>
                <AptidaoTopo>
                  <AptidaoImagem>{imagem ? <img src={miniaturaImagem(imagem, 'm')} alt="" loading="lazy" /> : '🎴'}</AptidaoImagem>
                  <AptidaoTitulo><h3>{getNome(item) || 'Sem nome'}</h3></AptidaoTitulo>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap', height: 36 }}>
                    <IconButton
                      size="small"
                      aria-label={`Ver detalhes de ${getNome(item)}`}
                      onClick={() => setDetalheAptidao({ modalidade: 'artes', item, nivelAtual, nivelProximo, nivelMaximo: 5, dificuldade, requisitosValidacao, xpAtual, xpNecessario, percentual })}
                      sx={{ width: 36, height: 36, p: 0, flex: '0 0 36px', color: 'var(--text-secondary)', border: '1px solid var(--border-primary)' }}
                    ><InfoOutlinedIcon fontSize="small" /></IconButton>
                    {recompensaArtePendente && (
                      <IconButton
                        size="small"
                        aria-label={`Resgatar recompensa de ${getNome(item)}`}
                        onClick={() => {
                          setSelecionada({ item, registro, nivelAtual });
                          setRecompensaArteEmDialogo(recompensaArtePendente);
                        }}
                        sx={{ width: 36, height: 36, p: 0, flex: '0 0 36px', color: '#e8cb85', border: '1px solid rgba(232,203,133,.55)' }}
                      ><CardGiftcardIcon fontSize="small" /></IconButton>
                    )}
                  </div>
                </AptidaoTopo>

                <AptidaoCorpo>
                  <BadgeEstado $cor={recompensaArtePendente ? '#e8cb85' : corEstado} style={{ width: '100%', justifyContent: 'center' }}>{estadoArteVisual}</BadgeEstado>
                  <AptidaoNivelLinha><span>Dominância atual</span><strong>{nivelAtual ? DOMINIO_LABELS[nivelAtual] : 'Não aprendida'}</strong></AptidaoNivelLinha>
                  {nivelAtual < 5 && <AptidaoNivelLinha><span>Próxima dominância</span><strong>{DOMINIO_LABELS[nivelProximo]}</strong></AptidaoNivelLinha>}
                  <AptidaoNivelLinha><span>Obstáculo final</span><strong>{dificuldade.obstaculoFinal}</strong></AptidaoNivelLinha>
                  <AptidaoNivelLinha><span>Experiência</span><strong>{xpAtual} / {xpNecessario > 0 ? `${xpNecessario} EXP` : 'Máximo'}</strong></AptidaoNivelLinha>
                  <BarraTrack><BarraFill $percentual={nivelAtual >= 5 ? 100 : percentual} /></BarraTrack>
                  <AptidaoNivelLinha><span>Progresso</span><strong>{nivelAtual >= 5 ? 'Nível máximo alcançado' : `${percentual.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`}</strong></AptidaoNivelLinha>
                  {!requisitosValidacao.atendidos && (
                    <AptidaoAviso>
                      {requisitosValidacao.estado === 'indisponivel'
                        ? 'Requisitos indisponíveis para esta Arte.'
                        : requisitosValidacao.requisitos
                          .filter(requisito => requisito.atendido === false)
                          .map(requisito => requisito.motivo || `${requisito.atributo || 'Atributo'} mínimo ${requisito.minimo}`)
                          .join(' ')}
                    </AptidaoAviso>
                  )}
                </AptidaoCorpo>

                {nivelAtual < 5 && (
                  <AptidaoAcao>
                    {recompensaArtePendente ? (
                      <Button
                        type="button"
                        variant="contained"
                        onClick={() => {
                          setSelecionada({ item, registro, nivelAtual });
                          setRecompensaArteEmDialogo(recompensaArtePendente);
                        }}
                      >Resgatar recompensa</Button>
                    ) : (
                      <Button
                        type="button"
                        variant="contained"
                        disabled={estado === 'Bloqueada' || !requisitosValidacao.atendidos}
                        onClick={() => abrirTreinamentoArte(item, registro, nivelAtual)}
                      >{nivelAtual === 0 ? 'Aprender Arte' : 'Aprimorar Dominância'}</Button>
                    )}
                  </AptidaoAcao>
                )}
              </AptidaoCard>
            );
          })}
        </CatalogoGrid>
      )}

      {modalidade === 'artes' ? (
        <TreinamentoArteDialog
          open={Boolean(selecionada) || Boolean(recompensaArteEmDialogo)}
          selecionada={selecionada}
          recompensa={recompensaArteEmDialogo}
          personagem={personagem}
          arts={adquiridos}
          variantes={variantesAdquiridas}
          nucleos={nucleos}
          progressos={progressos}
          onClose={() => { setSelecionada(null); setRecompensaArteEmDialogo(null); }}
          onUpdated={async () => {
            limparCacheSubcolecoes(personagem.id);

            const [novosArts, novasVariantes, novosProgressos] = await Promise.all([
              getArts(personagem.id),
              getVariantes(personagem.id),
              getProgressoTreinamento(personagem.id),
            ]);
             setAdquiridos(novosArts);
             setVariantesAdquiridas(novasVariantes);
             setProgressos(novosProgressos);
          }}
          onCompleted={resultado => setResultadoTreinamento(resultado)}
          onAviso={setAvisoRecompensaTreino}
        />
      ) : (
      <Dialog open={Boolean(selecionada)} onClose={fecharTreinamentoArte} fullWidth maxWidth="sm">
        {selecionada && (
          <>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
              <ObjetivoTopo sx={{ alignItems: 'center', padding: '12px', border: '1px solid var(--border-primary)', borderRadius: '12px', background: 'linear-gradient(135deg, rgba(232,203,133,.07), rgba(91,124,250,.08))' }}>
                <ObjetivoImagem sx={{ width: 64, height: 64, flexBasis: 64, borderRadius: '12px', borderColor: 'rgba(125,211,252,.35)' }}>
                  {selecionada.item.linkImagem || selecionada.item.imagem
                    ? <img src={miniaturaImagem(selecionada.item.linkImagem || selecionada.item.imagem, 'm')} alt="" />
                    : '🎴'}
                </ObjetivoImagem>
                <ObjetivoTitulo>
                  <h3>{getNome(selecionada.item)}</h3>
                  <p>{selecionada.nivelAtual === 0 ? 'Aprendizado' : 'Aprimoramento'} — {selecionada.item.complexidade || 'Comum'}</p>
                </ObjetivoTitulo>
              </ObjetivoTopo>

              <ConfiguracaoGrid sx={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                <ConfiguracaoItem $cor="#e8cb85"><span>Objetivo</span><strong>{getNome(selecionada.item)}</strong></ConfiguracaoItem>
                <ConfiguracaoItem $cor="#f87171"><span>Obstáculo</span><strong>{dificuldadeSelecionada?.obstaculoFinal ?? '—'}</strong></ConfiguracaoItem>
                <ConfiguracaoItem $cor="#4ade80"><span>Bônus da Sorte</span><strong>+{calcularBonusPorSorte(personagem.atributosBase?.sorte ?? 0)}</strong></ConfiguracaoItem>
                <ConfiguracaoItem $cor="#a855f7"><span>Bônus do mestre</span><strong>+{bonusMestre}</strong></ConfiguracaoItem>
                <ConfiguracaoItem
                  style={{ gridColumn: '1 / -1', width: '100%', maxWidth: 'none', boxSizing: 'border-box' }}
                  sx={{ gridColumn: '1 / -1', width: '100%', maxWidth: 'none', boxSizing: 'border-box' }}
                >
                  <span>Experiência acumulada</span>
                  <strong>{xpSelecionadoAtual} / {nivelMaximoDaAptidao(selecionada.item) > 0 && selecionada.nivelAtual >= nivelMaximoDaAptidao(selecionada.item) ? 'Máximo' : `${calcularCustoEvolucaoAptidao(selecionada.nivelAtual, configuracaoSelecionada?.complexidade)} EXP`}</strong>
                </ConfiguracaoItem>
              </ConfiguracaoGrid>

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
            </DialogContent>
            <DialogActions>
              <Button onClick={fecharTreinamentoArte} disabled={processando}>Cancelar</Button>
              <Button variant="contained" onClick={iniciarTreinamentoArte} disabled={processando}>
                {processando ? 'Treinando…' : 'Iniciar treinamento'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      )}



      {resultadoTreinamento && (
        <Dialog open={Boolean(resultadoTreinamento)} onClose={() => setResultadoTreinamento(null)} fullWidth maxWidth="sm">
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 3 }}>
            <ResultadoTitulo>Resultado do treinamento</ResultadoTitulo>

            {(() => {
              const tier = RESULTADO_META[resultadoTreinamento.tier] ?? RESULTADO_META.falha;
              return (
                <ResultadoTier $cor={tier.cor}>
                  <span>{tier.icone} {tier.label}</span>
                  {resultadoTreinamento.nivelMaximoAtingido && <span>Nível máximo alcançado</span>}
                </ResultadoTier>
              );
            })()}

            <DificuldadeBox>
              <DificuldadeLinha><span>Rolagem</span><strong>{resultadoTreinamento.rolagemPrincipal ?? '—'}</strong></DificuldadeLinha>
              <DificuldadeLinha><span>Obstáculo</span><strong>{resultadoTreinamento.obstaculo ?? '—'}</strong></DificuldadeLinha>
              <DificuldadeLinha><span>EXP conquistada</span><strong>+{resultadoTreinamento.experienciaConquistada ?? 0}</strong></DificuldadeLinha>
              <DificuldadeLinha><span>EXP acumulada</span><strong>{resultadoTreinamento.experienciaAtual ?? resultadoTreinamento.experienciaExcedente ?? '—'}</strong></DificuldadeLinha>
              {resultadoTreinamento.modalidade === 'aptidao' ? (
                <DificuldadeLinha><span>Nível</span><strong>{resultadoTreinamento.nivelAnterior} → {resultadoTreinamento.nivelAtual}</strong></DificuldadeLinha>
              ) : (
                <DificuldadeLinha><span>Dominância</span><strong>{resultadoTreinamento.dominioAnterior} → {resultadoTreinamento.dominioAtual}</strong></DificuldadeLinha>
              )}
              {Array.isArray(resultadoTreinamento.atributos) && resultadoTreinamento.atributos.length > 0 && (
                <DificuldadeLinha><span>EXP adicional de atributos</span><strong>{resultadoTreinamento.atributos.map(item => `${item.atributoId}: +${item.experiencia}`).join(', ')}</strong></DificuldadeLinha>
              )}
              {resultadoTreinamento.adquiriuAgora && <DificuldadeLinha $cor="#4ade80"><span>Aprendizado</span><strong>{resultadoTreinamento.modalidade === 'aptidao' ? 'Aptidão adicionada à ficha' : 'Arte adicionada à ficha'}</strong></DificuldadeLinha>}
            </DificuldadeBox>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setResultadoTreinamento(null)}>
              Fechar
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <Snackbar open={Boolean(avisoPublicacao)} autoHideDuration={7000} onClose={() => setAvisoPublicacao(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={() => setAvisoPublicacao(null)} severity="warning" variant="filled" sx={{ width: '100%' }}>
          {avisoPublicacao}
        </Alert>
      </Snackbar>

      <Snackbar open={Boolean(avisoRecompensaTreino)} autoHideDuration={7000} onClose={() => setAvisoRecompensaTreino(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={() => setAvisoRecompensaTreino(null)} severity="warning" variant="filled" sx={{ width: '100%' }}>
          {avisoRecompensaTreino}
        </Alert>
      </Snackbar>

      <Dialog open={Boolean(detalheAptidao)} onClose={() => setDetalheAptidao(null)} fullWidth maxWidth="sm">
        {detalheAptidao && (() => {
          const { modalidade: modalidadeDetalhe, item, nivelAtual, nivelProximo, nivelMaximo, dificuldade, requisitosValidacao, xpAtual, xpNecessario } = detalheAptidao;
          const beneficios = modalidadeDetalhe === 'artes'
            ? null
            : descricoesNiveisAptidao(item, nivelAtual, nivelProximo);
          return (
            <>
              <DialogContent sx={{ display: 'grid', gap: 1.25, pt: 3 }}>
                <ObjetivoTopo>
                  <ObjetivoImagem>
                    {item.linkImagem || item.imagem
                      ? <img src={miniaturaImagem(item.linkImagem || item.imagem, 'm')} alt="" />
                      : modalidadeDetalhe === 'artes' ? '🎴' : '◇'}
                  </ObjetivoImagem>
                  <ObjetivoTitulo>
                    <h3>{getNome(item)}</h3>
                    <p>{modalidadeDetalhe === 'artes'
                      ? `${nivelAtual ? DOMINIO_LABELS[nivelAtual] : 'Não aprendida'}${nivelAtual < 5 ? ` → ${DOMINIO_LABELS[nivelProximo]}` : ' — máximo'}`
                      : `Nível ${nivelAtual}${nivelAtual < nivelMaximo ? ` → ${nivelProximo}` : ' — máximo'}`}</p>
                  </ObjetivoTitulo>
                </ObjetivoTopo>

                {modalidadeDetalhe === 'aptidoes' && (
                  <Accordion disableGutters sx={{ border: '1px solid var(--border-primary)', borderRadius: '10px', background: 'rgba(255,255,255,.018)', '&:before': { display: 'none' }, '& + &': { marginTop: '8px' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, '& .MuiAccordionSummary-content': { my: '10px' } }}><strong>Benefícios</strong></AccordionSummary>
                    <AccordionDetails>
                      <DificuldadeLinha><span>Nível atual</span><strong>{beneficios.atual}</strong></DificuldadeLinha>
                      {nivelAtual < nivelMaximo && <DificuldadeLinha><span>Próximo nível</span><strong>{beneficios.proximo}</strong></DificuldadeLinha>}
                    </AccordionDetails>
                  </Accordion>
                )}

                {modalidadeDetalhe === 'artes' && (
                  <Accordion disableGutters sx={{ border: '1px solid var(--border-primary)', borderRadius: '10px', background: 'rgba(255,255,255,.018)', '&:before': { display: 'none' }, '& + &': { marginTop: '8px' } }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, '& .MuiAccordionSummary-content': { my: '10px' } }}><strong>Classificação e atributos</strong></AccordionSummary>
                    <AccordionDetails>
                      <DificuldadeBox>
                        <DificuldadeLinha><span>Classificação</span><strong>{item.classificacao || item.categoria || item.tipo || 'Não cadastrada'}</strong></DificuldadeLinha>
                        <DificuldadeLinha><span>Atributos</span><strong>{Array.isArray(item.atributosRelacionados) ? item.atributosRelacionados.join(', ') : item.atributosRelacionados || 'Não cadastrados'}</strong></DificuldadeLinha>
                        <DificuldadeLinha><span>Complexidade</span><strong>{dificuldade.complexidade}</strong></DificuldadeLinha>
                        <DificuldadeLinha><span>Afinidade</span><strong>{dificuldade.afinidade}</strong></DificuldadeLinha>
                      </DificuldadeBox>
                    </AccordionDetails>
                  </Accordion>
                )}

                <Accordion disableGutters sx={{ border: '1px solid var(--border-primary)', borderRadius: '10px', background: 'rgba(255,255,255,.018)', '&:before': { display: 'none' }, '& + &': { marginTop: '8px' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, '& .MuiAccordionSummary-content': { my: '10px' } }}><strong>Dificuldade do treinamento</strong></AccordionSummary>
                  <AccordionDetails>
                    <DificuldadeBox>
                      <DificuldadeLinha><span>Base</span><strong>{dificuldade.obstaculoBase}</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Complexidade</span><strong>{dificuldade.complexidade} ({dificuldade.modificadorComplexidade >= 0 ? '+' : ''}{dificuldade.modificadorComplexidade})</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Nível</span><strong>{dificuldade.modificadorNivel >= 0 ? '+' : ''}{dificuldade.modificadorNivel}</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Afinidade</span><strong>{dificuldade.afinidade} ({dificuldade.modificadorAfinidade >= 0 ? '+' : ''}{dificuldade.modificadorAfinidade})</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Adicionais</span><strong>{dificuldade.modificadoresAdicionais >= 0 ? '+' : ''}{dificuldade.modificadoresAdicionais}</strong></DificuldadeLinha>
                      <DificuldadeLinha $cor="#e8cb85"><span>Obstáculo final</span><strong>{dificuldade.obstaculoFinal}</strong></DificuldadeLinha>
                    </DificuldadeBox>
                  </AccordionDetails>
                </Accordion>

                <Accordion disableGutters sx={{ border: '1px solid var(--border-primary)', borderRadius: '10px', background: 'rgba(255,255,255,.018)', '&:before': { display: 'none' }, '& + &': { marginTop: '8px' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, '& .MuiAccordionSummary-content': { my: '10px' } }}><strong>Requisitos e bônus</strong></AccordionSummary>
                  <AccordionDetails>
                    <DificuldadeBox>
                      <DificuldadeLinha><span>Requisitos</span><strong>{requisitosValidacao.atendidos ? 'Atendidos' : requisitosValidacao.estado === 'indisponivel' ? 'Indisponíveis' : 'Não atendidos'}</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Bônus da Sorte</span><strong>+{Math.floor((personagem.atributosBase?.sorte ?? 0) / 25)}</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Experiência atual</span><strong>{xpAtual} EXP</strong></DificuldadeLinha>
                      <DificuldadeLinha><span>Experiência necessária</span><strong>{xpNecessario > 0 ? `${xpNecessario} EXP` : 'Máximo'}</strong></DificuldadeLinha>
                    </DificuldadeBox>
                  </AccordionDetails>
                </Accordion>
              </DialogContent>
              <DialogActions><Button onClick={() => setDetalheAptidao(null)}>Fechar</Button></DialogActions>
            </>
          );
        })()}
      </Dialog>

      <Dialog open={Boolean(confirmacaoRecompensa)} onClose={() => !processandoRecompensa && setConfirmacaoRecompensa(null)} fullWidth maxWidth="xs">
        <DialogContent sx={{ pt: 3, textAlign: 'center', display: 'grid', justifyItems: 'center', gap: 1.25 }}>
          <CardGiftcardIcon sx={{ fontSize: 42, color: '#e8cb85' }} />
          <ResultadoTitulo>Resgatar recompensa</ResultadoTitulo>
          <Descricao sx={{ minHeight: 0, textAlign: 'center' }}>O mestre concedeu um ponto adicional de Aptidão?</Descricao>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 1, pb: 2 }}>
          <Button onClick={() => resgatarRecompensa(false)} disabled={processandoRecompensa}>Não</Button>
          <Button variant="contained" onClick={() => resgatarRecompensa(true)} disabled={processandoRecompensa}>Sim</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

TreinamentoCatalogo.propTypes = {
  modalidade: PropTypes.oneOf(['artes', 'aptidoes']).isRequired,
  personagem: PropTypes.object.isRequired,
};

export default TreinamentoCatalogo;
