package br.edu.ifs.sadpe.rest.dto.response;

public record PriorizacaoCriterioResponse(
    Integer idExecucao,
    Long idAluno,
    Integer idCriterio,
    Byte nota
) {
}
