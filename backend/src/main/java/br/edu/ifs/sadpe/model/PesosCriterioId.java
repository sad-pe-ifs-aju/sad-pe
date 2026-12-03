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
public class PesosCriterioId implements Serializable {
    @Serial
    private static final long serialVersionUID = -8896772656134477262L;
    @NotNull
    @Column(name = "id_conjunto_peso", nullable = false)
    private Integer idConjuntoPeso;

    @NotNull
    @Column(name = "id_criterio", nullable = false)
    private Integer idCriterio;


}
