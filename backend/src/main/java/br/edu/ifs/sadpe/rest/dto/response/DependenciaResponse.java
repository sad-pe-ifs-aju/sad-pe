package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record DependenciaResponse(
    Integer id,
    Long idAluno,
    Integer idDisciplina,
    Short anoLetivo,
    BigDecimal notaFinal
) {
}
