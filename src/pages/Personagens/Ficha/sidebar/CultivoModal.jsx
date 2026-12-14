import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import HeartBrokenIcon from '@mui/icons-material/HeartBroken';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import Brightness5Icon from '@mui/icons-material/Brightness5';
import RouteIcon from '@mui/icons-material/Route';
import WavesIcon from '@mui/icons-material/Waves';

import { getCatalogoItem, getReinosCultivo } from 'service/storage';
import {
  contarMeridianos,
  contarRefinamentosCorporais,
  lerNivelDantian,
  lerNivelMarEspiritual,
  NIVEL_MAXIMO_DANTIAN,
  NIVEL_MAXIMO_MAR_ESPIRITUAL,
  PROGRESSO_MAXIMO_MERIDIANOS,
  PROGRESSO_MAXIMO_REFINO_CORPORAL,
  lerRefinamentosCorporais,
  lerSaldosPci,
  prepararAjusteSaldoPci,
  prepararResetGeralCorpoImortal,
  prepararResetSistemaCorpoImortal,
  TIPOS_PCI,
} from 'common/utils/corpoImortal';
import {
  aplicarFalhaTribulacao,
  aplicarXpCultivo,
  calcularBonusCultivoTotal,
  calcularPowerCombat,
  calcularPrimariosTotais,
  calcularProgressoCultivo,
  calcularSecundarios,
  calcularStatusMaximos,
  arredondarResultado,
  arredondarRecursosStatus,
  ordenarReinosCultivo,
  podeAdicionarPontoCultivo,
  removerBonusCultivoDosReinos,
  resolverLimiteCultivoPorAtributo,
  resolverMapaCultivoPorTrilhas,
  resolverPermissaoCultivoPorAtributo,
  separarTrilhasCultivo,
} from 'common/utils/formulas';
import { getNome } from 'common/utils/resolveNome';
import { PAPER_TELA_CHEIA } from 'common/styles/breakpoints';
import cultivoModalImg from 'pages/Personagens/Ficha/assets/cultivo-modal.webp';
import cultivoFundoImg from 'pages/Personagens/Ficha/assets/cultivo-fundo.webp';
import cultivoReinoImg from 'pages/Personagens/Ficha/assets/cultivo-reino.webp';
import { useSaving } from 'context/SavingContext';
import useConfirmacao from 'components/ConfirmDialog/useConfirmacao';
import { PRIMARIOS_LABELS, SECUNDARIOS_LABELS, STATUS_LABELS } from '../constants';

import {
  DialogFecharButton,
  DialogHeaderRow,
  DialogHeaderTitle,
  SectionTitle,
  StatusBarraFill,
  StatusBarraLabel,
  StatusBarraTrack,
  StatusValueRow,
} from '../styles';
import {
  CaminhoCard,
  CaminhoInfo,
  CaminhoItem,
  CaminhoMarcador,
  CaminhoMarcadorImage,
  CaminhoNome,
  CaminhoSeta,
  CaminhoStatusLabel,
  CaminhoTitulo,
  CultivoActionRow,
  CultivoAside,
  CultivoCard,
  CultivoLayout,
  CultivoMain,
  CultivoStatusRow,
  EstrelasRow,
  CentralCultivo,
  CentralCultivoTopo,
  CentralCultivoTitulo,
  PontosCorpoCard,
  PciSaldosGrade,
  PciDialogResumo,
  PciSaldoItem,
  CentralCultivacaoCard,
  CentralCultivacaoInfo,
  CentralCultivacaoReino,
  FundacaoTitulo,
  FundacaoGrid,
  FundacaoCard,
  FundacaoIcone,
  FundacaoConteudo,
  FundacaoProgresso,
  FundacaoPlaceholder,
  ReinoBanner,
  ReinoTitulo,
  ResetActionDivider,
  ResetCard,
  ResetCardBadge,
  ResetCardContent,
  ResetCardHint,
  ResetCardIconWrap,
  ResetCardImage,
  ResetCardSubtitle,
  ResetCardTitle,
  ResetCardTitleRow,
  ResetCompleteAction,
  ResetCompleteText,
  ResetCompleteTitle,
  ResetList,
  ResetConfirmacaoDialogEspacamento,
  ResetConfirmacaoMensagem,
  ResetarSistemaButton,
} from '../cultivo/styles';
import RefinoCorporal from '../cultivo/RefinoCorporal';
import Dantian from '../cultivo/Dantian';
import Meridianos from '../cultivo/Meridianos';
import MarEspiritual from '../cultivo/MarEspiritual';
import TalentoInato from '../cultivo/TalentoInato';

import styled from 'styled-components';

const PontosQuantidadeInput = styled.input`
  box-sizing: border-box;
  width: 42px;
  height: 34px;
  padding: 0 3px;
  border: 1px solid rgba(232, 203, 133, 0.28);
  border-radius: 9px;
  background: rgba(15, 12, 24, 0.75);
  color: var(--text-primary);
  font: inherit;
  font-weight: 800;
  text-align: center;

  &:focus-visible {
    outline: 2px solid rgba(232, 203, 133, 0.7);
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    margin: 0;
    -webkit-appearance: none;
  }

  &[type='number'] {
    -moz-appearance: textfield;
  }
`;

const SISTEMAS_RESET_CORPO = {
  corporal: { sistema: 'refinoCorporal', nome: 'Refino Corporal' },
  dantian: { sistema: 'dantian', nome: 'Dantian' },
  meridianos: { sistema: 'meridianos', nome: 'Meridianos' },
  espiritual: { sistema: 'marEspiritual', nome: 'Mar Espiritual' },
};

const PCI_ICONES = {
  geral: AutoAwesomeIcon,
  refinoCorporal: FitnessCenterIcon,
  dantian: Brightness5Icon,
  meridianos: RouteIcon,
  marEspiritual: WavesIcon,
};

const criarMensagemConfirmacaoReset = (resetGeral, sistema) => {
  const titulo = resetGeral
    ? 'Reset geral do Corpo Imortal'
    : `Somente ${sistema.nome} será reiniciado`;
  const descricao = resetGeral
    ? 'Os quatro sistemas serão zerados e os PCI investidos voltarão aos saldos de origem.'
    : `O progresso e os benefícios de ${sistema.nome} serão removidos. Os PCI investidos serão devolvidos.`;
  const consequencias = resetGeral
    ? [
        'Refino Corporal, Dantian, Meridianos e Mar Espiritual serão zerados.',
        'Vida e Qi atuais serão ajustados aos novos valores máximos.',
        'Reino, estrelas, EXP acumulada e Pontos de Cultivo serão preservados.',
      ]
    : [
        'Os atributos e status derivados serão recalculados.',
        'Vida e Qi atuais serão ajustados aos novos valores máximos.',
        'Os outros três sistemas permanecerão intactos.',
      ];

  return (
    <ResetConfirmacaoMensagem>
      <span className="reset-confirmacao-resumo">
        <span className="reset-confirmacao-icone">
          <RestartAltIcon fontSize="small" aria-hidden="true" />
        </span>
        <span className="reset-confirmacao-texto">
          <strong>{titulo}</strong>
          <small>{descricao}</small>
        </span>
      </span>
      <span className="reset-confirmacao-lista">
        {consequencias.map(item => (
          <span className="reset-confirmacao-item" key={item}>
            <CheckCircleRoundedIcon aria-hidden="true" />
            <span>{item}</span>
          </span>
        ))}
      </span>
    </ResetConfirmacaoMensagem>
  );
};

const ajustarRecursoAposReset = (recurso, maximo) => {
  if (!recurso || typeof recurso !== 'object' || Array.isArray(recurso)) {
    return recurso;
  }

  const atual = Number(recurso.atual);
  return {
    ...recurso,
    ...(Number.isFinite(atual) ? { atual: Math.min(arredondarResultado(atual), maximo) } : {}),
    maximo,
  };
};

const calcularPatchDerivadoAposReset = (personagem, patchReset) => {
  const projetado = { ...personagem, ...patchReset };
  const bonusCultivo = calcularBonusCultivoTotal(projetado.cultivoBonus ?? {});
  const primariosTotais = calcularPrimariosTotais(
    projetado.atributosBase,
    projetado.atributosExtra,
    projetado.atributosBonus,
    bonusCultivo.primarios,
    projetado.refinoCorporal,
    projetado.marEspiritualNivel,
  );
  const secundariosTotais = calcularSecundarios(
    primariosTotais,
    projetado.secundariosBase,
    projetado.secundariosExtra,
    projetado.secundariosBonus,
    bonusCultivo.secundarios,
    projetado.refinoCorporal,
    projetado.marEspiritualNivel,
    projetado.dantianNivel,
    projetado.meridianos,
  );
  const statusMaximosCalculados = calcularStatusMaximos(
    primariosTotais,
    projetado.status ?? {},
    bonusCultivo.status,
    projetado.refinoCorporal,
    projetado.dantianNivel,
    projetado.marEspiritualNivel,
    projetado.meridianos,
  );
  const statusMaximosAtuais = projetado.statusMaximos ?? {};
  const status = { ...(projetado.status ?? {}) };
  let statusAtualizado = false;

  ['hp', 'saude', 'energia', 'fadiga'].forEach(chave => {
    if (!status[chave] || typeof status[chave] !== 'object' || Array.isArray(status[chave])) {
      return;
    }

    const maximo =
      chave === 'energia'
        ? statusMaximosCalculados.energia
        : chave === 'fadiga'
          ? statusMaximosCalculados.fadiga
          : statusMaximosCalculados.hp;
    status[chave] = ajustarRecursoAposReset(status[chave], maximo);
    statusAtualizado = true;
  });
  const statusArredondado = arredondarRecursosStatus(status, statusMaximosCalculados);

  return {
    atributosTotais: primariosTotais,
    secundariosTotais,
    powerCombat: calcularPowerCombat(primariosTotais, secundariosTotais),
    statusMaximos: {
      ...statusMaximosAtuais,
      ...statusMaximosCalculados,
      ...(Object.hasOwn(statusMaximosAtuais, 'saude') || status.saude
        ? { saude: statusMaximosCalculados.hp }
        : {}),
    },
    ...(statusAtualizado ? { status: statusArredondado } : {}),
  };
};

// (Aviso deslocado; estilo FlashingWarning removido — não utilizado)

const TribulacaoPaperStyles = {
  background: 'rgba(4,8,20,0.94)',
  border: '1px solid rgba(212,175,55,0.12)',
  borderRadius: 12,
  padding: '18px',
  color: 'var(--text-primary)',
  boxShadow: '0 8px 30px rgba(2,6,20,0.6)',
  backdropFilter: 'blur(6px)',
};

const ModalTitle = styled.h2`
  margin: 0;
  padding: 10px 0;
  font-family: Georgia, 'Palatino Linotype', 'Book Antiqua', serif;
  color: var(--status-gold-strong);
  font-size: 1.25rem;
  letter-spacing: 0.6px;
  text-align: center;
  width: 100%;
  background: transparent;
  box-shadow: none;
`;

const TitleDivider = styled.div`
  height: 1px;
  background: linear-gradient(90deg, rgba(233,208,138,0.12), rgba(233,208,138,0.02));
  margin: 6px 0 12px 0;
`;

const ModalDescription = styled.div`
  color: #cfd8e3;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 18px;
`;

const ActionsRow = styled.div`
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: center;
  padding-top: 12px;
`;

const CancelButton = styled(Button)`
  && {
    background: transparent;
    border: 1px solid rgba(90,130,255,0.18);
    color: #91b0ff;
    padding: 8px 14px;
    text-transform: none;
    box-shadow: none;
  }
`;

const FailedStatus = styled(Button)`
  && {
    background: linear-gradient(180deg, rgba(120,20,20,0.04), rgba(80,10,10,0.02));
    border: 1px solid rgba(255,60,60,0.12);
    color: #ff8b8b;
    padding: 8px 12px;
    text-transform: uppercase;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: none;
  }
`;

const PrimaryButton = styled(Button)`
  && {
    background: linear-gradient(90deg, #18224a 0%, #3b2b66 100%);
    color: #fff;
    padding: 12px 22px;
    font-weight: 800;
    font-size: 1rem;
    text-transform: uppercase;
    border-radius: 10px;
    border: 1px solid rgba(200,200,255,0.06);
    box-shadow: 0 6px 18px rgba(58,43,102,0.28);
  }
`;

const HighlightWarning = styled.div`
  margin-top: 12px;
  text-align: center;
  color: #e7c86b;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 8px 12px;
  background: linear-gradient(90deg, rgba(231,200,107,0.06), rgba(231,200,107,0.02));
  border: 1px solid rgba(231,200,107,0.12);
  border-radius: 8px;
  font-weight: 700;
`;

const CHAVE_CULTIVO_PADRAO = 'principal';

const AREAS_CORPO_IMORTAL = [
  {
    chave: 'corporal',
    nome: 'Refino Corporal',
    descricao: 'Fortaleça e refine o corpo para suportar os caminhos do cultivo.',
    Icon: FitnessCenterIcon,
  },
  {
    chave: 'dantian',
    nome: 'Dantian',
    descricao: 'Desenvolva o núcleo que concentra e conduz a energia do cultivador.',
    Icon: Brightness5Icon,
  },
  {
    chave: 'meridianos',
    nome: 'Meridianos',
    descricao: 'Desenvolva os 35 pontos energéticos em três caminhos independentes.',
    Icon: RouteIcon,
  },
  {
    chave: 'espiritual',
    nome: 'Mar Espiritual',
    descricao: 'Expanda a consciência e o domínio sobre a energia espiritual.',
    Icon: WavesIcon,
  },
];

const normalizarNumero = valor => {
  if (typeof valor === 'number') {
    return Number.isFinite(valor) ? valor : 0;
  }

  if (typeof valor === 'string') {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero : 0;
  }

  if (Array.isArray(valor)) {
    return valor.reduce((total, item) => total + normalizarNumero(item), 0);
  }

  if (valor && typeof valor === 'object') {
    return Object.values(valor).reduce((total, item) => total + normalizarNumero(item), 0);
  }

  return 0;
};

const expTotalReino = reino =>
  Math.max(0, reino?.quantidadeSubReinos ?? 0) * Math.max(0, reino?.experienciaPorSubReino ?? 0);

const normalizarChaveCultivo = chave => {
  if (!chave || typeof chave !== 'string') {
    return CHAVE_CULTIVO_PADRAO;
  }

  const chaveTrim = chave.trim();
  if (!chaveTrim || chaveTrim.startsWith('__') || chaveTrim.endsWith('__')) {
    return CHAVE_CULTIVO_PADRAO;
  }

  return chaveTrim;
};

const normalizarMapaCultivo = mapa => {
  if (!mapa || typeof mapa !== 'object') {
    return {};
  }

  return Object.entries(mapa).reduce((acc, [chave, valor]) => {
    const chaveNormalizada = normalizarChaveCultivo(chave);
    acc[chaveNormalizada] = valor;
    return acc;
  }, {});
};

const criarPatchCultivo = (mapaAtual, chave, valor) => {
  const mapaNormalizado = normalizarMapaCultivo(mapaAtual);
  return { ...mapaNormalizado, [normalizarChaveCultivo(chave)]: valor };
};

const normalizarAliasAtributo = chave => {
  const texto = String(chave ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_\s]+/g, '');

  if (['hp', 'saude', 'health', 'vida'].includes(texto)) {
    return 'hp';
  }

  if (['energia', 'energy'].includes(texto)) {
    return 'energia';
  }

  if (['fadiga', 'fatiga', 'fatigue'].includes(texto)) {
    return 'fadiga';
  }

  return texto;
};

const obterCategoriaDoAtributo = chave => {
  const texto = normalizarAliasAtributo(chave);

  if (Object.prototype.hasOwnProperty.call(PRIMARIOS_LABELS, texto)) {
    return 'primarios';
  }

  if (Object.prototype.hasOwnProperty.call(SECUNDARIOS_LABELS, texto)) {
    return 'secundarios';
  }

  if (Object.prototype.hasOwnProperty.call(STATUS_LABELS, texto)) {
    return 'status';
  }

  return 'primarios';
};

const extrairPermissaoPorChave = (reino, grupo, chave) => {
  const permissaoBase = resolverPermissaoCultivoPorAtributo(reino, grupo, chave);
  if (permissaoBase !== false || grupo !== 'status' || !chave) {
    return permissaoBase;
  }

  const origem = reino?.regras ?? reino?.regrasCultivo ?? {};
  const permissoesStatus =
    origem?.permissoes?.status ??
    origem?.status ??
    origem?.categorias?.status ??
    origem?.configuracao?.status ??
    origem?.rules?.status ??
    {};

  const aliasesStatus = {
    hp: ['hp', 'saude', 'saúde'],
    energia: ['energia'],
    fadiga: ['fadiga'],
  };

  const chavesPossiveis = aliasesStatus[chave] ?? [chave];

  for (const chavePossivel of chavesPossiveis) {
    const valor = permissoesStatus[chavePossivel];
    if (valor === undefined) {
      continue;
    }

    if (typeof valor === 'object') {
      const valorPermitido =
        valor.permitido ??
        valor.permitida ??
        valor.enabled ??
        valor.ativo ??
        valor.allowed ??
        valor.valor ??
        valor.status;
      if (valorPermitido !== undefined) {
        return Boolean(valorPermitido);
      }
      return Boolean(valor);
    }

    return Boolean(valor);
  }

  return false;
};

const getIconeAtributo = chave => {
  const chaveNormalizada = normalizarAliasAtributo(chave);
  const icones = {
    forca: '⚔',
    vitalidade: '❤️',
    agilidade: '⚡',
    inteligencia: '🧠',
    percepcao: '👁',
    sorte: '🍀',
    prontidao: '⏱',
    ataque: '🗡',
    defesa: '🛡',
    reacao: '⚙',
    precisao: '🎯',
    evasao: '💨',
    hp: '❤️',
    energia: '✨',
    fadiga: '🌙',
  };

  return icones[chaveNormalizada] ?? '✦';
};

const CultivoModal = ({ open, onClose, personagem, onSave }) => {
  const { executar, salvando } = useSaving();
  const [confirmarResetCorpo, dialogoConfirmacaoResetCorpo] = useConfirmacao();
  const saldosPciIniciais = useMemo(
    () => lerSaldosPci(personagem),
    [personagem],
  );
  const saldosPciChave = JSON.stringify(saldosPciIniciais);
  const [saldosPci, setSaldosPci] = useState(saldosPciIniciais);
  const saldosPciVisiveisRef = useRef(saldosPciIniciais);
  const estadoPciSalvoRef = useRef(personagem);
  const saldosPciSalvosRef = useRef(saldosPciIniciais);
  const pciAjustesPendentesRef = useRef([]);
  const pciSalvandoRef = useRef(false);
  const personagemRef = useRef(personagem);
  personagemRef.current = personagem;
  const resetCorpoPendenteRef = useRef(false);

  const refinamentosCorporais = lerRefinamentosCorporais(personagem);
  const progressoRefinoCorporal = contarRefinamentosCorporais(refinamentosCorporais);
  const progressoDantian = lerNivelDantian(personagem);
  const progressoMeridianos = contarMeridianos(personagem.meridianos);
  const progressoMarEspiritual = lerNivelMarEspiritual(personagem);
  const [tela, setTela] = useState('central');
  const [subUniversos, setSubUniversos] = useState([]);
  const [carregandoSistemas, setCarregandoSistemas] = useState(false);
  const [reinosCatalogo, setReinosCatalogo] = useState([]);
  const [carregandoReinos, setCarregandoReinos] = useState(false);
  const [xpGanhoInput, setXpGanhoInput] = useState('');
  const [subUniversoSelecionado, setSubUniversoSelecionado] = useState('');
  const [addMenuAnchor, setAddMenuAnchor] = useState(null);
  const [tribulacaoAberta, setTribulacaoAberta] = useState(false);
  const [falhaTribulacaoAberta, setFalhaTribulacaoAberta] = useState(false);
  const [estrelasPerdidasInput, setEstrelasPerdidasInput] = useState('');
  const [xpDialogAberto, setXpDialogAberto] = useState(false);
  const [pontosDialogAberto, setPontosDialogAberto] = useState(false);
  const [pciDialogAberto, setPciDialogAberto] = useState(false);
  const [openPrimarios, setOpenPrimarios] = useState(true);
  const [openSecundarios, setOpenSecundarios] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const [hoverPrimarios, setHoverPrimarios] = useState(false);
  const [hoverSecundarios, setHoverSecundarios] = useState(false);
  const [hoverStatus, setHoverStatus] = useState(false);
  const [alocacoesPontos, setAlocacoesPontos] = useState({});
  const [resetDialogAberto, setResetDialogAberto] = useState(false);
  const [resetConfirmAberto, setResetConfirmAberto] = useState(false);
  const [destinoResetId, setDestinoResetId] = useState('');
  const [resetCompleto, setResetCompleto] = useState(false);
  const [limiteDialogAberto, setLimiteDialogAberto] = useState(false);
  const [limiteDialogInfo, setLimiteDialogInfo] = useState(null);
  const sistemaResetAtual = SISTEMAS_RESET_CORPO[tela] ?? null;
  const totalPciDisponivel = Object.values(saldosPci).reduce(
    (total, saldo) => total + saldo,
    0,
  );

  const handleSolicitarResetCorpo = useCallback(
    async chaveSistema => {
      if (resetCorpoPendenteRef.current || salvando) {
        return undefined;
      }

      const resetGeral = chaveSistema === 'todos';
      const sistema = SISTEMAS_RESET_CORPO[chaveSistema];
      if (!resetGeral && !sistema) {
        return undefined;
      }

      resetCorpoPendenteRef.current = true;
      try {
        const confirmado = await confirmarResetCorpo({
          titulo: resetGeral
            ? 'Resetar todo o Corpo Imortal?'
            : `Resetar ${sistema.nome}?`,
          mensagem: criarMensagemConfirmacaoReset(resetGeral, sistema),
          confirmarTexto: 'Resetar',
        });
        if (!confirmado) {
          return undefined;
        }

        return await executar(async () => {
          const personagemAtual = personagemRef.current ?? {};
          const reset = resetGeral
            ? prepararResetGeralCorpoImortal(personagemAtual)
            : prepararResetSistemaCorpoImortal(personagemAtual, sistema.sistema);
          if (!reset) {
            throw new Error('Não foi possível preparar o reset do Corpo Imortal.');
          }

          const patchDerivado = calcularPatchDerivadoAposReset(
            personagemAtual,
            reset.patch,
          );
          await onSave(
            { ...reset.patch, ...patchDerivado },
            { base: reset.base },
          );
        });
      } finally {
        resetCorpoPendenteRef.current = false;
      }
    },
    [confirmarResetCorpo, executar, onSave, salvando],
  );

  useEffect(() => {
    if (pciSalvandoRef.current || pciAjustesPendentesRef.current.length > 0) {
      return;
    }

    estadoPciSalvoRef.current = personagem;
    saldosPciSalvosRef.current = saldosPciIniciais;
    saldosPciVisiveisRef.current = saldosPciIniciais;
    setSaldosPci(saldosPciIniciais);
  }, [personagem, personagem.id, saldosPciChave, saldosPciIniciais]);

  const handleAjustarPci = useCallback(
    (tipo, ajuste) => {
      if (salvando && !pciSalvandoRef.current) return undefined;
      const saldoVisivelNovo = saldosPciVisiveisRef.current[tipo] + ajuste;
      if (
        !TIPOS_PCI.some(item => item.id === tipo) ||
        ![-1, 1].includes(ajuste) ||
        saldoVisivelNovo < 0 ||
        !Number.isSafeInteger(saldoVisivelNovo)
      ) {
        return undefined;
      }

      saldosPciVisiveisRef.current = {
        ...saldosPciVisiveisRef.current,
        [tipo]: saldoVisivelNovo,
      };
      pciAjustesPendentesRef.current.push({ tipo, ajuste });
      setSaldosPci(saldosPciVisiveisRef.current);

      if (pciSalvandoRef.current) {
        return undefined;
      }

      pciSalvandoRef.current = true;
      return executar(async () => {
        try {
          while (pciAjustesPendentesRef.current.length > 0) {
            const { tipo: tipoPendente, ajuste } = pciAjustesPendentesRef.current.shift();
            let ajustePendente = ajuste;
            for (let indice = pciAjustesPendentesRef.current.length - 1; indice >= 0; indice -= 1) {
              if (pciAjustesPendentesRef.current[indice].tipo !== tipoPendente) continue;
              ajustePendente += pciAjustesPendentesRef.current[indice].ajuste;
              pciAjustesPendentesRef.current.splice(indice, 1);
            }
            if (ajustePendente === 0) continue;

            const ajustePreparado = prepararAjusteSaldoPci(
              estadoPciSalvoRef.current,
              tipoPendente,
              ajustePendente,
            );
            if (!ajustePreparado) {
              throw new Error('O ajuste resultaria em um saldo de PCI inválido.');
            }

            await onSave(ajustePreparado.patch, { base: ajustePreparado.base });
            estadoPciSalvoRef.current = {
              ...ajustePreparado.base,
              ...ajustePreparado.patch,
            };
            saldosPciSalvosRef.current = lerSaldosPci(estadoPciSalvoRef.current);
          }
          return true;
        } catch (error) {
          pciAjustesPendentesRef.current = [];
          saldosPciVisiveisRef.current = saldosPciSalvosRef.current;
          setSaldosPci(saldosPciSalvosRef.current);
          throw error;
        } finally {
          pciSalvandoRef.current = false;
        }
      }).then(resultado => {
        if (!resultado) {
          pciSalvandoRef.current = false;
          pciAjustesPendentesRef.current = [];
          saldosPciVisiveisRef.current = saldosPciSalvosRef.current;
          setSaldosPci(saldosPciSalvosRef.current);
        }
        return resultado;
      });
    },
    [executar, onSave, salvando],
  );

  const universoId = personagem.universo;
  // `cultivo` é um mapa keyed por subUniverso; em universos sem múltiplos
  // sistemas usamos uma chave interna estável em vez de `''`, porque Firestore
  // rejeita chaves vazias em objetos aninhados.
  const cultivoMapSalvo = useMemo(() => normalizarMapaCultivo(personagem.cultivo), [personagem.cultivo]);
  // Há duas formas de um universo ter múltiplos sistemas paralelos:
  // 1. Declarados: campo `SubUniversos` no doc `Universo` (ex.: Cultivo →
  //    "Doupo Cangqiong", "Martial Peak"); os Reinos de cada um têm
  //    `subUniverso: <nome>` e são buscados por aba. Chave no mapa = nome.
  // 2. Detectados: sem `SubUniversos`, mas os Reinos (`subUniverso: ''`)
  //    formam mais de uma trilha — cada Reino com `reinoAnterior` vazio inicia
  //    uma (ex.: "Crônica da Luz e Sombras": Aspirante, Besta, Dormant). Chave
  //    no mapa = id do Reino raiz; a aba mostra o nome dele.
  // Com uma trilha só não há abas e a chave é `CHAVE_CULTIVO_PADRAO`.
  const modoSubUniversos = subUniversos.length > 0;
  const trilhas = useMemo(
    () => (modoSubUniversos ? [] : separarTrilhasCultivo(reinosCatalogo.filter(reino => !reino.subUniverso))),
    [modoSubUniversos, reinosCatalogo],
  );
  const modoTrilhas = trilhas.length > 1;
  const sistemas = useMemo(() => {
    if (modoSubUniversos) {
      return subUniversos.map(nome => ({ chave: nome, label: nome }));
    }
    if (modoTrilhas) {
      return trilhas.map(({ raiz }) => ({ chave: raiz.id, label: getNome(raiz) }));
    }
    return [];
  }, [modoSubUniversos, modoTrilhas, subUniversos, trilhas]);
  const temSistemas = sistemas.length > 0;
  // Progresso salvo antes das trilhas serem detectadas está em `principal` —
  // aqui ele já aparece na trilha certa, e a próxima escrita persiste a troca.
  const cultivoMap = useMemo(
    () => (modoTrilhas ? resolverMapaCultivoPorTrilhas(cultivoMapSalvo, trilhas).mapa : cultivoMapSalvo),
    [modoTrilhas, cultivoMapSalvo, trilhas],
  );
  // Aba mostra só os sistemas que o personagem já possui (uma entrada no mapa
  // `cultivo`) — trocar entre eles é só clicar na aba, sem reabrir seletor.
  // "+" abre o menu com os sistemas restantes pra começar um novo em paralelo.
  const iniciados = useMemo(
    () => sistemas.filter(sistema => cultivoMap[sistema.chave]),
    [sistemas, cultivoMap],
  );
  const naoIniciados = useMemo(
    () => sistemas.filter(sistema => !cultivoMap[sistema.chave]),
    [sistemas, cultivoMap],
  );
  const chaveAtual = temSistemas ? subUniversoSelecionado : CHAVE_CULTIVO_PADRAO;
  const cultivoReinoId = cultivoMap[chaveAtual]?.reinoId ?? '';
  const cultivoXp = cultivoMap[chaveAtual]?.xpAtual ?? 0;

  // Lista de sistemas de cultivo disponíveis (se houver) vem do campo
  // `SubUniversos` do doc do universo do personagem em `Universo` (somente leitura).
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    let isMounted = true;
    setCarregandoSistemas(true);
    getCatalogoItem('Universo', universoId)
      .then(doc => {
        if (isMounted) {
          setSubUniversos(doc?.SubUniversos ?? doc?.subUniversos ?? []);
          setCarregandoSistemas(false);
        }
      })
      .catch(erro => {
        // eslint-disable-next-line no-console
        console.error('Falha ao carregar SubUniversos de Cultivo:', erro);
        if (isMounted) {
          setCarregandoSistemas(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [open, universoId]);

  // Um sistema "pronto" pra mostrar Reinos é: o universo não ter múltiplos
  // sistemas, ou a aba selecionada ser um dos sistemas já iniciados.
  const sistemaSelecionadoValido =
    !temSistemas || iniciados.some(sistema => sistema.chave === subUniversoSelecionado);
  // Com `SubUniversos`, os Reinos vêm por sistema e só depois de escolher uma
  // aba; sem, vêm todos de uma vez (as trilhas detectadas saem deles, então
  // trocar de aba não refaz a busca).
  const podeCarregarReinos = !modoSubUniversos || sistemaSelecionadoValido;
  const filtroSubUniverso = modoSubUniversos ? subUniversoSelecionado : '';

  useEffect(() => {
    if (!open || carregandoSistemas || !podeCarregarReinos) {
      setReinosCatalogo([]);
      return undefined;
    }
    let isMounted = true;
    setCarregandoReinos(true);
    getReinosCultivo(universoId, filtroSubUniverso)
      .then(itens => {
        if (isMounted) {
          setReinosCatalogo(itens);
          setCarregandoReinos(false);
        }
      })
      .catch(erro => {
        // eslint-disable-next-line no-console
        console.error('Falha ao carregar Reinos de Cultivo:', erro);
        if (isMounted) {
          setCarregandoReinos(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [open, carregandoSistemas, podeCarregarReinos, filtroSubUniverso, universoId]);

  // Trilha do sistema exibido, já ordenada pela lista ligada `reinoAnterior`.
  const reinos = useMemo(() => {
    if (modoSubUniversos) {
      return ordenarReinosCultivo(reinosCatalogo);
    }
    if (modoTrilhas) {
      return trilhas.find(trilha => trilha.raiz.id === subUniversoSelecionado)?.reinos ?? [];
    }
    return trilhas[0]?.reinos ?? [];
  }, [modoSubUniversos, modoTrilhas, reinosCatalogo, trilhas, subUniversoSelecionado]);

  useEffect(() => {
    if (open) {
      setTela('central');
      setXpGanhoInput('');
      setAddMenuAnchor(null);
      setTribulacaoAberta(false);
      setFalhaTribulacaoAberta(false);
      setEstrelasPerdidasInput('');
      setXpDialogAberto(false);
      setPontosDialogAberto(false);
      setResetDialogAberto(false);
      setResetConfirmAberto(false);
      setDestinoResetId('');
      setResetCompleto(false);
    }
  }, [open]);

  // Ao abrir o modal (ou assim que um sistema é iniciado/removido), seleciona
  // automaticamente a primeira aba de sistema já iniciado. Só troca a
  // visualização — nunca mexe na progressão de nenhum sistema. Se nenhum
  // sistema foi iniciado ainda, não seleciona nada (mostra o estado vazio).
  useEffect(() => {
    if (!open || !temSistemas || iniciados.length === 0 || sistemaSelecionadoValido) {
      return;
    }
    setSubUniversoSelecionado(iniciados[0].chave);
  }, [open, temSistemas, iniciados, sistemaSelecionadoValido]);

  const reinoAtual = useMemo(
    () => reinos.find(reino => reino.id === cultivoReinoId) ?? reinos[0] ?? null,
    [reinos, cultivoReinoId],
  );
  const indexAtual = useMemo(
    () => (reinoAtual ? reinos.findIndex(reino => reino.id === reinoAtual.id) : -1),
    [reinos, reinoAtual],
  );
  const proximoReino = useMemo(
    () => (indexAtual >= 0 ? reinos[indexAtual + 1] ?? null : null),
    [reinos, indexAtual],
  );
  const regrasCultivo = reinoAtual?.regras ?? reinoAtual?.regrasCultivo ?? null;
  const bonusCultivoTotal = useMemo(
    () => calcularBonusCultivoTotal(personagem.cultivoBonus ?? {}),
    [personagem.cultivoBonus],
  );
  const bonusCultivoPrimarios = bonusCultivoTotal.primarios;
  const bonusCultivoSecundarios = bonusCultivoTotal.secundarios;
  const bonusCultivoStatus = bonusCultivoTotal.status;

  const primariosTotais = useMemo(
    () =>
      calcularPrimariosTotais(
        personagem.atributosBase,
        personagem.atributosExtra,
        personagem.atributosBonus,
        bonusCultivoPrimarios,
        personagem.refinoCorporal,
        personagem.marEspiritualNivel,
      ),
    [
      bonusCultivoPrimarios,
      personagem.atributosBase,
      personagem.atributosBonus,
      personagem.atributosExtra,
      personagem.refinoCorporal,
      personagem.marEspiritualNivel,
    ],
  );
  const secundariosTotais = useMemo(
    () =>
      calcularSecundarios(
        primariosTotais,
        personagem.secundariosBase,
        personagem.secundariosExtra,
        personagem.secundariosBonus,
        bonusCultivoSecundarios,
        personagem.refinoCorporal,
        personagem.marEspiritualNivel,
        personagem.dantianNivel,
        personagem.meridianos,
      ),
    [
      bonusCultivoSecundarios,
      personagem.secundariosBase,
      personagem.secundariosBonus,
      personagem.secundariosExtra,
      personagem.refinoCorporal,
      personagem.marEspiritualNivel,
      personagem.dantianNivel,
      personagem.meridianos,
      primariosTotais,
    ],
  );
  const statusMaximos = useMemo(
    () =>
      calcularStatusMaximos(
        primariosTotais,
        personagem.status ?? {},
        bonusCultivoStatus,
        personagem.refinoCorporal,
        personagem.dantianNivel,
        personagem.marEspiritualNivel,
        personagem.meridianos,
      ),
    [
      bonusCultivoStatus,
      personagem.dantianNivel,
      personagem.refinoCorporal,
      personagem.marEspiritualNivel,
      personagem.status,
      personagem.meridianos,
      primariosTotais,
    ],
  );
  // A interface visual de Pontos mostrará sempre as três categorias (primários, secundários, status).
  // Os arrays e valores usados na renderização abaixo vêm diretamente dos constantes/valores calculados
  // (`PRIMARIOS_LABELS`, `SECUNDARIOS_LABELS`, `STATUS_LABELS`, `primariosTotais`, `secundariosTotais`, `statusMaximos`).
  const reinosDisponiveisParaReset = useMemo(() => {
    if (indexAtual < 0) {
      return reinos;
    }
    return reinos.slice(0, indexAtual + 1);
  }, [reinos, indexAtual]);
  const destinoResetReino = useMemo(
    () => reinos.find(reino => reino.id === destinoResetId) ?? reinos[0] ?? null,
    [reinos, destinoResetId],
  );
  const progresso = useMemo(
    () =>
      calcularProgressoCultivo({
        xpAtual: cultivoXp,
        quantidadeSubReinos: reinoAtual?.quantidadeSubReinos ?? 0,
        experienciaPorSubReino: reinoAtual?.experienciaPorSubReino ?? 0,
      }),
    [cultivoXp, reinoAtual],
  );

  const pontosDisponiveis = useMemo(() => {
    const valorTotal = Number(
      regrasCultivo?.pontos ?? reinoAtual?.pontosDisponiveis ?? reinoAtual?.pontos ?? 0,
    );
    const quantidadeSubReinos = Math.max(1, Number(reinoAtual?.quantidadeSubReinos ?? 1));
    const pontosPorSubReino = Number.isFinite(valorTotal) ? Math.floor(valorTotal / quantidadeSubReinos) : 0;
    const estrelasDesbloqueadas = Math.max(0, Number(progresso?.estrelas ?? cultivoMap[chaveAtual]?.estrelas ?? 0));
    // Se nenhuma estrela desbloqueada, não há pontos disponíveis
    return estrelasDesbloqueadas > 0 ? pontosPorSubReino * estrelasDesbloqueadas : 0;
  }, [regrasCultivo, reinoAtual, progresso, cultivoMap, chaveAtual]);

  const pontosDistribuidos = useMemo(() => {
    const valorBase = Number(
      regrasCultivo?.pontosDistribuidos ?? reinoAtual?.pontosDistribuidos ?? 0,
    );
    const valorAtual = Object.values(alocacoesPontos).reduce((soma, valor) => soma + Number(valor || 0), 0);
    return Math.max(valorBase, valorAtual);
  }, [alocacoesPontos, regrasCultivo, reinoAtual]);

  const pontosRestantes = Math.max(0, pontosDisponiveis - pontosDistribuidos);
  // Caminho do Cultivo mostra o Reino atual + os 4 próximos, não a trilha inteira.
  // (evita rolar por dezenas de Reinos já concluídos ou muito distantes.)
  const reinosDoCaminho = useMemo(() => {
    const inicio = indexAtual >= 0 ? indexAtual : 0;
    return reinos.slice(inicio, inicio + 5).map((reino, offset) => ({ reino, indice: inicio + offset }));
  }, [reinos, indexAtual]);

  // Trocar de aba é só uma troca de visualização agora — cada sistema tem
  // sua própria progressão no mapa `cultivo`, então não há nada pra confirmar.
  const handleSelecionarSubUniverso = useCallback((event, nome) => {
    setSubUniversoSelecionado(nome);
  }, []);

  // Começar a cultivar num sistema novo grava uma progressão zerada no mapa
  // (é o que faz o sistema aparecer como uma aba própria a partir de agora) e
  // muda a visualização pra ele — os demais sistemas continuam intactos.
  const handleAdicionarSistema = useCallback(
    chave => {
      setAddMenuAnchor(null);
      return executar(() =>
        onSave({ cultivo: criarPatchCultivo(cultivoMap, chave, { reinoId: '', xpAtual: 0 }) }),
      ).then(() => setSubUniversoSelecionado(chave));
    },
    [cultivoMap, onSave, executar],
  );

  const handleGanharXp = useCallback(() => {
    const ganho = Number(xpGanhoInput) || 0;
    if (ganho <= 0 || !reinoAtual) {
      return undefined;
    }
    return executar(async () => {
      const xpAtual = aplicarXpCultivo(
        cultivoXp,
        ganho,
        reinoAtual.quantidadeSubReinos,
        reinoAtual.experienciaPorSubReino,
      );
      const patchCultivo = criarPatchCultivo(cultivoMap, chaveAtual, {
        reinoId: reinoAtual.id,
        xpAtual,
      });
      await onSave({ cultivo: patchCultivo });
      setXpGanhoInput('');
      setXpDialogAberto(false);
    });
  }, [xpGanhoInput, reinoAtual, cultivoXp, cultivoMap, chaveAtual, onSave, executar]);

  useEffect(() => {
    if (!open || !reinoAtual) {
      return;
    }

    const mapa = {};
    const categorias = [
      { categoria: 'primarios', chaves: Object.keys(PRIMARIOS_LABELS) },
      { categoria: 'secundarios', chaves: Object.keys(SECUNDARIOS_LABELS) },
      { categoria: 'status', chaves: Object.keys(STATUS_LABELS) },
    ];

    categorias.forEach(({ categoria, chaves }) => {
      chaves.forEach(chave => {
        const valor = normalizarNumero(
          personagem?.cultivoBonus?.[categoria]?.[chave]?.[reinoAtual.id] ??
            personagem?.cultivoBonus?.[categoria]?.[chave]?.[reinoAtual?.id ?? ''] ??
            0,
        );
        if (valor > 0) {
          mapa[chave] = valor;
        }
      });
    });

    setAlocacoesPontos(mapa);
  }, [open, personagem?.cultivoBonus, reinoAtual]);

  const handleDefinirPontos = useCallback(
    (chave, valorDigitado) => {
      if (!reinoAtual) {
        return;
      }

      const proximoSolicitado =
        typeof valorDigitado === 'function'
          ? valorDigitado
          : valorDigitado === ''
            ? 0
            : Number(valorDigitado);
      if (
        typeof proximoSolicitado !== 'function' &&
        (!Number.isSafeInteger(proximoSolicitado) || proximoSolicitado < 0)
      ) {
        return;
      }

      const categoria = obterCategoriaDoAtributo(chave);
      const permitido = extrairPermissaoPorChave(reinoAtual, categoria, chave);
      if (permitido === false) {
        return;
      }

      setAlocacoesPontos(prev => {
        const atual = normalizarNumero(prev[chave]);
        const proximo =
          typeof proximoSolicitado === 'function'
            ? proximoSolicitado(atual)
            : proximoSolicitado;
        if (!Number.isSafeInteger(proximo) || proximo < 0) {
          return prev;
        }
        if (proximo === atual) {
          return prev;
        }

        const totalAtual = Object.values(prev).reduce(
          (soma, valor) => soma + normalizarNumero(valor),
          0,
        );
        const totalProximo = totalAtual - atual + proximo;
        if (totalProximo > pontosDisponiveis) {
          return prev;
        }

        if (proximo > atual) {
          try {
            const limite = resolverLimiteCultivoPorAtributo(reinoAtual, categoria, chave);
            const podeAdicionar = podeAdicionarPontoCultivo({
              atual,
              proximo,
              limite,
              permitido,
            });

            if (!podeAdicionar) {
              setLimiteDialogInfo({ chave, limite, anterior: atual, tentativa: proximo, categoria });
              setLimiteDialogAberto(true);
              return prev;
            }
          } catch (e) {
            // Em caso de erro na resolução do limite, não bloqueia a ação — preserva comportamento atual
            // eslint-disable-next-line no-console
            console.error('Erro ao resolver limite de cultivo:', e);
          }
        }

        return { ...prev, [chave]: proximo };
      });
    },
    [pontosDisponiveis, reinoAtual],
  );

  const handleAjustarPonto = useCallback(
    (chave, delta) => {
      handleDefinirPontos(chave, atual => atual + delta);
    },
    [handleDefinirPontos],
  );

  const handleAplicarPontos = useCallback(async () => {
    if (!reinoAtual) {
      return;
    }

    const proximoBonus = JSON.parse(JSON.stringify(personagem.cultivoBonus ?? {}));
    const rankKey = reinoAtual.id;
    const categorias = [
      { categoria: 'primarios', chaves: Object.keys(PRIMARIOS_LABELS) },
      { categoria: 'secundarios', chaves: Object.keys(SECUNDARIOS_LABELS) },
      { categoria: 'status', chaves: Object.keys(STATUS_LABELS) },
    ];

    categorias.forEach(({ categoria, chaves }) => {
      const grupo = proximoBonus[categoria] ?? {};
      chaves.forEach(chave => {
        const valor = Number(alocacoesPontos[chave] ?? 0);
        const atributo = grupo[chave] ?? {};

        if (valor > 0) {
          atributo[rankKey] = valor;
          grupo[chave] = atributo;
        } else {
          if (atributo && typeof atributo === 'object' && rankKey in atributo) {
            delete atributo[rankKey];
          }
          if (Object.keys(atributo ?? {}).length === 0) {
            delete grupo[chave];
          }
        }
      });

      if (Object.keys(grupo).length > 0) {
        proximoBonus[categoria] = grupo;
      } else {
        delete proximoBonus[categoria];
      }
    });

    await onSave({ cultivoBonus: proximoBonus });
    setPontosDialogAberto(false);
  }, [alocacoesPontos, onSave, personagem.cultivoBonus, reinoAtual]);

  const handleConfirmarReset = useCallback(() => {
    if (!reinos.length) {
      return undefined;
    }
    const destinoId = resetCompleto ? reinos[0]?.id ?? '' : destinoResetId || reinos[0]?.id || '';
    const destinoReino = reinos.find(reino => reino.id === destinoId) ?? reinos[0] ?? null;
    if (!destinoReino) {
      return undefined;
    }
    return executar(async () => {
      const patchCultivo = criarPatchCultivo(cultivoMap, chaveAtual, {
        reinoId: destinoReino.id,
        xpAtual: 0,
      });

      // Remove os pontos do Reino de destino (volta com 0 estrelas) e dos
      // posteriores, só desta trilha — os outros sistemas mantêm os seus. O
      // reset completo é o mesmo caso com destino no 1º Reino.
      const indiceDestino = Math.max(0, reinos.findIndex(reino => reino.id === destinoReino.id));
      const bonusSemReset = removerBonusCultivoDosReinos(
        personagem.cultivoBonus ?? {},
        reinos.slice(indiceDestino).map(reino => reino.id),
      );

      await onSave({ cultivo: patchCultivo, cultivoBonus: bonusSemReset });
      setResetConfirmAberto(false);
      setResetDialogAberto(false);
      setDestinoResetId('');
      setResetCompleto(false);
    });
  }, [reinos, resetCompleto, destinoResetId, cultivoMap, chaveAtual, onSave, executar, personagem.cultivoBonus]);

  const handleConfirmarRuptura = useCallback(() => {
    if (!proximoReino) {
      return undefined;
    }
    return executar(async () => {
      const patchCultivo = criarPatchCultivo(cultivoMap, chaveAtual, {
        reinoId: proximoReino.id,
        xpAtual: 0,
      });
      await onSave({ cultivo: patchCultivo });
      setTribulacaoAberta(false);
    });
  }, [proximoReino, cultivoMap, chaveAtual, onSave, executar]);

  const handleAbrirFalhaTribulacao = useCallback(() => {
    setTribulacaoAberta(false);
    setEstrelasPerdidasInput('');
    setFalhaTribulacaoAberta(true);
  }, []);

  const handleConfirmarFalhaTribulacao = useCallback(() => {
    const estrelasPerdidas = Number(estrelasPerdidasInput) || 0;
    if (estrelasPerdidas <= 0 || !reinoAtual) {
      return undefined;
    }
    return executar(async () => {
      const xpAtual = aplicarFalhaTribulacao(cultivoXp, estrelasPerdidas, reinoAtual.experienciaPorSubReino);
      const patchCultivo = criarPatchCultivo(cultivoMap, chaveAtual, {
        reinoId: reinoAtual.id,
        xpAtual,
      });
      await onSave({ cultivo: patchCultivo });
      setFalhaTribulacaoAberta(false);
      setEstrelasPerdidasInput('');
    });
  }, [estrelasPerdidasInput, reinoAtual, cultivoXp, cultivoMap, chaveAtual, onSave, executar]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={tela === 'corporal' || tela === 'meridianos' || tela === 'espiritual' ? 'lg' : 'md'}
      slotProps={{ paper: { sx: {
          width: tela === 'corporal' || tela === 'meridianos' || tela === 'espiritual'
            ? 'min(100%, 1104px)'
            : 'min(100%, 920px)',
          maxHeight: 'min(100vh, 94vh)',
          borderRadius: '22px',
          backgroundImage: `linear-gradient(rgba(10, 9, 19, 0.88), rgba(10, 9, 19, 0.88)), url(${cultivoModalImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          ...PAPER_TELA_CHEIA,
        } } }}
      scroll="paper"
    >
      <DialogHeaderRow>
        {tela !== 'central' &&
          tela !== 'corporal' &&
          tela !== 'cultivacao' &&
          tela !== 'dantian' &&
          tela !== 'meridianos' &&
          tela !== 'espiritual' && (
          <Button
            type="button"
            startIcon={<ArrowBackIcon />}
            onClick={() => setTela('central')}
            sx={{ color: 'var(--text-secondary)', textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            Voltar
          </Button>
        )}
        <DialogHeaderTitle style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <SelfImprovementIcon fontSize="small" />
          {tela === 'central'
            ? 'Central de Cultivo'
            : tela === 'cultivacao'
              ? 'Cultivação'
              : AREAS_CORPO_IMORTAL.find(area => area.chave === tela)?.nome}
        </DialogHeaderTitle>
        {tela === 'corporal' && (
          <Tooltip title="Retornar à Central de Cultivo">
            <DialogFecharButton
              type="button"
              aria-label="Retornar à Central de Cultivo"
              onClick={() => setTela('central')}
            >
              <ArrowBackIcon fontSize="small" />
            </DialogFecharButton>
          </Tooltip>
        )}
        {tela === 'dantian' && (
          <Tooltip title="Retornar à Central de Cultivo">
            <DialogFecharButton
              type="button"
              aria-label="Retornar à Central de Cultivo"
              onClick={() => setTela('central')}
            >
              <ArrowBackIcon fontSize="small" />
            </DialogFecharButton>
          </Tooltip>
        )}
        {tela === 'meridianos' && (
          <Tooltip title="Retornar à Central de Cultivo">
            <DialogFecharButton
              type="button"
              aria-label="Retornar à Central de Cultivo"
              onClick={() => setTela('central')}
            >
              <ArrowBackIcon fontSize="small" />
            </DialogFecharButton>
          </Tooltip>
        )}
        {tela === 'espiritual' && (
          <Tooltip title="Retornar à Central de Cultivo">
            <DialogFecharButton
              type="button"
              aria-label="Retornar à Central de Cultivo"
              onClick={() => setTela('central')}
            >
              <ArrowBackIcon fontSize="small" />
            </DialogFecharButton>
          </Tooltip>
        )}
        {tela === 'cultivacao' && (
          <Tooltip title="Voltar à Central de Cultivo">
            <DialogFecharButton
              type="button"
              aria-label="Voltar à Central de Cultivo"
              onClick={() => setTela('central')}
            >
              <ArrowBackIcon fontSize="small" />
            </DialogFecharButton>
          </Tooltip>
        )}
        {sistemaResetAtual && (
          <Tooltip title={`Resetar ${sistemaResetAtual.nome}`}>
            <span>
              <ResetarSistemaButton
                type="button"
                aria-label={`Resetar ${sistemaResetAtual.nome}`}
                disabled={salvando}
                onClick={() => handleSolicitarResetCorpo(tela)}
              >
                <RestartAltIcon fontSize="small" />
              </ResetarSistemaButton>
            </span>
          </Tooltip>
        )}
        <DialogFecharButton type="button" aria-label="Fechar" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </DialogFecharButton>
      </DialogHeaderRow>

      <DialogContent sx={{ px: { xs: 2, sm: 3 }, pt: 2, pb: 3 }}>
        {tela === 'central' ? (
          <CentralCultivo>
            <CentralCultivoTopo>
              <CentralCultivoTitulo>
                <h2>Desenvolvimento do Cultivador</h2>
                <p>Escolha um caminho para continuar sua jornada.</p>
              </CentralCultivoTitulo>
              <PontosCorpoCard
                type="button"
                aria-label={`Gerenciar PCI: ${totalPciDisponivel} ${totalPciDisponivel === 1 ? 'disponível' : 'disponíveis'}`}
                aria-haspopup="dialog"
                aria-expanded={pciDialogAberto}
                onClick={() => setPciDialogAberto(true)}
              >
                <span className="pci-total">
                  {totalPciDisponivel} PCI {totalPciDisponivel === 1 ? 'disponível' : 'disponíveis'}
                </span>
                <span className="pci-manage">
                  Gerenciar
                  <SettingsRoundedIcon />
                </span>
              </PontosCorpoCard>
            </CentralCultivoTopo>

            <TalentoInato personagem={personagem} />

            <CentralCultivacaoCard
              type="button"
              aria-label="Abrir Cultivação"
              onClick={() => setTela('cultivacao')}
            >
              <CentralCultivacaoInfo>
                <h3>Cultivação</h3>
                <p>Avance pelos reinos, estrelas e sistemas de cultivo disponíveis.</p>
              </CentralCultivacaoInfo>
              <CentralCultivacaoReino>
                {carregandoSistemas || carregandoReinos ? (
                  <span>Carregando reino atual...</span>
                ) : reinoAtual && cultivoMap[chaveAtual]?.reinoId ? (
                  <>
                    <strong>{getNome(reinoAtual)}</strong>
                    <EstrelasRow aria-label={`${progresso.estrelas} estrelas`}>
                      {Array.from({ length: reinoAtual.quantidadeSubReinos ?? 0 }).map((_, estrela) =>
                        estrela < progresso.estrelas ? (
                          <StarRoundedIcon key={estrela} fontSize="small" />
                        ) : (
                          <StarOutlineRoundedIcon key={estrela} fontSize="small" sx={{ color: 'var(--text-muted)' }} />
                        ),
                      )}
                    </EstrelasRow>
                  </>
                ) : (
                  <strong>Cultivo ainda não iniciado</strong>
                )}
                <span>Acessar Cultivação <ArrowForwardIcon sx={{ fontSize: 16, verticalAlign: 'middle' }} /></span>
              </CentralCultivacaoReino>
            </CentralCultivacaoCard>

            <FundacaoTitulo>Fundação do Corpo Imortal</FundacaoTitulo>
            <FundacaoGrid>
              {AREAS_CORPO_IMORTAL.map(({ chave, nome, descricao, Icon }) => {
                const progresso =
                  chave === 'corporal'
                    ? progressoRefinoCorporal
                    : chave === 'dantian'
                      ? progressoDantian
                      : chave === 'meridianos'
                        ? progressoMeridianos
                        : chave === 'espiritual'
                          ? progressoMarEspiritual
                        : 0;
                const limiteProgresso =
                  chave === 'corporal'
                    ? PROGRESSO_MAXIMO_REFINO_CORPORAL
                    : chave === 'espiritual'
                    ? NIVEL_MAXIMO_MAR_ESPIRITUAL
                    : chave === 'dantian'
                      ? NIVEL_MAXIMO_DANTIAN
                      : PROGRESSO_MAXIMO_MERIDIANOS;
                return (
                  <FundacaoCard
                    key={chave}
                    type="button"
                    $tipo={chave}
                    aria-label={`Abrir ${nome}`}
                    onClick={() => setTela(chave)}
                  >
                    <FundacaoIcone>
                      <Icon fontSize="small" />
                    </FundacaoIcone>
                    <FundacaoConteudo>
                      <strong>{nome}</strong>
                      <span>{descricao}</span>
                      <FundacaoProgresso
                        aria-label={`${nome}: progresso ${progresso} de ${limiteProgresso}`}
                      >
                        <i />
                        {progresso} / {limiteProgresso}
                      </FundacaoProgresso>
                    </FundacaoConteudo>
                  </FundacaoCard>
                );
              })}
            </FundacaoGrid>
          </CentralCultivo>
        ) : tela === 'corporal' ? (
          <RefinoCorporal personagem={personagem} onSave={onSave} />
        ) : tela === 'dantian' ? (
          <Dantian personagem={personagem} onSave={onSave} />
        ) : tela === 'meridianos' ? (
          <Meridianos
            personagem={personagem}
            onSave={onSave}
          />
        ) : tela === 'espiritual' ? (
          <MarEspiritual personagem={personagem} onSave={onSave} />
        ) : tela !== 'cultivacao' ? (
          (() => {
            const area = AREAS_CORPO_IMORTAL.find(item => item.chave === tela);
            if (!area) {
              return null;
            }
            const Icon = area.Icon;
            return (
              <FundacaoPlaceholder $tipo={area.chave}>
                <FundacaoIcone>
                  <Icon fontSize="small" />
                </FundacaoIcone>
                <h2>{area.nome}</h2>
                <p>{area.descricao}</p>
                <p>Esta interface é provisória. As mecânicas serão implementadas posteriormente.</p>
                <Button
                  type="button"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => setTela('central')}
                  sx={{ alignSelf: 'flex-start', color: 'var(--text-primary)', textTransform: 'none' }}
                >
                  Retornar à central
                </Button>
              </FundacaoPlaceholder>
            );
          })()
        ) : (
          <>
        {carregandoSistemas && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
            <CircularProgress size={28} sx={{ color: 'var(--color-primary)' }} />
          </div>
        )}

        {!carregandoSistemas && temSistemas && iniciados.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <Tabs
              value={sistemaSelecionadoValido ? subUniversoSelecionado : false}
              onChange={handleSelecionarSubUniverso}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                flex: 1,
                minWidth: 0,
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                '& .MuiTab-root': { minHeight: 40, textTransform: 'none', borderRadius: '12px 12px 0 0' },
              }}
            >
              {iniciados.map(({ chave, label }) => (
                <Tab key={chave} value={chave} label={label} />
              ))}
            </Tabs>
            {naoIniciados.length > 0 && (
              <IconButton
                type="button"
                aria-label="Começar a cultivar em outro sistema"
                size="small"
                onClick={event => setAddMenuAnchor(event.currentTarget)}
                sx={{ color: 'var(--color-primary)' }}
              >
                <AddCircleOutlineRoundedIcon fontSize="small" />
              </IconButton>
            )}
          </div>
        )}

        {!carregandoSistemas && temSistemas && naoIniciados.length > 0 && (
          <Menu anchorEl={addMenuAnchor} open={Boolean(addMenuAnchor)} onClose={() => setAddMenuAnchor(null)}>
            {naoIniciados.map(({ chave, label }) => (
              <MenuItem key={chave} onClick={() => handleAdicionarSistema(chave)}>
                {label}
              </MenuItem>
            ))}
          </Menu>
        )}

        {!carregandoSistemas && temSistemas && iniciados.length === 0 && (
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <StatusValueRow style={{ display: 'block', marginBottom: 12 }}>
              Nenhum sistema de cultivo iniciado ainda. Escolha um para começar — o personagem pode
              cultivar em mais de um sistema ao mesmo tempo, cada um com sua própria progressão.
            </StatusValueRow>
            <Button
              variant="outlined"
              onClick={event => setAddMenuAnchor(event.currentTarget)}
              sx={{ borderRadius: '16px' }}
            >
              Escolher sistema de cultivo
            </Button>
          </div>
        )}

        {!carregandoSistemas && sistemaSelecionadoValido && carregandoReinos && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <CircularProgress size={28} sx={{ color: 'var(--color-primary)' }} />
          </div>
        )}

        {!carregandoSistemas && sistemaSelecionadoValido && !carregandoReinos && !reinoAtual && (
          <StatusValueRow style={{ display: 'block', marginTop: 20 }}>
            Nenhum Reino de Cultivo cadastrado para este universo{temSistemas ? ' e sistema' : ''}.
          </StatusValueRow>
        )}

        {reinoAtual && (
          <CultivoLayout style={{ marginTop: 20 }}>
            <CultivoMain>
              <CultivoCard>
                <div>
                  <StatusValueRow style={{ display: 'block', textAlign: 'center', letterSpacing: 2 }}>
                    REINO ATUAL
                  </StatusValueRow>
                  <ReinoTitulo>{getNome(reinoAtual)}</ReinoTitulo>
                  <EstrelasRow style={{ marginTop: 10, gap: 6 }}>
                    {Array.from({ length: reinoAtual.quantidadeSubReinos ?? 0 }).map((_, estrela) =>
                      estrela < progresso.estrelas ? (
                        <StarRoundedIcon key={estrela} fontSize="small" />
                      ) : (
                        <StarOutlineRoundedIcon
                          key={estrela}
                          fontSize="small"
                          sx={{ color: 'var(--text-muted)' }}
                        />
                      ),
                    )}
                  </EstrelasRow>
                  <ReinoBanner src={cultivoReinoImg} alt="Reino do Cultivo" />
                </div>

                <div>
                  <SectionTitle style={{ fontSize: '0.95rem' }}>Cultivo</SectionTitle>
                  <StatusBarraTrack $grande style={{ marginTop: 12 }}>
                    <StatusBarraFill $variante="cultivo" $percentual={progresso.percentual} />
                    <StatusBarraLabel>
                      {progresso.xp} / {progresso.expTotal}
                    </StatusBarraLabel>
                  </StatusBarraTrack>
                  <StatusValueRow style={{ display: 'block', marginTop: 12 }}>
                    {progresso.noPico
                      ? 'Pico do Reino alcançado — pronto para a Ruptura.'
                      : `Faltam ${progresso.faltante} de Cultivo para o Pico.`}
                  </StatusValueRow>
                </div>

                <CultivoActionRow>
                  <Button
                    variant="contained"
                    onClick={() => setXpDialogAberto(true)}
                    sx={{
                      minWidth: 160,
                      borderRadius: '16px',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                    }}
                  >
                    Experiência
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setPontosDialogAberto(true)}
                    sx={{
                      minWidth: 120,
                      borderRadius: '16px',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                    }}
                  >
                    Pontos
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => setResetDialogAberto(true)}
                    sx={{
                      minWidth: 140,
                      borderRadius: '16px',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                    }}
                  >
                    Resetar
                  </Button>
                </CultivoActionRow>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 18 }}>
                  <CultivoStatusRow>
                    <StatusValueRow style={{ maxWidth: '65%' }}>
                      {proximoReino ? (
                        <>
                          Próximo Reino: <strong style={{ color: 'var(--color-primary)' }}>{getNome(proximoReino)}</strong>
                        </>
                      ) : (
                        'Reino máximo alcançado.'
                      )}
                    </StatusValueRow>
                    {proximoReino && (
                      <StatusValueRow>EXP Necessária: {expTotalReino(proximoReino)}</StatusValueRow>
                    )}
                  </CultivoStatusRow>
                  <Button
                    variant="contained"
                    startIcon={<BoltIcon fontSize="small" />}
                    disabled={!progresso.noPico || !proximoReino}
                    onClick={() => setTribulacaoAberta(true)}
                    sx={{
                      mt: 2,
                      borderRadius: '16px',
                      minWidth: 190,
                      mx: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    Avançar (Ruptura)
                  </Button>
                  {progresso.noPico && !proximoReino && (
                    <StatusValueRow style={{ display: 'block', marginTop: 12 }}>
                      Você atingiu o último Reino deste sistema de cultivo.
                    </StatusValueRow>
                  )}
                </div>
              </CultivoCard>
            </CultivoMain>

            <CultivoAside>
              <CaminhoCard>
                <CaminhoTitulo>Caminho do Cultivo</CaminhoTitulo>
                {reinosDoCaminho.map(({ reino, indice }, index) => {
                  const status =
                    indice < indexAtual ? 'concluido' : indice === indexAtual ? 'atual' : 'bloqueado';
                  const rotulo =
                    status === 'concluido'
                      ? 'Já Concluído'
                      : status === 'atual'
                        ? 'Atual'
                        : 'Bloqueado';
                  return (
                    <React.Fragment key={reino.id}>
                      <CaminhoItem $status={status}>
                        <CaminhoMarcador $status={status}>
                          {reino.linkImagem ? (
                            <CaminhoMarcadorImage src={reino.linkImagem} alt={getNome(reino)} />
                          ) : status === 'concluido' ? (
                            <CheckCircleRoundedIcon fontSize="small" />
                          ) : status === 'atual' ? (
                            <AutoAwesomeIcon fontSize="small" />
                          ) : (
                            <LockRoundedIcon fontSize="small" />
                          )}
                        </CaminhoMarcador>
                        <CaminhoInfo>
                          <CaminhoNome>{getNome(reino)}</CaminhoNome>
                          <CaminhoStatusLabel $status={status}>{rotulo}</CaminhoStatusLabel>
                        </CaminhoInfo>
                      </CaminhoItem>
                      {index < reinosDoCaminho.length - 1 && (
                        <CaminhoSeta>↓</CaminhoSeta>
                      )}
                    </React.Fragment>
                  );
                })}
              </CaminhoCard>
            </CultivoAside>
          </CultivoLayout>
        )}
          </>
        )}
      </DialogContent>

      {dialogoConfirmacaoResetCorpo}
      <ResetConfirmacaoDialogEspacamento />

      <Dialog open={xpDialogAberto} onClose={() => setXpDialogAberto(false)} fullWidth maxWidth="xs">
        <DialogHeaderRow>
          <DialogHeaderTitle style={{ flex: 1 }}>Experiência de Cultivo</DialogHeaderTitle>
          <DialogFecharButton type="button" aria-label="Fechar" onClick={() => setXpDialogAberto(false)}>
            <CloseIcon fontSize="small" />
          </DialogFecharButton>
        </DialogHeaderRow>
        <DialogContent>
          <DialogContentText>
            Informe a quantidade de experiência de cultivo que deseja adicionar ao reino atual.
          </DialogContentText>
          <TextField
            label="Experiência"
            size="small"
            value={xpGanhoInput}
            onChange={event => setXpGanhoInput(event.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            fullWidth
            sx={{ mt: 2, '& .MuiInputBase-root': { borderRadius: '16px' } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setXpDialogAberto(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleGanharXp}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={limiteDialogAberto} onClose={() => { setLimiteDialogAberto(false); setLimiteDialogInfo(null); }}>
        <div style={{ ...TribulacaoPaperStyles, padding: '14px 20px', maxWidth: 560 }}>
          <ModalTitle>TALENTO LIMITADO</ModalTitle>
          <TitleDivider />

          <DialogContent>
            <ModalDescription>
              Este atributo está limitado a <strong>{limiteDialogInfo?.limite}</strong> pontos neste Reino.
              <br />
              Você deseja ajustar a distribuição para utilizar somente os {limiteDialogInfo?.limite} pontos permitidos?
            </ModalDescription>
          </DialogContent>

          <div style={{ paddingTop: 12 }}>
            <ActionsRow>
              <CancelButton onClick={() => { setLimiteDialogAberto(false); setLimiteDialogInfo(null); }}>Cancelar</CancelButton>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <PrimaryButton
                  variant="contained"
                  onClick={() => {
                    if (limiteDialogInfo && limiteDialogInfo.chave) {
                      setAlocacoesPontos(prev => ({ ...prev, [limiteDialogInfo.chave]: Number(limiteDialogInfo.limite) }));
                    }
                    setLimiteDialogAberto(false);
                    setLimiteDialogInfo(null);
                  }}
                >
                  {`APLICAR ${limiteDialogInfo?.limite ?? ''} PONTOS`}
                </PrimaryButton>
              </div>
            </ActionsRow>
          </div>
        </div>
      </Dialog>

      <Dialog open={pontosDialogAberto} onClose={() => setPontosDialogAberto(false)} fullWidth maxWidth="lg">
        <DialogHeaderRow>
          <DialogHeaderTitle style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Pontos de Cultivo
          </DialogHeaderTitle>
          <DialogFecharButton type="button" aria-label="Fechar" onClick={() => setPontosDialogAberto(false)}>
            <CloseIcon fontSize="small" />
          </DialogFecharButton>
        </DialogHeaderRow>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <div
            style={{
              backgroundImage:
                `linear-gradient(180deg, rgba(8, 10, 18, 0.7), rgba(12, 8, 18, 0.88)), url(${cultivoFundoImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
              backgroundRepeat: 'no-repeat',
              border: '1px solid rgba(232, 203, 133, 0.22)',
              borderRadius: '22px',
              padding: '20px 18px 18px',
              marginBottom: '18px',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 14px 28px rgba(0,0,0,0.22)',
              minHeight: '180px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '0',
                background: 'radial-gradient(circle at top, rgba(232,203,133,0.16), transparent 42%)',
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  textTransform: 'uppercase',
                  letterSpacing: '0.18em',
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.75)',
                  textAlign: 'center',
                  fontWeight: 700,
                }}
              >
                Pontos disponíveis
              </div>

              <div
                style={{
                  minWidth: '140px',
                  padding: '18px 26px',
                  borderRadius: '20px',
                  background: 'linear-gradient(180deg, rgba(18,16,26,0.68), rgba(30,18,18,0.25))',
                  border: '1px solid rgba(232,203,133,0.25)',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.18)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: '2.8rem',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: 'var(--status-gold-strong)',
                    textShadow: '0 0 18px rgba(232,203,133,0.34)',
                  }}
                >
                  {pontosDisponiveis}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(90px, 1fr))',
                  gap: '10px',
                  width: '100%',
                }}
              >
                {[
                  { label: 'Disponíveis', value: pontosDisponiveis },
                  { label: 'Distribuídos', value: pontosDistribuidos },
                  { label: 'Restantes', value: pontosRestantes },
                ].map(item => (
                  <div
                    key={item.label}
                    style={{
                      background: 'rgba(15, 18, 26, 0.52)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      padding: '9px 10px',
                      textAlign: 'center',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.64rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: 'var(--text-secondary)',
                        marginBottom: '6px',
                      }}
                    >
                      {item.label}
                    </div>
                    <strong style={{ color: 'var(--text-primary)', fontSize: '1.05rem' }}>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {carregandoReinos && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}>
              <CircularProgress size={22} sx={{ color: 'var(--color-primary)' }} />
            </div>
          )}

          {/* Visual definitivo: sempre mostrar as três categorias (sem ocultar por regras do reino) */}
          <div style={{ display: 'grid', gap: 18 }}>
            {/* Primários */}
            <div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setOpenPrimarios(v => !v)}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setOpenPrimarios(v => !v)}
                onMouseEnter={() => setHoverPrimarios(true)}
                onMouseLeave={() => setHoverPrimarios(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.02), rgba(232,203,133,0.02))',
                  border: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                  transition: 'all 180ms ease',
                  boxShadow: hoverPrimarios ? '0 10px 30px rgba(232,203,133,0.06)' : 'none',
                  transform: hoverPrimarios ? 'translateY(-2px)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 18 }}>⚔</span>
                  <div style={{ fontWeight: 800, letterSpacing: '0.06em' }}>ATRIBUTOS PRIMÁRIOS</div>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>{openPrimarios ? '▲' : '▼'}</div>
              </div>

              {openPrimarios && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 12 }}>
                  {Object.entries(PRIMARIOS_LABELS).map(([chave, label]) => {
                    const categoria = obterCategoriaDoAtributo(chave);
                    const permitido = extrairPermissaoPorChave(reinoAtual, categoria, chave);
                    const valor = normalizarNumero(primariosTotais[chave]);
                    const bonus = normalizarNumero(
                      alocacoesPontos[chave] ?? bonusCultivoTotal[categoria]?.[chave] ?? 0,
                    );
                    const quantidadeAtual = Number(alocacoesPontos[chave] ?? 0);
                    return (
                      <div
                        key={chave}
                        title={permitido ? 'Disponível neste Rank' : '🔒 Não permitido neste Rank'}
                        style={{
                          borderRadius: 12,
                          padding: 12,
                          background: permitido
                            ? 'rgba(12,10,16,0.6)'
                            : 'linear-gradient(180deg, rgba(28,16,21,0.9) 0%, rgba(12,10,16,0.82) 100%)',
                          border: permitido
                            ? '1px solid rgba(255,255,255,0.04)'
                            : '1px solid rgba(150,102,118,0.38)',
                          boxShadow: permitido
                            ? 'none'
                            : 'inset 0 0 0 1px rgba(124, 72, 92, 0.14), 0 0 0 1px rgba(86, 43, 56, 0.14), 0 10px 22px rgba(18, 8, 12, 0.22)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          transition: 'box-shadow 160ms ease',
                          opacity: permitido ? 1 : 0.8,
                          filter: permitido ? 'none' : 'saturate(0.8)',
                          position: 'relative',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.78rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                              aria-hidden
                              style={{
                                opacity: permitido ? 0.95 : 0.82,
                                color: permitido ? 'inherit' : '#cc9aa3',
                                textShadow: permitido ? 'none' : '0 0 12px rgba(176, 103, 122, 0.25)',
                              }}
                            >
                              {permitido ? getIconeAtributo(chave) : '🔒'}
                            </span>
                            <span style={{ letterSpacing: '0.02em', color: permitido ? 'inherit' : 'rgba(218, 210, 214, 0.88)' }}>{label}</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                          <div
                            style={{
                              fontWeight: 900,
                              fontSize: '1.6rem',
                              color: permitido ? 'var(--text-primary)' : 'rgba(230, 220, 224, 0.78)',
                              lineHeight: 1,
                              textShadow: permitido ? 'none' : '0 0 10px rgba(154, 98, 111, 0.15)',
                            }}
                          >
                            {valor}
                          </div>
                          <div style={{ color: permitido ? 'var(--text-muted)' : 'rgba(175,168,177,0.7)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 12, opacity: 0.9 }}>✦</span>
                            <strong style={{ color: permitido ? 'var(--text-primary)' : 'rgba(219, 213, 218, 0.78)', fontWeight: 800 }}>+{bonus}</strong>
                          </div>
                        </div>

                        {permitido ? (
                          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                            <button type="button" aria-label={`Remover 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, -1)} disabled={quantidadeAtual <= 0} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', background: 'transparent', color: 'var(--text-primary)' }}>−</button>
                            <PontosQuantidadeInput
                              type="number"
                              min="0"
                              step="1"
                              inputMode="numeric"
                              aria-label={`Pontos de cultivo para ${label}`}
                              value={quantidadeAtual}
                              disabled={!permitido}
                              onFocus={event => event.currentTarget.select()}
                              onChange={event => handleDefinirPontos(chave, event.target.value)}
                            />
                            <button type="button" aria-label={`Adicionar 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, 1)} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(232,203,133,0.28)', background: 'rgba(232,203,133,0.04)', color: 'var(--status-gold-strong)' }}>+</button>
                          </div>
                        ) : (
                          <div
                            style={{
                              marginTop: 12,
                              textAlign: 'center',
                              fontSize: '0.72rem',
                              color: 'rgba(199, 183, 188, 0.8)',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              lineHeight: 1.4,
                            }}
                          >
                            Não permitido neste Rank
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Secundários */}
            <div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setOpenSecundarios(v => !v)}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setOpenSecundarios(v => !v)}
                onMouseEnter={() => setHoverSecundarios(true)}
                onMouseLeave={() => setHoverSecundarios(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.015), rgba(255,255,255,0.01))',
                  border: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                  transition: 'all 180ms ease',
                  boxShadow: hoverSecundarios ? '0 8px 22px rgba(0,0,0,0.28)' : 'none',
                  transform: hoverSecundarios ? 'translateY(-1px)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 16 }}>◈</span>
                  <div style={{ fontWeight: 800, letterSpacing: '0.04em' }}>ATRIBUTOS SECUNDÁRIOS</div>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>{openSecundarios ? '▲' : '▼'}</div>
              </div>

              {openSecundarios && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginTop: 12 }}>
                  {Object.entries(SECUNDARIOS_LABELS).map(([chave, label]) => {
                    const categoria = obterCategoriaDoAtributo(chave);
                    const permitido = extrairPermissaoPorChave(reinoAtual, categoria, chave);
                    const valor = normalizarNumero(secundariosTotais[chave]);
                    const bonus = normalizarNumero(
                      alocacoesPontos[chave] ?? bonusCultivoTotal[categoria]?.[chave] ?? 0,
                    );
                    const quantidadeAtual = Number(alocacoesPontos[chave] ?? 0);
                    return (
                      <div
                        key={chave}
                        title={permitido ? 'Disponível neste Rank' : '🔒 Não permitido neste Rank'}
                        style={{
                          borderRadius: 12,
                          padding: 12,
                          background: permitido
                            ? 'rgba(12,10,16,0.55)'
                            : 'linear-gradient(180deg, rgba(26,15,21,0.92) 0%, rgba(12,10,16,0.8) 100%)',
                          border: permitido
                            ? '1px solid rgba(255,255,255,0.03)'
                            : '1px solid rgba(150,102,118,0.34)',
                          boxShadow: permitido
                            ? 'none'
                            : 'inset 0 0 0 1px rgba(116, 70, 88, 0.12), 0 0 0 1px rgba(88, 43, 59, 0.12)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          opacity: permitido ? 1 : 0.8,
                          filter: permitido ? 'none' : 'saturate(0.78)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.78rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                              aria-hidden
                              style={{
                                color: permitido ? 'inherit' : '#d29aa5',
                                opacity: permitido ? 1 : 0.8,
                                textShadow: permitido ? 'none' : '0 0 10px rgba(176, 103, 122, 0.24)',
                              }}
                            >
                              {permitido ? '◈' : '🔒'}
                            </span>
                            <span style={{ color: permitido ? 'inherit' : 'rgba(218, 210, 214, 0.88)' }}>{label}</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                          <div
                            style={{
                              fontWeight: 900,
                              fontSize: '1.3rem',
                              color: permitido ? 'var(--text-primary)' : 'rgba(230, 220, 224, 0.78)',
                              lineHeight: 1,
                              textShadow: permitido ? 'none' : '0 0 10px rgba(154, 98, 111, 0.15)',
                            }}
                          >
                            {valor}
                          </div>
                          <div style={{ color: permitido ? 'var(--text-muted)' : 'rgba(175,168,177,0.7)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 12, opacity: 0.9 }}>✦</span>
                            <strong style={{ color: permitido ? 'var(--text-primary)' : 'rgba(219, 213, 218, 0.78)', fontWeight: 800 }}>+{bonus}</strong>
                          </div>
                        </div>

                        {permitido ? (
                          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                            <button type="button" aria-label={`Remover 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, -1)} disabled={quantidadeAtual <= 0} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', background: 'transparent', color: 'var(--text-primary)' }}>−</button>
                            <PontosQuantidadeInput
                              type="number"
                              min="0"
                              step="1"
                              inputMode="numeric"
                              aria-label={`Pontos de cultivo para ${label}`}
                              value={quantidadeAtual}
                              disabled={!permitido}
                              onFocus={event => event.currentTarget.select()}
                              onChange={event => handleDefinirPontos(chave, event.target.value)}
                            />
                            <button type="button" aria-label={`Adicionar 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, 1)} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(232,203,133,0.22)', background: 'rgba(232,203,133,0.03)', color: 'var(--status-gold-strong)' }}>+</button>
                          </div>
                        ) : (
                          <div
                            style={{
                              marginTop: 12,
                              textAlign: 'center',
                              fontSize: '0.72rem',
                              color: 'rgba(199, 183, 188, 0.8)',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              lineHeight: 1.4,
                            }}
                          >
                            Não permitido neste Rank
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Status */}
            <div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setOpenStatus(v => !v)}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setOpenStatus(v => !v)}
                onMouseEnter={() => setHoverStatus(true)}
                onMouseLeave={() => setHoverStatus(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.01), rgba(255,255,255,0.02))',
                  border: '1px solid rgba(255,255,255,0.04)',
                  cursor: 'pointer',
                  transition: 'all 180ms ease',
                  boxShadow: hoverStatus ? '0 8px 22px rgba(0,0,0,0.28)' : 'none',
                  transform: hoverStatus ? 'translateY(-1px)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 16 }}>♥</span>
                  <div style={{ fontWeight: 800, letterSpacing: '0.04em' }}>STATUS</div>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>{openStatus ? '▲' : '▼'}</div>
              </div>

              {openStatus && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 12 }}>
                  {Object.entries(STATUS_LABELS).map(([chave, label]) => {
                    const categoria = obterCategoriaDoAtributo(chave);
                    const permitido = extrairPermissaoPorChave(reinoAtual, categoria, chave);
                    const valor = normalizarNumero(statusMaximos[chave]);
                    const bonus = normalizarNumero(
                      alocacoesPontos[chave] ?? bonusCultivoTotal[categoria]?.[chave] ?? 0,
                    );
                    const quantidadeAtual = Number(alocacoesPontos[chave] ?? 0);
                    return (
                      <div
                        key={chave}
                        title={permitido ? 'Disponível neste Rank' : '🔒 Não permitido neste Rank'}
                        style={{
                          borderRadius: 12,
                          padding: 12,
                          background: permitido
                            ? 'rgba(12,10,16,0.6)'
                            : 'linear-gradient(180deg, rgba(28,16,21,0.9) 0%, rgba(12,10,16,0.82) 100%)',
                          border: permitido
                            ? '1px solid rgba(255,255,255,0.04)'
                            : '1px solid rgba(150,102,118,0.38)',
                          boxShadow: permitido
                            ? 'none'
                            : 'inset 0 0 0 1px rgba(124, 72, 92, 0.14), 0 0 0 1px rgba(86, 43, 56, 0.14), 0 10px 22px rgba(18, 8, 12, 0.22)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          opacity: permitido ? 1 : 0.8,
                          filter: permitido ? 'none' : 'saturate(0.8)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.78rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span
                              aria-hidden
                              style={{
                                color: permitido ? 'inherit' : '#cc9aa3',
                                opacity: permitido ? 1 : 0.82,
                                textShadow: permitido ? 'none' : '0 0 12px rgba(176, 103, 122, 0.25)',
                              }}
                            >
                              {permitido ? '♥' : '🔒'}
                            </span>
                            <span style={{ color: permitido ? 'inherit' : 'rgba(218, 210, 214, 0.88)' }}>{label}</span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                          <div
                            style={{
                              fontWeight: 900,
                              fontSize: '1.3rem',
                              color: permitido ? 'var(--text-primary)' : 'rgba(230, 220, 224, 0.78)',
                              lineHeight: 1,
                              textShadow: permitido ? 'none' : '0 0 10px rgba(154, 98, 111, 0.15)',
                            }}
                          >
                            {valor}
                          </div>
                          <div style={{ color: permitido ? 'var(--text-muted)' : 'rgba(175,168,177,0.7)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 12, opacity: 0.9 }}>✦</span>
                            <strong style={{ color: permitido ? 'var(--text-primary)' : 'rgba(219, 213, 218, 0.78)', fontWeight: 800 }}>+{bonus}</strong>
                          </div>
                        </div>

                        {permitido ? (
                          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                            <button type="button" aria-label={`Remover 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, -1)} disabled={quantidadeAtual <= 0} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', background: 'transparent', color: 'var(--text-primary)' }}>−</button>
                            <PontosQuantidadeInput
                              type="number"
                              min="0"
                              step="1"
                              inputMode="numeric"
                              aria-label={`Pontos de cultivo para ${label}`}
                              value={quantidadeAtual}
                              disabled={!permitido}
                              onFocus={event => event.currentTarget.select()}
                              onChange={event => handleDefinirPontos(chave, event.target.value)}
                            />
                            <button type="button" aria-label={`Adicionar 1 ponto de ${label}`} onClick={() => handleAjustarPonto(chave, 1)} style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(232,203,133,0.22)', background: 'rgba(232,203,133,0.03)', color: 'var(--status-gold-strong)' }}>+</button>
                          </div>
                        ) : (
                          <div
                            style={{
                              marginTop: 12,
                              textAlign: 'center',
                              fontSize: '0.72rem',
                              color: 'rgba(199, 183, 188, 0.8)',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              lineHeight: 1.4,
                            }}
                          >
                            Não permitido neste Rank
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            variant="contained"
            onClick={handleAplicarPontos}
            sx={{ borderRadius: '14px', minWidth: 160 }}
          >
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={pciDialogAberto}
        onClose={() => setPciDialogAberto(false)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="gerenciar-pci-titulo"
        slotProps={{
          paper: {
            sx: {
              width: 'min(100%, 620px)',
              maxHeight: 'min(100vh, 90vh)',
              borderRadius: '20px',
              background: 'linear-gradient(145deg, rgba(20, 17, 31, 0.98), rgba(10, 9, 19, 0.98))',
              border: '1px solid rgba(232, 203, 133, 0.2)',
              ...PAPER_TELA_CHEIA,
            },
          },
        }}
      >
        <DialogHeaderRow>
          <DialogHeaderTitle id="gerenciar-pci-titulo" style={{ flex: 1 }}>
            Gerenciar Pontos do Corpo Imortal
          </DialogHeaderTitle>
          <DialogFecharButton
            type="button"
            aria-label="Fechar gerenciamento de PCI"
            onClick={() => setPciDialogAberto(false)}
          >
            <CloseIcon fontSize="small" />
          </DialogFecharButton>
        </DialogHeaderRow>
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <PciDialogResumo
            role="status"
            aria-live="polite"
            aria-label={`Total PCI disponível: ${totalPciDisponivel}`}
          >
            Total disponível:{' '}
            <strong>
              {totalPciDisponivel} PCI {totalPciDisponivel === 1 ? 'disponível' : 'disponíveis'}
            </strong>
          </PciDialogResumo>
          <PciSaldosGrade>
            {TIPOS_PCI.map(tipo => {
              const IconePci = PCI_ICONES[tipo.id];
              return (
                <PciSaldoItem
                  key={tipo.id}
                  data-pci={tipo.id}
                  aria-label={`${tipo.nome}: ${saldosPci[tipo.id]}`}
                >
                  <div className="pci-saldo-info">
                    <span className="pci-icon" aria-hidden="true">
                      <IconePci fontSize="small" />
                    </span>
                    <div className="pci-detalhe">
                      <strong>{tipo.nome}</strong>
                      <span>Saldo disponível</span>
                    </div>
                  </div>
                  <strong className="pci-quantidade">{saldosPci[tipo.id]}</strong>
                  <div className="pci-saldo-controles">
                    <Tooltip title={`Remover 1 ${tipo.nome}`}>
                      <span>
                        <button
                          type="button"
                          aria-label={`Remover 1 ${tipo.nome}`}
                          disabled={
                            (salvando && !pciSalvandoRef.current) ||
                            saldosPci[tipo.id] === 0
                          }
                          onClick={() => handleAjustarPci(tipo.id, -1)}
                        >
                          −
                        </button>
                      </span>
                    </Tooltip>
                    <Tooltip title={`Adicionar 1 ${tipo.nome}`}>
                      <span>
                        <button
                          type="button"
                          aria-label={`Adicionar 1 ${tipo.nome}`}
                          disabled={
                            (salvando && !pciSalvandoRef.current) ||
                            !Number.isSafeInteger(saldosPci[tipo.id] + 1)
                          }
                          onClick={() => handleAjustarPci(tipo.id, 1)}
                        >
                          +
                        </button>
                      </span>
                    </Tooltip>
                  </div>
                </PciSaldoItem>
              );
            })}
          </PciSaldosGrade>
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'flex-start',
            px: 3,
            py: 2,
            borderTop: '1px solid rgba(255, 255, 255, 0.07)',
          }}
        >
          <Button
            color="error"
            startIcon={<RestartAltIcon />}
            disabled={salvando}
            onClick={() => handleSolicitarResetCorpo('todos')}
            sx={{ borderRadius: '10px', textTransform: 'none' }}
          >
            Resetar todos os sistemas
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={resetDialogAberto} onClose={() => setResetDialogAberto(false)} fullWidth maxWidth="sm">
        <DialogHeaderRow>
          <DialogHeaderTitle style={{ flex: 1 }}>Resetar Cultivo</DialogHeaderTitle>
          <DialogFecharButton type="button" aria-label="Fechar" onClick={() => setResetDialogAberto(false)}>
            <CloseIcon fontSize="small" />
          </DialogFecharButton>
        </DialogHeaderRow>
        <DialogContent>
          <DialogContentText>Escolha até qual reino deseja retornar.</DialogContentText>
          <ResetList>
            {reinosDisponiveisParaReset.map(reino => {
              const eReinoAtual = reino.id === reinoAtual?.id;
              const eSelecionado = destinoResetId === reino.id;
              return (
                <ResetCard
                  key={reino.id}
                  type="button"
                  $selected={eSelecionado}
                  $atual={eReinoAtual}
                  onClick={() => {
                    setDestinoResetId(reino.id);
                    setResetDialogAberto(false);
                    setResetCompleto(false);
                    setResetConfirmAberto(true);
                  }}
                >
                  <ResetCardIconWrap>
                    {reino.linkImagem ? (
                      <ResetCardImage src={reino.linkImagem} alt={getNome(reino)} />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.1rem',
                          color: 'var(--color-primary)',
                        }}
                      >
                        ✦
                      </div>
                    )}
                  </ResetCardIconWrap>

                  <ResetCardContent>
                    <ResetCardTitleRow>
                      <ResetCardTitle>{getNome(reino)}</ResetCardTitle>
                      {eReinoAtual && <ResetCardBadge>Atual</ResetCardBadge>}
                    </ResetCardTitleRow>
                    <ResetCardSubtitle>
                      {eReinoAtual ? 'Reino atual' : 'Retornar para este reino'}
                    </ResetCardSubtitle>
                    {!eReinoAtual && <ResetCardHint>Progresso posterior será removido</ResetCardHint>}
                  </ResetCardContent>
                </ResetCard>
              );
            })}
          </ResetList>

          <ResetActionDivider />

          <ResetCompleteAction
            type="button"
            onClick={() => {
              setResetCompleto(true);
              setResetDialogAberto(false);
              setResetConfirmAberto(true);
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <ResetCompleteTitle>Resetar completamente</ResetCompleteTitle>
              <ResetCompleteText>Retornar ao primeiro reino de cultivo.</ResetCompleteText>
            </div>
            <span aria-hidden="true" style={{ fontSize: '1.25rem', color: 'var(--status-gold-strong)' }}>
              ↻
            </span>
          </ResetCompleteAction>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogAberto(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={resetConfirmAberto} onClose={() => setResetConfirmAberto(false)} fullWidth maxWidth="sm">
        <DialogHeaderRow>
          <DialogHeaderTitle style={{ flex: 1 }}>
            {resetCompleto ? 'Resetar completamente o cultivo?' : `Retornar para ${getNome(destinoResetReino) ?? 'o reino escolhido'}?`}
          </DialogHeaderTitle>
          <DialogFecharButton type="button" aria-label="Fechar" onClick={() => setResetConfirmAberto(false)}>
            <CloseIcon fontSize="small" />
          </DialogFecharButton>
        </DialogHeaderRow>
        <DialogContent>
          <DialogContentText>
            {resetCompleto
              ? `Todo o progresso de cultivo ${temSistemas ? 'deste sistema ' : ''}será removido e o personagem retornará ao primeiro estágio.`
              : 'Todo o progresso dos reinos posteriores será removido.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetConfirmAberto(false)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleConfirmarReset}>
            Confirmar Reset
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={tribulacaoAberta} onClose={() => setTribulacaoAberta(false)}>
        <div style={{ ...TribulacaoPaperStyles, padding: '14px 20px' }}>
          <ModalTitle>Tribulação</ModalTitle>
          <TitleDivider />

          <DialogContent>
            <ModalDescription>
              Para concluir a <strong>Ruptura</strong> e ascender para{' '}
              <strong>{proximoReino ? getNome(proximoReino) : 'Formação da Gema'}</strong>, o personagem
              precisa superar a <strong>Tribulação</strong>. Ao confirmar, o Cultivo volta a zero e as
              estrelas reiniciam no novo Reino.
            </ModalDescription>
            <HighlightWarning aria-hidden>
              <span style={{ fontSize: '1rem' }}>⚠</span>
              <span>Ao avançar, os pontos disponíveis serão perdidos.</span>
            </HighlightWarning>
          </DialogContent>

          <div style={{ paddingTop: 12 }}>
            <ActionsRow>
              <CancelButton onClick={() => setTribulacaoAberta(false)}>Cancelar</CancelButton>

              <FailedStatus
                color="error"
                variant="outlined"
                startIcon={<HeartBrokenIcon fontSize="small" />}
                onClick={handleAbrirFalhaTribulacao}
              >
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: '1' }}>
                  <span style={{ fontSize: '0.78rem' }}>Falhou na</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800 }}>Tribulação</span>
                </span>
              </FailedStatus>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <PrimaryButton variant="contained" onClick={handleConfirmarRuptura}>
                  Superar Tribulação
                </PrimaryButton>
              </div>
            </ActionsRow>
          </div>
        </div>
      </Dialog>

      <Dialog open={falhaTribulacaoAberta} onClose={() => setFalhaTribulacaoAberta(false)}>
        <DialogTitle>Falha na Tribulação</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Quantas estrelas (SubReinos) o personagem perdeu ao falhar na Tribulação? O Cultivo
            perdido é <strong>estrelas × {reinoAtual?.experienciaPorSubReino ?? 0}</strong> (o custo
            por estrela de {getNome(reinoAtual)}), descontado do Reino atual — sem avançar nem recuar
            de Reino.
          </DialogContentText>
          <TextField
            label="Estrelas perdidas"
            size="small"
            value={estrelasPerdidasInput}
            onChange={event => setEstrelasPerdidasInput(event.target.value.replace(/[^0-9]/g, ''))}
            inputMode="numeric"
            sx={{ mt: 2, maxWidth: 160 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFalhaTribulacaoAberta(false)}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={handleConfirmarFalhaTribulacao}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
};

CultivoModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default CultivoModal;
