import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { wakeServer } from './api/axios';

wakeServer();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
