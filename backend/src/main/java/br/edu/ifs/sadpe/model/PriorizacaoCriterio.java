package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "priorizacao_criterio")
public class PriorizacaoCriterio {
    @EmbeddedId
    private PriorizacaoCriterioId id;

    @MapsId("id")
    @JoinColumns({
            @JoinColumn(name = "id_execucao",
                    referencedColumnName = "id_execucao",
                    nullable = false),
            @JoinColumn(name = "id_aluno",
                    referencedColumnName = "id_aluno",
                    nullable = false)})
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private PriorizacaoAluno priorizacaoAluno;

    @MapsId("idCriterio")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_criterio", nullable = false)
    private CriteriosPriorizacao idCriterio;

    @NotNull
    @Column(name = "nota", nullable = false)
    private Byte nota;


}
