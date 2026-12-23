// 색칠 그림 그리기 부품: 물감으로 칸 채우기, 칠한 그림(미리 보기), 방에 거는 액자
import { useId } from 'preact/hooks';
import { state } from '../core/store';
import { ART_H, ART_INK, ART_W, artPage, paintById, type ArtPage, type Paint } from './art-pages';

/** 무늬·그라데이션 id가 그림끼리 겹치지 않게 그림마다 붙이는 이름 */
export const useUid = () => 'a' + useId().replace(/[^a-zA-Z0-9]/g, '');
/** 칸의 색: 안 칠했으면 흰색, 특별 물감은 그 그림의 <defs>를 가리킨다 */
export const paintFill = (id: string | undefined, uid: string) => {
  const p = paintById(id);
  return !p ? '#fff' : p.hex ?? `url(#${uid}-${p.id})`;
};
/** 쓰인 특별 물감의 무늬·그라데이션 정의 */
export function PaintDefs({ uid, ids }: { uid: string; ids: (string | undefined)[] }) {
  const html = [...new Set(ids)].map(paintById).filter((p): p is Paint => !!p?.def).map((p) => p.def!(`${uid}-${p.id}`)).join('');
  return html ? <defs dangerouslySetInnerHTML={{ __html: html }} /> : null;
}
/** 칠하지 않는 선 (눈·입·무늬) */
export const ArtInk = ({ page, color = ART_INK }: { page: ArtPage; color?: string }) => (
  <g class="art-ink" fill="none" stroke={color} style={`color:${color};pointer-events:none`} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" dangerouslySetInnerHTML={{ __html: page.ink }} />
);

function Layers({ page, colors, uid, soft }: { page: ArtPage; colors: Record<string, string>; uid: string; soft?: boolean }) {
  const ink = soft ? '#c9bbef' : ART_INK;
  return (
    <>
      <PaintDefs uid={uid} ids={Object.values(colors)} />
      <g stroke={ink} stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        {page.regions.map((r) => <path key={r.id} d={r.d} fill={soft ? '#faf7ff' : paintFill(colors[r.id], uid)} />)}
      </g>
      <ArtInk page={page} color={ink} />
    </>
  );
}

/** 그림 한 장 (soft = 아직 없는 그림: 연한 선으로만) */
export function ArtPicture({ page, colors = {}, soft }: { page: ArtPage; colors?: Record<string, string>; soft?: boolean }) {
  const uid = useUid();
  return (
    <svg class="art-pic" viewBox={`0 0 ${ART_W} ${ART_H}`} aria-hidden="true">
      <Layers page={page} colors={colors} uid={uid} soft={soft} />
    </svg>
  );
}

/** 물감 동그라미 (무늬·그라데이션 물감의 색 단추) */
export function PaintDot({ paint }: { paint: Paint }) {
  const uid = useUid();
  return (
    <svg class="art-dot" viewBox="0 0 80 80" aria-hidden="true">
      <PaintDefs uid={uid} ids={[paint.id]} />
      <circle cx="40" cy="40" r="40" fill={paintFill(paint.id, uid)} />
    </svg>
  );
}

/** 방에 거는 액자: 아이가 칠한 그림이 그대로 들어간다 (0 0 100 100) */
export function ArtFrame({ id }: { id: string }) {
  const uid = useUid();
  const page = artPage(id);
  if (!page) return null;
  return (
    <svg class="item-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id={`${uid}-frame`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0" /><stop offset=".5" stop-color="#ffc83d" /><stop offset="1" stop-color="#e59a00" /></linearGradient></defs>
      <path d="M38 12L50 3L62 12" fill="none" stroke="#b9814f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="2" y="12" width="96" height="76" rx="8" fill={`url(#${uid}-frame)`} stroke="#c98500" stroke-width="1.5" />
      <rect x="8.5" y="18.5" width="83" height="63" rx="3.5" fill="#fffdf8" />
      <svg x="10" y="20" width="80" height="60" viewBox={`0 0 ${ART_W} ${ART_H}`}>
        <Layers page={page} colors={state.value.art.col[id] ?? {}} uid={uid} />
      </svg>
    </svg>
  );
}
