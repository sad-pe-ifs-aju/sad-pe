package br.edu.ifs.sadpe.rest.dto;

import java.math.BigDecimal;

public record ItemFilaPriorizacaoResponse(
    int posicao,
    String idAluno,
    String curso,
    Integer serieAtual,
    BigDecimal score,
    String nivelUrgencia,
    int anoLetivo,
    int bimestre
) {
}
