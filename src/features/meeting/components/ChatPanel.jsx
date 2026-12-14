import { Fragment, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, MessageCircle, Send, Smile } from 'lucide-react';
import { createInitials, formatMessageTime } from '../utils/meetingRoom';
import { pickAvatarColor } from '../utils/avatarColor';

const GROUP_WINDOW_MS = 3 * 60 * 1000;
const QUICK_REPLIES = ['Hi everyone 👋', 'Can you hear me?', 'I’ll be right back', 'Sharing my screen now'];
const QUICK_EMOJIS = ['👍', '😂', '❤️', '🎉', '👏', '🙏', '🔥', '✅'];
const URL_PATTERN = /(https?:\/\/[^\s<]+[^\s<.,;:!?)"'\]])/g;
const MAX_LENGTH = 1000;

/** Turns plain URLs in a message into links that open safely in a new tab. */
function MessageText({ text, isOwn }) {
  const parts = String(text ?? '').split(URL_PATTERN);
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <a
        key={index}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className={`break-all underline decoration-1 underline-offset-2 ${isOwn ? 'text-white' : 'text-daylight'}`}
      >
        {part}
      </a>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

function Avatar({ id, name }) {
  const color = pickAvatarColor(id);
  return (
    <span
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
      style={{ backgroundImage: `linear-gradient(135deg, ${color}, ${pickAvatarColor(`${id}~`)})`, boxShadow: `0 0 18px -6px ${color}` }}
      aria-hidden="true"
    >
      {createInitials(name) || '?'}
    </span>
  );
}

/** Consecutive messages from one person within a few minutes share one avatar and header. */
function groupMessages(messages) {
  const groups = [];
  for (const message of messages) {
    const last = groups[groups.length - 1];
    const time = new Date(message.createdAt).getTime();
    if (
      last &&
      message.type !== 'system' &&
      last.type !== 'system' &&
      last.senderId === message.senderId &&
      time - last.lastTime < GROUP_WINDOW_MS
    ) {
      last.items.push(message);
      last.lastTime = time;
    } else {
      groups.push({
        key: message.id,
        type: message.type,
        senderId: message.senderId,
        senderName: message.senderName,
        lastTime: time,
        items: [message],
      });
    }
  }
  return groups;
}

function ChatPanel({
  canSendMessages,
  connectionLabel,
  currentUserId,
  draftMessage,
  messages,
  onDraftChange,
  onSendMessage,
}) {
  const viewportRef = useRef(null);
  const inputRef = useRef(null);
  const atBottomRef = useRef(true);
  const lastSeenCountRef = useRef(messages.length);
  const [unseenCount, setUnseenCount] = useState(0);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);

  const groups = useMemo(() => groupMessages(messages), [messages]);
  const hasUserMessages = messages.some((message) => message.type !== 'system');
  const lastMessageId = messages[messages.length - 1]?.id;
  const trimmedDraft = draftMessage.trim();

  // Follow new messages only when the reader is already at the bottom, or wrote the message.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const added = messages.length - lastSeenCountRef.current;
    lastSeenCountRef.current = messages.length;
    const newest = messages[messages.length - 1];
    if (atBottomRef.current || newest?.senderId === currentUserId) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: added > 3 ? 'auto' : 'smooth' });
      setUnseenCount(0);
    } else if (added > 0) {
      setUnseenCount((count) => count + added);
    }
  }, [messages, currentUserId]);

  // Grow the message box with its text, up to about five lines.
  useEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 132)}px`;
  }, [draftMessage]);

  function handleScroll() {
    const viewport = viewportRef.current;
    const isAtBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 48;
    atBottomRef.current = isAtBottom;
    if (isAtBottom && unseenCount) {
      setUnseenCount(0);
    }
  }

  function jumpToLatest() {
    viewportRef.current?.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'smooth' });
    setUnseenCount(0);
  }

  function send() {
    if (!canSendMessages || !trimmedDraft) {
      return;
    }
    atBottomRef.current = true;
    onSendMessage();
    setIsEmojiOpen(false);
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  function insertEmoji(emoji) {
    const input = inputRef.current;
    const start = input?.selectionStart ?? draftMessage.length;
    const end = input?.selectionEnd ?? draftMessage.length;
    const next = `${draftMessage.slice(0, start)}${emoji}${draftMessage.slice(end)}`.slice(0, MAX_LENGTH);
    onDraftChange(next);
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-xs text-white/55">
        <span className="flex items-center gap-2">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-daylight/60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-daylight" />
          </span>
          {connectionLabel}
        </span>
        <span>Everyone in the call can see these</span>
      </div>

      <div className="relative mt-3 min-h-0 flex-1">
        <div
          ref={viewportRef}
          onScroll={handleScroll}
          className="h-full space-y-4 overflow-y-auto overscroll-contain pb-2 pr-1 [scrollbar-width:thin]"
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
        >
          {!hasUserMessages ? (
            <div className="flex flex-col items-center px-4 pt-10 text-center">
              <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-electric/30 to-daylight/20 ring-1 ring-white/10">
                <MessageCircle className="h-7 w-7 text-daylight" />
                <span className="absolute inset-0 rounded-full shadow-[0_0_40px_-8px_rgba(46,230,240,0.7)]" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-white">Say hello</h3>
              <p className="mt-1.5 max-w-[16rem] text-sm leading-6 text-white/50">
                Messages appear here for everyone in the call. Tap one to send it.
              </p>
              {canSendMessages ? (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {QUICK_REPLIES.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => {
                        atBottomRef.current = true;
                        onSendMessage(reply);
                      }}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[13px] text-white/80 transition-colors hover:border-daylight/40 hover:bg-daylight/10 hover:text-white"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {groups.map((group) => {
            if (group.type === 'system') {
              return (
                <div key={group.key} className="flex items-center gap-3 px-2 text-[11px] text-white/40">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="max-w-[75%] text-center">{group.items[0].text}</span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>
              );
            }

            const isOwn = group.senderId === currentUserId;
            return (
              <div key={group.key} className={`flex items-end gap-2.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
                {!isOwn ? <Avatar id={group.senderId} name={group.senderName} /> : null}
                <div className={`flex min-w-0 max-w-[82%] flex-col gap-1 ${isOwn ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-baseline gap-2 px-1 text-[11px] ${isOwn ? 'flex-row-reverse' : ''}`}>
                    <span className="font-semibold text-white/80">{isOwn ? 'You' : group.senderName}</span>
                    <span className="text-white/35">{formatMessageTime(group.items[0].createdAt)}</span>
                  </div>
                  {group.items.map((message, index) => {
                    // Bubbles in a run hug each other on the sender's side, like a messaging app.
                    const isFirst = index === 0;
                    const corners = isOwn
                      ? `rounded-l-[20px] rounded-br-md ${isFirst ? 'rounded-tr-[20px]' : 'rounded-tr-md'}`
                      : `rounded-r-[20px] rounded-bl-md ${isFirst ? 'rounded-tl-[20px]' : 'rounded-tl-md'}`;
                    return (
                      <div
                        key={message.id}
                        title={formatMessageTime(message.createdAt)}
                        className={`${corners} whitespace-pre-wrap break-words px-3.5 py-2.5 text-[14px] leading-[1.45] ${
                          message.id === lastMessageId ? 'animate-[chatIn_320ms_cubic-bezier(.2,.8,.2,1)] motion-reduce:animate-none' : ''
                        } ${
                          isOwn
                            ? 'bg-[linear-gradient(135deg,#4F6BFF,#3B82F6_55%,#0EA5B7)] text-white shadow-[0_12px_30px_-14px_rgba(79,107,255,0.9)]'
                            : 'border border-white/[0.08] bg-white/[0.06] text-white/90 backdrop-blur'
                        } ${message.pending ? 'opacity-60' : ''}`}
                      >
                        <MessageText text={message.text} isOwn={isOwn} />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {unseenCount > 0 ? (
          <button
            type="button"
            onClick={jumpToLatest}
            className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 animate-[chatIn_240ms_ease-out] items-center gap-1.5 rounded-full bg-daylight px-3.5 py-1.5 text-xs font-semibold text-void shadow-[0_10px_30px_-8px_rgba(46,230,240,0.8)]"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            {unseenCount === 1 ? '1 new message' : `${unseenCount} new messages`}
          </button>
        ) : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="relative mt-3"
      >
        {isEmojiOpen ? (
          <div className="absolute bottom-[calc(100%+8px)] left-0 z-10 flex animate-[chatIn_200ms_ease-out] gap-1 rounded-2xl border border-white/10 bg-[#0B1027]/95 p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => insertEmoji(emoji)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-lg transition-transform hover:scale-110 hover:bg-white/10"
                aria-label={`Insert ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : null}
        <div
          className={`flex items-end gap-1.5 rounded-[24px] border bg-white/[0.04] p-1.5 transition-colors focus-within:border-daylight/40 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_0_4px_rgba(46,230,240,0.08)] ${
            canSendMessages ? 'border-white/10' : 'border-white/[0.06] opacity-70'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsEmojiOpen((open) => !open)}
            disabled={!canSendMessages}
            aria-label="Emoji"
            aria-expanded={isEmojiOpen}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
              isEmojiOpen ? 'bg-white/10 text-daylight' : 'text-white/55 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Smile className="h-5 w-5" />
          </button>
          <textarea
            ref={inputRef}
            rows={1}
            value={draftMessage}
            maxLength={MAX_LENGTH}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={canSendMessages ? 'Message everyone' : 'The host has turned chat off'}
            disabled={!canSendMessages}
            aria-label="Message everyone"
            className="min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2.5 text-[14px] leading-5 text-white outline-none placeholder:text-white/40 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!canSendMessages || !trimmedDraft}
            aria-label="Send message"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-daylight text-void shadow-[0_8px_24px_-8px_rgba(46,230,240,0.9)] transition-[transform,background-color,opacity] hover:scale-105 active:scale-95 disabled:scale-100 disabled:bg-white/10 disabled:text-white/35 disabled:shadow-none"
          >
            <Send className="h-[18px] w-[18px]" />
          </button>
        </div>
        <p className="mt-1.5 px-2 text-[11px] text-white/30">
          Enter to send, Shift + Enter for a new line
          {draftMessage.length > MAX_LENGTH - 100 ? ` · ${MAX_LENGTH - draftMessage.length} left` : ''}
        </p>
      </form>
    </div>
  );
}

function areChatPanelPropsEqual(previousProps, nextProps) {
  return (
    previousProps.canSendMessages === nextProps.canSendMessages &&
    previousProps.connectionLabel === nextProps.connectionLabel &&
    previousProps.currentUserId === nextProps.currentUserId &&
    previousProps.draftMessage === nextProps.draftMessage &&
    previousProps.messages === nextProps.messages
  );
}

export default memo(ChatPanel, areChatPanelPropsEqual);
