const diffSeconds = (from?: Date | null, to?: Date | null): number | null => {
  if (!from) {
    return null;
  }

  const end = to ?? new Date();
  return Math.max(0, Math.floor((end.getTime() - from.getTime()) / 1000));
};

export const reportMetrics = (report: {
  startedAt: Date;
  acceptedAt?: Date | null;
  finishedAt?: Date | null;
}) => ({
  reactionSeconds: diffSeconds(report.startedAt, report.acceptedAt),
  maintenanceSeconds: report.acceptedAt
    ? diffSeconds(report.acceptedAt, report.finishedAt)
    : null,
  totalSeconds: diffSeconds(report.startedAt, report.finishedAt),
});

export const secondsToHours = (seconds: number) =>
  Number((seconds / 3600).toFixed(2));

export const secondsToMinutes = (seconds: number) =>
  Number((seconds / 60).toFixed(2));
