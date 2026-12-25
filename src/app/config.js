// The iPhone app's settings. The website's are in src/config.js. Everything here can be read by anyone who has the app, so never put a secret in it.
window.BOARDGAMR = {
  app: true,
  site: 'https://caleighpaster.github.io/boardgamr/',   // where shared links and sign-in emails lead. Change it when the site gets its own domain
  supabaseUrl: 'https://zsrcindqfrjebsenaxhs.supabase.co',
  supabaseKey: 'sb_publishable_lc6lTWvxUm8RenFSshOqFQ_y9L-dT1C',
  google: false,          // Apple asks for a private option, such as Sign in with Apple, next to Google sign-in
  outsideScores: false,   // BoardGameGeek's averages. Turn on only with their license
  boxPictures: false,     // publishers' box pictures. Turn on only with their permission; until then every game gets its drawn box
};
