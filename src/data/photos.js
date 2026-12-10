// All the website's photos, except the home page's main photo (hero.webp).
//
// They live in src/assets/images/<folder>/<number>.webp – one folder per service
// (named after the service id), plus `contact` and `thank-you`. To add a photo to
// the booking form, just drop another .webp into the right folder.
import { bookingFlows } from './bookingFlow';

const files = import.meta.glob('../assets/images/*/*.webp', { eager: true, import: 'default' });

// The part of each photo to keep in view when it is cropped to fit its space
// (across, then down: 0% = left / top, 100% = right / bottom). Photos not
// listed use 50% 40%.
const focus = {
  'bridal/1': '50% 36%',
  'bridal/2': '50% 37%',
  'bridal/3': '50% 25%',
  'bridal/4': '50% 31%',
  'bridal/5': '50% 44%',
  'hair/2': '50% 34%',
  'hair/4': '50% 30%',
  'hair/5': '50% 20%',
  'nails/1': '50% 62%',
  'nails/2': '50% 58%',
  'nails/3': '50% 50%',
  'nails/4': '50% 35%',
  'nails/5': '50% 43%',
  'skin/4': '50% 57%',
  'skin/5': '60% 72%',
  'skin/6': '50% 32%',
  'contact/1': '50% 26%',
  'thank-you/1': '50% 33%',
  'thank-you/2': '50% 66%',
};

/** One photo by name, e.g. getPhoto('hair/5') → { src, focus } */
export const getPhoto = (name) => ({
  src: files[`../assets/images/${name}.webp`],
  focus: focus[name] ?? '50% 40%',
});

const namesIn = (folder) =>
  Object.keys(files)
    .map((path) => path.replace('../assets/images/', '').replace('.webp', ''))
    .filter((name) => name.startsWith(`${folder}/`));

const shuffle = (list) => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * Random photos for one visit to the booking form: each service's photos in a
 * random order, and one thank-you photo.
 */
export const pickBookingPhotos = () => ({
  ...Object.fromEntries(Object.keys(bookingFlows).map((id) => [id, shuffle(namesIn(id))])),
  thankYou: shuffle(namesIn('thank-you'))[0],
});

/**
 * The photo for a step of the booking form. `move` counts every Next / Back the
 * client has pressed, so each move shows the next photo in the random order.
 */
export const getStepPhoto = (picks, serviceId, stepId, move) => {
  if (stepId === 'done') return getPhoto(picks.thankYou);
  if (stepId === 'details') return getPhoto('contact/1');
  if (stepId === 'service') return getPhoto('bridal/6');
  const photos = picks[serviceId];
  return getPhoto(photos[move % photos.length]);
};
