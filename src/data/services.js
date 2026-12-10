import { getPhoto } from './photos';

// The four services offered. `id` must match a key in bookingFlows (bookingFlow.js);
// it is also used in booking links, e.g. /book?service=hair
export const services = [
  {
    id: 'bridal',
    name: 'Bridal & Makeup',
    description:
      'Bridal, engagement, wedding-guest and party looks – makeup only, with hairstyling, or a complete bridal package. At our salon, your venue or your home.',
    highlights: ['Bridal Makeup', 'Engagement Makeup', 'Party Makeup', 'Complete Bridal Package'],
    photo: getPhoto('bridal/4'),
    imageAlt: 'Bride in red with glowing makeup and gold jewellery',
  },
  {
    id: 'hair',
    name: 'Hair Services',
    description:
      'Cuts, colour and care for every hair length – from everyday styling to hair spa, treatments and styling for your special events.',
    highlights: ['Haircut & Styling', 'Hair Colouring', 'Hair Spa', 'Event Styling'],
    photo: getPhoto('hair/1'),
    imageAlt: 'Relaxing hair wash at the salon basin',
  },
  {
    id: 'nails',
    name: 'Nail Services',
    description:
      'Manicures, pedicures, extensions and nail art – simple and classic, French, minimal or glamorous party nails.',
    highlights: ['Manicure', 'Pedicure', 'Nail Art', 'Nail Extensions'],
    photo: getPhoto('nails/6'),
    imageAlt: 'Pink nail art with hearts and butterflies',
  },
  {
    id: 'skin',
    name: 'Skin & Aesthetics',
    description:
      'Facials, skincare and rejuvenation treatments tailored to your skin – for dullness, uneven tone, acne, dryness or fine lines.',
    highlights: ['Facial Treatments', 'Skincare', 'Skin Rejuvenation', 'Aesthetic Treatments'],
    photo: getPhoto('skin/2'),
    imageAlt: 'Client enjoying a face mask treatment',
  },
];

export const getService = (id) => services.find((s) => s.id === id);
