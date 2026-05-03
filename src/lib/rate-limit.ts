const REPORT_COOLDOWN = 5 * 60 * 1000; // 5 minutes

export function canReport(gateId: string): { allowed: boolean; waitTime?: number } {
  if (typeof window === 'undefined') return { allowed: true };

  const lastReportStr = localStorage.getItem(`last_report_${gateId}`);
  if (!lastReportStr) return { allowed: true };

  const lastReport = parseInt(lastReportStr, 10);
  const now = Date.now();
  const diff = now - lastReport;

  if (diff < REPORT_COOLDOWN) {
    return { 
      allowed: false, 
      waitTime: Math.ceil((REPORT_COOLDOWN - diff) / 60000) 
    };
  }

  return { allowed: true };
}

export function recordReport(gateId: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`last_report_${gateId}`, Date.now().toString());
}
