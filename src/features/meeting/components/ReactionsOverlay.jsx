import { memo } from 'react';

// Stable pseudo-random horizontal lane per reaction id, so a re-render never moves a bubble.
function laneFor(id) {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) | 0;
  }
  return 6 + (Math.abs(hash) % 22);
}

function ReactionsOverlay({ participants = [], reactions = [] }) {
  if (reactions.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-live="polite">
      {reactions.map((reaction) => {
        const sender = participants.find((participant) => participant.userId === reaction.userId);
        const name = sender?.isLocal ? 'You' : sender?.userName || 'Someone';

        return (
          <div
            key={reaction.id}
            className="absolute bottom-4 flex animate-[floatUp_3.4s_cubic-bezier(.2,.7,.3,1)_forwards] flex-col items-center gap-1 motion-reduce:animate-[fadeOut_3.4s_ease_forwards]"
            style={{ left: `${laneFor(reaction.id)}%` }}
          >
            <span className="text-[40px] leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">{reaction.emoji}</span>
            <span className="max-w-[9rem] truncate rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
              {name}
            </span>
            <span className="sr-only">{`${name} reacted ${reaction.emoji}`}</span>
          </div>
        );
      })}
    </div>
  );
}

export default memo(ReactionsOverlay);
