// =====================================================
//  EDIT YOUR PERSONAL STUFF HERE (save, then refresh the browser)
//  Put files in the "music" and "images" folders next to index.html
// =====================================================
window.CONFIG = {
  herName: "You",
  myName: "Me",

  letter: {
    greeting: "Dear {her},",
    body: "I've been wanting to tell you something for a while. So, I made this little website just for you. I hope you'll stay until the end.",
    signoff: "Always yours, {me}",
  },

  // Story scenes. photo is optional, e.g. "images/first-day.jpg"
  story: [
    { tag: "The beginning", title: "The opening shot", line: "When I first met you...", text: "What felt like an ordinary moment quietly turned into the beginning of something completely unexpected. I kept finding small excuses just to talk to you a little longer.", photo: "" },
    { tag: "The little things", title: "Details I noticed", line: "It was the little things.", text: "The way you laugh before the joke is finished. How you always notice when someone is quiet. Small things, but I couldn't stop noticing them.", photo: "" },
    { tag: "Why you?", title: "Taking the chance", line: "So I decided to be brave.", text: "You made every conversation feel easy and every day a little brighter. I knew I would regret it forever if I never tried.", photo: "" },
    { tag: "What I feel now", title: "Where we are", line: "And now...", text: "What started as curiosity became something I think about every day. Every moment with you makes me want one more.", photo: "" },
  ],
  storyEnding: "Well... that's how my little story began. But there's still one more thing I want to share with you.",

  song: {
    title: "ชีวิตคืออะไร",
    artist: "Covered by Nattapong",
    dedication: "Dedicated to you, {her}",
    src: "music/song.mp3", // put your song in /music and change to "music/song.mp3"
    cover: "",                  // e.g. "images/cover.jpg"
    teaser: "There's something I've been wanting to ask you...",
  },

  question: {
    intro: "There's one last thing I want to ask you...",
    ask: "Will you be my girlfriend?",
    sub: "My favorite part would be getting to call this our story.",
  },
  noMessages: ["Are you sure? 🥺", "Wait, think about it again!", "You can't escape that easily! 😼", "Give me a chance? 💗", "The No button is shy today 🙈", "Try the other button 👉"],

  // Shown after she presses Yes
  celebration: {
    mainCat: "images/scuba-cat.gif",
    title: "YAYYYYY!! YOU'RE MY GIRLFRIEND NOW!! 💗",
    text: "I'm so lucky to have you. Let's make more memories together!",
  },
};
