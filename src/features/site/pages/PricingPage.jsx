import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import SiteLayout from '@/shared/layout/SiteLayout';
import Reveal from '@/shared/motion/Reveal';
import PageHeading from './PageHeading';

const FREE_FEATURES = [
  'Unlimited meetings, no time limit',
  'Up to the room size set on the server',
  'Screen sharing, chat, reactions and raised hands',
  'Live captions and downloadable transcripts',
  'Waiting room and host controls',
  'Record on your own device',
  'Works in any modern browser, on phone or laptop',
];

const LATER_FEATURES = [
  'Accounts that sync your meetings across devices',
  'Scheduled meetings with calendar invites',
  'Your logo and colours on the meeting page',
  'Admin dashboard for a whole team',
];

const QUESTIONS = [
  {
    q: 'Is it really free?',
    a: 'Yes. Everything listed under Free works today and there is no card to add. Nobody you invite needs an account either.',
  },
  {
    q: 'Will the free plan go away?',
    a: 'No. Any paid plan would add team features on top. Meetings with the features above stay free.',
  },
  {
    q: 'How many people can join?',
    a: 'The limit is set by whoever runs the MeetSphere server. Calls connect people directly, so they work best for small groups and one-to-one client calls.',
  },
];

function PricingPage() {
  return (
    <SiteLayout>
      <PageHeading title="Free for every meeting">
        MeetSphere is free while we build it. No card, no trial that runs out, no limit on how long you talk.
      </PageHeading>

      <section className="mx-auto grid w-full max-w-[1180px] gap-5 px-5 pb-16 sm:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal variant="tilt" className="relative overflow-hidden rounded-[32px] bg-midnight p-7 text-white shadow-[0_40px_80px_-40px_rgba(8,11,26,0.75)] dark:bg-[#0C1029] sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Free</h2>
              <p className="mt-1 text-white/65">For anyone, today</p>
            </div>
            <p className="font-display text-[64px] font-bold leading-none tracking-[-0.05em]">
              $0
              <span className="ml-2 align-middle font-sans text-base font-medium tracking-normal text-white/60">forever</span>
            </p>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex gap-3 text-[15px] leading-6">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-daylight" />
                {feature}
              </li>
            ))}
          </ul>
          <Link
            to="/"
            className="mt-9 inline-flex h-14 items-center rounded-2xl bg-violet px-7 text-base font-semibold text-white transition-[background-color,transform] hover:bg-violet-deep active:scale-[0.98]"
          >
            Start a meeting
          </Link>
        </Reveal>

        <Reveal variant="tilt" delay={160} className="rounded-[32px] border-2 border-dashed border-[#C9CCDB] p-7 dark:border-white/15 sm:p-10">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Teams</h2>
          <p className="mt-1 text-[#5A5F7D] dark:text-[#A9AECB]">Planned, not available yet</p>
          <ul className="mt-8 space-y-3">
            {LATER_FEATURES.map((feature) => (
              <li key={feature} className="flex gap-3 text-[15px] leading-6 text-[#4A4F6E] dark:text-[#B4B8D4]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A9FB8]" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[15px] leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">
            Need one of these for your team?{' '}
            <Link to="/help#contact" className="font-semibold text-violet underline-offset-2 hover:underline dark:text-[#8FA2FF]">
              Tell us
            </Link>{' '}
            and we&apos;ll build it sooner.
          </p>
        </Reveal>
      </section>

      <section className="bg-white px-5 py-16 dark:bg-[#121533] sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 className="font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">Questions about cost</h2>
          <dl className="divide-y divide-[#D9DCEA] dark:divide-white/10">
            {QUESTIONS.map((item, index) => (
              <Reveal key={item.q} delay={index * 100} className="py-5 first:pt-0">
                <dt className="text-lg font-semibold">{item.q}</dt>
                <dd className="mt-2 max-w-[40rem] text-[15px] leading-7 text-[#5A5F7D] dark:text-[#A9AECB]">{item.a}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>
    </SiteLayout>
  );
}

export default PricingPage;
