package br.edu.ifs.sadpe.rest.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DossieAlunoFilaResponse(
    String idAluno,
    String curso,
    Integer serieAtual,
    BigDecimal score,
    String nivelUrgencia,
    int posicao,
    int anoLetivo,
    int bimestre,
    List<Criterio> criterios,
    List<Disciplina> disciplinas
) {

  public record Criterio(
      String codigo,
      String nome,
      BigDecimal nota,
      BigDecimal peso,
      BigDecimal contribuicao
  ) {
  }

  public record Disciplina(
      String codigo,
      String nome,
      BigDecimal notaB1,
      BigDecimal notaB2,
      BigDecimal notaB3,
      BigDecimal notaB4,
      BigDecimal frequenciaPct,
      String situacao
  ) {
  }
}
