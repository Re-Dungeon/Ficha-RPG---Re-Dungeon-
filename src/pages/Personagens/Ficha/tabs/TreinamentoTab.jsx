import React, { useState } from 'react';

import { calcularBonusCultivoTotal, calcularPrimariosTotais } from 'common/utils/formulas';

import TreinamentoSection from '../progressao/TreinamentoSection';
import TreinamentoCatalogo from '../treinamento/TreinamentoCatalogo';
import TreinamentoHistoricoModal from '../treinamento/TreinamentoHistoricoModal';
import {
  BarraHistorico,
  BotaoHistorico,
  CentralWrapper,
  ModalidadeBotao,
  Modalidades,
} from '../treinamento/TreinamentoCentralStyles';

const TreinamentoTab = ({ personagem }) => {
  const [modalidade, setModalidade] = useState('atributos');
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const bonusCultivoTotal = calcularBonusCultivoTotal(personagem.cultivoBonus ?? {});
  const primariosTotais = calcularPrimariosTotais(
    personagem.atributosBase,
    personagem.atributosExtra,
    personagem.atributosBonus,
    bonusCultivoTotal.primarios,
    personagem.refinoCorporal,
    personagem.marEspiritualNivel,
  );

  return (
    <CentralWrapper>
      <BarraHistorico>
        <BotaoHistorico type="button" onClick={() => setHistoricoAberto(true)}>📜 Histórico de treinamentos</BotaoHistorico>
      </BarraHistorico>
      <Modalidades aria-label="Modalidades de treinamento">
        <ModalidadeBotao
          type="button"
          $ativo={modalidade === 'atributos'}
          onClick={() => setModalidade('atributos')}
        >
          <strong>🧬 Treinamento de Atributos</strong>
          <span>Força, Vitalidade, Agilidade e demais primários</span>
        </ModalidadeBotao>
        <ModalidadeBotao
          type="button"
          $ativo={modalidade === 'artes'}
          onClick={() => setModalidade('artes')}
        >
          <strong>🎴 Treinamento de Artes</strong>
          <span>Aprendizado e dominância das Artes</span>
        </ModalidadeBotao>
        <ModalidadeBotao
          type="button"
          $ativo={modalidade === 'aptidoes'}
          onClick={() => setModalidade('aptidoes')}
        >
          <strong>✨ Treinamento de Aptidões</strong>
          <span>Aprendizado e evolução das Aptidões</span>
        </ModalidadeBotao>
      </Modalidades>

      {modalidade === 'atributos' && (
        <TreinamentoSection
          personagem={personagem}
          sorteTotal={primariosTotais.sorte}
        />
      )}
      {modalidade === 'artes' && (
        <TreinamentoCatalogo modalidade="artes" personagem={personagem} />
      )}
      {modalidade === 'aptidoes' && (
        <TreinamentoCatalogo modalidade="aptidoes" personagem={personagem} />
      )}
      {historicoAberto && (
        <TreinamentoHistoricoModal
          open={historicoAberto}
          onClose={() => setHistoricoAberto(false)}
          personagem={personagem}
        />
      )}
    </CentralWrapper>
  );
};

export default TreinamentoTab;
