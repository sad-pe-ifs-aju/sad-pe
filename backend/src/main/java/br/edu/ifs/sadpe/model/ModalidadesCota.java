package br.edu.ifs.sadpe.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "modalidades_cota")
public class ModalidadesCota {
    @Id
    @Size(max = 10)
    @Column(name = "codigo_cota", nullable = false, length = 10)
    private String codigoCota;

  //TODO [Reverse Engineering] generate columns from DB
}
