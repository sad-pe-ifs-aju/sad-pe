package br.edu.ifs.sadpe.rest.controller;

import br.edu.ifs.sadpe.rest.dto.IndicadoresComplementaresResponse;
import br.edu.ifs.sadpe.service.IndicadoresComplementaresService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/indicadores")
public class IndicadoresComplementaresController {

  private final IndicadoresComplementaresService service;

  public IndicadoresComplementaresController(IndicadoresComplementaresService service) {
    this.service = service;
  }

  @Operation(summary = "Indicadores complementares: frequência da fila atual e atendimentos")
  @GetMapping("/complementares")
  public IndicadoresComplementaresResponse buscarComplementares() {
    return service.buscar();
  }
}
