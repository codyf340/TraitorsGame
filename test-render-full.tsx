import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { MOCK_USERS } from './constants';

// Mock localStorage and window
(global as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(global as any).window = { addEventListener: () => {}, removeEventListener: () => {}, location: { href: '' } };

const originalUseState = React.useState;
let callIndex = 0;
(React as any).useState = function(initialState: any) {
  callIndex++;
  // isLoading is the 4th state
  if (callIndex === 4) return originalUseState.call(this, false);
  // user is the 10th state? Let's not rely on index. Let's just do it by checking the initialState.
  // Wait, if it's the 10th, we can just intercept `allUsers` and `user`.
  return originalUseState.call(this, initialState);
};

// We will inject useEffect to run synchronously!
const originalUseEffect = React.useEffect;
(React as any).useEffect = function(effect: any, deps: any) {
  // We can't easily run it sync without breaking things if it uses fetch
};

try {
  const html = renderToString(<App />);
  console.log("Rendered successfully. length:", html.length);
} catch (err: any) {
  console.error("Render failed:");
  console.error(err.stack);
}
