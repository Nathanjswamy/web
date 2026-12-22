export const birthdayConfig = {
  threshold: {
    copy: 'A little door, meant only for you.',
    button: 'Step Inside',
  },
  gallery: {
    heading: 'The Gossip Files',
    cases: [
      {
        id: 'first_convo',
        title: 'The Origin Story',
        prompt: 'What did we talk about first?',
        answers: [
          'Arranged marriage and sex',
          'A top-secret penguin operation',
          'Whether clouds have office jobs',
          'The excellent career prospects of a potato',
        ],
        wrongLines: [
          'A bold theory. The evidence says otherwise.',
          'The desk rejects this level of fiction.',
          'Interesting. Entirely unsubstantiated.',
        ],
      },
      {
        id: 'mutuals',
        title: 'Too Many Mutuals',
        prompt: 'Pop 20 mutuals before the clock runs out.',
      },
      {
        id: 'timelines',
        title: 'Same School, Different Timelines',
        prompt: 'Whenever one walked in, the other had just left.',
      },
      {
        id: 'tea',
        title: 'Spill It',
        prompt: 'Write the latest gossip. Pour to shred it. Nothing is kept.',
      },
    ],
  },
  speakeasy: {
    title: 'The Speakeasy, 1965',
    heading: 'Good taste deserves good company.',
    instruction: 'Hold to pour. Let go in the gold.',
    under: 'A little shy. Top it up.',
    over: "Generous. A bit too generous. Let's try that again.",
    success: 'Perfection. Next round is definitely on me.',
  },
  courtyard: {
    heading: 'Send a little light ahead.',
    instruction: 'Tap anywhere to release a lantern.',
    inputHint: 'Or write a wish of your own',
    wishes: [
      'May this year be gentle with you and generous too.',
      'May you find stillness whenever you need it.',
      'May your laugh get plenty of exercise.',
      'May the right doors open, and may you know them when they do.',
      'May you feel as held as you make others feel.',
      'May there be grace for the hard days and company for the good ones.',
    ],
  },
  letter: [
    'Happy birthday, you.',
    "I wanted to give you something you could walk through slowly, because you deserve more than a quick message.",
    'You have a way of making ordinary hours feel like something worth keeping. You bring noise and light when a room needs it, and a quiet steadiness when that is what is needed instead. You are free without being careless, and grounded without ever making a show of it.',
    'I hope you know how much that is worth. Not for anything you do, only for who you are.',
    'So here is my wish: a year with room to breathe, reasons to laugh until it hurts, peace that stays, and people who take good care of you.',
    "I'm very glad you're here.",
    'Always in your corner,\nNathan',
  ],
  pass: 'Admit One: An Unrushed Evening, Great Conversations & Old Monk on Me.',
  noteHint: 'Pick a day or leave a note...',
  claimedCopy: "It's a date on the calendar as soon as you name it.",
} as const
