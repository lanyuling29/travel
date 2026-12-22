export function buildAmapUrl(query: string): string {
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(query)}&sourceApplication=minyue2026`;
}

export function buildBaiduMapUrl(query: string): string {
  return `https://api.map.baidu.com/geocoder?address=${encodeURIComponent(query)}&output=html&src=minyue2026`;
}

export function formatCurrency(value: number): string {
  return `¥${Math.round(value).toLocaleString('zh-CN')}`;
}

export function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getTodayDayIndex(isoDates: string[]): number | null {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const today = `${y}-${m}-${d}`;
  const idx = isoDates.indexOf(today);
  return idx >= 0 ? idx : null;
}
