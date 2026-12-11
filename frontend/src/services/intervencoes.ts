import { API_BASE_URL, ApiError } from "./api";

export type Intervencao = {
  idIntervencao: number;
  codigo: string;
  nome: string;
  executor: string;
  descricaoGatilho: string;
};

export type Atendimento = {
  idAtendimento: string;
  codigoIntervencao: string;
  intervencao: string;
  executor: string;
  situacao: string;
  resultado: string;
  dataInicio: string;
  dataFim: string | null;
  observacao: string | null;
};

async function solicitar<T>(caminho: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${caminho}`, options);
  if (!response.ok) {
    throw new ApiError(
      `Falha na consulta de intervenções (HTTP ${response.status}).`,
      response.status,
    );
  }
  return response.json() as Promise<T>;
}

export function listarIntervencoes(signal: AbortSignal) {
  return solicitar<Intervencao[]>("/intervencoes", { signal });
}

export function buscarHistorico(idAluno: string, signal: AbortSignal) {
  return solicitar<Atendimento[]>(`/alunos/${encodeURIComponent(idAluno)}/atendimentos`, {
    signal,
  });
}

export function registrarAtendimento(idAluno: string, idIntervencao: number, observacao: string) {
  return solicitar<Atendimento>("/atendimentos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idAluno, idIntervencao, observacao }),
  });
}
