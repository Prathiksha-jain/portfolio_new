// Floating "Download resume" button, bottom-right on every screen.
// The file lives at public/resume/Prathiksha_Jain_Portfolio.pdf
const RESUME = `${import.meta.env.BASE_URL}resume/Prathiksha_Jain_Portfolio.pdf`;

export default function ResumeButton() {
  return (
    <a className="resume-fab" href={RESUME} download="Prathiksha_Jain_Resume.pdf" aria-label="Download resume (PDF)">
      <span className="resume-fab__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
      </span>
      <span className="resume-fab__label">Resume</span>
    </a>
  );
}
