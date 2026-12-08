import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchFilaAtual } from "./api";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("fetchFilaAtual", () => {
  it("requests the confirmed route and maps only fields returned by the API", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            posicao: 1,
            idAluno: "ID-ANON-001",
            curso: "Curso de exemplo",
            serieAtual: 2,
            score: 78.5,
            nivelUrgencia: "Crítica",
            anoLetivo: 2026,
            bimestre: 1,
          },
        ]),
        { status: 200 },
      ),
    );

    await expect(fetchFilaAtual()).resolves.toEqual([
      {
        id: "ID-ANON-001",
        course: "Curso de exemplo",
        year: 2,
        urgency: "Crítica",
        score: 78.5,
        position: 1,
        academicYear: 2026,
        bimester: 1,
      },
    ]);
    expect(fetchMock).toHaveBeenCalledWith("/api/priorizacao/fila-atual");
  });

  it("surfaces API errors instead of substituting sample data", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 503 }));

    await expect(fetchFilaAtual()).rejects.toThrow("HTTP 503");
  });

  it("rejects payloads that do not match the queue contract", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            posicao: 1,
            idAluno: "ID-ANON-001",
            curso: "Curso de exemplo",
            serieAtual: null,
            score: 78.5,
            nivelUrgencia: "Desconhecida",
            anoLetivo: 2026,
            bimestre: 1,
          },
        ]),
        { status: 200 },
      ),
    );

    await expect(fetchFilaAtual()).rejects.toThrow("formato inválido");
  });
});
