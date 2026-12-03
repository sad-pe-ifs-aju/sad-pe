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
public class LimitesUrgenciaId implements Serializable {
    @Serial
    private static final long serialVersionUID = -7485835833409466440L;
    @NotNull
    @Column(name = "id_conjunto_peso", nullable = false)
    private Integer idConjuntoPeso;

    @NotNull
    @Column(name = "bimestre", nullable = false)
    private Byte bimestre;

    @NotNull
    @Column(name = "id_nivel_urgencia", nullable = false)
    private Integer idNivelUrgencia;


}
