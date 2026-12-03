package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "pesos_criterio")
public class PesosCriterio {
    @EmbeddedId
    private PesosCriterioId id;

    @MapsId("idConjuntoPeso")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_conjunto_peso", nullable = false)
    private ConjuntosPeso idConjuntoPeso;

    @MapsId("idCriterio")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_criterio", nullable = false)
    private CriteriosPriorizacao idCriterio;

    @NotNull
    @Column(name = "peso", nullable = false, precision = 5, scale = 4)
    private BigDecimal peso;


}
