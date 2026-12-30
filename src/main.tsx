import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';
import './styles/hero-editions.css';
import './styles/swiss-hero.css';
import './styles/about-pinboard.css';
import './styles/hanging-id-card.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
