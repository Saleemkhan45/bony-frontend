import BrandMark from '@/shared/ui/BrandMark';

function MeetingExitScreen({ description, onReturnHome, onTryAgain, title }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-haze dark:bg-ink text-[#15172F] dark:text-white">
      <header className="flex h-16 items-center px-4 sm:px-6">
        <BrandMark />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <h1 className="text-[28px] font-display font-bold tracking-[-0.035em] leading-9 text-[#15172F] dark:text-white sm:text-[36px] sm:leading-[44px]">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-[32rem] text-base leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">{description}</p>
        ) : null}

        <div className="mt-8 flex w-full max-w-[360px] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          {onTryAgain ? (
            <button
              type="button"
              onClick={onTryAgain}
              className="inline-flex h-12 items-center justify-center rounded-2xl border border-[#D9DCEA] dark:border-white/10 px-6 text-[15px] font-medium text-[#5B4BF5] dark:text-[#A9A0FA] transition-colors hover:bg-[#ECE9FF] dark:hover:bg-[#5B4BF5]/20"
            >
              Try again
            </button>
          ) : null}
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#5B4BF5] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#4A3AE8]"
          >
            Return to home screen
          </button>
        </div>
      </main>
    </div>
  );
}

export default MeetingExitScreen;
