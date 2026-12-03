package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record NotaResponse(
    Integer id,
    Integer idMatriculaSerie,
    Integer idDisciplina,
    BigDecimal mediaAnual,
    BigDecimal provaFinal,
    BigDecimal mediaFinal,
    BigDecimal frequenciaPct
) {
}
