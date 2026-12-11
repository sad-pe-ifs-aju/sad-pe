package br.edu.ifs.sadpe.rest.dto.response;

import java.time.LocalDate;

public record AtendimentoHistoricoResponse(
    String idAtendimento,
    String codigoIntervencao,
    String intervencao,
    String executor,
    String situacao,
    String resultado,
    LocalDate dataInicio,
    LocalDate dataFim,
    String observacao
) {
}
