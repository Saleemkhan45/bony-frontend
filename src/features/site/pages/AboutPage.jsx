import { Link } from 'react-router-dom';
import SiteLayout from '@/shared/layout/SiteLayout';
import Reveal from '@/shared/motion/Reveal';
import PageHeading from './PageHeading';

const PRINCIPLES = [
  {
    title: 'The link is enough',
    text: 'The person you invite should never have to sign up, download an app or remember a password. They open the link and they are in.',
  },
  {
    title: 'Phones come first',
    text: 'Many clients join from a phone on mobile data. Buttons are big, layouts fit one hand, and the call keeps going when the network wobbles.',
  },
  {
    title: 'You stay in charge',
    text: 'Hosts decide who gets in, who can share their screen and whether the call is recorded. Everyone sees when recording starts.',
  },
  {
    title: 'Time zones are real',
    text: 'A 9 a.m. call for you can be midnight for someone else. MeetSphere shows the time where people are, so you pick a kind hour.',
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHeading title="Made for meetings across borders">
        MeetSphere started with a simple problem: talking face to face with clients in other countries meant asking them to
        install yet another app. So we built video calls that open straight from a link.
      </PageHeading>

      <section className="mx-auto w-full max-w-[1180px] px-5 pb-16 sm:px-8 sm:pb-24">
        <h2 className="sr-only">What we care about</h2>
        <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <Reveal as="li" variant="tilt" delay={(index % 2) * 140} key={principle.title} className="border-t-2 border-midnight pt-5 dark:border-white/80">
              <h3 className="font-display text-[28px] font-semibold tracking-[-0.03em]">{principle.title}</h3>
              <p className="mt-3 max-w-[34rem] text-[16px] leading-7 text-[#4A4F6E] dark:text-[#B4B8D4]">{principle.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-midnight px-5 py-16 text-white dark:bg-[#0C1029] sm:px-8 sm:py-20">
        <Reveal variant="zoom" className="mx-auto flex max-w-[1180px] flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[22ch] font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] sm:text-[44px]">
            Your next client call is one link away.
          </p>
          <Link
            to="/"
            className="inline-flex h-14 items-center rounded-2xl bg-daylight px-7 text-base font-semibold text-midnight transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Start a meeting
          </Link>
        </Reveal>
      </section>
    </SiteLayout>
  );
}

export default AboutPage;
