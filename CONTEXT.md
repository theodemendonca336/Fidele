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
O documento público que nasce de uma Análise com veredito Original, ligado às fotos daquela Análise. Não existe "peça" como coisa separada da Análise.

**Revogação**:
Cancelamento de um Certificado depois de emitido, quando se prova que a peça é réplica. O Certificado não é apagado: a página pública passa a mostrar "Revogado" e a data.
_Avoid_: cancelar, apagar, excluir certificado

**Contestação**:
Pedido de quem fez a Análise para rever um veredito Falsa. Decidida pelo Théo, à mão, não pela IA. Só o veredito Falsa pode ser contestado.
_Avoid_: reclamação, recurso

## Relationships

- Uma **Análise** gasta um crédito e tem um **Veredito**
- Uma **Análise** Original gera exatamente um **Certificado**
- Um **Certificado** pode sofrer uma **Revogação**
- Uma **Análise** Falsa pode ter uma **Contestação**

## Flagged ambiguities

- "Só IA, sem revisor humano" (decisão de 2026-12-01) vale para a Análise. A Contestação é decidida por uma pessoa (Théo), resolvido em 2026-12-09.
