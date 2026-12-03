package br.edu.ifs.sadpe.rest.dto.response;

import java.time.LocalDate;

public record AtendimentoResponse(
    Long id,
    Long idAluno,
    LocalDate dataInicio,
    LocalDate dataFim,
    String observacao
) {
}
