package br.edu.ifs.sadpe.service;

import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository;
import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository.CabecalhoFila;
import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository.ContagemAtendimento;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.Atendimentos;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.Contagem;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.FrequenciaFilaAtual;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.TaxaMelhora;
import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IndicadoresComplementaresService {

  static final String SITUACAO_EM_ANDAMENTO = "Em andamento";
  static final String SITUACAO_CONCLUIDO = "Concluído";
  static final String SITUACAO_CANCELADO = "Cancelado";

  static final String RESULTADO_NAO_AVALIADO = "Não avaliado";
  static final String RESULTADO_COM_MELHORA = "Com melhora";
  static final String RESULTADO_SEM_MELHORA = "Sem melhora";

  static final String DESCRICAO_FREQUENCIA =
      "Frequência do ano letivo da execução (não é a frequência do bimestre)";
  static final String FORMULA_FREQUENCIA =
      "Por estudante: SUM(frequencia_pct * carga_horaria) / SUM(carga_horaria), somente com "
          + "frequência não nula e carga horária positiva. Indicador geral: média aritmética "
          + "dos valores dos estudantes, cada um com o mesmo peso.";
  static final String CRITERIO_TAXA_MELHORA =
      "Com melhora / (Com melhora + Sem melhora), somente atendimentos Concluídos com "
          + "resultado avaliado";

  private static final BigDecimal CEM = BigDecimal.valueOf(100);

  private final IndicadoresComplementaresRepository repository;

  public IndicadoresComplementaresService(IndicadoresComplementaresRepository repository) {
    this.repository = repository;
  }

  /**
   * As três consultas rodam na mesma transação somente leitura, para que ano/bimestre, cobertura
   * e médias venham do mesmo instante (no MySQL/InnoDB, snapshot REPEATABLE READ).
   */
  @Transactional(readOnly = true)
  public IndicadoresComplementaresResponse buscar() {
    CabecalhoFila cabecalho = repository.buscarCabecalhoFila();
    List<BigDecimal> frequencias = cabecalho.estudantesNaFila() == 0
        ? List.of()
        : repository.buscarFrequenciaPonderadaPorEstudante();
    List<ContagemAtendimento> contagens = repository.contarAtendimentosPorSituacaoEResultado();

    return new IndicadoresComplementaresResponse(
        consolidarFrequencia(cabecalho, frequencias),
        consolidarAtendimentos(contagens));
  }

  static FrequenciaFilaAtual consolidarFrequencia(
      CabecalhoFila cabecalho, List<BigDecimal> frequenciasPorEstudante) {
    long naFila = cabecalho.estudantesNaFila();
    long comDados = frequenciasPorEstudante.size();

    if (comDados > naFila) {
      // Dado inconsistente: melhor falhar (HTTP 500) do que devolver cobertura acima de 100%.
      throw new IllegalStateException(
          "Há mais estudantes com frequência (" + comDados + ") do que na fila (" + naFila + ")");
    }

    BigDecimal media = null;
    if (comDados > 0) {
      BigDecimal soma = frequenciasPorEstudante.stream()
          .reduce(BigDecimal.ZERO, BigDecimal::add);
      media = soma.divide(BigDecimal.valueOf(comDados), MathContext.DECIMAL128)
          .setScale(2, RoundingMode.HALF_UP);
    }

    BigDecimal cobertura = null;
    if (naFila > 0) {
      cobertura = BigDecimal.valueOf(comDados).multiply(CEM)
          .divide(BigDecimal.valueOf(naFila), 2, RoundingMode.HALF_UP);
    }

    return new FrequenciaFilaAtual(
        cabecalho.anoLetivo(),
        cabecalho.bimestre(),
        DESCRICAO_FREQUENCIA,
        FORMULA_FREQUENCIA,
        media,
        naFila,
        comDados,
        cobertura);
  }

  static Atendimentos consolidarAtendimentos(List<ContagemAtendimento> contagens) {
    // Começa com as categorias conhecidas zeradas: base vazia devolve zeros, não lista vazia.
    Map<String, Long> porSituacao = new LinkedHashMap<>();
    porSituacao.put(SITUACAO_EM_ANDAMENTO, 0L);
    porSituacao.put(SITUACAO_CONCLUIDO, 0L);
    porSituacao.put(SITUACAO_CANCELADO, 0L);

    Map<String, Long> porResultado = new LinkedHashMap<>();
    porResultado.put(RESULTADO_NAO_AVALIADO, 0L);
    porResultado.put(RESULTADO_COM_MELHORA, 0L);
    porResultado.put(RESULTADO_SEM_MELHORA, 0L);

    long total = 0;
    long comMelhora = 0;
    long semMelhora = 0;

    for (ContagemAtendimento c : contagens) {
      total += c.total();
      porSituacao.merge(c.situacao(), c.total(), Long::sum);
      porResultado.merge(c.resultado(), c.total(), Long::sum);

      if (SITUACAO_CONCLUIDO.equals(c.situacao())) {
        if (RESULTADO_COM_MELHORA.equals(c.resultado())) {
          comMelhora += c.total();
        } else if (RESULTADO_SEM_MELHORA.equals(c.resultado())) {
          semMelhora += c.total();
        }
      }
    }

    long denominador = comMelhora + semMelhora;
    BigDecimal taxa = denominador == 0
        ? null // sem base de cálculo: nunca 0%
        : BigDecimal.valueOf(comMelhora).multiply(CEM)
            .divide(BigDecimal.valueOf(denominador), 2, RoundingMode.HALF_UP);

    return new Atendimentos(
        total,
        paraLista(porSituacao),
        paraLista(porResultado),
        new TaxaMelhora(comMelhora, semMelhora, denominador, taxa, CRITERIO_TAXA_MELHORA));
  }

  private static List<Contagem> paraLista(Map<String, Long> mapa) {
    return mapa.entrySet().stream()
        .map(e -> new Contagem(e.getKey(), e.getValue()))
        .toList();
  }
}
