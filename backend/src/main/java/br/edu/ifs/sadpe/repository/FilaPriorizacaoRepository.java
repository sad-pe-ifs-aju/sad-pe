package br.edu.ifs.sadpe.repository;

import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class FilaPriorizacaoRepository {

  private final JdbcClient jdbcClient;

  public FilaPriorizacaoRepository(JdbcClient jdbcClient) {
    this.jdbcClient = jdbcClient;
  }

  public List<ItemFilaPriorizacaoResponse> buscarFilaAtual() {
    return jdbcClient.sql("""
        SELECT posicao, id_aluno, curso, serie_atual, score, nivel_urgencia,
               ano_letivo, bimestre
        FROM vw_fila_atual
        ORDER BY posicao, id_aluno
        """)
        .query((row, index) -> new ItemFilaPriorizacaoResponse(
            row.getInt("posicao"),
            row.getString("id_aluno"),
            row.getString("curso"),
            row.getObject("serie_atual", Integer.class),
            row.getBigDecimal("score"),
            row.getString("nivel_urgencia"),
            row.getInt("ano_letivo"),
            row.getInt("bimestre")))
        .list();
  }
}
