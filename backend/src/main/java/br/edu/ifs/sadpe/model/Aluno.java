package br.edu.ifs.sadpe.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "alunos")
public class Aluno {
    @Id
    @Column(name = "id_aluno", nullable = false)
    private Long id;

    @NotNull
    @Column(name = "ano_ingresso", nullable = false)
    private Short anoIngresso;

    @NotNull
    @Column(name = "sexo", nullable = false)
    private Character sexo;

    @NotNull
    @Column(name = "idade_ingresso", nullable = false)
    private Byte idadeIngresso;

    @NotNull
    @Column(name = "escola_origem_publica", nullable = false)
    private Boolean escolaOrigemPublica;

    @Column(name = "distancia_campus_km", precision = 6, scale = 1)
    private BigDecimal distanciaCampusKm;

    @Column(name = "nota_processo_seletivo", precision = 4, scale = 1)
    private BigDecimal notaProcessoSeletivo;

    @NotNull
    @Column(name = "recebe_auxilio_estudantil", nullable = false)
    private Boolean recebeAuxilioEstudantil;

    @NotNull
    @Column(name = "total_retencoes", nullable = false)
    private Byte totalRetencoes;

    @Column(name = "ano_saida")
    private Short anoSaida;


}
