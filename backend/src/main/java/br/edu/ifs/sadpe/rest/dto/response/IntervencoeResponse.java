package br.edu.ifs.sadpe.rest.dto.response;

public record IntervencoeResponse(
    Integer id,
    String codigo,
    String nome,
    Integer idExecutor,
    String descricaoGatilho,
    Boolean ativa
) {
}
