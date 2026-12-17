import { useLayoutEffect, useState } from 'react';
import { pickServicePhoto } from '../../data/photos';

/**
 * The photo under "Your Selection" on computers: a random one of the chosen
 * services, and another one after every new selection (`selections` counts them).
 * It is never the photo shown before it, nor the one in the banner.
 */
export default function SidePhoto({ clientId, serviceIds, selections, bannerSrc }) {
  // `next` is picked early, so it is already loaded when it is needed; `before`
  // stays underneath while the new photo fades in.
  const [{ before, now, next }, setPhotos] = useState({});

  useLayoutEffect(() => {
    if (!serviceIds.length) return;
    setPhotos((prev) => {
      const pick = (...not) => pickServicePhoto(clientId, serviceIds, [bannerSrc, ...not]);
      // A service may have been added or removed since `next` was picked.
      const stillFits = prev.next && prev.next.src !== bannerSrc && serviceIds.includes(prev.next.serviceId);
      const photo = stillFits ? prev.next : pick(prev.now?.src);
      return { before: prev.now, now: photo, next: pick(photo.src) };
    });
  }, [clientId, serviceIds, selections, bannerSrc]);

  return (
    <div className="relative h-full overflow-hidden rounded-3xl shadow-xl shadow-ink/5">
      {[before, now, next].map(
        (photo, i) =>
          photo && (
            <img
              key={`${['before', 'now', 'next'][i]}-${photo.src}`}
              src={photo.src}
              alt=""
              loading="lazy" // hidden below lg, so phones never download it
              className={`absolute inset-0 h-full w-full object-cover ${['', 'animate-fade-in', 'opacity-0'][i]}`}
              style={{ objectPosition: photo.focus }}
            />
          ),
      )}
    </div>
  );
}
