import React, { useCallback, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Brightness5Icon from '@mui/icons-material/Brightness5';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import RadioButtonCheckedRoundedIcon from '@mui/icons-material/RadioButtonCheckedRounded';

import { useSaving } from 'context/SavingContext';
import {
  calcularBonusDantian,
  lerNivelDantian,
  MARCOS_DANTIAN,
  NIVEIS_DANTIAN,
  NIVEL_MAXIMO_DANTIAN,
  prepararAprimoramentoDantian,
  resolverOrigemProximoPci,
} from 'common/utils/corpoImortal';
import {
  calcularBonusCultivoTotal,
  calcularPrimariosTotais,
  arredondarRecursosStatus,
  calcularStatusMaximos,
} from 'common/utils/formulas';

import {
  DantianBotaoAprimorar,
  DantianCabecalho,
  DantianCamada,
  DantianCamadas,
  DantianListaCamadas,
  DantianContador,
  DantianBeneficiosAdquiridos,
  DantianBeneficioItem,
  DantianBeneficiosLista,
  DantianGrade,
  DantianMarco,
  DantianMarcoDetalhes,
  DantianMarcos,
  DantianNucleo,
  DantianPainel,
  DantianProgresso,
  DantianTitulo,
} from './stylesDantian';
import MarcoDetalheCabecalho from './MarcoDetalheCabecalho';
import PciDisponibilidade from './PciDisponibilidade';

const CENTRO = { x: 190, y: 180 };
const RAIOS_CAMADAS = [37, 57, 77, 97, 117, 137, 157, 177];
const CAMADAS = NIVEIS_DANTIAN;
const ANGULOS_PARTICULAS = Array.from({ length: 8 }, (_, indice) => (indice * Math.PI) / 4);
const CORES_CAMADAS = [
  '#76BFFA',
  '#76BFFA',
  '#B19AEF',
  '#B19AEF',
  '#E8B65E',
  '#EFC778',
  '#F4DF9C',
  '#FFF0C9',
];
const ESTRELAS_FUNDO = Array.from({ length: 30 }, (_, indice) => ({
  x: 8 + ((indice * 67) % 364),
  y: 8 + ((indice * 97) % 344),
  raio: indice % 4 === 0 ? 1.1 : 0.65,
  atraso: `${-((indice % 8) * 0.45)}s`,
}));

const montarBeneficiosAdquiridos = progresso => {
  const bonusDantian = calcularBonusDantian(progresso);
  const beneficios = [];
  const beneficiosAutomaticos = [
    {
      id: 'energia-maxima',
      nome: 'Energia Máxima · automático',
      percentual: bonusDantian.status.energia,
      descricao: percentual => `+${percentual}% de Energia Máxima`,
      cor: '#75A7D9',
    },
    {
      id: 'fadiga-maxima',
      nome: 'Fadiga Máxima · automático',
      percentual: bonusDantian.status.fadiga,
      descricao: percentual => `+${percentual}% de Fadiga Máxima`,
      cor: '#72C9BD',
    },
    {
      id: 'ataque',
      nome: 'Ataque · automático',
      percentual: bonusDantian.secundarios.ataque,
      descricao: percentual => `+${percentual}% de Ataque`,
      cor: '#E5C578',
    },
    {
      id: 'defesa',
      nome: 'Defesa · automático',
      percentual: bonusDantian.secundarios.defesa,
      descricao: percentual => `+${percentual}% de Defesa`,
      cor: '#A98BE8',
    },
  ];

  beneficiosAutomaticos.forEach(({ id, nome, percentual, descricao, cor }) => {
    if (percentual > 0) {
      beneficios.push({
        id,
        nome,
        beneficio: descricao(Math.round(percentual * 100)),
        cor,
      });
    }
  });

  bonusDantian.consultivos.forEach(({ id, nome, texto, nivel }) => {
    beneficios.push({
      id: `consultivo-${id}`,
      nome: `${nome} · consultivo`,
      beneficio: texto,
      cor: nivel === 3 ? '#E5C578' : '#72C9BD',
    });
  });

  MARCOS_DANTIAN.filter(marco => progresso >= marco.progresso).forEach(marco => {
    marco.beneficios.forEach(beneficio => {
      beneficios.push({
        id: beneficio.id,
        nome: `${beneficio.nome} · consultivo`,
        beneficio: beneficio.descricao,
        cor: marco.cor,
      });
    });
  });

  return beneficios;
};

const Dantian = ({ personagem, onSave }) => {
  const { executar, salvando } = useSaving();
  const aprimoramentoPendenteRef = useRef(false);
  const [marcoSelecionado, setMarcoSelecionado] = useState(null);
  const progressoSeguro = lerNivelDantian(personagem);
  const podeConsumirPci = Boolean(resolverOrigemProximoPci(personagem, 'dantian'));
  const intensidadeNucleo = Math.min(1, 0.28 + progressoSeguro * 0.1);
  const corAuraNucleo = CORES_CAMADAS[Math.max(0, progressoSeguro - 1)];
  const beneficiosAdquiridos = montarBeneficiosAdquiridos(progressoSeguro);

  const handleAprimorar = useCallback(async () => {
    if (aprimoramentoPendenteRef.current || salvando) {
      return undefined;
    }

    const aprimoramento = prepararAprimoramentoDantian(personagem);
    if (!aprimoramento) {
      return undefined;
    }

    aprimoramentoPendenteRef.current = true;
    try {
      const nivelProjetado = aprimoramento.patch.dantianNivel;
      const bonusCultivo = calcularBonusCultivoTotal(personagem.cultivoBonus ?? {});
      const primariosTotais = calcularPrimariosTotais(
        personagem.atributosBase,
        personagem.atributosExtra,
        personagem.atributosBonus,
        bonusCultivo.primarios,
        personagem.refinoCorporal,
        personagem.marEspiritualNivel,
      );
      const statusMaximosProjetados = calcularStatusMaximos(
        primariosTotais,
        personagem.status ?? {},
        bonusCultivo.status,
        personagem.refinoCorporal,
        nivelProjetado,
        personagem.marEspiritualNivel,
        personagem.meridianos,
      );
      const statusAtual = personagem.status ?? {};
      const statusMaximosAtuais = personagem.statusMaximos ?? {};
      const patch = {
        ...aprimoramento.patch,
        statusMaximos: {
          ...statusMaximosAtuais,
          energia: statusMaximosProjetados.energia,
          fadiga: statusMaximosProjetados.fadiga,
        },
      };

      if (
        ['energia', 'fadiga'].some(
          recurso => statusAtual[recurso] && typeof statusAtual[recurso] === 'object',
        )
      ) {
        patch.status = arredondarRecursosStatus(
          statusAtual,
          patch.statusMaximos,
        );
      }

      return await executar(() =>
        onSave(patch, { base: aprimoramento.base }),
      );
    } finally {
      aprimoramentoPendenteRef.current = false;
    }
  }, [executar, onSave, personagem, salvando]);

  return (
    <DantianPainel>
      <DantianCabecalho>
        <div>
          <DantianTitulo>
            <Brightness5Icon fontSize="small" />
            Dantian
          </DantianTitulo>
          <p>Concentre e refine o núcleo que conduz a energia espiritual.</p>
        </div>
        <PciDisponibilidade personagem={personagem} sistema="dantian" />
      </DantianCabecalho>

      <DantianContador>
        <span>Progresso do Dantian</span>
        <strong>
          {progressoSeguro}/{NIVEL_MAXIMO_DANTIAN}
        </strong>
        <DantianProgresso
          role="progressbar"
          aria-label="Progresso do Dantian"
          aria-valuemin={0}
          aria-valuemax={NIVEL_MAXIMO_DANTIAN}
          aria-valuenow={progressoSeguro}
        >
          <i style={{ width: `${(progressoSeguro / CAMADAS.length) * 100}%` }} />
        </DantianProgresso>
      </DantianContador>

      <DantianGrade>
        <DantianNucleo>
          <svg
            viewBox="0 0 380 360"
            role="img"
            aria-label={`Núcleo espiritual: ${progressoSeguro} de ${NIVEL_MAXIMO_DANTIAN} camadas aprimoradas`}
            className={`dantian-svg dantian-nivel-${progressoSeguro}`}
            style={{
              '--core-intensity': intensidadeNucleo,
              '--core-color': corAuraNucleo,
            }}
          >
            <title>Núcleo espiritual do Dantian</title>
            <desc>
              Oito camadas concêntricas com órbitas e partículas; o brilho indica o
              nível adquirido.
            </desc>
            <defs>
              <radialGradient id="dantian-core-gradient">
                <stop offset="0%" stopColor="#FFF9DF" />
                <stop offset="35%" stopColor="#FFE9B1" />
                <stop offset="72%" stopColor="#E5C578" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#B7853D" stopOpacity="0.14" />
              </radialGradient>
              <radialGradient id="dantian-aura-gradient">
                <stop offset="0%" stopColor={corAuraNucleo} stopOpacity="0.8" />
                <stop offset="100%" stopColor={corAuraNucleo} stopOpacity="0" />
              </radialGradient>
              <filter id="dantian-glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="3.2" />
              </filter>
            </defs>

            <g className="dantian-background-stars" aria-hidden="true">
              {ESTRELAS_FUNDO.map((estrela, indice) => (
                <circle
                  key={indice}
                  className="dantian-background-star"
                  cx={estrela.x}
                  cy={estrela.y}
                  r={estrela.raio}
                  style={{ animationDelay: estrela.atraso }}
                />
              ))}
            </g>

            {RAIOS_CAMADAS.map((raio, indice) => {
              const desbloqueada = indice < progressoSeguro;
              const proxima =
                indice === progressoSeguro && progressoSeguro < NIVEL_MAXIMO_DANTIAN;
              const estado = desbloqueada ? 'unlocked' : proxima ? 'next' : 'locked';
              const rotacao = [-32, 19, 47, -58, 71, -14, 38, -71][indice];
              const opacidade = desbloqueada ? 0.94 : proxima ? 0.52 : 0.2;

              return (
                <g
                  key={raio}
                  className={`dantian-layer dantian-layer-${estado}`}
                  data-layer={indice + 1}
                  data-state={estado}
                  style={{ '--layer-color': CORES_CAMADAS[indice] }}
                >
                  <ellipse
                    className="dantian-orbit"
                    cx={CENTRO.x}
                    cy={CENTRO.y}
                    rx={raio + 7}
                    ry={Math.max(11, raio * 0.46)}
                    style={{
                      '--orbit-angle': `${rotacao}deg`,
                      '--orbit-duration': `${30 + indice * 8}s`,
                      animationDelay: `${indice * -2}s`,
                    }}
                  />
                  <circle
                    className="dantian-ring"
                    cx={CENTRO.x}
                    cy={CENTRO.y}
                    r={raio}
                    opacity={opacidade}
                  />
                  {ANGULOS_PARTICULAS.map((angulo, particleIndex) => {
                    const phase = angulo + indice * 0.13;
                    return (
                      <circle
                        key={particleIndex}
                        className="dantian-particle"
                        cx={CENTRO.x + Math.cos(phase) * raio}
                        cy={CENTRO.y + Math.sin(phase) * raio}
                        r={desbloqueada ? 1.65 : proxima ? 1.25 : 0.95}
                        style={{ animationDelay: `${(indice * 8 + particleIndex) * -0.17}s` }}
                      />
                    );
                  })}
                </g>
              );
            })}

            <circle
              className="dantian-core-aura"
              cx={CENTRO.x}
              cy={CENTRO.y}
              r="34"
              fill="url(#dantian-aura-gradient)"
              opacity={intensidadeNucleo}
              filter="url(#dantian-glow)"
            />
            <circle
              className="dantian-core"
              cx={CENTRO.x}
              cy={CENTRO.y}
              r="24"
              fill="url(#dantian-core-gradient)"
            />
            <path
              className="dantian-star"
              d="M190 157 L195.5 174.5 L213 180 L195.5 185.5 L190 203 L184.5 185.5 L167 180 L184.5 174.5 Z"
            />
            <path
              className="dantian-star-highlight"
              d="M190 167 L193 177 L203 180 L193 183 L190 193 L187 183 L177 180 L187 177 Z"
            />
          </svg>
          <span>
            <AutoAwesomeIcon fontSize="inherit" />
            Núcleo espiritual
          </span>
        </DantianNucleo>

        <DantianCamadas>
          <DantianListaCamadas role="list" aria-label="Etapas do Dantian">
            {CAMADAS.map((camada, indice) => {
              const aprimorada = indice < progressoSeguro;
              const proxima =
                indice === progressoSeguro && progressoSeguro < NIVEL_MAXIMO_DANTIAN;
              const estado = aprimorada ? 'Aprimorada' : proxima ? 'Próxima' : 'Bloqueada';
              const Icon = aprimorada
                ? CheckCircleRoundedIcon
                : proxima
                  ? RadioButtonCheckedRoundedIcon
                  : LockRoundedIcon;

              return (
                <DantianCamada
                  key={camada.nome}
                  $estado={aprimorada ? 'aprimorada' : proxima ? 'proxima' : 'bloqueada'}
                  role="listitem"
                  aria-label={`Camada ${indice + 1}: ${camada.nome}, ${estado}`}
                >
                  <span className="dantian-camada-numero">{indice + 1}</span>
                  <span className="dantian-camada-conteudo">
                    <strong>{camada.nome}</strong>
                    <small>{camada.descricao}</small>
                    {camada.beneficios.map(beneficio => (
                      <b key={`${beneficio.tipo}-${beneficio.id}`}>
                        {beneficio.tipo === 'automatico' ? 'Automático' : 'Consultivo'} ·{' '}
                        {beneficio.texto}
                      </b>
                    ))}
                  </span>
                  <span className="dantian-camada-estado">
                    <Icon fontSize="small" />
                    <small>{estado}</small>
                  </span>
                </DantianCamada>
              );
            })}
          </DantianListaCamadas>
          <DantianBotaoAprimorar
            type="button"
            onClick={handleAprimorar}
            disabled={
              progressoSeguro >= NIVEL_MAXIMO_DANTIAN || !podeConsumirPci || salvando
            }
          >
            {progressoSeguro >= NIVEL_MAXIMO_DANTIAN
              ? 'Dantian Primordial alcançado'
              : 'Aprimorar Dantian • 1 PCI'}
          </DantianBotaoAprimorar>
        </DantianCamadas>
      </DantianGrade>

      <section aria-label="Marcos do Dantian">
        <DantianTitulo>
          <AutoAwesomeIcon fontSize="small" />
          Marcos do Dantian
        </DantianTitulo>
        <DantianMarcos>
          {MARCOS_DANTIAN.map(({ progresso, nome, beneficios, cor }) => {
            const alcancado = progressoSeguro >= progresso;
            const selecionado = marcoSelecionado === progresso;
            return (
              <DantianMarco
                key={progresso}
                type="button"
                $alcancado={alcancado}
                $cor={cor}
                $selecionado={selecionado}
                data-alcancado={alcancado}
                aria-label={`${nome}: ${alcancado ? 'desbloqueado' : 'bloqueado'}, requisito ${progresso}/${NIVEL_MAXIMO_DANTIAN}`}
                aria-expanded={selecionado}
                aria-controls={selecionado ? 'dantian-marco-detalhes' : undefined}
                onClick={() =>
                  setMarcoSelecionado(atual => (atual === progresso ? null : progresso))
                }
              >
                <div className="dantian-marco-topo">
                  <span className="dantian-marco-emblema">
                    <svg
                      viewBox="0 0 48 48"
                      role="img"
                      aria-label={`Representação do ${nome}`}
                      className="dantian-marco-nucleo"
                    >
                      <circle cx="24" cy="24" r="17" />
                      <ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(-28 24 24)" />
                      <circle cx="24" cy="24" r="8" />
                      <path d="M24 13 L27 21 L35 24 L27 27 L24 35 L21 27 L13 24 L21 21 Z" />
                    </svg>
                  </span>
                  {alcancado ? (
                    <CheckCircleRoundedIcon className="dantian-marco-indicador" />
                  ) : (
                    <LockRoundedIcon className="dantian-marco-indicador" />
                  )}
                </div>
                <strong>
                  {progresso}/{NIVEL_MAXIMO_DANTIAN}
                </strong>
                <span className="dantian-marco-nome">{nome}</span>
                <span className="dantian-marco-estado">
                  {alcancado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
                <small>{beneficios[0].nome}</small>
              </DantianMarco>
            );
          })}
        </DantianMarcos>

        {marcoSelecionado !== null &&
          (() => {
            const marco = MARCOS_DANTIAN.find(item => item.progresso === marcoSelecionado);
            if (!marco) {
              return null;
            }
            const alcancado = progressoSeguro >= marco.progresso;
            return (
              <DantianMarcoDetalhes
                id="dantian-marco-detalhes"
                $cor={marco.cor}
                role="region"
                aria-label={`${marco.nome}: benefícios e requisito`}
              >
                <MarcoDetalheCabecalho
                  emblema={
                    <svg
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                      className="dantian-marco-nucleo"
                    >
                      <circle cx="24" cy="24" r="17" />
                      <ellipse cx="24" cy="24" rx="20" ry="9" transform="rotate(-28 24 24)" />
                      <circle cx="24" cy="24" r="8" />
                      <path d="M24 13 L27 21 L35 24 L27 27 L24 35 L21 27 L13 24 L21 21 Z" />
                    </svg>
                  }
                  estado={alcancado ? 'Desbloqueado' : 'Bloqueado'}
                  nome={marco.nome}
                  progresso={`${marco.progresso}/${NIVEL_MAXIMO_DANTIAN}`}
                />
                <p>{marco.descricao}</p>
                <p>
                  <strong>Requisito:</strong> alcançar {marco.progresso}/
                  {NIVEL_MAXIMO_DANTIAN} — marco{' '}
                  {alcancado ? 'desbloqueado' : 'bloqueado'}.
                </p>
                <strong>Passivas consultivas</strong>
                <ul>
                  {marco.beneficios.map(beneficio => (
                    <li key={beneficio.id}>
                      <strong>{beneficio.nome}:</strong> {beneficio.descricao}
                    </li>
                  ))}
                </ul>
              </DantianMarcoDetalhes>
            );
          })()}
      </section>

      <DantianBeneficiosAdquiridos>
        <summary>
          <AutoAwesomeIcon fontSize="small" />
          <strong>Benefícios Adquiridos</strong>
          <span aria-label={`${beneficiosAdquiridos.length} benefícios adquiridos`}>
            {beneficiosAdquiridos.length}
          </span>
        </summary>
        <div className="dantian-beneficios-conteudo">
          <p>
            Bônus automáticos já aplicados à ficha; passivas consultivas devem ser
            aplicadas manualmente durante a mesa.
          </p>
          {beneficiosAdquiridos.length > 0 ? (
            <DantianBeneficiosLista
              data-rolavel={beneficiosAdquiridos.length > 6}
              role="list"
              aria-label="Benefícios adquiridos do Dantian"
            >
              {beneficiosAdquiridos.map(({ id, nome, beneficio, cor }) => (
                <DantianBeneficioItem key={id} $cor={cor} role="listitem">
                  <AutoAwesomeIcon fontSize="small" />
                  <span>
                    <strong>{nome}</strong>
                    <small>{beneficio}</small>
                  </span>
                </DantianBeneficioItem>
              ))}
            </DantianBeneficiosLista>
          ) : (
            <small>Nenhum benefício adquirido.</small>
          )}
        </div>
      </DantianBeneficiosAdquiridos>

    </DantianPainel>
  );
};

Dantian.propTypes = {
  personagem: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default Dantian;
