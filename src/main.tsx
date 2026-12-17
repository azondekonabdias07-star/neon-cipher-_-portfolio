import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/outfit/800.css';
import '@fontsource/outfit/900.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import './index.css';

const ADMIN_PATH = '/abdi4s-x404-panel-2026';
const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
const isAdminPath = pathname === ADMIN_PATH;
const isDisabledAdminPath = pathname === '/admin' || pathname.startsWith('/admin/');

const NotFoundPage = () => (
  <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
    <p className="font-mono text-sm uppercase tracking-[0.3em] text-blue-400">404</p>
    <h1 className="mt-3 text-3xl font-bold">Page introuvable</h1>
    <p className="mt-2 text-sm text-slate-400">Cette adresse n’existe pas.</p>
    <a href="/" className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500">
      Retour au portfolio
    </a>
  </main>
);

const RootApp = isAdminPath
  ? lazy(() => import('../admin/AdminApp.tsx'))
  : isDisabledAdminPath
    ? NotFoundPage
  : lazy(() => import('./App.tsx'));

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={null}>
    <RootApp />
  </Suspense>
);
