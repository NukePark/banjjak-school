import { render } from 'preact';
import './styles/app.css';
import './styles/village.css';
import { loadState } from './core/store';
import { initPwa } from './core/pwa';
import { preloadVoice } from './core/audio';
import { loadPictures } from './ui/bits';
import { App } from './App';

await Promise.all([loadState(), loadPictures()]);
preloadVoice();
render(<App />, document.getElementById('app')!);
initPwa();
