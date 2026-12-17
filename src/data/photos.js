// All the website's photos, except the home page's main photo (hero.webp).
//
// They live in src/assets/images/<folder>/<name>.webp – one folder per service
// (named after the service id; men's photos are in `men-<service id>`), plus:
//   welcome      beside "Who is this appointment for?"
//   clients      on its Women / Men buttons
//   men-service  beside the men's "What services are you looking for today?"
//   contact, men-contact, thank-you   beside the last steps
// To add a photo to the booking form, just drop another .webp into the right folder.
//
// `men-contact` is free stock from Pexels (https://www.pexels.com/license/).
import { bookingFlows, clientTypes } from './bookingFlow';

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
  'welcome/1': '50% 30%',
  'welcome/2': '55% 20%',
  'clients/women': '50% 8%',
  'clients/men': '50% 10%',
  'men-service/1': '50% 20%',
  'men-bridal/1': '50% 17%',
  'men-bridal/2': '50% 14%',
  'men-bridal/3': '50% 20%',
  'men-bridal/4': '50% 12%',
  'men-hair/1': '35% 40%',
  'men-hair/2': '65% 35%',
  'men-hair/3': '50% 35%',
  'men-hair/4': '40% 45%',
  'men-hair/5': '25% 45%',
  'men-nails/1': '50% 65%',
  'men-nails/2': '45% 45%',
  'men-nails/3': '50% 38%',
  'men-nails/4': '50% 45%',
  'men-skin/1': '50% 45%',
  'men-skin/2': '50% 30%',
  'men-skin/3': '50% 42%',
  'men-skin/4': '50% 50%',
  'men-contact/1': '36% 20%',
};

// The same, for the slim photo strip on phones and tablets, where a photo needs a
// different part in view. Photos not listed use the position above.
const stripFocus = {
  'men-bridal/1': '50% 36%',
  'men-bridal/2': '50% 18%',
  'men-bridal/3': '50% 34%',
  'men-bridal/4': '50% 24%',
  'men-hair/1': '35% 50%',
  'men-nails/2': '45% 34%',
  'men-skin/1': '50% 58%',
};

/** One photo by name, e.g. getPhoto('hair/5') → { src, focus, stripFocus } */
export const getPhoto = (name) => ({
  src: files[`../assets/images/${name}.webp`],
  focus: focus[name] ?? '50% 40%',
  stripFocus: stripFocus[name] ?? focus[name] ?? '50% 40%',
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

// The photo beside "What service are you looking for today?". It is left out of
// the random photos, so it never shows twice in a row.
export const servicePhotos = { women: 'bridal/6', men: 'men-service/1' };

const folderFor = (clientId, serviceId) => (clientId === 'men' ? `men-${serviceId}` : serviceId);

// The first page's photo: random, but never the one shown there last time, so it
// changes on every refresh and every return to the page.
const WELCOME_KEY = 'tal-welcome-photo';
let lastWelcome = null;

export const rememberWelcomePhoto = (src) => {
  lastWelcome = src;
  try {
    sessionStorage.setItem(WELCOME_KEY, src);
  } catch {
    // Storage is blocked: the photo may repeat after a refresh.
  }
};

const readLastWelcome = () => {
  try {
    return sessionStorage.getItem(WELCOME_KEY) ?? lastWelcome;
  } catch {
    return lastWelcome;
  }
};

export const pickWelcomePhoto = () => {
  const last = readLastWelcome();
  const names = shuffle(namesIn('welcome'));
  return names.find((name) => getPhoto(name).src !== last) ?? names[0];
};

/** A random photo of one of these services, leaving out the photos in `except` (their src). */
export const pickServicePhoto = (clientId, serviceIds, except) =>
  shuffle(
    serviceIds.flatMap((serviceId) =>
      namesIn(folderFor(clientId, serviceId)).map((name) => ({ ...getPhoto(name), serviceId })),
    ),
  ).find((photo) => !except.includes(photo.src));

/**
 * Random photos for one visit to the booking form: each service's photos in a
 * random order, one first-page photo and one thank-you photo.
 */
export const pickBookingPhotos = () => ({
  ...Object.fromEntries(
    clientTypes
      .flatMap(({ id }) => Object.keys(bookingFlows[id]).map((serviceId) => folderFor(id, serviceId)))
      .map((folder) => [folder, shuffle(namesIn(folder).filter((name) => !Object.values(servicePhotos).includes(name)))]),
  ),
  welcome: pickWelcomePhoto(),
  thankYou: shuffle(namesIn('thank-you'))[0],
});

/**
 * The photo for a step of the booking form. `move` counts every Next / Back the
 * client has pressed, so each move shows the next photo in the random order.
 */
export const getStepPhoto = (picks, { clientId, serviceId, stepId }, move) => {
  if (stepId === 'done') return getPhoto(picks.thankYou);
  if (stepId === 'details') return getPhoto(clientId === 'men' ? 'men-contact/1' : 'contact/1');
  if (stepId === 'who') return getPhoto(picks.welcome);
  if (stepId === 'service') return getPhoto(servicePhotos[clientId]);
  const photos = picks[folderFor(clientId, serviceId)];
  return getPhoto(photos[move % photos.length]);
};
