import { useCallback, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';

import ListsProvider from '../../contexts/ListsProvider';
import type { AppShellContext } from '../../hooks/useAppShell';
import { useLists } from '../../hooks/useLists';
import { useToast } from '../../hooks/useToast';
import ListFormModal from '../lists/ListFormModal';
import MobileTopbar from './MobileTopbar';
import Sidebar from './Sidebar';

function AppShell() {
  const [isNavOpen, setNavOpen] = useState(false);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const { createList } = useLists();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const closeNav = useCallback(() => setNavOpen(false), []);
  const openCreateList = useCallback(() => {
    setNavOpen(false);
    setCreateOpen(true);
  }, []);

  async function handleCreateList(name: string) {
    const list = await createList(name);
    setCreateOpen(false);
    showToast({ type: 'success', title: 'List created', message: `“${list.name}” is ready for tasks.` });
    navigate(`/lists/${list.id}`);
  }

  const outletContext: AppShellContext = { openCreateList };

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Sidebar isOpen={isNavOpen} onClose={closeNav} onCreateList={openCreateList} />
      <div className="lg:pl-[272px]">
        <MobileTopbar isNavOpen={isNavOpen} onOpenNav={() => setNavOpen(true)} />
        <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet context={outletContext} />
        </main>
      </div>
      {isCreateOpen && (
        <ListFormModal mode="create" onClose={() => setCreateOpen(false)} onSubmit={handleCreateList} />
      )}
    </div>
  );
}

export default function AppLayout() {
  return (
    <ListsProvider>
      <AppShell />
    </ListsProvider>
  );
}
