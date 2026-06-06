export function formatCurrency(amount: number): string {
  return `Rs.${amount.toFixed(2)}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

export function timeAgo(iso: string): string {
  const createdAt = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();

  const minutes = Math.floor(diffMs / (1000 * 60));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;

  return formatDate(iso);
}
