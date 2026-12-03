package br.edu.ifs.sadpe.rest.dto.response;

public record MatriculasSerieResponse(
    Integer id,
    Long idAluno,
    Short anoLetivo,
    Byte serie
) {
}
