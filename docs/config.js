// Where the site keeps its accounts and data. Both values are meant to be public: the database decides what each visitor may see.
// Never put a "secret" or "service_role" key in this file.
window.BOARDGAMR = {
  supabaseUrl: 'https://zsrcindqfrjebsenaxhs.supabase.co',
  supabaseKey: 'sb_publishable_lc6lTWvxUm8RenFSshOqFQ_y9L-dT1C',
  google: false,   // true once Google sign-in is switched on in Supabase
  // true: every game's score is the average of its scores on other sites and here, all put on a 5-star scale.
  // Keep this false until BoardGameGeek has agreed: its terms do not allow changed data or commercial use.
  outsideScores: false,
};
