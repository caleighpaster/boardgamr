// Where the site keeps its accounts and data. Both values are meant to be public: the database decides what each visitor may see.
// Never put a "secret" or "service_role" key in this file.
window.BOARDGAMR = {
  supabaseUrl: 'https://zsrcindqfrjebsenaxhs.supabase.co',
  supabaseKey: 'sb_publishable_lc6lTWvxUm8RenFSshOqFQ_y9L-dT1C',
  google: false,   // true once Google sign-in is switched on in Supabase
  // true: a game shows the average of its scores on other sites until five players have ranked it here.
  // Needs at least two sites that gave permission. false: players' ranks only.
  outsideScores: false,
};
