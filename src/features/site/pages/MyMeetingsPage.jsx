import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Copy, Crown, Trash2, Video } from 'lucide-react';
import SiteLayout from '@/shared/layout/SiteLayout';
import {
  clearMeetingVisits,
  getMeetingVisits,
  removeMeetingVisit,
  subscribeToMeetingVisits,
} from '@/shared/utils/meetingVisits';
import { buildMeetingPrejoinPath } from '@/shared/utils/roomId';
import PageHeading from './PageHeading';

function formatWhen(isoDate) {
  if (!isoDate) {
    return '';
  }

  const date = new Date(isoDate);
  const days = Math.floor((Date.now() - date.getTime()) / 86400000);
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (days <= 0 && new Date().toDateString() === date.toDateString()) {
    return `Today, ${time}`;
  }
  if (days <= 1) {
    return `Yesterday, ${time}`;
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined });
}

function MeetingRow({ visit, onRemove }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const inviteLink = `${window.location.origin}${buildMeetingPrejoinPath(visit.roomId)}`;
  const hasJoined = Boolean(visit.lastJoinedAt);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <li className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-display text-2xl font-semibold tabular-nums tracking-[-0.02em]">{visit.roomId}</p>
          {visit.wasHost ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-daylight/15 px-2 py-0.5 text-xs font-semibold text-[#8A5A00] dark:text-daylight">
              <Crown className="h-3 w-3" />
              Host
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-[#5A5F7D] dark:text-[#A9AECB]">
          {hasJoined
            ? `Last joined ${formatWhen(visit.lastJoinedAt).toLowerCase()}${
                visit.joinCount > 1 ? `, joined ${visit.joinCount} times` : ''
              }`
            : `Link created ${formatWhen(visit.createdAt).toLowerCase()}, not started yet`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(buildMeetingPrejoinPath(visit.roomId))}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet px-4 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-violet-deep active:scale-95"
        >
          <Video className="h-4 w-4" />
          {hasJoined ? 'Rejoin' : 'Start'}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D9DCEA] px-4 text-sm font-semibold transition-[background-color,transform] hover:bg-white active:scale-95 dark:border-white/10 dark:hover:bg-white/[0.06]"
        >
          {copied ? <Check className="h-4 w-4 text-[#1E9E63]" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
        <button
          type="button"
          onClick={() => onRemove(visit.roomId)}
          aria-label={`Remove ${visit.roomId} from this list`}
          title="Remove from this list"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#5A5F7D] transition-colors hover:bg-white hover:text-[#C9373C] dark:text-[#A9AECB] dark:hover:bg-white/[0.06] dark:hover:text-[#FF8A8E]"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

function MyMeetingsPage() {
  const [visits, setVisits] = useState(getMeetingVisits);
  const [removed, setRemoved] = useState(null);

  useEffect(() => subscribeToMeetingVisits(() => setVisits(getMeetingVisits())), []);

  useEffect(() => {
    if (!removed) {
      return undefined;
    }
    const timeoutId = window.setTimeout(() => setRemoved(null), 6000);
    return () => window.clearTimeout(timeoutId);
  }, [removed]);

  function handleRemove(roomId) {
    const visit = visits.find((entry) => entry.roomId === roomId);
    removeMeetingVisit(roomId);
    setRemoved(visit ? { visit, all: false } : null);
  }

  function handleUndo() {
    if (!removed) {
      return;
    }
    const restore = removed.all ? removed.visits : [removed.visit];
    try {
      const current = getMeetingVisits();
      window.localStorage.setItem(
        'bony.meetingVisits',
        JSON.stringify([...restore, ...current.filter((entry) => !restore.some((r) => r.roomId === entry.roomId))]),
      );
      window.dispatchEvent(new Event('bony:meeting-visits-changed'));
    } catch {
      // Nothing to restore into.
    }
    setRemoved(null);
  }

  return (
    <SiteLayout>
      <PageHeading title="My meetings">
        Meetings you started, joined or made a link for on this device. Nothing here is shared with anyone else.
      </PageHeading>

      <section className="mx-auto w-full max-w-[1180px] px-5 pb-20 sm:px-8">
        {visits.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[#C9CCDB] px-6 py-14 text-center dark:border-white/15">
            <p className="font-display text-2xl font-semibold tracking-[-0.02em]">No meetings yet</p>
            <p className="mx-auto mt-2 max-w-[26rem] text-[15px] leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">
              Start a meeting or make a link for later. It will show up here so you can rejoin or share it again.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-violet px-6 text-[15px] font-semibold text-white hover:bg-violet-deep"
            >
              <Video className="h-5 w-5" />
              Start a meeting
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b-2 border-midnight pb-3 dark:border-white/80">
              <p className="text-sm font-semibold">
                {visits.length} {visits.length === 1 ? 'meeting' : 'meetings'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setRemoved({ all: true, visits });
                  clearMeetingVisits();
                }}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#5A5F7D] hover:bg-white hover:text-[#C9373C] dark:text-[#A9AECB] dark:hover:bg-white/[0.06] dark:hover:text-[#FF8A8E]"
              >
                Clear list
              </button>
            </div>
            <ul className="divide-y divide-[#D9DCEA] dark:divide-white/10">
              {visits.map((visit) => (
                <MeetingRow key={visit.roomId} visit={visit} onRemove={handleRemove} />
              ))}
            </ul>
          </>
        )}
      </section>

      {removed ? (
        <div
          role="status"
          className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-[460px] animate-[riseIn_220ms_ease-out] items-center gap-4 rounded-2xl bg-midnight px-5 py-3 text-sm text-white shadow-2xl dark:bg-white dark:text-midnight"
        >
          <span className="flex-1">
            {removed.all ? 'List cleared.' : `Removed ${removed.visit.roomId} from this list.`}
          </span>
          <button type="button" onClick={handleUndo} className="rounded-lg px-3 py-2 font-semibold text-daylight dark:text-violet">
            Undo
          </button>
        </div>
      ) : null}
    </SiteLayout>
  );
}

export default MyMeetingsPage;
