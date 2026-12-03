package br.edu.ifs.sadpe.rest.dto.response;

public record PriorizacaoAlunoResponse(
    Integer idExecucao,
    Long idAluno,
    Integer posicao
) {
}
