import { LayoutDashboard, LogOut, Plus, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';

import { useAuth } from '../../hooks/useAuth';
import { useLists } from '../../hooks/useLists';
import { useToast } from '../../hooks/useToast';
import { getAccentClasses } from '../../utils/accent';
import { parseApiError } from '../../utils/apiError';
import { cn } from '../../utils/cn';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import IconButton from '../common/IconButton';
import Logo from '../common/Logo';
import Skeleton from '../common/Skeleton';
import Spinner from '../common/Spinner';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateList: () => void;
}

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
    isActive
      ? 'bg-teal/15 text-white before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-r-full before:bg-teal'
      : 'text-white/65 hover:bg-white/5 hover:text-white',
  );

export default function Sidebar({ isOpen, onClose, onCreateList }: SidebarProps) {
  const { user, logout } = useAuth();
  const { lists, status } = useLists();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      showToast({ type: 'info', title: 'Signed out', message: 'See you soon!' });
      navigate('/login', { replace: true });
    } catch (err) {
      showToast({ type: 'error', title: 'Couldn’t sign out', message: parseApiError(err).message });
      setLoggingOut(false);
    }
  }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 animate-fade-in bg-navy/50 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col overflow-hidden bg-navy text-white transition-transform duration-300 ease-out',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
      >
        <span className="pointer-events-none absolute -top-24 -left-20 size-64 rounded-full bg-teal/20 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 bottom-24 size-56 rounded-full bg-amber/10 blur-3xl" aria-hidden="true" />

        <div className="relative flex items-center justify-between px-6 pt-6 pb-8">
          <Link to="/dashboard" aria-label="ATF TaskFlow dashboard" className="rounded-xl">
            <Logo variant="light" />
          </Link>
          <IconButton aria-label="Close navigation" variant="onDark" size="sm" onClick={onClose} className="lg:hidden">
            <X />
          </IconButton>
        </div>

        <nav className="relative px-3" aria-label="Primary">
          <NavLink to="/dashboard" end className={navItemClass} onClick={onClose}>
            <LayoutDashboard className="size-[18px]" aria-hidden="true" />
            Overview
          </NavLink>
          <NavLink to="/profile" className={navItemClass} onClick={onClose}>
            <UserRound className="size-[18px]" aria-hidden="true" />
            Profile
          </NavLink>
        </nav>

        <div className="relative mt-8 flex items-center justify-between px-6">
          <h2 className="text-xs font-semibold tracking-widest text-white/45 uppercase">My lists</h2>
          <IconButton aria-label="Create a new list" variant="onDark" size="sm" onClick={onCreateList}>
            <Plus />
          </IconButton>
        </div>

        <div className="relative mt-2 flex-1 overflow-y-auto px-3 pb-4">
          {status === 'loading' ? (
            <div className="flex flex-col gap-3 px-3 py-2">
              {[0, 1, 2].map((key) => (
                <Skeleton key={key} onDark className="h-5 w-full" />
              ))}
            </div>
          ) : lists.length === 0 ? (
            <p className="px-3 py-2 text-sm text-white/50">No lists yet. Create one to get started.</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {lists.map((list) => (
                <li key={list.id}>
                  <NavLink to={`/lists/${list.id}`} className={navItemClass} onClick={onClose}>
                    {({ isActive }) => (
                      <>
                        <span className={cn('size-2.5 shrink-0 rounded-full', getAccentClasses(list.id).solid)} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{list.name}</span>
                        <span
                          className={cn(
                            'min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-semibold',
                            isActive ? 'bg-teal text-navy' : 'bg-white/10 text-white/75',
                          )}
                          aria-label={`${list.open_tasks} open`}
                        >
                          {list.open_tasks}
                        </span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="relative flex flex-col gap-3 border-t border-white/10 p-4">
          <Button leftIcon={<Plus />} fullWidth onClick={onCreateList}>
            New list
          </Button>
          {user && (
            <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
              <Link
                to="/profile"
                onClick={onClose}
                aria-label="View your profile"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl transition hover:opacity-90"
              >
                <Avatar name={user.username} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.username}</p>
                  <p className="truncate text-xs text-white/55">{user.email}</p>
                </div>
              </Link>
              <IconButton aria-label="Log out" variant="onDark" size="sm" onClick={handleLogout} disabled={isLoggingOut}>
                {isLoggingOut ? <Spinner size="sm" label="Signing out" /> : <LogOut />}
              </IconButton>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
