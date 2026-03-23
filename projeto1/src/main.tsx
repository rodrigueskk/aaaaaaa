import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const confirmConsoleExecution = () => {
  const answer = window.prompt(
    'Atenção de segurança: inserir código aqui pode colocar sua conta em risco. Digite Y para confirmar ou N para cancelar.'
  );
  return (answer || '').trim().toUpperCase() === 'Y';
};

if (typeof window !== 'undefined') {
  const originalEval = window.eval.bind(window);
  window.eval = ((code: string) => {
    if (!confirmConsoleExecution()) return undefined;
    return originalEval(code);
  }) as typeof window.eval;

  const OriginalFunction = window.Function;
  const SafeFunction = function (...args: string[]) {
    if (!confirmConsoleExecution()) {
      return () => undefined;
    }
    return OriginalFunction(...args);
  } as unknown as FunctionConstructor;
  SafeFunction.prototype = OriginalFunction.prototype;
  window.Function = SafeFunction;

  console.warn(
    'Pare! Colar scripts aqui pode comprometer sua conta. Se alguem pediu isso, provavelmente e golpe.'
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
