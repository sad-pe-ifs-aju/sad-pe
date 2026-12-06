import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

export function ExportMenu({
  data,
  report = false,
  fila,
  notify,
}: {
  data: object[];
  report?: boolean;
  fila?: { periodo: string; arquivo: string };
  notify: (text: string) => void;
}) {
  const arquivo = fila?.arquivo ?? "sad-pe-2026-b1";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  async function exportFile(type: string) {
    setOpen(false);
    if (type === "PDF" || type === "Completo") {
      const popup = window.open("", "_blank");
      if (!popup) {
        notify("Permita pop-ups para abrir o relatório de impressão.");
        return;
      }
      const escape = (value: unknown) =>
        String(value ?? "").replace(
          /[&<>"']/g,
          (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!,
        );
      popup.document.write(
        `<html lang="pt-BR"><head><title>SAD-PE — Relatório</title><style>body{font:12px Arial;padding:36px;color:#193e37}h1{font-size:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:9px;text-align:left}p{color:#687873}@media print{@page{size:landscape}}</style></head><body><h1>SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito</h1><h2>${type === "Completo" ? "Relatório gerencial completo" : "Relatório de acompanhamento"}</h2><p>${escape(fila?.periodo ?? "Campus Aracaju · 2026 · B1 (Parcial) · Dados fictícios e demonstrativos")}</p>${type === "Completo" ? "<p>1.248 alunos · 86 em risco alto · 42 intervenções em andamento · 84% de sucesso nas intervenções. Os indicadores agregados representam o cenário demonstrativo; a tabela contém a amostra disponível.</p>" : ""}<table><thead><tr>${Object.keys(
          data[0] || {},
        )
          .map((k) => `<th>${escape(k)}</th>`)
          .join("")}</tr></thead><tbody>${data
          .map(
            (row) =>
              `<tr>${Object.values(row)
                .map((v) => `<td>${escape(v)}</td>`)
                .join("")}</tr>`,
          )
          .join(
            "",
          )}</tbody></table><p>O risco é um sinal para avaliação humana, não um diagnóstico automático.</p><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
      return;
    }
    if (type === "XLSX" || type === "CSV") {
      try {
        const XLSX = await import("xlsx");
        const workbook = XLSX.utils.book_new();
        const rows =
          type === "CSV"
            ? data.map((row) =>
                Object.fromEntries(
                  Object.entries(row).map(([key, value]) => [
                    key,
                    typeof value === "string" && /^[\s]*[=+@-]/.test(value) ? "'" + value : value,
                  ]),
                ),
              )
            : data;
        XLSX.utils.book_append_sheet(
          workbook,
          XLSX.utils.json_to_sheet(rows),
          fila ? "Fila atual" : "Acompanhamento",
        );
        XLSX.writeFile(workbook, `${arquivo}.${type.toLowerCase()}`, {
          bookType: type === "CSV" ? "csv" : "xlsx",
        });
      } catch {
        notify("Não foi possível exportar. Tente novamente.");
        return;
      }
    } else {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `${arquivo}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    notify(`Arquivo ${type} exportado com sucesso.`);
  }
  return (
    <div className="dropdown-anchor" ref={ref}>
      <button className="button secondary" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Download />
        {report ? "Exportar resumo / dados" : "Exportar lista"}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="dropdown export-menu">
          <div className="dropdown-label">
            {fila ? "EXPORTAR FILA ATUAL" : "EXPORTAR DADOS DEMONSTRATIVOS"}
          </div>
          {[
            {
              type: "CSV",
              title: "Exportar planilha",
              sub: ".CSV · Dados brutos",
              icon: FileSpreadsheet,
            },
            {
              type: "XLSX",
              title: "Exportar Excel",
              sub: ".XLSX · Com filtros aplicados",
              icon: FileSpreadsheet,
            },
            {
              type: "PDF",
              title: "Exportar relatório",
              sub: ".PDF · Salvar pela impressão",
              icon: FileText,
            },
            {
              type: report ? "Completo" : "JSON",
              title: report ? "Relatório gerencial completo" : "Exportar JSON",
              sub: report ? "Indicadores e panorama geral" : ".JSON · Integração e pesquisa",
              icon: report ? BookOpen : FileJson,
            },
          ].map((item) => (
            <button key={item.type} onClick={() => exportFile(item.type)}>
              <item.icon />
              <span>
                {item.title}
                <small>{item.sub}</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
