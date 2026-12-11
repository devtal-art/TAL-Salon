// ─────────────────────────────────────────────────────────────────────────────
// Booking form content and IF / ELSE logic
// ─────────────────────────────────────────────────────────────────────────────
//
// How the form works:
//   1. Welcome message + "Who is this appointment for?" (Women / Men)
//   2. "What services are you looking for today?" – one or more.
//   3. IF Women → each chosen service's questions in `womenFlows`,
//      ELSE (Men) → each chosen service's questions in `menFlows`.
//   4. After the last question → contact details → thank-you message.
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
// Questions that depend on an earlier answer (optional): `showIf` asks the
// question only IF the client chose one of the listed answers, ELSE skips it:
//
//   showIf: { step: 'hairService', is: ['Haircut & Styling'] },
//
// When the client chooses SEVERAL services, their questions are asked one service
// after another (combineFlows in src/lib/flowEngine.js), without repeating any:
//   visitTime: true       marks a service's "When would you like to visit?" step.
//                         It is asked once, at the very end (`sharedVisit` below).
//   coveredBy: 'hair'     on an option: hidden IF that service was chosen too,
//                         because its own questions already ask about it. The step
//                         then uses its `coveredQuestion` and adds `coveredOption`.
//   exclusive: true       on an option: picking it clears the other answers.
//
// `pickDate` (below) adds "Pick a Date" to a question: it opens a calendar, and the
// chosen date is saved as the answer, e.g. "Sat, 19 Dec 2026". Single-choice steps only.
//
// The automated test (src/lib/flowEngine.test.js) checks every flow is valid,
// so run `npm test` after editing.
// ─────────────────────────────────────────────────────────────────────────────

// The "choose your own date" answer, offered on every question about timing.
export const pickDate = { label: 'Pick a Date', date: true };

export const welcomeMessage = {
  greeting: 'Hello! Welcome to TAL Salon.',
  text: 'We are happy to assist you with your beauty and grooming needs.',
  clientQuestion: 'Who is this appointment for?',
  question: 'What services are you looking for today?',
  questionHint: 'Choose one or more – you can book several together.',
};

export const thankYouMessage = {
  title: 'Thank you for contacting TAL Salon! 💖',
  text: 'Your enquiry has been successfully received. Our team will review your requirements and contact you shortly.',
  closing: 'We look forward to welcoming you!',
};

// The one "when" question for clients booking several services. IF one of them is
// for an event (Bridal / Groom, which has its own date), it asks about the OTHER
// services, and "Same Day as My Event" is offered too.
export const sharedVisit = {
  question: 'When would you like to visit us?',
  options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later'],
  eventQuestion: 'When would you like to visit us for the rest of your booking?',
  eventOption: 'Same Day as My Event',
  dateOption: pickDate,
};

// The first question: decides which set of questions the client gets.
export const clientTypes = [
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
];

const womenFlows = {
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
        options: ['Within 7 days', 'Within 15 days', 'Within 1 month', 'Within 3 months', 'More than 3 months', pickDate],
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
        visitTime: true,
        question: 'When would you like to book?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later', pickDate],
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
        visitTime: true,
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later', pickDate],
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
        visitTime: true,
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Just Exploring', pickDate],
        next: null,
      },
    },
  },
};

const menFlows = {
  // Groom & Event Grooming
  bridal: {
    start: 'occasion',
    steps: {
      occasion: {
        question: 'What are you getting ready for?',
        options: ['My Wedding (Groom)', 'Engagement / Roka', 'Wedding Guest / Groomsman', 'Party / Special Event'],
        next: 'functions',
      },
      functions: {
        question: 'Which wedding functions do you need us for?',
        showIf: { step: 'occasion', is: ['My Wedding (Groom)'] },
        multiple: true,
        options: ['Haldi / Mehendi', 'Sangeet / Cocktail', 'Wedding Day', 'Reception'],
        next: 'groomServices',
      },
      groomServices: {
        question: 'What would you like included?',
        coveredQuestion: 'What else would you like for your event?',
        coveredOption: { label: 'Nothing Else', exclusive: true },
        multiple: true,
        options: [
          { label: 'Haircut & Hairstyling', coveredBy: 'hair' },
          { label: 'Beard Styling / Shave', coveredBy: 'hair' },
          { label: 'Facial & Skin Prep', coveredBy: 'skin' },
          'Groom Makeup',
          { label: 'Manicure & Pedicure', coveredBy: 'nails' },
          'Need Guidance',
        ],
        next: 'makeupFinish',
      },
      makeupFinish: {
        question: 'What kind of makeup finish do you prefer?',
        showIf: { step: 'groomServices', is: ['Groom Makeup'] },
        options: ['Natural / No-Makeup Look', 'Camera-Ready (HD)', 'Need Guidance'],
        next: 'eventDate',
      },
      eventDate: {
        question: 'When is your event?',
        options: ['Within 7 days', 'Within 15 days', 'Within 1 month', 'Within 3 months', 'More than 3 months', pickDate],
        next: 'location',
      },
      location: {
        question: 'Where would you like the service?',
        options: ['At TAL Salon', 'At Wedding Venue', 'At Home', 'Not Decided'],
        next: null,
      },
    },
  },

  // Hair & Beard
  hair: {
    start: 'groomingType',
    steps: {
      groomingType: {
        question: 'What would you like to book?',
        options: ['Hair', 'Beard & Shave', 'Hair + Beard'],
        next: 'hairService',
      },
      hairService: {
        question: 'What hair service are you interested in?',
        showIf: { step: 'groomingType', is: ['Hair', 'Hair + Beard'] },
        multiple: true,
        options: [
          'Haircut & Styling',
          'Hair Colour / Grey Coverage',
          'Hair Spa',
          'Hair Fall / Dandruff Care',
          'Smoothening / Keratin',
          'Hair Consultation',
        ],
        next: 'haircutStyle',
      },
      haircutStyle: {
        question: 'What haircut style do you have in mind?',
        showIf: { step: 'hairService', is: ['Haircut & Styling'] },
        options: [
          'Classic / Side Part',
          'Fade / Undercut',
          'Textured / Layered',
          'Short Crop / Buzz Cut',
          'Long Hair Trim',
          'Need Suggestions',
        ],
        next: 'beardService',
      },
      beardService: {
        question: 'What would you like for your beard?',
        showIf: { step: 'groomingType', is: ['Beard & Shave', 'Hair + Beard'] },
        multiple: true,
        options: ['Beard Trim & Shaping', 'Clean Shave', 'Beard Colour', 'Beard Spa / Conditioning', 'Need Suggestions'],
        next: 'bookingTime',
      },
      bookingTime: {
        visitTime: true,
        question: 'When would you like to book?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later', pickDate],
        next: null,
      },
    },
  },

  // Hand & Foot Care
  nails: {
    start: 'nailService',
    steps: {
      nailService: {
        question: 'Which hand & foot service are you looking for?',
        multiple: true,
        options: [
          'Manicure',
          'Pedicure',
          'Nail Trim & Buffing',
          'Cracked Heel Care',
          'Hand / Foot Massage',
          'Need Suggestions',
        ],
        next: 'careGoal',
      },
      careGoal: {
        question: 'What would you like us to focus on?',
        multiple: true,
        options: ['Regular Grooming', 'Rough / Dry Skin', 'Tan Removal', 'Relaxation', 'Getting Event-Ready'],
        next: 'visitTime',
      },
      visitTime: {
        visitTime: true,
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Later', pickDate],
        next: null,
      },
    },
  },

  // Skin & Aesthetics
  skin: {
    start: 'skinService',
    steps: {
      skinService: {
        question: 'What type of skin service are you interested in?',
        multiple: true,
        options: [
          'Facial / Clean-Up',
          'De-Tan',
          'Beard-Area Skin Care',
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
          'Oily Skin / Open Pores',
          'Acne / Blemishes',
          'Tan / Uneven Tone',
          'Razor Bumps / Ingrown Hair',
          'Dark Circles / Tired Skin',
          'Ageing / Fine Lines',
          'General Skin Maintenance',
        ],
        next: 'shavingHabit',
      },
      shavingHabit: {
        question: 'How often do you shave?',
        showIf: { step: 'skinConcern', is: ['Razor Bumps / Ingrown Hair'] },
        options: ['Every Day', 'A Few Times a Week', 'Once a Week or Less', 'I Keep a Beard'],
        next: 'visitTime',
      },
      visitTime: {
        visitTime: true,
        question: 'When would you like to visit?',
        options: ['Today / Tomorrow', 'Within This Week', 'Next Week', 'Just Exploring', pickDate],
        next: null,
      },
    },
  },
};

export const bookingFlows = { women: womenFlows, men: menFlows };
