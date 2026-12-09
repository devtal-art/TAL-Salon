// Small gold label + large heading + optional intro, used at the top of each section.
export default function SectionHeading({ eyebrow, title, intro, align = 'center', light = false }) {
  const alignment = align === 'center' ? 'mx-auto text-center items-center' : 'items-start text-left';
  return (
    <div className={`flex max-w-2xl flex-col ${alignment}`}>
      {eyebrow && (
        <p className={`flex items-center gap-3 text-eyebrow uppercase ${light ? 'text-gold' : 'text-mocha'}`}>
          <span className="h-px w-8 bg-gold" aria-hidden="true" />
          {eyebrow}
          {align === 'center' && <span className="h-px w-8 bg-gold" aria-hidden="true" />}
        </p>
      )}
      <h2 className={`mt-4 text-h2 ${light ? 'text-cream' : 'text-ink'}`}>{title}</h2>
      {intro && <p className={`mt-4 max-w-[36rem] text-lead ${light ? 'text-cream/75' : 'text-mocha'}`}>{intro}</p>}
    </div>
  );
}
