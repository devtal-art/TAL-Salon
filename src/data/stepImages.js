// Photo for each step of the booking form: beside the form on computers, a slim
// strip above the question on phones and tablets.
// Keys match the service ids and step ids in bookingFlow.js. A step without a
// photo here falls back to its service's photo, so new steps never break.
//
// All photos are free stock from Pexels (https://www.pexels.com/license/).
import welcome from '../assets/images/booking/welcome.webp';
import contact from '../assets/images/booking/contact.webp';
import thankYou from '../assets/images/booking/thank-you.webp';
import bridalMakeup from '../assets/images/booking/bridal-makeup.webp';
import bridalDate from '../assets/images/booking/bridal-date.webp';
import bridalPackage from '../assets/images/booking/bridal-package.webp';
import bridalLocation from '../assets/images/booking/bridal-location.webp';
import hairService from '../assets/images/booking/hair-service.webp';
import hairLength from '../assets/images/booking/hair-length.webp';
import hairTime from '../assets/images/booking/hair-time.webp';
import nailsService from '../assets/images/booking/nails-service.webp';
import nailsStyle from '../assets/images/booking/nails-style.webp';
import nailsTime from '../assets/images/booking/nails-time.webp';
import skinService from '../assets/images/booking/skin-service.webp';
import skinConcern from '../assets/images/booking/skin-concern.webp';
import skinTime from '../assets/images/booking/skin-time.webp';

// Steps every client sees, whichever service they choose.
const sharedStepImages = { service: welcome, details: contact, done: thankYou };

const stepImages = {
  bridal: {
    makeupType: bridalMakeup,
    eventDate: bridalDate,
    package: bridalPackage,
    location: bridalLocation,
  },
  hair: { hairService, hairLength, bookingTime: hairTime },
  nails: { nailService: nailsService, nailStyle: nailsStyle, visitTime: nailsTime },
  skin: { skinService, skinConcern, visitTime: skinTime },
};

// Phones show a wide, slim strip of the photo. This is the part of the photo to
// keep in view (0% = top, 100% = bottom). Photos not listed use 42%.
const stripFocus = new Map([
  [contact, '10%'],
  [thankYou, '62%'],
  [bridalDate, '72%'],
  [hairService, '78%'],
  [nailsService, '88%'],
  [nailsStyle, '58%'],
  [nailsTime, '82%'],
  [skinTime, '52%'],
]);
export const getStripFocus = (photo) => `50% ${stripFocus.get(photo) ?? '42%'}`;

export const getStepImage = (serviceId, stepId) =>
  sharedStepImages[stepId] ?? stepImages[serviceId]?.[stepId];
