import { useSyncExternalStore } from 'react';

export const ROUTES = {
  dashboard: '/', add: '/adicionar', voice: '/voz', stats: '/estatisticas',
  history: '/historico', categories: '/categorias', recurring: '/automaticas', limits: '/limites', currencies: '/moedas', settings: '/definicoes',
} as const;
export type Route = keyof typeof ROUTES;

const read = () => location.hash.slice(1) || '/';
const subscribe = (fn: () => void) => {
  addEventListener('hashchange', fn);
  return () => removeEventListener('hashchange', fn);
};

export interface Location { route: Route; params: URLSearchParams }

export function useLocation(): Location {
  const hash = useSyncExternalStore(subscribe, read);
  const [path = '/', query = ''] = hash.split('?');
  const route = (Object.keys(ROUTES) as Route[]).find((r) => ROUTES[r] === path) ?? 'dashboard';
  return { route, params: new URLSearchParams(query) };
}

export const href = (route: Route, params?: Record<string, string>): string =>
  `#${ROUTES[route]}${params ? `?${new URLSearchParams(params)}` : ''}`;

export const go = (route: Route, params?: Record<string, string>) => {
  location.hash = href(route, params);
};
