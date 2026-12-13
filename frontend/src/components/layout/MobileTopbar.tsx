import { Menu } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import IconButton from '../common/IconButton';
import Logo from '../common/Logo';

export default function MobileTopbar({ isNavOpen, onOpenNav }: { isNavOpen: boolean; onOpenNav: () => void }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface/85 px-4 backdrop-blur-md lg:hidden">
      <IconButton aria-label="Open navigation" aria-expanded={isNavOpen} aria-controls="app-sidebar" onClick={onOpenNav}>
        <Menu />
      </IconButton>
      <Logo />
      {user ? <Avatar name={user.username} size="sm" /> : <span className="size-8" />}
    </header>
  );
}
