package br.edu.ifs.sadpe.rest.dto.response;

public record DisciplinaResponse(
    Integer id,
    String codigo,
    Integer idCurso,
    Byte serie,
    Integer idComponente,
    Integer cargaHoraria
) {
}
