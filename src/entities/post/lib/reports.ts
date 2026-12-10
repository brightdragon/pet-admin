/** 신고 사유별 건수 요약: ['광고', '광고', '스팸'] → '광고 2, 스팸 1' */
export function summarizeReports(reports: string[]): string {
  const m = new Map<string, number>()
  reports.forEach((r) => m.set(r, (m.get(r) ?? 0) + 1))
  return [...m].map(([r, n]) => `${r} ${n}`).join(', ')
}
