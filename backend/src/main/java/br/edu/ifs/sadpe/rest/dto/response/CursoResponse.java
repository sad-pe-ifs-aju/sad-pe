package br.edu.ifs.sadpe.rest.dto.response;

public record CursoResponse(
    Integer id,
    String nome,
    Integer idCampus,
    Integer vagasAnuais,
    Integer duracaoAnos
) {
}
