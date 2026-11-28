// Bunny Day praise. Edit freely: save, then push to update the site.
// {her} = what the notes call her (set on the site, or herName in config.js). If empty, it says "love".
// {bunny} / {Bunny} = the bunny's name (lowercase/uppercase start). If empty, it says "your bunny".
window.BUNNY_PRAISE = {
  // Shown after each mini game. One is picked at random (no repeats until the list runs out).
  tasks: {
    hay: [
      "That rack is overflowing. {Bunny} is going to be munching for hours, all because of you.",
      "Hay is the most important thing a bunny eats, and you never forget it. Proud of you, {her}.",
      "Look at that pile. You stacked it like a pro.",
      "Fresh hay, happy tummy, happy bunny. You did that."
    ],
    water: [
      "Right to the line. Your aim is almost as good as your heart.",
      "Fresh, clean water. Simple things done with love are your specialty.",
      "Not a drop wasted. You're so careful, {her}.",
      "{Bunny} gets fresh water today because you thought of it. That's love."
    ],
    greens: [
      "You know exactly what's good for {bunny}. That salad was a chef's kiss.",
      "Picked every leaf like an expert. You really did your homework.",
      "Healthy, fresh and made with love. {Bunny} has the best personal chef in the world.",
      "You're so smart about this stuff, {her}. Honestly impressive."
    ],
    pellets: [
      "Caught them all! Those reflexes, {her}.",
      "Perfect portion. You take care of {bunny} the way you take care of everyone: just right.",
      "Nice catch! {Bunny}'s bowl is ready, and so is my applause.",
      "Not too much, not too little. You're really good at this."
    ],
    litter: [
      "Spotless. Nobody claps for litter duty, so I'm clapping extra loud.",
      "That's the unglamorous part, and you did it anyway. That's what love looks like.",
      "{Bunny}'s little home is fresh again. Thank you for doing the hard bits.",
      "You never skip the boring stuff, and I love that about you."
    ],
    play: [
      "Boop! {Bunny} had the best time, and I bet you were smiling too.",
      "Playtime with you is the highlight of {bunny}'s day. I completely understand why.",
      "You make everything more fun. Bunnies agree.",
      "Somebody's doing zoomies right now, and it's because of you."
    ],
    check: [
      "Eyes, nose, ears, teeth, all checked. You notice everything, and that keeps {bunny} healthy.",
      "Paying this much attention is real care. {Bunny} is lucky you're so observant.",
      "You're basically a bunny vet now. Very official. Very cute.",
      "Catching little things early is one of the most loving things you can do, and you do it every day."
    ],
    love: [
      "Tooth purrs! That's how a bunny says 'I love you,' and {bunny} just said it to you.",
      "{Bunny} completely melted. Honestly? Same.",
      "You're so gentle, {her}. Everyone feels safe around you, especially {bunny}.",
      "That's the best part of the day, right there. Thank you for slowing down for it."
    ],
    brush: [
      "All that fluff, gone. You're so patient, {her}.",
      "Brushing keeps {bunny} healthy during sheds, and you made it feel like a spa day.",
      "So much fur. So much love. You handled both."
    ],
    deep: [
      "A whole deep clean. That's real work, and you crushed it.",
      "{Bunny}'s home is sparkling. You deserve a nap and a snack.",
      "Top to bottom, done. I'm so proud of how much care you put into this."
    ],
    toys: [
      "Safe, chewable and fun. You picked perfectly.",
      "New toy day! {Bunny}'s teeth thank you, and so do I.",
      "You always know what's safe. That's a real skill, {her}."
    ],
    nails: [
      "Nail trims are nerve-racking and you stayed calm and gentle the whole time. Amazing.",
      "Four paws, all done. You're braver than you think, {her}.",
      "That took steady hands and a soft heart. You have both."
    ]
  },

  // Sometimes shown instead of a task message, so it doesn't get predictable.
  general: [
    "You're doing such a good job, {her}. I mean it.",
    "I love watching you take care of things. You put your whole heart in.",
    "{Bunny} is so lucky to have you. So am I.",
    "Small things done with love add up. You're proof.",
    "You show up every single day. That matters more than you know.",
    "Being this caring looks really good on you.",
    "Best bunny mom around. It's not even close.",
    "Gold star. Actually, make that a whole carrot.",
    "You make everyone around you happier. Bunnies included.",
    "Your patience is one of my favorite things about you.",
    "If {bunny} could talk, every sentence would be about you.",
    "You're kinder than you give yourself credit for.",
    "I'm so proud of you. For this and a hundred other things.",
    "You make taking care of someone look easy. It isn't. You're just that good."
  ],

  // Shown when every daily task is done.
  allDone: [
    "Every single thing, done. {Bunny} is one spoiled bunny, and you're amazing, {her}.",
    "A full day of care, finished. Take a second to be proud of yourself, because I am.",
    "All done! {Bunny} is fed, clean, checked and loved. That's a perfect day, and you made it.",
    "You did it all. If anyone deserves a cuddle right now, it's you.",
    "Another day of taking care of {bunny} like a pro. I love you for it.",
    "Everything's ticked. {Bunny} is happy, and I'm lucky to have someone this caring."
  ],

  // Extra line added to the "all done" message when the streak hits these numbers.
  streak: {
    3: "Three days in a row! You're on a roll.",
    7: "A whole week streak! {Bunny} has the most reliable human in the world.",
    14: "Two weeks straight. That's real dedication, {her}.",
    30: "30 days in a row. A whole month of love. I'm in awe.",
    50: "50 days! You're unstoppable.",
    100: "100 days. Legend status. I'm so proud of you."
  }
};
