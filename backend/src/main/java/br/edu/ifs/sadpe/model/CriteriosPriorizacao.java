package br.edu.ifs.sadpe.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "criterios_priorizacao")
public class CriteriosPriorizacao {
    @Id
    @Column(name = "id_criterio", nullable = false)
    private Integer id;

    @Size(max = 10)
    @NotNull
    @Column(name = "codigo", nullable = false, length = 10)
    private String codigo;

    @Size(max = 60)
    @NotNull
    @Column(name = "nome", nullable = false, length = 60)
    private String nome;


}
