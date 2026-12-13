import { CheckCircle2, CircleDot, FolderPlus, Layers, ListChecks, Plus, RotateCw } from 'lucide-react';
import { useMemo } from 'react';

import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import StatCard from '../../components/common/StatCard';
import ListCard from '../../components/lists/ListCard';
import NewListCard from '../../components/lists/NewListCard';
import { useAppShell } from '../../hooks/useAppShell';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useLists } from '../../hooks/useLists';
import { formatLongDate, getGreeting } from '../../utils/format';
import { computeStats } from '../../utils/stats';
import ProgressHero from './ProgressHero';

function LoadingState() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading your dashboard">
      <Skeleton className="h-48 rounded-3xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-52 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  useDocumentTitle('Overview');
  const { user } = useAuth();
  const { lists, status, error, reload } = useLists();
  const { openCreateList } = useAppShell();

  const stats = useMemo(() => computeStats(lists), [lists]);
  const listsWithOpenTasks = lists.filter((list) => list.open_tasks > 0).length;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-teal-strong">{formatLongDate()}</p>
          <h1 className="text-2xl sm:text-3xl">
            {getGreeting()}, <span className="text-amber-strong">{user?.username}</span>
          </h1>
          <p className="text-sm text-muted">Here’s an overview of your lists and tasks.</p>
        </div>
        <Button leftIcon={<Plus />} onClick={openCreateList} className="self-start sm:self-auto">
          New list
        </Button>
      </header>

      {status === 'loading' && <LoadingState />}

      {status === 'error' && (
        <Alert
          title="Couldn’t load your dashboard"
          action={
            <Button variant="secondary" size="sm" leftIcon={<RotateCw />} onClick={() => void reload()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {status === 'success' && (
        <>
          <ProgressHero stats={stats} listsWithOpenTasks={listsWithOpenTasks} />

          <section aria-label="Task statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total tasks" value={stats.totalTasks} icon={<ListChecks />} tone="navy" />
            <StatCard label="Open tasks" value={stats.openTasks} icon={<CircleDot />} tone="amber" />
            <StatCard label="Completed" value={stats.completedTasks} icon={<CheckCircle2 />} tone="success" />
            <StatCard label="Lists" value={stats.listCount} icon={<Layers />} tone="teal" />
          </section>

          <section aria-labelledby="your-lists-heading" className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <h2 id="your-lists-heading" className="text-xl">
                Your lists
              </h2>
              <Badge tone="teal">{lists.length}</Badge>
            </div>

            {lists.length === 0 ? (
              <div className="rounded-3xl border border-line bg-surface shadow-xs">
                <EmptyState
                  icon={<FolderPlus />}
                  title="No lists yet"
                  description="Lists keep related tasks together — try “Work”, “Groceries” or “This week”."
                  action={
                    <Button leftIcon={<Plus />} onClick={openCreateList}>
                      Create your first list
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {lists.map((list) => (
                  <ListCard key={list.id} list={list} />
                ))}
                <NewListCard onClick={openCreateList} />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
