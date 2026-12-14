function RecordingConsentBanner({ isVisible }) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="rounded-[24px] border border-[#FF4D5E]/30 bg-[#2A0F1C]/90 px-4 py-3 text-sm font-medium text-[#FFB3C2] shadow-[0_12px_30px_rgba(255,77,94,0.18)] backdrop-blur-xl">
      A shared meeting recording session is active. Participants should know this room may be archived by the host or a co-host.
    </div>
  );
}

export default RecordingConsentBanner;
