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
@Table(name = "niveis_urgencia")
public class NiveisUrgencia {
    @Id
    @Column(name = "id_nivel_urgencia", nullable = false)
    private Integer id;

    @Size(max = 30)
    @NotNull
    @Column(name = "nome", nullable = false, length = 30)
    private String nome;


}
