import React from 'react';
import { renderToString } from 'react-dom/server';
import PublicRouter from './components/PublicRouter.jsx';

export function renderPublicRoute(path) {
  return renderToString(<PublicRouter path={path} />);
}
