import { drawCharacter, type CharId, type Outfit } from '../characters';

export function CharacterView({ ch, outfit }: { ch: CharId; outfit: Outfit }) {
  const { inner, style } = drawCharacter(ch, outfit);
  return <svg class="char" viewBox="0 0 300 420" style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inner }} />;
}
