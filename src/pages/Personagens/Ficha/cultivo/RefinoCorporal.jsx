import React, { useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import RouteIcon from '@mui/icons-material/Route';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import refinoCorporalImage from 'pages/Personagens/Ficha/assets/refino-corporal.webp';
import { useSaving } from 'context/SavingContext';
import {
  calcularBonusCultivoTotal,
  calcularPowerCombat,
  calcularPrimariosTotais,
  calcularSecundarios,
  calcularStatusMaximos,
} from 'common/utils/formulas';
import {
  BONUS_NIVEIS_REFINO_CORPORAL,
  calcularBonusRefinoCorporal,
  contarRefinamentosCorporais,
  estruturaFoiRefinada,
  prepararConsumoPci,
  resolverOrigemProximoPci,
  lerNivelRefinamentoCorporal,
  lerRefinamentosCorporais,
  MARCOS_REFINO_CORPORAL,
  NIVEL_MAXIMO_REFINO_CORPORAL,
  PROGRESSO_MAXIMO_REFINO_CORPORAL,
} from 'common/utils/corpoImortal';

import MarcoDetalheCabecalho from './MarcoDetalheCabecalho';
import PciDisponibilidade from './PciDisponibilidade';
import {
  RefinoCabecalho,
  RefinoContador,
  RefinoEfeitoPassivo,
  RefinoEfeitosLista,
  RefinoEfeitosPassivos,
  RefinoEstruturaCard,
  RefinoEstruturas,
  RefinoFigura,
  RefinoFiguraStage,
  RefinoGrade,
  RefinoInfo,
  RefinoMarcos,
  RefinoMarco,
  RefinoMarcoDetalhes,
  RefinoPainel,
  RefinoTitulo,
} from './stylesRefinoCorporal';

const ESTRUTURAS = [
  {
    id: 'pele',
    nome: 'Pele',
    descricao: 'A camada externa do corpo, temperada para ampliar sua Defesa.',
    especialidade: 'Defesa',
    cor: '#e8cb85',
    Icon: ShieldOutlinedIcon,
    ponto: { x: 69, y: 35 },
    guia: { cotovelo: [78, 40], texto: [85, 40], ancora: 'start' },
  },
  {
    id: 'musculos',
    nome: 'Músculos',
    descricao: 'Fibras temperadas para ampliar diretamente a Força.',
    especialidade: 'Força',
    cor: '#e98972',
    Icon: FitnessCenterIcon,
    ponto: { x: 33, y: 45 },
    guia: { cotovelo: [23, 45], texto: [17, 45], ancora: 'end' },
  },
  {
    id: 'ossos',
    nome: 'Ossos',
    descricao: 'A estrutura interna reforçada para ampliar a Vitalidade.',
    especialidade: 'Vitalidade',
    cor: '#b7c5d8',
    Icon: ArchitectureIcon,
    ponto: { x: 41, y: 80 },
    guia: { cotovelo: [40, 80], texto: [15, 90], ancora: 'end' },
  },
  {
    id: 'tendoes',
    nome: 'Tendões',
    descricao: 'Conexões flexíveis que ampliam diretamente a Agilidade.',
    especialidade: 'Agilidade',
    cor: '#72c9bd',
    Icon: RouteIcon,
    ponto: { x: 62, y: 108 },
    guia: { cotovelo: [78, 108], texto: [84, 106], ancora: 'start' },
  },
  {
    id: 'orgaos',
    nome: 'Órgãos',
    descricao: 'O centro das funções vitais, fortalecido para ampliar a Fadiga Máxima.',
    especialidade: 'Fadiga Máxima',
    cor: '#9acb85',
    Icon: BloodtypeIcon,
    ponto: { x: 50, y: 50 },
    guia: { cotovelo: [25, 50], texto: [18, 50], ancora: 'end' },
  },
  {
    id: 'sangue',
    nome: 'Sangue',
    descricao: 'A corrente vital refinada para ampliar a Saúde Máxima.',
    especialidade: 'Saúde Máxima',
    cor: '#e45d70',
    Icon: FavoriteBorderIcon,
    ponto: { x: 55, y: 40 },
    guia: { cotovelo: [74, 27], texto: [80, 25], ancora: 'start' },
  },
];

const VISUAIS_MARCOS = [
  { cor: '#bd8b55', Icon: ShieldOutlinedIcon },
  { cor: '#ab86e8', Icon: AutoAwesomeIcon },
  { cor: '#e8cb85', Icon: WorkspacePremiumIcon },
];
const MARCOS = MARCOS_REFINO_CORPORAL.map((marco, indice) => ({
  ...marco,
  ...VISUAIS_MARCOS[indice],
}));

const ROTULOS_ATRIBUTOS_REFINO = {
  forca: 'Força',
  vitalidade: 'Vitalidade',
  agilidade: 'Agilidade',
  defesa: 'Defesa',
  hp: 'Saúde Máxima',
  fadiga: 'Fadiga Máxima',
};

const construirPontosGuia = (ponto, guia) => {
  const [cotoveloX, cotoveloY] = guia.cotovelo;
  const margemRotulo = guia.ancora === 'start' ? -0.65 : 0.65;
  const fimX = guia.texto[0] + margemRotulo;

  return `${ponto.x},${ponto.y} ${cotoveloX},${cotoveloY} ${fimX},${guia.texto[1]}`;
};

const montarEfeitosAdquiridos = (refinamentos, progressoTotal) => {
  const bonus = calcularBonusRefinoCorporal(refinamentos);
  const bonusEstruturas = ESTRUTURAS.flatMap(estrutura => {
    const { grupo, atributo, nome } = BONUS_NIVEIS_REFINO_CORPORAL[estrutura.id];
    const valor = bonus[grupo][atributo];
    return valor > 0
      ? [
          {
            chave: estrutura.id,
            nome: estrutura.nome,
            texto: `+${valor} ${nome}`,
            cor: estrutura.cor,
            Icon: estrutura.Icon,
          },
        ]
      : [];
  });
  const bonusMarcos = Object.entries(bonus.percentuais).flatMap(([grupo, atributos]) =>
    Object.entries(atributos)
      .filter(([, percentual]) => percentual > 0)
      .map(([atributo, percentual]) => ({
        chave: `marcos-${grupo}-${atributo}`,
        nome: ROTULOS_ATRIBUTOS_REFINO[atributo],
        texto: `+${Math.round(percentual * 100)}%`,
        cor: '#e8cb85',
        Icon: AutoAwesomeIcon,
      })),
  );

  return progressoTotal > 0 ? [...bonusEstruturas, ...bonusMarcos] : [];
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

const RefinoCorporal = ({ personagem, onSave }) => {
  const [estruturaSelecionada, setEstruturaSelecionada] = useState(ESTRUTURAS[0].id);
  const [marcoSelecionado, setMarcoSelecionado] = useState(null);
  const { executar, salvando } = useSaving();
  const estrutura = ESTRUTURAS.find(item => item.id === estruturaSelecionada);
  const EstruturaIcon = estrutura.Icon;
  const podeConsumirPci = Boolean(resolverOrigemProximoPci(personagem, 'refinoCorporal'));
  const refinamentos = lerRefinamentosCorporais(personagem);
  const progressoTotal = contarRefinamentosCorporais(refinamentos);
  const efeitosAdquiridos = montarEfeitosAdquiridos(refinamentos, progressoTotal);
  const nivelEstrutura = lerNivelRefinamentoCorporal(refinamentos[estruturaSelecionada]);
  const estruturaNoMaximo = nivelEstrutura >= NIVEL_MAXIMO_REFINO_CORPORAL;
  const bonusDaEstrutura = BONUS_NIVEIS_REFINO_CORPORAL[estruturaSelecionada];
  const bonusEstruturaAcumulado = bonusDaEstrutura.valores
    .slice(0, nivelEstrutura)
    .reduce((total, valor) => total + valor, 0);
  const bonusProximoNivel = bonusDaEstrutura.valores[nivelEstrutura];

  const handleRefinar = useCallback(() => {
    if (estruturaNoMaximo) {
      return undefined;
    }

    const consumoPci = prepararConsumoPci(personagem, 'refinoCorporal');
    if (!consumoPci) return undefined;

    const base = { ...consumoPci.base, refinoCorporal: refinamentos };
    const patchNivel = {
      ...consumoPci.patch,
      refinoCorporal: { ...refinamentos, [estruturaSelecionada]: nivelEstrutura + 1 },
    };

    return executar(() =>
      onSave(calcularPatchDerivadoAprimoramento(base, patchNivel), { base }),
    );
  }, [
    estruturaNoMaximo,
    personagem,
    refinamentos,
    nivelEstrutura,
    executar,
    onSave,
    estruturaSelecionada,
  ]);

  const selecionarComTeclado = (event, id) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setEstruturaSelecionada(id);
    }
  };

  return (
    <RefinoPainel>
      <RefinoCabecalho>
        <div>
          <RefinoTitulo>
            <AccountTreeIcon fontSize="small" />
            Refinamento Anatômico
          </RefinoTitulo>
          <p>Escolha livremente uma estrutura para contemplar seu refinamento.</p>
        </div>
        <PciDisponibilidade personagem={personagem} sistema="refinoCorporal" />
      </RefinoCabecalho>

      <RefinoContador>
        <span>Progresso do corpo</span>
        <strong>{progressoTotal}/{PROGRESSO_MAXIMO_REFINO_CORPORAL}</strong>
        <div
          aria-label={`Progresso de refinamento: ${progressoTotal} de ${PROGRESSO_MAXIMO_REFINO_CORPORAL}`}
        >
          <i
            style={{
              width: `${(progressoTotal / PROGRESSO_MAXIMO_REFINO_CORPORAL) * 100}%`,
            }}
          />
        </div>
      </RefinoContador>

      <RefinoGrade>
        <RefinoEstruturas aria-label="Estruturas corporais">
          {ESTRUTURAS.map(({ id, nome, especialidade, cor, Icon }) => {
            const nivel = lerNivelRefinamentoCorporal(refinamentos[id]);
            const refinada = estruturaFoiRefinada(nivel);
            return (
              <RefinoEstruturaCard
                key={id}
                type="button"
                $cor={cor}
                $selecionada={estruturaSelecionada === id}
                $refinada={refinada}
                data-refinada={refinada}
                aria-label={`${nome}: nível ${nivel} de ${NIVEL_MAXIMO_REFINO_CORPORAL}`}
                aria-pressed={estruturaSelecionada === id}
                onClick={() => setEstruturaSelecionada(id)}
              >
                <Icon fontSize="small" />
                <span>
                  <strong>{nome}</strong>
                  <small>{especialidade}</small>
                </span>
                <b>{nivel}/{NIVEL_MAXIMO_REFINO_CORPORAL}</b>
              </RefinoEstruturaCard>
            );
          })}
        </RefinoEstruturas>

        <RefinoFigura>
          <RefinoFiguraStage
            viewBox="0 0 100 150"
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label="Silhueta e pontos de refinamento corporal"
          >
            <defs>
              <filter id="refinoGuiaGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="0.35" />
              </filter>
            </defs>
            <image
              href={refinoCorporalImage}
              x="0"
              y="0"
              width="100"
              height="150"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Diagrama anatômico do corpo para refinamento corporal"
            />
            <g className="refino-anotacoes">
              {ESTRUTURAS.map(({ id, nome, cor, ponto, guia }) => {
                const isSelected = estruturaSelecionada === id;
                const refinada = estruturaFoiRefinada(refinamentos[id]);
                const pontosGuia = construirPontosGuia(ponto, guia);
                return (
                  <g key={id}>
                    <polyline
                      data-estrutura={id}
                      points={pontosGuia}
                      className="refino-guia-glow"
                      stroke={cor}
                    />
                    <polyline
                      points={pontosGuia}
                      className="refino-guia"
                      stroke={cor}
                      strokeOpacity={isSelected || refinada ? 0.92 : 0.62}
                      strokeWidth={isSelected || refinada ? 0.32 : 0.24}
                    />
                    <text
                      data-estrutura={id}
                      x={guia.texto[0]}
                      y={guia.texto[1]}
                      textAnchor={guia.ancora}
                      dominantBaseline="middle"
                      fill={isSelected ? cor : '#d4c89e'}
                      fontSize="2.7"
                      fontWeight={isSelected ? '700' : '500'}
                      letterSpacing="0.12"
                    >
                      {nome}
                    </text>
                  </g>
                );
              })}
            </g>
            {ESTRUTURAS.map(({ id, nome, ponto, cor }) => {
              const refinada = estruturaFoiRefinada(refinamentos[id]);
              const selecionada = estruturaSelecionada === id;
              return (
                <g
                  key={id}
                  className="refino-marcador"
                  role="button"
                  tabIndex={0}
                  aria-label={`Selecionar estrutura ${nome}`}
                  aria-pressed={selecionada}
                  data-refinada={refinada}
                  onKeyDown={event => selecionarComTeclado(event, id)}
                  onClick={() => setEstruturaSelecionada(id)}
                >
                  <circle
                    cx={ponto.x}
                    cy={ponto.y}
                    r="5"
                    className="refino-marcador-hitarea"
                  />
                  <circle
                    cx={ponto.x}
                    cy={ponto.y}
                    r={selecionada || refinada ? 3.5 : 2.7}
                    fill={cor}
                    fillOpacity={refinada ? 0.38 : selecionada ? 0.2 : 0.1}
                    className="refino-marcador-aura"
                  />
                  <circle
                    cx={ponto.x}
                    cy={ponto.y}
                    r={selecionada || refinada ? 2 : 1.55}
                    fill={refinada ? cor : '#100e1c'}
                    stroke={cor}
                    strokeWidth={selecionada || refinada ? 0.7 : 0.45}
                    className="refino-marcador-ponto"
                  />
                  <circle
                    cx={ponto.x}
                    cy={ponto.y}
                    r={selecionada || refinada ? 0.85 : 0.6}
                    fill={cor}
                  />
                </g>
              );
            })}
          </RefinoFiguraStage>
          <span>Selecione um ponto na silhueta</span>
        </RefinoFigura>

        <RefinoInfo $cor={estrutura.cor}>
          <div className="refino-info-titulo">
            <EstruturaIcon fontSize="small" />
            <h3>{estrutura.nome}</h3>
          </div>
          <p>{estrutura.descricao}</p>
          <dl>
            <div>
              <dt>Especialidade</dt>
              <dd>{estrutura.especialidade}</dd>
            </div>
            <div>
              <dt>Estado atual</dt>
              <dd>Nível {nivelEstrutura}/{NIVEL_MAXIMO_REFINO_CORPORAL}</dd>
            </div>
            <div>
              <dt>Custo do próximo refinamento</dt>
              <dd>{estruturaNoMaximo ? 'Máximo atingido' : '1 PCI'}</dd>
            </div>
          </dl>
          <div className="refino-beneficios">
            <strong>Bônus da estrutura</strong>
            <small>Bônus fixos cumulativos, exclusivos desta estrutura</small>
            <ul>
              <li>
                Próximo nível:{' '}
                {bonusProximoNivel === undefined
                  ? 'nível máximo'
                  : `+${bonusProximoNivel} ${bonusDaEstrutura.nome}`}
              </li>
              <li>
                Total acumulado: +{bonusEstruturaAcumulado} {bonusDaEstrutura.nome}
              </li>
            </ul>
          </div>
          <Button
            type="button"
            variant="contained"
            disabled={estruturaNoMaximo || !podeConsumirPci || salvando}
            startIcon={<AutoAwesomeIcon />}
            onClick={handleRefinar}
            sx={{ alignSelf: 'stretch', textTransform: 'none', borderRadius: '12px' }}
          >
            {estruturaNoMaximo
              ? 'Estrutura no máximo'
              : !podeConsumirPci
                ? 'PCI insuficiente'
                : 'Refinar por 1 PCI'}
          </Button>
          <small className="refino-aviso">
            Cada nível consome 1 PCI. Os bônus são aplicados automaticamente e não alteram
            os atributos-base.
          </small>
        </RefinoInfo>
      </RefinoGrade>

      <section aria-label="Marcos de refinamento">
        <RefinoTitulo>Marcos do Corpo Imortal</RefinoTitulo>
        <RefinoMarcos>
          {MARCOS.map(({ progresso, nome, cor, Icon }) => {
            const alcancado = progressoTotal >= progresso;
            const selecionado = marcoSelecionado === progresso;
            return (
              <RefinoMarco
                key={progresso}
                $alcancado={alcancado}
                $cor={cor}
                $selecionado={selecionado}
                data-alcancado={alcancado}
                aria-label={`${nome}: ${alcancado ? 'desbloqueado' : 'bloqueado'}`}
                aria-controls={selecionado ? 'refino-marco-detalhes' : undefined}
                aria-expanded={selecionado}
                onClick={() =>
                  setMarcoSelecionado(atual => (atual === progresso ? null : progresso))
                }
                type="button"
              >
                <div className="refino-marco-topo">
                  <span className="refino-marco-emblema">
                    <Icon />
                  </span>
                  {alcancado ? (
                    <CheckCircleRoundedIcon className="refino-marco-indicador" />
                  ) : (
                    <LockRoundedIcon className="refino-marco-indicador" />
                  )}
                </div>
                <strong>{progresso}/{PROGRESSO_MAXIMO_REFINO_CORPORAL}</strong>
                <span className="refino-marco-nome">{nome}</span>
                <span className="refino-marco-estado">
                  {alcancado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
              </RefinoMarco>
            );
          })}
        </RefinoMarcos>
        {marcoSelecionado !== null &&
          (() => {
            const marco = MARCOS.find(item => item.progresso === marcoSelecionado);
            if (!marco) {
              return null;
            }

            const Icon = marco.Icon;
            const alcancado = progressoTotal >= marco.progresso;

            return (
              <RefinoMarcoDetalhes
                id="refino-marco-detalhes"
                role="region"
                aria-label={`${marco.nome}: descrição e benefícios`}
                $cor={marco.cor}
              >
                <MarcoDetalheCabecalho
                  emblema={<Icon aria-hidden="true" />}
                  estado={alcancado ? 'Desbloqueado' : 'Bloqueado'}
                  nome={marco.nome}
                  progresso={`${marco.progresso}/${PROGRESSO_MAXIMO_REFINO_CORPORAL}`}
                />
                <p>{marco.descricao}</p>
                <p className="refino-marco-requisito">
                  <strong>Requisito de desbloqueio:</strong> refinar pelo menos{' '}
                  {marco.progresso} níveis do total de{' '}
                  {PROGRESSO_MAXIMO_REFINO_CORPORAL}. Marco{' '}
                  {alcancado ? 'desbloqueado' : 'bloqueado'}.
                </p>
                <strong>Modificadores do marco</strong>
                <ul>
                  {marco.beneficios.map(({ texto }) => (
                    <li key={texto}>{texto}</li>
                  ))}
                </ul>
                <small>
                  Todos os modificadores são aplicados automaticamente ao atingir o marco.
                </small>
              </RefinoMarcoDetalhes>
            );
          })()}
      </section>

      <RefinoEfeitosPassivos>
        <summary>
          <AutoAwesomeIcon fontSize="small" />
          <strong>Efeitos Adquiridos</strong>
          <span aria-label={`${efeitosAdquiridos.length} efeitos adquiridos`}>
            {efeitosAdquiridos.length}
          </span>
        </summary>
        <div className="refino-efeitos-conteudo">
          <p>Bônus automáticos consolidados das estruturas e dos marcos alcançados.</p>
          {efeitosAdquiridos.length > 0 ? (
            <RefinoEfeitosLista
              data-rolavel={efeitosAdquiridos.length > 6}
              role="list"
              aria-label="Efeitos adquiridos"
            >
              {efeitosAdquiridos.map(({ chave, texto, nome, cor, Icon }) => (
                <RefinoEfeitoPassivo
                  key={chave}
                  $cor={cor}
                  role="listitem"
                >
                  <Icon fontSize="small" />
                  <span>
                    <strong>{nome}</strong>
                    <small>{texto}</small>
                  </span>
                </RefinoEfeitoPassivo>
              ))}
            </RefinoEfeitosLista>
          ) : (
            <small className="refino-efeitos-vazio">
              Nenhum bônus adquirido.
            </small>
          )}
        </div>
      </RefinoEfeitosPassivos>
    </RefinoPainel>
  );
};

RefinoCorporal.propTypes = {
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default RefinoCorporal;
