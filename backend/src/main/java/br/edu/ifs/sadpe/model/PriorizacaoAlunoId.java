package br.edu.ifs.sadpe.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotNull;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import java.io.Serial;
import java.io.Serializable;

@Getter
@Setter
@EqualsAndHashCode
@Embeddable
public class PriorizacaoAlunoId implements Serializable {
    @Serial
    private static final long serialVersionUID = 7026826521888879765L;
    @NotNull
    @Column(name = "id_execucao", nullable = false)
    private Integer idExecucao;

    @NotNull
    @Column(name = "id_aluno", nullable = false)
    private Long idAluno;


}
