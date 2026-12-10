import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../docs/design-tokens.css';
import './styles/app.css';
import { App } from './App.tsx';
import { catalog } from './cards/load.ts';
import { AppDataProvider } from './data/AppData.tsx';
import { createScheduler } from './scheduler/fsrs.ts';
import { SyncProvider } from './sync/SyncProvider.tsx';

const scheduler = await createScheduler();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppDataProvider catalog={catalog} scheduler={scheduler}>
      <SyncProvider>
        <App />
      </SyncProvider>
    </AppDataProvider>
  </StrictMode>,
);
