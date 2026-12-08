export type UrgencyLevel = "Crítica" | "Alta" | "Atenção";

export type FilaAtualItem = {
  id: string;
  course: string;
  year: number | null;
  urgency: UrgencyLevel;
  score: number;
  position: number;
  academicYear: number;
  bimester: number;
};

type FilaAtualApiItem = {
  posicao: number;
  idAluno: string;
  curso: string;
  serieAtual: number | null;
  score: number;
  nivelUrgencia: UrgencyLevel;
  anoLetivo: number;
  bimestre: number;
};

function isFilaAtualApiItem(value: unknown): value is FilaAtualApiItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.posicao === "number" &&
    typeof item.idAluno === "string" &&
    typeof item.curso === "string" &&
    (typeof item.serieAtual === "number" || item.serieAtual === null) &&
    typeof item.score === "number" &&
    (item.nivelUrgencia === "Crítica" ||
      item.nivelUrgencia === "Alta" ||
      item.nivelUrgencia === "Atenção") &&
    typeof item.anoLetivo === "number" &&
    typeof item.bimestre === "number"
  );
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export async function fetchFilaAtual(): Promise<FilaAtualItem[]> {
  const response = await fetch(`${API_BASE_URL}/priorizacao/fila-atual`);
  if (!response.ok) {
    throw new Error(`Falha ao carregar fila de priorização (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload.every(isFilaAtualApiItem)) {
    throw new Error("A resposta da fila de priorização tem formato inválido.");
  }

  return payload.map((item) => ({
    id: item.idAluno,
    course: item.curso,
    year: item.serieAtual,
    urgency: item.nivelUrgencia,
    score: item.score,
    position: item.posicao,
    academicYear: item.anoLetivo,
    bimester: item.bimestre,
  }));
}
