package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record LimitesUrgenciaResponse(
    Integer idConjuntoPeso,
    Byte bimestre,
    Integer idNivelUrgencia,
    BigDecimal scoreMinimo
) {
}
