package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record PesosCriterioResponse(
    Integer idConjuntoPeso,
    Integer idCriterio,
    BigDecimal peso
) {
}
