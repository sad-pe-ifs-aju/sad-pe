package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "cursos")
public class Curso {
    @Id
    @Column(name = "id_curso", nullable = false)
    private Integer id;

    @Size(max = 100)
    @NotNull
    @Column(name = "nome", nullable = false, length = 100)
    private String nome;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_campus", nullable = false)
    private Campi idCampus;

    @NotNull
    @Column(name = "vagas_anuais", nullable = false)
    private Integer vagasAnuais;

    @NotNull
    @Column(name = "duracao_anos", nullable = false)
    private Integer duracaoAnos;


}
