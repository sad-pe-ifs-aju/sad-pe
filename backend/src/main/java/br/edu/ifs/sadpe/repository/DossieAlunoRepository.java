package br.edu.ifs.sadpe.repository;

import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse.Criterio;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse.Disciplina;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class DossieAlunoRepository {

  public record ItemFilaComExecucao(long idExecucao, ItemFilaPriorizacaoResponse item) {
  }

  private final JdbcClient jdbcClient;

  public DossieAlunoRepository(JdbcClient jdbcClient) {
    this.jdbcClient = jdbcClient;
  }

  public Optional<ItemFilaComExecucao> buscarItemDaFilaAtual(String idAluno) {
    return jdbcClient.sql("""
        SELECT id_execucao, posicao, id_aluno, curso, serie_atual, score, nivel_urgencia,
               ano_letivo, bimestre
        FROM vw_fila_atual
        WHERE id_aluno = :idAluno
        """)
        .param("idAluno", idAluno)
        .query((row, index) -> new ItemFilaComExecucao(
            row.getLong("id_execucao"),
            new ItemFilaPriorizacaoResponse(
                row.getInt("posicao"),
                row.getString("id_aluno"),
                row.getString("curso"),
                row.getObject("serie_atual", Integer.class),
                row.getBigDecimal("score"),
                row.getString("nivel_urgencia"),
                row.getInt("ano_letivo"),
                row.getInt("bimestre"))))
        .optional();
  }

  public List<Criterio> buscarCriterios(long idExecucao, String idAluno) {
    return jdbcClient.sql("""
        SELECT criterio, nome_criterio, nota, peso, contribuicao
        FROM vw_explicacao_aluno
        WHERE id_execucao = :idExecucao
          AND id_aluno = :idAluno
        ORDER BY contribuicao DESC, criterio
        """)
        .param("idExecucao", idExecucao)
        .param("idAluno", idAluno)
        .query((row, index) -> new Criterio(
            row.getString("criterio"),
            row.getString("nome_criterio"),
            row.getBigDecimal("nota"),
            row.getBigDecimal("peso"),
            row.getBigDecimal("contribuicao")))
        .list();
  }

  public List<Disciplina> buscarDisciplinas(String idAluno, int anoLetivo) {
    return jdbcClient.sql("""
        SELECT d.codigo, c.nome AS nome_disciplina,
               p.nota_b1, p.nota_b2, p.nota_b3, p.nota_b4,
               n.frequencia_pct, sn.nome AS situacao
        FROM matriculas_serie ms
        JOIN notas n             ON n.id_matricula_serie = ms.id_matricula_serie
        JOIN vw_notas_pivot p    ON p.id_nota = n.id_nota
        JOIN disciplinas d       ON d.id_disciplina = n.id_disciplina
        JOIN componentes c       ON c.id_componente = d.id_componente
        JOIN situacoes_nota sn   ON sn.id_situacao_nota = n.id_situacao_nota
        WHERE ms.id_aluno = :idAluno
          AND ms.ano_letivo = :anoLetivo
        ORDER BY c.nome, d.codigo
        """)
        .param("idAluno", idAluno)
        .param("anoLetivo", anoLetivo)
        .query((row, index) -> new Disciplina(
            row.getString("codigo"),
            row.getString("nome_disciplina"),
            row.getBigDecimal("nota_b1"),
            row.getBigDecimal("nota_b2"),
            row.getBigDecimal("nota_b3"),
            row.getBigDecimal("nota_b4"),
            row.getBigDecimal("frequencia_pct"),
            row.getString("situacao")))
        .list();
  }
}
