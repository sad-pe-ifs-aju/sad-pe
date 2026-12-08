package br.edu.ifs.sadpe.rest.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.edu.ifs.sadpe.exception.ControllerExceptionHandler;
import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository;
import br.edu.ifs.sadpe.service.IndicadoresComplementaresService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

/** Sem Spring context e sem banco: o repositório é substituído por dados sintéticos. */
class IndicadoresComplementaresControllerTest {

  /** Repositório falso (null no JdbcClient: nenhum método real é chamado). */
  private static class RepositorioFalso extends IndicadoresComplementaresRepository {
    CabecalhoFila cabecalho = new CabecalhoFila(null, null, 0);
    List<BigDecimal> frequencias = List.of();
    List<ContagemAtendimento> contagens = List.of();
    RuntimeException falha;

    RepositorioFalso() {
      super(null);
    }

    @Override
    public CabecalhoFila buscarCabecalhoFila() {
      if (falha != null) {
        throw falha;
      }
      return cabecalho;
    }

    @Override
    public List<BigDecimal> buscarFrequenciaPonderadaPorEstudante() {
      return frequencias;
    }

    @Override
    public List<ContagemAtendimento> contarAtendimentosPorSituacaoEResultado() {
      return contagens;
    }
  }

  private static MockMvc montar(RepositorioFalso repo) {
    var controller = new IndicadoresComplementaresController(
        new IndicadoresComplementaresService(repo));
    return MockMvcBuilders.standaloneSetup(controller)
        .setControllerAdvice(new ControllerExceptionHandler())
        .build();
  }

  @Test
  void baseSemAtendimentos_devolveZerosETaxaNullNoJson() throws Exception {
    var repo = new RepositorioFalso();
    repo.cabecalho = new IndicadoresComplementaresRepository.CabecalhoFila(2026, 4, 2);
    repo.frequencias = List.of(new BigDecimal("88.5"), new BigDecimal("91.5"));

    String json = montar(repo).perform(get("/api/indicadores/complementares"))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsString();

    assertThat(json)
        .contains("\"anoLetivo\":2026")
        .contains("\"bimestreExecucao\":4")
        .contains("\"estudantesNaFila\":2")
        .contains("\"estudantesComDados\":2")
        .contains("\"totalRegistros\":0")
        .contains("\"denominador\":0")
        .contains("\"taxaPct\":null");
  }

  @Test
  void filaVazia_devolve200ComCamposNulos() throws Exception {
    String json = montar(new RepositorioFalso()).perform(get("/api/indicadores/complementares"))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsString();

    assertThat(json)
        .contains("\"anoLetivo\":null")
        .contains("\"frequenciaPonderadaMediaPct\":null")
        .contains("\"coberturaPct\":null")
        .contains("\"estudantesNaFila\":0");
  }

  @Test
  void falhaDeBanco_viraErro503_enaoSucessoFicticio() throws Exception {
    var repo = new RepositorioFalso();
    repo.falha = new DataAccessResourceFailureException("detalhe interno do banco");

    String json = montar(repo).perform(get("/api/indicadores/complementares"))
        .andExpect(status().isServiceUnavailable())
        .andReturn().getResponse().getContentAsString();

    assertThat(json).doesNotContain("detalhe interno do banco").doesNotContain("totalRegistros");
  }

  @Test
  void rotaEhSomenteGet() throws Exception {
    MockMvc mvc = montar(new RepositorioFalso());

    mvc.perform(post("/api/indicadores/complementares")).andExpect(status().isMethodNotAllowed());
    mvc.perform(put("/api/indicadores/complementares")).andExpect(status().isMethodNotAllowed());
    mvc.perform(delete("/api/indicadores/complementares"))
        .andExpect(status().isMethodNotAllowed());
  }
}
