export function formatSalary(value: number): string {
  return value.toLocaleString('zh-CN');
}

export function formatCount(value: number): string {
  if (value >= 10000) {
    const w = value / 10000;
    return `${w >= 10 ? Math.round(w) : w.toFixed(1)}万`;
  }
  return value.toLocaleString('zh-CN');
}

/** 相对日期：今天 / N天前 / 月-日 */
export function relativeDate(iso: string): string {
  const then = new Date(`${iso}T00:00:00`);
  const today = new Date();
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((now.getTime() - then.getTime()) / 86_400_000);
  if (days <= 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 30) return `${days}天前`;
  return `${then.getMonth() + 1}月${then.getDate()}日`;
}

export function initials(name: string): string {
  return name.slice(0, 1);
}
