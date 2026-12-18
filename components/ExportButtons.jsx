"use client";

import { useState } from "react";
import { FileDown, FileSpreadsheet } from "lucide-react";

function getCellValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return value;
}

function getSafeFileName(fileName) {
  return fileName.trim().replace(/\.(pdf|xlsx)$/i, "").replace(/[<>:"/\\|?*\x00-\x1F]/g, "-") || "karobar-report";
}

export default function ExportButtons({ title, columns, data, fileName }) {
  const [generating, setGenerating] = useState("");
  const [error, setError] = useState("");

  const downloadPdf = async () => {
    setGenerating("pdf");
    setError("");

    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: columns.length > 6 ? "landscape" : "portrait" });
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text("Karobar App", 14, 18);
      doc.setFontSize(12);
      doc.text(title, 14, 27);
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 14, 27, { align: "right" });

      autoTable(doc, {
        startY: 34,
        head: [columns.map((column) => column.label)],
        body: data.map((row) => columns.map((column) => String(getCellValue(row[column.key])))),
        theme: "grid",
        styles: { fontSize: 8, cellPadding: 3, overflow: "linebreak" },
        headStyles: { fillColor: [13, 148, 136], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14 },
      });

      doc.save(`${getSafeFileName(fileName)}.pdf`);
    } catch (exportError) {
      console.error("Failed to generate PDF report", exportError);
      setError("Could not generate the PDF. Please try again.");
    } finally {
      setGenerating("");
    }
  };

  const downloadExcel = async () => {
    setGenerating("excel");
    setError("");

    try {
      const XLSX = await import("xlsx");
      const rows = [
        columns.map((column) => column.label),
        ...data.map((row) => columns.map((column) => getCellValue(row[column.key]))),
      ];
      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      const sheetName = (title.replace(/[\\/?*[\]:]/g, " ").trim() || "Report").slice(0, 31);

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      XLSX.writeFile(workbook, `${getSafeFileName(fileName)}.xlsx`);
    } catch (exportError) {
      console.error("Failed to generate Excel report", exportError);
      setError("Could not generate the Excel file. Please try again.");
    } finally {
      setGenerating("");
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={downloadPdf}
          disabled={Boolean(generating)}
          className="flex items-center gap-2 border border-teal-600 text-teal-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-50 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FileDown className="w-4 h-4" />
          {generating === "pdf" ? "Generating..." : "Download PDF"}
        </button>
        <button
          type="button"
          onClick={downloadExcel}
          disabled={Boolean(generating)}
          className="flex items-center gap-2 border border-emerald-600 text-emerald-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-50 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {generating === "excel" ? "Generating..." : "Download Excel"}
        </button>
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
