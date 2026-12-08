package br.edu.ifs.sadpe.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository.CabecalhoFila;
import br.edu.ifs.sadpe.repository.IndicadoresComplementaresRepository.ContagemAtendimento;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.Atendimentos;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.Contagem;
import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse.FrequenciaFilaAtual;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Dados sintéticos: nenhum valor aqui vem de aluno real. */
class IndicadoresComplementaresServiceTest {

  // ---------- Frequência da fila atual ----------

  @Test
  void frequencia_mediaSimplesDosEstudantesECobertura() {
    // 4 na fila, 3 com dados: (90 + 80 + 100) / 3 = 90,00 ; cobertura 3/4 = 75,00%
    var cab = new CabecalhoFila(2026, 3, 4);
    var freq = List.of(new BigDecimal("90.0"), new BigDecimal("80.0"), new BigDecimal("100.0"));

    FrequenciaFilaAtual r = IndicadoresComplementaresService.consolidarFrequencia(cab, freq);

    assertThat(r.anoLetivo()).isEqualTo(2026);
    assertThat(r.bimestreExecucao()).isEqualTo(3);
    assertThat(r.estudantesNaFila()).isEqualTo(4);
    assertThat(r.estudantesComDados()).isEqualTo(3);
    assertThat(r.frequenciaPonderadaMediaPct()).isEqualByComparingTo("90.00");
    assertThat(r.coberturaPct()).isEqualByComparingTo("75.00");
    assertThat(r.descricao()).contains("ano letivo").contains("não é a frequência do bimestre");
    assertThat(r.formula()).contains("SUM(frequencia_pct * carga_horaria)");
  }

  @Test
  void frequencia_arredondaParaDuasCasas() {
    var cab = new CabecalhoFila(2026, 1, 3);
    var freq = List.of(new BigDecimal("100"), new BigDecimal("100"), new BigDecimal("99"));

    FrequenciaFilaAtual r = IndicadoresComplementaresService.consolidarFrequencia(cab, freq);

    assertThat(r.frequenciaPonderadaMediaPct()).isEqualByComparingTo("99.67");
  }

  @Test
  void frequencia_filaVazia_naoInventaNumeros() {
    var cab = new CabecalhoFila(null, null, 0);

    FrequenciaFilaAtual r = IndicadoresComplementaresService.consolidarFrequencia(cab, List.of());

    assertThat(r.anoLetivo()).isNull();
    assertThat(r.bimestreExecucao()).isNull();
    assertThat(r.estudantesNaFila()).isZero();
    assertThat(r.estudantesComDados()).isZero();
    assertThat(r.frequenciaPonderadaMediaPct()).isNull();
    assertThat(r.coberturaPct()).isNull();
  }

  @Test
  void frequencia_filaSemNenhumaFrequencia_mediaNulaECoberturaZero() {
    var cab = new CabecalhoFila(2026, 2, 5);

    FrequenciaFilaAtual r = IndicadoresComplementaresService.consolidarFrequencia(cab, List.of());

    assertThat(r.estudantesNaFila()).isEqualTo(5);
    assertThat(r.estudantesComDados()).isZero();
    assertThat(r.frequenciaPonderadaMediaPct()).isNull(); // não é 0%
    assertThat(r.coberturaPct()).isEqualByComparingTo("0.00");
  }

  @Test
  void frequencia_maisEstudantesComDadosQueNaFila_eErro() {
    var cab = new CabecalhoFila(2026, 1, 1);
    var freq = List.of(new BigDecimal("90"), new BigDecimal("80"));

    assertThatThrownBy(() -> IndicadoresComplementaresService.consolidarFrequencia(cab, freq))
        .isInstanceOf(IllegalStateException.class);
  }

  // ---------- Atendimentos ----------

  @Test
  void atendimentos_semRegistros_zerosETaxaNula() {
    Atendimentos r = IndicadoresComplementaresService.consolidarAtendimentos(List.of());

    assertThat(r.totalRegistros()).isZero();
    assertThat(r.porSituacao()).containsExactly(
        new Contagem("Em andamento", 0),
        new Contagem("Concluído", 0),
        new Contagem("Cancelado", 0));
    assertThat(r.porResultado()).containsExactly(
        new Contagem("Não avaliado", 0),
        new Contagem("Com melhora", 0),
        new Contagem("Sem melhora", 0));
    assertThat(r.taxaMelhora().denominador()).isZero();
    assertThat(r.taxaMelhora().taxaPct()).isNull(); // nunca 0% sem base
  }

  @Test
  void atendimentos_concluidosSemResultadoAvaliado_taxaNula() {
    var contagens = List.of(
        new ContagemAtendimento("Concluído", "Não avaliado", 4),
        new ContagemAtendimento("Em andamento", "Não avaliado", 2));

    Atendimentos r = IndicadoresComplementaresService.consolidarAtendimentos(contagens);

    assertThat(r.totalRegistros()).isEqualTo(6);
    assertThat(r.taxaMelhora().denominador()).isZero();
    assertThat(r.taxaMelhora().taxaPct()).isNull();
  }

  @Test
  void atendimentos_taxaConsideraSomenteConcluidosAvaliados() {
    var contagens = List.of(
        new ContagemAtendimento("Cancelado", "Com melhora", 10),   // ignorado na taxa
        new ContagemAtendimento("Concluído", "Com melhora", 3),
        new ContagemAtendimento("Concluído", "Não avaliado", 5),   // fora do denominador
        new ContagemAtendimento("Concluído", "Sem melhora", 1),
        new ContagemAtendimento("Em andamento", "Sem melhora", 7)); // ignorado na taxa

    Atendimentos r = IndicadoresComplementaresService.consolidarAtendimentos(contagens);

    assertThat(r.totalRegistros()).isEqualTo(26);
    assertThat(r.taxaMelhora().comMelhora()).isEqualTo(3);
    assertThat(r.taxaMelhora().semMelhora()).isEqualTo(1);
    assertThat(r.taxaMelhora().denominador()).isEqualTo(4);
    assertThat(r.taxaMelhora().taxaPct()).isEqualByComparingTo("75.00");
    assertThat(r.porSituacao()).containsExactly(
        new Contagem("Em andamento", 7),
        new Contagem("Concluído", 9),
        new Contagem("Cancelado", 10));
    assertThat(r.porResultado()).containsExactly(
        new Contagem("Não avaliado", 5),
        new Contagem("Com melhora", 13),
        new Contagem("Sem melhora", 8));
  }

  @Test
  void atendimentos_todosSemMelhora_taxaEZeroPorqueHaBase() {
    var contagens = List.of(new ContagemAtendimento("Concluído", "Sem melhora", 2));

    Atendimentos r = IndicadoresComplementaresService.consolidarAtendimentos(contagens);

    assertThat(r.taxaMelhora().denominador()).isEqualTo(2);
    assertThat(r.taxaMelhora().taxaPct()).isEqualByComparingTo("0.00"); // 0% real, com base
  }

  @Test
  void atendimentos_situacaoNovaNoDominio_naoSomeDoTotal() {
    var contagens = List.of(new ContagemAtendimento("Suspenso", "Não avaliado", 2));

    Atendimentos r = IndicadoresComplementaresService.consolidarAtendimentos(contagens);

    assertThat(r.totalRegistros()).isEqualTo(2);
    assertThat(r.porSituacao()).contains(new Contagem("Suspenso", 2));
  }
}
