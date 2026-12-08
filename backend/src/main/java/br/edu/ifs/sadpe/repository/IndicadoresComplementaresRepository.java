package br.edu.ifs.sadpe.repository;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Consultas somente de leitura para {@code GET /api/indicadores/complementares}. */
@Repository
public class IndicadoresComplementaresRepository {

  /** Cabeçalho da execução atual. Com fila vazia: ano e bimestre {@code null}, total 0. */
  public record CabecalhoFila(Integer anoLetivo, Integer bimestre, long estudantesNaFila) {
  }

  /** Quantidade de atendimentos para um par (situação, resultado). */
  public record ContagemAtendimento(String situacao, String resultado, long total) {
  }

  private final JdbcClient jdbcClient;

  public IndicadoresComplementaresRepository(JdbcClient jdbcClient) {
    this.jdbcClient = jdbcClient;
  }

  /**
   * {@code vw_fila_atual} já devolve somente a execução mais recente; por isso todas as linhas têm
   * o mesmo ano letivo e bimestre. COUNT(DISTINCT) protege contra linhas repetidas por aluno.
   */
  public CabecalhoFila buscarCabecalhoFila() {
    return jdbcClient.sql("""
        SELECT MAX(ano_letivo)            AS ano_letivo,
               MAX(bimestre)              AS bimestre,
               COUNT(DISTINCT id_aluno)   AS estudantes
        FROM vw_fila_atual
        """)
        .query((row, index) -> new CabecalhoFila(
            row.getObject("ano_letivo", Integer.class),
            row.getObject("bimestre", Integer.class),
            row.getLong("estudantes")))
        .single();
  }

  /**
   * Frequência ponderada por carga horária de cada estudante da fila atual, considerando as
   * notas da matrícula do mesmo {@code ano_letivo} da execução. Só entram frequências não nulas
   * em disciplinas com carga horária positiva; estudante sem nenhuma linha válida não aparece
   * (não vira 0).
   *
   * <p>Não devolve identificador de aluno: só os valores, para o cálculo da média.
   */
  public List<BigDecimal> buscarFrequenciaPonderadaPorEstudante() {
    return jdbcClient.sql("""
        SELECT SUM(n.frequencia_pct * d.carga_horaria) / SUM(d.carga_horaria)
                 AS frequencia_ponderada
        FROM (SELECT DISTINCT id_aluno, ano_letivo FROM vw_fila_atual) f
        JOIN matriculas_serie ms ON ms.id_aluno = f.id_aluno
                                AND ms.ano_letivo = f.ano_letivo
        JOIN notas n             ON n.id_matricula_serie = ms.id_matricula_serie
        JOIN disciplinas d       ON d.id_disciplina = n.id_disciplina
        WHERE n.frequencia_pct IS NOT NULL
          AND d.carga_horaria > 0
        GROUP BY f.id_aluno
        """)
        .query((row, index) -> row.getBigDecimal("frequencia_ponderada"))
        .list();
  }

  /** Cruzamento situação x resultado de todos os atendimentos. Não lê a coluna observação. */
  public List<ContagemAtendimento> contarAtendimentosPorSituacaoEResultado() {
    return jdbcClient.sql("""
        SELECT s.nome AS situacao, r.nome AS resultado, COUNT(*) AS total
        FROM atendimentos a
        JOIN situacoes_atendimento s  ON s.id_situacao_atendimento = a.id_situacao_atendimento
        JOIN resultados_atendimento r ON r.id_resultado_atendimento = a.id_resultado_atendimento
        GROUP BY s.nome, r.nome
        ORDER BY s.nome, r.nome
        """)
        .query((row, index) -> new ContagemAtendimento(
            row.getString("situacao"),
            row.getString("resultado"),
            row.getLong("total")))
        .list();
  }
}
