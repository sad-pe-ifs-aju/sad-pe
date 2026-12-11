package br.edu.ifs.sadpe.rest.dto;

import java.math.BigDecimal;
import java.util.List;

public record IndicadoresComplementaresResponse(
    FrequenciaFilaAtual frequenciaFilaAtual,
    Atendimentos atendimentos
) {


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

  public record Atendimentos(
      long totalRegistros,
      List<Contagem> porSituacao,
      List<Contagem> porResultado,
      TaxaMelhora taxaMelhora
  ) {
  }

  public record Contagem(String descricao, long total) {
  }

  public record TaxaMelhora(
      long comMelhora,
      long semMelhora,
      long denominador,
      BigDecimal taxaPct,
      String criterio
  ) {
  }
}
