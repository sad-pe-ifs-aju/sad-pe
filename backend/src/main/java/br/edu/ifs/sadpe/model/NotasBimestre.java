package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
@Table(name = "notas_bimestre")
public class NotasBimestre {
    @EmbeddedId
    private NotasBimestreId id;

    @MapsId("idNota")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_nota", nullable = false)
    private Nota idNota;

    @NotNull
    @Column(name = "valor", nullable = false, precision = 3, scale = 1)
    private BigDecimal valor;


}
