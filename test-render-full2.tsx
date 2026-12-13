import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { MOCK_USERS } from './constants';

// Mock localStorage and window
(global as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(global as any).window = { addEventListener: () => {}, removeEventListener: () => {}, location: { href: '' } };
(global as any).document = { getElementById: () => null };

const originalUseState = React.useState;
let callIndex = 0;
(React as any).useState = function(initialState: any) {
  callIndex++;
  // isLoading is the 5th state
  if (callIndex === 5) return originalUseState.call(this, false);
  return originalUseState.call(this, initialState);
};

try {
  const html = renderToString(<App />);
  console.log("Rendered successfully. length:", html.length);
} catch (err: any) {
  console.error("Render failed:");
  console.error(err.stack);
}
