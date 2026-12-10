// ─────────────────────────────────────────────────────────────────────────────
// Booking form content and IF / ELSE logic
// ─────────────────────────────────────────────────────────────────────────────
//
// How the form works:
//   1. Welcome message + "What service are you looking for today?"
//   2. IF the client picks a service → they get THAT service's questions below.
//   3. After the last question → contact details → thank-you message.
//
// Each service has a `start` step and a list of `steps`. Every step has:
//   question : the text shown to the client
//   options  : the answers they can pick
//   next     : the id of the step that comes after it (null = last question)
//   multiple : (optional) true = "select all that apply" – the client can pick
//              several answers, then presses Continue. They are saved together
//              in one Sheet cell, e.g. "Hair Colouring, Hair Spa".
//
// Extra branching (optional): an option can be written as an object with its
// own `next`, which overrides the step's `next` – that is an IF inside a flow
// (only on single-choice steps; a `multiple` step always goes to its own `next`):
//
//   options: [
//     'At TAL Salon',
//     { label: 'At Home', next: 'homeArea' },   // only "At Home" goes to homeArea
//   ],
//
// The automated test (src/lib/flowEngine.test.js) checks every flow is valid,
// so run `npm test` after editing.
// ─────────────────────────────────────────────────────────────────────────────

export const welcomeMessage = {
  greeting: 'Hello! Welcome to TAL Salon.',
  text: 'We are happy to assist you with your beauty and grooming needs.',
  question: 'What service are you looking for today?',
};

export const thankYouMessage = {
  title: 'Thank you for contacting TAL Salon! 💖',
  text: 'Your enquiry has been successfully received. Our team will review your requirements and contact you shortly.',
  closing: 'We look forward to welcoming you!',
};

export const bookingFlows = {
  bridal: {
    start: 'makeupType',
    steps: {
      makeupType: {
        question: 'What type of makeup service are you looking for?',
        multiple: true,
        options: ['Bridal Makeup', 'Engagement Makeup', 'Wedding Guest Makeup', 'Party Makeup'],
        next: 'eventDate',
      },
      eventDate: {
        question: 'When is your event?',
        options: ['Within 7 days', 'Within 15 days', 'Within 1 month', 'Within 3 months', 'More than 3 months'],
        next: 'package',
      },
      package: {
        question: 'Are you looking for makeup only or a complete package?',
        options: ['Makeup Only', 'Makeup + Hairstyling', 'Complete Bridal Package', 'Need Guidance'],
        next: 'location',
      },
      location: {
        question: 'Where would you like the service?',
        options: ['At TAL Salon', 'At Wedding Venue', 'At Home', 'Not Decided'],
        next: null,
      },
    },
  },

  hair: {
    start: 'hairService',
    steps: {
      hairService: {
        question: 'What hair service are you interested in?',
        multiple: true,
        options: [
          'Haircut & Styling',
          'Hair Colouring',
          'Hair Treatments',
          'Hair Spa',
          'Hair Styling for Events',
          'Hair Consultation',
        ],
        next: 'hairLength',
      },
      hairLength: {
        question: 'What is your current hair length?',
        options: ['Short', 'Shoulder Length', 'Medium', 'Long'],
        next: 'bookingTime',
      },
      bookingTime: {
        question: 'When would you like to book?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later'],
        next: null,
      },
    },
  },

  nails: {
    start: 'nailService',
    steps: {
      nailService: {
        question: 'Which nail service are you looking for?',
        multiple: true,
        options: ['Manicure', 'Pedicure', 'Nail Art', 'Nail Extensions', 'Nail Enhancement', 'Nail Consultation'],
        next: 'nailStyle',
      },
      nailStyle: {
        question: 'What style do you prefer?',
        options: [
          'Simple & Classic',
          'French Nails',
          'Minimal Nail Art',
          'Creative Nail Art',
          'Glamorous / Party Nails',
          'Need Suggestions',
        ],
        next: 'visitTime',
      },
      visitTime: {
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later'],
        next: null,
      },
    },
  },

  skin: {
    start: 'skinService',
    steps: {
      skinService: {
        question: 'What type of skin service are you interested in?',
        multiple: true,
        options: [
          'Facial Treatments',
          'Skincare',
          'Skin Rejuvenation',
          'Aesthetic Treatments',
          'Need Professional Guidance',
        ],
        next: 'skinConcern',
      },
      skinConcern: {
        question: 'What is your primary skin concern?',
        multiple: true,
        options: [
          'Dullness',
          'Uneven Skin Tone',
          'Acne / Blemishes',
          'Dryness',
          'Ageing / Fine Lines',
          'General Skin Maintenance',
          'Prefer Consultation',
        ],
        next: 'visitTime',
      },
      visitTime: {
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Just Exploring'],
        next: null,
      },
    },
  },
};
