import PropTypes from 'prop-types';
import styled from 'styled-components';

import {
  lerSaldosPci,
  lerTotalPciDisponivel,
  resolverOrigemProximoPci,
  TIPOS_PCI,
} from 'common/utils/corpoImortal';

const CORES_PCI = {
  refinoCorporal: '#e98972',
  dantian: '#e5c578',
  meridianos: '#6fbf9f',
  marEspiritual: '#bba6ff',
};

const PciResumo = styled.section`
  min-width: 190px;
  padding: 8px 11px;
  border: 1px solid var(--pci-accent);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  color: var(--text-secondary);

  header,
  dl {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  header > span {
    color: var(--pci-accent);
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 0.08em;
  }

  header > strong {
    color: var(--text-primary);
    font-size: 0.67rem;
    text-align: right;
  }

  dl {
    margin: 7px 0 0;
    font-size: 0.7rem;
  }

  dl div {
    display: flex;
    align-items: baseline;
    gap: 5px;
  }

  dt {
    color: var(--text-muted);
  }

  dd {
    margin: 0;
    color: var(--text-primary);
    font-weight: 800;
  }
`;

const PciDisponibilidade = ({ personagem, sistema }) => {
  const saldos = lerSaldosPci(personagem);
  const origem = resolverOrigemProximoPci(personagem, sistema);
  const nomeSistema = TIPOS_PCI.find(tipo => tipo.id === sistema)?.nome ?? sistema;
  const nomeOrigem = TIPOS_PCI.find(tipo => tipo.id === origem)?.nome ?? 'indisponível';
  const saldoTotal = lerTotalPciDisponivel(personagem);

  return (
    <PciResumo
      data-sistema={sistema}
      style={{ '--pci-accent': CORES_PCI[sistema] }}
      aria-label={`Pontos do Corpo Imortal disponíveis: ${saldoTotal}`}
    >
      <header>
        <span>PCI DISPONÍVEIS</span>
        <strong>Próximo: {nomeOrigem}</strong>
      </header>
      <dl>
        <div>
          <dt>Geral</dt>
          <dd>{saldos.geral}</dd>
        </div>
        <div>
          <dt>{nomeSistema}</dt>
          <dd>{saldos[sistema]}</dd>
        </div>
      </dl>
    </PciResumo>
  );
};

PciDisponibilidade.propTypes = {
  personagem: PropTypes.object.isRequired,
  sistema: PropTypes.oneOf(['refinoCorporal', 'dantian', 'meridianos', 'marEspiritual'])
    .isRequired,
};

export default PciDisponibilidade;
