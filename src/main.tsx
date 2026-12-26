import { render } from 'preact';
import './styles/theme.css';
import './styles/app.css';
import './styles/letters.css';
import './styles/village.css';
import { loadState } from './core/store';
import { initPwa } from './core/pwa';
import { preloadVoice } from './core/audio';
import { loadPictures } from './ui/bits';
import { App } from './App';

await Promise.all([loadState(), loadPictures()]);
preloadVoice();
render(<App />, document.getElementById('app')!);
// 첫 장면을 스르르 걷어 낸다
const splash = document.getElementById('splash');
if (splash) { splash.style.opacity = '0'; splash.style.pointerEvents = 'none'; setTimeout(() => splash.remove(), 450); }
initPwa();
