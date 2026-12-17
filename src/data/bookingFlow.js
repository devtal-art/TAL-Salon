// ─────────────────────────────────────────────────────────────────────────────
// Booking form content and IF / ELSE logic
// ─────────────────────────────────────────────────────────────────────────────
//
// How the form works:
//   1. Welcome message + "Who is this appointment for?" (Women / Men)
//   2. "What services are you looking for today?" – one or more.
//   3. The questions of every chosen service, side by side on one page:
//      IF Women → `womenFlows`, ELSE (Men) → `menFlows`.
//   4. The questions about date and place (`atEnd` / `visitTime` below), once for all services.
//   5. Contact details → thank-you message.
//
// Each service has a `start` step and a list of `steps`. Every step has:
//   question : the text shown to the client
//   options  : the answers they can pick
//   next     : the id of the step that comes after it (null = last question)
//   multiple : (optional) true = "select all that apply". The answers are saved
//              together in one Sheet cell, e.g. "Hair Colouring, Hair Spa".
//
// The options of a service's first question also have a `photo` (its name in
// src/assets/images) and a short `note` shown under the label.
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
// Questions about date and place are kept for their own page after all the others:
//   atEnd: true           asked there, e.g. "Where would you like the service?".
//   visitTime: true       marks a service's "When would you like to visit?" step. Also
//                         asked there, and only once IF several services are chosen
//                         (`sharedVisit` below).
//
// More options (combineFlows in src/lib/flowEngine.js joins the chosen services):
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
        options: [
          { label: 'Bridal Makeup', photo: 'bridal/6', note: 'Your complete wedding-day look' },
          { label: 'Engagement Makeup', photo: 'bridal/2', note: 'A soft, radiant look for your engagement' },
          { label: 'Wedding Guest Makeup', photo: 'bridal/1', note: 'A polished look for every function' },
          { label: 'Party Makeup', photo: 'clients/women', note: 'A glamorous look for any celebration' },
        ],
        next: 'eventDate',
      },
      eventDate: {
        atEnd: true,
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
        atEnd: true,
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
          { label: 'Haircut & Styling', photo: 'hair/2', note: 'A fresh cut, beautifully finished' },
          { label: 'Hair Colouring', photo: 'hair/3', note: 'A new shade or a colour refresh' },
          { label: 'Hair Treatments', photo: 'hair/6', note: 'Care for dry, damaged or frizzy hair' },
          { label: 'Hair Spa', photo: 'hair/1', note: 'Relaxing, nourishing hair care' },
          { label: 'Hair Styling for Events', photo: 'hair/5', note: 'Special styling for your big day' },
          { label: 'Hair Consultation', photo: 'clients/women', note: 'Advice on what suits you best' },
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
        options: [
          { label: 'Manicure', photo: 'nails/5', note: 'Neat nails and soft hands' },
          { label: 'Pedicure', photo: 'nails/3', note: 'Fresh, well-cared-for feet' },
          { label: 'Nail Art', photo: 'nails/7', note: 'From simple details to creative designs' },
          { label: 'Nail Extensions', photo: 'nails/1', note: 'Extra length in the shape you like' },
          { label: 'Nail Enhancement', photo: 'nails/2', note: 'A stronger, longer-lasting finish' },
          { label: 'Nail Consultation', photo: 'nails/6', note: 'Advice on what suits you best' },
        ],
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
          { label: 'Facial Treatments', photo: 'skin/2', note: 'Cleanse, refresh and glow' },
          { label: 'Skincare', photo: 'skin/6', note: 'Everyday care for healthy skin' },
          { label: 'Skin Rejuvenation', photo: 'skin/3', note: 'For brighter, fresher-looking skin' },
          { label: 'Aesthetic Treatments', photo: 'skin/1', note: 'Advanced care for your skin goals' },
          { label: 'Need Professional Guidance', photo: 'skin/5', note: 'We will help you choose' },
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
        options: [
          { label: 'My Wedding (Groom)', photo: 'men-bridal/2', note: 'Your complete wedding-day look' },
          { label: 'Engagement / Roka', photo: 'men-bridal/1', note: 'Look your best for the first big day' },
          { label: 'Wedding Guest / Groomsman', photo: 'men-bridal/3', note: 'Sharp and ready for every function' },
          { label: 'Party / Special Event', photo: 'men-bridal/4', note: 'A clean, polished look for the occasion' },
        ],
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
        atEnd: true,
        question: 'When is your event?',
        options: ['Within 7 days', 'Within 15 days', 'Within 1 month', 'Within 3 months', 'More than 3 months', pickDate],
        next: 'location',
      },
      location: {
        atEnd: true,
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
        options: [
          { label: 'Hair', photo: 'men-hair/2', note: 'Cuts, colour and hair care' },
          { label: 'Beard & Shave', photo: 'men-hair/3', note: 'Trims, shaping and clean shaves' },
          { label: 'Hair + Beard', photo: 'men-hair/1', note: 'Both together in one visit' },
        ],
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
          { label: 'Manicure', photo: 'men-nails/1', note: 'Neat nails and clean hands' },
          { label: 'Pedicure', photo: 'men-nails/3', note: 'Fresh, well-cared-for feet' },
          { label: 'Nail Trim & Buffing', photo: 'men-nails/1', note: 'Quick and tidy nail care' },
          { label: 'Cracked Heel Care', photo: 'men-nails/2', note: 'Smoother, softer heels' },
          { label: 'Hand / Foot Massage', photo: 'men-nails/4', note: 'Relax tired hands and feet' },
          { label: 'Need Suggestions', photo: 'clients/men', note: 'We will help you choose' },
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
          { label: 'Facial / Clean-Up', photo: 'men-skin/1', note: 'Deep clean for fresh skin' },
          { label: 'De-Tan', photo: 'men-skin/4', note: 'For tanned or uneven skin' },
          { label: 'Beard-Area Skin Care', photo: 'men-hair/3', note: 'Comfort for skin under the beard' },
          { label: 'Skin Rejuvenation', photo: 'men-skin/3', note: 'For brighter, fresher-looking skin' },
          { label: 'Aesthetic Treatments', photo: 'men-skin/2', note: 'Advanced care for your skin goals' },
          { label: 'Need Professional Guidance', photo: 'clients/men', note: 'We will help you choose' },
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
