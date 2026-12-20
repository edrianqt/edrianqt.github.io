import { useLayoutEffect, useRef } from 'react';
import { Footer, Header } from './components/Chrome';
import { World } from './hero/World';
import { applyMeta, metaFor } from './lib/meta';
import { parseRoute, settleAfterNavigation, usePath } from './lib/router';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Home } from './pages/Home';
import { Lab } from './pages/Lab';
import { NotFound } from './pages/NotFound';
import { StudyPage } from './pages/Study';
import { Work } from './pages/Work';

export function App() {
  const path = usePath();
  const route = parseRoute(path);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    applyMeta(metaFor(route));
    settleAfterNavigation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  let page;
  switch (route.name) {
    case 'home':
      page = <Home />;
      break;
    case 'work':
      page = <Work />;
      break;
    case 'study':
      page = <StudyPage key={route.slug} slug={route.slug} />;
      break;
    case 'about':
      page = <About />;
      break;
    case 'lab':
      page = <Lab />;
      break;
    case 'contact':
      page = <Contact />;
      break;
    default:
      page = <NotFound />;
  }
  return (
    <>
      <World />
      <Header />
      <main id="main" tabIndex={-1} data-route={route.name}>
        {page}
      </main>
      <Footer />
    </>
  );
}
