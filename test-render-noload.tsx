import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

// Mock localStorage and window
(global as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(global as any).window = { addEventListener: () => {}, removeEventListener: () => {}, location: { href: '' } };

// We need to monkey-patch React.useState to return false for the first boolean state (isLoading)
const originalUseState = React.useState;
let stateCallCount = 0;
(React as any).useState = function(initialState: any) {
  stateCallCount++;
  // In App.tsx, the states are:
  // 1. showDemoGame (false)
  // 2. showNewUserWelcome (false)
  // 3. gameState (INITIAL_GAME_STATE)
  // 4. isLoading (true)
  if (stateCallCount === 4) {
    return originalUseState.call(this, false);
  }
  return originalUseState.call(this, initialState);
};

try {
  const html = renderToString(<App />);
  console.log("Rendered successfully. HTML length:", html.length);
} catch (err: any) {
  console.error("Render failed:");
  console.error(err.stack);
} finally {
  (React as any).useState = originalUseState;
}
