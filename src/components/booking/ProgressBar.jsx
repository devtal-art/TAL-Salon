// "Step 2 of 5" + a thin bar. `total` is unknown until a service is chosen.
export default function ProgressBar({ current, total }) {
  const percent = total ? Math.round((current / total) * 100) : current * 8;
  return (
    <div>
      <p className="text-eyebrow uppercase text-ink">
        {total ? `Step ${current} of ${total}` : `Step ${current}`}
      </p>
      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#efe8e1]"
        role="progressbar"
        aria-label="Booking progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-[#b8925a] to-gold transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
