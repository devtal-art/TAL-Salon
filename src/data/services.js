import bridalImg from '../assets/images/bridal.webp';
import hairImg from '../assets/images/hair.webp';
import nailsImg from '../assets/images/nails.webp';
import skinImg from '../assets/images/skin.webp';

// The four services offered. `id` must match a key in bookingFlows (bookingFlow.js);
// it is also used in booking links, e.g. /book?service=hair
export const services = [
  {
    id: 'bridal',
    name: 'Bridal & Makeup',
    description:
      'Bridal, engagement, wedding-guest and party looks – makeup only, with hairstyling, or a complete bridal package. At our salon, your venue or your home.',
    highlights: ['Bridal Makeup', 'Engagement Makeup', 'Party Makeup', 'Complete Bridal Package'],
    image: bridalImg,
    imageAlt: 'Bride with mehndi-decorated hands and manicured nails',
  },
  {
    id: 'hair',
    name: 'Hair Services',
    description:
      'Cuts, colour and care for every hair length – from everyday styling to hair spa, treatments and styling for your special events.',
    highlights: ['Haircut & Styling', 'Hair Colouring', 'Hair Spa', 'Event Styling'],
    image: hairImg,
    imageAlt: 'Hairdresser applying a treatment to a smiling client’s hair',
  },
  {
    id: 'nails',
    name: 'Nail Services',
    description:
      'Manicures, pedicures, extensions and nail art – simple and classic, French, minimal or glamorous party nails.',
    highlights: ['Manicure', 'Pedicure', 'Nail Art', 'Nail Extensions'],
    image: nailsImg,
    imageAlt: 'Nail technician shaping a client’s nails with an electric file',
  },
  {
    id: 'skin',
    name: 'Skin & Aesthetics',
    description:
      'Facials, skincare and rejuvenation treatments tailored to your skin – for dullness, uneven tone, acne, dryness or fine lines.',
    highlights: ['Facial Treatments', 'Skincare', 'Skin Rejuvenation', 'Aesthetic Treatments'],
    image: skinImg,
    imageAlt: 'Client relaxing during a facial mask treatment',
  },
];

export const getService = (id) => services.find((s) => s.id === id);
