import './styles/fonts.css';
import './styles/global.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app/App';

// We restore positions ourselves (see App), so the browser must not fight us on back/forward.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const root = document.getElementById('root')!;
const app = <App path={location.pathname} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
