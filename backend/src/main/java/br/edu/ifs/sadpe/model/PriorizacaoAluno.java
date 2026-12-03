package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "priorizacao_aluno")
public class PriorizacaoAluno {
    @EmbeddedId
    private PriorizacaoAlunoId id;

    @MapsId("idExecucao")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_execucao", nullable = false)
    private ExecucoesPriorizacao idExecucao;

    @MapsId("idAluno")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_aluno", nullable = false)
    private Aluno idAluno;

    @NotNull
    @Column(name = "posicao", nullable = false)
    private Integer posicao;


}
