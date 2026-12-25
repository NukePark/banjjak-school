// 아이 이름 부르기. 다른 말과 같은 목소리로만 부른다 (목소리가 섞이지 않게).
//  - 앱 목소리: 미리 만든 이름 음성이 있으면 그걸로, 없으면 이름은 건너뛴다
//  - 이 기기의 목소리: 문장 전체를 기기가 읽으므로 이름도 기기 목소리로
import { knownEnglishName, knownName } from '../content/names';
import { nameCallText, nameCallTextEn } from '../content/lines';
import { en, type Part } from './audio';
import { state } from './store';

/** say(...nameCall(), PRAISE) 처럼 쓴다. 부를 수 없으면 빈 목록 */
export function nameCall(): Part[] {
  const { profile, settings } = state.value;
  if (!profile.name) return [];
  if (settings.voice === 'device') return [nameCallText(profile.name)];
  const n = knownName(profile.name);
  if (n) return [nameCallText(n)];
  const e = knownEnglishName(profile.name);
  return e ? [en(nameCallTextEn(e))] : [];
}

/** 부모 설정 안내용: 앱 목소리로 부를 수 있는 이름인가 */
export const canCallName = (name: string) => !!(knownName(name) ?? knownEnglishName(name));
