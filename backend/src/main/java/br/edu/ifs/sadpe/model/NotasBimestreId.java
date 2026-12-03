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
public class NotasBimestreId implements Serializable {
    @Serial
    private static final long serialVersionUID = 5806709766913377606L;
    @NotNull
    @Column(name = "id_nota", nullable = false)
    private Integer idNota;

    @NotNull
    @Column(name = "bimestre", nullable = false)
    private Byte bimestre;


}
