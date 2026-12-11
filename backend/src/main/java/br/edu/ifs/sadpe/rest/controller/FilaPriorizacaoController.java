package br.edu.ifs.sadpe.rest.controller;

import br.edu.ifs.sadpe.repository.FilaPriorizacaoRepository;
import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse;
import br.edu.ifs.sadpe.service.DossieAlunoService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/priorizacao")
public class FilaPriorizacaoController {

  private final FilaPriorizacaoRepository repository;
  private final DossieAlunoService dossieService;

  public FilaPriorizacaoController(
      FilaPriorizacaoRepository repository, DossieAlunoService dossieService) {
    this.repository = repository;
    this.dossieService = dossieService;
  }

  @GetMapping("/fila-atual")
  public List<ItemFilaPriorizacaoResponse> buscarFilaAtual() {
    return repository.buscarFilaAtual();
  }

  @GetMapping("/fila-atual/{idAluno}")
  public DossieAlunoFilaResponse buscarDossie(@PathVariable String idAluno) {
    return dossieService.buscar(idAluno);
  }
}
