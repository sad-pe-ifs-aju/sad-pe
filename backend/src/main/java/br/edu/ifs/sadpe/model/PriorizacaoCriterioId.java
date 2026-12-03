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
public class PriorizacaoCriterioId implements Serializable {
    @Serial
    private static final long serialVersionUID = -4201861677195053222L;
    @NotNull
    @Column(name = "id_execucao", nullable = false)
    private Integer idExecucao;

    @NotNull
    @Column(name = "id_aluno", nullable = false)
    private Long idAluno;

    @NotNull
    @Column(name = "id_criterio", nullable = false)
    private Integer idCriterio;


}
