package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "notas")
public class Nota {
    @Id
    @Column(name = "id_nota", nullable = false)
    private Integer id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_matricula_serie", nullable = false)
    private MatriculasSerie idMatriculaSerie;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_disciplina", nullable = false)
    private Disciplina idDisciplina;

    @Column(name = "media_anual", precision = 3, scale = 1)
    private BigDecimal mediaAnual;

    @Column(name = "prova_final", precision = 3, scale = 1)
    private BigDecimal provaFinal;

    @Column(name = "media_final", precision = 3, scale = 1)
    private BigDecimal mediaFinal;

    @Column(name = "frequencia_pct", precision = 4, scale = 1)
    private BigDecimal frequenciaPct;


}
