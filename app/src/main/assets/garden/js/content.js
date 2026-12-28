/**
 * Complete Bilingual Content Store — English & Natural Literary Bangla (বাংলা)
 * Zero mixed language text within either mode.
 * Sincere, respectful, original writing & poetry with no invented dates, conversations,
 * or exaggerated claims.
 */

export const CONTENT = {
  en: {
    brand: "A Garden of Feelings",
    ui: {
      previousAria: "Previous chapter",
      nextAria: "Next chapter",
      playAria: "Play background music",
      pauseAria: "Pause background music",
      muteAria: "Mute all audio",
      unmuteAria: "Unmute all audio",
      volumeAria: "Volume control",
      volumeLabel: "Volume",
      touchHint: "Tap anywhere in the garden to bloom petals",
      roseHint: "Touch the roses",
      gardeniaHint: "Touch the gardenias",
      skyHint: "Midnight Navy Sky",
      returnToProposal: "Return to Proposal",
      revisitGarden: "Revisit the Garden",
      digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    },
    opening: {
      eyebrow: "For Someone Special",
      name: "NUR AFRUJA",
      subtitle: "“A Little Something From My Heart”",
      prepared: "Prepared With Love",
      enterButton: "Enter the Garden",
    },
    chapters: [
      {
        id: "ch1",
        num: "01",
        kicker: "Chapter 01",
        title: "A Beautiful Beginning",
        plate: "garden",
        layout: "center",
        theme: "default",
        salutation: "Dear Nur Afruja,",
        paragraphs: [
          "I built this quiet midnight garden especially for you — a gentle place where deep navy skies meet the red roses and white Gardenias you love.",
          "Some feelings are too delicate to rush into a passing message. So I gathered them here, softly and sincerely, simply hoping they bring a calm smile to your face.",
        ],
        poem: null,
        signature: "— Mehedi Hasan",
      },
      {
        id: "ch2",
        num: "02",
        kicker: "Chapter 02",
        title: "A Little Connection",
        plate: "garden",
        layout: "center",
        theme: "default",
        salutation: null,
        paragraphs: [
          "We crossed paths through Facebook and exchanged a few simple conversations. Nothing loud or theatrical — just quiet moments of talking across a screen.",
          "Yet even the simplest exchange can awaken a gentle curiosity, making someone wish to know another person a little more deeply and honestly.",
        ],
        poem: `A simple greeting drifted through the blue,
No promised path, no grand or painted scene—
Yet in the quiet words I shared with you,
A softer wonder started to convene.
It asked no more than honesty and grace,
Just one small light inside an ordinary space.`,
      },
      {
        id: "ch3",
        num: "03",
        kicker: "Chapter 03",
        title: "A First Impression",
        plate: "roses",
        layout: "center",
        theme: "default",
        salutation: null,
        paragraphs: [
          "When I saw your photographs, your beauty genuinely caught my attention. There was a warmth and poise in those quiet frames that stayed with me.",
          "That first impression did not make me claim to know everything about you — instead, it inspired me to be open, respectful, and honest about what I began to feel.",
        ],
        poem: `Before a story ever learns its name,
A single glance can turn the evening bright.
Not like a sudden rush or restless flame,
But like a window opened to the night—
And quietly, without a word or sign,
A gentle thought of you began to shine.`,
      },
      {
        id: "ch4",
        num: "04",
        kicker: "Chapter 04",
        title: "The Language of Roses",
        plate: "roses",
        layout: "bottom",
        theme: "rose",
        badge: "rose",
        salutation: null,
        paragraphs: [
          "Because red roses hold a special place among your favorite flowers, this corner of the garden belongs to them — deep, warm, and unhurried.",
        ],
        poem: `Crimson petals folded against the dusk,
Carrying more than spoken words could hold;
They lean with patience toward the evening hush,
Velvet and quiet, sincere rather than bold.
If feelings have a flower when they start,
A single red rose speaks for a truthful heart.`,
      },
      {
        id: "ch5",
        num: "05",
        kicker: "Chapter 05",
        title: "The Beauty of Gardenia",
        plate: "gardenia",
        layout: "bottom",
        theme: "gardenia",
        badge: "gardenia",
        salutation: null,
        paragraphs: [
          "Beside the warmth of roses stands the calm grace of white Gardenia — pure, fragrant in stillness, glowing effortlessly against the dark navy night.",
        ],
        poem: `Ivory white beneath the silver sky,
Gondhoraj resting where the shadows lean;
It does not ask the passing breeze to sigh,
Yet fills the night with something soft and clean.
So stands a feeling meant with quiet care—
Clear in its truth, unforced, and resting there.`,
      },
      {
        id: "ch6",
        num: "06",
        kicker: "Chapter 06",
        title: "A Sky of Navy Blue",
        plate: "sky",
        layout: "sky",
        theme: "sky",
        salutation: null,
        paragraphs: [
          "Your favorite color wraps around every part of this garden — calm as midnight water, wide enough for quiet thoughts and starlit hope.",
        ],
        poem: `Not every beauty chooses to be bright;
Some choose the calm of endless midnight blue—
Where silver stars drift softly through the night,
And every whispered feeling feels more true.
In navy blue, the restless world grows still,
With quiet room for what the heart may will.`,
      },
    ],
    proposal: {
      num: "07",
      kicker: "Chapter 07",
      title: "Something I Want to Ask You",
      name: "Nur Afruja",
      question: "Would You Like to Be My Life Partner?",
      body: "I truly like you, and I want to be sincere with you about what is in my heart. With respect for who you are and every choice you make, I would love the chance to get to know you more deeply and build a meaningful future together.",
      yesButton: "YES ❤️",
      timeButton: "I NEED MORE TIME",
    },
    yesResponse: {
      heading: "A Beautiful New Chapter Begins ❤️",
      poem: `Beneath this midnight sky of quiet blue,
Where crimson roses meet the ivory bloom,
A gentle door has opened toward the new,
With warmth enough to chase away the gloom.
Let every step ahead be kind and true—
I am grateful for this moment shared with you.`,
    },
    timeResponse: {
      heading: "Take All the Time You Need.",
      message: "I respect your feelings and your decision. There is no pressure to answer before you are ready.",
      subnote: "This quiet garden will always remain a gentle place of kindness and respect.",
    },
  },

  bn: {
    brand: "অনুভূতির বাগান",
    ui: {
      previousAria: "পূর্ববর্তী অধ্যায়",
      nextAria: "পরবর্তী অধ্যায়",
      playAria: "আবহ সংগীত চালু করুন",
      pauseAria: "আবহ সংগীত বিরতি দিন",
      muteAria: "সব শব্দ নিঃশব্দ করুন",
      unmuteAria: "শব্দ পুনরায় চালু করুন",
      volumeAria: "শব্দের মাত্রা",
      volumeLabel: "মাত্রা",
      touchHint: "পাপড়ি ফোটাতে বাগানের যেকোনো জায়গায় স্পর্শ করুন",
      roseHint: "গোলাপে স্পর্শ করুন",
      gardeniaHint: "গন্ধরাজে স্পর্শ করুন",
      skyHint: "গভীর নেভি ব্লু আকাশ",
      returnToProposal: "প্রস্তাবে ফিরে যান",
      revisitGarden: "শুরু থেকে আবার দেখুন",
      digits: ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"],
    },
    opening: {
      eyebrow: "বিশেষ একজনের জন্য",
      name: "নূর আফরুজা",
      subtitle: "“আমার হৃদয়ের ছোট্ট একটি উপহার”",
      prepared: "ভালোবাসায় প্রস্তুত",
      enterButton: "বাগানে প্রবেশ করুন",
    },
    chapters: [
      {
        id: "ch1",
        num: "০১",
        kicker: "অধ্যায় ০১",
        title: "একটি সুন্দর শুরু",
        plate: "garden",
        layout: "center",
        theme: "default",
        salutation: "প্রিয় নূর আফরুজা,",
        paragraphs: [
          "এই নীরব রাতের বাগানটি আমি বিশেষভাবে তোমার জন্যই সাজিয়েছি — যেখানে গভীর নেভি ব্লু আকাশের নিচে ফুটে আছে তোমার প্রিয় লাল গোলাপ আর সাদা গন্ধরাজ।",
          "কিছু অনুভূতি তাড়াহুড়ো করে ছোট একটি বার্তায় বলা যায় না। তাই খুব শান্ত আর আন্তরিকভাবে সেগুলো এখানে রেখেছি — শুধু এই আশায়, যেন তোমার মুখে এক চিলতে প্রশান্তির হাসি ফোটে।",
        ],
        poem: null,
        signature: "— মেহেদী হাসান",
      },
      {
        id: "ch2",
        num: "০২",
        kicker: "অধ্যায় ০২",
        title: "একটি ছোট্ট সংযোগ",
        plate: "garden",
        layout: "center",
        theme: "default",
        salutation: null,
        paragraphs: [
          "ফেসবুকের মাধ্যমে আমাদের পরিচয় হয়েছিল, আর অল্প কিছু সাধারণ কথাবার্তাও হয়েছে। কোনো আড়ম্বর নয় — পর্দার এপার-ওপারে খুব শান্ত কিছু আলাপ।",
          "তবুও মাঝে মাঝে খুব সহজ একটি কথোপকথনই মনে কোমল কৌতূহল জাগিয়ে তোলে — মানুষকে আরেকটু কাছ থেকে, আরেকটু মন দিয়ে জানার ইচ্ছা তৈরি করে।",
        ],
        poem: `নীল আকাশের ওপার থেকে এলো সহজ আলাপ,
ছিল না কোনো প্রতিশ্রুতি, ছিল না কোনো ছাপ—
তবু তোমার সাধারণ সেই শান্ত কথার সুরে,
অচেনা এক মায়ার আলো জ্বলল ধীরে দূরে।
অধিক কিছু চায়নি সে মন, শুধুই সহজ চাওয়া,
নীরব রাতে একটুখানি আপন হওয়ার হাওয়া।`,
      },
      {
        id: "ch3",
        num: "০৩",
        kicker: "অধ্যায় ০৩",
        title: "প্রথম ভালোলাগা",
        plate: "roses",
        layout: "center",
        theme: "default",
        salutation: null,
        paragraphs: [
          "তোমার ছবিগুলো দেখার পর তোমার সৌন্দর্য সত্যিই আমার মন ছুঁয়ে গেছে। সেই নীরব মুহূর্তগুলোর মধ্যে একধরনের স্নিগ্ধতা ও সৌম্যতা ছিল, যা অনেকক্ষণ মনে থেকে গিয়েছিল।",
          "তাই বলে আমি তোমার সম্পর্কে সবকিছু জানি — এমন দাবি করছি না। বরং এই প্রথম ভালোলাগাই আমাকে সাহস দিয়েছে সম্মানের সাথে, খুব সহজভাবে নিজের অনুভূতির কথা জানাতে।",
        ],
        poem: `গল্প শুরু হওয়ার আগেও কোনো কোনো ক্ষণে,
এক ঝলকেই সন্ধ্যা সাজে নতুন আলো জ্বেলে।
তাড়াহুড়ো নয় কোনো, নয় অশান্ত কোনো ঝড়,
যেন খোলা জানলা জুড়ে চাঁদের স্নিগ্ধ ঘর—
শব্দবিহীন নীরবতায় কোনো এক অজানায়,
তোমায় নিয়ে কোমল ভাবনা আলো হয়ে ছড়ায়।`,
      },
      {
        id: "ch4",
        num: "০৪",
        kicker: "অধ্যায় ০৪",
        title: "গোলাপের ভাষা",
        plate: "roses",
        layout: "bottom",
        theme: "rose",
        badge: "rose",
        salutation: null,
        paragraphs: [
          "লাল গোলাপ তোমার প্রিয় ফুলগুলোর একটি — তাই এই বাগানের এই অংশটুকু তারই জন্য সাজানো, গভীর, উষ্ণ আর আন্তরিক।",
        ],
        poem: `সন্ধ্যার বুকে জমে থাকা লাল পাপড়ির ভাঁজ,
কথার চেয়েও গভীর করে জানায় মনের কাজ।
অস্থির নয়, তীব্র নয় — ধৈর্যে মাখা ছোঁয়া,
মখমলেরই নীরবতায় সত্যি অনুভব বওয়া।
ভালোলাগার শুরু যদি কোনো ফুলের রূপ নেয়,
একটি লাল গোলাপ তখন সহজ কথাই কয়।`,
      },
      {
        id: "ch5",
        num: "০৫",
        kicker: "অধ্যায় ০৫",
        title: "গন্ধরাজের সৌন্দর্য",
        plate: "gardenia",
        layout: "bottom",
        theme: "gardenia",
        badge: "gardenia",
        salutation: null,
        paragraphs: [
          "গোলাপের উষ্ণতার পাশেই ফুটে আছে সাদা গন্ধরাজের শান্ত সৌন্দর্য — নিখাদ, স্নিগ্ধ, আর গভীর নেভি ব্লু রাতের বুকে আপন আলোয় উজ্জ্বল।",
        ],
        poem: `রুপালি চাঁদের নিচে শুভ্র পাপড়ি মেলে,
গন্ধরাজ জেগে থাকে নীরব ছায়ার কোলে।
বাতাসের কাছে কোনো দাবি সে রাখে না,
তবুও সৌরভে ভরে ওঠে রাতের জানালা।
ঠিক তেমনই সরল থাকুক মনের এই অনুভব—
স্বচ্ছ, কোমল, চাপহীন এক সত্যি ভালোলাগা সব।`,
      },
      {
        id: "ch6",
        num: "০৬",
        kicker: "অধ্যায় ০৬",
        title: "নেভি ব্লু আকাশ",
        plate: "sky",
        layout: "sky",
        theme: "sky",
        salutation: null,
        paragraphs: [
          "তোমার প্রিয় রঙই ঘিরে আছে এই পুরো বাগানটিকে — গভীর রাতের শান্ত জলের মতো স্থির, নীরব ভাবনা আর তারার আলোর মতো প্রশস্ত।",
        ],
        poem: `সব সৌন্দর্য চায় না হতে অতিরিক্ত উজ্জ্বল,
কিছু মায়া মিশে থাকে গভীর নীলের অতল—
যেখানে তারা ভাসে ধীরে চাঁদের নরম ছায়ায়,
অবলা সব অনুভূতিও নতুন ভাষা পায়।
নেভি ব্লু আকাশতলে শান্ত হয় দিনরাত,
মনের কথা বলার মতো নীরব থাকে পথঘাট।`,
      },
    ],
    proposal: {
      num: "০৭",
      kicker: "অধ্যায় ০৭",
      title: "তোমাকে একটি কথা বলতে চাই",
      name: "নূর আফরুজা",
      question: "তুমি কি আমার জীবনসঙ্গী হতে চাও?",
      body: "আমি তোমাকে সত্যিই পছন্দ করি, আর মনের কথাটি সহজ ও আন্তরিকভাবে জানাতে চাই। তোমার ব্যক্তিত্ব ও সিদ্ধান্তের প্রতি সম্পূর্ণ সম্মান রেখে বলছি — তোমাকে আরও ভালোভাবে জানতে এবং একসাথে একটি সুন্দর ও অর্থবহ ভবিষ্যৎ গড়ে তুলতে আমি সত্যিই আগ্রহী।",
      yesButton: "হ্যাঁ ❤️",
      timeButton: "আমার আরও কিছু সময় প্রয়োজন",
    },
    yesResponse: {
      heading: "একটি সুন্দর নতুন অধ্যায় শুরু হলো ❤️",
      poem: `এই গভীর নেভি ব্লু রাতের আকাশতলে,
লাল গোলাপ আর সাদা গন্ধরাজ যেখানে ফুটে চলে—
একটি কোমল দুয়ার আজ খুলল নতুন দিনে,
যেখানে উষ্ণতা থাকুক প্রতিটি শান্ত ক্ষণে।
সামনের প্রতিটি পথ হোক সহজ, সত্য আর সুন্দর—
আজকের এই মুহূর্তটি আমার কাছে ভীষণ মধুর।`,
    },
    timeResponse: {
      heading: "তোমার যতটা সময় প্রয়োজন, নাও।",
      message: "আমি তোমার অনুভূতি ও সিদ্ধান্তকে সম্পূর্ণ সম্মান করি। তুমি প্রস্তুত না হওয়া পর্যন্ত উত্তর দেওয়ার কোনো চাপ নেই।",
      subnote: "এই শান্ত বাগানটি সবসময় সম্মান আর স্নিগ্ধতার এক নীরব আশ্রয় হয়ে থাকবে।",
    },
  },
};

export function formatNumber(n, lang) {
  const padded = String(n).padStart(2, "0");
  if (lang !== "bn") return padded;
  const digits = CONTENT.bn.ui.digits;
  return padded.replace(/[0-9]/g, (d) => digits[Number(d)]);
}
