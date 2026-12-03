package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "limites_urgencia")
public class LimitesUrgencia {
    @EmbeddedId
    private LimitesUrgenciaId id;

    @MapsId("idConjuntoPeso")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_conjunto_peso", nullable = false)
    private ConjuntosPeso idConjuntoPeso;

    @NotNull
    @Column(name = "score_minimo", nullable = false, precision = 5, scale = 2)
    private BigDecimal scoreMinimo;


}
