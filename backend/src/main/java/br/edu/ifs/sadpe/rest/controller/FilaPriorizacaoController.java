package br.edu.ifs.sadpe.rest.controller;

import br.edu.ifs.sadpe.repository.FilaPriorizacaoRepository;
import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/priorizacao")
public class FilaPriorizacaoController {

  private final FilaPriorizacaoRepository repository;

  public FilaPriorizacaoController(FilaPriorizacaoRepository repository) {
    this.repository = repository;
  }

  @GetMapping("/fila-atual")
  public List<ItemFilaPriorizacaoResponse> buscarFilaAtual() {
    return repository.buscarFilaAtual();
  }
}
