import React, { useCallback, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BoltIcon from '@mui/icons-material/Bolt';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded';
import RouteIcon from '@mui/icons-material/Route';
import WavesIcon from '@mui/icons-material/Waves';

import { useSaving } from 'context/SavingContext';
import {
  BONUS_NIVEIS_MERIDIANOS,
  contarMeridianos,
  calcularDesbloqueiosMarcosMeridianos,
  lerMeridianos,
  NIVEIS_MAXIMOS_MERIDIANOS,
  PROGRESSO_MAXIMO_MERIDIANOS,
  prepararAprimoramentoMeridiano,
  resolverOrigemProximoPci,
} from 'common/utils/corpoImortal';
import {
  calcularBonusCultivoTotal,
  calcularPowerCombat,
  calcularPrimariosTotais,
  calcularSecundarios,
  calcularStatusMaximos,
} from 'common/utils/formulas';
import meridianosCorpoImage from 'pages/Personagens/Ficha/assets/meridianos-corpo.webp';

import {
  MeridianosCabecalho,
  MeridianosCamadas,
  MeridianosCamada,
  MeridianosContador,
  MeridianosDetalhes,
  MeridianosEfeitos,
  MeridianosEfeitoItem,
  MeridianosEfeitosConteudo,
  MeridianosEfeitosLista,
  MeridianosGrade,
  MeridianosLista,
  MeridianosMarcos,
  MeridianosMarcosCabecalho,
  MeridianosMarcoCard,
  MeridianosMarcoDetalhes,
  MeridianosMarcosGrade,
  MeridianosNotaRede,
  MeridianosNucleo,
  MeridianosPainel,
  MeridianosProgresso,
  MeridianosTitulo,
} from './stylesMeridianos';
import PciDisponibilidade from './PciDisponibilidade';

const FATOR_IMAGEM = 1086 / 720;

const criarPonto = (id, nome, x, y, estagio, lado) => ({
  id,
  nome,
  x: x * FATOR_IMAGEM,
  y: y * FATOR_IMAGEM,
  estagio,
  lado,
});

const CAMINHOS = [
  {
    id: 'absorcao',
    nome: 'Absorção Espiritual',
    cor: '#72C9A2',
    pontos: [
      criarPonto('absorcao-peitoral', 'Peitoral lateral esquerdo', 294, 257, 'primario'),
      criarPonto('absorcao-ombro', 'Ombro esquerdo', 272, 216, 'primario'),
      criarPonto('absorcao-braco', 'Braço superior esquerdo', 244, 277, 'primario'),
      criarPonto('absorcao-antebraco', 'Antebraço esquerdo', 211, 342, 'secundario'),
      criarPonto('absorcao-canal-inferior', 'Canal inferior do antebraço esquerdo', 177, 386, 'secundario'),
      criarPonto('absorcao-pulso', 'Pulso esquerdo', 159, 412, 'secundario'),
      criarPonto('absorcao-palma', 'Palma da mão esquerda', 139, 441, 'secundario'),
    ],
    trilhas: [
      { id: 'absorcao-peitoral', estagio: 'primario', pontoIds: ['absorcao-ombro', 'absorcao-peitoral'] },
      { id: 'absorcao-braco', estagio: 'primario', pontoIds: ['absorcao-ombro', 'absorcao-braco'] },
      {
        id: 'absorcao-antebraco',
        estagio: 'secundario',
        pontoIds: [
          'absorcao-braco',
          'absorcao-antebraco',
          'absorcao-canal-inferior',
          'absorcao-pulso',
          'absorcao-palma',
        ],
      },
    ],
  },
  {
    id: 'circulacao',
    nome: 'Circulação Energética',
    cor: '#75A7D9',
    pontos: [
      criarPonto('circulacao-cabeca', 'Centro energético da cabeça', 360, 57, 'primario'),
      criarPonto('circulacao-pescoco', 'Pescoço', 360, 147, 'primario'),
      criarPonto('circulacao-peito', 'Peito', 360, 192, 'primario'),
      criarPonto('circulacao-abdomen-superior', 'Centro superior do abdômen', 360, 259, 'primario'),
      criarPonto('circulacao-abaixo-dantian', 'Ponto abaixo do Dantian', 360, 394, 'secundario'),
      criarPonto('circulacao-perna-esquerda-1', 'Perna esquerda — coxa superior', 331, 445, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-2', 'Perna esquerda — coxa externa', 315, 480, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-3', 'Perna esquerda — coxa média', 315, 570, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-4', 'Perna esquerda — joelho', 315, 633, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-5', 'Perna esquerda — panturrilha superior', 315, 707, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-6', 'Perna esquerda — panturrilha média', 315, 782, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-7', 'Perna esquerda — tornozelo', 315, 859, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-esquerda-8', 'Perna esquerda — pé', 315, 920, 'secundario', 'esquerdo'),
      criarPonto('circulacao-perna-direita-1', 'Perna direita — coxa superior', 390, 445, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-2', 'Perna direita — coxa externa', 407, 480, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-3', 'Perna direita — coxa média', 407, 570, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-4', 'Perna direita — joelho', 407, 633, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-5', 'Perna direita — panturrilha superior', 407, 707, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-6', 'Perna direita — panturrilha média', 407, 782, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-7', 'Perna direita — tornozelo', 407, 859, 'secundario', 'direito'),
      criarPonto('circulacao-perna-direita-8', 'Perna direita — pé', 407, 920, 'secundario', 'direito'),
    ],
    ancoraDantian: criarPonto('circulacao-dantian-centro', 'Dantian', 360, 327, 'ancora'),
    trilhas: [
      {
        id: 'circulacao-primaria',
        estagio: 'primario',
        pontoIds: [
          'circulacao-cabeca',
          'circulacao-pescoco',
          'circulacao-peito',
          'circulacao-abdomen-superior',
        ],
      },
      {
        id: 'circulacao-perna-esquerda',
        estagio: 'secundario',
        pontoIds: [
          'circulacao-abdomen-superior',
          'circulacao-dantian-centro',
          'circulacao-abaixo-dantian',
          'circulacao-perna-esquerda-1',
          'circulacao-perna-esquerda-2',
          'circulacao-perna-esquerda-3',
          'circulacao-perna-esquerda-4',
          'circulacao-perna-esquerda-5',
          'circulacao-perna-esquerda-6',
          'circulacao-perna-esquerda-7',
          'circulacao-perna-esquerda-8',
        ],
      },
      {
        id: 'circulacao-perna-direita',
        estagio: 'secundario',
        pontoIds: [
          'circulacao-abdomen-superior',
          'circulacao-dantian-centro',
          'circulacao-abaixo-dantian',
          'circulacao-perna-direita-1',
          'circulacao-perna-direita-2',
          'circulacao-perna-direita-3',
          'circulacao-perna-direita-4',
          'circulacao-perna-direita-5',
          'circulacao-perna-direita-6',
          'circulacao-perna-direita-7',
          'circulacao-perna-direita-8',
        ],
      },
    ],
  },
  {
    id: 'distribuicao',
    nome: 'Distribuição Espiritual',
    cor: '#A98BE8',
    pontos: [
      criarPonto('distribuicao-peitoral', 'Peitoral lateral direito', 426, 257, 'primario'),
      criarPonto('distribuicao-ombro', 'Ombro direito', 448, 216, 'primario'),
      criarPonto('distribuicao-braco', 'Braço superior direito', 476, 277, 'primario'),
      criarPonto('distribuicao-antebraco', 'Antebraço direito', 509, 342, 'secundario'),
      criarPonto('distribuicao-canal-inferior', 'Canal inferior do antebraço direito', 543, 386, 'secundario'),
      criarPonto('distribuicao-pulso', 'Pulso direito', 561, 412, 'secundario'),
      criarPonto('distribuicao-palma', 'Palma da mão direita', 581, 441, 'secundario'),
    ],
    trilhas: [
      { id: 'distribuicao-peitoral', estagio: 'primario', pontoIds: ['distribuicao-ombro', 'distribuicao-peitoral'] },
      { id: 'distribuicao-braco', estagio: 'primario', pontoIds: ['distribuicao-ombro', 'distribuicao-braco'] },
      {
        id: 'distribuicao-antebraco',
        estagio: 'secundario',
        pontoIds: [
          'distribuicao-braco',
          'distribuicao-antebraco',
          'distribuicao-canal-inferior',
          'distribuicao-pulso',
          'distribuicao-palma',
        ],
      },
    ],
  },
].map(caminho => ({
  ...caminho,
  pontos: caminho.pontos.map((ponto, indice) => ({
    ...ponto,
    nivel: indice + 1,
  })),
}));

const METADADOS_EFEITOS = {
  expCultivo: {
    nome: 'EXP de Cultivo',
    descricao: 'Benefício consultivo; não altera automaticamente a EXP recebida.',
    cor: '#72C9A2',
    Icon: AutoAwesomeIcon,
  },
  recuperacaoEnergia: {
    nome: 'Recuperação de Energia',
    descricao: 'Benefício consultivo; não altera automaticamente a recuperação.',
    cor: '#75A7D9',
    Icon: WavesIcon,
  },
  consumoEnergia: {
    nome: 'Consumo de Energia',
    descricao: 'Benefício consultivo; não altera automaticamente o consumo.',
    cor: '#75A7D9',
    Icon: BoltIcon,
  },
  energia: {
    nome: 'Energia Máxima',
    descricao: 'Aumenta automaticamente o máximo de Energia da ficha.',
    cor: '#72C9A2',
    Icon: BoltIcon,
  },
  fadiga: {
    nome: 'Fadiga Máxima',
    descricao: 'Aumenta automaticamente o máximo de Fadiga da ficha.',
    cor: '#75A7D9',
    Icon: RouteIcon,
  },
  ataque: {
    nome: 'Ataque',
    descricao: 'Aumenta automaticamente o valor de Ataque.',
    cor: '#A98BE8',
    Icon: AccountTreeRoundedIcon,
  },
  reacao: {
    nome: 'Reação',
    descricao: 'Aumenta automaticamente o valor de Reação.',
    cor: '#75A7D9',
    Icon: RouteIcon,
  },
  evasao: {
    nome: 'Evasão',
    descricao: 'Aumenta automaticamente o valor de Evasão.',
    cor: '#75A7D9',
    Icon: RouteIcon,
  },
  precisao: {
    nome: 'Precisão',
    descricao: 'Aumenta automaticamente o valor de Precisão.',
    cor: '#A98BE8',
    Icon: AccountTreeRoundedIcon,
  },
  prontidao: {
    nome: 'Prontidão',
    descricao: 'Aumenta automaticamente o valor de Prontidão.',
    cor: '#A98BE8',
    Icon: RouteIcon,
  },
};

const MARCOS = [
  {
    id: 'absorcao-celestial',
    chaveDesbloqueio: 'absorcaoCelestial',
    requisitoCurto: '7/7',
    requisito: '7/7 aprimoramentos de Absorção Espiritual',
    nome: 'Absorção Celestial',
    descricao: 'O caminho de Absorção Espiritual conclui-se e permite aspirar o Qi do ambiente.',
    habilidade: 'Respiração Celestial',
    efeito:
      'Uma vez por combate, o cultivador pode utilizar uma ação para absorver a energia espiritual do ambiente e recuperar 20% de sua Energia Máxima.',
    uso: 'Uma vez por combate',
    cor: '#72C9A2',
    Icon: WavesIcon,
  },
  {
    id: 'circulacao-perfeita',
    chaveDesbloqueio: 'circulacaoPerfeita',
    requisitoCurto: '21/21',
    requisito: '21/21 aprimoramentos de Circulação Energética',
    nome: 'Circulação Perfeita',
    descricao: 'O Qi percorre os meridianos com maior continuidade e menor desperdício.',
    habilidade: 'Fluxo Ininterrupto',
    efeito:
      'Uma vez por combate, durante três rodadas, o cultivador pode ignorar os efeitos de condições que impeçam ou prejudiquem a circulação de sua Energia.',
    uso: 'Uma vez por combate • 3 rodadas',
    cor: '#75A7D9',
    Icon: RouteIcon,
  },
  {
    id: 'liberacao-suprema',
    chaveDesbloqueio: 'liberacaoSuprema',
    requisitoCurto: '7/7',
    requisito: '7/7 aprimoramentos de Distribuição Espiritual',
    nome: 'Liberação Suprema',
    descricao: 'A energia espiritual pode ser concentrada para potencializar uma técnica.',
    habilidade: 'Sobrecarga Espiritual',
    efeito:
      'Uma vez por combate, o cultivador pode potencializar uma técnica energética, aumentando seu dano final em 25%, sem aumentar seu custo de Energia.',
    uso: 'Uma vez por combate',
    cor: '#A98BE8',
    Icon: BoltIcon,
  },
  {
    id: 'meridianos-divinos',
    chaveDesbloqueio: 'meridianosDivinos',
    requisitoCurto: '35/35',
    requisito: '35/35 aprimoramentos gerais dos Meridianos',
    nome: 'Meridianos Divinos',
    descricao: 'Os três caminhos convergem em uma circulação celeste completa.',
    habilidade: 'Grande Circulação Celestial',
    efeito:
      'Uma vez por descanso longo, durante três rodadas, todas as técnicas do cultivador consomem metade da Energia que normalmente consumiriam, sem acumular com outras reduções de consumo.',
    uso: 'Uma vez por descanso longo • 3 rodadas',
    cor: '#E5C578',
    Icon: AutoAwesomeIcon,
    supremo: true,
  },
];
const ANGULOS_EMBLEMA_MARCOS = Array.from({ length: 8 }, (_, indice) => indice * 45);

const EmblemaMarco = ({ supremo = false }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    {supremo ? (
      <>
        <circle className="meridianos-marco-orbita meridianos-marco-orbita-externa" cx="50" cy="50" r="46" />
        <circle className="meridianos-marco-orbita meridianos-marco-orbita-interna" cx="50" cy="50" r="34" />
        <circle className="meridianos-marco-orbita meridianos-marco-orbita-divina" cx="50" cy="50" r="20" />
        <g className="meridianos-marco-uniao">
          {[0, 120, 240].map(angulo => (
            <g key={angulo} transform={`rotate(${angulo} 50 50)`}>
              <path d="M50 50 C27 45 27 21 50 10 C73 21 73 45 50 50" />
              <circle className="meridianos-marco-no" cx="50" cy="10" r="2.7" />
            </g>
          ))}
        </g>
        <path
          className="meridianos-marco-uniao-centro"
          d="M50 38 L53 46 L62 50 L53 54 L50 62 L47 54 L38 50 L47 46 Z"
        />
        <circle className="meridianos-marco-nucleo-aura" cx="50" cy="50" r="12" />
      </>
    ) : (
      <>
        <circle
          className="meridianos-marco-orbita meridianos-marco-orbita-externa"
          cx="50"
          cy="50"
          r="45"
        />
        <circle
          className="meridianos-marco-orbita meridianos-marco-orbita-interna"
          cx="50"
          cy="50"
          r="31"
        />
        <g className="meridianos-marco-fluxos">
          {ANGULOS_EMBLEMA_MARCOS.map(angulo => (
            <g key={angulo} transform={`rotate(${angulo} 50 50)`}>
              <path d="M50 50 C35 45 29 30 50 9" />
              <circle className="meridianos-marco-no" cx="50" cy="9" r="2.6" />
            </g>
          ))}
        </g>
        <circle className="meridianos-marco-nucleo-aura" cx="50" cy="50" r="11" />
        <circle className="meridianos-marco-nucleo" cx="50" cy="50" r="7" />
      </>
    )}
  </svg>
);
EmblemaMarco.propTypes = {
  supremo: PropTypes.bool,
};

const montarTrilha = pontos =>
  pontos.reduce((path, ponto, indice) => {
    if (indice === 0) return `M ${ponto.x} ${ponto.y}`;

    const anterior = pontos[indice - 1];
    const anteriorAnterior = pontos[Math.max(0, indice - 2)];
    const seguinte = pontos[Math.min(pontos.length - 1, indice + 1)];
    const controle1 = {
      x: anterior.x + (ponto.x - anteriorAnterior.x) / 6,
      y: anterior.y + (ponto.y - anteriorAnterior.y) / 6,
    };
    const controle2 = {
      x: ponto.x - (seguinte.x - anterior.x) / 6,
      y: ponto.y - (seguinte.y - anterior.y) / 6,
    };

    return `${path} C ${controle1.x} ${controle1.y} ${controle2.x} ${controle2.y} ${ponto.x} ${ponto.y}`;
  }, '');

const formatarBeneficio = beneficio => {
  const sinal = beneficio.valor < 0 ? '−' : '+';
  const valor = Math.abs(beneficio.valor).toLocaleString('pt-BR', {
    maximumFractionDigits: 2,
  });
  return `${sinal}${valor}${beneficio.percentual ? '%' : ''} ${beneficio.nome}`;
};

const montarEfeitosAdquiridos = meridianos => {
  const efeitos = new Map();

  CAMINHOS.forEach(caminho => {
    BONUS_NIVEIS_MERIDIANOS[caminho.id]
      .slice(0, meridianos[caminho.id])
      .flat()
      .forEach(beneficio => {
        const existente = efeitos.get(beneficio.id);
        if (existente) {
          existente.valor += beneficio.valor;
        } else {
          efeitos.set(beneficio.id, { ...beneficio });
        }
      });
  });

  const desbloqueios = calcularDesbloqueiosMarcosMeridianos({ meridianos });
  MARCOS.filter(marco => desbloqueios[marco.chaveDesbloqueio]).forEach(marco => {
    efeitos.set(`marco-${marco.id}`, {
      id: `marco-${marco.id}`,
      nome: marco.habilidade,
      texto: `Passiva manual • Utilização manual • ${marco.uso}`,
      descricao: marco.efeito,
      cor: marco.cor,
      Icon: marco.Icon,
    });
  });

  return Array.from(efeitos.entries()).map(([id, efeito]) => {
    const metadados = METADADOS_EFEITOS[id];
    return {
      ...efeito,
      ...(metadados ?? {}),
      texto: efeito.texto ?? formatarBeneficio(efeito),
    };
  });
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
  const statusMaximosAnteriores = projetado.statusMaximos ?? {};

  return {
    ...patchNivel,
    atributosTotais: primariosTotais,
    secundariosTotais,
    powerCombat: calcularPowerCombat(primariosTotais, secundariosTotais),
    statusMaximos: {
      ...statusMaximosAnteriores,
      ...statusMaximosCalculados,
      ...(Object.hasOwn(statusMaximosAnteriores, 'saude') ||
      Object.hasOwn(projetado.status ?? {}, 'saude')
        ? { saude: statusMaximosCalculados.hp }
        : {}),
    },
  };
};

const Meridianos = ({ personagem, onSave }) => {
  const [selecionado, setSelecionado] = useState(CAMINHOS[0].id);
  const [pontoSelecionado, setPontoSelecionado] = useState(CAMINHOS[0].pontos[0].id);
  const [marcoSelecionado, setMarcoSelecionado] = useState(null);
  const aprimoramentoPendenteRef = useRef(false);
  const { executar, salvando } = useSaving();
  const podeConsumirPci = Boolean(resolverOrigemProximoPci(personagem, 'meridianos'));
  const meridianos = lerMeridianos(personagem);
  const caminho =
    CAMINHOS.find(item => item.id === selecionado) ?? CAMINHOS[0];
  const nivelDoCaminho = meridianos[caminho.id];
  const nivelMaximoCaminho = NIVEIS_MAXIMOS_MERIDIANOS[caminho.id];
  const ponto =
    caminho.pontos.find(item => item.id === pontoSelecionado) ??
    caminho.pontos[Math.min(nivelDoCaminho, nivelMaximoCaminho - 1)];
  const beneficiosDoPonto =
    BONUS_NIVEIS_MERIDIANOS[caminho.id][ponto.nivel - 1] ?? [];
  const progressoTotal = contarMeridianos(meridianos);
  const desbloqueiosMarcos = calcularDesbloqueiosMarcosMeridianos({ meridianos });
  const pontosAtivos = CAMINHOS.reduce(
    (total, caminhoItem) =>
      total +
      caminhoItem.pontos.filter(
        pontoItem => meridianos[caminhoItem.id] >= pontoItem.nivel,
      ).length,
    0,
  );
  const efeitosAdquiridos = montarEfeitosAdquiridos(meridianos);
  const marcoAtivo = MARCOS.find(marco => marco.id === marcoSelecionado);
  const marcoAtivoDesbloqueado = marcoAtivo
    ? desbloqueiosMarcos[marcoAtivo.chaveDesbloqueio]
    : false;
  const pontoAprimorado = ponto.nivel <= nivelDoCaminho;
  const pontoDisponivel = ponto.nivel === nivelDoCaminho + 1;
  const podeAprimorar =
    pontoDisponivel &&
    podeConsumirPci &&
    progressoTotal < PROGRESSO_MAXIMO_MERIDIANOS &&
    !salvando &&
    !aprimoramentoPendenteRef.current;
  const estadoSelecionado = pontoAprimorado
    ? 'Aprimorado'
    : pontoDisponivel
      ? 'Disponível'
      : 'Bloqueado';

  const handleAprimorar = useCallback(async () => {
    if (aprimoramentoPendenteRef.current) return undefined;
    const aprimoramento = prepararAprimoramentoMeridiano(personagem, caminho.id);
    if (!aprimoramento) return undefined;

    aprimoramentoPendenteRef.current = true;
    try {
      const patch = calcularPatchDerivadoAprimoramento(
        personagem,
        aprimoramento.patch,
      );
      let salvouComSucesso = false;
      const resultado = await executar(async () => {
        const resultadoSalvar = await onSave(patch, { base: aprimoramento.base });
        salvouComSucesso = true;
        return resultadoSalvar;
      });

      if (!salvouComSucesso) return resultado;

      const nivelAtualizado = aprimoramento.patch.meridianos[caminho.id];
      const indiceProximoPonto = Math.min(nivelAtualizado, nivelMaximoCaminho - 1);
      setSelecionado(caminho.id);
      setPontoSelecionado(caminho.pontos[indiceProximoPonto].id);
      return resultado;
    } finally {
      aprimoramentoPendenteRef.current = false;
    }
  }, [
    caminho.id,
    caminho.pontos,
    executar,
    nivelMaximoCaminho,
    onSave,
    personagem,
  ]);

  const selecionarPonto = (caminhoItem, pontoItem) => {
    setSelecionado(caminhoItem.id);
    setPontoSelecionado(pontoItem.id);
  };

  return (
    <MeridianosPainel>
      <MeridianosCabecalho>
        <div>
          <MeridianosTitulo>
            <AccountTreeRoundedIcon fontSize="small" />
            Meridianos
          </MeridianosTitulo>
          <p>
            Conduza o Qi através da rede corporal de meridianos e desbloqueie caminhos de
            absorção, circulação e distribuição espiritual.
          </p>
        </div>
        <PciDisponibilidade personagem={personagem} sistema="meridianos" />
      </MeridianosCabecalho>

      <MeridianosContador>
        {CAMINHOS.map(caminhoItem => {
          const nivel = meridianos[caminhoItem.id];
          const maximo = NIVEIS_MAXIMOS_MERIDIANOS[caminhoItem.id];
          return (
            <div className="meridianos-indicador" key={caminhoItem.id}>
              <div>
                <span>{caminhoItem.nome}</span>
                <strong>
                  {nivel}/{maximo}
                </strong>
              </div>
              <MeridianosProgresso
                role="progressbar"
                aria-label={`${caminhoItem.nome}: ${nivel} de ${maximo}`}
                aria-valuemin={0}
                aria-valuemax={maximo}
                aria-valuenow={nivel}
              >
                <i style={{ width: `${(nivel / maximo) * 100}%` }} />
              </MeridianosProgresso>
            </div>
          );
        })}
        <div className="meridianos-indicador">
            <div>
              <span>Pontos da Rede Ativos</span>
              <strong>
                {pontosAtivos}/{PROGRESSO_MAXIMO_MERIDIANOS}
              </strong>
            </div>
            <MeridianosProgresso
              role="progressbar"
              aria-label={`Pontos da Rede Ativos: ${pontosAtivos} de ${PROGRESSO_MAXIMO_MERIDIANOS}`}
              aria-valuemin={0}
              aria-valuemax={PROGRESSO_MAXIMO_MERIDIANOS}
              aria-valuenow={pontosAtivos}
            >
              <i
                style={{
                  width: `${(pontosAtivos / PROGRESSO_MAXIMO_MERIDIANOS) * 100}%`,
                }}
              />
            </MeridianosProgresso>
          </div>
      </MeridianosContador>

      <MeridianosGrade>
        <MeridianosLista aria-label="Seleção dos meridianos">
          {CAMINHOS.map(caminhoItem => {
            const nivel = meridianos[caminhoItem.id];
            const maximo = NIVEIS_MAXIMOS_MERIDIANOS[caminhoItem.id];
            const proximoNivel = BONUS_NIVEIS_MERIDIANOS[caminhoItem.id][nivel];
            const pontoProximo = caminhoItem.pontos[Math.min(nivel, maximo - 1)];
            const Icon = nivel === maximo
              ? CheckCircleRoundedIcon
              : RadioButtonCheckedRoundedIcon;

            return (
              <MeridianosCamada
                key={caminhoItem.id}
                type="button"
                $cor={caminhoItem.cor}
                $selecionada={selecionado === caminhoItem.id}
                $aprimorada={nivel > 0}
                $bloqueada={false}
                aria-label={`${caminhoItem.nome}: ${nivel}/${maximo}`}
                aria-pressed={selecionado === caminhoItem.id}
                onClick={() => selecionarPonto(caminhoItem, pontoProximo)}
              >
                <Icon fontSize="small" />
                <span>
                  <small>
                    {nivel}/{maximo} aprimoramentos
                  </small>
                  <strong>{caminhoItem.nome}</strong>
                  <small>
                    {nivel === maximo
                      ? 'Caminho completo'
                      : `Próximo: ${proximoNivel.map(formatarBeneficio).join(' · ')}`}
                  </small>
                </span>
              </MeridianosCamada>
            );
          })}
        </MeridianosLista>

        <MeridianosNucleo>
          <svg
            viewBox="0 0 1086 1448"
            role="img"
            aria-label="Rede energética dos meridianos"
            className="meridianos-svg"
          >
            <defs>
              <filter id="meridianos-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>

            <image
              href={meridianosCorpoImage}
              x="0"
              y="0"
              width="1086"
              height="1448"
              preserveAspectRatio="xMidYMid meet"
              className="meridianos-imagem"
              aria-hidden="true"
            />
            {CAMINHOS.map(caminhoItem => {
              const nivelCaminho = meridianos[caminhoItem.id];
              const pontosPorId = new Map(
                [
                  ...caminhoItem.pontos,
                  ...(caminhoItem.ancoraDantian ? [caminhoItem.ancoraDantian] : []),
                ].map(ponto => [ponto.id, ponto]),
              );

              return (
                <g key={caminhoItem.id} data-caminho={caminhoItem.id}>
                  {caminhoItem.trilhas.map((trilha, indiceTrilha) => {
                    const pontosDaTrilha = trilha.pontoIds.map(id => pontosPorId.get(id));
                    const pontosAprimorados = pontosDaTrilha.filter(
                      pontoItem => !pontoItem.nivel || pontoItem.nivel <= nivelCaminho,
                    );
                    const caminhoSvg = montarTrilha(
                      pontosDaTrilha,
                    );
                    const caminhoAprimoradoSvg =
                      pontosAprimorados.length > 1
                        ? montarTrilha(pontosAprimorados)
                        : null;

                    return (
                      <g key={trilha.id}>
                        <path
                          d={caminhoSvg}
                          className="meridianos-trilha"
                          stroke={caminhoItem.cor}
                          color={caminhoItem.cor}
                          data-state="locked"
                          data-estagio={trilha.estagio}
                          data-trilha={trilha.id}
                        />
                        {caminhoAprimoradoSvg && (
                          <path
                            d={caminhoAprimoradoSvg}
                            className="meridianos-trilha-luz"
                            stroke={caminhoItem.cor}
                            color={caminhoItem.cor}
                            data-state="unlocked"
                            data-trilha={trilha.id}
                          />
                        )}
                        {caminhoAprimoradoSvg && (
                          <circle
                            r="8"
                            fill="#FFE9B1"
                            className="meridianos-particula"
                          >
                            <animateMotion
                              dur={`${4 + CAMINHOS.indexOf(caminhoItem) + indiceTrilha}s`}
                              repeatCount="indefinite"
                              path={caminhoAprimoradoSvg}
                            />
                          </circle>
                        )}
                      </g>
                    );
                  })}

                  {caminhoItem.pontos.map(ponto => {
                    const aprimorado = nivelCaminho >= ponto.nivel;
                    const disponivel = ponto.nivel === nivelCaminho + 1;
                    const pontoAtivo = pontoSelecionado === ponto.id;
                    const estado = aprimorado
                      ? 'aprimorado'
                      : !disponivel
                        ? 'bloqueado'
                        : 'disponível';

                    return (
                      <g
                        key={ponto.id}
                        className="meridianos-no"
                        role="button"
                        tabIndex={0}
                        aria-label={`Selecionar ${ponto.nome} — nível ${ponto.nivel}: ${estado}`}
                        aria-pressed={pontoAtivo}
                        onClick={() => {
                          selecionarPonto(caminhoItem, ponto);
                        }}
                        onKeyDown={event => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            selecionarPonto(caminhoItem, ponto);
                          }
                        }}
                        data-state={
                          aprimorado ? 'unlocked' : disponivel ? 'available' : 'locked'
                        }
                        data-estagio={ponto.estagio}
                        data-nivel={ponto.nivel}
                        data-ponto={ponto.id}
                      >
                        <circle
                          cx={ponto.x}
                          cy={ponto.y}
                          r="36"
                          className="meridianos-area-toque"
                        />
                        {pontoAtivo && (
                          <circle
                            cx={ponto.x}
                            cy={ponto.y}
                            r="31"
                            fill="none"
                            stroke={caminhoItem.cor}
                            className="meridianos-no-selecionado"
                          />
                        )}
                        <circle
                          cx={ponto.x}
                          cy={ponto.y}
                          r={aprimorado ? 19 : 14}
                          fill={aprimorado ? caminhoItem.cor : '#100D19'}
                          stroke={caminhoItem.cor}
                          strokeWidth={aprimorado ? 5 : 3}
                          className="meridianos-no-aura"
                        />
                        <circle
                          cx={ponto.x}
                          cy={ponto.y}
                          r="6"
                          fill="#FFE9B1"
                          opacity={aprimorado ? 1 : 0.55}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            <circle
              cx="545"
              cy="493"
              r="52"
              fill="#E5C578"
              opacity="0.17"
              filter="url(#meridianos-glow)"
              className="meridianos-nucleo-aura"
            />
            <circle cx="545" cy="493" r="24" fill="#FFE9B1" className="meridianos-nucleo" />
            <path
              d="M545 475 L551 487 L563 493 L551 499 L545 511 L539 499 L527 493 L539 487 Z"
              fill="#FFF9DF"
            />

          </svg>
          <span>Mapa corporal dos 35 pontos energéticos</span>
        </MeridianosNucleo>

        <MeridianosDetalhes $cor={caminho.cor}>
          <div className="meridianos-detalhe-caminho">{caminho.nome}</div>
          <h3>
            Nível {ponto.nivel}: {ponto.nome}
          </h3>
          <p>
            Aprimoramento sequencial do caminho {caminho.nome}.
          </p>
          <dl>
            <div>
              <dt>Caminho</dt>
              <dd>{caminho.nome}</dd>
            </div>
            <div>
              <dt>Nível do aprimoramento</dt>
              <dd>
                {ponto.nivel}/{nivelMaximoCaminho}
              </dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{estadoSelecionado}</dd>
            </div>
            <div>
              <dt>Progresso do caminho</dt>
              <dd>
                {nivelDoCaminho}/{nivelMaximoCaminho}
              </dd>
            </div>
            <div>
              <dt>Pontos energéticos no caminho</dt>
              <dd>{caminho.pontos.length}</dd>
            </div>
          </dl>
          <div className="meridianos-beneficio">
            <strong>Benefícios deste nível</strong>
            {beneficiosDoPonto.length > 0 ? (
              <ul>
                {beneficiosDoPonto.map((beneficio, indice) => (
                  <li key={`${beneficio.id}-${indice}`}>
                    {formatarBeneficio(beneficio)}
                    {beneficio.tipo === 'consultivo' && ' (consultivo)'}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Este nível não possui benefícios configurados.</p>
            )}
          </div>
          <button type="button" disabled={!podeAprimorar} onClick={handleAprimorar}>
            {pontoAprimorado
              ? 'Aprimoramento adquirido'
              : !pontoDisponivel
                ? 'Aprimore os níveis anteriores'
                : !podeConsumirPci
                  ? 'PCI insuficiente'
                  : 'Aprimorar • 1 PCI'}
          </button>
        </MeridianosDetalhes>
      </MeridianosGrade>

      <MeridianosNotaRede>
        Os 35 pontos energéticos correspondem aos 35 aprimoramentos sequenciais: 7 de
        Absorção Espiritual, 21 de Circulação Energética e 7 de Distribuição Espiritual.
        Cada aprimoramento ilumina seu ponto corporal e custa 1 PCI.
      </MeridianosNotaRede>

      <MeridianosMarcos>
        <MeridianosMarcosCabecalho>
          <h3>
            <AutoAwesomeIcon fontSize="small" />
            Marcos dos Meridianos
          </h3>
          <span>
            {progressoTotal}/{PROGRESSO_MAXIMO_MERIDIANOS} aprimoramentos
          </span>
        </MeridianosMarcosCabecalho>
        <MeridianosMarcosGrade>
          {MARCOS.map(marco => {
            const desbloqueado = desbloqueiosMarcos[marco.chaveDesbloqueio];
            const selecionadoMarco = marcoSelecionado === marco.id;
            const IconeEstado = desbloqueado ? CheckCircleRoundedIcon : LockRoundedIcon;

            return (
              <MeridianosMarcoCard
                key={marco.id}
                type="button"
                $cor={marco.cor}
                $desbloqueado={desbloqueado}
                $selecionado={selecionadoMarco}
                data-desbloqueado={desbloqueado}
                data-selecionado={selecionadoMarco}
                aria-label={`${marco.nome}: ${desbloqueado ? 'desbloqueado' : 'bloqueado'}, marco ${marco.requisitoCurto}`}
                aria-pressed={selecionadoMarco}
                aria-expanded={selecionadoMarco}
                aria-controls={selecionadoMarco ? 'meridianos-marco-detalhes' : undefined}
                onClick={() =>
                  setMarcoSelecionado(atual => (atual === marco.id ? null : marco.id))
                }
              >
                <span className="meridianos-marco-topo">
                  <span className="meridianos-marco-emblema">
                    <EmblemaMarco supremo={marco.supremo} />
                  </span>
                  <IconeEstado className="meridianos-marco-indicador" />
                </span>
                <small>
                  {marco.requisitoCurto}
                </small>
                <strong className="meridianos-marco-nome">{marco.nome}</strong>
                <span className="meridianos-marco-estado">
                  {desbloqueado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
              </MeridianosMarcoCard>
            );
          })}
        </MeridianosMarcosGrade>
        {marcoAtivo && (
          <MeridianosMarcoDetalhes
            id="meridianos-marco-detalhes"
            $cor={marcoAtivo.cor}
            role="region"
            aria-label={`${marcoAtivo.nome}: descrição e habilidade passiva`}
          >
            <div className="meridianos-marco-detalhe-cabecalho">
              <span className="meridianos-marco-emblema meridianos-marco-emblema-detalhe">
                <EmblemaMarco supremo={marcoAtivo.supremo} />
              </span>
              <div className="meridianos-marco-detalhe-identidade">
                <strong className="meridianos-marco-progresso">
                  {marcoAtivo.requisitoCurto}
                </strong>
                <h4>{marcoAtivo.nome}</h4>
                <span className="meridianos-marco-estado-detalhe">
                  {marcoAtivoDesbloqueado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
              </div>
            </div>
            <p className="meridianos-marco-descricao">{marcoAtivo.descricao}</p>
            <p className="meridianos-marco-requisito">
              <strong>Requisito:</strong> {marcoAtivo.requisito}. Estado atual:{' '}
              {marcoAtivoDesbloqueado ? 'desbloqueado' : 'bloqueado'}.
            </p>
            <div className="meridianos-marco-habilidade">
              <strong>
                <marcoAtivo.Icon fontSize="small" />
                {marcoAtivo.habilidade}
              </strong>
              <p>{marcoAtivo.efeito}</p>
              <small>Desbloqueio automático • Utilização manual • {marcoAtivo.uso}</small>
            </div>
          </MeridianosMarcoDetalhes>
        )}
      </MeridianosMarcos>

      <MeridianosEfeitos>
        <summary>
          <AutoAwesomeIcon fontSize="small" />
          <strong>Efeitos Adquiridos dos Meridianos</strong>
          <span
            aria-label={`${efeitosAdquiridos.length} ${
              efeitosAdquiridos.length === 1 ? 'efeito adquirido' : 'efeitos adquiridos'
            }`}
          >
            {efeitosAdquiridos.length}
          </span>
        </summary>
        <MeridianosEfeitosConteudo>
          <p>Benefícios automáticos dos aprimoramentos e habilidades manuais dos marcos.</p>
          {efeitosAdquiridos.length > 0 ? (
            <MeridianosEfeitosLista
              data-rolavel={efeitosAdquiridos.length > 6}
              role="list"
              aria-label="Benefícios adquiridos dos Meridianos"
            >
              {efeitosAdquiridos.map(({ id, texto, nome, descricao, cor, Icon }) => (
                <MeridianosEfeitoItem key={id} $cor={cor} role="listitem">
                  <Icon fontSize="small" />
                  <span>
                    <strong>{nome}</strong>
                    <small>{texto}</small>
                    <small>{descricao}</small>
                  </span>
                </MeridianosEfeitoItem>
              ))}
            </MeridianosEfeitosLista>
          ) : (
            <small className="meridianos-efeitos-vazio">
              Nenhum efeito adquirido. Aprimore um nível para desbloquear benefícios.
            </small>
          )}
        </MeridianosEfeitosConteudo>
      </MeridianosEfeitos>

      <MeridianosCamadas>
        <span>
          {progressoTotal}/{PROGRESSO_MAXIMO_MERIDIANOS} aprimoramentos reais
        </span>
      </MeridianosCamadas>
    </MeridianosPainel>
  );
};

Meridianos.propTypes = {
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default Meridianos;
