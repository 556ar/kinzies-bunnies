// Bunny Day settings. Edit this file, save, and push to update the site.
window.BUNNY_CONFIG = {
  // From Supabase: Project Settings -> API. The "anon public" key is meant to be public;
  // the database rules in supabase-setup.sql keep each person's progress private.
  supabaseUrl: "YOUR_SUPABASE_URL",
  supabaseAnonKey: "YOUR_SUPABASE_ANON_KEY",

  // Starting names (she can change them on the site).
  bunnyName: "",
  herName: "",

  // Your own love notes. These are mixed into the messages she sees when she ticks a task.
  // She can't see this list on the site, so they stay a surprise.
  loveNotes: [
    // "I love how gentle you are with her.",
    // "You're my favorite person.",
  ]
};
