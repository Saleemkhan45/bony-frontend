import { useState } from 'react';
import { Check } from 'lucide-react';
import SiteLayout from '@/shared/layout/SiteLayout';
import { ThemeSegmentedControl } from '@/shared/theme/ThemeToggle';
import {
  createInitials,
  getMeetingPreferences,
  getOrCreateMeetingProfile,
  saveMeetingPreferences,
  saveMeetingProfile,
} from '@/features/meeting/utils/meetingRoom';
import Reveal from '@/shared/motion/Reveal';
import PageHeading from './PageHeading';

function Toggle({ id, checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <label htmlFor={id} className="text-[16px] font-semibold">
          {label}
        </label>
        <p className="mt-0.5 text-sm text-[#5A5F7D] dark:text-[#A9AECB]">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 dark:focus-visible:ring-offset-ink ${
          checked ? 'bg-violet' : 'bg-[#C9CCDB] dark:bg-white/20'
        }`}
      >
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

function Section({ title, description, children }) {
  return (
    <Reveal as="section" className="grid gap-6 border-t-2 border-midnight py-8 dark:border-white/80 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
        <p className="mt-1 max-w-[22rem] text-[15px] leading-6 text-[#5A5F7D] dark:text-[#A9AECB]">{description}</p>
      </div>
      <div>{children}</div>
    </Reveal>
  );
}

function ProfilePage() {
  const [profile] = useState(getOrCreateMeetingProfile);
  const [preferences, setPreferences] = useState(getMeetingPreferences);
  const [name, setName] = useState(preferences.displayName || profile.userName || '');
  const [savedAt, setSavedAt] = useState(0);
  const trimmedName = name.trim();
  const nameError = trimmedName.length === 0 ? 'Enter a name so people know who you are.' : trimmedName.length > 40 ? 'Use 40 characters or fewer.' : '';

  function updatePreference(key, value) {
    const next = saveMeetingPreferences({ [key]: value }) ?? { ...preferences, [key]: value };
    setPreferences(next);
  }

  function handleSaveName(event) {
    event.preventDefault();
    if (nameError) {
      return;
    }
    saveMeetingPreferences({ displayName: trimmedName });
    saveMeetingProfile({ ...profile, userName: trimmedName });
    setSavedAt(Date.now());
    window.setTimeout(() => setSavedAt(0), 2500);
  }

  return (
    <SiteLayout>
      <PageHeading title="Profile & settings">
        These are saved in this browser and used every time you join a call. There&apos;s no account to create.
      </PageHeading>

      <div className="mx-auto w-full max-w-[1180px] px-5 pb-20 sm:px-8">
        <Section title="Your name" description="Shown on your video tile and next to your chat messages.">
          <form onSubmit={handleSaveName} className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span
              aria-hidden="true"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-violet font-display text-xl font-bold text-white"
            >
              {createInitials(trimmedName || 'You')}
            </span>
            <div className="flex-1">
              <label htmlFor="profile-name" className="sr-only">
                Display name
              </label>
              <div className="flex gap-2">
                <input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={60}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'profile-name-error' : undefined}
                  className="h-12 min-w-0 flex-1 rounded-2xl border border-[#D9DCEA] bg-white px-4 text-base outline-none transition focus:border-violet focus:ring-2 focus:ring-violet/25 dark:border-white/10 dark:bg-white/[0.06]"
                />
                <button
                  type="submit"
                  disabled={Boolean(nameError)}
                  className="inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-midnight px-5 text-[15px] font-semibold text-white transition-[background-color,transform] hover:bg-dusk active:scale-95 disabled:bg-[#C9CCDB] dark:bg-white dark:text-midnight dark:disabled:bg-white/15 dark:disabled:text-white/40"
                >
                  {savedAt ? <Check className="h-4 w-4" /> : null}
                  {savedAt ? 'Saved' : 'Save name'}
                </button>
              </div>
              {nameError ? (
                <p id="profile-name-error" className="mt-2 text-sm text-[#C9373C] dark:text-[#FF8A8E]">
                  {nameError}
                </p>
              ) : null}
            </div>
          </form>
        </Section>

        <Section title="Joining a call" description="What happens to your mic and camera when you open the ‘Ready to join?’ screen.">
          <div className="divide-y divide-[#D9DCEA] dark:divide-white/10">
            <Toggle
              id="pref-audio"
              checked={preferences.audioEnabled}
              onChange={(value) => updatePreference('audioEnabled', value)}
              label="Microphone on"
              description="Turn this off to always join muted."
            />
            <Toggle
              id="pref-video"
              checked={preferences.videoEnabled}
              onChange={(value) => updatePreference('videoEnabled', value)}
              label="Camera on"
              description="Turn this off to join with your camera off."
            />
          </div>
        </Section>

        <Section title="Appearance" description="Choose light or dark, or follow your phone or computer setting.">
          <ThemeSegmentedControl />
        </Section>
      </div>
    </SiteLayout>
  );
}

export default ProfilePage;
