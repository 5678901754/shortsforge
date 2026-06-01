import React from 'react';
import { createRoot } from 'react-dom/client';
import ShortsGenerator from './ShortsGenerator.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ShortsGenerator />
  </React.StrictMode>,
);
