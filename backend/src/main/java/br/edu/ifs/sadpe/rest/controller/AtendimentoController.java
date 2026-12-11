package br.edu.ifs.sadpe.rest.controller;

import br.edu.ifs.sadpe.repository.AtendimentoRepository;
import br.edu.ifs.sadpe.rest.dto.response.AtendimentoHistoricoResponse;
import br.edu.ifs.sadpe.rest.dto.response.IntervencaoCatalogoResponse;
import br.edu.ifs.sadpe.service.AtendimentoService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AtendimentoController {

  private final AtendimentoRepository repository;
  private final AtendimentoService service;

  public AtendimentoController(AtendimentoRepository repository, AtendimentoService service) {
    this.repository = repository;
    this.service = service;
  }

  @GetMapping("/intervencoes")
  public List<IntervencaoCatalogoResponse> listarCatalogo() {
    return repository.listarCatalogo();
  }

  @GetMapping("/alunos/{idAluno}/atendimentos")
  public List<AtendimentoHistoricoResponse> buscarHistorico(@PathVariable String idAluno) {
    return service.buscarHistorico(idAluno);
  }

  @PostMapping("/atendimentos")
  @ResponseStatus(HttpStatus.CREATED)
  public AtendimentoHistoricoResponse registrar(@RequestBody RegistroAtendimentoRequest body) {
    return service.registrar(body.idAluno(), body.idIntervencao(), body.observacao());
  }

  public record RegistroAtendimentoRequest(String idAluno, Integer idIntervencao, String observacao) {
  }
}
