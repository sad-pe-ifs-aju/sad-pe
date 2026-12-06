export type QueueItem = {
  posicao: number;
  idAluno: string;
  curso: string | null;
  serieAtual: number | null;
  score: number | null;
  nivelUrgencia: string | null;
  anoLetivo: number;
  bimestre: number;
};

export async function fetchCurrentQueue(signal: AbortSignal): Promise<QueueItem[]> {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");
  const response = await fetch(`${baseUrl}/api/priorizacao/fila-atual`, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`A API respondeu com HTTP ${response.status}.`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Formato de resposta inválido.");
  }

  return data as QueueItem[];
}
