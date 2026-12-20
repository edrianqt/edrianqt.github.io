import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { SsrUrl } from './lib/router';
import './styles/index.css';

// Anchors from the previous version of the home page, mapped to where that content lives now.
const OLD_ANCHORS: Record<string, string> = {
  '#entrance': '/',
  '#engineer': '/about/',
  '#journey': '/about/#tl-h',
  '#systems': '/about/#skills-h',
  '#capabilities': '/about/#skills-h',
  '#lab': '/playground/',
};
if (location.pathname === '/' && OLD_ANCHORS[location.hash]) {
  location.replace(OLD_ANCHORS[location.hash]!);
}

history.scrollRestoration = 'manual';
document.documentElement.classList.add('js');

hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <SsrUrl.Provider value={{ path: location.pathname, search: '' }}>
      <App />
    </SsrUrl.Provider>
  </StrictMode>,
);
