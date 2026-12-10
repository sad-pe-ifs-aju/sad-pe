package br.edu.ifs.sadpe.rest.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.edu.ifs.sadpe.exception.ControllerExceptionHandler;
import br.edu.ifs.sadpe.repository.DossieAlunoRepository;
import br.edu.ifs.sadpe.repository.FilaPriorizacaoRepository;
import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse.Criterio;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse.Disciplina;
import br.edu.ifs.sadpe.service.DossieAlunoService;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class FilaPriorizacaoDossieControllerTest {

  private static final String ID_SINTETICO = "900000001";
  private static final long EXECUCAO_SINTETICA = 77L;

  private static class RepositorioFalso extends DossieAlunoRepository {
    Optional<ItemFilaComExecucao> item = Optional.empty();
    List<Criterio> criterios = List.of();
    List<Disciplina> disciplinas = List.of();
    RuntimeException falhaNaFila;
    RuntimeException falhaNasDisciplinas;
    final List<String> chamadas = new ArrayList<>();

    RepositorioFalso() {
      super(null);
    }

    @Override
    public Optional<ItemFilaComExecucao> buscarItemDaFilaAtual(String idAluno) {
      chamadas.add("fila:" + idAluno);
      if (falhaNaFila != null) {
        throw falhaNaFila;
      }
      return item.filter(i -> i.item().idAluno().equals(idAluno));
    }

    @Override
    public List<Criterio> buscarCriterios(long idExecucao, String idAluno) {
      chamadas.add("criterios:" + idExecucao + ":" + idAluno);
      return criterios;
    }

    @Override
    public List<Disciplina> buscarDisciplinas(String idAluno, int anoLetivo) {
      chamadas.add("disciplinas:" + idAluno + ":" + anoLetivo);
      if (falhaNasDisciplinas != null) {
        throw falhaNasDisciplinas;
      }
      return disciplinas;
    }
  }

  private static RepositorioFalso repositorioComAluno() {
    var repo = new RepositorioFalso();
    repo.item = Optional.of(new DossieAlunoRepository.ItemFilaComExecucao(
        EXECUCAO_SINTETICA,
        new ItemFilaPriorizacaoResponse(
            3, ID_SINTETICO, "Curso Sintético", 2, new BigDecimal("71.25"), "Alta", 2026, 3)));
    repo.criterios = List.of(
        new Criterio("CRIT_A", "Critério A", new BigDecimal("80.00"), new BigDecimal("0.40"),
            new BigDecimal("32.00")),
        new Criterio("CRIT_B", "Critério B", new BigDecimal("50.00"), new BigDecimal("0.60"),
            new BigDecimal("30.00")));
    repo.disciplinas = List.of(
        new Disciplina("DISC001", "Disciplina Sintética", new BigDecimal("6.5"),
            new BigDecimal("5.0"), null, null, new BigDecimal("82.5"), "Em curso"));
    return repo;
  }

  private static MockMvc montar(RepositorioFalso repo) {
    var controller = new FilaPriorizacaoController(
        new FilaPriorizacaoRepository(null), new DossieAlunoService(repo));
    return MockMvcBuilders.standaloneSetup(controller)
        .setControllerAdvice(new ControllerExceptionHandler())
        .build();
  }

  @Test
  void estudanteNaFila_devolve200ComContratoCompleto() throws Exception {
    var repo = repositorioComAluno();

    montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.idAluno").value(ID_SINTETICO))
        .andExpect(jsonPath("$.curso").value("Curso Sintético"))
        .andExpect(jsonPath("$.serieAtual").value(2))
        .andExpect(jsonPath("$.score").value(71.25))
        .andExpect(jsonPath("$.nivelUrgencia").value("Alta"))
        .andExpect(jsonPath("$.posicao").value(3))
        .andExpect(jsonPath("$.anoLetivo").value(2026))
        .andExpect(jsonPath("$.bimestre").value(3))
        .andExpect(jsonPath("$.criterios.length()").value(2))
        .andExpect(jsonPath("$.criterios[0].codigo").value("CRIT_A"))
        .andExpect(jsonPath("$.criterios[0].nome").value("Critério A"))
        .andExpect(jsonPath("$.criterios[0].nota").value(80.0))
        .andExpect(jsonPath("$.criterios[0].peso").value(0.4))
        .andExpect(jsonPath("$.criterios[0].contribuicao").value(32.0))
        .andExpect(jsonPath("$.disciplinas.length()").value(1))
        .andExpect(jsonPath("$.disciplinas[0].codigo").value("DISC001"))
        .andExpect(jsonPath("$.disciplinas[0].nome").value("Disciplina Sintética"))
        .andExpect(jsonPath("$.disciplinas[0].frequenciaPct").value(82.5))
        .andExpect(jsonPath("$.disciplinas[0].situacao").value("Em curso"));
  }

  @Test
  void consultasUsamAExecucaoEOAnoLetivoDoItemDaFila() throws Exception {
    var repo = repositorioComAluno();

    montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isOk());

    assertThat(repo.chamadas).containsExactly(
        "fila:" + ID_SINTETICO,
        "criterios:" + EXECUCAO_SINTETICA + ":" + ID_SINTETICO,
        "disciplinas:" + ID_SINTETICO + ":2026");
  }

  @Test
  void notasBimestraisAusentes_voltamNulasNoJson() throws Exception {
    var repo = repositorioComAluno();

    montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.disciplinas[0].notaB1").value(6.5))
        .andExpect(jsonPath("$.disciplinas[0].notaB2").value(5.0))
        .andExpect(jsonPath("$.disciplinas[0].notaB3").doesNotExist())
        .andExpect(jsonPath("$.disciplinas[0].notaB4").doesNotExist());

    String json = montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andReturn().getResponse().getContentAsString();
    assertThat(json).contains("\"notaB3\":null").contains("\"notaB4\":null");
  }

  @Test
  void semDisciplinasNemCriterios_devolveListasVaziasSemInventarDados() throws Exception {
    var repo = repositorioComAluno();
    repo.criterios = List.of();
    repo.disciplinas = List.of();

    montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.criterios.length()").value(0))
        .andExpect(jsonPath("$.disciplinas.length()").value(0));
  }

  @Test
  void respostaNaoTrazCalculosNemDadosDeAtendimento() throws Exception {
    String json = montar(repositorioComAluno())
        .perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andReturn().getResponse().getContentAsString();

    assertThat(json)
        .doesNotContain("media")
        .doesNotContain("frequenciaGeral")
        .doesNotContain("atendimento")
        .doesNotContain("intervenc")
        .doesNotContain("observac")
        .doesNotContain("faixa");
  }

  @Test
  void estudanteForaDaFilaAtual_devolve404() throws Exception {
    var repo = repositorioComAluno();

    String json = montar(repo).perform(get("/api/priorizacao/fila-atual/900000999"))
        .andExpect(status().isNotFound())
        .andReturn().getResponse().getContentAsString();

    assertThat(json).doesNotContain("criterios").doesNotContain("disciplinas");
    assertThat(repo.chamadas).containsExactly("fila:900000999");
  }

  @Test
  void identificadorNaoNumerico_devolve404SemConsultarOBanco() throws Exception {
    var repo = repositorioComAluno();
    MockMvc mvc = montar(repo);

    mvc.perform(get("/api/priorizacao/fila-atual/900000001abc")).andExpect(status().isNotFound());
    mvc.perform(get("/api/priorizacao/fila-atual/abc")).andExpect(status().isNotFound());

    assertThat(repo.chamadas).isEmpty();
  }

  @Test
  void falhaNaConsultaDaFila_viraErro503() throws Exception {
    var repo = repositorioComAluno();
    repo.falhaNaFila = new DataAccessResourceFailureException("detalhe interno do banco");

    String json = montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isServiceUnavailable())
        .andReturn().getResponse().getContentAsString();

    assertThat(json).doesNotContain("detalhe interno do banco").doesNotContain("idAluno");
  }

  @Test
  void falhaNaConsultaDeDisciplinas_naoDevolveSucessoParcial() throws Exception {
    var repo = repositorioComAluno();
    repo.falhaNasDisciplinas = new DataAccessResourceFailureException("detalhe interno do banco");

    String json = montar(repo).perform(get("/api/priorizacao/fila-atual/" + ID_SINTETICO))
        .andExpect(status().isServiceUnavailable())
        .andReturn().getResponse().getContentAsString();

    assertThat(json).doesNotContain("detalhe interno do banco").doesNotContain("criterios");
  }

  @Test
  void rotaEhSomenteGet() throws Exception {
    MockMvc mvc = montar(repositorioComAluno());
    String rota = "/api/priorizacao/fila-atual/" + ID_SINTETICO;

    mvc.perform(post(rota)).andExpect(status().isMethodNotAllowed());
    mvc.perform(put(rota)).andExpect(status().isMethodNotAllowed());
    mvc.perform(patch(rota)).andExpect(status().isMethodNotAllowed());
    mvc.perform(delete(rota)).andExpect(status().isMethodNotAllowed());
  }
}
