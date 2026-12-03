package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "dependencias")
public class Dependencia {
    @Id
    @Column(name = "id_dependencia", nullable = false)
    private Integer id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_aluno", nullable = false)
    private Aluno idAluno;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_disciplina", nullable = false)
    private Disciplina idDisciplina;

    @NotNull
    @Column(name = "ano_letivo", nullable = false)
    private Short anoLetivo;

    @NotNull
    @Column(name = "nota_final", nullable = false, precision = 3, scale = 1)
    private BigDecimal notaFinal;


}
