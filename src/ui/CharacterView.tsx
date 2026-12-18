import { drawCharacter, emptyOutfit, type CharId, type Outfit } from '../characters';
import { picUrl } from './bits';

export function CharacterView({ ch, outfit }: { ch: CharId; outfit?: Outfit }) {
  const { inner, style } = drawCharacter(ch, outfit ?? emptyOutfit(), picUrl);
  return <svg class="char" viewBox="0 0 300 420" style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inner }} />;
}
