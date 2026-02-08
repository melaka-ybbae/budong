/**
 * 숫자를 한국식 금액으로 포맷 (만원 단위 입력)
 * ex) 85000 → "8억 5,000만"
 */
export function formatPrice(manwon: number): string {
  if (manwon >= 10000) {
    const eok = Math.floor(manwon / 10000);
    const remainder = manwon % 10000;
    if (remainder === 0) return `${eok}억`;
    return `${eok}억 ${remainder.toLocaleString()}만`;
  }
  if (manwon === 0) return '0';
  return `${manwon.toLocaleString()}만`;
}

/**
 * 면적 변환 표시
 * 84.99 → "84.99㎡ (25.7평)"
 */
export function formatArea(sqm: number): string {
  const pyeong = sqmToPyeong(sqm);
  return `${sqm}㎡ (${pyeong}평)`;
}

/**
 * 숫자를 원 단위로 포맷
 */
export function formatWon(won: number): string {
  return `${won.toLocaleString()}원`;
}

/**
 * 면적 변환: ㎡ → 평
 */
export function sqmToPyeong(sqm: number): number {
  return Math.round(sqm / 3.3058 * 10) / 10;
}

/**
 * 퍼센트 포맷
 */
export function formatPercent(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * 날짜 포맷
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}
