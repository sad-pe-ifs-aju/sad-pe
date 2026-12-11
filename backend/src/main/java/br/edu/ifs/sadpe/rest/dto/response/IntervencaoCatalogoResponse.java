package br.edu.ifs.sadpe.rest.dto.response;

public record IntervencaoCatalogoResponse(
    int idIntervencao, String codigo, String nome, String executor, String descricaoGatilho
) {
}
