import { render } from 'preact';
import './styles/app.css';
import { loadState } from './core/store';
import { initPwa } from './core/pwa';
import { App } from './App';

await loadState();
render(<App />, document.getElementById('app')!);
initPwa();
