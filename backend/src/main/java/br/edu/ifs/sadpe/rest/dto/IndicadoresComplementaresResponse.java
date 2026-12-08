package br.edu.ifs.sadpe.rest.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Resposta de {@code GET /api/indicadores/complementares}.
 *
 * <p>Não contém dados pessoais: somente agregados (contagens e médias).
 */
public record IndicadoresComplementaresResponse(
    FrequenciaFilaAtual frequenciaFilaAtual,
    Atendimentos atendimentos
) {

  /**
   * Frequência da fila atual (execução mais recente de {@code vw_fila_atual}).
   *
   * <p>{@code anoLetivo}, {@code bimestreExecucao}, {@code frequenciaPonderadaMediaPct} e
   * {@code coberturaPct} são {@code null} quando não há base para calculá-los (fila vazia ou
   * nenhum estudante com frequência registrada). Nunca são devolvidos como 0 nesses casos.
   */
  public record FrequenciaFilaAtual(
      Integer anoLetivo,
      Integer bimestreExecucao,
      String descricao,
      String formula,
      BigDecimal frequenciaPonderadaMediaPct,
      long estudantesNaFila,
      long estudantesComDados,
      BigDecimal coberturaPct
  ) {
  }

  /** Atendimentos registrados em toda a tabela {@code atendimentos} (sem recorte de período). */
  public record Atendimentos(
      long totalRegistros,
      List<Contagem> porSituacao,
      List<Contagem> porResultado,
      TaxaMelhora taxaMelhora
  ) {
  }

  public record Contagem(String descricao, long total) {
  }

  /** {@code taxaPct} é {@code null} quando {@code denominador} é 0. */
  public record TaxaMelhora(
      long comMelhora,
      long semMelhora,
      long denominador,
      BigDecimal taxaPct,
      String criterio
  ) {
  }
}
