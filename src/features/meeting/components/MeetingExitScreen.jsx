import { Video } from 'lucide-react';

function MeetingExitScreen({ description, onReturnHome, onTryAgain, title }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#202124]">
      <header className="flex h-16 items-center px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2" aria-label="Bony home">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#6658f5] text-white">
            <Video className="h-5 w-5" />
          </span>
          <span className="text-[22px] font-semibold tracking-tight text-[#3c4043]">
            Bony <span className="font-normal text-[#5f6368]">Meet</span>
          </span>
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <h1 className="text-[28px] font-normal leading-9 text-[#202124] sm:text-[36px] sm:leading-[44px]">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-[32rem] text-base leading-7 text-[#5f6368]">{description}</p>
        ) : null}

        <div className="mt-8 flex w-full max-w-[360px] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          {onTryAgain ? (
            <button
              type="button"
              onClick={onTryAgain}
              className="inline-flex h-12 items-center justify-center rounded-lg border border-[#dadce0] px-6 text-[15px] font-medium text-[#6658f5] transition-colors hover:bg-[#f3f1ff]"
            >
              Try again
            </button>
          ) : null}
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-[#6658f5] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#5848ee]"
          >
            Return to home screen
          </button>
        </div>
      </main>
    </div>
  );
}

export default MeetingExitScreen;
