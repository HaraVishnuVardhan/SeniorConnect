function deriveBatchYear(rollNo) {
  const compact = String(rollNo || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = compact.match(/(\d{2})\d{3}$/);
  return match ? 2000 + Number(match[1]) : null;
}

function studyYearFor(batchYear, currentYear = new Date().getFullYear()) {
  return Math.max(1, Math.min(4, currentYear - batchYear + 1));
}

module.exports = { deriveBatchYear, studyYearFor };
