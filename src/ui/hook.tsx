// 기억 그림(글자 모양이 숨은 그림) 보여 주기
import { HOOKS, HOOK_VIEW, hookSvg } from '../content/hooks';
import type { Sym } from '../content/sym';

export const hookOf = (s: Sym) => HOOKS[s.text];

/** 글자 + 기억 그림. 그림이 없는 글자는 글자만 */
export function HookArt({ s, cls = '' }: { s: Sym; cls?: string }) {
  if (!hookOf(s)) return <span class={`lt ${cls}`}>{s.text}</span>;
  return <svg class={`hookart ${cls}`} viewBox={HOOK_VIEW} role="img" aria-label={s.text} dangerouslySetInnerHTML={{ __html: hookSvg(s.text) }} />;
}
