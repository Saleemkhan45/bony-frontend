import { AlertCircle, Bell, CheckCircle2 } from 'lucide-react';

const TONE_ICONS = {
  error: { icon: AlertCircle, className: 'text-[#f28b82]' },
  success: { icon: CheckCircle2, className: 'text-[#81c995]' },
  warning: { icon: Bell, className: 'text-[#fdd663]' },
  info: { icon: Bell, className: 'text-[#c9c3ff]' },
};

function MeetingStatusToast({ notice }) {
  if (!notice?.message) {
    return null;
  }

  const tone = TONE_ICONS[notice.tone] ?? TONE_ICONS.info;
  const Icon = tone.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+88px)] left-1/2 z-50 w-[min(100%-1.5rem,420px)] -translate-x-1/2 md:bottom-24 md:left-4 md:translate-x-0"
    >
      <div className="flex items-start gap-3 rounded-lg bg-[#262A4D] px-4 py-3 text-sm text-white shadow-[0_6px_20px_rgba(0,0,0,0.4)]">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone.className}`} />
        <p className="leading-5">{notice.message}</p>
      </div>
    </div>
  );
}

export default MeetingStatusToast;
