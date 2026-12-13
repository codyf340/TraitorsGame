import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

// Mock localStorage and window
(global as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(global as any).window = { addEventListener: () => {}, removeEventListener: () => {}, location: { href: '' } };

const originalUseState = React.useState;
let stateCallCount = 0;
(React as any).useState = function(initialState: any) {
  stateCallCount++;
  // In App.tsx:
  // 1: showDemoWelcome
  // 2: showDemoGame
  // 3: showNewUserWelcome
  // 4: gameState
  // 5: isLoading
  // 6: connectionError
  // 7: socket
  // ...
  // wait, we can just patch `user` state directly!
  return originalUseState.call(this, initialState);
};

// ... we can't easily patch `user` unless we know its order.
