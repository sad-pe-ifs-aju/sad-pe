package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record ComponenteResponse(
    Integer id,
    String nome,
    BigDecimal pesoExatas
) {
}
