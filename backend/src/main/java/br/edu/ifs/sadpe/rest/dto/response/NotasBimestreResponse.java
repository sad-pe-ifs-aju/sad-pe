package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;

public record NotasBimestreResponse(
    Integer idNota,
    Byte bimestre,
    BigDecimal valor
) {
}
