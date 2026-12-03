package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

@Getter
@Setter
@Entity
@Table(name = "intervencoes")
public class Intervencoe {
    @Id
    @Column(name = "id_intervencao", nullable = false)
    private Integer id;

    @Size(max = 10)
    @NotNull
    @Column(name = "codigo", nullable = false, length = 10)
    private String codigo;

    @Size(max = 120)
    @NotNull
    @Column(name = "nome", nullable = false, length = 120)
    private String nome;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_executor", nullable = false)
    private Executore idExecutor;

    @Size(max = 255)
    @NotNull
    @Column(name = "descricao_gatilho", nullable = false)
    private String descricaoGatilho;

    @NotNull
    @ColumnDefault("1")
    @Column(name = "ativa", nullable = false)
    private Boolean ativa;


}
