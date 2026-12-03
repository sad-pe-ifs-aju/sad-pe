package br.edu.ifs.sadpe.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "execucoes_priorizacao")
public class ExecucoesPriorizacao {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_execucao", nullable = false)
    private Integer id;

    @NotNull
    @Column(name = "ano_letivo", nullable = false)
    private Short anoLetivo;

    @NotNull
    @Column(name = "bimestre", nullable = false)
    private Byte bimestre;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_conjunto_peso", nullable = false)
    private ConjuntosPeso idConjuntoPeso;

    @NotNull
    @ColumnDefault("CURRENT_TIMESTAMP")
    @Column(name = "executada_em", nullable = false)
    private Instant executadaEm;


}
