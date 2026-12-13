import { useOutletContext } from 'react-router';

export interface AppShellContext {
  openCreateList: () => void;
}

export function useAppShell() {
  return useOutletContext<AppShellContext>();
}
