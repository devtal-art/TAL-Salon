import LotusWatermark from '../decor/LotusWatermark';

// Fills the end of the shorter column of questions, so both columns end at the
// same height: with a photo, or with a soft lotus where a photo would be too thin.
// (-mt-4 and pt-4: with nothing to fill it takes no room, not even the columns' gap.)
export default function ColumnEnd({ photo }) {
  return (
    <div aria-hidden="true" className="-mt-4 min-h-0 flex-1 [container-type:size]">
      <div className="hidden h-full pt-4 [@container(min-height:10rem)]:block">
        <img
          src={photo.src}
          alt=""
          loading="lazy"
          className="h-full w-full rounded-2xl object-cover shadow-md shadow-ink/5"
          style={{ objectPosition: photo.focus }}
        />
      </div>
      <div className="hidden h-full pt-4 [@container(min-height:2.5rem)_and_(max-height:9.99rem)]:block">
        <div className="relative h-full overflow-hidden rounded-2xl border border-gold/25 bg-[#fffdf9]/80">
          <LotusWatermark className="absolute -bottom-2 left-1/2 w-64 -translate-x-1/2 opacity-70" />
        </div>
      </div>
    </div>
  );
}
