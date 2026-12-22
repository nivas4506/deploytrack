export const transitions = Object.freeze({ pending: ['in_progress'], in_progress: ['successful', 'failed'], successful: [], failed: [] });
export function canTransition(from, to) { return transitions[from]?.includes(to) ?? false; }
export function summarize(projectCount, deployments, now = new Date()) {
  const counts = { pending: 0, in_progress: 0, successful: 0, failed: 0 };
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now); date.setUTCDate(date.getUTCDate() - 6 + i);
    return { date: date.toISOString().slice(0, 10), successful: 0, failed: 0, pending: 0, in_progress: 0 };
  });
  const lookup = new Map(days.map(day => [day.date, day]));
  for (const d of deployments) {
    counts[d.status]++;
    const day = lookup.get(new Date(d.createdAt).toISOString().slice(0, 10));
    if (day) day[d.status]++;
  }
  const completed = counts.successful + counts.failed;
  return { projects: projectCount, total: deployments.length, ...counts, successRate: completed ? Math.round(counts.successful / completed * 1000) / 10 : null, days };
}
