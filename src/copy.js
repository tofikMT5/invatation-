// All words on the card live here (names and dates come from config.js).
// Have an elder who reads Urdu / Arabic proofread the marked lines before sharing.
export const AR = {
  bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  dua: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
  duaShort: "بَارَكَ"
};
export const UR = { presence: "آپ کی شرکت ہمارے لیے باعثِ مسرت ہوگی" };

export function buildCopy({ groom, bride, islamic }) {
  const both = `${groom} & ${bride}`;
  return {
    cover: { label: "YOU ARE INVITED", hint: "Touch the bangle to enter", skip: "Skip intro" },
    hall: {
      together: "TOGETHER WITH THEIR FAMILIES",
      invite: "invite you to celebrate their"
    },
    letter: {
      eyebrow: "A LETTER FOR",
      fallbackGuest: "Our Dear Guest",
      casketHint: "Tap the casket to open your letter",
      sealHint: "Touch the seal",
      salaam: islamic ? "Assalamu Alaikum." : "",
      body: [
        `With the blessings of Allah and the love of our families, we are delighted to invite you to the Chudi Rasm of ${both} — a small, heartfelt gathering where the bride is adorned with bangles, blessings and duas.`,
        "Your presence will mean the world to us, and your duas will make our little celebration complete."
      ].map((s) => (islamic ? s : s.replace("With the blessings of Allah and the love of our families", "With the love of our families"))),
      urdu: islamic ? UR.presence : "",
      urduEn: "Your presence will be our joy.",
      signoff: islamic ? "With love and duas," : "With love,",
      names: both
    },
    families: {
      eyebrow: "WITH THE BLESSINGS OF",
      title: "Our Families",
      groom: "THE GROOM’S FAMILY",
      bride: "THE BRIDE’S FAMILY"
    },
    event: {
      eyebrow: "PLEASE JOIN US FOR",
      hint: "Open the window",
      directions: "Get directions",
      calendar: "Add to calendar",
      soon: "Date & time will be shared soon",
      dress: "DRESS CODE"
    },
    stars: {
      eyebrow: "OUR DAY IS",
      title: "Written in the Stars",
      hint: "Turn the dial to find the date",
      days: "DAYS",
      hours: "HOURS",
      minutes: "MINUTES",
      seconds: "SECONDS",
      past: islamic ? "Alhamdulillah — thank you for celebrating with us." : "Thank you for celebrating with us."
    },
    rsvp: {
      eyebrow: "KINDLY REPLY",
      title: "Will You Be There?",
      favour: "The favour of your reply",
      name: "YOUR NAME",
      namePh: "Your name",
      join: "WILL YOU JOIN US?",
      yes: islamic ? "Yes, InshaAllah" : "Yes, I’ll be there",
      no: "Sorry, can’t make it",
      guests: "NUMBER OF GUESTS",
      note: `A NOTE OR ${islamic ? "DUA" : "WISH"} FOR ${groom.toUpperCase()} & ${bride.toUpperCase()}`,
      notePh: "Write something sweet… (optional)",
      send: "Send my reply",
      pick: "Please choose a bangle first",
      okYes: (n) => (islamic ? `Jazakallah Khair, ${n}.` : `Thank you, ${n}.`) + " Your reply is on its way — we can’t wait to celebrate with you.",
      okNo: (n) => (islamic ? `Jazakallah Khair, ${n}.` : `Thank you, ${n}.`) + (islamic ? " You will be missed — keep us in your duas." : " You will be missed."),
      replied: "You replied ✓",
      change: "Change my reply"
    },
    dua: {
      translation: "May Allah bless you both, shower His blessings upon you, and unite you in goodness.",
      neutral: "May your life together be filled with love, joy and togetherness.",
      thanks: "Thank you for being part of our happiness.",
      forward: "Forward to family",
      replay: "Replay the experience"
    },
    share: {
      title: `${both} — Chudi Rasm Invitation`,
      text: `${islamic ? "Assalamu Alaikum!" : "Hello!"} ${both} ke Chudi Rasm ka khaas invitation 💚 Link kholiye aur poora experience dekhiye:`,
      // used by links.html - {name} and {link} are filled in for every guest
      template: `${islamic ? "Assalamu Alaikum" : "Hello"} {name}! ${both} ke Chudi Rasm ka khaas invitation aapke liye 💚 Link kholiye aur poora experience dekhiye: {link}`
    },
    sound: { on: "Sound on", off: "Sound off" }
  };
}
