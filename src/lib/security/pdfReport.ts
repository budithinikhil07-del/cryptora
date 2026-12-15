import type { PasswordAnalysis } from "./passwordAnalyzer";

export const PRIVACY_STATEMENT =
  "Your Privacy Matters: Cryptora processes your password locally in your browser. Your password is never stored or shared. Password analysis happens on your device.";

/**
 * Generates and downloads a sanitized security assessment PDF report
 * strictly from computed PasswordAnalysis metadata.
 * By design, this function never accepts raw passwords or complete hashes.
 */
export async function downloadSecurityReportPdf(
  analysis: PasswordAnalysis
): Promise<void> {
  if (!analysis.hasInput) {
    throw new Error("Analyze a password before generating a PDF report.");
  }

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  // Header Banner
  doc.setFillColor(11, 18, 33); // Midnight Blue
  doc.roundedRect(margin, y, maxWidth, 74, 8, 8, "F");

  doc.setTextColor(56, 189, 248); // Electric Blue
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("CRYPTORA", margin + 18, y + 28);

  doc.setTextColor(245, 196, 81); // Gold Accent
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Smarter Passwords. Safer Digital Lives.", margin + 18, y + 44);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(9);
  doc.text("PASSWORD SECURITY ASSESSMENT REPORT", margin + 18, y + 60);

  const generatedStr = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${generatedStr}`, pageWidth - margin - 18, y + 28, {
    align: "right",
  });
  doc.text("Redacted: No password stored", pageWidth - margin - 18, y + 44, {
    align: "right",
  });

  y += 96;

  // Overall Score Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, maxWidth, 70, 6, 6, "FD");

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Overall Strength Summary", margin + 16, y + 24);

  doc.setFontSize(22);
  if (analysis.tone === "green") doc.setTextColor(21, 128, 61);
  else if (analysis.tone === "yellow") doc.setTextColor(180, 83, 9);
  else doc.setTextColor(185, 28, 28);
  doc.text(`${analysis.score} / 100  (${analysis.level})`, margin + 16, y + 52);

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `Length: ${analysis.length} chars  |  Effective Entropy: ~${analysis.entropyBits} bits`,
    pageWidth - margin - 16,
    y + 48,
    { align: "right" }
  );

  y += 90;

  // Section helper
  const drawSectionTitle = (title: string) => {
    ensureSpace(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1.2);
    doc.line(margin, y, margin + 70, y);
    y += 14;
  };

  // Security Checklist
  drawSectionTitle("Security Checklist");
  doc.setFontSize(9.5);
  for (const item of analysis.checklist) {
    ensureSpace(32);
    const statusTag =
      item.status === "pass"
        ? "[PASS]"
        : item.status === "warn"
        ? "[WARN]"
        : "[RISK]";
    if (item.status === "pass") doc.setTextColor(21, 128, 61);
    else if (item.status === "warn") doc.setTextColor(180, 83, 9);
    else doc.setTextColor(185, 28, 28);

    doc.setFont("helvetica", "bold");
    doc.text(`${statusTag} ${item.label}`, margin, y);
    y += 12;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    const lines = doc.splitTextToSize(item.explanation, maxWidth - 12);
    doc.text(lines, margin + 12, y);
    y += lines.length * 12 + 4;
  }

  y += 8;

  // Detected Weaknesses & Pattern Warnings
  drawSectionTitle("Detected Weaknesses & Pattern Warnings");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  if (analysis.weaknesses.length === 0 && analysis.patterns.length === 0) {
    ensureSpace(20);
    doc.setTextColor(21, 128, 61);
    doc.text(
      "No common password patterns, dictionary hits, or structural weaknesses were flagged.",
      margin,
      y
    );
    y += 18;
  } else {
    const items =
      analysis.weaknesses.length > 0
        ? analysis.weaknesses
        : analysis.patterns.map((p) => `${p.title}: ${p.detail}`);
    for (const w of items) {
      ensureSpace(24);
      doc.setTextColor(153, 27, 27);
      const lines = doc.splitTextToSize(`• ${w}`, maxWidth);
      doc.text(lines, margin, y);
      y += lines.length * 12 + 4;
    }
  }

  y += 8;

  // Improvement Recommendations
  drawSectionTitle("Improvement Recommendations");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  for (const rec of analysis.recommendations) {
    ensureSpace(24);
    const lines = doc.splitTextToSize(`• ${rec}`, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 12 + 4;
  }

  y += 8;

  // Educational Cracking-Time Approximations
  drawSectionTitle("Educational Cracking-Time Approximations");
  doc.setFontSize(9.5);
  for (const est of analysis.crackingEstimates) {
    ensureSpace(26);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(`${est.scenario}: ${est.display}`, margin, y);
    y += 12;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    const lines = doc.splitTextToSize(est.assumptions, maxWidth - 10);
    doc.text(lines, margin + 10, y);
    y += lines.length * 11 + 4;
  }

  ensureSpace(34);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const caveatLines = doc.splitTextToSize(analysis.crackingCaveat, maxWidth);
  doc.text(caveatLines, margin, y);
  y += caveatLines.length * 11 + 14;

  // Privacy Statement Footer Box
  ensureSpace(60);
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(margin, y, maxWidth, 52, 6, 6, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 64, 175);
  doc.text("Privacy & Zero-Retention Guarantee", margin + 12, y + 17);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 58, 138);
  const privLines = doc.splitTextToSize(PRIVACY_STATEMENT, maxWidth - 24);
  doc.text(privLines, margin + 12, y + 31);

  const dateSlug = new Date().toISOString().slice(0, 10);
  doc.save(`cryptora-security-report-${dateSlug}.pdf`);
}
