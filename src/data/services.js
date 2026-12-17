import { getPhoto } from './photos';

// The four services offered. `id` must match a key in bookingFlows (bookingFlow.js);
// it is also used in booking links, e.g. /book?service=hair&for=men
//   sharedName  for everyone: home page top
//   name, description, highlights, photo   what women see (home page, booking form)
//   formPhoto   (optional) a different photo for the round button in the booking form
//   men         what men see instead
export const services = [
  {
    id: 'bridal',
    sharedName: 'Bridal & Groom',
    name: 'Bridal & Makeup',
    description:
      'Bridal, engagement, wedding-guest and party looks – makeup only, with hairstyling, or a complete bridal package. At our salon, your venue or your home.',
    highlights: ['Bridal Makeup', 'Engagement Makeup', 'Party Makeup', 'Complete Bridal Package'],
    photo: getPhoto('bridal/4'),
    imageAlt: 'Bride in red with glowing makeup and gold jewellery',
    men: {
      name: 'Groom & Event Grooming',
      description:
        'Hairstyling, beard, facial and groom makeup for your big day. At our salon, your venue or your home.',
      highlights: ['Groom Package', 'Engagement Look', 'Groom Makeup', 'Party Ready'],
      photo: getPhoto('men-bridal/2'),
      imageAlt: 'Groom in a black and gold sherwani',
    },
  },
  {
    id: 'hair',
    sharedName: 'Hair & Beard',
    name: 'Hair Services',
    description:
      'Cuts, colour and care for every hair length – from everyday styling to hair spa, treatments and styling for your special events.',
    highlights: ['Haircut & Styling', 'Hair Colouring', 'Hair Spa', 'Event Styling'],
    photo: getPhoto('hair/1'),
    formPhoto: getPhoto('hair/5'),
    imageAlt: 'Relaxing hair wash at the salon basin',
    men: {
      name: 'Hair & Beard',
      description:
        'Cuts, fades, colour and hair spa, plus beard trims, shaping and clean shaves.',
      highlights: ['Haircut & Fade', 'Beard Shaping', 'Clean Shave', 'Hair Colour'],
      photo: getPhoto('men-hair/1'),
      formPhoto: getPhoto('men-hair/1'),
      imageAlt: 'Man with a fresh fade and shaped beard at the barber chair',
    },
  },
  {
    id: 'nails',
    sharedName: 'Nails, Hands & Feet',
    name: 'Nail Services',
    description:
      'Manicures, pedicures, extensions and nail art – simple and classic, French, minimal or glamorous party nails.',
    highlights: ['Manicure', 'Pedicure', 'Nail Art', 'Nail Extensions'],
    photo: getPhoto('nails/6'),
    imageAlt: 'Pink nail art with hearts and butterflies',
    men: {
      name: 'Hand & Foot Care',
      description:
        'Manicures, pedicures, heel care and massage for neat nails and relaxed hands and feet.',
      highlights: ['Manicure', 'Pedicure', 'Heel Care', 'Foot Massage'],
      photo: getPhoto('men-nails/4'),
      imageAlt: 'Relaxing hand massage',
    },
  },
  {
    id: 'skin',
    sharedName: 'Skin & Aesthetics',
    name: 'Skin & Aesthetics',
    description:
      'Facials, skincare and rejuvenation treatments tailored to your skin – for dullness, uneven tone, acne, dryness or fine lines.',
    highlights: ['Facial Treatments', 'Skincare', 'Skin Rejuvenation', 'Aesthetic Treatments'],
    photo: getPhoto('skin/2'),
    imageAlt: 'Client enjoying a face mask treatment',
    men: {
      name: 'Skin & Aesthetics',
      description:
        'Facials, clean-ups, de-tan and beard-area care for oily skin, acne or razor bumps.',
      highlights: ['Facial / Clean-Up', 'De-Tan', 'Beard-Area Care', 'Skin Rejuvenation'],
      photo: getPhoto('men-skin/3'),
      imageAlt: 'Man relaxing with a face mask',
    },
  },
];

// A service as shown to that type of client ('women' or 'men').
export const getService = (id, clientId) => {
  const service = services.find((s) => s.id === id);
  return clientId === 'men' ? { ...service, ...service.men } : service;
};

// The order of the services in the booking form.
export const bookingOrder = ['bridal', 'hair', 'skin', 'nails'];

// Photos on the "Who is this appointment for?" buttons.
export const clientPhotos = { women: getPhoto('clients/women'), men: getPhoto('clients/men') };
