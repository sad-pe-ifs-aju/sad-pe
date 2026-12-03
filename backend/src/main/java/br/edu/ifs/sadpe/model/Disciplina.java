package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "disciplinas")
public class Disciplina {
    @Id
    @Column(name = "id_disciplina", nullable = false)
    private Integer id;

    @Size(max = 10)
    @NotNull
    @Column(name = "codigo", nullable = false, length = 10)
    private String codigo;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_curso", nullable = false)
    private Curso idCurso;

    @NotNull
    @Column(name = "serie", nullable = false)
    private Byte serie;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_componente", nullable = false)
    private Componente idComponente;

    @NotNull
    @Column(name = "carga_horaria", nullable = false)
    private Integer cargaHoraria;


}
