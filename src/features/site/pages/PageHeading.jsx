/** Shared title block for the site's content pages. */
function PageHeading({ title, children }) {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-5 pb-10 pt-8 sm:px-8 sm:pt-14">
      <h1 className="max-w-[16ch] font-display text-[40px] font-bold leading-[1] tracking-[-0.045em] motion-safe:animate-[riseIn_600ms_cubic-bezier(.2,.8,.3,1)_both] sm:text-[60px]">
        {title}
      </h1>
      {children ? (
        <div className="mt-5 max-w-[38rem] text-lg leading-8 text-[#4A4F6E] motion-safe:animate-[riseIn_600ms_cubic-bezier(.2,.8,.3,1)_100ms_both] dark:text-[#B4B8D4]">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export default PageHeading;
