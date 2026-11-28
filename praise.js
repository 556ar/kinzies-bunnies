// Bunny Day praise. Edit freely: save, then push to update the site.
// {bunny} / {Bunny} = the bunny's name (lowercase/uppercase start). If empty, it says "your bunny".
// {her} = a spot where a pet name MAY go. Sometimes it's filled with a random pet name below,
//         sometimes it's left out (", {her}" just disappears), so they don't show up every time.
//         Always write it as ", {her}" right before the end of a sentence.
window.BUNNY_PRAISE = {
  // Picked at random. Her own name (if she sets it on the site) gets mixed in too.
  petNames: ["my sweet girl", "baby", "princess", "my pretty girl", "sweetie", "darling", "angel", "sweetheart"],

  // How often a message gets a pet name: 0 = never, 1 = every time. 0.4 = about 4 in 10 messages.
  petNameChance: 0.4,

  // Shown after each mini game. One is picked at random (no repeats until the list runs out).
  tasks: {
    hay: [
      "Look at that full hay rack. I'm so proud of you, {her}.",
      "You never forget the most important thing {bunny} needs. That's how much you care.",
      "Fresh hay, happy tummy. You take such good care of the ones you love, {her}.",
      "Watching you look after {bunny} makes me so proud of you."
    ],
    water: [
      "Right to the line. You're so careful with everything you love, {her}.",
      "Fresh water, poured with love. I'm really proud of you.",
      "You always think of the little things. It's one of my favorite things about you, {her}.",
      "{Bunny} gets fresh water today because you remembered. You're amazing."
    ],
    greens: [
      "You knew exactly what's good for {bunny}. You're so smart, {her}.",
      "That salad was made with so much love. I'm proud of you.",
      "You've really learned how to take care of {bunny}, and it shows, {her}.",
      "{Bunny} has the sweetest, smartest chef in the world. That's you."
    ],
    pellets: [
      "Caught every single one. I'm so proud of you, {her}.",
      "Look at you, getting everything just right. You're doing so well.",
      "{Bunny}'s bowl is full and my heart is too, {her}.",
      "You make everything look easy. I'm proud of you every day."
    ],
    litter: [
      "That's the hardest job and you did it without a single complaint. I'm so proud of you, {her}.",
      "You take care of the not-fun parts too. That's real love, and I see it.",
      "Spotless. {Bunny} is so lucky to have you, and so am I, {her}.",
      "Doing the boring stuff with a smile? You're incredible."
    ],
    play: [
      "{Bunny} had the best time with you. You make everyone happy, {her}.",
      "Playtime with you is the best part of {bunny}'s day. I completely understand why.",
      "You bring so much joy to everyone around you, {her}.",
      "Somewhere a bunny is doing zoomies because of you. I'm proud of you."
    ],
    check: [
      "You noticed everything. You're so caring and so smart, {her}.",
      "Checking on {bunny} like that is real love. I'm really proud of you.",
      "{Bunny} is healthy because of how much attention you give. You're wonderful, {her}.",
      "Look at you, basically a bunny vet. I'm so proud of you."
    ],
    love: [
      "Tooth purrs! That's how a bunny says 'I love you,' and {bunny} said it to you, {her}.",
      "You're so gentle. Everyone feels safe with you, me included.",
      "{Bunny} melted in your hands. I completely understand the feeling, {her}.",
      "Thank you for slowing down for the sweet moments. I love that about you."
    ],
    brush: [
      "All that fluff, gone. You're so patient and so sweet, {her}.",
      "You turned brushing into a little spa day. {Bunny} is so lucky.",
      "So much care in every stroke. I'm proud of you, {her}."
    ],
    deep: [
      "A whole deep clean. That was real work and you did it. I'm so proud of you, {her}.",
      "{Bunny}'s home is sparkling because of you. You deserve the world.",
      "You put so much love into everything you do, {her}."
    ],
    toys: [
      "You picked perfectly. You always know what's safe, {her}.",
      "New toy day! {Bunny} is spoiled, and it's all because of you.",
      "You're so thoughtful. I'm proud of you, {her}."
    ],
    nails: [
      "Nail trims are scary and you were so calm and gentle. I'm so proud of you, {her}.",
      "Four paws, all done. You're braver than you think.",
      "Steady hands and the softest heart. That's you, {her}."
    ]
  },

  // Sometimes shown instead of a task message, so it doesn't get predictable.
  general: [
    "I'm so proud of you, {her}.",
    "You're doing such a good job. I mean it with my whole heart.",
    "{Bunny} is so lucky to have you. So am I, {her}.",
    "You put your whole heart into everything. It's one of the reasons I love you.",
    "Every little thing you do for {bunny} shows how kind you are, {her}.",
    "You show up every single day. That means so much.",
    "I hope you know how amazing you are, {her}.",
    "You're the best bunny mom in the world. It's not even close.",
    "You make everything around you softer and happier, {her}.",
    "Your patience and kindness never stop amazing me.",
    "Proud of you for this, and for a hundred other things, {her}.",
    "You're kinder than you give yourself credit for.",
    "Watching you care for {bunny} makes me smile every time, {her}.",
    "You make taking care of someone look easy. It isn't. You're just that good."
  ],

  // Shown when every daily task is done.
  allDone: [
    "You did every single thing today. I'm so proud of you, {her}.",
    "All done! {Bunny} is fed, clean, checked and loved, and that's all because of you.",
    "A whole day of taking care of {bunny}, finished. Take a second to be proud of yourself, because I am, {her}.",
    "Everything's done. If anyone deserves a big hug right now, it's you, {her}.",
    "Another perfect day of care. I love how much heart you put into this.",
    "You finished everything. {Bunny} is happy, and I'm so lucky to have someone as caring as you, {her}."
  ],

  // Extra line added to the "all done" message when the streak hits these numbers.
  streak: {
    3: "Three days in a row! I'm so proud of you.",
    7: "A whole week streak! You're amazing, {her}.",
    14: "Two weeks straight. Your dedication makes me so proud.",
    30: "30 days in a row. A whole month of love. I'm in awe of you, {her}.",
    50: "50 days! You're unstoppable and I'm so proud of you.",
    100: "100 days. Legend status. I'm the proudest person alive, {her}."
  },

  // Shown now and then during free play.
  freeplay: {
    snack: [
      "{Bunny} says thank you with a happy nose wiggle.",
      "Spoiling {bunny} again? I love that about you, {her}.",
      "That one was a hit! You know {bunny} so well.",
      "{Bunny} would follow you anywhere for that, {her}.",
      "You really know the way to a bunny's heart. And mine.",
      "{Bunny} is having the best day ever, thanks to you, {her}."
    ],
    pet: [
      "{Bunny} is melting into a happy little loaf.",
      "You have the gentlest hands, {her}.",
      "{Bunny} feels so loved right now. You're so sweet.",
      "Tooth purrs! That means pure happiness, {her}.",
      "Nobody gives pets like you do.",
      "{Bunny} never wants you to stop, and honestly, neither would I, {her}."
    ]
  }
};
