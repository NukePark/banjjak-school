// 여러 화면이 같이 쓰는 직접 그린 그림: 보물 상자, 열쇠
export function Chest({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 120 100" class={`chest ${open ? 'open' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id="chestG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a3ff" /><stop offset="1" stop-color="#a66ef0" /></linearGradient>
      </defs>
      {open && <g class="chest-glow">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M60 46 L${30 + i * 15} 0`} stroke="#ffe27a" stroke-width="6" stroke-linecap="round" opacity=".8" />)}</g>}
      <rect x="12" y="46" width="96" height="48" rx="8" fill="url(#chestG)" stroke="#7d4cc9" stroke-width="4" />
      <g class="chest-lid">
        <path d="M12 48 Q12 14 60 14 Q108 14 108 48 Z" fill="#ff9fd0" stroke="#d1609e" stroke-width="4" stroke-linejoin="round" />
        <rect x="54" y="14" width="12" height="34" fill="#ffd23d" />
      </g>
      <rect x="54" y="46" width="12" height="48" fill="#ffd23d" />
      <rect x="50" y="54" width="20" height="18" rx="4" fill="#ffd23d" stroke="#d49a00" stroke-width="3" />
      {open && [20, 44, 76, 98].map((x, i) => <circle key={i} cx={x} cy={44 - (i % 2) * 8} r="7" fill={['#ff8fc7', '#7fd3ff', '#ffe27a', '#b48cff'][i]} />)}
    </svg>
  );
}

/** 열쇠 (머리 부분에 글자를 얹어 쓴다) */
export function KeyArt({ color = '#ffd23d' }: { color?: string }) {
  return (
    <svg viewBox="0 0 120 190" class="keyart" aria-hidden="true">
      <rect x="52" y="96" width="16" height="84" rx="8" fill={color} stroke="#d49a00" stroke-width="4" />
      <rect x="64" y="140" width="24" height="12" rx="5" fill={color} stroke="#d49a00" stroke-width="4" />
      <rect x="64" y="162" width="18" height="12" rx="5" fill={color} stroke="#d49a00" stroke-width="4" />
      <circle cx="60" cy="56" r="50" fill={color} stroke="#d49a00" stroke-width="5" />
      <circle cx="60" cy="56" r="38" fill="#fff" />
    </svg>
  );
}
