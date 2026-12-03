package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "matriculas_serie")
public class MatriculasSerie {
    @Id
    @Column(name = "id_matricula_serie", nullable = false)
    private Integer id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_aluno", nullable = false)
    private Aluno idAluno;

    @NotNull
    @Column(name = "ano_letivo", nullable = false)
    private Short anoLetivo;

    @NotNull
    @Column(name = "serie", nullable = false)
    private Byte serie;


}
