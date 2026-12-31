import { createRoot } from 'react-dom/client';
import { DemoPage, Landing } from './Landing';
import './style.css';

const demo = window.location.pathname === '/app';
if (demo) document.title = 'Demo interaktif | Kreavo';

const root = document.getElementById('root');
if (root) createRoot(root).render(demo ? <DemoPage /> : <Landing />);
