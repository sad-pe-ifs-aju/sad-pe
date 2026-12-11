import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, fetchFilaAtual, fetchStudentEvidence } from "./api";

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

describe("fetchStudentEvidence", () => {
  it("requests the student endpoint and preserves the identifier as a string", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          posicao: 1,
          idAluno: "000123",
          curso: "Curso sintético",
          serieAtual: 2,
          score: 78.5,
          nivelUrgencia: "Crítica",
          anoLetivo: 2026,
          bimestre: 1,
          criterios: [
            {
              codigo: "CRIT-1",
              nome: "Critério sintético",
              nota: 50,
              peso: 0.25,
              contribuicao: 12.5,
            },
          ],
          disciplinas: [
            {
              codigo: "DISC-1",
              nome: "Disciplina sintética",
              notaB1: 6.5,
              notaB2: null,
              notaB3: null,
              notaB4: null,
              frequenciaPct: 82.5,
              situacao: "Em curso",
            },
          ],
        }),
        { status: 200 },
      ),
    );

    await expect(fetchStudentEvidence("000123")).resolves.toEqual({
      student: {
        id: "000123",
        course: "Curso sintético",
        year: 2,
        urgency: "Crítica",
        score: 78.5,
        position: 1,
        academicYear: 2026,
        bimester: 1,
      },
      criteria: [
        {
          code: "CRIT-1",
          name: "Critério sintético",
          score: 50,
          weight: 0.25,
          contribution: 12.5,
        },
      ],
      disciplines: [
        {
          code: "DISC-1",
          name: "Disciplina sintética",
          b1: 6.5,
          b2: null,
          b3: null,
          b4: null,
          frequencyPct: 82.5,
          status: "Em curso",
        },
      ],
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/priorizacao/fila-atual/000123");
  });

  it("surfaces a 404 without substituting evidence", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

    await expect(fetchStudentEvidence("ANON-ID-404")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
    } satisfies Partial<ApiError>);
  });

  it("rejects evidence that does not match the response contract", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          posicao: 1,
          idAluno: "ANON-ID-001",
          curso: "Curso sintético",
          serieAtual: null,
          score: 42,
          nivelUrgencia: "Atenção",
          anoLetivo: 2026,
          bimestre: 1,
          criterios: [],
          disciplinas: [
            {
              codigo: "DISC-1",
              nome: "Disciplina sintética",
              notaB1: "6.5",
              notaB2: null,
              notaB3: null,
              notaB4: null,
              frequenciaPct: 82.5,
              situacao: "Em curso",
            },
          ],
        }),
        { status: 200 },
      ),
    );

    await expect(fetchStudentEvidence("ANON-ID-001")).rejects.toThrow("formato inválido");
  });
});
