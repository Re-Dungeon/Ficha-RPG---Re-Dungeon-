import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PsychologyIcon from '@mui/icons-material/Psychology';
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import SpaIcon from '@mui/icons-material/Spa';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WavesIcon from '@mui/icons-material/Waves';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';

import { useSaving } from 'context/SavingContext';
import {
  lerNivelMarEspiritual,
  lerMarEspiritualEscolhas,
  calcularBonusMarEspiritual,
  OPCOES_MARCOS_ALMA,
  NIVEL_MAXIMO_MAR_ESPIRITUAL,
  prepararEscolhaMarEspiritual,
  prepararAprimoramentoMarEspiritual,
  resolverOrigemProximoPci,
} from 'common/utils/corpoImortal';
import {
  calcularBonusCultivoTotal,
  calcularPowerCombat,
  calcularPrimariosTotais,
  calcularSecundarios,
  calcularStatusMaximos,
  arredondarRecursosStatus,
} from 'common/utils/formulas';

import MarcoDetalheCabecalho from './MarcoDetalheCabecalho';
import PciDisponibilidade from './PciDisponibilidade';
import {
  MarEspiritualBotaoExpandir,
  MarEspiritualCabecalho,
  MarEspiritualContador,
  MarEspiritualEfeitoItem,
  MarEspiritualEfeitosAdquiridos,
  MarEspiritualEfeitosLista,
  MarEspiritualGrade,
  MarEspiritualMarco,
  MarEspiritualMarcoDetalhes,
  MarEspiritualHabilidade,
  MarEspiritualHabilidades,
  MarEspiritualMarcos,
  MarEspiritualOceano,
  MarEspiritualPainel,
  MarEspiritualProfundidade,
  MarEspiritualProfundidades,
  MarEspiritualProgresso,
  MarEspiritualSalvarEscolha,
  MarEspiritualSecaoTitulo,
  MarEspiritualTitulo,
} from './stylesMarEspiritual';

const CENTRO_X = 250;
const MARCOS_VISUAIS = {
  3: 'DESPERTAR',
  7: 'TRANSCENDÊNCIA',
  12: 'INFINITUDE',
};
const PROFUNDIDADES = [
  {
    nome: 'Despertar da Consciência',
    descricao: 'A consciência se abre e percebe detalhes antes ocultos.',
    beneficios: ['+5 de Percepção'],
  },
  {
    nome: 'Formação do Mar Espiritual',
    descricao: 'A mente ganha clareza com a formação do mar interior.',
    beneficios: ['+5 de Inteligência'],
  },
  {
    nome: 'Expansão da Consciência',
    descricao: 'A expansão do mar aguça a percepção do cultivador.',
    beneficios: ['+10% de Percepção'],
  },
  {
    nome: 'Condensação da Alma',
    descricao: 'A alma condensa sua energia e fortalece o intelecto.',
    beneficios: ['+10% de Inteligência'],
  },
  {
    nome: 'Domínio Espiritual',
    descricao: 'A vontade se alinha às correntes do mar interior.',
    beneficios: ['+10% de Prontidão'],
  },
  {
    nome: 'Mar Espiritual Celestial',
    descricao: 'O mar celestial amplia a vitalidade do cultivador.',
    beneficios: ['+15% de Saúde Máxima'],
  },
  {
    nome: 'Eco da Consciência',
    descricao: 'A energia do mar alcança e fortalece o fluxo vital.',
    beneficios: ['+15% de Energia Máxima'],
  },
  {
    nome: 'Abismo da Alma',
    descricao: 'A consciência desce por correntes mais profundas e silenciosas.',
    beneficios: ['+15% de Fadiga Máxima'],
  },
  {
    nome: 'Horizonte Interior',
    descricao: 'A força espiritual amplia o poder dos ataques.',
    beneficios: ['+15% de Ataque'],
  },
  {
    nome: 'Oceano do Espírito',
    descricao: 'Uma nova onda de energia expande a reserva máxima.',
    beneficios: ['+10% de Energia Máxima'],
  },
  {
    nome: 'Trono da Consciência',
    descricao: 'A consciência no trono celeste amplia os atributos mentais.',
    beneficios: ['+15% de Inteligência e +15% de Percepção'],
  },
  {
    nome: 'Mar Espiritual Infinito',
    descricao: 'A alma alcança uma vastidão sem limites e conclui sua expansão.',
    beneficios: ['+20% de Prontidão e +25% de Precisão'],
  },
].map((profundidade, indice) => ({
  ...profundidade,
  y: 163 + indice * 34.1,
  raioX: 58 + indice * 13.6,
  raioY: 10 + indice * 0.48,
  cor:
    indice < 3
      ? '#7BC9FF'
      : indice < 7
        ? '#BE9AFF'
        : indice < 11
          ? '#D4B5FF'
          : '#F4D58E',
}));
const MARCOS_ALMA = [
  {
    progresso: 3,
    nome: 'Alma Desperta',
    descricao: 'A alma desperta e firma seus primeiros passos nas profundezas.',
    cor: '#75A7D9',
  },
  {
    progresso: 7,
    nome: 'Alma Transcendente',
    descricao: 'A consciência transcende os limites do mar interior conhecido.',
    cor: '#A98BE8',
  },
  {
    progresso: 12,
    nome: 'Alma Infinita',
    descricao: 'A alma alcança a vastidão final do Mar Espiritual.',
    cor: '#E8CB85',
  },
];
const ICONES_HABILIDADE = {
  'percepcao-do-invisivel': VisibilityIcon,
  'consciencia-paralela': AutoAwesomeIcon,
  'leitura-espiritual': TravelExploreIcon,
  'dilatacao-da-consciencia': CenterFocusStrongIcon,
  'memoria-da-alma': PsychologyIcon,
  'vontade-inquebrantavel': ShieldOutlinedIcon,
  'consciencia-absoluta': WavesIcon,
  'alma-indestrutivel': SpaIcon,
  'dominio-da-consciencia': LockRoundedIcon,
  'transcendencia-mental': AutoAwesomeIcon,
};
const ESTRELAS = Array.from({ length: 115 }, (_, indice) => ({
  x: 12 + ((indice * 73) % 476),
  y: 12 + ((indice * 131) % 566),
  raio: indice % 19 === 0 ? 1.65 : indice % 4 === 0 ? 1.1 : 0.62,
  atraso: `${-((indice * 17) % 40) / 10}s`,
}));
const PETAL_ANGLES = Array.from({ length: 8 }, (_, indice) => indice * 45);

const montarEfeitosAdquiridos = (progresso, escolhas) => {
  const efeitos = [];
  const bonusMar = calcularBonusMarEspiritual(progresso);
  const percentuais = bonusMar.percentuais;

  if (bonusMar.primarios.percepcao > 0) {
    efeitos.push({
      id: 'percepcao-fixa',
      nome: 'Percepção fixa',
      descricao: `+${bonusMar.primarios.percepcao} de Percepção`,
      cor: '#75A7D9',
      Icon: VisibilityIcon,
    });
  }
  if (bonusMar.primarios.inteligencia > 0) {
    efeitos.push({
      id: 'inteligencia-fixa',
      nome: 'Inteligência fixa',
      descricao: `+${bonusMar.primarios.inteligencia} de Inteligência`,
      cor: '#A98BE8',
      Icon: PsychologyIcon,
    });
  }

  const adicionarPercentual = (id, nome, percentual, cor, Icon) => {
    if (percentual <= 0) return;
    efeitos.push({
      id,
      nome,
      descricao: `+${Math.round(percentual * 100)}% de ${nome}`,
      cor,
      Icon,
    });
  };

  adicionarPercentual(
    'percepcao-percentual',
    'Percepção',
    percentuais.primarios.percepcao,
    '#75A7D9',
    VisibilityIcon,
  );
  adicionarPercentual(
    'inteligencia-percentual',
    'Inteligência',
    percentuais.primarios.inteligencia,
    '#A98BE8',
    PsychologyIcon,
  );
  adicionarPercentual(
    'prontidao',
    'Prontidão',
    percentuais.secundarios.prontidao,
    '#C59CEB',
    AutoAwesomeIcon,
  );
  adicionarPercentual(
    'saude-maxima',
    'Saúde Máxima',
    percentuais.status.hp,
    '#E98972',
    ShieldOutlinedIcon,
  );
  adicionarPercentual(
    'energia-maxima',
    'Energia Máxima',
    percentuais.status.energia,
    '#7BC9FF',
    WavesIcon,
  );
  adicionarPercentual(
    'fadiga-maxima',
    'Fadiga Máxima',
    percentuais.status.fadiga,
    '#BE9AFF',
    SpaIcon,
  );
  adicionarPercentual(
    'ataque',
    'Ataque',
    percentuais.secundarios.ataque,
    '#F4D58E',
    CenterFocusStrongIcon,
  );
  adicionarPercentual(
    'precisao',
    'Precisão',
    percentuais.secundarios.precisao,
    '#D4B5FF',
    TravelExploreIcon,
  );

  Object.entries(escolhas).forEach(([marco, habilidadeId]) => {
    const habilidade = OPCOES_MARCOS_ALMA[marco]?.find(opcao => opcao.id === habilidadeId);
    if (!habilidade) return;
    efeitos.push({
      id: `marco-${marco}-${habilidade.id}`,
      nome: habilidade.nome,
      descricao: habilidade.descricao,
      cor: MARCOS_ALMA.find(item => String(item.progresso) === marco)?.cor ?? '#A98BE8',
      Icon: ICONES_HABILIDADE[habilidade.id] ?? AutoAwesomeIcon,
    });
  });

  return efeitos;
};

const calcularPatchDerivadoAprimoramento = (personagem, patchNivel) => {
  const projetado = { ...personagem, ...patchNivel };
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
  const statusOriginal = projetado.status ?? {};
  const statusAtual = arredondarRecursosStatus(statusOriginal, statusMaximosCalculados);
  const statusAtualizado = ['hp', 'saude', 'energia', 'fadiga'].some(chave => {
    const recurso = statusOriginal[chave];
    return recurso && typeof recurso === 'object' && !Array.isArray(recurso);
  });

  const statusMaximosAnteriores = projetado.statusMaximos ?? {};

  return {
    ...patchNivel,
    atributosTotais: primariosTotais,
    secundariosTotais,
    powerCombat: calcularPowerCombat(primariosTotais, secundariosTotais),
    statusMaximos: {
      ...statusMaximosAnteriores,
      ...statusMaximosCalculados,
      ...(Object.hasOwn(statusMaximosAnteriores, 'saude') || statusAtual.saude
        ? { saude: statusMaximosCalculados.hp }
        : {}),
    },
    ...(statusAtualizado ? { status: statusAtual } : {}),
  };
};

const MarEspiritual = ({ personagem, onSave }) => {
  const { executar, salvando } = useSaving();
  const aprimoramentoPendenteRef = useRef(false);
  const escolhaPendenteRef = useRef(false);
  const [marcoSelecionado, setMarcoSelecionado] = useState(null);
  const [habilidadeEmEscolha, setHabilidadeEmEscolha] = useState(null);
  const [erroEscolha, setErroEscolha] = useState('');
  const [confirmacaoAberta, setConfirmacaoAberta] = useState(false);
  const progressoSeguro = lerNivelMarEspiritual(personagem);
  const podeConsumirPci = Boolean(resolverOrigemProximoPci(personagem, 'marEspiritual'));
  const escolhasMarEspiritual = lerMarEspiritualEscolhas(personagem);
  const escolhasKey = JSON.stringify(escolhasMarEspiritual);
  const efeitosAdquiridos = montarEfeitosAdquiridos(
    progressoSeguro,
    escolhasMarEspiritual,
  );

  useEffect(() => {
    setHabilidadeEmEscolha(null);
    setErroEscolha('');
    setConfirmacaoAberta(false);
  }, [personagem.id, escolhasKey]);

  const handleExpandir = useCallback(async () => {
    if (aprimoramentoPendenteRef.current || salvando) {
      return undefined;
    }

    const aprimoramento = prepararAprimoramentoMarEspiritual(personagem);
    if (!aprimoramento) {
      return undefined;
    }

    aprimoramentoPendenteRef.current = true;
    try {
      const patch = calcularPatchDerivadoAprimoramento(personagem, aprimoramento.patch);
      return await executar(() =>
        onSave(patch, { base: aprimoramento.base }),
      );
    } finally {
      aprimoramentoPendenteRef.current = false;
    }
  }, [executar, onSave, personagem, salvando]);

  const handleSalvarEspecializacao = useCallback(() => {
    if (
      escolhaPendenteRef.current ||
      salvando ||
      marcoSelecionado === null ||
      !habilidadeEmEscolha ||
      habilidadeEmEscolha.marco !== marcoSelecionado
    ) {
      return undefined;
    }

    const marco = MARCOS_ALMA.find(item => item.progresso === marcoSelecionado);
    const habilidade = OPCOES_MARCOS_ALMA[String(marcoSelecionado)]?.find(
      opcao => opcao.id === habilidadeEmEscolha.habilidadeId,
    );
    const preparada = prepararEscolhaMarEspiritual(
      personagem,
      marcoSelecionado,
      habilidadeEmEscolha.habilidadeId,
    );
    if (!marco || !habilidade || !preparada) {
      setErroEscolha('Esta escolha não está mais disponível. Atualize a ficha e tente novamente.');
      return undefined;
    }

    setConfirmacaoAberta(true);
  }, [
    habilidadeEmEscolha,
    marcoSelecionado,
    personagem,
    salvando,
  ]);

  const handleConfirmarEspecializacao = useCallback(async () => {
    if (
      escolhaPendenteRef.current ||
      salvando ||
      marcoSelecionado === null ||
      !habilidadeEmEscolha ||
      habilidadeEmEscolha.marco !== marcoSelecionado
    ) {
      return;
    }

    const escolhaAtual = prepararEscolhaMarEspiritual(
      personagem,
      marcoSelecionado,
      habilidadeEmEscolha.habilidadeId,
    );
    if (!escolhaAtual) {
      setConfirmacaoAberta(false);
      setErroEscolha('Esta escolha já foi vinculada ou o marco não está mais disponível.');
      return;
    }

    escolhaPendenteRef.current = true;
    setConfirmacaoAberta(false);
    try {
      await executar(() =>
        onSave(escolhaAtual.patch, { base: escolhaAtual.base }),
      );
      setHabilidadeEmEscolha(null);
      setErroEscolha('');
    } finally {
      escolhaPendenteRef.current = false;
    }
  }, [
    executar,
    habilidadeEmEscolha,
    marcoSelecionado,
    onSave,
    personagem,
    salvando,
  ]);

  const marcoConfirmacao = MARCOS_ALMA.find(
    item => item.progresso === marcoSelecionado,
  );
  const habilidadeConfirmacao = OPCOES_MARCOS_ALMA[String(marcoSelecionado)]?.find(
    opcao => opcao.id === habilidadeEmEscolha?.habilidadeId,
  );

  return (
    <MarEspiritualPainel>
      <Dialog
        open={confirmacaoAberta && Boolean(marcoConfirmacao && habilidadeConfirmacao)}
        onClose={() => setConfirmacaoAberta(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="mar-espiritual-confirmacao-titulo"
        sx={{
          '& .MuiDialog-paper': {
            border: '1px solid rgba(232, 203, 133, 0.28)',
            borderRadius: 3,
            background:
              'linear-gradient(145deg, rgba(38, 32, 71, 0.98), rgba(16, 24, 47, 0.99))',
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.55)',
          },
        }}
      >
        <DialogTitle
          id="mar-espiritual-confirmacao-titulo"
          sx={{
            pt: 3,
            pb: 1,
            color: 'var(--color-primary)',
            fontSize: '1.25rem',
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          Confirmar especialização?
        </DialogTitle>
        <DialogContent sx={{ px: 3, pt: '8px !important', textAlign: 'center' }}>
          <Typography variant="body1" sx={{ color: 'var(--text-primary)' }}>
            Vincular <strong>{habilidadeConfirmacao?.nome}</strong> ao marco{' '}
            <strong>{marcoConfirmacao?.nome}</strong>?
          </Typography>
          <Typography
            variant="body2"
            sx={{ mt: 1.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}
          >
            Esta escolha é permanente e só poderá ser alterada ao resetar o Mar
            Espiritual.
          </Typography>
        </DialogContent>
        <DialogActions
          sx={{
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 1,
            px: 3,
            pb: 3,
            '& > :not(style) ~ :not(style)': { ml: 0 },
            '@media (max-width: 599.95px)': {
              flexDirection: 'column-reverse',
              '& > button': { width: '100%' },
            },
          }}
        >
          <Button
            variant="outlined"
            onClick={() => setConfirmacaoAberta(false)}
            sx={{ minWidth: 120, borderRadius: 2, textTransform: 'none' }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleConfirmarEspecializacao}
            disabled={salvando}
            sx={{
              minWidth: 175,
              borderRadius: 2,
              fontWeight: 700,
              textTransform: 'none',
            }}
          >
            Confirmar escolha
          </Button>
        </DialogActions>
      </Dialog>
      <MarEspiritualCabecalho>
        <div>
          <MarEspiritualTitulo>
            <WavesIcon fontSize="small" />
            Mar Espiritual
          </MarEspiritualTitulo>
          <p>Desperte a alma e amplie o oceano da consciência do cultivador.</p>
        </div>
        <PciDisponibilidade personagem={personagem} sistema="marEspiritual" />
      </MarEspiritualCabecalho>

      <MarEspiritualContador>
        <span>Progresso do Mar Espiritual</span>
        <strong>{progressoSeguro}/{NIVEL_MAXIMO_MAR_ESPIRITUAL}</strong>
        <MarEspiritualProgresso
          role="progressbar"
          aria-label="Progresso do Mar Espiritual"
          aria-valuemin={0}
          aria-valuemax={NIVEL_MAXIMO_MAR_ESPIRITUAL}
          aria-valuenow={progressoSeguro}
        >
          <i
            style={{
              width: `${(progressoSeguro / NIVEL_MAXIMO_MAR_ESPIRITUAL) * 100}%`,
            }}
          />
        </MarEspiritualProgresso>
      </MarEspiritualContador>

      <MarEspiritualGrade>
        <MarEspiritualOceano>
          <svg
            className={`mar-espiritual-svg mar-espiritual-nivel-${progressoSeguro}`}
            viewBox="0 0 500 590"
            role="img"
            aria-label={`Oceano espiritual: ${progressoSeguro} de ${NIVEL_MAXIMO_MAR_ESPIRITUAL} profundidades aprimoradas`}
            style={{
              '--aura-intensity': 0.2 + (progressoSeguro / NIVEL_MAXIMO_MAR_ESPIRITUAL) * 0.72,
            }}
          >
            <title>Oceano espiritual do cultivador</title>
            <desc>
              Uma alma em forma de lótus ilumina doze plataformas dentro de um oceano cósmico.
            </desc>
            <defs>
              <radialGradient id="mar-espiritual-fundo" cx="50%" cy="17%" r="88%">
                <stop offset="0%" stopColor="#262047" />
                <stop offset="52%" stopColor="#10182F" />
                <stop offset="100%" stopColor="#070A15" />
              </radialGradient>
              <radialGradient id="mar-espiritual-nevoa-azul">
                <stop offset="0%" stopColor="#4C9DD0" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#4C9DD0" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mar-espiritual-nevoa-violeta">
                <stop offset="0%" stopColor="#9A72D8" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#9A72D8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mar-espiritual-alma">
                <stop offset="0%" stopColor="#FFF8FF" stopOpacity="0.95" />
                <stop offset="38%" stopColor="#DCC8FF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#8B72D8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mar-espiritual-nucleo">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="35%" stopColor="#D8F2FF" />
                <stop offset="100%" stopColor="#7BC9FF" stopOpacity="0.1" />
              </radialGradient>
              <linearGradient id="mar-espiritual-feixe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF7FF" stopOpacity="0.9" />
                <stop offset="26%" stopColor="#7BC9FF" stopOpacity="0.62" />
                <stop offset="67%" stopColor="#BE9AFF" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#F4D58E" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="mar-espiritual-onda" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="48%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <filter id="mar-espiritual-luz" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="mar-espiritual-nevoa-blur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="22" />
              </filter>
            </defs>

            <rect className="mar-espiritual-cielo" x="0" y="0" width="500" height="590" rx="20" />
            <ellipse
              className="mar-espiritual-nevoa mar-espiritual-nevoa-azul"
              cx="112"
              cy="276"
              rx="176"
              ry="250"
              fill="url(#mar-espiritual-nevoa-azul)"
              filter="url(#mar-espiritual-nevoa-blur)"
            />
            <ellipse
              className="mar-espiritual-nevoa mar-espiritual-nevoa-violeta"
              cx="420"
              cy="425"
              rx="150"
              ry="220"
              fill="url(#mar-espiritual-nevoa-violeta)"
              filter="url(#mar-espiritual-nevoa-blur)"
            />
            <g className="mar-espiritual-estrelas">
              {ESTRELAS.map(({ x, y, raio, atraso }, indice) => (
                <circle
                  key={indice}
                  className="mar-espiritual-estrela"
                  cx={x}
                  cy={y}
                  r={raio}
                  style={{ animationDelay: atraso }}
                />
              ))}
            </g>

            <path
              className="mar-espiritual-feixe-aura"
              d={`M ${CENTRO_X} 137 V ${PROFUNDIDADES[PROFUNDIDADES.length - 1].y}`}
              stroke="url(#mar-espiritual-feixe)"
              strokeWidth="12"
              filter="url(#mar-espiritual-luz)"
              style={{
                opacity: 0.2 + (progressoSeguro / NIVEL_MAXIMO_MAR_ESPIRITUAL) * 0.58,
              }}
            />
            <path
              className="mar-espiritual-feixe"
              d={`M ${CENTRO_X} 137 V ${PROFUNDIDADES[PROFUNDIDADES.length - 1].y}`}
              stroke="url(#mar-espiritual-feixe)"
              strokeWidth="2.2"
              style={{
                opacity: 0.36 + (progressoSeguro / NIVEL_MAXIMO_MAR_ESPIRITUAL) * 0.55,
              }}
            />

            {PROFUNDIDADES.map((profundidade, indice) => {
              const desbloqueada = indice < progressoSeguro;
              const proxima = indice === progressoSeguro && progressoSeguro < PROFUNDIDADES.length;
              const estado = desbloqueada ? 'desbloqueada' : proxima ? 'proxima' : 'bloqueada';
              const eMarco = Boolean(MARCOS_VISUAIS[indice + 1]);
              const raioNucleo = eMarco ? 6.2 : 4.1;
              const y = profundidade.y;

              return (
                <g
                  key={profundidade.nome}
                  className={`mar-espiritual-profundidade mar-espiritual-estado-${estado}`}
                  data-depth={indice + 1}
                  data-state={estado}
                  style={{ '--profundidade-cor': profundidade.cor }}
                >
                  <path
                    className="mar-espiritual-onda"
                    d={`M ${CENTRO_X - profundidade.raioX - 18} ${y - 4} C ${CENTRO_X - profundidade.raioX * 0.55} ${y - 20} ${CENTRO_X - profundidade.raioX * 0.2} ${y - 12} ${CENTRO_X} ${y - 4} S ${CENTRO_X + profundidade.raioX * 0.55} ${y + 10} ${CENTRO_X + profundidade.raioX + 18} ${y - 4}`}
                  />
                  <ellipse
                    className="mar-espiritual-plataforma"
                    cx={CENTRO_X}
                    cy={y}
                    rx={profundidade.raioX}
                    ry={profundidade.raioY}
                  />
                  <ellipse
                    className="mar-espiritual-corrente"
                    cx={CENTRO_X}
                    cy={y}
                    rx={profundidade.raioX - 5}
                    ry={profundidade.raioY * 0.58}
                  />
                  <circle
                    className="mar-espiritual-nucleo-aura"
                    cx={CENTRO_X}
                    cy={y}
                    r={raioNucleo * 2.4}
                    filter={desbloqueada ? 'url(#mar-espiritual-luz)' : undefined}
                  />
                  <circle
                    className="mar-espiritual-nucleo"
                    cx={CENTRO_X}
                    cy={y}
                    r={raioNucleo}
                  />
                  <circle
                    className="mar-espiritual-numero-fundo"
                    cx="22"
                    cy={y}
                    r="11"
                  />
                  <text className="mar-espiritual-numero-svg" x="22" y={y + 3.2}>
                    {String(indice + 1).padStart(2, '0')}
                  </text>
                  {MARCOS_VISUAIS[indice + 1] && (
                    <text
                      className="mar-espiritual-marco-svg"
                      x="480"
                      y={y + 2.2}
                      textLength="38"
                      lengthAdjust="spacingAndGlyphs"
                    >
                      {MARCOS_VISUAIS[indice + 1]}
                    </text>
                  )}
                </g>
              );
            })}

            <g
              className="mar-espiritual-alma"
              transform={`translate(${CENTRO_X} 92)`}
              style={{
                '--aura-intensity': 0.2 + (progressoSeguro / NIVEL_MAXIMO_MAR_ESPIRITUAL) * 0.72,
              }}
            >
              <circle className="mar-espiritual-alma-aura" r={28 + progressoSeguro * 1.8} />
              <circle className="mar-espiritual-orbita mar-espiritual-orbita-externa" r="44" />
              <circle className="mar-espiritual-orbita mar-espiritual-orbita-interna" r="34" />
              <g className="mar-espiritual-lotus">
                {PETAL_ANGLES.map((angulo, indice) => (
                  <path
                    key={angulo}
                    className="mar-espiritual-petala"
                    data-petal={indice + 1}
                    d="M 0 0 C -8 -8 -10 -22 0 -34 C 10 -22 8 -8 0 0 Z"
                    transform={`rotate(${angulo})`}
                  />
                ))}
              </g>
              <circle className="mar-espiritual-alma-centro" r="8" />
              <path
                className="mar-espiritual-estrela-alma"
                d="M 0 -7 L 2 -2 L 7 0 L 2 2 L 0 7 L -2 2 L -7 0 L -2 -2 Z"
              />
            </g>
          </svg>
          <span>
            <AutoAwesomeIcon fontSize="inherit" />
            Oceano da consciência
          </span>
        </MarEspiritualOceano>

        <MarEspiritualProfundidades aria-label="Profundidades do Mar Espiritual">
          {PROFUNDIDADES.map((profundidade, indice) => {
            const aprimorada = indice < progressoSeguro;
            const proxima = indice === progressoSeguro && progressoSeguro < PROFUNDIDADES.length;
            const estado = aprimorada ? 'Aprimorada' : proxima ? 'Próxima' : 'Bloqueada';
            const Icon = aprimorada
              ? CheckCircleRoundedIcon
              : proxima
                ? RadioButtonCheckedRoundedIcon
                : LockRoundedIcon;

            return (
              <MarEspiritualProfundidade
                key={profundidade.nome}
                $estado={aprimorada ? 'aprimorada' : proxima ? 'proxima' : 'bloqueada'}
                aria-label={`Profundidade ${indice + 1}: ${profundidade.nome}, ${estado}`}
              >
                <span className="mar-espiritual-numero">{indice + 1}</span>
                <span className="mar-espiritual-conteudo">
                  <strong>{profundidade.nome}</strong>
                  <small>{profundidade.descricao}</small>
                  <b className="mar-espiritual-beneficio">
                    {profundidade.beneficios.join(' · ')}
                  </b>
                </span>
                <span className="mar-espiritual-estado">
                  <Icon fontSize="small" />
                  <small>{estado}</small>
                </span>
              </MarEspiritualProfundidade>
            );
          })}
        </MarEspiritualProfundidades>
      </MarEspiritualGrade>

      <MarEspiritualBotaoExpandir
        type="button"
        onClick={handleExpandir}
        disabled={
          progressoSeguro >= PROFUNDIDADES.length ||
          !podeConsumirPci ||
          salvando
        }
      >
        {progressoSeguro >= PROFUNDIDADES.length
          ? 'Mar Espiritual Infinito alcançado'
          : 'Expandir Mar Espiritual • 1 PCI'}
      </MarEspiritualBotaoExpandir>

      <section aria-label="Marcos da Alma Espiritual">
        <MarEspiritualSecaoTitulo>
          <AutoAwesomeIcon fontSize="small" />
          Marcos da Alma Espiritual
        </MarEspiritualSecaoTitulo>
        <MarEspiritualMarcos>
          {MARCOS_ALMA.map(marco => {
            const alcancado = progressoSeguro >= marco.progresso;
            const selecionado = marcoSelecionado === marco.progresso;

            return (
              <MarEspiritualMarco
                key={marco.progresso}
                type="button"
                $cor={marco.cor}
                $alcancado={alcancado}
                $selecionado={selecionado}
                data-alcancado={alcancado}
                aria-label={`${marco.nome}: ${alcancado ? 'desbloqueado' : 'bloqueado'}`}
                aria-expanded={selecionado}
                aria-controls={selecionado ? 'mar-espiritual-marco-detalhes' : undefined}
                data-selecionado={selecionado}
                onClick={() => {
                  setMarcoSelecionado(selecionado ? null : marco.progresso);
                  setHabilidadeEmEscolha(null);
                  setErroEscolha('');
                }}
              >
                <span className="mar-espiritual-marco-topo">
                  <svg viewBox="0 0 48 48" aria-hidden="true">
                    <circle className="mar-espiritual-lotus-aura" cx="24" cy="24" r="23" />
                    <circle
                      className="mar-espiritual-lotus-orbita mar-espiritual-lotus-orbita-externa"
                      cx="24"
                      cy="24"
                      r="21"
                    />
                    <circle
                      className="mar-espiritual-lotus-orbita mar-espiritual-lotus-orbita-interna"
                      cx="24"
                      cy="24"
                      r="16"
                    />
                    <g className="mar-espiritual-lotus-particulas">
                      {PETAL_ANGLES.map(angulo => (
                        <circle
                          key={angulo}
                          cx="24"
                          cy="2"
                          r="0.8"
                          transform={`rotate(${angulo} 24 24)`}
                        />
                      ))}
                    </g>
                    <g className="mar-espiritual-lotus-petalas">
                      {PETAL_ANGLES.map(angulo => (
                        <path
                          key={angulo}
                          d="M24 24 C18 17 18 10 24 4 C30 10 30 17 24 24 Z"
                          transform={`rotate(${angulo} 24 24)`}
                        />
                      ))}
                    </g>
                    <circle className="mar-espiritual-lotus-centro" cx="24" cy="24" r="4" />
                  </svg>
                  {alcancado ? (
                    <CheckCircleRoundedIcon className="mar-espiritual-marco-indicador" />
                  ) : (
                    <LockRoundedIcon className="mar-espiritual-marco-indicador" />
                  )}
                </span>
                <strong>{marco.progresso}/{NIVEL_MAXIMO_MAR_ESPIRITUAL}</strong>
                <span className="mar-espiritual-marco-nome">{marco.nome}</span>
                <span className="mar-espiritual-marco-estado">
                  {alcancado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
              </MarEspiritualMarco>
            );
          })}
        </MarEspiritualMarcos>
        {marcoSelecionado !== null &&
          (() => {
            const marco = MARCOS_ALMA.find(
              item => item.progresso === marcoSelecionado,
            );
            if (!marco) {
              return null;
            }

            const alcancado = progressoSeguro >= marco.progresso;
            const marcoId = String(marco.progresso);
            const habilidadeVinculada = escolhasMarEspiritual[marcoId] ?? null;
            const opcoes = OPCOES_MARCOS_ALMA[marcoId] ?? [];
            const habilidadeSelecionada =
              habilidadeEmEscolha?.marco === marco.progresso
                ? habilidadeEmEscolha.habilidadeId
                : null;
            return (
              <MarEspiritualMarcoDetalhes
                id="mar-espiritual-marco-detalhes"
                $cor={marco.cor}
                role="region"
                aria-label={`${marco.nome}: descrição e benefícios`}
              >
                <MarcoDetalheCabecalho
                  emblema={
                    <svg viewBox="0 0 48 48" aria-hidden="true">
                      <circle className="mar-espiritual-lotus-aura" cx="24" cy="24" r="23" />
                      <circle
                        className="mar-espiritual-lotus-orbita mar-espiritual-lotus-orbita-externa"
                        cx="24"
                        cy="24"
                        r="21"
                      />
                      <circle
                        className="mar-espiritual-lotus-orbita mar-espiritual-lotus-orbita-interna"
                        cx="24"
                        cy="24"
                        r="16"
                      />
                      <g className="mar-espiritual-lotus-particulas">
                        {PETAL_ANGLES.map(angulo => (
                          <circle
                            key={angulo}
                            cx="24"
                            cy="2"
                            r="0.8"
                            transform={`rotate(${angulo} 24 24)`}
                          />
                        ))}
                      </g>
                      <g className="mar-espiritual-lotus-petalas">
                        {PETAL_ANGLES.map(angulo => (
                          <path
                            key={angulo}
                            d="M24 24 C18 17 18 10 24 4 C30 10 30 17 24 24 Z"
                            transform={`rotate(${angulo} 24 24)`}
                          />
                        ))}
                      </g>
                      <circle className="mar-espiritual-lotus-centro" cx="24" cy="24" r="4" />
                    </svg>
                  }
                  estado={alcancado ? 'Desbloqueado' : 'Bloqueado'}
                  nome={marco.nome}
                  progresso={`${marco.progresso}/${NIVEL_MAXIMO_MAR_ESPIRITUAL}`}
                />
                <p>{marco.descricao}</p>
                <p className="mar-espiritual-marco-requisito">
                  <strong>Requisito:</strong> alcançar {marco.progresso}/{NIVEL_MAXIMO_MAR_ESPIRITUAL} — marco{' '}
                  {alcancado ? 'desbloqueado' : 'bloqueado'}.
                </p>
                <strong>
                  {habilidadeVinculada
                    ? 'Habilidade vinculada'
                    : alcancado
                      ? 'Escolha disponível'
                      : 'Escolha bloqueada'}
                </strong>
                <MarEspiritualHabilidades
                  aria-label={`Opções de habilidade para ${marco.nome}`}
                >
                  {opcoes.map(habilidade => {
                    const Icon = ICONES_HABILIDADE[habilidade.id] ?? AutoAwesomeIcon;
                    const vinculada = habilidadeVinculada === habilidade.id;
                    const selecionada = habilidadeSelecionada === habilidade.id;
                    const estado = !alcancado
                      ? 'bloqueada'
                      : vinculada
                        ? 'vinculada'
                        : selecionada
                          ? 'selecionada'
                          : habilidadeVinculada
                            ? 'bloqueada'
                            : 'disponivel';
                    const estadoTexto = {
                      bloqueada: 'Bloqueado',
                      disponivel: 'Escolha disponível',
                      selecionada: 'Selecionada',
                      vinculada: 'Habilidade vinculada',
                    }[estado];

                    return (
                      <MarEspiritualHabilidade
                        key={habilidade.id}
                        type="button"
                        $estado={estado}
                        aria-label={`${habilidade.nome}: ${estadoTexto}`}
                        aria-pressed={selecionada || vinculada}
                        disabled={!alcancado || Boolean(habilidadeVinculada)}
                        onClick={() => {
                          setHabilidadeEmEscolha({
                            marco: marco.progresso,
                            habilidadeId: habilidade.id,
                          });
                          setErroEscolha('');
                        }}
                      >
                        <Icon className="mar-espiritual-habilidade-icone" fontSize="small" />
                        <span className="mar-espiritual-habilidade-conteudo">
                          <strong>{habilidade.nome}</strong>
                          <small>{habilidade.descricao}</small>
                          <em>{estadoTexto}</em>
                        </span>
                        {vinculada && <CheckCircleRoundedIcon fontSize="small" />}
                        {estado === 'bloqueada' && <LockRoundedIcon fontSize="small" />}
                      </MarEspiritualHabilidade>
                    );
                  })}
                </MarEspiritualHabilidades>
                {erroEscolha && (
                  <p className="mar-espiritual-erro-escolha" role="alert">
                    {erroEscolha}
                  </p>
                )}
                {alcancado && !habilidadeVinculada && (
                  <MarEspiritualSalvarEscolha
                    type="button"
                    onClick={handleSalvarEspecializacao}
                    disabled={
                      !habilidadeSelecionada ||
                      salvando ||
                      escolhaPendenteRef.current
                    }
                  >
                    Salvar especialização
                  </MarEspiritualSalvarEscolha>
                )}
              </MarEspiritualMarcoDetalhes>
            );
          })()}
      </section>

      <MarEspiritualEfeitosAdquiridos>
        <summary>
          <AutoAwesomeIcon fontSize="small" />
          <strong>Efeitos Adquiridos</strong>
          <span aria-label={`${efeitosAdquiridos.length} efeitos adquiridos`}>
            {efeitosAdquiridos.length}
          </span>
        </summary>
        <div className="mar-espiritual-efeitos-conteudo">
          <p>Benefícios adquiridos aplicados automaticamente à ficha.</p>
          {efeitosAdquiridos.length > 0 ? (
            <MarEspiritualEfeitosLista
              data-rolavel={efeitosAdquiridos.length > 6}
              role="list"
              aria-label="Efeitos adquiridos do Mar Espiritual"
            >
              {efeitosAdquiridos.map(({ id, nome, descricao, cor, Icon }) => (
                <MarEspiritualEfeitoItem
                  key={id}
                  $cor={cor}
                  role="listitem"
                >
                  <Icon fontSize="small" />
                  <span>
                    <strong>{nome}</strong>
                    <small>{descricao}</small>
                  </span>
                </MarEspiritualEfeitoItem>
              ))}
            </MarEspiritualEfeitosLista>
          ) : (
            <small className="mar-espiritual-efeitos-vazio">
              Nenhum efeito adquirido. Aprimore uma profundidade para começar.
            </small>
          )}
        </div>
      </MarEspiritualEfeitosAdquiridos>
    </MarEspiritualPainel>
  );
};

MarEspiritual.propTypes = {
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default MarEspiritual;
