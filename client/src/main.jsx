import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/anek-latin/wght.css';
import '@fontsource/hind/400.css';
import '@fontsource/hind/500.css';
import '@fontsource/hind/600.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import { App } from './App.jsx';
import { StudyProvider } from './context/StudyContext.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StudyProvider>
      <App />
    </StudyProvider>
  </BrowserRouter>,
);
