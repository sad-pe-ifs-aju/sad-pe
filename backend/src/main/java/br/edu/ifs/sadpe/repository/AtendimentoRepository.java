package br.edu.ifs.sadpe.repository;

import br.edu.ifs.sadpe.rest.dto.response.AtendimentoHistoricoResponse;
import br.edu.ifs.sadpe.rest.dto.response.IntervencaoCatalogoResponse;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class AtendimentoRepository {

  private static final String CONSULTA_ATENDIMENTOS = """
      SELECT a.id_atendimento, i.codigo, i.nome AS intervencao, e.nome AS executor,
             s.nome AS situacao, r.nome AS resultado, a.data_inicio, a.data_fim, a.observacao
      FROM atendimentos a
      JOIN intervencoes i ON i.id_intervencao = a.id_intervencao
      JOIN executores e ON e.id_executor = i.id_executor
      JOIN situacoes_atendimento s ON s.id_situacao_atendimento = a.id_situacao_atendimento
      JOIN resultados_atendimento r ON r.id_resultado_atendimento = a.id_resultado_atendimento
      """;

  private final JdbcClient jdbc;

  public AtendimentoRepository(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  public List<IntervencaoCatalogoResponse> listarCatalogo() {
    return jdbc.sql("""
        SELECT i.id_intervencao, i.codigo, i.nome, e.nome AS executor, i.descricao_gatilho
        FROM intervencoes i
        JOIN executores e ON e.id_executor = i.id_executor
        WHERE i.ativa = TRUE
        ORDER BY i.codigo
        """).query((row, index) -> new IntervencaoCatalogoResponse(
          row.getInt("id_intervencao"), row.getString("codigo"), row.getString("nome"),
          row.getString("executor"), row.getString("descricao_gatilho")
        )).list();
  }

  public boolean existeAluno(long idAluno) {
    return jdbc.sql("SELECT EXISTS (SELECT 1 FROM alunos WHERE id_aluno = :idAluno)")
        .param("idAluno", idAluno)
        .query(Boolean.class)
        .single();
  }

  public List<AtendimentoHistoricoResponse> buscarHistorico(long idAluno) {
    return jdbc.sql(CONSULTA_ATENDIMENTOS + """
        WHERE a.id_aluno = :idAluno
        ORDER BY a.data_inicio DESC, a.id_atendimento DESC
        """)
        .param("idAluno", idAluno)
        .query(AtendimentoRepository::mapearAtendimento)
        .list();
  }

  public Optional<AtendimentoHistoricoResponse> registrar(
      long idAluno, int idIntervencao, String observacao) {
    var chave = new GeneratedKeyHolder();
    int inseridos = jdbc.sql("""
        INSERT INTO atendimentos
            (id_aluno, id_intervencao, id_situacao_atendimento, id_resultado_atendimento,
             data_inicio, observacao)
        SELECT :idAluno, i.id_intervencao, 1, 1, CURRENT_DATE, :observacao
        FROM intervencoes i
        WHERE i.id_intervencao = :idIntervencao AND i.ativa = TRUE
        """)
        .param("idAluno", idAluno)
        .param("idIntervencao", idIntervencao)
        .param("observacao", observacao, java.sql.Types.VARCHAR)
        .update(chave, "id_atendimento");
    if (inseridos == 0) {
      return Optional.empty();
    }

    Number id = chave.getKey();
    if (id == null) {
      throw new IllegalStateException("O MySQL não retornou a chave do atendimento registrado.");
    }
    return Optional.of(jdbc.sql(CONSULTA_ATENDIMENTOS + "WHERE a.id_atendimento = :id")
        .param("id", id.longValue())
        .query(AtendimentoRepository::mapearAtendimento)
        .single());
  }

  private static AtendimentoHistoricoResponse mapearAtendimento(ResultSet row, int index)
      throws SQLException {
    return new AtendimentoHistoricoResponse(
        row.getString("id_atendimento"),
        row.getString("codigo"),
        row.getString("intervencao"),
        row.getString("executor"),
        row.getString("situacao"),
        row.getString("resultado"),
        row.getObject("data_inicio", LocalDate.class),
        row.getObject("data_fim", LocalDate.class),
        row.getString("observacao"));
  }
}
