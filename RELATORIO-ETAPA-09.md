# Re:Dungeon — Sistema de Treinamento 2.0 — Relatório da Etapa 09

## Escopo
Auditoria final sem reconstrução do sistema. Foram revisados motor, persistência, regras, histórico, cache, chat, reset de Aptidões, compatibilidade entre aplicações e balanceamento disponível no código.

## Implementado e validado

- Central de treinamento das três modalidades.
- Persistência transacional por sessão em `personagens/{personagemId}/sessoesTreinamento/{sessaoId}`.
- Idempotência por `sessaoId` aplicada para Atributo, Arte e Aptidão.
- Publicação determinística no chat pelo identificador `treinamento_<personagemSeguro>_<sessaoSegura>`.
- Metadado `chatPublicacao` registrado na sessão após publicação bem-sucedida.
- Compatibilidade do contrato de treinamento do chat entre Ficha e Re:Master.
- Filtro de período em memória no histórico.
- Paginação de 20 sessões preservada.
- Registro antigo sem `aplicadaEm` não recebe data artificial e fica fora do filtro por período.
- Reset de Aptidões preserva níveis marcados como `treinamento` e reembolsa níveis marcados como `pontos`.

## Correções realizadas nesta etapa

- Histórico: adicionados campos de período início/fim.
- Histórico: resumo parcial continua explicitamente limitado aos registros carregados.
- Histórico: filtros responsivos em uma coluna no celular.
- Histórico: teste novo para intervalo, com exclusão de registros sem data.
- Chat compartilhado: `chat.js`, `ChatMensagem.jsx` e `TreinamentoMensagem.jsx` sincronizados entre Ficha e Re:Master.

## Limitações e riscos identificados

### Segurança efetiva do Firestore

O cliente valida duração, bônus e XP antes da persistência, mas as regras atuais não têm estrutura para conferir a integridade de uma transação de treinamento. A regra genérica de subcoleção permite ao dono escrever diretamente em `personagens/{id}/{subcolecao}/{docId}`.

Consequências:

- O proprietário pode alterar diretamente experiência, níveis, dominâncias e origem dos níveis por SDK, dentro das regras gerais.
- `bonusMestre` enviado pelo cliente pode ser persistido em uma sessão por escrito direto à subcoleção.
- O campo `chatPublicacao` não é protegido por regra específica.
- `chatMensagemValida` aceita somente os tipos conhecidos, mas não há ramo `treinamento`; portanto, a publicação da Ficha via `chatMensagens` seria recusada pelas regras atuais até a regra receber o novo tipo e validação correspondente.
- O teste real de regras do chat de treinamento ainda não existe.

**Decisão necessária:** aprovar proposta de validação no Firestore ou processamento confiável fora do cliente. Não foi alterada nenhuma regra nesta etapa.

### Aquisição manual de Artes

- Aquisição manual usa `addDoc`, criando identificador aleatório; o campo oficial pode ser `arteId`.
- Aquisição por treinamento usa `arte_catalogo__<idSeguro>` como identificador determinístico.
- `TreinamentoCatalogo` já reconhece os dois pelo mapa `arteId || item.id` e bloqueia mais de um registro da mesma Arte no fluxo de treinamento.
- Existem registros antigos personalizados sem `arteId` e registros do catálogo com arteId oficial; a deduplicação atual deve ser avaliada caso a caso para não apagar registros legítimos personalizados.

Não houve migração destrutiva.

### Reset de Aptidões e experiência acumulada

- Preserva níveis treinados e reembolsa apenas níveis originados por pontos.
- Mantém `experienciaAtual` no progresso separado. O reset não remove nem redistribui essa experiência.
- Cenário de nível 5 com experiência acumulada: se resetar níveis por pontos e descer para nível 3, o mesmo XP acumulado pode permitir recuperar níveis pelo novo custo reduzido ou continuar esperando evolução.
- Isso pode criar vantagem econômica real após reset, mas também pode representar um comportamento legítimo da separação entre compra e treinamento.

**Decisão necessária:** aprovar uma das políticas abaixo antes da implementação:

1. preservar XP: vantagens no custo reduzido, sem perdas;
2. congelar XP: evitar recuperação imediata, mas pode bloquear evolução até nova sessão;
3. converter/recalcular XP: preserva valor relativo, mas exige fórmula aprovada e pode alterar personagens existentes.

Nenhuma dessas políticas foi aplicada.

### Publicação e recuperação no chat

Implementado:

- Documento determinístico por personagem/sessão.
- Reexecução evita sobrescrever mensagem já existente.
- Sessão confirmada não é revertida por falha no chat.
- `chatPublicacao` guarda campanha, mensagem e horário após sucesso.

Ainda não implementado:

- Reenvio automático após recarregar/reabrir a página.
- Serviço de recuperação consultando sessões pendentes.
- Estado visual completo de publicação pendente/falha no histórico.
- Preservação da campanha original pode existir por `chatPublicacao`, mas não há reenvio consumidor disso.

### Regras compartilhadas

A Ficha não deve publicar tipos não autorizados pelas regras até que o Re:Master/Banco aprovem o contrato. O repositório atual não alterou regras nem realizou deploy.

## Compatibilidade entre aplicações

### Origem dos níveis

- Ficha reconhece `origemNiveis` e não conta níveis treinados como pontos.
- Banco de Dados/Re:Master podem precisar validar campos desconhecidos em operações de edição e remoção.
- Nenhuma alteração foi feita fora da Ficha e da cópia compartilhada de chat já indicada no Re:Master.

### Configuração de catálogo

Existem no código:

- `complexidade`;
- `requisitos` / `requisitosPorNivel`;
- `afinidade`;
- `treinamento.atributosAssociados`;
- modificadores;
- multiplicadores de experiência por complexidade.

Não foi encontrada interface administrativa completa para configurar todos esses campos. Criar essa interface no Banco de Dados exige aprovação do responsável; não foi implementada.

Não foram alterados documentos existentes nem inventados valores automáticos.

## Fórmulas efetivamente implementadas

### Atributos

- Obstáculo: `5 + floor(nível/25) * 2`.
- XP necessário por nível: `min(100, 10 + floor(nível * 0.9))`.
- Dado XP por classificação: crítico `1d10`, sucesso `1d8`, quase `1d6`, falha `1d4`.
- XP bruto: soma de uma rolagem por hora.
- Se a diferença da rolagem principal for positiva, XP bruto recebe `×1.2` arredondado.
- Classificação: crítico `diferença >= 5`, sucesso `>= 0`, quase `>= -2`, falha abaixo.
- Bônus de Sorte: `floor(Sorte/25)`.
- Bônus do mestre limitado entre 0 e 20 no cliente.

### Artes

- Custos por dominância: 100, 250, 500, 1.000, 2.000.
- Multiplicadores:
  - Simples 1;
  - Comum 1,25;
  - Incomum 1,5;
  - Complexa 2;
  - Superior 2,5;
  - Avançada 3;
  - Extrema 4;
  - Transcendente 5.
- Dominância máxima: 5.
- Obstáculo híbrido: base 5 + complexidade + dominância×2 + afinidade + modificadores.

### Aptidões

- Custo base: `50 * (nívelAtual + 1)^2`.
- Usa os mesmos multiplicadores de complexidade das Artes.
- Até nível máximo cadastrado.
- Níveis treinados são marcados em `origemNiveis` como `treinamento`.

### Híbrida

- Complexidades: modificadores de 0 a 10.
- Afinidades: Incompatível +5 até Perfeita -5.
- Aptidões: modificador por nível igual ao próprio nível.
- Artes: modificador por dominância igual a dominância×2.
- Obstáculo final mínimo: 1.

## Balanceamento calculado sem alterações

A simulação anterior que misturou bônus -5 a +20 não foi usada como cenário final, pois não representa uma distribuição marginal válida. Resultados puros por d6 requerem enumeração separada por bônus.

Cenários úteis já determináveis:

- Bônus positivo torna a dificuldade menos efetiva; bônus acima de 20 pode dominar outros fatores, mas esta opção foi limitada a 20 pelo código cliente.
- Sorte pode aumentar ou garantir sucesso, mas a distribuição real depende do nível e bônus do mestre.
- Aptidão nível 8 usa custo base `50 * 81 = 4050` antes do multiplicador de complexidade.
- Aprendizado de Arte no Comum exige aproximadamente 125 XP na dominância 1, 312,5 arredondado para 313 na dominância 2, 625 na 3 e 1250 na 4, somando 2300 no percurso completo.

Nenhuma fórmula foi alterada nesta etapa.

## Consumo aproximado do Firestore

- Abrir central: 1 leitura da ficha já fornecida pela aba mais leituras de catálogos/cache, Arts, Aptidões e progresso conforme montagens.
- Catálogos passam por cache em memória por 10 minutos.
- Arts/Aptidões/progressos têm cache de subcoleção conforme implementação existente.
- Concluir sessão: aproximadamente 4 leituras na transação (`personagem`, `sessão`, `progresso`, registro de Arte/Aptidão) e até 5 escritas por caminhos internos.
- Atributo: aproximadamente 2 leituras e 2 escritas.
- Publicação: 2 leituras de transação e 1 escrita da mensagem mais 1 atualização da sessão.
- Reenvio futuro deve reutilizar `chatPublicacao` e não reler/reaplicar recompensas.
- Histórico: uma consulta de 20 registros por página, no máximo 21 documentos para detectar `temMais`.

## Validações executadas

### Ficha

- `npm run lint`: aprovado.
- `npm run build`: aprovado.
- Testes específicos de treinamento: 74 testes aprovados em 12 arquivos.
- Suíte completa: 130 arquivos e 1.388 testes aprovados.
- Nenhuma validação visual real foi realizada nesta sessão.

### Re:Master

- `npm run lint`: aprovado.
- `npm run build`: aprovado.
- Suite oficial com emulador: 121 arquivos e 1.517 testes aprovados.
- Testes unitários sem emulador: 1.502 aprovados em 120 arquivos; 15 testes Firestore exigiram emulador e foram separados pela suíte oficial.

### Arquivos compartilhados

- `chat.js`: sincronizado.
- `ChatMensagem.jsx`: sincronizado.
- `TreinamentoMensagem.jsx`: sincronizado.
- Restam divergências não relacionadas em `ConfirmDialog.jsx` e seu teste.

Não foram alterados `ConfirmDialog` nem outros componentes fora do escopo do treinamento nesta etapa.

## Arquivos modificados nesta etapa

- `src/pages/Personagens/Ficha/treinamento/TreinamentoHistoricoModal.jsx`
- `src/pages/Personagens/Ficha/treinamento/TreinamentoHistoricoModal.test.jsx`
- Arquivos compartilhados sincronizados no Re:Master:
  - `src/common/utils/chat.js`
  - `src/components/Chat/ChatMensagem.jsx`
  - `src/components/Chat/TreinamentoMensagem.jsx`

## Funções reaproveitadas

- `filtrarSessoesTreinamento`.
- `normalizarSessaoTreinamento`.
- `resumirSessoesTreinamento`.
- `calcularResetAptidao`.
- `criarMensagemTreinamento`.
- `publicarResultadoTreinamentoNoChat`.
- `campanhaDeRolagem`.

## Decisões pendentes

1. Aprovar tratamento confiável no backend ou validação explícita nas regras do Firestore para impedir alteração direta de XP, níveis, dominâncias, origem dos níveis e sessões.
2. Aprovar contrato oficial das mensagens `tipo: treinamento` nas regras de `chatMensagens`.
3. Aprovar política da experiência acumulada após reset de Aptidões.
4. Aprovar balanceamento das fórmulas autorais marcadas no código antes de qualquer ajuste.
5. Aprovar interface no Banco de Dados para complexidade, requisitos, afinidade, atributos associados e percentuais adicionais.
6. Aprovar estratégia de reenvio automático e estado visual pendente/falha no histórico.
7. Aprovar uma política segura para registros duplicados antigos de Artes, sem migração destrutiva.

## Estado final

As implementações de treinamento foram consolidadas e validadas em testes e builds disponíveis. O sistema não está declarado 100% concluído enquanto persistirem pendências de segurança real no Firestore, reenvio automático do chat, regras do novo tipo de mensagem e decisão sobre experiência acumulada após reset de Aptidões.
