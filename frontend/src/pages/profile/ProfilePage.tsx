import { CalendarDays, CheckCircle2, CircleDot, Clock, Layers, ListChecks, Mail, RotateCw, UserRound } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import ProgressBar from '../../components/common/ProgressBar';
import Skeleton from '../../components/common/Skeleton';
import StatCard from '../../components/common/StatCard';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import type { Profile } from '../../types';
import { parseApiError } from '../../utils/apiError';
import { formatDate, formatRelativeTime, getInitials, toPercent } from '../../utils/format';

type ProfileResult = { key: number; profile: Profile; error?: undefined } | { key: number; profile?: undefined; error: string };

function DetailRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-strong [&_svg]:size-[18px]" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
        <dd className="truncate text-sm font-medium text-ink">{value}</dd>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading your profile">
      <Skeleton className="h-44 rounded-3xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<ProfileResult | null>(null);

  useEffect(() => {
    let active = true;
    authService.profile().then(
      (profile) => {
        if (active) setResult({ key: reloadKey, profile });
      },
      (err: unknown) => {
        if (active) setResult({ key: reloadKey, error: parseApiError(err).message });
      },
    );
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const current = result?.key === reloadKey ? result : null;

  if (!current) return <LoadingState />;

  if (current.error !== undefined) {
    return (
      <Alert
        title="Couldn’t load your profile"
        action={
          <Button variant="secondary" size="sm" leftIcon={<RotateCw />} onClick={() => setReloadKey((key) => key + 1)}>
            Retry
          </Button>
        }
      >
        {current.error}
      </Alert>
    );
  }

  const { profile } = current;
  const { stats } = profile;
  const completion = toPercent(stats.completed_tasks, stats.total_tasks);

  return (
    <div className="flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8">
        <span className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-24 left-10 size-56 rounded-full bg-amber/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <span
            className="inline-flex size-20 shrink-0 items-center justify-center rounded-2xl bg-amber text-2xl font-bold tracking-wide text-navy shadow-lg"
            aria-hidden="true"
          >
            {getInitials(profile.username)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-teal">Your profile</p>
            <h1 className="truncate text-2xl text-white sm:text-3xl">{profile.username}</h1>
            <p className="truncate text-sm text-white/70">{profile.email}</p>
          </div>
          <div className="w-full rounded-2xl bg-white/5 p-4 sm:w-56">
            <p className="text-xs font-semibold tracking-wide text-white/60 uppercase">Tasks completed</p>
            <p className="mt-1 text-2xl font-bold">{completion}%</p>
            <ProgressBar value={completion} label="Tasks completed" className="mt-2 bg-white/10" />
          </div>
        </div>
      </section>

      <section aria-label="Profile statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Lists" value={stats.lists} icon={<Layers />} tone="teal" />
        <StatCard label="Total tasks" value={stats.total_tasks} icon={<ListChecks />} tone="navy" />
        <StatCard label="Completed" value={stats.completed_tasks} icon={<CheckCircle2 />} tone="success" />
        <StatCard label="Open tasks" value={stats.open_tasks} icon={<CircleDot />} tone="amber" />
      </section>

      <section aria-labelledby="account-details-heading" className="overflow-hidden rounded-3xl border border-line bg-surface shadow-xs">
        <h2 id="account-details-heading" className="border-b border-line px-5 py-4 text-lg">
          Account details
        </h2>
        <dl className="grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0">
          <DetailRow icon={<UserRound />} label="Username" value={profile.username} />
          <DetailRow icon={<Mail />} label="Email" value={profile.email} />
          <DetailRow icon={<CalendarDays />} label="Member since" value={formatDate(profile.created_at)} />
          <DetailRow
            icon={<Clock />}
            label="Last sign-in"
            value={profile.last_login ? formatRelativeTime(profile.last_login) : 'This is your first visit'}
          />
        </dl>
      </section>
    </div>
  );
}
