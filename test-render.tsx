import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

(global as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(global as any).window = { addEventListener: () => {}, removeEventListener: () => {}, location: { href: '' } };

try {
  const html = renderToString(<App />);
  console.log("Rendered successfully. HTML length:", html.length);
} catch (err: any) {
  console.error("Render failed:");
  console.error(err.stack);
}
