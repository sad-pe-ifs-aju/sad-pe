package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record AlunoResponse(
    Long id,
    Short anoIngresso,
    String sexo,
    Byte idadeIngresso,
    Boolean escolaOrigemPublica,
    BigDecimal distanciaCampusKm,
    BigDecimal notaProcessoSeletivo,
    Boolean recebeAuxilioEstudantil,
    Byte totalRetencoes,
    Short anoSaida
) {
}
