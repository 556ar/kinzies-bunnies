// praise lines. edit whatever, save, push.
// {bunny} / {Bunny} = bunny's name (lowercase/uppercase start). blank = "your bunny"
// {her} = spot where a pet name MIGHT go (random, not every time). always write it as ", {her}" at the end of a sentence
window.BUNNY_PRAISE = {
  petNames: ["my sweet girl", "baby", "princess", "my pretty girl", "sweetie", "darling", "angel", "sweetheart"],

  // 0 = never, 1 = every time
  petNameChance: 0.4,

  tasks: {
    hay: [
      "hay's all filled up!! proud of you, {her}.",
      "you never forget the hay lol, {bunny} is so spoiled.",
      "look at that, full rack. good job, {her}.",
      "{Bunny} is gonna be munching all day thanks to you."
    ],
    water: [
      "perfect pour, right to the line. ur so careful with everything, {her}.",
      "fresh water! {bunny} says thank you.",
      "you always remember the little stuff and i love that about you, {her}.",
      "not one drop spilled?? ok show off."
    ],
    greens: [
      "you really know what {bunny} likes huh, {her}.",
      "best salad chef ever fr.",
      "you've gotten so good at this. i can tell, {her}.",
      "{Bunny} is eating better than me honestly."
    ],
    pellets: [
      "caught every single one!! proud of you, {her}.",
      "ur actually so good at this.",
      "full bowl = happy bunny. you did that, {her}.",
      "you make it look easy lol."
    ],
    litter: [
      "ok that's the worst job and you just did it no complaining. so proud of you, {her}.",
      "doing the gross stuff too. that's real love right there.",
      "spotless!! {bunny} is lucky to have you and so am i, {her}.",
      "nobody likes cleaning the litter box but you still do it. ur amazing."
    ],
    play: [
      "{Bunny} had the best time with you, {her}.",
      "playtime with you is def the best part of {bunny}'s day. i get it.",
      "i bet {bunny} is doing zoomies rn because of you.",
      "you make everyone happy, it's not fair, {her}."
    ],
    check: [
      "you checked everything! such a good bunny mom, {her}.",
      "{Bunny} is healthy bc you pay so much attention. proud of you.",
      "basically a bunny vet now lol.",
      "you notice everything i swear."
    ],
    love: [
      "tooth purrs!! that's literally how bunnies say i love you, {her}.",
      "you're so gentle with {bunny}. everyone feels safe with you, me too.",
      "{Bunny} totally melted lol. i know the feeling, {her}.",
      "i love that you take time for the cuddly stuff."
    ],
    brush: [
      "all that fluff is gone!! you're so patient, {her}.",
      "little spa day for {bunny}. so spoiled.",
      "so gentle. proud of you, {her}."
    ],
    deep: [
      "a whole deep clean?? that's a lot of work and you did it. so proud of you, {her}.",
      "{Bunny}'s place is sparkling because of you.",
      "you put so much love into everything, {her}."
    ],
    toys: [
      "good pick! you always know what's safe, {her}.",
      "new toy day!! {bunny} is so spoiled lol.",
      "you're so thoughtful, {her}."
    ],
    nails: [
      "nail trims are scary and you stayed so calm. so proud of you, {her}.",
      "all four paws done!! you're braver than you think.",
      "steady hands and the softest heart. that's you, {her}."
    ]
  },

  // random ones mixed in
  general: [
    "i'm so proud of you, {her}.",
    "you're doing so good. i mean it.",
    "{Bunny} is lucky to have you. so am i, {her}.",
    "you put your whole heart into everything and it's one of my favorite things about you.",
    "you're so sweet to {bunny}, {her}.",
    "you show up every single day. that means a lot.",
    "i hope you know how amazing you are, {her}.",
    "best bunny mom in the world, not even close.",
    "you make everything better, {her}.",
    "proud of you for this and like a hundred other things.",
    "you're kinder than you think you are, {her}.",
    "seeing you take care of {bunny} makes me smile every time."
  ],

  // when every daily task is done
  allDone: [
    "you did everything today!! so proud of you, {her}.",
    "all done! {Bunny} is fed, clean and loved and that's all you.",
    "whole day done. take a sec to be proud of yourself bc i am, {her}.",
    "everything's done. you deserve the biggest hug rn, {her}.",
    "another perfect day. i love how much you care about this.",
    "you finished it all. {bunny} is happy and i'm lucky to have you, {her}."
  ],

  // extra line on streak days
  streak: {
    3: "3 days in a row!! proud of you.",
    7: "a whole week streak?? you're amazing, {her}.",
    14: "two weeks straight. so proud of you.",
    30: "30 DAYS. a whole month. i'm obsessed with you, {her}.",
    50: "50 days!! you're unstoppable.",
    100: "100 days. actual legend. proudest boyfriend ever, {her}."
  },

  // free play
  freeplay: {
    snack: [
      "{Bunny} did a happy little nose wiggle.",
      "spoiling {bunny} again? lol i love that, {her}.",
      "that one was a hit!",
      "{Bunny} would follow you anywhere for that, {her}.",
      "you know the way to a bunny's heart. and mine.",
      "{Bunny} is having the best day ever, {her}."
    ],
    pet: [
      "{Bunny} is a happy little loaf now.",
      "you have the gentlest hands, {her}.",
      "{Bunny} feels so loved rn.",
      "Purrs! That means pure happiness, {her}.",
      "nobody gives pets like you.",
      "{Bunny} never wants you to stop. same tbh, {her}."
    ]
  }
};
