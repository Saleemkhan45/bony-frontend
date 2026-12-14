import { memo, useMemo, useRef, useState } from 'react';
import { GraduationCap, Hand, MonitorUp, Users } from 'lucide-react';
import ParticipantVideoCard from './ParticipantVideoCard';
import useTileLayout from '../hooks/useTileLayout';

const TILE_GAP = 8;

function pickPrimaryParticipant({
  activeSpeakerUserId,
  participants,
  pinnedUserId,
  presenterUserId,
  spotlightUserId,
}) {
  const orderedUserIds = [
    presenterUserId,
    spotlightUserId,
    pinnedUserId,
    activeSpeakerUserId,
    participants.find((participant) => !participant.isLocal)?.userId ?? null,
    participants[0]?.userId ?? null,
  ].filter(Boolean);

  return (
    orderedUserIds
      .map((userId) => participants.find((participant) => participant.userId === userId))
      .find(Boolean) ?? null
  );
}

function normalizeCaptionKey(value) {
  return String(value ?? '').trim().toLowerCase();
}

function buildCaptionLookupBySpeaker(activeCaptionSegments = []) {
  const captionLookup = new Map();

  (Array.isArray(activeCaptionSegments) ? activeCaptionSegments : [])
    .filter((segment) => typeof segment?.content === 'string' && segment.content.trim())
    .forEach((segment) => {
      [
        normalizeCaptionKey(segment.speakerUserId),
        normalizeCaptionKey(segment.speakerUserName),
        normalizeCaptionKey(segment.speakerLabel),
      ]
        .filter(Boolean)
        .forEach((speakerKey) => {
          const currentLines = captionLookup.get(speakerKey) ?? [];
          captionLookup.set(speakerKey, [...currentLines, segment].slice(-2));
        });
    });

  return captionLookup;
}

const EMPTY_LINES = [];

function getCaptionLines(captionLookup, participant) {
  return (
    captionLookup.get(normalizeCaptionKey(participant.userId)) ??
    captionLookup.get(normalizeCaptionKey(participant.userName)) ??
    EMPTY_LINES
  );
}

const PIP_CORNER_CLASSES = {
  'bottom-right': 'bottom-3 right-3',
  'bottom-left': 'bottom-3 left-3',
  'top-right': 'top-3 right-3',
  'top-left': 'top-3 left-3',
};

/** Self-view that can be dragged and snaps to the nearest corner of the stage. */
function DraggablePip({ children }) {
  const [corner, setCorner] = useState('bottom-right');
  const [dragOffset, setDragOffset] = useState(null);
  const dragRef = useRef(null);

  function handlePointerDown(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    dragRef.current = { startX: event.clientX, startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) {
      return;
    }
    drag.moved = true;
    setDragOffset({ x: dx, y: dy });
  }

  function handlePointerUp(event) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.moved) {
      setDragOffset(null);
      return;
    }
    const stage = event.currentTarget.parentElement?.getBoundingClientRect();
    const box = event.currentTarget.getBoundingClientRect();
    if (stage) {
      const centerX = box.left + box.width / 2;
      const centerY = box.top + box.height / 2;
      const vertical = centerY < stage.top + stage.height / 2 ? 'top' : 'bottom';
      const horizontal = centerX < stage.left + stage.width / 2 ? 'left' : 'right';
      setCorner(`${vertical}-${horizontal}`);
    }
    setDragOffset(null);
  }

  function handleKeyDown(event) {
    const moves = {
      ArrowUp: (c) => c.replace('bottom', 'top'),
      ArrowDown: (c) => c.replace('top', 'bottom'),
      ArrowLeft: (c) => c.replace('right', 'left'),
      ArrowRight: (c) => c.replace('left', 'right'),
    };
    if (moves[event.key]) {
      event.preventDefault();
      setCorner((current) => moves[event.key](current));
    }
  }

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label="Your video. Drag or use arrow keys to move it to another corner."
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`absolute z-10 aspect-[3/4] w-[96px] cursor-grab touch-none select-none overflow-hidden rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EE6F0] active:cursor-grabbing min-[400px]:w-[112px] sm:aspect-video sm:w-[220px] lg:w-[260px] ${
        PIP_CORNER_CLASSES[corner]
      } ${dragOffset ? '' : 'transition-[top,right,bottom,left,transform] duration-300 ease-out motion-reduce:transition-none'}`}
      style={dragOffset ? { transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` } : undefined}
    >
      {children}
    </div>
  );
}

function MeetingStageLayout({
  activeSpeakerUserId,
  captionSegments = [],
  isRecordingLocal,
  layoutMode,
  localVideoRef,
  onPinParticipant,
  participants,
  pinnedUserId,
  presenterUserId,
  spotlightUserId,
}) {
  const [gridElement, setGridElement] = useState(null);
  const captionLookup = useMemo(() => buildCaptionLookupBySpeaker(captionSegments), [captionSegments]);
  const primaryParticipant = pickPrimaryParticipant({
    activeSpeakerUserId,
    participants,
    pinnedUserId,
    presenterUserId,
    spotlightUserId,
  });
  const localParticipant = participants.find((participant) => participant.isLocal) ?? null;
  const remoteParticipants = participants.filter((participant) => !participant.isLocal);
  const wantsStage =
    layoutMode === 'speaker' || Boolean(presenterUserId) || Boolean(spotlightUserId) || Boolean(pinnedUserId);
  const useStage = wantsStage && participants.length > 1 && Boolean(primaryParticipant);
  // 1-on-1 call: the other person fills the screen, you float in the corner (like Meet).
  const useSelfPip = !useStage && remoteParticipants.length === 1 && Boolean(localParticipant);
  const gridParticipants = useSelfPip ? remoteParticipants : participants;
  const { tileWidth, tileHeight } = useTileLayout(gridElement, gridParticipants.length, TILE_GAP);

  function renderTile(participant, variant) {
    return (
      <ParticipantVideoCard
        captionLines={getCaptionLines(captionLookup, participant)}
        isActiveSpeaker={activeSpeakerUserId === participant.userId && participants.length > 1}
        isPinned={pinnedUserId === participant.userId}
        isPresenting={presenterUserId === participant.userId || Boolean(participant.isPresenting)}
        isRecordingLocal={participant.isLocal && isRecordingLocal}
        isSpotlighted={spotlightUserId === participant.userId}
        localVideoRef={participant.isLocal ? localVideoRef : null}
        mediaOverrideStream={participant.presentationStream ?? null}
        onPinParticipant={onPinParticipant}
        participant={participant}
        showPinButton={!participant.isLocal && participants.length > 2}
        variant={variant}
      />
    );
  }

  // Classroom: the teacher (or whoever is presenting) owns the stage; the class sits in a
  // scrollable gallery beside it, with raised hands moved to the front of the queue.
  const useClassroom = layoutMode === 'class' && participants.length > 2;

  if (useClassroom) {
    const findById = (userId) => (userId ? participants.find((participant) => participant.userId === userId) : null);
    const teacher =
      findById(presenterUserId) ??
      findById(spotlightUserId) ??
      findById(pinnedUserId) ??
      participants.find((participant) => participant.isHost) ??
      primaryParticipant ??
      participants[0];
    const isTeacherPresenting = Boolean(presenterUserId) && teacher.userId === presenterUserId;
    const students = participants
      .filter((participant) => participant.userId !== teacher.userId)
      .map((participant, index) => ({ participant, index }))
      .sort((a, b) => {
        const aHand = a.participant.handRaised ? 0 : 1;
        const bHand = b.participant.handRaised ? 0 : 1;
        if (aHand !== bHand) {
          return aHand - bHand;
        }
        if (aHand === 0) {
          return String(a.participant.handRaisedAt ?? '').localeCompare(String(b.participant.handRaisedAt ?? ''));
        }
        return a.index - b.index;
      })
      .map(({ participant }) => participant);
    const raisedCount = students.filter((participant) => participant.handRaised).length;
    const studentColumns = students.length > 3 ? 'lg:grid-cols-2' : 'lg:grid-cols-1';

    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-2.5 lg:flex-row lg:gap-3">
        <div className="relative min-h-0 min-w-0 flex-1">
          {renderTile(teacher, 'stage')}
          <span className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-3 py-1.5 text-[12px] font-semibold text-white">
            {isTeacherPresenting ? (
              <MonitorUp className="h-3.5 w-3.5 text-daylight" />
            ) : (
              <GraduationCap className="h-3.5 w-3.5 text-daylight" />
            )}
            {isTeacherPresenting ? 'Presenting' : teacher.isHost ? 'Teacher' : 'On stage'}
          </span>
        </div>

        <aside
          aria-label="Class"
          className="flex min-h-0 shrink-0 flex-col rounded-[20px] border border-white/[0.07] bg-white/[0.025] p-2 lg:w-[300px] xl:w-[380px]"
        >
          <div className="flex items-center justify-between px-1.5 pb-2 pt-0.5 text-[12px]">
            <span className="flex items-center gap-1.5 font-semibold text-white/80">
              <Users className="h-3.5 w-3.5 text-white/50" />
              Class · {students.length}
            </span>
            {raisedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FBBF24]/15 px-2 py-0.5 font-semibold text-[#FBBF24]">
                <Hand className="h-3 w-3" />
                {raisedCount} raised
              </span>
            ) : null}
          </div>
          <div
            className={`flex min-h-0 gap-2 overflow-x-auto pb-0.5 [scrollbar-width:thin] lg:grid lg:flex-1 lg:content-start lg:overflow-y-auto lg:overflow-x-hidden ${studentColumns}`}
          >
            {students.map((participant) => (
              <div
                key={participant.userId}
                className={`relative aspect-video h-[96px] shrink-0 sm:h-[112px] lg:h-auto lg:w-full ${
                  participant.handRaised ? 'rounded-xl ring-2 ring-[#FBBF24]/80' : ''
                }`}
              >
                {renderTile(participant, 'strip')}
              </div>
            ))}
          </div>
        </aside>
      </div>
    );
  }

  if (useStage) {
    const secondaryParticipants = participants.filter(
      (participant) => participant.userId !== primaryParticipant.userId,
    );

    return (
      <div className="flex h-full min-h-0 w-full flex-col gap-2 md:flex-row">
        <div className="min-h-0 min-w-0 flex-1">{renderTile(primaryParticipant, 'stage')}</div>
        <div className="flex shrink-0 gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] md:w-[220px] md:flex-col md:overflow-y-auto md:overflow-x-hidden md:pb-0 lg:w-[260px] [&::-webkit-scrollbar]:hidden">
          {secondaryParticipants.map((participant) => (
            <div
              key={participant.userId}
              className="aspect-[3/4] h-[112px] shrink-0 sm:h-[132px] md:aspect-video md:h-auto md:w-full"
            >
              {renderTile(participant, 'strip')}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-0 w-full">
      <div
        ref={setGridElement}
        className="flex h-full w-full flex-wrap content-center items-center justify-center"
        style={{ gap: `${TILE_GAP}px` }}
      >
        {tileWidth > 0
          ? gridParticipants.map((participant) => (
              <div
                key={participant.userId}
                className="shrink-0 transition-[width,height] duration-300 ease-out"
                style={{ width: `${tileWidth}px`, height: `${tileHeight}px` }}
              >
                {renderTile(participant, useSelfPip ? 'stage' : 'grid')}
              </div>
            ))
          : null}
      </div>

      {useSelfPip ? (
        <DraggablePip>{renderTile(localParticipant, 'pip')}</DraggablePip>
      ) : null}
    </div>
  );
}

function arePropsEqual(previousProps, nextProps) {
  return (
    previousProps.activeSpeakerUserId === nextProps.activeSpeakerUserId &&
    previousProps.captionSegments === nextProps.captionSegments &&
    previousProps.isRecordingLocal === nextProps.isRecordingLocal &&
    previousProps.layoutMode === nextProps.layoutMode &&
    previousProps.localVideoRef === nextProps.localVideoRef &&
    previousProps.participants === nextProps.participants &&
    previousProps.pinnedUserId === nextProps.pinnedUserId &&
    previousProps.presenterUserId === nextProps.presenterUserId &&
    previousProps.spotlightUserId === nextProps.spotlightUserId
  );
}

export default memo(MeetingStageLayout, arePropsEqual);
