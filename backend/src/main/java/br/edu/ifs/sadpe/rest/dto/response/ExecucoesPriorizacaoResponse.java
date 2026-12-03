package br.edu.ifs.sadpe.rest.dto.response;

import java.time.Instant;

public record ExecucoesPriorizacaoResponse(
    Integer id,
    Short anoLetivo,
    Byte bimestre,
    Integer idConjuntoPeso,
    Instant executadaEm
) {
}
