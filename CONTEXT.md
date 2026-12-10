# Fidèle

Site que autentica peças de grife por fotos, com IA, e emite um certificado verificável.

## Language

**Análise**:
Um pedido de autenticação de uma peça: as fotos enviadas de uma vez e o veredito que elas receberam. Gasta um crédito.
_Avoid_: pedido, verificação, consulta

**Veredito**:
O resultado de uma Análise: Original, Falsa ou Inconclusivo.

**Inconclusivo**:
Veredito em que a Fidèle não afirma nada sobre a peça; o crédito volta. Mandar fotos melhores depois é uma Análise nova, não a continuação desta.

**Certificado**:
O documento público que nasce de uma Análise com veredito Original, ligado às fotos daquela Análise. Não existe "peça" como coisa separada da Análise. Tem um estado: Válido ou Revogado. A página pública mostra código, marca, tipo de peça, data, fotos e estado; nunca o nome, o e-mail ou a confiança da IA. Um Certificado continua válido quando o checklist da marca muda; só cai por Revogação. Falsa e Inconclusivo nunca têm página pública.

**Revogação**:
Cancelamento de um Certificado depois de emitido, quando se prova que a peça é réplica. Qualquer pessoa pode reportar um problema pela página pública; o Théo decide. O Certificado não é apagado: a página pública passa a mostrar "Revogado" e a data, e quem pediu a Análise recebe o crédito de volta. Quem pediu e quem reportou (se deixou e-mail) são avisados por e-mail.
_Avoid_: cancelar, apagar, excluir certificado

**Contestação**:
Pedido de quem fez a Análise para rever um veredito Falsa. Decidida pelo Théo, à mão, não pela IA, em até 7 dias. Só o veredito Falsa pode ser contestado, até 30 dias depois da Análise, com fotos extras (comprovante de compra opcional). Contestação aceita devolve o crédito e marca a Análise, mas nunca gera Certificado; as fotos dela entram na Base de referência e no teste da marca. Quem pediu recebe e-mail com a decisão.
_Avoid_: reclamação, recurso

**Base de referência**:
O conhecimento de uma marca enviado à IA em cada Análise: o checklist (pontos críticos e secundários) e fotos de exemplo de peças originais e réplicas.
_Avoid_: treino, dataset

## Relationships

- Uma **Análise** gasta um crédito e tem um **Veredito**
- Uma **Análise** Original gera exatamente um **Certificado**
- Um **Certificado** pode sofrer uma **Revogação**
- Uma **Análise** Falsa pode ter uma **Contestação**

## Flagged ambiguities

- "Só IA, sem revisor humano" (decisão de 2026-12-01) vale para a Análise. A Contestação é decidida por uma pessoa (Théo), resolvido em 2026-12-09.
