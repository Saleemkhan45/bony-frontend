/** Shared title block for the site's content pages, in the website's cinematic serif. */
function PageHeading({ title, children }) {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 pb-12 pt-14 sm:px-8 sm:pt-24">
      <h1 className="max-w-[16ch] font-cine text-[52px] leading-[0.95] tracking-[-0.01em] text-white motion-safe:animate-[riseIn_800ms_cubic-bezier(.2,.8,.3,1)_both] sm:text-[88px]">
        {title}
      </h1>
      {children ? (
        <div className="mt-6 max-w-[38rem] text-lg leading-8 text-white/60 motion-safe:animate-[riseIn_800ms_cubic-bezier(.2,.8,.3,1)_120ms_both]">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default PageHeading;
