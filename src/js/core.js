// Boardgamr: everything the pages share. Each page adds its own renderVals() on top.
class Core extends DCLogic {
  // ───────── Boardgamr shared core: data (identical on every page) ─────────

  // The five play-style scales. Scores run from -1 (first pole) to +1 (second pole).
  sbAxes() {
    if (this._sbAxes) return this._sbAxes;
    const hue = {
      mind: { color: '#4D7EA8', text: '#2E5A7E', bg: '#E1EBF2' },
      table: { color: '#4C8B67', text: '#2E6B48', bg: '#E1EFE6' },
      clock: { color: '#C98A1E', text: '#8A5A14', bg: '#FBE9C8' },
      kit: { color: '#8A4F8F', text: '#6B3A70', bg: '#F0E2F1' },
      spirit: { color: '#E35D45', text: '#A83C29', bg: '#F6DAD3' },
    };
    const mk = (key, a, b) => ({ key, a: Object.assign({}, hue[key], a), b: Object.assign({}, hue[key], b) });
    this._sbAxes = [
      mk('mind',
        { key: 'strategic', label: 'Strategic', noun: 'Strategist', adj: 'Strategic', plural: 'Strategists', most: 'most strategic', blurb: 'you like plans that pay off ten turns later' },
        { key: 'party', label: 'Party', noun: 'Party Starter', adj: 'Party-Loving', plural: 'Party Starters', most: 'most party-ready', blurb: 'you are here for the laughs and the table talk' }),
      mk('table',
        { key: 'multi', label: 'Multiplayer', noun: 'Table Captain', adj: 'Full-Table', plural: 'Table Captains', most: 'best with a crowd', blurb: 'the more seats filled, the better' },
        { key: 'solo', label: 'Solo', noun: 'Soloist', adj: 'Solo', plural: 'Soloists', most: 'most solo-friendly', blurb: 'you are happy to take on the game alone' }),
      mk('clock',
        { key: 'long', label: 'Long', noun: 'Marathoner', adj: 'Marathon', plural: 'Marathoners', most: 'longest', blurb: 'you settle in for the long haul' },
        { key: 'short', label: 'Short', noun: 'Sprinter', adj: 'Quick-Fire', plural: 'Sprinters', most: 'quickest', blurb: 'you like a game that wraps up before the snacks do' }),
      mk('kit',
        { key: 'board', label: 'Board', noun: 'Board Baron', adj: 'Board-Loving', plural: 'Board Barons', most: 'most board-driven', blurb: 'you want a board to pore over' },
        { key: 'card', label: 'Card', noun: 'Card Shark', adj: 'Card-Slinging', plural: 'Card Sharks', most: 'most card-driven', blurb: 'you would rather hold a good hand' }),
      mk('spirit',
        { key: 'coop', label: 'Co-op', noun: 'Team Player', adj: 'Co-op', plural: 'Team Players', most: 'most co-operative', blurb: 'you would rather beat the game than your friends' },
        { key: 'comp', label: 'Competitive', noun: 'Competitor', adj: 'Competitive', plural: 'Competitors', most: 'most competitive', blurb: 'you play to win and you remember the score' }),
    ];
    return this._sbAxes;
  }

  // The catalog. Each game sits on all five scales: half from its description
  // (players, length, format, mode, weight) and half from how players rank it (v).
  // Games with an official box shot on file (from the publishers' retailer assets). Each key names a
  // .sb-art-<key> rule in the page's styles, which carries the picture. A game without one keeps its drawn tile.
  sbArt() {
    return {
      "Catan": 'catan',
      "Ticket to Ride": 'ticket-to-ride',
      "Carcassonne": 'carcassonne',
      "Pandemic": 'pandemic',
      "Azul": 'azul',
      "7 Wonders": '7-wonders',
      "Just One": 'just-one',
      "Spot It": 'spot-it',
      "Codenames": 'codenames',
      "Wavelength": 'wavelength',
      "Great Western Trail": 'great-western-trail',
      "Root": 'root',
      "A Feast for Odin": 'a-feast-for-odin',
      "The Voyages of Marco Polo": 'the-voyages-of-marco-polo',
      "Pandemic Legacy: Season 1": 'pandemic-legacy-season-1',
      "Love Letter": 'love-letter',
      "Star Wars: Imperial Assault": 'star-wars-imperial-assault',
      "7 Wonders Duel": '7-wonders-duel',
      "Seasons": 'seasons',
      "Sheriff of Nottingham": 'sheriff-of-nottingham',
      "Splendor": 'splendor',
      "Skull": 'skull',
      "Small World": 'small-world',
      "Memoir '44": 'memoir-44',
      "Ticket to Ride: Europe": 'ticket-to-ride-europe',
      "Dixit": 'dixit',
      "Dice Forge": 'dice-forge',
      "Le Havre": 'le-havre',
      "Patchwork": 'patchwork',
      "Caverna: The Cave Farmers": 'caverna-the-cave-farmers',
      "Bärenpark": 'barenpark',
      "Concept": 'concept',
      "Colt Express": 'colt-express',
      "Cosmic Encounter": 'cosmic-encounter',
      "Modern Art": 'modern-art',
      "Mysterium": 'mysterium',
      "Mille Bornes": 'mille-bornes',
      "Marvel Champions: The Card Game": 'marvel-champions-the-card-game',
      "Mansions of Madness: Second Edition": 'mansions-of-madness-second-edition',
      "Arkham Horror: The Card Game": 'arkham-horror-the-card-game',
      "Jaipur": 'jaipur',
      "Troyes": 'troyes',
      "Tokaido": 'tokaido',
      "Takenoko": 'takenoko',
      "Eldritch Horror": 'eldritch-horror',
      "Citadels": 'citadels',
      "Mice and Mystics": 'mice-and-mystics',
      "Nemesis": 'nemesis',
      "Wingspan": 'wingspan',
      "Sea Salt & Paper": 'sea-salt-paper',
      "The Crew": 'the-crew',
      "Monopoly": 'monopoly',
      "Cockroach Poker": 'cockroach-poker',
      "Forest Shuffle": 'forest-shuffle',
      "El Grande": 'el-grande',
      "Ticket to Ride Legacy: Legends of the West": 'ticket-to-ride-legacy-legends-of-the-west',
      "Daybreak": 'daybreak',
      "Everdell Farshore": 'everdell-farshore',
      "Agricola": 'agricola',
      "Dead of Winter: A Crossroads Game": 'dead-of-winter-a-crossroads-game',
      "Stone Age": 'stone-age',
      "Splendor Duel": 'splendor-duel',
      "The Quacks of Quedlinburg": 'the-quacks-of-quedlinburg',
      "Heat: Pedal to the Metal": 'heat-pedal-to-the-metal',
      "Everdell": 'everdell',
      "Star Wars: Rebellion": 'star-wars-rebellion',
      "Star Wars: X-Wing Miniatures Game": 'star-wars-x-wing-miniatures-game',
      "Elder Sign": 'elder-sign',
      "Descent: Journeys in the Dark (Second Edition)": 'descent-journeys-in-the-dark-second-edition',
      "Galaxy Trucker": 'galaxy-trucker',
      "The Lord of the Rings: The Card Game": 'the-lord-of-the-rings-the-card-game',
      "Codenames: Duet": 'codenames-duet',
      "Codenames: Pictures": 'codenames-pictures',
      "Survive: Escape from Atlantis!": 'survive-escape-from-atlantis',
      "Lost Ruins of Arnak": 'lost-ruins-of-arnak',
      "Pandemic Legacy: Season 2": 'pandemic-legacy-season-2',
      "Century: Spice Road": 'century-spice-road',
      "Ghost Stories": 'ghost-stories',
      "The Lord of the Rings": 'the-lord-of-the-rings',
      "Formula D": 'formula-d',
      "Tikal": 'tikal',
      "Captain Sonar": 'captain-sonar',
      "Jamaica": 'jamaica',
      "Cyclades": 'cyclades',
      "Hanamikoji": 'hanamikoji',
      "Letters from Whitechapel": 'letters-from-whitechapel',
      "Res Arcana": 'res-arcana',
      "Ticket to Ride: Nordic Countries": 'ticket-to-ride-nordic-countries',
      "Bananagrams": 'bananagrams',
      "Jungle Speed": 'jungle-speed',
      "Zooloretto": 'zooloretto',
      "Merchants & Marauders": 'merchants-marauders',
      "The Werewolves of Miller's Hollow": 'the-werewolves-of-miller-s-hollow',
      "Kingsburg": 'kingsburg',
      "Tales of the Arabian Nights": 'tales-of-the-arabian-nights',
      "Azul: Summer Pavilion": 'azul-summer-pavilion',
      "Challengers!": 'challengers',
      "Small World Underground": 'small-world-underground',
      "Azul: Stained Glass of Sintra": 'azul-stained-glass-of-sintra',
      "Pandemic: Iberia": 'pandemic-iberia',
      "Pandemic: The Cure": 'pandemic-the-cure',
      "Carcassonne: Hunters and Gatherers": 'carcassonne-hunters-and-gatherers',
      "Mascarade": 'mascarade',
      "Arcadia Quest": 'arcadia-quest',
      "Alien Frontiers": 'alien-frontiers',
      "Stuffed Fables": 'stuffed-fables',
      "Rivals for Catan": 'rivals-for-catan',
      "Star Wars: Outer Rim": 'star-wars-outer-rim',
      "Fallout": 'fallout',
      "Century: Golem Edition": 'century-golem-edition',
      "Western Legends": 'western-legends',
      "Barrage": 'barrage',
      "Coimbra": 'coimbra',
      "Gizmos": 'gizmos',
      "Gloomhaven": 'gloomhaven',
      "Bohnanza": 'bohnanza',
      "Viticulture Essential Edition": 'viticulture-essential-edition',
      "Terra Mystica": 'terra-mystica',
      "Saboteur": 'saboteur',
      "One Night Ultimate Werewolf": 'one-night-ultimate-werewolf',
      "Dune: Imperium – Uprising": 'dune-imperium-uprising',
      "Sky Team": 'sky-team',
      "Flip 7": 'flip-7',
      "Tzolk'in: The Mayan Calendar": 'tzolk-in-the-mayan-calendar',
      "The Mind": 'the-mind',
      "Zombie Dice": 'zombie-dice',
      "For Sale": 'for-sale',
      "Through the Ages: A New Story of Civilization": 'through-the-ages-a-new-story-of-civilization',
      "Cartographers": 'cartographers',
      "Castles of Mad King Ludwig": 'castles-of-mad-king-ludwig',
      "Architects of the West Kingdom": 'architects-of-the-west-kingdom',
      "SETI: Search for Extraterrestrial Intelligence": 'seti-search-for-extraterrestrial-intelligence',
      "Faraway": 'faraway',
      "Wyrmspan": 'wyrmspan',
      "Brass: Lancashire": 'brass-lancashire',
      "Targi": 'targi',
      "Suburbia": 'suburbia',
      "Alchemists": 'alchemists',
      "Akropolis": 'akropolis',
      "Raiders of the North Sea": 'raiders-of-the-north-sea',
      "Roll Player": 'roll-player',
      "PARKS": 'parks',
      "Decrypto": 'decrypto',
      "Charterstone": 'charterstone',
      "Dune: Imperium": 'dune-imperium',
      "Rising Sun": 'rising-sun',
      "Space Alert": 'space-alert',
      "Telestrations": 'telestrations',
      "Tapestry": 'tapestry',
      "Evolution": 'evolution',
      "Paladins of the West Kingdom": 'paladins-of-the-west-kingdom',
      "Vantage": 'vantage',
      "The Gang": 'the-gang',
      "Dungeon Petz": 'dungeon-petz',
      "Clank! In! Space!: A Deck-Building Adventure": 'clank-in-space-a-deck-building-adventure',
      "The Game": 'the-game',
      "Castle Combo": 'castle-combo',
      "Apiary": 'apiary',
      "Burgle Bros.": 'burgle-bros',
      "Dungeon Lords": 'dungeon-lords',
      "Abyss": 'abyss',
      "High Society": 'high-society',
      "Finspan": 'finspan',
      "Exit: The Game – The Abandoned Cabin": 'exit-the-game-the-abandoned-cabin',
      "On Mars": 'on-mars',
      "Fog of Love": 'fog-of-love',
      "Watergate": 'watergate',
      "Zombie Fluxx": 'zombie-fluxx',
      "The Crew: Mission Deep Sea": 'the-crew-mission-deep-sea',
      "Scythe": 'scythe',
      "Santorini": 'santorini',
      "Spirit Island": 'spirit-island',
      "Gloomhaven: Jaws of the Lion": 'gloomhaven-jaws-of-the-lion',
      "Brass: Birmingham": 'brass-birmingham',
      "Lost Cities": 'lost-cities',
      "Skip-Bo": 'skip-bo',
      "Zombicide: 2nd Edition": 'zombicide-2nd-edition',
      "Exploding Kittens": 'exploding-kittens',
      "Munchkin": 'munchkin',
      "Terraforming Mars": 'terraforming-mars',
      "Harmonies": 'harmonies',
      "Cascadia": 'cascadia',
      "Sushi Go!": 'sushi-go',
      "Forbidden Island": 'forbidden-island',
      "Forbidden Desert": 'forbidden-desert',
      "Sushi Go Party!": 'sushi-go-party',
      "Uno": 'uno',
      "Friday": 'friday',
    };
  }

  sbCatalog() {
    if (this._sbCat) { this.sbStamp(); return this._sbCat; }
    const art = this.sbArt();
    const raw = [
      { n: 'Catan', c: '#4C8B67', ic: 'hex', tag: 'Strategy', $: 49, p: [3, 4], m: [60, 120], wt: 2.3, f: 'board', md: 'comp', v: [30, 12, 36, 10, 90], sc: 'pts', d: 'Trade, build, and try not to get blocked off the ore.' },
      { n: 'Wingspan', c: '#4D7EA8', ic: 'bird', tag: 'Solo-friendly', $: 65, p: [1, 5], m: [40, 70], wt: 2.4, f: 'mixed', md: 'comp', v: [26, 58, 48, 42, 78], sc: 'pts', d: 'A gorgeous engine-builder about attracting birds to your wildlife reserve.' },
      { n: 'Azul', c: '#E7A63E', ic: 'tiles', tag: 'Abstract', $: 39, p: [2, 4], m: [30, 45], wt: 1.8, f: 'tiles', md: 'comp', v: [40, 24, 72, 14, 86], sc: 'pts', d: 'Drafting glazed tiles has never looked this good on a table.' },
      { n: 'Ticket to Ride', c: '#C84B35', ic: 'board', tag: 'Family', $: 54, p: [2, 5], m: [30, 60], wt: 1.9, f: 'board', md: 'comp', v: [48, 18, 58, 16, 80], sc: 'pts', d: 'Claim routes across the map before someone else beats you to it.' },
      { n: 'Carcassonne', c: '#9C6B45', ic: 'tiles', tag: 'Tile-laying', $: 44, p: [2, 5], m: [30, 45], wt: 1.9, f: 'tiles', md: 'comp', v: [44, 24, 68, 14, 80], sc: 'pts', d: 'Lay the countryside tile by tile and claim it with your meeples.' },
      { n: 'Pandemic', c: '#E35D45', ic: 'team', tag: 'Co-op', $: 39, p: [2, 4], m: [45, 45], wt: 2.4, f: 'board', md: 'coop', v: [30, 36, 56, 12, 4], d: 'Work together to stop four diseases before they spread too far.' },
      { n: 'Uno', c: '#E7A63E', ic: 'card', tag: 'Party', $: 9, p: [2, 10], m: [15, 30], wt: 1.1, f: 'card', md: 'comp', pty: true, v: [86, 8, 88, 97, 84], d: 'The classic. Someone always forgets to say it.' },
      { n: 'Monopoly', c: '#C84B35', ic: 'dice', tag: 'Family', $: 24, p: [2, 8], m: [60, 180], wt: 1.6, f: 'board', md: 'comp', v: [66, 10, 8, 8, 96], d: 'Buy, trade, and bankrupt your way around the board.' },
      { n: 'Wavelength', c: '#9C6B45', ic: 'chip', tag: 'Party', $: 29, p: [2, 12], m: [30, 45], wt: 1.1, f: 'mixed', md: 'team', pty: true, v: [92, 4, 70, 60, 34], d: 'A party game about reading minds that is great with just four players.' },
      { n: 'Root', c: '#4C8B67', ic: 'pawn', tag: 'Strategy', $: 69, p: [2, 4], m: [60, 90], wt: 3.7, f: 'board', md: 'comp', v: [6, 26, 28, 10, 97], sc: 'pts', d: 'An asymmetric woodland war where every faction plays by its own rules.' },
      { n: '7 Wonders', c: '#4D7EA8', ic: 'card', tag: 'Drafting', $: 54, p: [2, 7], m: [30, 30], wt: 2.3, f: 'card', md: 'comp', v: [32, 10, 76, 90, 82], sc: 'pts', d: 'A fast-drafting civilization builder that seats up to seven at once.' },
      { n: 'Just One', c: '#E35D45', ic: 'team', tag: 'Party co-op', $: 24, p: [3, 7], m: [20, 20], wt: 1.0, f: 'card', md: 'coop', pty: true, v: [92, 6, 90, 84, 6], sc: 'team', scMax: 13, d: 'A co-op word game that lives or dies on how well you know your friends.' },
      { n: 'Harmonies', c: '#4D7EA8', ic: 'tiles', tag: 'Abstract', $: 42, p: [1, 4], m: [30, 45], wt: 2.0, f: 'tiles', md: 'comp', isNew: true, v: [40, 52, 70, 18, 70], sc: 'pts', d: 'A gentle tile-layer about building tiny ecosystems.' },
      { n: 'Brass: Birmingham', c: '#262033', ic: 'chip', tag: 'Economic', $: 79, p: [2, 4], m: [60, 120], wt: 3.9, f: 'board', md: 'comp', v: [3, 30, 18, 12, 94], sc: 'pts', d: 'A dense economic engine-builder for the group that wants a real challenge.' },
      { n: 'Cockroach Poker', c: '#9C6B45', ic: 'card', tag: 'Bluffing', $: 19, p: [2, 6], m: [20, 20], wt: 1.4, f: 'card', md: 'comp', v: [70, 14, 88, 95, 88], d: 'A surprisingly mean little card game once everyone learns the bluffing rules.' },
      { n: 'Spot It', c: '#E7A63E', ic: 'chip', tag: 'Party', $: 13, p: [2, 8], m: [15, 15], wt: 1.0, f: 'card', md: 'comp', pty: true, v: [95, 8, 96, 96, 80], d: 'Spot the one matching symbol before anyone else at the table does.' },
      { n: 'Spirit Island', c: '#4C8B67', ic: 'team', tag: 'Co-op', $: 79, p: [1, 4], m: [90, 120], wt: 4.0, f: 'board', md: 'coop', v: [3, 60, 8, 14, 3], d: 'Play island spirits working together to drive off the invaders.' },
      { n: 'The Crew', c: '#4D7EA8', ic: 'card', tag: 'Co-op', $: 15, p: [2, 5], m: [20, 20], wt: 2.0, f: 'card', md: 'coop', v: [42, 20, 86, 97, 5], d: 'A co-operative trick-taking game played across fifty short missions.' },
      { n: 'Gloomhaven: Jaws of the Lion', c: '#262033', ic: 'pawn', tag: 'Campaign', $: 49, p: [1, 4], m: [30, 120], wt: 3.6, f: 'mixed', md: 'coop', v: [8, 58, 22, 44, 4], d: 'A dungeon-crawling campaign in a box, playable solo or with a small party.' },
      { n: 'Codenames', c: '#C84B35', ic: 'card', tag: 'Party', $: 20, p: [2, 8], m: [15, 15], wt: 1.3, f: 'card', md: 'team', pty: true, v: [84, 6, 90, 88, 58], d: 'Two teams, one grid of words, and a spymaster limited to one-word clues.' },
      { n: 'Sea Salt & Paper', c: '#4D7EA8', ic: 'card', tag: 'Card game', $: 18, p: [2, 4], m: [30, 45], wt: 1.5, f: 'card', md: 'comp', isNew: true, v: [58, 22, 74, 97, 82], sc: 'pts', d: 'A set-collecting card game with a push-your-luck way to end each round.' },
      { n: 'Friday', c: '#9C6B45', ic: 'card', tag: 'Solo', $: 20, p: [1, 1], m: [25, 25], wt: 2.1, f: 'card', md: 'coop', v: [36, 100, 80, 95, 12], d: 'A solo deck-builder about helping a castaway survive the island.' },
      { n: 'Great Western Trail', c: '#9C6B45', ic: 'board', tag: 'Strategy', $: 70, p: [1, 4], m: [75, 150], wt: 3.7, f: 'board', md: 'comp', v: [5, 46, 10, 20, 88], sc: 'pts', d: 'Drive cattle across the frontier, building your deck and your route as you go.' },
      { n: 'Cascadia', c: '#4C8B67', ic: 'hex', tag: 'Tile-laying', $: 40, p: [1, 4], m: [30, 45], wt: 1.8, f: 'tiles', md: 'comp', isNew: true, v: [44, 54, 70, 20, 62], sc: 'pts', d: 'Draft habitat tiles and wildlife tokens to build a Pacific Northwest landscape.' },
    ];
    const clamp = (x) => Math.max(0, Math.min(100, Math.round(x)));
    const axes = this.sbAxes();
    const fmt = { board: 'Board', tiles: 'Tiles', mixed: 'Board & cards', card: 'Cards' };
    const mode = { comp: 'Competitive', coop: 'Co-op', team: 'Team vs team' };
    const list = raw.map((g) => {
      const avg = (g.m[0] + g.m[1]) / 2;
      const box = [
        g.pty ? 92 : clamp(96 - g.wt * 27),
        g.p[1] === 1 ? 100 : g.p[0] === 1 ? (g.p[1] <= 4 ? 62 : 50) : (g.p[1] <= 2 ? 45 : g.p[1] <= 4 ? 28 : g.p[1] <= 6 ? 15 : 5),
        clamp(104 - avg * 0.85),
        { board: 6, tiles: 22, mixed: 50, card: 95 }[g.f],
        { coop: 5, team: 55, comp: 93 }[g.md],
      ];
      const t = box.map((b, i) => Math.round((b + g.v[i]) / 2));
      const players = g.p[0] === g.p[1] ? (g.p[0] === 1 ? '1 player' : g.p[0] + ' players') : g.p[0] + '\u2013' + g.p[1] + ' players';
      const time = g.m[0] === g.m[1] ? g.m[0] + ' min' : g.m[0] + '\u2013' + g.m[1] + ' min';
      return {
        isListed: true, name: g.n, color: g.c, icon: g.ic, tag: L(g.tag), rawTag: g.tag, rating: 0, ranks: 0, weekPlays: 0, price: g.$, isNew: !!g.isNew,
        blurb: g.d, box, crowd: g.v, t, isCoop: g.md === 'coop', isTeam: g.md === 'team',
        players, time, format: fmt[g.f], mode: mode[g.md], weight: g.wt, art: art[g.n] || '',
        scoreKind: g.sc || '', scoreMax: g.scMax || 0, adv: null, advN: 0,
      };
    });
    // no ranks yet: our own order. sbStamp puts the players' ratings on top
    list.forEach((g, i) => { g.rank = i + 1; });
    // Where each game ranks on each scale, counted from the pole it leans toward
    axes.forEach((ax, i) => {
      list.slice().sort((x, y) => x.t[i] - y.t[i]).forEach((g, k) => { g.rankA = g.rankA || []; g.rankA[i] = k + 1; });
      list.slice().sort((x, y) => y.t[i] - x.t[i]).forEach((g, k) => { g.rankB = g.rankB || []; g.rankB[i] = k + 1; });
    });
    this._sbCat = list;
    this.sbStamp();
    return list;
  }

  // The optional advanced ratings, each one to five stars (the order matches each game's `a` list)
  sbFacets() {
    return [
      { key: 'length', label: 'Game length', hint: 'Did it fit the time it took?' },
      { key: 'art', label: 'Art style', hint: 'Illustration and graphic design' },
      { key: 'ui', label: 'User interface', hint: 'How clear the board, cards and icons are' },
      { key: 'interaction', label: 'Player interaction', hint: 'How much you play off each other' },
      { key: 'replay', label: 'Replay value', hint: 'How much you want it back on the table' },
      { key: 'learn', label: 'Easy to learn', hint: 'How fast a new player is up and running' },
    ];
  }

  sbGame(name) {
    if (!name) return null;
    if (!this._sbByName) { this._sbByName = {}; this.sbCatalog().forEach((g) => { this._sbByName[g.name] = g; }); }
    if (this._sbByName[name]) return this._sbByName[name];
    if (this._sbLib && this._sbLib.byName[name]) return this._sbLib.byName[name];
    const own = this.sbCustoms().find((g) => g.name === name);
    if (own) return own;
    const theirs = this.sbTheirs()[name];
    if (theirs) return theirs;
    // a catalogue game you already ranked, logged or saved is kept with your data, so it works before the catalogue has loaded
    const kept = (this._sbExtra || {})[name];
    if (!kept) return null;
    if (!this._sbKept) this._sbKept = {};
    if (!this._sbKept[name]) this._sbKept[name] = this.sbMakeGame(kept);
    return this._sbKept[name];
  }

  // Games other players added themselves and sent for review, by name
  sbTheirs() {
    const w = BG.world;
    if (this._sbTheirsOf === w && this._sbTheirsAre) return this._sbTheirsAre;
    const all = {};
    (w.players || []).forEach((p) => (Array.isArray(p.customs) ? p.customs : []).forEach((c) => {
      try {
        const r = c.raw;
        const n = (v) => Math.max(0, Math.min(1440, parseInt(v, 10) || 0));
        if (typeof r[0] !== 'string' || !r[0] || r[0].length > 200 || all[r[0]]) return;
        const raw = [r[0], 0, n(r[2]), n(r[3]), n(r[4]), n(r[5]), Math.min(3, n(r[6])), Math.min(2, n(r[7])), 0, c.home ? 'House game' : 'Independent'];
        const g = this.sbMakeGame(raw);
        all[r[0]] = Object.assign(g, { isCustom: true, custom: { raw, status: 'theirs', by: p.name }, scoreKind: !c.scored ? '' : g.isCoop ? 'team' : 'pts', blurb: String(c.blurb || '').slice(0, 600) || (c.home ? 'A house game' : 'An independent game') + (c.maker ? ', by ' + String(c.maker).slice(0, 80) : '') + '.', find: r[0].toLowerCase() + ' | custom' });
      } catch (e) { /* a listing we cannot read is left out */ }
    }));
    this._sbTheirsOf = w;
    this._sbTheirsAre = all;
    return all;
  }

  // A game we know nothing about but its name. Better than showing another game
  sbUnknown(name, line) {
    const g = this.sbMakeGame([name, 0, 1, 4, 0, 0, 0, 0, 0]);
    return Object.assign(g, { isUnknown: true, isCustom: true, custom: { raw: g.raw, status: 'unknown' }, blurb: line, scoreKind: '' });
  }

  // ───────── the full catalogue: every other game, facts only, most widely owned first ─────────
  // One record: [name, year, min players, max players, min minutes, max minutes, format, mode, party, ...tags]
  // A game with no box picture wears the color of the player type it suits best: the scale where it
  // stands out most from the average catalogue game (averages and spreads below are for the whole catalogue).
  sbTypeTint(box) { return this.sbTypePole(box).color; }

  sbMakeGame(a) {
    const f = ['board', 'tiles', 'mixed', 'card'][a[6]];
    const md = ['comp', 'coop', 'team'][a[7]];
    const tags = a.slice(9);
    const has = (t) => tags.indexOf(t) >= 0;
    const known = a[5] > 0;
    const bare = !a[3] && !known;   // all we have is its name and year
    const adds = has('Expansion');
    const avg = known ? (a[4] + a[5]) / 2 : 60;
    const wt = has('Kids') ? 1 : has('Wargame') ? Math.max(2.6, Math.min(4, 2 + avg / 120)) : Math.max(1.2, Math.min(3.8, 1.1 + avg / 55));
    const lo = Math.max(1, a[2] || 1);
    const hi = Math.max(lo, a[3] || lo);
    const clamp = (x) => Math.max(0, Math.min(100, Math.round(x)));
    const box = [
      a[8] ? 92 : has('Kids') ? 78 : clamp(96 - wt * 27),
      hi === 1 ? 100 : lo === 1 ? (hi <= 4 ? 62 : 50) : (hi <= 2 ? 45 : hi <= 4 ? 28 : hi <= 6 ? 15 : 5),
      clamp(104 - avg * 0.85), { board: 6, tiles: 22, mixed: 50, card: 95 }[f], { coop: 5, team: 55, comp: 93 }[md],
    ];
    if (bare) box.fill(50);   // so it leans to no side
    const span = (x, y, u) => (x === y || !x ? this.sbNum(y) + u : this.sbNum(x) + '\u2013' + this.sbNum(y) + u);
    const fmt = { board: 'Board', tiles: 'Tiles', mixed: 'Board & cards', card: 'Cards' }[f];
    const mode = { comp: 'Competitive', coop: 'Co-op', team: 'Team vs team' }[md];
    const icon = f === 'card' ? 'card' : f === 'tiles' ? 'tiles' : md === 'coop' ? 'team' : has('Dice') ? 'dice' : has('Wargame') ? 'pawn' : a[8] ? 'chip' : 'board';
    const kind = tags.map((t) => t.toLowerCase()).join(' and ').replace('board game', 'board').replace(' game', '');
    return {
      isListed: false, raw: a, name: a[0], year: a[1], color: this.sbTypeTint(box), icon, tag: L(tags[0]), tags, isBare: bare,
      rating: 0, ranks: 0, weekPlays: 0, price: 0, isNew: false, box, crowd: null, t: box, isCoop: md === 'coop', isTeam: md === 'team',
      blurb: adds ? (a[1] > 0 ? 'An expansion from ' + a[1] + '.' : 'An expansion.') : FR ? 'Un jeu' + (tags.length ? ' (' + tags.map((t) => L(t).toLowerCase()).join(', ') + ')' : '') + (a[1] > 0 ? ' sorti en ' + a[1] : a[1] < 0 ? ' aux origines très anciennes' : '') + '.' : (/^[aeiou]/.test(kind) ? 'An ' : 'A ') + kind + ' game' + (a[1] > 0 ? ' from ' + a[1] : a[1] < 0 ? ' with ancient roots' : '') + '.',
      players: bare ? 'Players not listed' : hi > 30 ? lo + ' or more players' : hi === 1 ? '1 player' : span(lo, hi, ' players'), time: known ? span(a[4], a[5], ' min') : 'Time varies',
      format: bare ? '' : fmt, mode: bare ? '' : mode, weight: wt, art: this.sbArt()[a[0]] || '', scoreKind: md === 'comp' && !bare ? 'pts' : '', scoreMax: 0, adv: null, advN: 0,
    };
  }

  // A game's description, written by us from plain facts: its kind, setting, designer, year and how it plays
  sbAbout(raw, m, g) {
    if (g.base && g.tags[0] === 'Expansion') return 'An expansion for ' + L(g.base) + (g.year > 0 ? ', released in ' + g.year : '') + '. You need the base game to play it.';
    if (g.isBare && g.year > 0) return 'Released in ' + g.year + '. We do not have its number of players or playing time yet.';
    if (typeof m[1] === 'string') return FR && FR_GAMES.about[g.name] || m[1];
    if (FR) return this.sbAboutFrench(raw, m, g);
    const an = (v) => (/^[aeiou]/i.test(v) ? 'An ' : 'A ') + v;
    const kind = (g.isCoop ? 'co-operative ' : '') + (m[1] < 0 ? (g.format === 'Cards' ? 'card game' : 'board game') : raw.kinds[m[1]]);
    const made = (m[3] < 0 ? '' : ' by ' + raw.people[m[3]]) + (m[2] < 0 ? '' : (m[3] < 0 ? ' ' : ', ') + raw.sets[m[2]]) + (g.year > 0 ? '. First released in ' + g.year : g.year < 0 ? ', with ancient roots' : '');
    const moves = m.slice(5).map((i) => raw.moves[i]);
    const list = moves.length < 2 ? moves.join('') : moves.slice(0, -1).join(', ') + ' and ' + moves[moves.length - 1];
    const solo = g.raw[3] === 1;
    return an(kind) + made + '.' + (list ? ' You ' + list + '.' : ' For ' + g.players + (g.time === 'Time varies' ? '' : ', about ' + g.time) + '.')
      + (solo ? ' Made for one player.' : g.isCoop ? ' Everyone wins or loses together.' : g.isTeam ? ' You play in teams.' : g.raw[2] === 1 ? ' You can also play it alone.' : '')
      + (m[4] ? ' Suggested from age ' + m[4] + '.' : '');
  }

  // The same description in French, with the words from src/fr/games.json
  sbAboutFrench(raw, m, g) {
    if (!FR) return '';
    const kind = (m[1] < 0 ? (g.raw[6] === 3 ? 'jeu de cartes' : 'jeu de plateau') : FR_GAMES.kinds[m[1]]) + (g.isCoop ? ' coopératif' : '');
    const made = (m[3] < 0 ? '' : ' ' + deFr(raw.people[m[3]].replace(/ and /g, ' et '))) + (m[2] < 0 ? '' : (m[3] < 0 ? ' ' : ', ') + FR_GAMES.sets[m[2]]) + (g.year > 0 ? ', sorti en ' + g.year : g.year < 0 ? ', aux origines très anciennes' : '');
    const moves = m.slice(5).map((i) => FR_GAMES.moves[i]);
    const list = moves.length < 2 ? moves.join('') : moves.slice(0, -1).join(', ') + ' et ' + moves[moves.length - 1];
    const solo = g.raw[3] === 1;
    return 'Un ' + kind + made + '.' + (list ? (VOUS ? ' Vous ' : ' Tu ') + list + '.' : ' Pour ' + g.players + (!(g.raw[5] > 0) ? '' : ', environ ' + g.time) + '.')
      + (solo ? ' Conçu pour une seule personne.' : g.isCoop ? ' Tout le monde gagne ou perd ensemble.' : g.isTeam ? ' On joue en équipes.' : g.raw[2] === 1 ? ' Se joue aussi en solo.' : '')
      + (m[4] ? ' Suggéré à partir de ' + m[4] + ' ans.' : '');
  }

  // What to show as a price: the store's own, one seen at a real shop, or our estimate
  sbPriceText(g) {
    return g.isListed ? '$' + g.price : g.seen ? '$' + g.seen[0].toFixed(2) : g.price ? 'About $' + g.price : 'No price yet';
  }

  sbPriceNote(g) {
    return g.isListed ? '' : g.seen ? 'Price seen at ' + g.seen[1] + ' on ' + g.seenOn + (g.seen[2] ? ', ' + L(g.seen[2]) : '') + '.' : g.price ? 'Our estimate of the price new, based on similar games.' : 'No price yet.';
  }

  // Fetched once, the first time a page needs it
  sbLibrary() {
    if (this._sbLib) return this._sbLib.games;
    if (!this._sbLibAsked) {
      this._sbLibAsked = true;
      const done = (raw) => {
        const games = raw.games.map((x, n) => {
          const g = this.sbMakeGame(x.slice(0, 9).concat(x.slice(9).map((i) => raw.tags[i])));
          g.price = raw.more[n][0];
          g.seen = raw.seen[g.name] || null;
          g.seenOn = raw.seenOn;
          if (g.seen) g.price = g.seen[0];
          const of = raw.bases[g.name];
          if (of) { g.base = of[0]; g.alone = !!of[1]; }
          g.blurb = this.sbAbout(raw, raw.more[n], g);
          return g;
        });
        const byName = {};
        // in French a game is found by its French name and its original one
        games.forEach((g) => { byName[g.name] = g; g.find = (FR && L(g.name) !== g.name ? flat(L(g.name)) + ' | ' : '') + flat(g.name) + ' | ' + (FR ? g.tags.concat(g.tags.map((t) => flat(L(t)))) : g.tags).join(' ').toLowerCase() + (raw.kin[g.name] || g.base ? ' | ' + flat(raw.kin[g.name] || g.base) : ''); });
        const adds = {};   // base game: its expansions, oldest first
        games.forEach((g) => { if (g.base) (adds[g.base] = adds[g.base] || []).push(g); });
        Object.keys(adds).forEach((n) => adds[n].sort((a, b) => a.year - b.year));
        this._sbLib = { games, byName, adds };
        if (this._sbAlive !== false) this.forceUpdate();
      };
      try {
        fetch('data/catalogue.json').then((res) => { if (!res.ok) throw new Error('catalogue'); return res.json(); }).then(done)
          .catch(() => { this._sbLibFailed = true; if (this._sbAlive !== false) this.forceUpdate(); });
      } catch (e) { this._sbLibFailed = true; }
    }
    return [];
  }

  // ───────── Custom listings: a game that is not in the catalogue ─────────
  // Kept in db.customs. "review" means the Boardgamr team has been asked to look at it; "private" stays with the player.
  sbCustoms() {
    const src = this._sbCustomSrc || [];
    if (this._sbCustomOf !== src) {
      this._sbCustomOf = src;
      this._sbCustomGames = src.map((c) => {
        const g = this.sbMakeGame(c.raw);
        const made = c.maker ? ', by ' + c.maker : '';
        return Object.assign(g, {
          isCustom: true, custom: c, blurb: c.blurb || (c.home ? 'A house game' : 'An independent game') + made + '.', scoreKind: !c.scored ? '' : g.isCoop ? 'team' : 'pts',
          find: (c.raw[0] + ' | ' + (c.maker || '') + ' custom').toLowerCase(),
        });
      });
    }
    return this._sbCustomGames;
  }

  sbCustomForm(db, log) {
    const S = this.state || {};
    const blank = { name: '', home: false, maker: '', pmin: '2', pmax: '4', time: '30', fmt: 0, mode: 0, scored: true, blurb: '', link: '', review: true };
    const d = Object.assign({}, blank, S.cgDraft || {});
    const step = S.cgStep || '';
    const go = (patch) => this.setState({ cgDraft: Object.assign({}, d, patch), cgError: '' });
    const close = () => this.setState({ cgStep: '', cgError: '' });
    const start = (name) => this.setState({ cgStep: 'form', cgEdit: '', cgError: '', cgDraft: { name: (name || '').trim().replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase()) }, navOpen: false });
    const edit = (g) => {
      const c = g.custom;
      this.setState({ cgStep: 'form', cgEdit: g.name, cgError: '', cgDraft: { name: g.name, home: !!c.home, maker: c.maker || '', pmin: String(c.raw[2]), pmax: String(c.raw[3]), time: String(c.raw[5]), fmt: c.raw[6], mode: c.raw[7], scored: !!c.scored, blurb: c.blurb || '', link: c.link || '', review: c.status === 'review' } });
    };
    const chip = (label, on, pick) => ({ label, pick, pressed: on ? 'true' : 'false', bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' });
    const name = d.name.trim().replace(/\s+/g, ' ');
    const same = !S.cgEdit && name ? this.sbCatalog().concat(this.sbLibrary(), this.sbCustoms()).find((g) => g.name.toLowerCase() === name.toLowerCase() || (FR && L(g.name).toLowerCase() === name.toLowerCase())) : null;
    const save = () => {
      const lo = parseInt(d.pmin, 10);
      const hi = parseInt(d.pmax, 10);
      const t = parseInt(d.time, 10);
      const err = !name ? 'Give the game a name.' : same ? name + ' is already on Boardgamr. Use that listing, or give yours a different name.'
        : !(lo >= 1) || !(hi >= lo) || hi > 99 ? 'Check the number of players: the second number should be the larger one.' : !(t >= 1 && t <= 1440) ? 'Add roughly how long it takes, in minutes.' : '';
      if (err) { this.setState({ cgError: err }); return; }
      const made = {
        raw: [name, 0, lo, hi, t, t, d.fmt, d.mode, 0, d.home ? 'House game' : 'Independent'], home: d.home, maker: d.maker.trim(), scored: d.scored, blurb: d.blurb.trim(), link: d.link.trim(),
        status: d.review ? 'review' : 'private', when: this.sbToday(),
      };
      const base = this.sbLoad();
      const old = base.customs || [];
      if (db.isGuest) { this.sbJoin(); return; }
      this.sbSave(base, { customs: S.cgEdit ? old.map((c) => (c.raw[0] === S.cgEdit ? made : c)) : [made].concat(old) });
      this.setState({ cgStep: 'done', cgError: '', cgMade: name, cgSent: d.review, cgWasEdit: !!S.cgEdit });
    };
    const logging = !!(log && log.isGame);
    const q = ((S.logSearch || '') + '').trim();
    return {
      isOpen: step !== '', isForm: step === 'form', isDone: step === 'done', close, edit, save, startLog: () => start(q), startWith: (t) => () => start(t), logAsk: logging && !!q,
      heading: S.cgEdit ? 'Edit your listing' : 'Create a custom listing', saveLabel: S.cgEdit ? 'Save changes' : 'Create listing',
      name: d.name, setName: (e) => go({ name: e.target.value }), canName: !S.cgEdit, lockName: !!S.cgEdit,
      isSame: !!same && !S.cgError, sameLine: same ? same.name + ' is already on Boardgamr.' : '',
      kinds: [chip('Published or indie game', !d.home, () => go({ home: false })), chip('Family or house game', d.home, () => go({ home: true }))],
      makerLabel: d.home ? 'Who came up with it? (optional)' : 'Designer or publisher (optional)', makerHint: d.home ? 'Grandma June' : 'Small Fox Games',
      maker: d.maker, setMaker: (e) => go({ maker: e.target.value }),
      pmin: d.pmin, setPmin: (e) => go({ pmin: e.target.value }), pmax: d.pmax, setPmax: (e) => go({ pmax: e.target.value }), time: d.time, setTime: (e) => go({ time: e.target.value }),
      fmts: ['Board', 'Tiles', 'Board & cards', 'Cards'].map((l, i) => chip(l, d.fmt === i, () => go({ fmt: i }))),
      modes: ['Competitive', 'Co-op', 'Teams'].map((l, i) => chip(l, d.mode === i, () => go({ mode: i }))),
      scoring: [chip('Yes, it has points', d.scored, () => go({ scored: true })), chip('No points', !d.scored, () => go({ scored: false }))],
      blurb: d.blurb, setBlurb: (e) => go({ blurb: e.target.value }), wantsLink: !d.home, link: d.link, setLink: (e) => go({ link: e.target.value }),
      review: d.review ? 'true' : 'false', toggleReview: () => go({ review: !d.review }), knob: d.review ? '26px' : '4px', track: d.review ? '#4C8B67' : '#B9AFC0',
      reviewLine: d.review ? 'Other players can open it right away, and the Boardgamr team checks it. You can log it either way.' : 'Its details stay with you. If you log it with other players, they see its name. You can send it for review later.',
      hasError: !!S.cgError, error: S.cgError || '',
      made: S.cgMade || '', madeLine: S.cgWasEdit ? 'Your changes are saved.' : S.cgSent ? 'It is on your games now. Other players can open it, and the Boardgamr team has been asked to check it.' : 'It is on your games now. Its details stay with you.',
      logLabel: logging ? 'Carry on logging' : 'Log a play', logIt: () => { close(); if (logging) log.choose(S.cgMade); else if (log) log.open(S.cgMade); },
      see: () => { this.sbSave(this.sbLoad(), { page: { game: S.cgMade, from: this._sbHere } }); setTimeout(() => { if (this._sbAlive !== false) this.setState({ cgStep: '', logStep: 'closed' }); }, 60); },
    };
  }

  // Search by name (or type of game): ranked games first, then the rest of the catalogue
  sbFind(text) {
    const q = flat((text || '').trim());
    const listed = this.sbCatalog().filter((g) => !q || flat(g.name).indexOf(q) >= 0 || flat(g.tag).indexOf(q) >= 0 || (FR && flat(L(g.name)).indexOf(q) >= 0));
    const rest = this.sbLibrary();
    listed.push.apply(listed, this.sbCustoms().filter((g) => !q || g.find.indexOf(q) >= 0));
    if (!q) return listed.concat(rest);
    const starts = [];
    const words = [];
    const inside = [];
    rest.forEach((g) => { const at = g.find.indexOf(q); if (at === 0) starts.push(g); else if (at > 0) (g.find.indexOf(' ' + q) >= 0 ? words : inside).push(g); });
    return listed.concat(starts, words, inside);
  }

  sbPeople() { return this.sbEveryone(); }

  // Everyone you can see, sorted by what they are to you. Boardgamr's own account always leads the experts.
  sbEveryone() {
    const w = BG.world;
    if (this._sbPeople && this._sbPeopleOf === w) return this._sbPeople;
    const mine = this._sbFull || {};
    const myGames = {};
    (mine.ranked || []).forEach((r) => { myGames[r.name] = 1; });
    const short = (n) => { const b = n.trim().split(/\s+/); return ((b[0] || '?')[0] + (b[1] ? b[1][0] : (b[0] || '')[1] || '')).toUpperCase(); };
    const approved = mine.profile ? this.sbTagged(mine).filter((p) => p.ok) : [];
    const make = (p) => {
      const ranked = (p.ranked || []).map((r) => ({ name: r[0], stars: r[1], score: Number(r[2]) }));
      // your record against them, from the plays you logged together
      const met = (mine.log || []).concat(approved).filter((l) => (l.players || []).indexOf(p.name) >= 0 && (l.guests || []).indexOf(p.name) < 0);
      const rec = [met.filter((l) => l.winner === 'You').length, met.filter((l) => l.winner === p.name).length];
      return {
        id: p.id, name: p.name, short: p.name, initials: short(p.name), color: p.color, scores: p.scores && p.scores.length === 5 ? p.scores : [0, 0, 0, 0, 0], dist: '', city: p.city || '',
        mutual: ranked.filter((r) => myGames[r.name]).length, rec: rec[0] + rec[1] ? rec : null, top: ranked[0] ? ranked[0].name : '', mutualFriends: (p.pals || []).filter((i) => w.friends.indexOf(i) >= 0).length,
        ranked, data: p, isExpert: !!p.expert, line: p.bio || 'Expert on Boardgamr', pick: ranked[0] ? ranked[0].name : '', pickStars: ranked[0] ? ranked[0].score.toFixed(1) : '', followers: p.followers || 0,
      };
    };
    const all = w.players.map(make);
    const self = this;
    const top = () => { this.sbCatalog(); return (this._sbRankList || [])[0]; };   // the site's number one
    const asked = this._sbFull && this._sbFull.requestDone ? this._sbFull.requestDone : {};
    this._sbPeople = {
      all,
      friends: all.filter((p) => w.friends.indexOf(p.id) >= 0),
      requests: all.filter((p) => w.asksIn.indexOf(p.id) >= 0 && asked[p.id] !== 'ignored'),
      nearby: all.filter((p) => p.data.public !== false && w.friends.indexOf(p.id) < 0 && (w.asksIn.indexOf(p.id) < 0 || asked[p.id] === 'ignored') && !p.isExpert),
      experts: [{ id: 'scoreboard', name: 'Boardgamr', short: 'Boardgamr', initials: 'B', color: '#C84B35', line: 'Player types, house picks and how it all works', get pick() { const g = top(); return g ? g.name : ''; }, get pickStars() { const g = top(); return g ? self.sbRating(g) : ''; }, followers: w.houseFollowers, isExpert: true }].concat(all.filter((p) => p.isExpert)),
    };
    this._sbPeopleOf = w;
    return this._sbPeople;
  }

  // Does a player match what was typed? Looks at the username, and at the full name when they let you see it
  sbNamed(p, typed) {
    const plain = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const all = plain(p.name + ' ' + ((p.data || {}).full || ''));
    return plain(typed).trim().split(/\s+/).every((w) => all.indexOf(w) >= 0);
  }

  // The people a search for players finds: up to six, the ones whose name starts that way first
  sbFindPlayers(everyone, guests, typed, taken) {
    const guest = (n) => ({ key: n, name: n, sub: 'Guest', at: this.sbNamed({ name: n }, typed) });
    const first = (x) => (x.name.toLowerCase().indexOf(typed.toLowerCase()) === 0 ? 0 : 1);
    return everyone.map((x) => ({ key: x.p.short, name: x.p.name, sub: ((x.p.data || {}).full ? x.p.data.full + ' \u00b7 ' : '') + x.sub, at: this.sbNamed(x.p, typed) })).concat(guests.map(guest))
      .filter((x) => x.at && !taken(x.key)).sort((a, b) => first(a) - first(b)).slice(0, 6);
  }

  // Plays other people logged with you at the table, newest first, told from your side
  sbTagged(db) {
    const me = (db.profile || {}).name || '';
    const side = (n) => (n === me ? 'You' : n);
    const joined = db.merged || {};
    return db.isGuest ? [] : (BG.world.tagged || []).map((p) => ({
      id: p.id, tag: true, by: p.by, byName: p.name, open: !!p.open, at: p.at, game: p.game, when: p.when, players: (p.players || []).map(side), winner: side(p.winner), result: p.result || '',
      review: p.review ? p.name + ' wrote: ' + p.review : '', vis: 'public', stars: 0, ranked: false, ok: !!(db.okPlays || {})[p.id],
      into: joined[p.id] && this.sbHasEntry(db, joined[p.id]) ? joined[p.id] : '', said: p.review || '', color: p.color,
    }));
  }

  // A journal entry a play can be merged into: one you logged, or 'rank-' and the game, for a game you ranked without logging a play
  sbHasEntry(db, id) {
    if ((db.log || []).some((p) => p.id === id)) return true;
    const game = id.indexOf('rank-') === 0 ? id.slice(5) : '';
    return !!game && (db.ranked || []).some((r) => r.name === game) && !(db.log || []).some((p) => p.game === game && p.stars);
  }

  // Merge a play somebody else logged into one of your entries. Only your journal changes; their entry stays theirs
  sbMerge(tag, entry, takeTheirs) {
    // merged into your own play, it is the same play, so it stops counting twice. A ranking with no play gains one
    this.sbApprove(tag, !!entry.start);
    const now = this.sbLoad();
    const patch = { merged: Object.assign({}, now.merged || {}, { [tag.id]: entry.id }) };
    if (takeTheirs && !entry.start) {
      const next = this.sbTakeTheirs(entry, tag);
      const won = (p) => p.winner === 'You' || p.winner === 'Team';
      patch.log = (now.log || []).map((p) => (p.id === entry.id ? next : p));
      if (won(next) !== won(entry)) {
        const wins = Object.assign({}, now.wins || {});
        wins[tag.game] = Math.max(0, (wins[tag.game] || 0) + (won(next) ? 1 : -1));
        if (!wins[tag.game]) delete wins[tag.game];
        patch.wins = wins;
      }
    }
    this.sbSave(now, patch);
  }

  sbUnmerge(tag) {
    const now = this.sbLoad();
    const merged = Object.assign({}, now.merged || {});
    delete merged[tag.id];
    this.sbSave(now, { merged });
  }

  // The points in a play as others see it, such as "Cal 45 \u00b7 Max 38" or "Team score 12", by name
  sbPoints(result) {
    const team = /^Team score (-?\d+(?:\.\d+)?)/.exec(result || '');
    if (team) return { Team: Number(team[1]) };
    const me = ((this._sbFull || {}).profile || {}).name || '';
    const out = {};
    (result || '').split(' \u00b7 ').forEach((bit) => { const m = /^(.+) (-?\d+(?:\.\d+)?)$/.exec(bit); if (m && m[1] !== 'Guest') out[m[1] === me ? 'You' : m[1]] = Number(m[2]); });
    return out;
  }

  // The same line as it is shown. It is stored in English
  sbResult(result) { return FR ? (result || '').replace(/^Team score /, 'Pointage d\u2019équipe ').replace(/(^| \u00b7 )Guest (?=-?\d)/g, '$1Sans compte ') : result; }

  // Where your entry and theirs disagree: the winner, the points or the day. Empty when they match
  sbDiffs(mine, tag) {
    if (mine.start) return [];
    const guests = mine.guests || [];
    const same = (a, b) => a === b || (guests.indexOf(a) >= 0 && b === 'Guest');
    const plain = (w) => (!w || w === 'Nobody' ? '' : w);
    const say = (w) => (w === 'You' ? 'You won' : w === 'Team' ? 'The table won' : w === 'Game' ? 'The game won' : !w ? 'No winner' : w === 'Guest' ? 'A guest won' : w + ' won');
    const diffs = [];
    if (plain(tag.winner) && !same(plain(mine.winner), plain(tag.winner))) diffs.push({ what: 'Winner', mine: say(plain(mine.winner)), theirs: say(plain(tag.winner)) });
    const a = typeof mine.teamScore === 'number' ? { Team: mine.teamScore } : {};
    if (!('Team' in a)) (mine.scores || []).forEach((x) => { if (x && typeof x.score === 'number') a[x.name] = x.score; });
    const b = this.sbPoints(tag.result);
    const line = (o) => Object.keys(o).sort((x, y) => o[y] - o[x]).map((n) => (n === 'Team' ? 'Team score' : n === 'You' ? L('You') : n) + ' ' + o[n]).join(' \u00b7 ') || 'None';
    if (Object.keys(b).some((n) => a[n] !== b[n])) diffs.push({ what: 'Points', mine: line(a), theirs: line(b) });
    if (tag.when && mine.when && tag.when !== mine.when) diffs.push({ what: 'Day', mine: this.sbDate(mine.when), theirs: this.sbDate(tag.when) });
    return diffs;
  }

  // Your entry with their winner, points and day. Your stars, review and guests stay
  sbTakeTheirs(mine, tag) {
    const guests = mine.guests || [];
    const next = Object.assign({}, mine, tag.when ? { when: tag.when } : {});
    const winner = tag.winner === 'Guest' ? (guests.length === 1 ? guests[0] : mine.winner) : tag.winner;
    if (winner && winner !== 'Nobody') next.winner = winner;
    const points = this.sbPoints(tag.result);
    const names = Object.keys(points).filter((n) => n !== 'Team');
    if ('Team' in points) { next.teamScore = points.Team; delete next.scores; }
    else if (names.length) {
      delete next.teamScore;
      next.scores = (mine.scores || []).filter((x) => x && names.indexOf(x.name) < 0).concat(names.map((n) => ({ name: n, score: points[n] })));
    }
    const real = ['Team', 'Game', 'Nobody', ''];
    next.players = (mine.players || []).concat(names.concat([next.winner || '']).filter((n, i, l) => real.indexOf(n) < 0 && l.indexOf(n) === i && (mine.players || []).indexOf(n) < 0));
    return next;
  }

  // Say yes or no to a friend request, from wherever it shows. They are not told about a no
  sbAnswerAsk(id, yes) {
    const now = this.sbLoad();
    if (!this.sbHas(now, 'friends')) { this.setState({ meOpen: false, msg: null }); this.sbNeed('friends'); return; }
    const p = this.sbPeople().all.find((x) => x.id === id);
    const again = (now.requestDone || {})[id] === 'accepted';   // friends before, and asked again
    this.sbSave(now, Object.assign({ requestDone: Object.assign({}, now.requestDone || {}, { [id]: yes ? 'accepted' : 'ignored' }), noteSeen: Object.assign({}, now.noteSeen || {}, { ['ask|' + id]: 1, ['pal|' + id]: 1 }) }, yes ? { palAt: Object.assign({}, now.palAt || {}, { [id]: Date.now() }) } : {}));
    if (yes && again) BG.send('bg_friend_accept', { p_id: id });
    BG.toast(yes ? 'You and ' + (p ? p.name : 'they') + ' are now friends.' : 'Request denied.');
  }

  // The friend button for someone, the same wherever it shows: add, sent, approve, then friends
  sbFriendBtn(db, p) {
    const w = BG.world;
    const off = { bg: '#FFFFFF', text: '#262033', border: '#262033', pressed: 'false' };
    const on = { bg: '#E1EFE6', text: '#2E6B48', border: '#E1EFE6', pressed: 'true' };
    if (db.isGuest) return Object.assign({ show: p.id !== 'scoreboard', label: 'Add friend', aria: 'Add ' + p.name + ' as a friend', go: () => this.sbJoin(), isAsk: false }, off);
    if (w.friends.indexOf(p.id) >= 0) return Object.assign({ show: true, label: 'Friends \u2713', aria: 'You and ' + p.name + ' are friends. Send a message', go: () => this.msgOpen('pm-' + p.id), isAsk: false }, on);
    if (w.asksIn.indexOf(p.id) >= 0 && (db.requestDone || {})[p.id] !== 'ignored') return Object.assign({ show: true, label: 'Approve request', aria: 'Approve the friend request from ' + p.name, go: () => this.sbAnswerAsk(p.id, true), isAsk: true }, off);
    const sent = !!(db.friendAsk || {})[p.id];
    return Object.assign({ show: p.id !== 'scoreboard', label: sent ? 'Request sent \u2713' : 'Add friend', aria: (sent ? 'Take back the friend request to ' : 'Add as a friend: ') + p.name, go: () => { const now = this.sbLoad(); this.sbSave(now, { friendAsk: Object.assign({}, now.friendAsk || {}, { [p.id]: !sent }) }); }, isAsk: false }, sent ? on : off);
  }

  // The follow button for an expert. Following is its own choice, apart from being friends
  sbFollowBtn(db, x) {
    const on = !db.isGuest && !!(db.following || {})[x.id];
    return {
      label: on ? 'Following \u2713' : 'Follow', aria: (on ? 'Stop following ' : 'Follow ') + x.name, pressed: on ? 'true' : 'false', bg: on ? '#E1EFE6' : '#262033', text: on ? '#2E6B48' : '#FBF1EC', border: on ? '#E1EFE6' : '#262033',
      go: () => { if (db.isGuest) { this.sbJoin(); return; } const now = this.sbLoad(); this.sbSave(now, { following: Object.assign({}, now.following || {}, { [x.id]: !on }) }); },
    };
  }

  // Say yes to a play somebody logged with you: it counts like one you logged yourself. Taking it back removes the count
  sbApprove(p, yes) {
    const now = this.sbLoad();
    const ok = Object.assign({}, now.okPlays || {});
    if (!!ok[p.id] === yes) return;
    const won = yes ? p.winner === 'You' || p.winner === 'Team' : ok[p.id] === 'won';
    const step = (o) => { const n = Object.assign({}, o || {}); n[p.game] = Math.max(0, (n[p.game] || 0) + (yes ? 1 : -1)); if (!n[p.game]) delete n[p.game]; return n; };
    if (yes) ok[p.id] = won ? 'won' : 'yes'; else delete ok[p.id];
    this.sbSave(now, Object.assign({ okPlays: ok, plays: step(now.plays) }, won ? { wins: step(now.wins) } : {}));
  }

  // Events other people host. Your own are in db.events
  sbEvents() {
    const today = BG.day(Date.now());
    return BG.world.events.filter((e) => e.host !== BG.uid && (!e.date || e.date >= today)).map((e) => this.sbEventOf(e));
  }

  // Caf\u00e9s and shops that share their stock with us. None do yet.
  sbVenues() { return []; }

  // A new player
  sbDefaults() {
    return {
      rev: 0, guest: true, fresh: true, onb: '', older: null, newLevel: '',
      ranked: [], wins: {}, plays: {}, owned: [], otherOwned: 0, otherPlays: 0, log: [], adv: {}, guests: [], sheets: {}, customs: [],
      page: null, person: null, guide: null, wishlist: [], unlocked: [], lists: [], top3: [],
      profile: { name: 'You', email: '', location: '', eventReminders: true, publicProfile: true, color: '#E35D45' },
      rsvps: {}, interest: {}, events: [], following: { scoreboard: true }, friendAsk: {}, requestDone: {}, invited: {}, reserved: {}, intent: null, referrals: [],
    };
  }

  sbLoad() {
    const d = this.sbDefaults();
    let stored = null;
    try { const raw = localStorage.getItem('sb_state_v2'); if (raw) stored = JSON.parse(raw); } catch (e) { stored = null; }
    const mem = (this.state && this.state.db) || null;
    let src = stored;
    if (mem && (!stored || (mem.rev || 0) > (stored.rev || 0))) src = mem;
    if (!src || typeof src !== 'object') src = {};
    this._sbExtra = src.extra || {};
    this._sbCustomSrc = this._sbCustomRev === src.rev && this._sbCustomSrc ? this._sbCustomSrc : (src.customs || []);
    this._sbCustomRev = src.rev;
    const full = this.sbShared(Object.assign({}, d, src, { following: Object.assign({}, d.following, src.following || {}), profile: Object.assign({}, d.profile, src.profile || {}) }));
    this._sbFull = full;
    return full.guest ? this.sbGuestView(full, d) : full;
  }

  sbSave(db, patch) {
    // Signed out: getting around still works, anything that belongs to an account asks you to make one
    if (db.isGuest && !('guest' in patch)) {
      const free = {};
      let held = false;
      Object.keys(patch).forEach((k) => { if (['intent', 'page', 'person', 'guide', 'sheets', 'cart', 'orders'].indexOf(k) >= 0) free[k] = patch[k]; else held = true; });
      if (held) this.sbJoin();
      if (!Object.keys(free).length) return db;
      patch = free;
    }
    if (!db.isGuest && !('fresh' in patch)) {
      const shut = ('friendAsk' in patch || 'requestDone' in patch) && !this.sbHas(db, 'friends') ? 'friends' : 'events' in patch && !this.sbHas(db, 'host') ? 'host' : '';
      if (shut) { this.sbNeed(shut); return db; }
    }
    if (db.isGuest) { this.sbLoad(); db = this._sbFull; }
    if (BG.uid) patch = Object.assign({ uid: BG.uid }, patch);
    if (patch.friendAsk) {   // remembered so that you hear about it when they say yes
      const sent = Object.keys(patch.friendAsk).filter((i) => patch.friendAsk[i] && !(db.friendAsk || {})[i]);
      if (sent.length) { patch.askAt = Object.assign({}, db.askAt || {}); sent.forEach((i) => { patch.askAt[i] = Date.now(); }); }
    }
    const next = Object.assign({}, db, patch, { rev: (db.rev || 0) + 1 });
    if (!('newLevel' in patch) && ('ranked' in patch || 'log' in patch || 'okPlays' in patch)) {
      const was = this.sbCount(db);
      const now = this.sbCount(next);
      const got = this.sbLevels().filter((l) => l.at > was && l.at <= now).pop();
      if (got) next.newLevel = got.key;
    }
    // keep the facts of any catalogue game your data mentions
    const extra = Object.assign({}, db.extra || {});
    const keep = (n) => { const g = n && !extra[n] && this._sbLib ? this._sbLib.byName[n] : null; if (g) extra[n] = g.raw; };
    (next.ranked || []).forEach((x) => keep(x.name));
    [next.wishlist, next.saved, next.owned, next.top3].concat((next.lists || []).map((l) => l.games)).forEach((l) => (l || []).forEach(keep));
    (next.log || []).forEach((p) => keep(p.game));
    if (next.intent) keep(next.intent.game);
    if (next.page) keep(next.page.game);
    Object.keys(next.plays || {}).forEach(keep);
    Object.keys(next.sheets || {}).forEach(keep);
    next.extra = extra;
    this._sbExtra = extra;
    this._sbCustomSrc = next.customs || [];
    this._sbCustomRev = next.rev;
    try { localStorage.setItem('sb_state_v2', JSON.stringify(BG.on ? BG.strip(next) : next)); } catch (e) { BG.toast('Your browser has no room left to save this.'); }
    this.setState({ db: next });
    BG.saved(this, db, next, patch);
    return next;
  }













  // Updates experts send to everyone who follows them. Following is separate from being friends, and nobody can reply to these
  sbUpdates(db) {
    if (db.isGuest) return [];
    const on = db.following || {};
    return BG.world.updates.filter((u) => on[u.by]).map((u) => ({ id: u.by, key: u.id, day: BG.ago(u.at), at: u.at, text: u.text }));
  }

  // Notifications, under the meeple in the header and under Activity in Messages. from: 'you' for what happens to you, such as
  // friend requests, plays and events, or the account you follow that sent it. Boardgamr itself only sends big announcements
  sbNotes() {
    const db = this.sbLoad();
    if (db.isGuest) return { list: [], isEmpty: true, count: '', hasNew: false };
    const seen = db.noteSeen || {};
    const mark = (keys) => { const now = this.sbLoad(); const next = Object.assign({}, now.noteSeen || {}); keys.forEach((k) => { next[k] = 1; }); return next; };
    const here = this._sbHere;
    const month = 30 * 86400000;
    const asks = [];
    const list = [];
    const events = [];
    const leave = (key, patch) => { this.setState({ meOpen: false, msg: null }); return this.sbSave(this.sbLoad(), Object.assign({ noteSeen: mark([key]) }, patch || {})); };
    const halt = (ev) => { if (ev && ev.preventDefault) ev.preventDefault(); };
    const done = db.requestDone || {};
    const ppl = this.sbPeople();
    ppl.requests.filter((p) => done[p.id] !== 'ignored').forEach((p) => {
      const key = 'ask|' + p.id;
      asks.push({
        key, from: 'you', isAsk: true, title: p.name + ' wants to be friends', line: 'Friend request', planLabel: 'See their profile', href: 'player.html', plan: () => leave(key, { person: { id: p.id, from: here } }),
        approve: () => this.sbAnswerAsk(p.id, true), deny: () => this.sbAnswerAsk(p.id, false), approveAria: 'Approve the friend request from ' + p.name, denyAria: 'Deny the friend request from ' + p.name,
      });
    });
    // new friends: requests you approved, and people who approved yours
    ppl.friends.forEach((p) => {
      const mine = (db.palAt || {})[p.id] || 0;
      const at = mine || (db.askAt || {})[p.id] || 0;
      if (!at || Date.now() - at > month) return;
      const key = 'pal|' + p.id;
      list.push({ key, from: 'you', at, isPal: true, title: mine ? 'You and ' + p.name + ' are now friends' : p.name + ' approved your friend request', line: '', planLabel: 'See their profile', href: 'player.html', plan: () => leave(key, { person: { id: p.id, from: here } }) });
    });
    // the events you answered, or host
    (db.events || []).concat(this.sbEvents()).forEach((e) => {
      const mine = e.host === 'you' ? 'host' : this.evReply(db, e.id) || (e.vis === 'invite' ? 'invited' : '');
      if (!mine) return;
      const key = 'ev|' + e.id + '|' + mine;
      events.push({ key, from: 'you', isEvent: true, title: e.title, line: (mine === 'host' ? 'You are hosting' : mine === 'going' ? 'You are going' : mine === 'invited' ? e.host + ' invited you' : 'You are interested') + ' \u00b7 ' + e.when + ', ' + sayFr(e.time), planLabel: 'See the event', href: 'community.html', plan: (ev) => {
        leave(key);
        if (this.evShow) { halt(ev); this.setState({ tab: 'events', focusEvent: e.id }); this.evShow(e.id); return; }
        this.sbIntent(this.sbLoad(), { to: 'community', tab: 'events', event: e.id });
      } });
    });
    // what the accounts you follow send: updates, and guides from experts. From Boardgamr, announcements only
    this.sbUpdates(db).forEach((u) => {
      const x = ppl.experts.find((p) => p.id === u.id);
      if (!x) return;
      const key = 'up|' + u.key;
      const house = x.id === 'scoreboard';
      list.push({ key, from: x.id, isNews: house, day: u.day, at: u.at, title: x.name, line: u.text, more: house ? u.day : 'You follow them \u00b7 ' + u.day, planLabel: 'See their page', href: 'player.html', plan: () => leave(key, { person: { id: x.id, from: here } }) });
    });
    BG.world.guides.filter((g) => g.by !== 'scoreboard' && g.by !== BG.uid && (db.following || {})[g.by] && Date.now() - g.at < month).forEach((g) => {
      const x = ppl.experts.find((p) => p.id === g.by);
      if (!x) return;
      const key = 'guide|' + g.id;
      list.push({ key, from: x.id, day: BG.ago(g.at), at: g.at, title: x.name + ' wrote a guide', line: g.title, more: 'You follow them \u00b7 ' + BG.ago(g.at), planLabel: 'Read the guide', href: 'guides.html', isGuide: true, plan: () => leave(key, { guide: { id: g.id, from: here } }) });
    });
    // somebody logged a play with you
    this.sbTagged(db).filter((p) => Date.now() - p.at < month).slice(0, 30).forEach((p) => {
      const key = 'tag|' + p.id;
      const known = !p.ok && !p.into && ((db.ranked || []).some((r) => r.name === p.game) || (db.log || []).some((x) => x.game === p.game));
      list.push({ key, from: 'you', at: p.at, title: p.byName + ' logged a play with you', line: p.game + (p.when ? ' \u00b7 ' + this.sbDate(p.when) : ''), planLabel: p.ok || p.into ? 'See it in your journal' : known ? 'Merge or add it in your journal' : 'Add it to your journal', href: 'collection.html', plan: (ev) => {
        halt(ev);
        leave(key);
        this.sbGoTo('collection', { tab: 'log', play: p.into || p.id });
      } });
    });
    // somebody replied to something you posted
    BG.world.comments.filter((c) => c.by !== BG.uid && Date.now() - c.at < month).sort((a, b) => b.at - a.at).slice(0, 60).forEach((c) => {
      const at = c.key.indexOf('-');
      const kind = c.key.slice(0, at);
      const id = c.key.slice(at + 1);
      const mine = ({ thread: db.threads, play: db.log, guide: db.guides }[kind] || []).find((p) => p.id === id);
      if (!mine) return;
      const key = 'reply|' + c.id;
      list.push({ key, from: 'you', at: c.at, title: this.sbAuthor(c).name + ' replied to your ' + ({ thread: 'post', play: 'play of ' + mine.game, guide: 'guide' })[kind], line: c.text, planLabel: 'See the reply', href: kind === 'thread' ? 'community.html' : kind === 'guide' ? 'guides.html' : 'index.html', plan: (ev) => {
        halt(ev);
        const now = leave(key);
        if (kind === 'thread') this.sbGoTo('community', { tab: 'forum', thread: id });
        else if (kind === 'guide') { this.sbSave(now, { guide: { id, from: here } }); location.href = 'guides.html'; } else this.sbGoTo('home', { post: c.key });
      } });
    });
    // requests wait on you, so they come first; then the newest; then your events
    list.sort((x, y) => y.at - x.at);
    list.unshift(...asks);
    list.push(...events);
    list.forEach((x) => { x.isNew = !seen[x.key]; x.hasMore = !!x.more; x.hasLine = !!x.line; });
    const fresh = list.filter((x) => x.isNew).length;
    const unread = this.msgChats(db).unread;   // the number on the meeple counts notifications and new messages together
    const isOpen = !!(this.state || {}).meOpen;
    return {
      list, isEmpty: !list.length, fresh, hasNew: fresh > 0, hasBadge: fresh + unread > 0, count: String(fresh + unread), mode: isOpen ? 'is-open' : '',
      aria: 'Your profile and notifications' + (fresh ? ', ' + fresh + ' new' : '') + (unread ? ', ' + unread + (unread === 1 ? ' new message' : ' new messages') : ''),
      // pressing the meeple always follows its link to the profile
      press: () => { if (isOpen) this.setState({ meOpen: false }); },
      readFrom: (id) => this.sbSave(this.sbLoad(), { noteSeen: mark(list.filter((x) => x.from === id).map((x) => x.key)) }),
      readAll: () => this.sbSave(this.sbLoad(), { noteSeen: mark(list.map((x) => x.key)) }),
    };
  }

  // Events: you can be interested (notifications) or going (notifications and the group chat), never both
  evReply(db, id) {
    return (db.rsvps || {})[id] ? 'going' : (db.interest || {})[id] ? 'interested' : '';
  }

  evSet(id, kind) {
    const db = this.sbLoad();
    const next = this.evReply(db, id) === kind ? '' : kind;   // pressing your answer again takes it back
    this.sbSave(db, { rsvps: Object.assign({}, db.rsvps || {}, { [id]: next === 'going' }), interest: Object.assign({}, db.interest || {}, { [id]: next === 'interested' }) });
  }

  // the two buttons and the count line, the same wherever an event shows
  evAnswer(db, e) {
    const mine = this.evReply(db, e.id);
    const going = mine === 'going', keen = mine === 'interested';
    const n = (e.interested || 0) + (keen ? 1 : 0);
    return {
      goingLine: this.sbNum(e.going + (going ? 1 : 0)) + ' going' + (n ? ' \u00b7 ' + this.sbNum(n) + ' interested' : ''),
      rsvpLabel: going ? 'Going \u2713' : 'Going', rsvpBg: going ? '#E1EFE6' : '#E35D45', rsvpText: going ? '#2E6B48' : '#FFFFFF', pressed: going ? 'true' : 'false',
      rsvpAria: 'Going to ' + e.title, rsvp: () => this.evSet(e.id, 'going'),
      canKeen: e.host !== 'you', keenLabel: keen ? 'Interested \u2713' : 'Interested', keenBg: keen ? '#E1EFE6' : '#FFFFFF', keenText: keen ? '#2E6B48' : '#262033', keenLine: keen ? '#E1EFE6' : '#262033', keenPressed: keen ? 'true' : 'false',
      keenAria: 'Interested in ' + e.title, keen: () => this.evSet(e.id, 'interested'),
    };
  }

  sbIntent(db, intent) {
    return this.sbSave(db, { intent: Object.assign({ ts: Date.now() }, intent) });
  }

  sbTakeIntent(to) {
    const db = this.sbLoad();
    const it = db.intent;
    if (!it || it.to !== to) return null;
    this.sbSave(db, { intent: null });
    if (Date.now() - (it.ts || 0) > 20000) return null;
    return it;
  }

  // bring a card into view once the page has drawn it
  sbReveal(id) {
    setTimeout(() => {
      if (this._sbAlive === false) return;
      let el = null;
      try { el = document.getElementById(id); } catch (e) { el = null; }
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    }, 90);
  }

  componentDidMount() {
    this._sbAlive = true;
    this._sbOnStorage = (e) => { if (!e || e.key === 'sb_state_v2' || e.key === null) this.forceUpdate(); };
    try { window.addEventListener('storage', this._sbOnStorage); } catch (e) { /* no window events here */ }
    if (this.sbArrive) this.sbArrive();
  }

  componentWillUnmount() {
    this._sbAlive = false;
    try { window.removeEventListener('storage', this._sbOnStorage); } catch (e) { /* nothing to remove */ }
  }

  // ───────── Boardgamr shared core: logic (identical on every page) ─────────
  sbNum(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }

  sbDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return v || '';
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (FR) return (Number(m[3]) === 1 ? '1er' : Number(m[3])) + ' ' + names[Number(m[2]) - 1];
    return names[Number(m[2]) - 1] + ' ' + Number(m[3]);
  }

  // The month and the day of a date, for the small square on an event
  sbTile(v) {
    const bits = this.sbDate(v).split(' ');
    return { mon: (FR ? bits[1] : bits[0] || '').toUpperCase(), day: v.slice(-2) };
  }

  sbToday() {
    const d = new Date();
    const p = (n) => (n < 10 ? '0' + n : '' + n);
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  // Stars for a game: the average of every player who ranked it
  // Where a game's score comes from, in a few words
  sbFrom(g) {
    if (!g.isOurs) return 'averaged rating*';
    return g.ranks ? 'from ' + this.sbNum(g.ranks) + (g.ranks === 1 ? ' player rank' : ' player ranks') : 'no player ranks yet';
  }

  sbRating(g) { return !g.isOurs && g.votes ? g.rating.toFixed(1) + '*' : g.ranks ? (Math.round(g.rating * 100) % 10 ? g.rating.toFixed(2) : g.rating.toFixed(1)) : '\u2013'; }

  // One row per scale for the slider graphic. positions: 0 (first pole) to 100 (second pole).
  sbRows(positions, note) {
    return this.sbAxes().map((ax, i) => {
      const raw = positions[i];
      const pos = Math.max(4, Math.min(96, raw));
      const even = Math.abs(raw - 50) < 2;
      const leanA = raw < 50;
      const pole = leanA ? ax.a : ax.b;
      const lean = even ? 'Right down the middle' : Math.round(50 + Math.abs(raw - 50)) + '% ' + pole.label;
      return {
        left: ax.a.label, right: ax.b.label, color: ax.a.color, pos,
        fillLeft: Math.min(pos, 50), fillW: Math.abs(pos - 50),
        leftColor: leanA && !even ? ax.a.text : '#6B6470', rightColor: !leanA && !even ? ax.b.text : '#6B6470',
        leftWeight: leanA && !even ? 700 : 500, rightWeight: !leanA && !even ? 700 : 500,
        lean, caption: lean + (note && note(i, leanA, pole, even) ? ' \u00b7 ' + note(i, leanA, pole, even) : ''),
      };
    });
  }

  // A player type from five scores (-1 to +1): strongest lean names it, second strongest describes it.
  sbType(scores, mine) {
    const axes = this.sbAxes();
    const leans = scores.map((s, i) => ({ i, abs: Math.abs(s), pole: s < 0 ? axes[i].a : axes[i].b }));
    const order = leans.slice().sort((x, y) => (y.abs - x.abs) || (x.i - y.i));
    const strong = order.filter((l) => l.abs >= 0.08);
    const first = strong[0] || null;
    const second = strong[1] || null;
    const who = mine ? 'You lean ' : 'Leans ';
    let name = 'The All-Rounder';
    if (!mine && scores.every((x) => !x)) name = 'The New Player';
    let blurb = name === 'The New Player' ? 'Has not ranked enough games for a player type yet.' : mine ? 'No strong lean yet: you play a bit of everything. Rank a few more games and this will sharpen.' : 'Plays a bit of everything.';
    if (first && second) {
      name = 'The ' + second.pole.adj + ' ' + first.pole.noun;
      blurb = mine ? who + first.pole.label + ' and ' + second.pole.label + ': ' + first.pole.blurb + ', and ' + second.pole.blurb + '.' : who + first.pole.label + ' and ' + second.pole.label + '.';
    } else if (first) {
      name = 'The ' + first.pole.noun;
      blurb = mine ? who + first.pole.label + ': ' + first.pole.blurb + '.' : who + first.pole.label + '.';
    }
    const key = first ? first.pole.key : 'balanced';
    const hue = first ? first.pole : { color: '#6B6470', text: '#262033', bg: '#EFEAF2' };
    const flags = {
      isStrategic: key === 'strategic', isParty: key === 'party', isMulti: key === 'multi', isSolo: key === 'solo', isLong: key === 'long',
      isShort: key === 'short', isBoard: key === 'board', isCard: key === 'card', isCoop: key === 'coop', isComp: key === 'comp', isBalanced: key === 'balanced',
    };
    const chips = strong.slice(0, 3).map((l) => ({ label: l.pole.label, bg: l.pole.bg, text: l.pole.text }));
    return Object.assign({ name, blurb, key, color: hue.color, text: hue.text, bg: hue.bg, chips, chipLine: chips.map((c) => c.label).join(' \u00b7 ') || 'Balanced' }, flags);
  }

  // The signed-in player's type, worked out from the games they have ranked and won.
  sbProfile(db) {
    const starW = { 5: 1, 4: 0.6, 3: 0.15, 2: -0.5, 1: -1 };
    const ranked = db.ranked || [];
    const wins = db.wins || {};
    const tierSize = {};
    const tierSeen = {};
    ranked.forEach((r) => { tierSize[r.stars] = (tierSize[r.stars] || 0) + 1; });
    const sums = [0, 0, 0, 0, 0];
    let total = 0;
    const pulls = [];
    ranked.forEach((r) => {
      const g = this.sbGame(r.name);
      if (!g) return;
      const k = tierSeen[r.stars] || 0;
      tierSeen[r.stars] = k + 1;
      const w = (starW[r.stars] || 0) + 0.15 * (1 - k / tierSize[r.stars]) + 0.12 * Math.min(wins[r.name] || 0, 6);
      total += Math.abs(w);
      g.t.forEach((t, i) => { sums[i] += w * (t - 50) / 50; });
      pulls.push({ name: r.name, w, stars: r.stars, wins: wins[r.name] || 0, color: g.color });
    });
    const scores = sums.map((s) => Math.max(-1, Math.min(1, total ? (s / total) * 1.5 : 0)));
    const positions = scores.map((s) => Math.round(50 + 50 * s));
    const totalWins = Object.keys(wins).reduce((a, k) => a + (wins[k] || 0), 0);
    const influences = pulls.slice().sort((a, b) => b.w - a.w).slice(0, 3).map((p) => ({
      name: p.name, color: p.color, artClass: this.sbArt()[p.name] ? 'sb-art sb-art-' + this.sbArt()[p.name] : '', line: this.sbYour(db, p.name).score + '\u2605' + (p.wins ? ' \u00b7 ' + p.wins + (p.wins === 1 ? ' win' : ' wins') : ''),
    }));
    const basis = ranked.length + (ranked.length === 1 ? ' ranked game' : ' ranked games') + ' and ' + totalWins + (totalWins === 1 ? ' win' : ' wins');
    const typed = this.sbHas(db, 'type');
    const held = typed ? {} : { name: 'The New Player', blurb: db.isGuest ? 'Create a profile to find your player type.' : 'Rank or log ' + this.sbLeft(db, 'type') + ' to unlock your player type.', chips: [], chipLine: 'New player' };
    return Object.assign({}, this.sbType(typed ? scores : [0, 0, 0, 0, 0], true), { scores, positions, rows: this.sbRows(typed ? positions : [50, 50, 50, 50, 50]), basis, influences, rankedCount: ranked.length, isTyped: typed }, held);
  }

  // How well a game fits a player: closeness on each scale, weighted by how strongly the player leans.
  sbMatch(profile, g) {
    let num = 0;
    let den = 0;
    profile.scores.forEach((s, i) => {
      const w = 0.4 + Math.abs(s);
      num += w * Math.abs(profile.positions[i] - g.t[i]) / 100;
      den += w;
    });
    return Math.round(100 * (1 - num / den));
  }

  sbPeerMatch(profile, scores) {
    const d = profile.scores.reduce((a, s, i) => a + Math.abs(s - scores[i]), 0) / 5;
    return Math.max(1, Math.round(100 - 50 * d));
  }


  // Your place in the points: one more than the number of players ahead of you
  sbRankAt(points) { return 1 + this.sbBoard().filter((p) => p.points > points).length; }

  // Overall Boardgamr rank: wins count most, then plays, then games ranked.
  sbStanding(db) {
    const sum = (o) => Object.keys(o || {}).reduce((a, k) => a + (o[k] || 0), 0);
    const wins = sum(db.wins);
    const plays = sum(db.plays) + (db.otherPlays || 0);
    const games = (db.owned || []).length + (db.otherOwned || 0);
    const ranked = (db.ranked || []).length;
    const joined = Math.min(10, (db.referrals || []).filter((r) => r.state === 'joined').length);
    const points = wins * 25 + plays * 5 + ranked * 10 + joined * 50;
    const levels = [[0, 'Rookie'], [400, 'Regular'], [900, 'Contender'], [1500, 'Champion'], [2500, 'Legend']];
    let li = 0;
    levels.forEach((l, i) => { if (points >= l[0]) li = i; });
    const next = levels[li + 1] || null;
    const floor = levels[li][0];
    const rankNum = this.sbRankAt(points);
    return {
      wins, plays, games, ranked, points, level: levels[li][1], hasNext: !!next, nextLevel: next ? next[1] : '',
      toNext: next ? next[0] - points : 0, pct: next ? Math.round(100 * (points - floor) / (next[0] - floor)) : 100,
      rankNum, rankLabel: '#' + this.sbNum(rankNum), pointsLabel: this.sbNum(points) + ' pts',
    };
  }

  sbTable(db, name) {
    const mine = (db.wins || {})[name] || 0;
    const rows = this.sbPeople().friends.map((f) => ({ name: f.short, wins: (f.data.wins || {})[name] || 0 }));
    rows.push({ name: 'You', wins: mine, me: true });
    rows.sort((a, b) => (b.wins - a.wins) || (a.me ? -1 : b.me ? 1 : 0));
    return { rank: rows.findIndex((r) => r.me) + 1, of: rows.length, wins: mine, leader: rows[0].name, leaderWins: rows[0].wins };
  }

  sbYour(db, name) {
    const ranked = db.ranked || [];
    const idx = ranked.findIndex((r) => r.name === name);
    if (idx < 0) return { isRanked: false, line: 'Not ranked yet', stars: 0, pos: 0, tierSize: 0, overall: 0, score: '' };
    const stars = ranked[idx].stars;
    const tier = ranked.filter((r) => r.stars === stars);
    const pos = tier.findIndex((r) => r.name === name) + 1;
    // A whole-star rating plus where the game sits inside that star tier gives a precise score:
    // the best game in a tier scores the full star value, the rest step down toward the tier below.
    const score = (stars - 1 + (tier.length - pos + 1) / tier.length).toFixed(2);
    return { isRanked: true, stars, pos, tierSize: tier.length, overall: idx + 1, score, line: 'You: ' + score + '\u2605' };
  }

  // A logged play's scores, highest first (nothing when none were entered)
  sbScores(p) {
    const g = this.sbGame(p.game);
    if (typeof p.teamScore === 'number') {
      const max = g && g.scoreMax ? g.scoreMax : 0;
      return { has: true, isTeam: true, long: 'Team score ' + p.teamScore + (max ? ' of ' + max : ''), short: p.teamScore + (max ? ' of ' + max : ''), mine: p.teamScore };
    }
    const list = (p.scores || []).filter((x) => x && typeof x.score === 'number').slice().sort((a, b) => b.score - a.score);
    if (!list.length) return { has: false, isTeam: false, long: '', short: '', mine: null };
    const me = list.find((x) => x.name === 'You');
    const guests = p.guests || [];
    const dash = list.some((x) => x.score < 0) ? ', ' : '\u2013';
    return {
      has: true, isTeam: false, mine: me ? me.score : null,
      long: list.map((x) => (x.name === 'You' ? L('You') : x.name) + (guests.indexOf(x.name) >= 0 ? ' (guest)' : '') + ' ' + x.score).join(' \u00b7 '),
      short: list.map((x) => x.score).join(dash),
    };
  }

  // The five best scores for a game: from everyone, and from you and your friends
  sbHighScores(db, g) {
    if (!g.scoreKind) return { has: false, boards: [] };
    const team = g.scoreKind === 'team';
    const people = this.sbPeople();
    const label = (n) => (team ? n + '\u2019s table' : n);
    const of = (p) => ({ name: label(p.name), score: (p.data.best || {})[g.name], me: false });
    const has = (r) => typeof r.score === 'number';
    let best;
    (db.log || []).filter((p) => p.game === g.name).forEach((p) => { const v = this.sbScores(p).mine; if (typeof v === 'number' && (best === undefined || v > best)) best = v; });
    const you = best === undefined ? [] : [{ name: team ? 'Your table' : 'You', score: best, me: true }];
    const everyone = people.all.map(of).filter(has).concat(you);
    if (!everyone.length) return { has: false, boards: [] };
    const board = (title, list) => {
      const all = list.slice().sort((a, b) => (b.score - a.score) || (a.me ? -1 : b.me ? 1 : 0));
      const rows = all.slice(0, 5).map((r) => ({ place: String(all.findIndex((x) => x.score === r.score) + 1), name: r.name, score: String(r.score), bg: r.me ? '#F6DAD3' : 'transparent', weight: r.me ? 700 : 500 }));
      const mine = all.find((r) => r.me);
      const at = all.indexOf(mine);
      let note = 'Log a score to get on the board.';
      if (mine && at < 5) note = 'You are #' + (all.findIndex((x) => x.score === mine.score) + 1) + ' here.';
      else if (mine) { const gap = all[4].score - mine.score; note = 'Your best is ' + mine.score + ', ' + gap + (gap === 1 ? ' point' : ' points') + ' off the top five.'; }
      return { title, rows, note };
    };
    return { has: true, boards: [board('All of Boardgamr', everyone), board('Among friends', people.friends.map(of).filter(has).concat(you))] };
  }

  // ───────── Illustrated boxes: every game without an approved photo gets its own drawn box ─────────
  // All original artwork. The motif follows the game's name or theme, the color its closest player type.
  sbArtClass(g) {
    if (!g || !g.name) return '';
    if (g.art) return 'sb-art-' + g.art;
    if (typeof window === 'undefined' || typeof document === 'undefined') return '';
    const made = window.__sbBoxes || (window.__sbBoxes = {});
    const key = g.name + '|' + g.color;
    if (made[key]) return made[key];
    let el = document.getElementById('sb-boxes');
    if (!el) { el = document.createElement('style'); el.id = 'sb-boxes'; document.head.appendChild(el); }
    const cls = 'sb-box-' + this.sbHash(key).toString(36);
    const url = 'data:image/svg+xml,' + encodeURIComponent(this.sbBoxArt(g)).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27');
    try { el.sheet.insertRule('.' + cls + '{background-image:url("' + url + '")}', el.sheet.cssRules.length); } catch (e) { return ''; }
    made[key] = cls;
    return cls;
  }

  sbHash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
    return h >>> 0;
  }

  // Which picture suits the game: words in its name first, then its theme
  sbMotif(g) {
    const words = [
      ['space', /\b(space|star|stars|galax\w*|planet\w*|moon|mars|cosmic|astro\w*|orbit\w*|alien\w*|nebula|solar|lunar|universe|rocket\w*)\b/], ['flame', /\b(dragon\w*|fire|flame\w*|inferno|volcano|phoenix|burning|hell)\b/],
      ['ship', /\b(sea|seas|ocean\w*|pirate\w*|ship|ships|sail\w*|island\w*|harbou?r|port|armada|naval|navy|viking\w*|atlantis|captain|voyage\w*|fleet|submarine)\b/], ['ghost', /\b(ghost\w*|haunt\w*|zombie\w*|dead|undead|vampire\w*|cthulhu|horror|nightmare|witch\w*|monster\w*|spirit\w*|halloween|dracula|arkham)\b/],
      ['tree', /\b(forest\w*|tree|trees|wood\w*|jungle|grove|leaf|leaves|nature|park|parks)\b/], ['flower', /\b(garden\w*|flower\w*|rose\w*|bloom\w*|lotus|tulip\w*|blossom\w*|spring|herb\w*)\b/], ['mountain', /\b(mountain\w*|summit|peak\w*|everest|alpine|k2|canyon|cave\w*|mine|mines|miner\w*|dwar\w*|valley)\b/],
      ['snow', /\b(snow\w*|ice|winter|frost\w*|arctic|antarctic\w*|polar|christmas|santa)\b/], ['pyramid', /\b(egypt\w*|pyramid\w*|pharaoh\w*|nile|desert|cairo|maya\w*|aztec\w*|inca|sphinx|ra)\b/], ['crown', /\b(king\w*|queen\w*|crown\w*|royal\w*|throne\w*|emperor\w*|empire\w*|prince\w*|dynasty|lord\w*|noble\w*)\b/],
      ['castle', /\b(castle\w*|knight\w*|dungeon\w*|fortress|tower\w*|medieval|camelot|siege|keep|citadel\w*|quest\w*)\b/], ['fish', /\b(fish\w*|shark\w*|whale\w*|coral|reef|aqua\w*|salmon|octopus|river\w*|lake)\b/], ['bird', /\b(bird\w*|duck\w*|owl\w*|penguin\w*|chicken\w*|eagle\w*|crow|raven\w*|parrot\w*|flamingo\w*|goose)\b/],
      ['paw', /\b(cat|cats|dog|dogs|kitten\w*|puppy|animal\w*|zoo\w*|bear\w*|wolf|wolves|fox\w*|lion\w*|tiger\w*|rabbit\w*|bunny|mouse|mice|sheep|cow\w*|pig|pigs|monkey\w*|elephant\w*|horse\w*|camel\w*|safari|dinosaur\w*|frog\w*|ape\w*)\b/], ['train', /\b(train\w*|rail\w*|express|locomotive\w*|station)\b|^18\d\d\b|\b18xx\b/],
      ['wheel', /\b(car|cars|race\w*|racing|rally\w*|formula|grand prix|motor\w*|truck\w*|bike\w*|road\w*|traffic|taxi\w*|route\w*)\b/], ['trophy', /\b(football|soccer|baseball|basketball|golf|hockey|tennis|sport\w*|champion\w*|olymp\w*|league|cup)\b/], ['glass', /\b(murder\w*|myster\w*|detective\w*|sherlock|crime\w*|clue\w*|secret\w*|spy|spies|escape|exit|unlock\w*|case\w*|investigat\w*)\b/],
      ['mug', /\b(coffee|tea|beer|brew\w*|wine\w*|pub|tavern\w*|kitchen\w*|cook\w*|chef\w*|food|pizza|sushi|burger\w*|restaurant\w*|cake\w*|chocolate|soup)\b/], ['gem', /\b(gem|gems|jewel\w*|diamond\w*|treasure\w*|crystal\w*|emerald\w*|ruby|gold\w*|jade)\b/], ['robot', /\b(robot\w*|robo\w*|android\w*|mech\w*|cyber\w*|machine\w*|bot|bots)\b/],
      ['heart', /\b(love\w*|heart\w*|kiss\w*|wedding|romance|date)\b/], ['swords', /\b(war\w*|battle\w*|combat|army|armies|soldier\w*|conquest\w*|samurai|ninja\w*|gladiator\w*|duel\w*|front|d-day|waterloo|gettysburg|napoleon\w*|fight\w*|arena|attack|commando\w*)\b/], ['city', /\b(city|cities|town\w*|village\w*|metro\w*|street\w*|paris|london|new york|tokyo|berlin|venice|rome|manhattan|skyline|suburb\w*|build\w*)\b/],
      ['dice', /\b(dice|die|yahtzee|roll\w*)\b/], ['cards', /\b(card|cards|poker|rummy|solitaire|trick\w*|deck|bridge)\b/], ['tiles', /\b(word\w*|letter\w*|tile\w*|spell\w*|crossword|domino\w*|mahjong)\b/], ['bubble', /\b(quiz|trivia\w*|question\w*|talk\w*|say|charades|guess\w*)\b/],
    ];
    const tags = { Abstract: 'abstract', Adventure: 'compass', Animals: 'paw', Bluffing: 'mask', 'Board game': 'pawn', 'Card game': 'cards', 'City-building': 'city', Civilization: 'temple', Deduction: 'glass', Dexterity: 'blocks', Dice: 'dice', Economic: 'coins', Exploration: 'ship', Fantasy: 'castle', Farming: 'wheat', Horror: 'ghost', Kids: 'balloon', Memory: 'pairs', Miniatures: 'shield', Negotiation: 'bubble', Party: 'party', Puzzle: 'puzzle', Racing: 'wheel', 'Real-time': 'timer', 'Sci-fi': 'space', Sports: 'trophy', Trains: 'train', Trivia: 'bubble', Wargame: 'swords', Word: 'tiles' };
    const name = g.name.normalize ? g.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : g.name.toLowerCase();
    const hit = words.find((w) => w[1].test(name));
    if (hit) return hit[0];
    const own = (g.tags || [g.rawTag || g.tag]).map((t) => tags[t]).filter(Boolean);
    return own.find((m) => m !== 'pawn' && m !== 'cards') || own[0] || 'pawn';
  }

  // Each motif is drawn around 0,0, about 80 across. L light, D dark, A accent
  sbMotifArt(kind, L, D, A) {
    const p = (d, f, x) => '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>';
    const c = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>';
    const r = (x, y, w, h, f, o, x2) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o || 0) + '" fill="' + f + '"' + (x2 || '') + '/>';
    const ln = (d, s, w) => '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
    const turn = (a, s) => '<g transform="rotate(' + a + ')">' + s + '</g>';
    const star = (x, y, k, f) => '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0-10L2.9-3.6 9.500-3 4.500 1.600 6 8.200 0 4.700-6 8.200-4.500 1.600-9.500-3-2.900-3.600z" fill="' + f + '"/>';
    const many = (n, f) => Array.from({ length: n }, (v, i) => f(i)).join('');
    const art = {
      space: () => c(0, 0, 25, A) + p('M-22-11A25 25 0 0 1 9-23C2-12-10-8-22-11z', L, ' opacity="0.55"') + '<ellipse cx="0" cy="2" rx="42" ry="10" fill="none" stroke="' + L + '" stroke-width="5" transform="rotate(-18)"/>' + p('M-24-6A25 25 0 0 1 24-8L22 0C8 2-10 8-23 9z', A) + star(-32, -28, 0.8, L) + star(32, 28, 0.9, L) + c(30, -32, 3, L) + c(-30, 30, 2.500, L),
      flame: () => p('M2-42C10-24 30-14 28 12 27 30 14 40 0 40S-28 30-28 12C-28-2-18-8-16-22-8-18-6-12-5-6 2-16 4-28 2-42z', A) + p('M1-8C6 2 15 8 14 20 13 30 7 35 0 35S-14 30-14 20C-14 12-8 8-6 2-3 4-2 7-1 9 2 4 2-2 1-8z', L),
      ship: () => p('M-3-40V14H-32C-28-8-18-28-3-40z', L) + p('M4-32C20-20 28-4 30 14H4z', A) + p('M-40 20H40C36 34 28 38 18 38H-18C-28 38-36 34-40 20z', D) + ln('M-42 44q7-6 14 0t14 0 14 0 14 0 14 0 14 0', L, 3.500),
      ghost: () => p('M-28 38V-8A28 30 0 0 1 28-8V38L18.500 28 9.500 38 0 28-9.500 38-18.500 28z', L) + c(-10, -8, 5.500, D) + c(10, -8, 5.500, D) + '<ellipse cx="0" cy="9" rx="5.500" ry="8" fill="' + D + '"/>' + star(-36, -30, 0.7, A) + star(36, -24, 0.9, A),
      tree: () => r(-5, 16, 10, 26, D) + p('M0-42L26-8H-26z', A) + p('M0-26L32 10H-32z', L) + p('M0-8L38 28H-38z', A),
      flower: () => ln('M0 8V42M0 32C-14 32-18 24-18 18M0 36C12 36 17 30 17 24', D, 5) + many(6, (i) => '<ellipse cx="0" cy="-20" rx="10" ry="16" fill="' + (i % 2 ? L : A) + '" transform="translate(0 -8) rotate(' + i * 60 + ')"/>') + c(0, -8, 9, D),
      mountain: () => p('M-44 36L-12-30 8 8 18-8 44 36z', D) + p('M-12-30L-23-7-15-12-10-5-4-13z', L) + p('M18-8L10 6 17 4 22 8 26 6z', L) + c(27, -28, 9, A),
      snow: () => many(6, (i) => turn(i * 60, ln('M0 0V-38M0-26L-9-34M0-26L9-34M0-14L-7-20M0-14L7-20', i % 2 ? A : L, 5))) + c(0, 0, 6, L),
      pyramid: () => c(24, -26, 11, A) + p('M-8-28L32 34H-44z', L) + p('M-8-28L32 34H6z', D, ' opacity="0.55"') + ln('M-19-10H-1M-29 6H-1M-37 20H3', D, 2.500),
      crown: () => p('M-36 26L-40-18-18 2 0-32 18 2 40-18 36 26z', A) + r(-36, 28, 72, 10, L, 2) + c(-40, -20, 5, L) + c(0, -34, 6, L) + c(40, -20, 5, L) + c(0, 12, 6, D) + c(-19, 14, 4, D) + c(19, 14, 4, D),
      castle: () => p('M-38 40V-14H-32V-20H-26V-14H-20V-20H-14V-2H14V-20H20V-14H26V-20H32V-14H38V40z', L) + p('M-12-2V-30H-6V-36H-2V-30H2V-36H6V-30H12V-2z', L) + p('M-9 40V22A9 9 0 0 1 9 22V40z', D) + r(-28, 0, 6, 12, D, 3) + r(22, 0, 6, 12, D, 3) + p('M0-36V-50L16-44 0-38z', A),
      fish: () => p('M-34 0C-20-24 12-26 28 0 12 26-20 24-34 0z', A) + p('M22 0L44-20V20z', L) + ln('M-8-16C0-6 0 6-8 16', L, 4) + c(-20, -4, 4.500, D) + c(-40, -22, 4, L) + c(-34, -34, 3, L),
      bird: () => p('M-30 4C-30-22-8-34 8-24 14-32 26-32 30-22L42-16 30-12C30 14 14 30-8 30L-40 26C-32 22-30 14-30 4z', L) + p('M-22 4C-10-8 8-6 12 6 6 20-12 22-22 4z', A) + c(20, -20, 3.500, D) + ln('M-8 30V42M4 28V42', D, 4),
      paw: () => p('M0 2C16 2 28 16 24 28 20 38 10 32 0 32S-20 38-24 28C-28 16-16 2 0 2z', L) + '<ellipse cx="-29" cy="-4" rx="8.500" ry="12" fill="' + L + '" transform="rotate(-24 -29 -4)"/><ellipse cx="29" cy="-4" rx="8.500" ry="12" fill="' + L + '" transform="rotate(24 29 -4)"/><ellipse cx="-11" cy="-22" rx="9" ry="13" fill="' + L + '"/><ellipse cx="11" cy="-22" rx="9" ry="13" fill="' + L + '"/>' + p('M0 10C8 10 15 18 12 24 9 28 5 26 0 26S-9 28-12 24C-15 18-8 10 0 10z', A),
      train: () => r(-34, -26, 26, 40, A, 3) + r(-28, -20, 14, 13, L, 2) + r(-10, -10, 42, 24, L, 6) + p('M14-10L10-30H28L24-10z', D) + p('M32 14H42L34 2z', D) + c(-22, 24, 12, D) + c(6, 27, 9, D) + c(27, 27, 9, D) + c(-22, 24, 4, L) + c(6, 27, 3, L) + c(27, 27, 3, L) + c(30, -40, 5, L) + c(40, -46, 4, L),
      wheel: () => c(0, 0, 38, D) + c(0, 0, 26, L) + many(5, (i) => turn(i * 72, p('M-4-24H4L2.500-6H-2.500z', A))) + c(0, 0, 8, D) + many(12, (i) => turn(i * 30, r(-2, -38, 4, 6, A))),
      trophy: () => ln('M-22-24H-36C-36-6-28 2-18 4M22-24H36C36-6 28 2 18 4', L, 6) + p('M-24-36H24V-14C24 6 12 14 0 14S-24 6-24-14z', A) + r(-5, 12, 10, 14, A) + r(-20, 26, 40, 12, D, 2) + star(0, -14, 1.200, L),
      glass: () => ln('M17 17L36 38', D, 11) + c(-6, -8, 29, D) + c(-6, -8, 22, L) + ln('M-14-16C-14-26 4-26 4-15 4-8-5-8-5-1', A, 6) + c(-5, 7, 3.500, A),
      mug: () => ln('M20-8H32C40-8 40 18 32 18H20', L, 7) + p('M-30-16H22V26C22 34 16 38 10 38H-18C-24 38-30 34-30 26z', L) + r(-30, -16, 52, 11, A) + ln('M-16-24C-22-32-10-36-16-44M4-24C-2-32 10-36 4-44', L, 4),
      gem: () => p('M-22-28H22L40-6 0 38-40-6z', A) + p('M-22-28L-14-6H-40zM22-28L14-6H40z', L, ' opacity="0.75"') + p('M-14-6H14L0 38z', L, ' opacity="0.45"') + ln('M-40-6H40', D, 2) + star(34, -34, 0.8, L),
      robot: () => ln('M0-28V-40', D, 4) + c(0, -41, 5, A) + r(-28, -28, 56, 42, L, 8) + c(-12, -8, 7, D) + c(12, -8, 7, D) + c(-12, -8, 3, A) + c(12, -8, 3, A) + r(-14, 4, 28, 4, D, 2) + r(-20, 18, 40, 22, A, 4) + r(-34, 20, 10, 16, D, 4) + r(24, 20, 10, 16, D, 4),
      heart: () => p('M0 36C-44 6-40-32-16-32-6-32 0-24 0-18 0-24 6-32 16-32 40-32 44 6 0 36z', A) + p('M-26-10C-26-20-20-24-14-24', 'none', ' stroke="' + L + '" stroke-width="6" stroke-linecap="round"') + c(34, -34, 5, L) + c(-38, 26, 4, L),
      swords: () => [45, -45].map((a, i) => turn(a, p('M-5-44L0-52 5-44V18H-5z', i ? L : A) + r(-14, 18, 28, 6, D, 2) + r(-3.500, 24, 7, 14, D, 2) + c(0, 41, 5, i ? L : A))).join(''),
      city: () => r(-42, -4, 20, 44, A) + r(-24, -34, 22, 74, L) + r(0, -14, 18, 54, D) + r(16, -26, 24, 66, A) + many(5, (i) => r(-19, -27 + i * 12, 4.500, 6, D) + r(-11, -27 + i * 12, 4.500, 6, D)) + many(4, (i) => r(21, -18 + i * 13, 5, 6, L) + r(30, -18 + i * 13, 5, 6, L)) + many(3, (i) => r(6, -6 + i * 13, 6, 6, A)),
      dice: () => '<g transform="translate(-13 9) rotate(-14)">' + r(-24, -24, 48, 48, L, 9) + c(-12, -12, 4.500, D) + c(12, -12, 4.500, D) + c(0, 0, 4.500, D) + c(-12, 12, 4.500, D) + c(12, 12, 4.500, D) + '</g><g transform="translate(23 -20) rotate(18)">' + r(-16, -16, 32, 32, A, 6) + c(-7, -7, 3.500, D) + c(0, 0, 3.500, D) + c(7, 7, 3.500, D) + '</g>',
      cards: () => '<g transform="translate(0 26)">' + turn(-24, r(-17, -62, 34, 50, A, 4)) + turn(24, r(-17, -62, 34, 50, D, 4)) + r(-18, -66, 36, 54, L, 4) + '</g>' + p('M0 6C-16-6-14-22-6-22-2-22 0-19 0-16 0-19 2-22 6-22 14-22 16-6 0 6z', A),
      tiles: () => [[-20, -16, 'A', -7], [20, -18, 'B', 6], [-18, 21, 'C', 5], [21, 19, 'D', -5]].map((t, i) => '<g transform="translate(' + t[0] + ' ' + t[1] + ') rotate(' + t[3] + ')">' + r(-17, -17, 34, 34, i % 3 ? L : A, 5) + '<text y="8" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="23" fill="' + D + '">' + t[2] + '</text></g>').join(''),
      bubble: () => p('M-40-32H18V6H-14L-28 20V6H-40z', L) + p('M-10 12H24V-14H42V28H32V42L18 28H-10z', A) + ln('M-18-19C-18-27-4-27-4-19-4-14-11-14-11-9', D, 4.500) + c(-11, -2, 2.800, D),
      abstract: () => c(-16, -16, 20, L) + r(2, -36, 34, 34, A) + p('M-36 38L-16 4 4 38z', A) + c(20, 20, 17, D) + c(20, 20, 8, L),
      compass: () => c(0, 0, 39, L) + c(0, 0, 32, D) + p('M0-28L8 0H-8z', A) + p('M0 28L8 0H-8z', L) + c(0, 0, 4, D) + many(4, (i) => turn(i * 90 + 45, r(-1.500, -29, 3, 7, L))),
      mask: () => p('M-42-18C-24-28-10-20 0-14 10-20 24-28 42-18 42 8 30 22 14 18 6 16 4 8 0 8S-6 16-14 18C-30 22-42 8-42-18z', L) + p('M-30-6C-22-14-12-10-8-2-14 6-26 6-30-6zM30-6C22-14 12-10 8-2 14 6 26 6 30-6z', D) + ln('M-42-18C-46 0-44 20-38 38M42-18C46 0 44 20 38 38', A, 4),
      pawn: () => c(0, -23, 15, L) + p('M-11-12H11C11 6 18 14 22 26H-22C-18 14-11 6-11-12z', L) + r(-28, 26, 56, 12, A, 4) + r(-15, -13, 30, 6, A, 3),
      temple: () => p('M0-38L42-14H-42z', A) + r(-38, -12, 76, 7, L) + many(4, (i) => r(-34 + i * 20, -3, 9, 30, L)) + r(-40, 29, 80, 9, A),
      blocks: () => r(-34, 14, 24, 24, A, 2) + r(-6, 14, 24, 24, L, 2) + r(-22, -12, 24, 24, D, 2) + '<g transform="rotate(12 12 -24)">' + r(2, -38, 24, 24, A, 2) + '</g>' + r(22, 14, 16, 24, D, 2),
      coins: () => [[-18, 30], [-18, 20], [-18, 10], [20, 30], [20, 20], [20, 10], [20, 0], [20, -10]].map((q, i) => '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="19" ry="8" fill="' + (i % 2 ? L : A) + '" stroke="' + D + '" stroke-width="2"/>').join('') + c(-16, -20, 17, A) + c(-16, -20, 11, L) + star(-16, -20, 0.8, D),
      wheat: () => [-22, 0, 22].map((x, i) => '<g transform="rotate(' + x * 0.7 + ' 0 40)">' + ln('M0 42V-20', D, 4) + many(4, (k) => '<ellipse cx="-8" cy="' + (-22 + k * 12) + '" rx="5" ry="9" fill="' + (i === 1 ? L : A) + '" transform="rotate(-28 -8 ' + (-22 + k * 12) + ')"/><ellipse cx="8" cy="' + (-22 + k * 12) + '" rx="5" ry="9" fill="' + (i === 1 ? L : A) + '" transform="rotate(28 8 ' + (-22 + k * 12) + ')"/>') + '<ellipse cx="0" cy="-34" rx="5" ry="10" fill="' + (i === 1 ? L : A) + '"/></g>').join(''),
      balloon: () => ln('M-16 8C-14 24-4 28 0 42M18 2C16 22 4 28 0 42', D, 2.500) + '<ellipse cx="-17" cy="-10" rx="17" ry="21" fill="' + L + '"/><ellipse cx="19" cy="-17" rx="17" ry="21" fill="' + A + '"/>' + ln('M-24-18C-23-23-20-25-17-26M12-25C13-30 16-32 19-33', '#FFFFFF', 3.500),
      pairs: () => r(-40, -26, 34, 50, L, 5) + r(6, -26, 34, 50, L, 5) + star(-23, -1, 1.400, A) + star(23, -1, 1.400, A) + ln('M-6 34H6', D, 4),
      shield: () => p('M0-40L34-28V-2C34 20 18 34 0 42-18 34-34 20-34-2V-28z', L) + p('M0-31V32C-14 25-26 14-26-3V-22z', A) + star(0, 0, 1.800, D),
      party: () => p('M-30 38L-10-8 18 18z', A) + ln('M-22 20L-4 30M-16 6L8 23', L, 5) + ln('M2-12C0-24 10-26 8-38M20 8C30 10 32 0 42 2M14-6L30-24', L, 4) + c(-20, -26, 4, L) + c(36, -36, 4, A) + c(38, 20, 4, L) + star(-34, -8, 0.7, L) + star(24, 34, 0.7, A),
      puzzle: () => p('M-34-22H-10C-16-38 12-38 6-22H30V0C46-6 46 22 30 16V38H-34V16C-18 22-18-6-34 0z', L) + c(-2, 10, 7, A),
      timer: () => r(-26, -42, 52, 9, D, 3) + r(-26, 33, 52, 9, D, 3) + p('M-20-33H20C20-12 6-8 6 0S20 12 20 33H-20C-20 12-6 8-6 0S-20-12-20-33z', L) + p('M-13-18H13C10-9 3-6 0 0-3-6-10-9-13-18zM-16 33C-14 20-4 18 0 12 4 18 14 20 16 33z', A),
    };
    return (art[kind] || art.pawn)();
  }

  sbBoxArt(g) {
    const n = this.sbHash(g.name);
    const pick = (list, by) => list[Math.floor(n / by) % list.length];
    const kind = this.sbMotif(g);
    const shades = {
      '#4D7EA8': ['#2F5C86', '#4D7EA8', '#27496D', '#3B7C99'], '#4C8B67': ['#2F6B4A', '#4C8B67', '#2C5C55', '#5E8A3E'], '#C98A1E': ['#C98A1E', '#B5651D', '#D79A2B', '#A9741A'],
      '#9C6B45': ['#7F5233', '#9C6B45', '#6C4A5E', '#A0522D'], '#E35D45': ['#E35D45', '#C2452F', '#B23A5A', '#D9703A'],
    };
    const base = kind === 'space' || kind === 'ghost' ? pick(['#262B52', '#3A2A5C', '#1F3F57', '#4A2545'], 3) : pick(shades[g.color] || ['#4D6A8A', '#7A5C86', '#3F7770', '#8A5A3C'], 3);
    const L = '#FFF4E2';
    const D = '#262033';
    const warm = base === '#C98A1E' || base === '#D79A2B' || base === '#A9741A' || base === '#B5651D' || base === '#D9703A' || base === '#E35D45';
    const A = pick(warm ? ['#F9D77E', '#8ED1C6', '#A8D4F0'] : ['#F3C04B', '#F08A5D', '#8ED1C6', '#F6A6B2'], 17);
    const isCard = g.format === 'Cards';
    const wide = !isCard && Math.floor(n / 7) % 3 !== 0;
    const w = isCard ? 112 : wide ? 152 : 128;
    const h = isCard ? 164 : wide ? 152 : 168;
    const deep = isCard ? 12 : 16;
    const x0 = (200 - w - deep) / 2 + deep;
    const y0 = 194 - h;
    const cx = w / 2;
    const shade = (t, o) => '<rect width="' + w + '" height="' + h + '" fill="' + t + '" opacity="' + o + '"/>';
    // the title, wrapped and sized to fit its band
    let title = g.name.length > 46 ? g.name.replace(/\s*[:\u2013(].*$/, '') : g.name;
    if (title.length > 46) title = title.slice(0, 44).replace(/\s+\S*$/, '') + '\u2026';
    const caps = (title.match(/[A-Z\u00c0-\u00de0-9]/g) || []).length / title.length;
    const wrap = (size) => {
      const max = (w - 16) / (size * (caps > 0.5 ? 0.78 : 0.6));
      const lines = [''];
      title.split(/\s+/).forEach((t) => { const now = lines[lines.length - 1]; if (now && (now + ' ' + t).length > max) lines.push(t); else lines[lines.length - 1] = now ? now + ' ' + t : t; });
      return { lines, ok: lines.length * size * 1.1 <= 46 && lines.every((l) => l.length <= max) };
    };
    let size = 26;
    let set = wrap(size);
    while (!set.ok && size > 9) { size -= 1; set = wrap(size); }
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u001f]/g, '');
    const band = set.lines.length * size * 1.1 + 14;
    const low = Math.floor(n / 5) % 2 === 0;
    const bandY = low ? h - band - 8 : 8;
    const my = low ? (h - band - 8) / 2 : band + 8 + (h - band - 8) / 2;
    const face = pick([['Georgia,serif', 700], ['Arial,Helvetica,sans-serif', 800], ['Georgia,serif', 700], ['Trebuchet MS,Arial,sans-serif', 700]], 29);
    const scene = kind === 'space' || kind === 'ghost' || kind === 'snow' ? 3 : Math.floor(n / 11) % 6;
    const back = [
      () => Array.from({ length: 12 }, (v, i) => '<path d="M' + cx + ' ' + my + 'L' + (cx + 240 * Math.cos(i * Math.PI / 6)) .toFixed(0) + ' ' + (my + 240 * Math.sin(i * Math.PI / 6)).toFixed(0) + 'L' + (cx + 240 * Math.cos((i + 0.5) * Math.PI / 6)).toFixed(0) + ' ' + (my + 240 * Math.sin((i + 0.5) * Math.PI / 6)).toFixed(0) + 'z" fill="#FFFFFF" opacity="0.12"/>').join(''),
      () => '<circle cx="' + cx + '" cy="' + my + '" r="50" fill="#FFFFFF" opacity="0.16"/><path d="M0 ' + (my + 24) + 'Q' + w * 0.3 + ' ' + (my + 2) + ' ' + w * 0.55 + ' ' + (my + 26) + 'T' + w + ' ' + (my + 18) + 'V' + h + 'H0z" fill="' + D + '" opacity="0.22"/>',
      () => Array.from({ length: 9 }, (v, i) => '<path d="M' + (i * 36 - 160) + ' ' + h + 'l' + h + ' -' + h + 'h18l-' + h + ' ' + h + 'z" fill="#FFFFFF" opacity="0.1"/>').join(''),
      () => Array.from({ length: 22 }, (v, i) => '<circle cx="' + (this.sbHash(g.name + i) % w) + '" cy="' + (this.sbHash(i + g.name) % h) + '" r="' + (1 + (i % 3) * 0.8) + '" fill="#FFFFFF" opacity="0.55"/>').join(''),
      () => [74, 56, 38].map((q, i) => '<circle cx="' + cx + '" cy="' + my + '" r="' + q + '" fill="' + (i % 2 ? base : '#FFFFFF') + '" opacity="' + (i % 2 ? 1 : 0.16) + '"/>').join(''),
      () => Array.from({ length: 24 }, (v, i) => { const s = w / 6; const row = Math.floor(i / 6); return (i + row) % 2 ? '<rect x="' + ((i % 6) * s).toFixed(1) + '" y="' + (my + row * s - 8).toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" fill="' + D + '" opacity="0.18"/>' : ''; }).join(''),
    ][scene]();
    const room = Math.min(w - 22, h - band - 26);
    const k = (room / 96).toFixed(2);
    const onLight = Math.floor(n / 13) % 2 === 0;
    const top = bandY + 7 + size * 0.86;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><clipPath id="f"><rect width="' + w + '" height="' + h + '" rx="2"/></clipPath></defs>'
      + '<path d="M' + (x0 - deep) + ' ' + (y0 + 9) + 'L' + (x0 + 1) + ' ' + y0 + 'V' + (y0 + h) + 'L' + (x0 - deep) + ' ' + (y0 + h - 9) + 'z" fill="' + base + '"/><path d="M' + (x0 - deep) + ' ' + (y0 + 9) + 'L' + (x0 + 1) + ' ' + y0 + 'V' + (y0 + h) + 'L' + (x0 - deep) + ' ' + (y0 + h - 9) + 'z" fill="' + D + '" opacity="0.38"/>'
      + '<g transform="translate(' + x0 + ' ' + y0 + ')"><g clip-path="url(#f)">' + shade(base, 1) + back + '<g transform="translate(' + cx + ' ' + my.toFixed(1) + ') scale(' + k + ')">' + this.sbMotifArt(kind, L, D, A) + '</g>'
      + '<rect y="' + bandY.toFixed(1) + '" width="' + w + '" height="' + band.toFixed(1) + '" fill="' + (onLight ? L : D) + '"/>'
      + '<text text-anchor="middle" font-family="' + face[0] + '" font-weight="' + face[1] + '" font-size="' + size + '" fill="' + (onLight ? D : L) + '">' + set.lines.map((t, i) => '<tspan x="' + cx + '" y="' + (top + i * size * 1.1).toFixed(1) + '">' + esc(t) + '</tspan>').join('') + '</text>'
      + '<rect width="3" height="' + h + '" fill="#FFFFFF" opacity="0.25"/></g></g></svg>';
  }

  // The picture for a game: the approved box photo when there is one, otherwise its own illustrated box
  // Games with a picture of the real side of their box. Any other game shows a side made from its own cover
  // A shelf for visitors to look at: the three games most players have ranked, or three well-known ones until enough have
  sbSample() {
    const seen = BG.world.ratings || {};
    const busy = Object.keys(seen).filter((n) => seen[n].n >= 3 && this.sbGame(n)).sort((a, b) => seen[b].n - seen[a].n || seen[b].r - seen[a].r || (a < b ? -1 : 1));
    const names = busy.concat(['Catan', 'Ticket to Ride', 'Wingspan']).filter((n, i, l) => l.indexOf(n) === i).slice(0, 3);
    return {
      names: names.map(L).join(', '), note: (busy.length >= 3 ? 'These are the three games most players have ranked on Boardgamr.' : 'These are three popular games to show you the idea.') + ' Create an account to start a shelf of your own.',
      games: names.map((name, i) => {
        const g = this.sbGame(name);
        const has = this.sbHasSide(g);
        return { name, title: has ? '' : name, side: has ? 'sb-side-has sb-side-' + g.art : '', color: g.color || '#6B6470', tilt: [-2.5, 1.5, -1.5][i], artClass: this.sbArtClass(g), line: g.votes ? '\u2605 ' + this.sbRating(g) : 'Not ranked yet', open: () => this.sbSave(this.sbLoad(), { page: { game: name, from: this._sbHere } }) };
      }),
    };
  }

  sbHasSide(g) {
    return !!(g && g.art) && ' 7-wonders 7-wonders-duel a-feast-for-odin abyss agricola akropolis alchemists alien-frontiers apiary arcadia-quest architects-of-the-west-kingdom arkham-horror-the-card-game azul azul-stained-glass-of-sintra azul-summer-pavilion bananagrams barenpark barrage bohnanza brass-birmingham brass-lancashire captain-sonar carcassonne carcassonne-hunters-and-gatherers cartographers cascadia castle-combo castles-of-mad-king-ludwig catan caverna-the-cave-farmers century-golem-edition century-spice-road challengers charterstone citadels clank-in-space-a-deck-building-adventure cockroach-poker codenames codenames-duet codenames-pictures coimbra colt-express concept cosmic-encounter cyclades daybreak dead-of-winter-a-crossroads-game decrypto descent-journeys-in-the-dark-second-edition dice-forge dixit dune-imperium dune-imperium-uprising dungeon-lords dungeon-petz el-grande elder-sign eldritch-horror everdell everdell-farshore evolution exit-the-game-the-abandoned-cabin exploding-kittens fallout faraway finspan flip-7 fog-of-love for-sale forbidden-desert forbidden-island forest-shuffle formula-d friday galaxy-trucker ghost-stories gizmos gloomhaven gloomhaven-jaws-of-the-lion great-western-trail hanamikoji harmonies heat-pedal-to-the-metal high-society jaipur jamaica jungle-speed just-one kingsburg le-havre letters-from-whitechapel lost-cities lost-ruins-of-arnak love-letter mansions-of-madness-second-edition marvel-champions-the-card-game mascarade memoir-44 merchants-marauders mice-and-mystics mille-bornes modern-art monopoly munchkin mysterium nemesis on-mars one-night-ultimate-werewolf paladins-of-the-west-kingdom pandemic pandemic-iberia pandemic-legacy-season-1 pandemic-legacy-season-2 pandemic-the-cure parks patchwork raiders-of-the-north-sea rank res-arcana rising-sun rivals-for-catan roll-player root saboteur santorini scythe sea-salt-paper seasons seti-search-for-extraterrestrial-intelligence sheriff-of-nottingham skip-bo skull sky-team small-world small-world-underground space-alert spirit-island splendor splendor-duel spot-it star-wars-imperial-assault star-wars-outer-rim star-wars-rebellion star-wars-x-wing-miniatures-game stone-age stuffed-fables suburbia survive-escape-from-atlantis sushi-go sushi-go-party takenoko tales-of-the-arabian-nights tapestry targi telestrations terra-mystica terraforming-mars the-crew the-crew-mission-deep-sea the-game the-gang the-lord-of-the-rings the-lord-of-the-rings-the-card-game the-mind the-quacks-of-quedlinburg the-voyages-of-marco-polo the-werewolves-of-miller-s-hollow through-the-ages-a-new-story-of-civilization ticket-to-ride ticket-to-ride-europe ticket-to-ride-legacy-legends-of-the-west ticket-to-ride-nordic-countries tikal tokaido troyes tzolk-in-the-mayan-calendar uno vantage viticulture-essential-edition watergate wavelength western-legends wingspan wyrmspan zombicide-2nd-edition zombie-dice zombie-fluxx zooloretto '.indexOf(' ' + g.art + ' ') >= 0;
  }

  sbCover(g) {
    const cls = this.sbArtClass(g);
    return {
      ty: {}, hasImg: !!cls, noImg: !cls, isDrawn: !!cls && !g.art, artClass: cls, imgAlt: !g ? '' : g.art ? g.name + ' box' : g.name + ', illustrated box',
      isHex: false, isBird: false, isTiles: false, isBoard: false, isCard: false, isDice: false, isPawn: false, isChip: false, isTeam: false,
    };
  }

  // Everything a game tile needs, wherever it is drawn.
  sbCard(g, db, profile, on) {
    const your = this.sbYour(db, g.name);
    const match = this.sbMatch(profile, g);
    const wins = (db.wins || {})[g.name] || 0;
    const plays = (db.plays || {})[g.name] || 0;
    return Object.assign({
      name: g.name, color: g.color, tag: g.tag, blurb: g.blurb,
      isListed: g.isListed, rankLabel: g.votes ? '#' + g.rank : g.isCustom ? (g.custom.status === 'review' ? 'In review' : 'Custom') : g.isListed ? 'Unranked' : g.year > 0 ? String(g.year) : 'Classic', ratingText: this.sbRating(g), ranksLabel: !g.isOurs && g.votes ? 'Averaged rating*' : g.ranks ? this.sbNum(g.ranks) + (g.ranks === 1 ? ' player rank' : ' player ranks') : g.isCustom ? (g.custom.maker ? 'By ' + g.custom.maker : 'Your listing') : 'No player ranks yet',
      playersLabel: g.players, timeLabel: g.time, priceLabel: this.sbPriceText(g),
      yourLine: your.line, isRanked: your.isRanked, notRanked: !your.isRanked,
      yourBg: your.isRanked ? '#E1EFE6' : '#F6F2EE', yourText: your.isRanked ? '#2E6B48' : '#5C5566',
      match, matchLabel: this.sbHas(db, 'match') ? match + '% match' : 'Match locked',
      playsLine: plays + (plays === 1 ? ' play' : ' plays') + ' \u00b7 ' + wins + (wins === 1 ? ' win' : ' wins'),
      openLabel: 'See ' + g.name,
      open: () => on.open(g.name),
      rankIt: () => on.rank(g.name),
      rankItLabel: your.isRanked ? 'Log a play' : 'Rank it',
    }, this.sbCover(g));
  }

  sbPerson(p, profile) {
    const type = this.sbType(p.scores, false);
    return Object.assign({}, type, {
      see: this.sbSee(p.id), seeLabel: 'See ' + p.name + '\u2019s profile', id: p.id, fullName: p.name, real: (p.data || {}).full || '', short: p.short, avatar: p.color, avatarBg: this.sbTint(p.color),
      typeName: type.name, matchLabel: this.sbHas(this._sbFull, 'peers') ? this.sbPeerMatch(profile, p.scores) + '% match' : 'Match locked', hasMatch: this.sbHas(this._sbFull, 'peers'), noMatch: !this.sbHas(this._sbFull, 'peers'), top: p.top || '',
    });
  }

  // ───────── header menu ─────────
  // Your meeple's colour, and the pale wash of any colour that sits behind a meeple
  sbYou() {
    const c = (this.sbLoad().profile || {}).color;
    return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#E35D45';
  }

  sbTint(color) {
    const cream = [251, 241, 236];
    return '#' + cream.map((v, i) => Math.round(v * 0.76 + parseInt(color.slice(1 + i * 2, 3 + i * 2), 16) * 0.24).toString(16).padStart(2, '0')).join('');
  }

  // Open someone's profile page: the link that was pressed then goes there
  sbSee(id) {
    return () => this.sbSave(this.sbLoad(), { person: { id, from: this._sbHere } });
  }

  sbWho(name) {
    const p = this.sbPeople();
    return p.all.concat(p.experts).find((x) => x.name === name) || null;
  }

  // ───────── Accounts: signed in, or looking around without one ─────────
  // What someone without an account has: nothing of their own, so no shelf, ranks, plays or friends
  sbGuestView(full, d) {
    return Object.assign({}, full, {
      isGuest: true, ranked: [], wins: {}, plays: {}, owned: [], wishlist: [], unlocked: [], lists: [], log: [], top3: [], guests: [], adv: {}, guides: [], customs: [],
      otherOwned: 0, otherPlays: 0, onb: '', newLevel: '', referrals: [], following: {}, friendAsk: {}, requestDone: {}, invited: {}, rsvps: {}, interest: {}, reserved: {}, profile: Object.assign({}, d.profile),
    });
  }

  sbJoin(mode) {
    if (BG.on && BG.uid && !BG.member) { this.sbAskName(''); return; }
    this.setState({ joinOpen: true, joinMode: mode === 'in' ? 'in' : 'new', joinStep: '', joinError: '', joinBusy: false, navOpen: false });
  }

  sbAccount() {
    const S = this.state || {};
    const guest = !!this.sbLoad().isGuest;
    const isNew = S.joinMode !== 'in';
    const step = BG.on ? S.joinStep || '' : '';
    const known0 = BG.read('bg_last', null);   // who signed in here last, if they asked to be remembered
    const email = S.joinEmail === undefined ? (!isNew && known0 && known0.email) || '' : S.joinEmail;
    const name = S.joinName || '';
    const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toLowerCase();
    const typed = name.trim().replace(/\s+/g, ' ');
    const known = ['you', 'boardgamr'].concat(this.sbPeople().all.map((p) => plain(p.name)));
    const taken = !!typed && (known.indexOf(plain(typed)) >= 0 || S.joinTaken === plain(typed));
    const short = !!typed && typed.length < 3;
    const waiting = BG.on && !!typed && !short && !taken && S.joinFree !== plain(typed);
    const fail = (joinError) => this.setState({ joinError, joinBusy: false });
    const setName = (e) => {
      const v = e.target.value;
      this.setState({ joinName: v, joinError: '' });
      if (!BG.on) return;
      clearTimeout(this._sbNameWait);
      this._sbNameWait = setTimeout(() => { if (v.trim()) BG.call('bg_name_free', { p_name: v }).then((free) => { if (this._sbAlive !== false) this.setState(free ? { joinFree: plain(v), joinTaken: '' } : { joinTaken: plain(v) }); }, () => {}); }, 400);
    };
    const enter = async () => {
      if (S.joinBusy) return;
      if (step === 'code') {
        const code = (S.joinCode || '').replace(/\D/g, '');
        if (code.length < 6) { fail('Type the code from the email.'); return; }
        this.setState({ joinBusy: true, joinError: '' });
        const e = await BG.verify(email.trim(), code).catch(() => 'You seem to be offline. Please try again.');
        if (e) { fail(e); return; }
        this.setState({ joinBusy: false, joinCode: '' });
        if (BG.member) this.setState({ joinOpen: false, joinStep: '' });
        return;
      }
      if (step === 'name' || isNew) {
        if (!typed) { fail('Add the name you want other players to see.'); return; }
        if (this.sbOurs(typed)) { fail('Display names cannot include \u201cBoardgamr\u201d.'); return; }
        if (typed.length < 3) { fail('Your display name needs at least 3 characters.'); return; }
        if (waiting) {
          this.setState({ joinBusy: true, joinError: '' });
          const free = await BG.call('bg_name_free', { p_name: typed }).catch(() => null);
          if (free === null) { fail('We could not check that name. Please try again.'); return; }
          this.setState(free ? { joinFree: plain(typed), joinBusy: false } : { joinTaken: plain(typed) });
          if (!free) { fail('Choose a different display name to continue.'); return; }
        }
        if (taken) { fail('Choose a different display name to continue.'); return; }
      }
      if (step === 'name') { this.setState({ joinOpen: false, joinStep: '', joinError: '' }); this.sbFresh({ name: typed }); return; }
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) { fail('Enter an email address, like you@example.com.'); return; }
      if (!BG.on) {
        this.setState({ joinOpen: false, joinError: '' });
        if (isNew) this.sbFresh({ email: email.trim(), name: typed }); else this.sbSave(this._sbFull || this.sbLoad(), { guest: false, profile: Object.assign({}, (this._sbFull || {}).profile, { email: email.trim() }) });
        return;
      }
      this.setState({ joinBusy: true, joinError: '' });
      BG.write('bg_join', isNew ? typed : null);
      this.setState({ joinEmail: email });   // forgetting this device also clears the address it was filled in from
      BG.remember(S.joinKeep !== false);
      const e = await BG.sendCode(email.trim()).catch(() => 'You seem to be offline. Please try again.');
      if (e) { fail(e); return; }
      this.setState({ joinStep: 'code', joinCode: '', joinBusy: false });
    };
    return {
      isGuest: guest, isMember: !guest, isOpen: guest && !!S.joinOpen, isNew: isNew && !step, onEmail: !step, onCode: step === 'code', askName: step === 'name' || (isNew && !step), noMatch: !this.sbHas(this.sbLoad(), 'match'), hasOlder: false, older: () => {},
      signOut: () => { this.sbSave(this.sbLoad(), { guest: true }); this.setState({ navOpen: false, joinOpen: false }); try { window.scrollTo(0, 0); } catch (e) { /* stay */ } },
      create: () => this.sbJoin('new'), signIn: () => this.sbJoin('in'), close: () => this.setState({ joinOpen: false }),
      title: step === 'code' ? 'Check your email' : step === 'name' ? 'Choose your display name' : isNew ? 'Create your account' : known0 && known0.name ? 'Welcome back, ' + known0.name : 'Sign in',
      line: step === 'code' ? 'We sent a code to ' + email.trim() + '. Type it here, or press the link in the email. It can take a minute, so check your spam folder too.' : step === 'name' ? 'You are signed in. One more thing before you start.' : isNew ? 'It is free. Tell us your favorite games and we will set up your profile.' : 'We will email you a code, so there is no password to remember.',
      action: S.joinBusy ? 'One moment\u2026' : step === 'code' ? 'Continue' : step === 'name' ? 'Create profile' : isNew ? 'Create account' : 'Email me a code', swapLine: isNew ? 'Already have an account?' : 'New to Boardgamr?', swapLabel: isNew ? 'Sign in' : 'Create an account',
      hasGoogle: BG.google && !step, google: () => { BG.write('bg_join', typed && !taken ? typed : null); BG.withGoogle(); },
      swap: () => this.sbJoin(isNew ? 'in' : 'new'), again: () => this.setState({ joinStep: '', joinError: '', joinCode: '' }),
      code: S.joinCode || '', setCode: (e) => this.setState({ joinCode: e.target.value, joinError: '' }),
      nameNote: !typed ? 'This is the name every player sees. Use 3 characters or more: letters, numbers, spaces and symbols like _ . and - all work.' : this.sbOurs(typed) ? 'Display names cannot include \u201cBoardgamr\u201d.' : short ? 'Use at least 3 characters.' : taken ? '\u201c' + typed + '\u201d is not available. Someone has it, or one very close to it. Try another name.' : waiting ? 'Checking\u2026' : '\u201c' + typed + '\u201d is available.',
      nameColor: !typed || waiting || short ? '#5C5566' : taken ? '#A83C29' : '#2E6B48', nameBorder: !typed || waiting || short ? '#EEDFD6' : taken ? '#A83C29' : '#4C8B67',
      name, setName, remember: S.joinKeep !== false, setRemember: (e) => this.setState({ joinKeep: !!e.target.checked }), email, setEmail: (e) => this.setState({ joinEmail: e.target.value, joinError: '' }),
      key: (e) => { if (e && e.key === 'Enter') enter(); }, hasError: !!S.joinError, error: S.joinError || '', enter,
    };
  }

  // Your public reviews as a visitor without an account sees them
  sbOwnPublic() {
    const full = this._sbFull || {};
    const n = (full.profile || {}).name;
    return { name: n && n !== 'You' ? n : 'A Boardgamr player', log: (full.log || []).filter((p) => !p.seed && p.review && p.vis !== 'friends') };
  }

  sbNav(active) {
    const S = this.state || {};
    this._sbHere = active;
    const youColor = this.sbYou();
    const open = !!S.navOpen;
    const mk = (key, label, desc, tint, href) => ({
      key, label, desc, tint, href, active: key === active ? '#F6F2EE' : 'transparent',
      isExplore: key === 'explore', isCommunity: key === 'community', isCollection: key === 'collection', isStore: key === 'store',
    });
    return {
      acct: this.sbAccount(), demo: this.sbSample(), note: this.sbNotes(), msg: this.sbMessages(), start: this.sbStart(), im: this.sbImport(this.sbLoad()), navOpen: open, youColor, youTint: this.sbTint(youColor),
      toggleNav: () => this.setState({ navOpen: !open }),
      navBtnBg: open ? '#F6DAD3' : '#FFFFFF',
      navItems: [
        mk('explore', 'Explore', 'Find new games, see how players rank them, and follow experts.', '#F6DAD3', 'explore.html'),
        mk('community', 'Community', 'Find friends, local shops and game caf\u00e9s, and events.', '#E1EBF2', 'community.html'),
        mk('collection', 'Collection', 'Your game shelf, full of ranks, reviews and plays.', '#E1EFE6', 'collection.html'),
        mk('store', 'Store', 'Find a game and buy it on Amazon.ca.', '#F7E6C8', 'store.html'),
      ],
      navExpanded: open ? 'true' : 'false',
      navDeg1: open ? -48 : -18, navDeg2: open ? -16 : -6, navDeg3: open ? 16 : 6, navDeg4: open ? 48 : 18,
    };
  }

  // ───────── Levels: what opens up as you rank and log more games ─────────
  sbLevels() {
    return [
      { at: 3, key: 'friends', name: 'Friends', line: 'Add friends and see how you compare.' },
      { at: 5, key: 'lists', name: 'Lists', line: 'Group games into lists, like \u201cRainy day two-player\u201d.' },
      { at: 10, key: 'type', name: 'Player type', line: 'Find out what kind of player you are.' },
      { at: 15, key: 'host', name: 'Host events', line: 'Post your own game nights.' },
      { at: 20, key: 'match', name: 'Game matches', line: 'See how well each game fits your player type.' },
      { at: 30, key: 'peers', name: 'Player matches', line: 'See who plays most like you.' },
      { at: 50, key: 'crown', name: 'Meeple crown', line: 'Your meeple wears a crown on your profile.' },
    ];
  }

  // Every play counts, and so does each game ranked without a play
  sbCount(db) {
    const seen = {};
    (db.ranked || []).forEach((r) => { seen[r.name] = 1; });
    const logged = {};
    (db.log || []).forEach((p) => { if (p && p.game) { logged[p.game] = (logged[p.game] || 0) + 1; seen[p.game] = Math.max(seen[p.game] || 0, logged[p.game]); } });
    Object.keys(db.plays || {}).forEach((n) => { if (db.plays[n] > 0) seen[n] = Math.max(seen[n] || 0, db.plays[n]); });
    return Object.keys(seen).reduce((sum, n) => sum + seen[n], 0) + (db.otherPlays || 0);
  }

  sbHas(db, key) {
    if (!db || db.isGuest || db.guest) return false;
    const l = this.sbLevels().find((x) => x.key === key);
    return !l || this.sbCount(db) >= l.at;
  }

  sbLeft(db, key) {
    const l = this.sbLevels().find((x) => x.key === key);
    const n = Math.max(0, (l ? l.at : 0) - this.sbCount(db));
    return n + ' more ' + (n === 1 ? 'play' : 'plays');
  }

  // Something locked was pressed: visitors are asked to join, players see their levels
  sbNeed(key) {
    if (this.sbLoad().isGuest) { this.sbJoin('new'); return; }
    this.setState({ startView: 'levels', startNeed: key || '', navOpen: false, footPage: '' });
  }

  sbFresh(profile) {
    const full = this._sbFull || this.sbLoad();
    const d = this.sbDefaults();
    this.setState({ startTop: [], startStars: {}, startQ: '', startKind: 'all', startPage: 0, startKept: {}, startView: '', startTour: 0 });
    this.sbSave({ rev: full.rev, extra: full.extra }, Object.assign({}, d, { guest: false, onb: 'import', profile: Object.assign({}, d.profile, profile, { lang: BG.lang }), guides: [], waitlist: {}, cart: full.cart || {}, orders: full.orders || [] }));
  }


  // Put a game on your ranked list, after the others with the same stars
  sbQuickRank(list, name, stars) {
    const rest = list.filter((r) => r.name !== name);
    const at = rest.filter((r) => r.stars >= stars).length;
    return rest.slice(0, at).concat([{ name, stars }], rest.slice(at));
  }

  msgSamples(db) {
    const o = {};
    if (db.isGuest) return o;
    BG.world.messages.forEach((m) => { (o[m.chat] = o[m.chat] || []).push({ id: m.id, by: m.by === BG.uid ? 'you' : m.by, name: m.name, text: m.text, at: m.at }); });
    return o;
  }

  // every chat you are in, newest first
  msgChats(db) {
    if (db.isGuest) return { chats: [], pals: [], unread: 0 };
    const ppl = this.sbPeople();
    const done = db.requestDone || {};
    const pals = ppl.friends.concat(ppl.requests.filter((p) => done[p.id] === 'accepted'));
    const everyone = ppl.friends.concat(ppl.requests, ppl.nearby);
    const nameOf = (id) => { const p = everyone.find((x) => x.id === id); const m = p ? null : BG.world.messages.find((x) => x.by === id && x.name); return p ? p.short || p.name : m ? m.name : 'Player'; };
    const saved = db.chats || {};
    const samples = this.msgSamples(db);
    const lines = (key) => (samples[key] || []).concat(saved[key] || []);
    const seen = db.chatSeen || {};
    const made = (key, o) => {
      const l = lines(key);
      const end = l[l.length - 1];
      const from = l.reduce((a, x) => (x.by === 'you' ? Math.max(a, x.at) : a), seen[key] || 0);   // new: after you last opened it or wrote in it
      return Object.assign({ key, lines: l, at: end ? end.at : 0, count: l.filter((x) => x.by !== 'you' && x.at > from).length, nameOf }, o);
    };
    const pms = pals.map((p) => made('pm-' + p.id, { isPm: true, isGroup: false, id: p.id, name: p.name, color: p.color, tint: this.sbTint(p.color), sub: '' }));
    const mine = db.events || [];
    const theirs = this.sbEvents().filter((e) => this.evReply(db, e.id) === 'going');
    const groups = mine.concat(theirs).map((e) => {
      const invited = (e.invite || []).map(nameOf);
      const who = !e.vis || e.vis === 'public' ? ['You', 'and everyone who is going'] : e.host !== 'you' ? ['You', e.host, 'and ' + e.host + '\u2019s friends who are going'] : e.vis === 'friends' ? ['You', 'and all your friends'] : ['You'].concat(invited);
      return made('ev-' + e.id, { isPm: false, isGroup: true, id: e.id, name: e.title, color: '#262033', tint: '#FBE9C8', sub: who.map(L).join(', ').replace(', and ', ' and ') + ' \u00b7 ' + e.when, made: /^e(\d{13})/.test(e.id) ? Number(e.id.slice(1)) : 0 });
    });
    const chats = pms.filter((c) => c.lines.length).concat(groups).sort((a, b) => (b.at || b.made || 0) - (a.at || a.made || 0));
    return { chats, all: pms.concat(groups), pals: pms.filter((c) => !c.lines.length), unread: chats.reduce((a, c) => a + c.count, 0) };
  }

  msgOpen(key) {
    const db = this.sbLoad();
    if (db.isGuest) { this.sbJoin(); return; }
    this.setState(Object.assign({ msg: key, msgText: '', meOpen: false, navOpen: false }, key === 'list' ? ((this.state || {}).msgTab ? {} : { msgTab: this.msgFirst(db) }) : { msgTab: key.indexOf('ev-') === 0 ? 'events' : key.indexOf('ex-') === 0 ? 'experts' : 'friends' }));   // going back lands on the section the chat is in
    if (key.indexOf('ex-') === 0) this.sbNotes().readFrom(key.slice(3));
    else if (key !== 'list') this.sbSave(db, { chatSeen: Object.assign({}, db.chatSeen || {}, { [key]: Date.now() }) });
    setTimeout(() => {
      if (this._sbAlive === false) return;
      const log = document.getElementById('msg-log');
      if (log) log.scrollTop = log.scrollHeight;
      const el = document.getElementById(key === 'list' || key.indexOf('ex-') === 0 ? 'msg-title' : 'msg-text');
      if (el) el.focus();
    }, 60);
  }

  // Messages opens on the first section with something new
  msgFirst(db) {
    const c = this.msgChats(db).chats;
    return this.sbNotes().list.some((x) => x.isNew && x.from === 'you') ? 'activity' : c.some((x) => x.isGroup && x.count) ? 'events' : c.some((x) => x.isPm && x.count) ? 'friends' : this.sbNotes().list.some((x) => x.isNew && x.from !== 'you') ? 'experts' : 'events';
  }

  sbMessages() {
    const S = this.state || {};
    const db = this.sbLoad();
    const box = this.msgChats(db);
    const isOf = { events: (x) => x.isGroup, friends: (x) => x.isPm };
    const inbox = db.isGuest ? [] : this.sbNotes().list;
    const newFor = (own) => inbox.filter((x) => x.isNew && (x.from === 'you') === own).length;
    const fresh = inbox.filter((x) => x.isNew).length;
    // Activity counts as read once you leave it
    const readActs = () => { const s2 = this.state || {}; if (s2.msg === 'list' && s2.msgTab === 'activity' && newFor(true)) this.sbNotes().readFrom('you'); };
    const newIn = (t) => (t === 'experts' ? newFor(false) : t === 'activity' ? newFor(true) : box.chats.filter(isOf[t]).reduce((a, x) => a + x.count, 0));
    const secs = [['activity', 'Activity'], ['events', 'Events'], ['friends', 'Friends'], ['experts', 'Experts']];
    const sec = S.msgTab || 'events';
    const total = box.unread + fresh;
    const now = new Date();
    const stamp = (at) => { const d = new Date(at); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
    const base = {
      menuOpen: () => this.msgOpen('list'), unread: total, hasUnread: total > 0, unreadCount: String(total), menuLabel: 'Messages' + (total ? ', ' + total + ' new' : ''),
      tabs: [], onNotes: false, chats: [], pals: [], lines: [], isOpen: false, onList: false, onThread: false,
    };
    // Experts: Boardgamr's announcements first, then the others you follow who have sent something
    const talks = db.isGuest ? [] : this.sbPeople().experts.map((x) => {
      const notes = inbox.filter((n) => n.from === x.id);
      const house = x.id === 'scoreboard';
      return { key: 'ex-' + x.id, isExpert: true, isPm: false, isGroup: false, id: x.id, name: x.name, tint: x.color, initials: x.initials, house, notes, count: notes.filter((n) => n.isNew).length, day: notes.length && notes[0].day ? notes[0].day : '',
        last: !notes.length ? 'No announcements yet.' : notes[0].line, sub: house ? 'Big announcements only' : 'Updates and guides for followers', lines: [], nameOf: () => x.name };
    }).filter((x) => x.house || x.notes.length).sort((a, b) => (b.house ? 1 : 0) - (a.house ? 1 : 0) || (b.notes[0] || {}).at - (a.notes[0] || {}).at);
    const c = S.msg && S.msg !== 'list' ? (box.all || []).concat(talks).find((x) => x.key === S.msg) : null;
    if (!S.msg || db.isGuest || (S.msg !== 'list' && !c)) return base;
    const close = () => { readActs(); this.setState({ msg: null, msgText: '', msgTab: '' }); };
    const send = () => {
      const text = String((this.state || {}).msgText || '').trim();
      if (!text || !c) return;
      const db2 = this.sbLoad();
      const chats = db2.chats || {};
      this.sbSave(db2, { chats: Object.assign({}, chats, { [c.key]: (chats[c.key] || []).concat([{ by: 'you', text, at: Date.now() }]) }), chatSeen: Object.assign({}, db2.chatSeen || {}, { [c.key]: Date.now() }) });
      this.setState({ msgText: '' });
      setTimeout(() => { const log = this._sbAlive === false ? null : document.getElementById('msg-log'); if (log) log.scrollTop = log.scrollHeight; const t = document.getElementById('msg-text'); if (t) t.focus(); }, 40);
    };
    return Object.assign(base, {
      isOpen: true, onList: !c, onThread: !!c, onChat: !!c && !c.isExpert, onNotes: !!c && !!c.isExpert, isExpert: !!c && !!c.isExpert,
      notes: !c || !c.isExpert ? [] : c.notes.map((n) => ({ title: n.isGuide ? 'New guide: ' + n.line : n.line, line: n.day, weight: n.isGuide ? '600' : '400', pad: n.isGuide ? '0' : '14px', isGuide: !!n.isGuide, href: n.href, plan: n.plan, planLabel: n.planLabel })),
      onActs: !c && sec === 'activity', acts: !c && sec === 'activity' ? inbox.filter((n) => n.from === 'you') : [],
      noNotes: !!c && !!c.isExpert && !c.notes.length, noteFoot: !c ? '' : c.house ? 'Only big news from Boardgamr arrives here. Friend requests, plays and events are under Activity.' : 'You get these because you follow ' + c.name + '. Unfollow on their page to stop them.', title: c ? c.name : 'Messages', sub: c ? c.sub : '', hasSub: !!(c && c.sub), isPm: !!c && c.isPm, isGroup: !!c && c.isGroup,
      close, back: () => this.msgOpen('list'), key: (e) => { if (e && e.key === 'Escape') close(); },
      tabs: secs.map((t) => {
        const n = newIn(t[0]), on = sec === t[0];
        return { label: t[1], pick: () => { if (t[0] !== sec) readActs(); this.setState({ msgTab: t[0] }); }, pressed: on ? 'true' : 'false', aria: t[1] + (n ? ', ' + n + ' new' : ''), hasNew: n > 0, count: String(n), bg: on ? '#262033' : 'transparent', ink: on ? '#FBF1EC' : '#262033' };
      }),
      showForum: sec === 'events' || sec === 'friends',
      noneLine: sec === 'activity' ? 'Nothing yet. Friend requests, plays logged with you, replies and your events show up here.' : sec === 'events' ? 'No event chats yet. Choose Going on an event, or host one, and its group chat shows up here.' : sec === 'friends' ? 'No messages yet. Add friends in Community and you can message them here.' : '',
      footLine: sec === 'activity' ? '' : sec === 'events' ? 'Everyone going to an event is in its group chat.' : sec === 'friends' ? 'These are one to one, between you and a friend.' : 'Experts you follow can send updates here. Following is separate from being friends, and unfollowing stops their updates.',
      chats: sec === 'activity' ? [] : sec === 'experts' ? talks.map((x) => ({ name: x.name, isPm: false, isGroup: false, isExpert: true, initials: x.initials, tint: x.tint, when: x.day, last: x.last, open: () => this.msgOpen(x.key), isNew: x.count > 0, count: String(x.count), newLabel: x.count + ' new', weight: x.count ? '600' : '400', ink: x.count ? '#262033' : '#5C5566' })) : box.chats.filter(isOf[sec]).map((x) => {
        const end = x.lines[x.lines.length - 1];
        return {
          name: x.name, isPm: x.isPm, isGroup: x.isGroup, color: x.color, tint: x.tint, when: end ? stamp(end.at) : '', open: () => this.msgOpen(x.key),
          last: end ? (end.by === 'you' ? 'You: ' : x.isGroup ? x.nameOf(end.by) + ': ' : '') + end.text : 'Group chat. No messages yet.',
          isNew: x.count > 0, count: String(x.count), newLabel: x.count + ' new', weight: x.count ? '600' : '400', ink: x.count ? '#262033' : '#5C5566',
        };
      }),
      pals: box.pals.map((x) => ({ name: x.name, open: () => this.msgOpen(x.key) })), hasPals: sec === 'friends' && box.pals.length > 0,
      isEmpty: sec === 'activity' ? !inbox.some((n) => n.from === 'you') : sec === 'experts' ? false : sec === 'events' ? !box.chats.some(isOf.events) : !box.chats.some(isOf.friends) && !box.pals.length,
      toForum: (e) => {
        this.setState({ msg: null });
        if (this._sbHere === 'community') { if (e && e.preventDefault) e.preventDefault(); this.setState({ tab: 'forum' }); return; }
        this.sbIntent(this.sbLoad(), { to: 'community', tab: 'forum' });
      },
      see: !c ? () => {} : c.isPm || c.isExpert ? () => { this.setState({ msg: null }); this.sbSave(this.sbLoad(), { person: { id: c.id, from: this._sbHere } }); } : (e) => {
        this.setState({ msg: null });
        if (this.evShow) { if (e && e.preventDefault) e.preventDefault(); this.setState({ tab: 'events', focusEvent: c.id }); this.evShow(c.id); return; }
        this.sbIntent(this.sbLoad(), { to: 'community', tab: 'events', event: c.id });
      },
      lines: !c ? [] : c.lines.map((x) => {
        const me = x.by === 'you';
        return { text: x.text, canReport: !me && !!x.id, report: () => this.sfReport('message', x.id, { id: x.by, name: c.nameOf(x.by) }), head: (me ? 'You' : c.nameOf(x.by)) + ' \u00b7 ' + stamp(x.at), side: me ? 'flex-end' : 'flex-start', bg: me ? '#262033' : '#FFFFFF', border: me ? '#262033' : '#EEDFD6', ink: me ? '#FBF1EC' : '#262033' };
      }),
      noLines: !!c && !c.lines.length, emptyLine: !c ? '' : c.isExpert ? 'Nothing yet. Big news about Boardgamr shows up here.' : c.isGroup ? 'This is the group chat for this event. Sort out rides, snacks and what to play.' : 'Say hello to ' + c.nameOf(c.id) + '.',
      logLabel: !c ? '' : c.isExpert ? 'From ' + c.name : 'Messages in ' + c.name, writeLabel: c ? 'Message to ' + c.name : '',
      text: S.msgText || '', setText: (e) => this.setState({ msgText: e.target.value }), send,
      typeKey: (e) => { if (e && e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent && e.nativeEvent.isComposing)) { e.preventDefault(); send(); } },
    });
  }

  // ───────── Import from BoardGameGeek ─────────
  // Splits a CSV file into rows, minding quotes, commas and line breaks inside quotes
  imRows(text) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    const t = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (quoted) {
        if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.length > 1) rows.push(row); row = []; }
      else cell += c;
    }
    row.push(cell);
    if (row.length > 1) rows.push(row);
    return rows;
  }

  // Returns null when the file is not a BoardGameGeek collection
  imRead(text) {
    const rows = this.imRows(text);
    const head = (rows[0] || []).map((h) => h.trim().toLowerCase());
    const at = (k) => head.indexOf(k);
    if (at('objectname') < 0 || (at('rating') < 0 && at('own') < 0)) return null;
    const plain = (v) => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^\p{L}\p{N}]+/gu, '');
    const index = {};
    this.sbCatalog().concat(this._sbLib ? this._sbLib.games : []).forEach((g) => {
      const k = plain(g.name);
      if (k && !index[k]) index[k] = g.name;
    });
    const get = (r, k) => (at(k) < 0 ? '' : String(r[at(k)] || '').trim());
    const out = { rated: [], owned: [], wished: [], missing: [] };
    const seen = {};
    rows.slice(1).forEach((r) => {
      const title = get(r, 'objectname');
      if (!title) return;
      const score = parseFloat(get(r, 'rating')) || 0;
      const own = get(r, 'own') === '1';
      const wish = get(r, 'wishlist') === '1';
      if (!score && !own && !wish) return;
      const year = get(r, 'yearpublished');
      const name = (year && index[plain(title + ' (' + year + ')')]) || index[plain(title)];
      if (!name) { if (out.missing.indexOf(title) < 0) out.missing.push(title); return; }
      const was = seen[name] || (seen[name] = {});
      if (score >= 1 && score <= 10 && !was.score) { was.score = score; out.rated.push({ name, score, stars: Math.max(1, Math.min(5, Math.round(score / 2))) }); }
      if (own && !was.own) { was.own = true; out.owned.push(name); }
      if (wish && !was.wish) { was.wish = true; out.wished.push(name); }
    });
    out.rated.sort((a, b) => b.score - a.score);
    return out;
  }

  sbImport(db) {
    const S = this.state || {};
    const step = S.imStep || '';
    const focus = (id) => setTimeout(() => { const el = this._sbAlive === false ? null : document.getElementById(id); if (el) el.focus(); }, 50);
    const go = (next, more) => { this.setState(Object.assign({ imStep: next, imNote: '' }, more || {})); focus(next ? 'im-title' : db.onb === 'import' ? 'im-ask' : 'im-open'); };
    const say = (note) => this.setState({ imNote: note });
    const read = S.imRead || { rated: [], owned: [], wished: [], missing: [] };
    // what you already ranked, own or saved here stays as it is
    const had = {}, has = {}, wants = {};
    (db.ranked || []).forEach((r) => { had[r.name] = 1; });
    (db.owned || []).forEach((n) => { has[n] = 1; });
    (db.wishlist || []).forEach((n) => { wants[n] = 1; });
    const rated = read.rated.filter((r) => !had[r.name]);
    const owned = read.owned.filter((n) => !has[n]);
    const willOwn = Object.assign({}, has);
    owned.forEach((n) => { willOwn[n] = 1; });
    const wished = read.wished.filter((n) => !wants[n] && !willOwn[n]);
    const kept = read.rated.length - rated.length;
    const games = (n) => this.sbNum(n) + (n === 1 ? ' game' : ' games');
    const finish = () => {
      if (db.onb !== 'import') { this.setState({ imStep: '', tab: 'ranks' }); return; }
      const now = this.sbLoad();
      const best = (now.ranked || []).slice(0, 3).map((r) => r.name);
      // three rankings or more: nothing left to ask, so go to the tour. Fewer: pick a top three as usual
      this.sbSave(now, best.length === 3 ? { onb: 'tour', top3: best, newLevel: '' } : { onb: 'top', newLevel: '' });
      this.setState({ imStep: '', imWas: null, startTop: best.length === 3 ? [] : best, startStars: (now.ranked || []).slice(0, 3).reduce((m, r) => Object.assign(m, { [r.name]: r.stars }), {}), startQ: '', startPage: 0, startTour: 0 });
    };
    const shut = () => { if (step === 'done' && db.onb === 'import') finish(); else go('', { imRead: null }); };
    const nothing = !rated.length && !owned.length && !wished.length;
    const load = (text, tries) => {
      if (!this._sbLib && !this._sbLibFailed && tries < 40) { this.sbLibrary(); setTimeout(() => { if (this._sbAlive !== false && (this.state || {}).imStep) load(text, tries + 1); }, 250); return; }
      if (!this._sbLib) { say('The game catalogue did not load, so we cannot match your games. Reload the page and try again.'); return; }
      const got = this.imRead(text);
      if (!got) { say('That does not look like a BoardGameGeek collection. Choose the .csv file you downloaded from your collection page.'); return; }
      if (!got.rated.length && !got.owned.length && !got.wished.length && !got.missing.length) { say('That file has no rated, owned or wishlist games in it.'); return; }
      go('check', { imRead: got });
    };
    const more = read.missing.length - 6;
    return {
      isOpen: !!step, onStart: step === 'start', onCheck: step === 'check', onDone: step === 'done',
      title: { check: nothing ? 'Nothing new to add' : 'Here is what we found', done: 'Your games are in' }[step] || 'Bring your BoardGameGeek games',
      open: () => { this.sbLibrary(); go('start', { imRead: null }); }, close: shut,
      key: (e) => { if (e && e.key === 'Escape') shut(); },
      note: S.imNote || '', hasNote: !!S.imNote,
      pick: (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const box = e.target;
        if (f.size > 12000000) { say('That file is too big to be a BoardGameGeek collection.'); return; }
        const r = new FileReader();
        r.onload = () => { try { box.value = ''; } catch (err) { /* only so the same file can be chosen again */ } load(String(r.result || ''), 0); };
        r.onerror = () => say('We could not read that file. Try downloading it again.');
        this.setState({ imNote: '' });
        r.readAsText(f);
      },
      counts: [['New rankings', rated.length], ['New on your shelf', owned.length], ['New on your wishlist', wished.length]].map((x) => ({ label: x[0], value: this.sbNum(x[1]) })),
      hasTop: rated.length > 0, top: rated.slice(0, 5).map((r) => ({ name: r.name, stars: '\u2605'.repeat(r.stars) + '\u2606'.repeat(5 - r.stars), aria: r.stars + (r.stars === 1 ? ' star' : ' stars') })),
      hasMissing: read.missing.length > 0, missing: games(read.missing.length) + ' not in our catalogue, so left out: ' + read.missing.slice(0, 6).join(', ') + (more > 0 ? ' and ' + this.sbNum(more) + ' more.' : '.'),
      hasKept: kept > 0, kept: 'You already ranked ' + games(kept) + ' here. Those rankings stay as they are.',
      canAdd: !nothing, again: () => go('start', { imRead: null }),
      add: () => {
        const now = this.sbLoad();
        let ranked = now.ranked || [];
        rated.forEach((r) => { ranked = this.sbQuickRank(ranked, r.name, r.stars); });
        this.sbSave(now, { ranked, owned: (now.owned || []).concat(owned), wishlist: (now.wishlist || []).filter((n) => owned.indexOf(n) < 0).concat(wished), imported: true });
        go('done', { imWas: { ranked: rated.map((r) => r.name), owned, wished, back: (now.wishlist || []).filter((n) => owned.indexOf(n) >= 0) }, imRead: null });
      },
      doneLine: S.imWas ? 'Added ' + this.sbNum(S.imWas.ranked.length) + (S.imWas.ranked.length === 1 ? ' ranking, ' : ' rankings, ') + games(S.imWas.owned.length) + ' to your shelf and ' + games(S.imWas.wished.length) + ' to your wishlist.' : '',
      undo: () => {
        const w = S.imWas;
        if (!w) return;
        const now = this.sbLoad();
        const drop = (l, names) => (l || []).filter((n) => names.indexOf(n) < 0);
        this.sbSave(now, { ranked: (now.ranked || []).filter((r) => w.ranked.indexOf(r.name) < 0), owned: drop(now.owned, w.owned), wishlist: drop(now.wishlist, w.wished).concat(w.back), newLevel: '', imported: false });
        go('', { imWas: null });
      },
      // while signing up, carry on with the next step; otherwise show the rankings
      finishLabel: db.onb === 'import' ? 'Continue' : 'See my rankings',
      finish,
    };
  }

  // ───────── Getting started: top three, quick ranking, the tour and the levels ─────────
  sbStart() {
    const S = this.state || {};
    const db = this.sbLoad();
    const saved = db.isGuest ? '' : db.onb || '';
    const step = S.startView || saved;
    const count = db.isGuest ? 0 : this.sbCount(db);
    const levels = this.sbLevels();
    const next = levels.find((l) => l.at > count) || null;
    const base = levels.filter((l) => l.at <= count).pop();
    const from = base ? base.at : 0;
    const go = (v) => {
      if (S.startView) { this.setState({ startView: v, startQ: '', startPage: 0, startKept: {}, startTour: 0 }); return; }
      this.sbSave(db, { onb: v, newLevel: '' });
      this.setState({ startQ: '', startPage: 0, startKept: {}, startTour: 0 });
    };
    const close = () => go('');
    const top = S.startTop || [];
    const starsOf = S.startStars || {};
    const tile = (g) => Object.assign({ name: g.name, color: '#FFFFFF' }, this.sbCover(g));
    const starRow = (name, now, pick) => [1, 2, 3, 4, 5].map((n) => ({ label: name + ': ' + n + (n === 1 ? ' star' : ' stars'), fill: now >= n ? '#E7A63E' : 'none', pick: () => pick(n) }));
    const q = (S.startQ || '').trim();
    const kind = S.startKind || 'all';
    const kinds = [
      ['all', 'Popular', () => true], ['strategy', 'Strategy', (g) => g.t[0] <= 35], ['party', 'Party', (g) => g.t[0] >= 65], ['coop', 'Co-op', (g) => !!g.isCoop], ['quick', 'Quick', (g) => g.t[2] >= 65], ['card', 'Card games', (g) => g.t[3] >= 60],
    ];
    const pool = (skip, size) => {
      if (step !== 'top' && step !== 'quick') return { tiles: [], more: false };
      const fits = kinds.find((k) => k[0] === kind)[2];
      let all = q ? this.sbFind(q) : this.sbCatalog().concat(this.sbLibrary().slice(0, 1500)).filter(fits);
      all = all.filter((g) => !skip(g.name));
      const pages = Math.max(1, Math.ceil(Math.min(all.length, 240) / size));
      const page = (S.startPage || 0) % pages;
      return { tiles: all.slice(page * size, page * size + size), more: pages > 1 };
    };
    const inTop = pool(() => false, 8);
    const rankedNames = (db.ranked || []).map((r) => r.name);
    const kept = S.startKept || {};
    const inQuick = pool((n) => rankedNames.indexOf(n) >= 0 && !kept[n], 6);
    const starsNow = (n) => ((db.ranked || []).find((r) => r.name === n) || {}).stars || 0;
    // takes back a rank given on this screen, and puts the shelf and wishlist back as they were
    const takeBack = (n) => { const was = kept[n] || { owned: true }; const next = Object.assign({}, kept); delete next[n]; this.sbSave(db, { ranked: (db.ranked || []).filter((r) => r.name !== n), owned: was.owned ? db.owned : (db.owned || []).filter((x) => x !== n), wishlist: was.wished && (db.wishlist || []).indexOf(n) < 0 ? (db.wishlist || []).concat([n]) : db.wishlist || [], newLevel: '' }); this.setState({ startKept: next }); };
    const toNext = next ? next.at - count : 0;
    const tour = [
      ['Log every game you play', 'Press Log a game when you finish. Add who played, the scores and your stars, and a review if you like.', 'isLog'],
      ['Find your next game', 'Explore has more than 23,000 games to search, sort and rank. Not sure? Roll the die.', 'isFind'],
      ['Watch your shelf grow', 'Collection keeps your ranks, journal and wishlist. Your three best games sit on My Shelf.', 'isShelf'],
      ['Meet other players', 'Community has events, game caf\u00e9s and shops. You can add friends once you reach 3 plays.', 'isMeet'],
      ['Play more, unlock more', 'Every game you log or rank counts toward the next unlock. Invite friends from your profile for 50 bonus points each.', 'isGrow'],
    ];
    const ti = Math.min(S.startTour || 0, tour.length - 1);
    const gained = !db.isGuest && db.newLevel ? levels.find((l) => l.key === db.newLevel) : null;
    // the note about a new level leaves by itself after a while
    if (gained && !step && this._sbGainFor !== gained.key) {
      this._sbGainFor = gained.key;
      setTimeout(() => { if (this._sbAlive === false) return; const now = this.sbLoad(); if (!now.isGuest && now.newLevel === gained.key) this.sbSave(now, { newLevel: '' }); }, 9000);
    }
    const need = step === 'levels' ? levels.find((l) => l.key === S.startNeed && l.at > count) : null;
    const slug = String((db.profile || {}).name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = location.origin + location.pathname.replace(/[^/]*$/, '') + '?from=' + encodeURIComponent(slug && slug !== 'you' ? slug : 'your-name');
    const refs = db.isGuest ? [] : db.referrals || [];
    const joined = refs.filter((r) => r.state === 'joined').length;
    const titles = { import: 'Do you use BoardGameGeek?', top: 'What are your top three games?', order: 'Want to rank them?', quick: 'Rank a few more games', tour: 'A quick tour', levels: need ? 'Unlock ' + need.name.toLowerCase() + ' at ' + need.at + ' plays' : 'Your levels' };
    return {
      isOpen: !!titles[step] && !(step === 'import' && S.imStep), title: titles[step] || '', isImport: step === 'import', toImport: () => this.sbImport(this.sbLoad()).open(), noImport: () => go('top'), isTop: step === 'top', isOrder: step === 'order', isQuick: step === 'quick', isTour: step === 'tour', isLevels: step === 'levels',
      close, key: (e) => { if (e && e.key === 'Escape') close(); },
      isFresh: !!db.fresh, isSeeded: !db.fresh,
      q: S.startQ || '', setQ: (e) => this.setState({ startQ: e.target.value, startPage: 0 }),
      kinds: kinds.map((k) => ({ label: k[1], pressed: k[0] === kind && !q ? 'true' : 'false', bg: k[0] === kind && !q ? '#262033' : '#FFFFFF', text: k[0] === kind && !q ? '#FBF1EC' : '#262033', border: k[0] === kind && !q ? '#262033' : '#EEDFD6', pick: () => this.setState({ startKind: k[0], startQ: '', startPage: 0 }) })),
      hasMore: step === 'top' ? inTop.more : inQuick.more, more: () => this.setState({ startPage: (S.startPage || 0) + 1 }),
      noHits: (step === 'top' ? inTop : inQuick).tiles.length === 0,
      // step 1: pick three
      topLine: top.length === 3 ? 'That is three. Tap one to swap it out.' : 'Pick up to three. You can change them any time.',
      games: inTop.tiles.map((g) => {
        const at = top.indexOf(g.name);
        return Object.assign(tile(g), { isPicked: at >= 0, num: String(at + 1), pressed: at >= 0 ? 'true' : 'false', ring: at >= 0 ? '#E35D45' : '#EEDFD6', pick: () => { if (at >= 0) this.setState({ startTop: top.filter((n) => n !== g.name) }); else if (top.length < 3) this.setState({ startTop: top.concat([g.name]) }); } });
      }),
      picked: top.map((n, i) => ({ name: n, color: (this.sbGame(n) || {}).color || '#6B6470', artClass: this.sbArtClass(this.sbGame(n)), num: String(i + 1), removeLabel: 'Remove ' + n, remove: () => this.setState({ startTop: top.filter((x) => x !== n) }) })), hasPicked: top.length > 0,
      canNext: top.length > 0, skip: () => go('quick'),
      toOrder: () => { if (!top.length) return; this.sbSave(db, { top3: top.slice(), owned: top.concat((db.owned || []).filter((n) => top.indexOf(n) < 0)), onb: 'order' }); this.setState({ startQ: '', startPage: 0 }); },
      // step 2: put them in order
      order: step !== 'order' ? [] : (top.length ? top : db.top3 || []).map((n, i, all) => {
        const g = this.sbGame(n) || { name: n, color: '#6B6470' };
        const move = (d) => () => { const l = all.slice(); l.splice(i, 1); l.splice(i + d, 0, n); this.setState({ startTop: l }); };
        return Object.assign(tile(g), { num: String(i + 1), canUp: i > 0, canDown: i < all.length - 1, up: move(-1), down: move(1), upLabel: 'Move ' + n + ' up', downLabel: 'Move ' + n + ' down', stars: starRow(n, starsOf[n] || 5, (s) => this.setState({ startStars: Object.assign({}, starsOf, { [n]: s }) })) });
      }),
      saveOrder: () => {
        const list = top.length ? top : db.top3 || [];
        let ranked = db.ranked || [];
        list.forEach((n) => { ranked = this.sbQuickRank(ranked, n, starsOf[n] || 5); });
        this.sbSave(db, { ranked, top3: list.slice(), onb: 'quick' });
      },
      // step 3: rank as many more as you like
      quick: inQuick.tiles.map((g) => Object.assign(tile(g), {
        meta: [g.players, g.time].filter(Boolean).join(' \u00b7 '),
        isDone: starsNow(g.name) > 0, notDone: !starsNow(g.name), doneBg: starsNow(g.name) ? '#EDF6F0' : '#FFFFFF', undoLabel: 'Undo your rank for ' + g.name, undo: () => takeBack(g.name),
        stars: starRow(g.name, starsNow(g.name), (s) => {
          const was = kept[g.name] || { owned: (db.owned || []).indexOf(g.name) >= 0, wished: (db.wishlist || []).indexOf(g.name) >= 0 };
          this.sbSave(db, { ranked: this.sbQuickRank(db.ranked || [], g.name, s), owned: (db.owned || []).indexOf(g.name) >= 0 ? db.owned : (db.owned || []).concat([g.name]), wishlist: (db.wishlist || []).filter((n) => n !== g.name) });
          this.setState({ startKept: Object.assign({}, kept, { [g.name]: was }) });
        }),
      })),
      doneQuick: () => { if (S.startView) close(); else go('tour'); }, doneLabel: S.startView ? 'Done' : 'Continue',
      // progress toward the next level
      countLine: count + (count === 1 ? ' play' : ' plays'), pct: next ? Math.round(100 * (count - from) / (next.at - from)) : 100,
      nextLine: next ? toNext + ' more ' + (toNext === 1 ? 'play' : 'plays') + ' to unlock ' + next.name : 'Everything is unlocked',
      levelsList: levels.filter((l) => l === need).map((l) => ({ name: l.name, line: l.line, at: l.at + ' plays', isDone: count >= l.at, isLocked: count < l.at, ink: count >= l.at ? '#262033' : '#5C5566', bg: count >= l.at ? '#E1EFE6' : '#F6F2EE', state: count >= l.at ? 'Unlocked' : 'At ' + l.at + ' plays' })),
      levels: () => this.sbNeed(''), toQuick: () => this.setState({ startView: 'quick', startQ: '', startPage: 0, startKept: {} }),
      // step 4: the tour
      tour: Object.assign({ isLog: false, isFind: false, isShelf: false, isMeet: false, isGrow: false, title: tour[ti][0], body: tour[ti][1], stepLine: (ti + 1) + ' of ' + tour.length, dots: tour.map((t, i) => ({ bg: i === ti ? '#E35D45' : '#EEDFD6' })), canBack: ti > 0, back: () => this.setState({ startTour: ti - 1 }), nextLabel: ti === tour.length - 1 ? 'Start playing' : 'Next', next: () => { if (ti === tour.length - 1) close(); else this.setState({ startTour: ti + 1 }); }, notLast: ti < tour.length - 1 }, { [tour[ti][2]]: true }),
      // a level was just reached
      hasGain: !!gained && !titles[step], hasGainHere: !!gained, gainName: gained ? gained.name : '', gainLine: gained ? gained.line : '', gainClose: () => this.sbSave(this.sbLoad(), { newLevel: '' }),
      // referrals
      link, copyLabel: S.refCopied ? 'Copied' : 'Copy link',
      copy: () => {
        const ok = () => { this.setState({ refCopied: true }); setTimeout(() => { if (this._sbAlive !== false) this.setState({ refCopied: false }); }, 2000); };
        const byHand = () => { try { const el = document.getElementById('ref-link'); el.focus(); el.select(); if (document.execCommand('copy')) ok(); } catch (e) { /* the link stays selected */ } };
        try { navigator.clipboard.writeText(link).then(ok, byHand); } catch (e) { byHand(); }
      },
      refs: refs.map((r) => ({ name: r.name, line: r.state === 'joined' ? '+50 points' : 'Joined, needs to rank 3 games', bg: r.state === 'joined' ? '#E1EFE6' : '#F6F2EE', text: r.state === 'joined' ? '#2E6B48' : '#5C5566' })),
      refLine: refs.length ? joined + (joined === 1 ? ' friend has' : ' friends have') + ' earned you ' + Math.min(joined, 10) * 50 + ' points so far.' : 'Nobody has joined with your link yet.',
    };
  }

  sbContact() {
    const S = this.state || {};
    const sent = !!S.contactSent;
    const me = this._sbFull || this.sbLoad();
    const email = S.contactEmail === undefined ? (me.guest ? '' : me.profile.email || '') : S.contactEmail;
    const msg = S.contactMsg || '';
    return {
      isOpen: !!S.contactOpen, isForm: !sent, isSent: sent, hasError: !!S.contactError, error: S.contactError || '',
      open: () => this.setState({ contactOpen: true, contactSent: false, contactError: '', navOpen: false }),
      close: () => this.setState({ contactOpen: false }),
      name: S.contactName || '', email, msg,
      setName: (e) => this.setState({ contactName: e.target.value }),
      setEmail: (e) => this.setState({ contactEmail: e.target.value, contactError: '' }),
      setMsg: (e) => this.setState({ contactMsg: e.target.value, contactError: '' }),
      send: async () => {
        if (email.indexOf('@') < 1 || !msg.trim()) { this.setState({ contactError: 'Add your email and a message so we can reply.' }); return; }
        try { if (!BG.on) throw new Error('off'); await BG.call('bg_contact', { p: { name: S.contactName || '', email: email.trim(), body: msg.trim() } }); } catch (e) { this.setState({ contactError: 'Your note could not be sent. Please try again in a few minutes.' }); return; }
        this.setState({ contactSent: true, contactError: '', contactMsg: '' });
      },
    };
  }

  // ───────── Log a game: the notebook pop-up ─────────
  sbLog(db, opts) {
    const S = this.state || {};
    const o = opts || {};
    const step = S.logStep || 'closed';
    const d = S.logDraft || {};
    const ranked = db.ranked || [];
    const go = (patch, nextStep) => this.setState({ logDraft: Object.assign({}, d, patch), logStep: nextStep || step });
    const open = (name) => {
      if (db.isGuest) { this.sbJoin(); return; }
      const game = typeof name === 'string' ? name : '';
      this.setState({
        logStep: game ? 'rating' : 'game', logSearch: '', navOpen: false, diceOpen: false,
        logDraft: { game, preset: !!game, when: this.sbToday(), players: ['You'], winner: '' },
      });
    };
    const close = () => this.setState({ logStep: 'closed' });
    const shut = () => setTimeout(() => { if (this._sbAlive !== false) close(); }, 60);   // after the link has been followed
    const g = this.sbGame(d.game);
    const existing = ranked.find((r) => r.name === d.game) || null;
    const others = ranked.filter((r) => r.name !== d.game);
    const unlocked = ranked.length >= 3;
    const tierOf = (n) => others.filter((r) => r.stars === n);
    const pickStars = (n) => {
      const tier = tierOf(n);
      if (unlocked && tier.length) go({ stars: n, keep: false, lo: 0, hi: tier.length, asked: 0 }, 'compare');
      else go({ stars: n, keep: false, pos: tier.length, asked: 0 }, 'details');
    };
    const tier = d.stars ? tierOf(d.stars) : [];
    const mid = Math.floor(((d.lo || 0) + (d.hi || 0)) / 2);
    const rival = tier[mid] ? tier[mid].name : '';
    const answer = (better) => {
      const lo = better ? (d.lo || 0) : mid + 1;
      const hi = better ? mid : (d.hi || 0);
      const asked = (d.asked || 0) + 1;
      if (lo >= hi) go({ lo, hi, pos: lo, asked }, 'details');
      else go({ lo, hi, asked }, 'compare');
    };
    // the two boxes side by side: the game being ranked, then the one it is up against
    const duelCard = (name, isNew) => {
      const cls = this.sbArtClass(this.sbGame(name));
      return { name, artClass: cls, hasImg: !!cls, noImg: !cls, aria: 'I like ' + name + ' better', pick: () => answer(isNew) };
    };
    const maxAsk = Math.max(1, Math.ceil(Math.log(tier.length + 1) / Math.log(2)));

    const friends = this.sbPeople().friends.map((f) => f.short);
    const players = d.players || ['You'];
    // Guests: people at the table without a Boardgamr account. The ones added to this play, or the ones you logged recently.
    const guests = d.guests || (db.guests || []).slice(0, 6);
    const isGuest = (name) => guests.indexOf(name) >= 0;
    const tableName = (name) => (isGuest(name) ? name + ' (guest)' : name);
    const coop = !!(g && g.isCoop);
    const scoreKind = g ? g.scoreKind : '';
    const scores = d.scores || {};
    const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : null; };
    // who leads on points, once everyone at the table has a score
    const topOf = (sc, table) => {
      const vals = table.map((p) => ({ name: p, score: num(sc[p]) }));
      if (table.length < 2 || vals.some((x) => x.score === null)) return { name: '', tied: false };
      const best = Math.max.apply(null, vals.map((x) => x.score));
      const lead = vals.filter((x) => x.score === best);
      return { name: lead.length === 1 ? lead[0].name : '', tied: lead.length > 1 };
    };
    // any change at the table (who is playing, a score): keep the winner in step
    const seat = (table, sc) => {
      const patch = { players: table, scores: sc };
      let winner = d.winner || '';
      if (winner && ['Nobody', 'Team', 'Game'].indexOf(winner) < 0 && table.indexOf(winner) < 0) winner = '';
      if (scoreKind === 'pts' && !d.winnerManual) {
        const top = topOf(sc, table);
        if (top.name) { winner = top.name; patch.winnerAuto = true; } else if (d.winnerAuto) { winner = ''; patch.winnerAuto = false; }
      }
      patch.winner = winner;
      return patch;
    };
    const chip = (on) => ({ border: on ? '#E35D45' : '#EEDFD6', bg: on ? '#F6DAD3' : '#FFFFFF', text: on ? '#A83C29' : '#262033' });
    // anyone on Boardgamr can be found by name; only the people at the table show as meeples
    const people = this.sbPeople();
    const everyone = [].concat(people.friends.map((p) => ({ p, sub: 'Friend' })), people.nearby.map((p) => ({ p, sub: 'On Boardgamr' })), people.requests.map((p) => ({ p, sub: 'Friend request' })));
    const playerChips = players.map((name) => {
      const on = players.indexOf(name) >= 0;
      const toggle = () => {
        if (name === 'You') return;
        go(seat(on ? players.filter((p) => p !== name) : players.concat([name]), scores));
      };
      // each person's own meeple; guests take the same colours as on the score sheet
      const friend = (everyone.find((x) => x.p.short === name) || {}).p;
      const guestColors = ['#E7A63E', '#9A2EAB', '#E75AAE', '#0A8F08', '#8CC7E8', '#FFFFFF'];
      const color = name === 'You' ? this.sbYou() : friend ? friend.color : guestColors[Math.max(0, guests.indexOf(name)) % guestColors.length];
      return Object.assign({ name: tableName(name), toggle, pressed: on ? 'true' : 'false' }, chip(on), { color, border: 'transparent', bg: 'transparent', text: '#262033' });
    });
    const seated = (n) => players.some((x) => x.toLowerCase() === n.toLowerCase());
    const onBoard = (n) => everyone.some((x) => x.p.short.toLowerCase() === n.toLowerCase());
    const addGuest = (typed) => {
      const raw = (typeof typed === 'string' ? typed : d.guestName || '').trim().replace(/\s+/g, ' ').slice(0, 24);
      const name = guests.find((n) => n.toLowerCase() === raw.toLowerCase()) || raw;
      if (!name) { go({ guestError: 'Type the guest\u2019s name first.' }); return; }
      if (seated(name)) { go({ guestError: name + ' is already at the table.' }); return; }
      if (onBoard(name)) { go({ guestError: name + ' is already on Boardgamr. Search for them above, or add an initial.' }); return; }
      go(Object.assign(seat(players.concat([name]), scores), { guests: guests.filter((n) => n !== name).concat([name]), guestName: '', guestError: '', guestOpen: false, playerSearch: '' }));
    };
    const typedName = (d.playerSearch || '').trim().replace(/\s+/g, ' ');
    const playerHits = !typedName ? [] : this.sbFindPlayers(everyone, guests, typedName, seated)
      .map((x) => Object.assign(x, { pick: () => go(Object.assign(seat(players.concat([x.key]), scores), { playerSearch: '' })) }));
    const guestAsk = !!typedName && !seated(typedName) && !onBoard(typedName) && !guests.some((n) => n.toLowerCase() === typedName.toLowerCase());
    const setScore = (name) => (e) => {
      const next = Object.assign({}, scores, { [name]: e.target.value });
      go(scoreKind === 'pts' ? seat(players, next) : { scores: next });
    };
    const scoreRows = scoreKind === 'team'
      ? [{ name: 'Team score', value: scores.Team === undefined ? '' : scores.Team, set: setScore('Team'), aria: 'Team score' }]
      : players.map((p) => ({ name: tableName(p), value: scores[p] === undefined ? '' : scores[p], set: setScore(p), aria: 'Score for ' + p }));
    const lead = scoreKind === 'pts' ? topOf(scores, players) : { name: '', tied: false };
    let scoreNote = 'Optional. Fill in everyone\u2019s score and the highest is set as the winner.';
    if (scoreKind === 'team') scoreNote = 'Optional.' + (g && g.scoreMax ? ' Out of ' + g.scoreMax + '.' : '');
    else if (players.length < 2) scoreNote = 'Optional. Add the other players above to compare scores.';
    else if (lead.name && d.winnerAuto) scoreNote = (lead.name === 'You' ? 'You have the highest score, so you are' : lead.name + ' has the highest score, so ' + lead.name + ' is') + ' set as the winner. Change it below if a tiebreak says otherwise.';
    else if (lead.tied) scoreNote = 'Tied at the top on points. Pick who took the tiebreak below.';
    const winnerNames = coop ? ['Team', 'Game'] : players.concat(['Nobody']);
    const winnerLabels = { Team: 'We beat the game', Game: 'The game beat us', Nobody: 'No winner' };
    const wchip = (on) => ({ border: on ? '#4C8B67' : '#EEDFD6', bg: on ? '#E1EFE6' : '#FFFFFF', text: on ? '#2E6B48' : '#262033' });
    const winnerChips = winnerNames.map((name) => Object.assign({ name: winnerLabels[name] || tableName(name), pick: () => go({ winner: name, winnerManual: true, winnerAuto: false }) }, wchip(d.winner === name)));

    // Optional advanced ratings: start from what is already saved for this game
    const facets = this.sbFacets();
    const adv = d.adv || (db.adv || {})[d.game] || {};
    const advCount = facets.filter((f) => adv[f.key] >= 1).length;
    const advRows = facets.map((f) => {
      const v = adv[f.key] || 0;
      return {
        label: f.label, hint: f.hint,
        stars: [1, 2, 3, 4, 5].map((n) => ({
          label: f.label + ': ' + n + (n === 1 ? ' star' : ' stars') + (v === n ? ', tap to clear' : ''),
          fill: v >= n ? '#E7A63E' : 'none',
          pick: () => go({ adv: Object.assign({}, adv, { [f.key]: v === n ? 0 : n }) }),
        })),
      };
    });

    const submit = () => {
      const name = d.game;
      if (!name) return;
      let nextRanked = ranked;
      if (!d.keep || !existing) {
        const stars = d.stars || (existing ? existing.stars : 3);
        const above = others.filter((r) => r.stars > stars).length;
        const idx = above + Math.min(d.pos || 0, tierOf(stars).length);
        nextRanked = others.slice(0, idx).concat([{ name, stars }], others.slice(idx));
      }
      const won = d.winner === 'You' || d.winner === 'Team';
      const wins = Object.assign({}, db.wins);
      if (won) wins[name] = (wins[name] || 0) + 1;
      const plays = Object.assign({}, db.plays);
      plays[name] = (plays[name] || 0) + 1;
      const entry = { id: BG.id('p'), game: name, when: d.when || this.sbToday(), players, winner: d.winner || '', stars: d.keep && existing ? existing.stars : (d.stars || 0), review: (d.review || '').trim(), vis: d.vis === 'friends' ? 'friends' : 'public', ranked: !(d.keep && existing) };
      const guestList = players.filter((p) => isGuest(p));
      if (guestList.length) entry.guests = guestList;
      if (scoreKind === 'pts') {
        const list = players.map((p) => ({ name: p, score: num(scores[p]) })).filter((x) => x.score !== null);
        if (list.length) entry.scores = list;
      } else if (scoreKind === 'team' && num(scores.Team) !== null) entry.teamScore = num(scores.Team);
      // keep the filled-in score sheet, unless the scores were changed afterwards
      const sheets = Object.assign({}, db.sheets || {});
      if (d.sheet) {
        if (Object.keys(d.sheet.totals).every((p) => num(scores[p]) === num(d.sheet.totals[p])) && (scoreKind === 'team' || players.length === d.sheet.cols.length)) entry.sheet = d.sheet;
        delete sheets[name];
      }
      const advMine = {};
      facets.forEach((f) => { if (adv[f.key] >= 1 && adv[f.key] <= 5) advMine[f.key] = adv[f.key]; });
      const advAll = Object.assign({}, db.adv || {});
      if (advCount) advAll[name] = advMine; else delete advAll[name];
      const recentGuests = guestList.concat((db.guests || []).filter((n) => guestList.indexOf(n) < 0)).slice(0, 8);
      const wasWished = (db.wishlist || []).indexOf(name) >= 0;
      const owned = (db.owned || []).indexOf(name) >= 0 ? db.owned : (db.owned || []).concat([name]);
      const before = this.sbProfile(db);
      const st0 = this.sbStanding(db);
      const next = this.sbSave(db, {
        ranked: nextRanked, wins, plays, owned, log: [entry].concat(db.log || []), adv: advAll, guests: recentGuests, sheets,
        wishlist: (db.wishlist || []).filter((n) => n !== name),
        unlocked: wasWished ? [name].concat((db.unlocked || []).filter((n) => n !== name)) : (db.unlocked || []),
      });
      const after = this.sbProfile(next);
      const st1 = this.sbStanding(next);
      const your = this.sbYour(next, name);
      const table = this.sbTable(next, name);
      let moved = 0;
      let movedTo = '';
      after.positions.forEach((p, i) => {
        const delta = p - before.positions[i];
        if (Math.abs(delta) > Math.abs(moved)) { moved = delta; movedTo = delta < 0 ? this.sbAxes()[i].a.label : this.sbAxes()[i].b.label; }
      });
      const changed = before.name !== after.name;
      const sc = this.sbScores(entry);
      this.setState({
        logStep: 'done',
        logResult: {
          game: name,
          hasScores: sc.has, scoreLine: sc.has ? (sc.isTeam ? sc.long : 'Final scores: ' + sc.long) : '',
          hasAdv: advCount > 0, advLine: advCount + (advCount === 1 ? ' advanced rating' : ' advanced ratings') + ' added to ' + name + '\u2019s page.',
          line: name + (d.keep && existing ? ' stays' : ' is now') + ' at ' + your.score + '\u2605.',
          hasWin: won,
          winLine: won ? 'Win ' + wins[name] + ' on ' + name + (table.of > 1 ? ' \u2014 you are #' + table.rank + ' of ' + table.of + ' at your table for this game.' : '.') : '',
          ptsLine: '+' + (st1.points - st0.points) + ' pts \u00b7 Boardgamr rank ' + st1.rankLabel + ' \u00b7 ' + st1.level,
          typeLine: !after.isTyped ? after.blurb : !before.isTyped ? 'Your player type is ' + after.name + '.' : changed ? 'Your player type is now ' + after.name + '.' : (moved ? 'Still ' + after.name + ' \u2014 this nudged you ' + Math.abs(moved) + (Math.abs(moved) === 1 ? ' point' : ' points') + ' toward ' + movedTo + '.' : 'Still ' + after.name + '.'),
          wasUnlocked: wasWished,
          unlockLine: name + ' is unlocked from your cabinet and on your shelf.',
        },
      });
    };

    const back = () => {
      if (step === 'rating') this.setState({ logStep: 'game' });
      else if (step === 'compare' || step === 'details') this.setState({ logStep: 'rating' });
      else if (step === 'review') this.setState({ logStep: 'details' });
    };
    // the notebook turns a page when you move on to the next section, never when it first opens
    const pageOrder = ['game', 'rating', 'compare', 'details', 'review', 'done'];
    const was = this._sbPage || { step: 'closed', n: 0 };
    if (was.step !== step) this._sbPage = { step, n: was.step !== 'closed' && pageOrder.indexOf(step) > pageOrder.indexOf(was.step) ? was.n + 1 : 0 };
    const turns = (this._sbPage || was).n;
    const q = (S.logSearch || '').toLowerCase();
    const options = (step === 'game' ? this.sbFind(q) : []).slice(0, 12).map((x, i, all) => ({
      name: x.name, hasSlot: true, hasImg: true, artClass: this.sbArtClass(x), sub: this.sbYour(db, x.name).line,
      pick: () => go({ game: x.name, adv: undefined, advOpen: false, scores: {}, winner: '', winnerAuto: false, winnerManual: false }, 'rating'),
    }));
    const shown = d.stars || (existing ? existing.stars : 0);
    const need = Math.max(0, 3 - ranked.length);
    return {
      isOpen: step !== 'closed', isGame: step === 'game', isRating: step === 'rating', isCompare: step === 'compare',
      isDetails: step === 'details', isReview: step === 'review', isDone: step === 'done',
      spiral: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], turnClass: turns ? (turns % 2 ? 'sb-turn-a' : 'sb-turn-b') : '',
      open, start: () => open(''), close, back,
      // the notebook button opens its cover and turns a page, then the log pop-up appears
      noteClass: S.noteTurning || step !== 'closed' ? 'sb-note-turn' : '',
      turn: () => {
        if (S.noteTurning) return;
        if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { open(''); return; }
        this.setState({ noteTurning: true });
        setTimeout(() => { if (this._sbAlive === false) return; this.setState({ noteTurning: false }); open(''); }, 180);
      },
      canBack: (step === 'rating' && !d.preset) || step === 'compare' || step === 'details' || step === 'review',
      search: S.logSearch || '', setSearch: (e) => this.setState({ logSearch: e.target.value }), options, noOptions: options.length === 0 && !!(this._sbLib || this._sbLibFailed),
      game: d.game || '',
      stars: [1, 2, 3, 4, 5].map((n) => ({ label: n + (n === 1 ? ' star' : ' stars'), fill: shown >= n ? '#E7A63E' : 'none', pick: () => pickStars(n) })),
      hasExisting: !!existing,
      keepLine: existing ? 'You already have it at ' + this.sbYour(db, existing.name).score + '\u2605. Pick stars to re-rank it, or keep it where it is.' : '',
      keep: () => go({ keep: true, stars: existing ? existing.stars : 0 }, 'details'),
      isLocked: !unlocked,
      lockLine: 'Rank ' + need + ' more ' + (need === 1 ? 'game' : 'games') + ' to unlock head-to-head picks.',
      isUnlocked: unlocked,
      unlockNote: 'Next: pick your favorite between it and other games you gave the same stars.',
      rival, starsNum: d.stars || 0,
      askLine: 'Comparison ' + ((d.asked || 0) + 1) + ' of up to ' + maxAsk + ' \u00b7 within your ' + (d.stars || 0) + '\u2605 games',
      duel: step === 'compare' ? [duelCard(d.game, true), duelCard(rival, false)] : [],
      when: d.when || '', setWhen: (e) => go({ when: e.target.value }),
      playerSearch: d.playerSearch || '', setPlayerSearch: (e) => go({ playerSearch: e.target.value }), playerHits, isFinding: !!typedName, isSeated: !!typedName && !playerHits.length && !guestAsk,
      guestAsk, guestAskLabel: 'Add \u201c' + typedName + '\u201d as a guest', addTyped: () => addGuest(typedName), canUnseat: players.length > 1,
      playerKey: (e) => { if (!e || e.key !== 'Enter') return; if (e.preventDefault) e.preventDefault(); if (playerHits.length) playerHits[0].pick(); else if (guestAsk) addGuest(typedName); },
      playerChips, winnerChips, winnerHeading: coop ? 'How did it go?' : 'Who won?',
      guestClosed: !d.guestOpen, guestOpen: !!d.guestOpen,
      openGuest: () => go({ guestOpen: true, guestError: '' }), cancelGuest: () => go({ guestOpen: false, guestName: '', guestError: '' }),
      guestName: d.guestName || '', setGuestName: (e) => go({ guestName: e.target.value, guestError: '' }),
      guestKey: (e) => { if (e && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); addGuest(); } },
      addGuest, hasGuestError: !!d.guestError, guestError: d.guestError || '',
      hasScores: !!scoreKind, scoreHeading: scoreKind === 'team' ? 'Team score (optional)' : 'Final scores (optional)', scoreRows, scoreNote,
      advOpen: !!d.advOpen, advExpanded: d.advOpen ? 'true' : 'false', advChevron: d.advOpen ? '180deg' : '0deg',
      toggleAdv: () => go({ advOpen: !d.advOpen }),
      advCountLine: advCount ? advCount + ' of ' + facets.length + ' rated' : 'Game length, art style, user interface, player interaction and more',
      advRows,
      seeGame: () => { this.sbSave(this.sbLoad(), { page: { game: (S.logResult || {}).game || d.game, from: this._sbHere } }); shut(); },
      hereGame: !!o.game && (S.logResult || {}).game === o.game, awayGame: !o.game || (S.logResult || {}).game !== o.game,
      sheetLocal: !!o.onSheet, sheetLink: !o.onSheet, onSheet: () => { if (o.onSheet) o.onSheet(d); },
      toSheet: () => { this.sbSave(this.sbLoad(), { page: { game: d.game, from: this._sbHere, sheet: true, draft: d } }); shut(); },
      toReview: () => this.setState({ logStep: 'review' }),
      choose: (n) => go({ game: n, adv: undefined, advOpen: false, scores: {}, winner: '', winnerAuto: false, winnerManual: false }, 'rating'),
      review: d.review || '', setReview: (e) => go({ review: e.target.value }), submit,
      vis: [['public', 'Public'], ['friends', 'Friends only']].map((v) => { const on = (d.vis || 'public') === v[0]; return { label: v[1], on: on ? 'true' : 'false', bg: on ? '#262033' : 'transparent', text: on ? '#FBF1EC' : '#262033', pick: () => go({ vis: v[0] }) }; }),
      visLine: d.vis === 'friends' ? 'Only your friends will see this review.' : 'Anyone can read this review, with or without an account.',
      result: S.logResult || {},
      ranksLink: !o.onRanks, ranksLocal: !!o.onRanks,
      seeRanks: () => { this.setState({ logStep: 'closed' }); if (o.onRanks) o.onRanks(); },
      ranksIntent: () => this.sbIntent(this.sbLoad(), { to: 'collection', tab: 'ranks' }),
    };
  }

  // what each end of a scale is called when games are ranked on it (two per scale, in scale order)
  sbRankFor() { return ['strategy', 'party play', 'big groups', 'solo play', 'long sessions', 'quick play', 'board play', 'card play', 'co-op', 'competition']; }

  // ───────── Game page: everything about one game ─────────
  sbDetail(db, profile, opts) {
    const S = this.state || {};
    const o = opts || {};
    // remembers which game to show; the link that was pressed then opens the Game page
    const open = (name) => this.sbSave(this.sbLoad(), { page: { game: name, from: this._sbHere } });
    const g = this.sbGame(o.game);
    if (!g) return { open, rows: [], facts: [], adv: [] };
    const axes = this.sbAxes();
    const total = this.sbCatalog().length;
    const your = this.sbYour(db, g.name);
    const table = this.sbTable(db, g.name);
    const match = this.sbMatch(profile, g);
    const rankFor = this.sbRankFor();
    const rows = this.sbRows(g.t, (i, leanA, pole, even) => {
      if (!g.isListed) return '';
      const place = leanA ? g.rankA[i] : g.rankB[i];
      return even || place > 10 ? '' : 'Our #' + place + ' pick of ' + total + ' for ' + rankFor[i * 2 + (leanA ? 0 : 1)];
    });
    const leans = g.t.map((t, i) => ({ abs: Math.abs(t - 50), pole: t < 50 ? axes[i].a : axes[i].b })).sort((x, y) => y.abs - x.abs);
    const same = [];
    const stretch = [];
    g.t.forEach((t, i) => {
      const ps = profile.scores[i];
      if (Math.abs(ps) < 0.15 || Math.abs(t - 50) < 12) return;
      const gp = t < 50 ? axes[i].a : axes[i].b;
      if ((ps < 0) === (t < 50)) same.push(gp.label); else stretch.push(gp.label);
    });
    const wished = (db.wishlist || []).indexOf(g.name) >= 0;
    const owned = (db.owned || []).indexOf(g.name) >= 0;
    const shops = this.sbVenues().filter((v) => v.stock.indexOf(g.name) >= 0);
    const wins = (db.wins || {})[g.name] || 0;
    // Advanced ratings: the players' average on each, where the game ranks for it, and your own if you gave one
    const mineAdv = (db.adv || {})[g.name] || {};
    const facets = this.sbFacets();
    const anyMine = facets.some((f) => mineAdv[f.key] >= 1);
    const adv = facets.map((f, i) => {
      const mine = mineAdv[f.key] || 0;
      if (!g.adv || !g.adv[i]) return { label: f.label, avg: mine ? mine.toFixed(1) : '\u2013', pct: mine * 20 + '%', rankLine: mine ? 'yours only' : 'not rated yet', note: mine ? 'You rated it ' + mine + ' of 5' : f.hint, noteText: mine ? '#2E6B48' : '#6B6470', noteWeight: mine ? 600 : 400 };
      const avg = g.adv[i];
      return {
        label: f.label, avg: avg.toFixed(1), pct: Math.round((avg / 5) * 100) + '%', rankLine: '#' + g.advRank[i] + ' of the games rated',
        note: mine ? 'You rated it ' + mine + ' of 5' : f.hint, noteText: mine ? '#2E6B48' : '#6B6470', noteWeight: mine ? 600 : 400,
      };
    });
    const best = (db.log || []).filter((p) => p.game === g.name).map((p) => ({ p, s: this.sbScores(p) }))
      .filter((x) => x.s.has && typeof x.s.mine === 'number').sort((x, y) => y.s.mine - x.s.mine)[0];
    const high = this.sbHighScores(db, g);
    return Object.assign({
      hasHigh: high.has, highBoards: high.boards, highUnit: g.scoreKind === 'team' ? 'Best team score' + (g.scoreMax ? ', out of ' + g.scoreMax : '') : 'Best score per player, in points',
      adv, advLine: !g.adv ? (anyMine ? 'Yours are the first.' : 'Be the first: add yours when you log a play.') : 'Optional extra ratings from ' + this.sbNum(g.advN) + (g.advN === 1 ? ' player' : ' players') + (anyMine ? ', yours included.' : '. Add yours when you log a play.'),
      hasBest: !!best, bestLabel: best && best.s.isTeam ? 'Best team score' : 'Your best score',
      bestLine: best ? best.s.mine + (best.s.isTeam ? (g.scoreMax ? ' of ' + g.scoreMax : '') : ' pts') + ' \u00b7 ' + this.sbDate(best.p.when) : '',
      open, name: g.name, color: g.color, tag: g.tag, blurb: g.blurb,
      facts: [g.players, g.time, g.format, g.mode].map((label) => ({ label })),
      rankLabel: g.votes ? '#' + g.rank : '\u2013', rankOf: g.votes ? 'of ' + this.sbNum(this._sbRated || 0) + (this._sbRated === 1 ? ' ranked game' : ' ranked games') : 'not ranked yet', ratingText: this.sbRating(g),
      ranksLine: this.sbFrom(g),
      lovedNote: g.isBare ? 'we need its details first' : 'are the best match',
      lovedBy: g.isBare ? 'Best match not known yet' : leans[0].pole.plural + ' and ' + leans[1].pole.plural,
      yourLine: your.isRanked ? your.line.replace('You: ', '') + ' \u00b7 score ' + your.score + ' \u00b7 #' + your.overall + ' overall' : 'Not ranked yet',
      tableLine: wins ? wins + (wins === 1 ? ' win' : ' wins') + ' \u00b7 #' + table.rank + ' of ' + table.of + ' at your table' : 'No wins logged yet',
      rows,
      basisLine: g.isBare ? 'We need its details before we can place it on these scales.' : !g.isListed ? 'Placed on each scale from the box alone (' + g.players + ', ' + g.time + ', ' + g.format.toLowerCase() + ', ' + g.mode.toLowerCase() + ').' : 'Placed on each scale by Boardgamr, from how it plays and the game\u2019s own description: ' + g.players + ', ' + g.time + ', ' + g.format.toLowerCase() + ', ' + g.mode.toLowerCase() + '.',
      matchLabel: this.sbHas(db, 'match') ? match + '%' : '?', typeName: profile.name,
      matchLine: !this.sbHas(db, 'match') ? 'Rank or log ' + this.sbLeft(db, 'match') + ' to see how well it fits you.' : same.length ? 'Fits your ' + same.join(', ') + ' side.' : 'New territory for your play style.',
      hasStretch: stretch.length > 0 && this.sbHas(db, 'match'), stretchLine: 'A stretch on ' + stretch.join(', ') + '.',
      rankItLabel: your.isRanked ? 'Log another play' : 'Rank it',
      rankIt: () => { if (o.rank) o.rank(g.name); },
      canWish: !owned, isOwned: owned,
      wishLabel: wished ? 'In your cabinet' : 'Add to wishlist', wishBg: wished ? '#E1EFE6' : '#FFFFFF', wishText: wished ? '#2E6B48' : '#262033',
      toggleWish: () => this.sbSave(db, { wishlist: wished ? db.wishlist.filter((n) => n !== g.name) : (db.wishlist || []).concat([g.name]) }),
      priceLabel: this.sbPriceText(g), buyLabel: g.isListed ? 'Buy \u00b7 $' + g.price : !g.price ? 'Where to buy' : 'Where to buy \u00b7 ' + this.sbPriceText(g).replace('About', 'about'),
      stockLine: !g.isListed ? this.sbPriceNote(g) : shops.length ? 'In stock at ' + shops.length + (shops.length === 1 ? ' shop' : ' shops') + ' near you' : 'Online only right now',
      buyLink: g.isListed || g.price > 0 || !g.isCustom,
      buyIntent: () => this.setState({ buyFor: g.name, navOpen: false }),
    }, this.sbCover(g));
  }

  // ───────── Roll the die: a random game you have not ranked, with how well it fits you ─────────
  sbDice(db, profile, opts) {
    const S = this.state || {};
    const o = opts || {};
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const taken = (db.ranked || []).map((r) => r.name);
    const wide = S.diceOpen ? this.sbLibrary().slice(0, 1500) : [];   // the better-known part of the catalogue
    const fresh = this.sbCatalog().concat(wide).filter((g) => taken.indexOf(g.name) < 0);
    const pool = fresh.length ? fresh : this.sbCatalog();
    const pick = () => {
      const rest = pool.filter((g) => g.name !== S.diceGame);
      const from = rest.length ? rest : pool;
      return from[Math.floor(Math.random() * from.length)].name;
    };
    const face = () => 1 + Math.floor(Math.random() * 6);
    // how far to turn the die so each number faces front; it starts on five
    const pose = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }[S.diceFace || 5];
    const roll = () => {
      if (S.diceSpinning) return;
      if (still) { this.setState({ diceFace: face(), diceGame: pick(), diceOpen: true, diceSpinning: false, navOpen: false }); return; }
      this.setState({ diceFace: face(), diceSpinning: true, diceOpen: true, navOpen: false });
      setTimeout(() => { if (this._sbAlive !== false) this.setState({ diceSpinning: false, diceGame: pick() }); }, 1300);
    };
    const open = !!S.diceOpen;
    const spinning = !!S.diceSpinning;
    const g = this.sbGame(S.diceGame);
    const match = g ? this.sbMatch(profile, g) : 0;
    const verdict = match >= 80 ? 'A natural fit for ' + profile.name + '.'
      : match >= 65 ? 'A good fit for ' + profile.name + '.'
        : match >= 50 ? 'A stretch for ' + profile.name + ', which is the point of rolling.'
          : 'A wildcard: well outside your usual style.';
    return {
      isOpen: open, isRolling: spinning || (open && !g), isShown: !spinning && !!g, hasGame: !!g, isIdle: !spinning && !g,
      toggle: () => { if (open) this.setState({ diceOpen: false }); else roll(); },
      roll, close: () => this.setState({ diceOpen: false }),
      spinClass: spinning ? 'sb-die-roll' : '', rx: pose[0], ry: pose[1],
      title: g ? g.name : '', color: g ? '#FFFFFF' : '#262033', artClass: this.sbArtClass(g), blurb: g ? g.blurb : '',
      facts: g ? g.players + ' \u00b7 ' + g.time + ' \u00b7 ' + g.mode : '',
      matchLabel: this.sbHas(db, 'match') ? match + '% match' : 'Match locked', verdict: this.sbHas(db, 'match') ? verdict : db.isGuest ? 'Create a profile to see how well this fits you.' : 'Rank or log ' + this.sbLeft(db, 'match') + ' to see your matches.',
      view: () => { if (g && o.view) o.view(g.name); },
      rollLabel: g ? 'Roll again' : 'Roll the die',
    };
  }

  // One game's sources, for the pop-up
  sbScoreNotes() {
    const name = (this.state || {}).scoreFor;
    const g = name ? this.sbGame(name) : null;
    if (!g || !g.avg) return [];
    return [[name + ': ' + g.avg.stars.toFixed(2) + ' out of 5', g.avg.parts.map((x) => x.name + ': ' + x.was.toFixed(1) + ' out of ' + x.scale + ' from ' + this.sbNum(x.n) + (x.n === 1 ? ' rating' : ' ratings') + ', as of ' + x.asOf + '. On our scale: ' + x.stars.toFixed(2) + '.').join(' '), g.avg.parts.map((x) => ({ label: 'See ' + name + ' on ' + x.name, href: x.href }))]];
  }

  // ───────── Where to buy ─────────
  // Affiliate links, all in one place. amazonTag: the Amazon.ca Associates ID, blank until the account exists.
  // shops: a shop's own affiliate address, by its id in mtlPlaces, once it gives us one.
  buyAffiliates() {
    return { amazonTag: '', shops: {} };
  }

  // Opens Amazon.ca on the game. The Store page and every "Where to buy" list use this
  sbAmazon(name) {
    const tag = this.buyAffiliates().amazonTag;
    return 'https://www.amazon.ca/s?k=' + encodeURIComponent(name + ' board game') + (tag ? '&tag=' + encodeURIComponent(tag) : '');
  }

  sbBuy() {
    const name = (this.state || {}).buyFor || '';
    const own = this.buyAffiliates();
    const places = name ? this.mtlPlaces() : [];
    const close = () => this.setState({ buyFor: '' });
    return {
      isOpen: !!name, title: 'Where to buy ' + name, close, key: (e) => { if (e && e.key === 'Escape') close(); },
      links: !name ? [] : [{ name: 'Amazon.ca', line: 'Search for ' + name, href: this.sbAmazon(name) }]
        .concat(['valet', 'halte', 'facetoface', 'expedition'].map((id) => places.find((v) => v.id === id)).filter(Boolean).map((v) => ({ name: v.name, line: 'Montr\u00e9al shop, ' + v.area, href: own.shops[v.id] || v.site + (v.site.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=boardgamr&utm_medium=referral' }))),
    };
  }

  // The bottom ribbon and the short pages it opens
  sbFooter(contact) {
    const pages = {
      about: { title: 'About Boardgamr', parts: [
        ['Beta', 'You are trying Boardgamr early. Things may break or change, and test data may be cleared.'],
        ['What it is', 'Boardgamr is a place to log the board and card games you play, rank them against each other, and find your next one.'],
        ['Who it is for', 'Anyone who plays: regulars with a full shelf, people learning their first game, and the caf\u00e9s and shops that bring them together.'],
        ['Where we are', 'We are starting in Montr\u00e9al.']] },
      partners: { title: 'Partnerships', parts: [
        ['Shops and caf\u00e9s', 'We want to list local shops, their stock and their events, so players can find a game nearby.'],
        ['Publishers', 'Send us news, box images and release dates for your games.'],
        ['Get in touch', 'Tell us who you are and what you have in mind.']] },
      ads: { title: 'Advertise', parts: [
        ['Reach players', 'Ask us about promoting a game, a shop or an event on Boardgamr.'],
        ['Our rule', 'Ads are always labelled, and they never change a rank, a rating or a match score.']] },
      expert: { title: 'Become an Expert', parts: [
        ['What experts do', 'Write guides that recommend games to each type of player, and share their latest picks with the people who follow them.'],
        ['Who we are looking for', 'Reviewers, caf\u00e9 and shop staff, designers, and players who know a corner of the hobby well.'],
        ['How to apply', 'Contact us with your name, the games you know best, and a link to something you have written or recorded, if you have one.']] },
      guidelines: { title: 'Community guidelines', draft: true, parts: [
        ['Be a good sport', 'Disagree about games, not about people. Harassment, hate and threats are not allowed.'],
        ['Keep it honest', 'Log games you played and scores you earned. Say so if you were paid or given a game to review.'],
        ['Meet safely', 'Choose a public place the first time you play with someone new, and do not share anyone\u2019s private details.'],
        ['Tell us', 'Every profile, post, comment, message and event has a Report button, and you can block anyone. We may remove posts or close accounts. If someone is in danger, call your local emergency number first.']] },
      privacy: { title: 'Privacy policy', draft: true, parts: [
        ['What we keep', 'Your email address, display name, full name and city if you add them, and the plays, ranks, reviews, lists, posts, events and messages you add. If you report a bug, we also get the page you were on and your browser type.'],
        ['Why', 'To run your account, show your profile and rankings, work out your player type and suggest games.'],
        ['Who sees it', 'Other players see your display name, player type, ranks, shelf, lists and public reviews. Signed-in players also see your city. If you add a full name, your friends see it. You can also show it to every signed-in player, or to nobody. When you log a play, it also shows in the journal of each player you add who has an account, and they can take it out. If you turn off your public profile, only your friends and the players you add to a play do. Your email address is never shown to other players.'],
        ['Messages', 'Messages are seen by the people in the chat. They are not encrypted end to end, so the Boardgamr team can read one if it is reported.'],
        ['People you play with', 'If you add a guest to a play, their name stays in your own account. Everyone else sees \u201cGuest\u201d.'],
        ['Who helps us run it', 'Supabase stores the accounts and data in Canada. Brevo sends the emails. GitHub hosts the pages and Google supplies the fonts, so they receive your IP address when a page loads.'],
        ['In your browser', 'We keep you signed in and save your work using your browser\u2019s storage. There are no ads or tracking.'],
        ['Your choices', 'You can edit or delete anything you add. Delete your whole account from your profile settings and it is removed right away.'],
        ['Still to fill in', '[Privacy officer and address, how long backups are kept, effective date]']] },
      terms: { title: 'Terms of use', draft: true, parts: [
        ['Your account', 'Keep your sign-in private. You are responsible for what is posted from your account.'],
        ['Your posts', 'You own what you write. By posting, you let Boardgamr show it on the site.'],
        ['Buying games', 'Boardgamr does not sell games. Links open other shops, and you buy from them under their own terms and prices.'],
        ['Still to fill in', '[Legal company name, minimum age, governing law, effective date]']] },
      scores: { title: 'How scores work', parts: !(window.BOARDGAMR || {}).outsideScores ? [
        ['Where scores come from', 'Every score is the average of the stars Boardgamr players gave the game. A game nobody has ranked yet has no score.'],
        ['The order of games', 'Games with few ranks are pulled toward the middle, so one 5-star rank does not beat a game many players love.'],
        ['What does not change a score', 'Ads and affiliate links never affect it.']] : this.sbScoreNotes().concat([
        ['The averaged rating (*)', 'A rating with an asterisk is a starting point, so games are not blank while Boardgamr is new. We take each source\u2019s public average, put it on a 5-star scale and average the sources. Every source counts the same.'],
        ['When our own score takes over', 'Once five Boardgamr players have ranked a game, their average becomes its Boardgamr score, with no asterisk. The averaged rating moves below it.'],
        ['Our sources so far'].concat([this.sbSources().map((x) => x.name + ' (scores out of ' + x.scale + ', as of ' + x.asOf + ')').join('; ') + '. We list each new source here.', this.sbSources().map((x) => ({ label: 'Visit ' + x.name, href: x.site }))]),
        ['Not connected', 'Our sources do not run, sponsor or endorse Boardgamr. The scores belong to the people who gave them. If something looks wrong, tell us.'],
        ['The order of games', 'Games with few ratings are pulled toward the middle, so one high score does not beat a game thousands of people love.']]) },
      affiliate: { title: 'Affiliate links', draft: true, parts: [
        ['How it works', 'Boardgamr does not sell games. Some links to other shops may earn us a commission when you buy, at no extra cost to you.'],
        ['What it does not change', 'Commissions never affect ranks, reviews or match scores.']] },
    };
    const link = (label, id) => ({ label, open: () => this.setState({ footPage: id, navOpen: false }) });
    const now = pages[(this.state || {}).footPage] || null;
    const close = () => this.setState({ footPage: '' });
    return {
      groups: [
        { title: 'Boardgamr', links: [link('About', 'about'), { label: 'Take the tour', open: () => this.setState({ startView: 'tour', startTour: 0, footPage: '', navOpen: false }) }, { label: 'Contact us', open: contact.open }] },
        { title: 'Work with us', links: [link('Partnerships', 'partners'), link('Advertise', 'ads'), link('Become an Expert', 'expert')] },
        { title: 'Policies', links: [link('Community guidelines', 'guidelines'), link('Privacy', 'privacy'), link('Terms', 'terms'), link('Affiliate links', 'affiliate'), { label: 'How scores work', open: () => this.setState({ footPage: 'scores', scoreFor: '', navOpen: false }) }] },
      ],
      hasNote: !!(window.BOARDGAMR || {}).outsideScores, note: () => this.setState({ footPage: 'scores', scoreFor: '', navOpen: false }),
      buy: this.sbBuy(),
      isOpen: !!now, title: now ? now.title : '', isDraft: !!now && !!now.draft,
      parts: now ? now.parts.map((p) => ({ head: p[0], body: p[1], links: p[2] || [] })) : [],
      close, key: (e) => { if (e && e.key === 'Escape') close(); },
      contact: (e) => { close(); contact.open(e); },
    };
  }

  sbTypePole(box) {
    const mean = [44, 31, 58, 32, 86];
    const spread = [25, 20, 31, 38, 23];
    let best = 0;
    let top = -1;
    box.forEach((x, i) => { const d = Math.abs(x - mean[i]) / spread[i]; if (d > top) { top = d; best = i; } });
    return this.sbAxes()[best][box[best] < mean[best] ? 'a' : 'b'];
  }

  // Our own guides, then the ones players wrote
  sbGuidePosts() {
    return this.sbHouseGuides().concat(BG.world.guides.filter((g) => g.by !== BG.uid).map((g) => Object.assign({}, g, { house: g.by === 'scoreboard', when: this.sbDate(BG.day(g.at)) })));
  }

  sbGuides(db, profile, open) {
    const S = this.state || {};
    const poles = [];
    this.sbAxes().forEach((ax, i) => { poles.push(Object.assign({ i, dir: -1 }, ax.a)); poles.push(Object.assign({ i, dir: 1 }, ax.b)); });
    const mine = (db.guides || []).map((p) => Object.assign({}, p, { mine: true }));
    const lean = (p) => { const o = poles.find((x) => x.key === p.pole) || poles[0]; return profile.scores[o.i] * o.dir; };
    const posts = mine.concat(this.sbGuidePosts().sort((a, b) => (b.types ? 1 : 0) - (a.types ? 1 : 0) || lean(b) - lean(a)));
    const tile = (name) => {
      const g = this.sbGame(name);
      const color = g ? g.color : '#262033';
      return Object.assign({ name, short: name.split(':')[0], color, ink: color === '#E7A63E' || color === '#E35D45' ? '#262033' : '#FFFFFF' }, this.sbCover(g));
    };
    const face = (p) => {
      const me = this.sbYou();
      const x = p.mine ? { id: '', name: 'You', initials: 'Me', color: me, isExpert: false } : this.sbAuthor(p);
      const o = p.types ? { key: 'everyone', plural: 'everyone', color: '#C84B35', bg: '#F6E9DC', text: '#262033' } : poles.find((e) => e.key === p.pole) || poles[0];
      const words = (p.intro + ' ' + p.picks.map((k) => k[1]).join(' ')).split(/\s+/).length;
      return {
        x, id: p.id, by: x.id, pole: o.key, tone: o.color, title: p.title, teaser: p.intro.split('\n')[0], author: x.name, initials: x.initials, avatar: x.color, bg: o.bg, text: o.text,
        forLabel: 'For ' + o.plural, fits: !p.types && lean(p) >= 0.15, isTypes: !!p.types, openLabel: 'Read ' + p.title + ', by ' + x.name,
        see: () => this.sbSave(this.sbLoad(), { guide: { id: p.id, from: this._sbHere } }),
        meta: p.types ? p.when + ' \u00b7 4 min read' : p.when + ' \u00b7 ' + p.picks.length + ' games \u00b7 ' + Math.max(1, Math.ceil(words / 200)) + ' min read',
      };
    };
    const cards = posts.map((p) => Object.assign(face(p), {
      covers: p.picks.slice(0, 3).map((k) => tile(k[0])),
      open: () => this.setState({ guideId: p.id, guideWriting: false, navOpen: false }),
    }));

    const now = posts.find((p) => p.id === S.guideId) || null;
    let post = { paras: [], picks: [] };
    if (now) {
      const f = face(now);
      const following = db.following || {};
      const on = !!following[f.x.id];
      const listId = 'guide-' + now.id;
      const saved = (db.lists || []).some((l) => l.id === listId);
      post = Object.assign(f, {
        paras: now.intro.split('\n').filter((t) => t.trim()).map((line) => ({ line })),
        picks: now.picks.map((k) => {
          const g = this.sbGame(k[0]);
          return Object.assign(tile(k[0]), {
            why: k[1], facts: g ? [g.players, g.time, g.mode].join(' \u00b7 ') : '', matchLabel: g ? (this.sbHas(db, 'match') ? this.sbMatch(profile, g) + '% match for you' : 'Match locked') : '', open: () => open(k[0]),
          });
        }),
        followLabel: on ? 'Following' : 'Follow', followBg: on ? '#E1EFE6' : '#262033', followText: on ? '#2E6B48' : '#FBF1EC',
        follow: () => this.sbSave(db, { following: Object.assign({}, following, { [f.x.id]: !on }) }),
        covers: now.picks.slice(0, 3).map((k) => tile(k[0])), seeAuthor: f.x.id ? this.sbSee(f.x.id) : () => {}, authorHref: now.mine ? 'profile.html' : f.x.id ? 'player.html' : '#',
        isSaved: saved, canSave: !saved, isMine: !!now.mine, canFollow: f.x.isExpert, canReport: !now.mine && f.by !== 'scoreboard', report: () => this.sfReport('guide', now.id, f.x),
        save: () => this.sbSave(db, { lists: (db.lists || []).concat([{ id: listId, name: now.title, games: now.picks.map((k) => k[0]) }]) }),
        remove: () => { this.sbSave(db, { guides: (db.guides || []).filter((p) => p.id !== now.id) }); this.setState({ guideId: '' }); },
      });
    }

    // the draft stays put if the window is closed before publishing
    const d = Object.assign({ pole: 'strategic', title: '', intro: '', picks: [], q: '', error: '' }, S.guideDraft || {});
    const go = (patch) => this.setState({ guideDraft: Object.assign({}, d, { error: '' }, patch) });
    const chip = (on) => ({ pressed: on ? 'true' : 'false', bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' });
    const writing = !!S.guideWriting;
    const has = (name) => d.picks.some((k) => k[0] === name);
    const publish = () => {
      const error = !d.title.trim() ? 'Add a title first.' : !d.intro.trim() ? 'Write a short introduction.' : d.picks.length < 2 ? 'Recommend at least two games.'
        : d.picks.some((k) => !k[1].trim()) ? 'Say why you chose each game.' : '';
      if (error) { go({ error }); return; }
      const extra = Object.assign({}, db.extra || {});
      d.picks.forEach((k) => { const g = this.sbGame(k[0]); if (g && g.raw) extra[k[0]] = g.raw; });
      const id = BG.id('u');
      const made = { id, by: BG.uid || 'you', pole: d.pole, when: this.sbDate(this.sbToday()), title: d.title.trim(), intro: d.intro.trim(), picks: d.picks.map((k) => [k[0], k[1].trim()]) };
      this.sbSave(Object.assign({}, db, { extra }), { guides: [made].concat(db.guides || []) });
      this.setState({ guideWriting: false, guideDraft: null, guideId: id });
    };
    return {
      cards, post, isReading: !!now && !writing, isWriting: writing,
      write: () => this.setState({ guideWriting: true, guideId: '', navOpen: false }),
      close: () => this.setState({ guideWriting: false, guideId: '' }),
      types: poles.map((x) => Object.assign({ label: x.plural, pick: () => go({ pole: x.key }) }, chip(d.pole === x.key))),
      title: d.title, setTitle: (e) => go({ title: e.target.value }),
      intro: d.intro, setIntro: (e) => go({ intro: e.target.value }),
      q: d.q, setQ: (e) => go({ q: e.target.value }),
      found: (writing && d.q.trim() ? this.sbFind(d.q) : []).filter((g) => !has(g.name)).slice(0, 6).map((g) => ({ label: '+ ' + g.name, add: () => go({ picks: d.picks.concat([[g.name, '']]), q: '' }) })),
      picks: d.picks.map((k, i) => ({
        name: k[0], why: k[1], removeLabel: 'Remove ' + k[0], whyLabel: 'Why you recommend ' + k[0],
        setWhy: (e) => { const v = e.target.value; go({ picks: d.picks.map((x, n) => (n === i ? [x[0], v] : x)) }); },
        remove: () => go({ picks: d.picks.filter((x, n) => n !== i) }),
      })),
      hasError: !!d.error, error: d.error, publish,
    };
  }

  // Real places in Montreal. x and y are pixels on the 990 x 658 map, placed from the street address.
  mtlPlaces() {
    return [
      {"id": "moutarde", "name": "Le Colonel Moutarde", "kind": "cafe", "address": "4418 rue Saint-Denis", "area": "Plateau-Mont-Royal", "note": "Games café and cocktail bar with comfort food. Walk-ins only.", "site": "https://colonelmoutarde.ca/", "flip": 1, "dx": -13, "x": 568.49, "y": 329.86},
      {"id": "randolphql", "name": "Randolph Quartier Latin", "kind": "cafe", "address": "2041 rue Saint-Denis", "area": "Quartier Latin", "note": "Games pub with a large library and staff who teach the rules.", "site": "https://www.randolph.ca/randolph-pub-ludique-quartier-latin/", "flip": 0, "dx": 0, "x": 610.13, "y": 355.82},
      {"id": "randolphro", "name": "Randolph Rosemont", "kind": "cafe", "address": "6505 rue des Écores", "area": "Rosemont", "note": "The Randolph pub in Rosemont. Reserve for weekends.", "site": "https://www.randolph.ca/randolph-pub-ludique-rosemont/", "flip": 0, "dx": 0, "x": 540.19, "y": 239.06},
      {"id": "yvonne", "name": "Café Yvonne", "kind": "cafe", "address": "3778A rue Saint-Denis", "area": "Plateau-Mont-Royal", "note": "Small games café with coffee and homemade pastries.", "site": "https://www.facebook.com/cafeyvonne", "flip": 0, "dx": 0, "x": 592.6, "y": 345.52},
      {"id": "nexus", "name": "Nexus", "kind": "cafe", "address": "4075 boul. Saint-Laurent", "area": "Plateau-Mont-Royal", "note": "Entertainment centre with a board game lounge downstairs.", "site": "https://nexuschallenge.ca/fr", "flip": 1, "dx": 0, "x": 573.84, "y": 352.26},
      {"id": "joker", "name": "Joker Resto Ludique", "kind": "cafe", "address": "4330 rue Wellington", "area": "Verdun", "note": "Games restaurant and bar. Takes reservations.", "site": "https://www.jokerpub.ca/verdun/", "flip": 0, "dx": 16, "x": 607.01, "y": 562.15},
      {"id": "adversaire", "name": "L’Adversaire", "kind": "both", "address": "4303 rue Sainte-Catherine Est", "area": "Hochelaga-Maisonneuve", "note": "Games pub with its own shop, karaoke and trivia nights.", "site": "http://www.adversaire.ca/", "flip": 0, "dx": 0, "x": 692.14, "y": 227.73},
      {"id": "abyss", "name": "Abyss", "kind": "both", "address": "4490 rue Jean-Talon Est", "area": "Saint-Léonard", "note": "Games shop and pub in one. No fee to play, just order food or drinks.", "site": "https://www.abyssrestopub.ca/", "flip": 0, "dx": 0, "x": 553.14, "y": 154.03},
      {"id": "valet", "name": "Le Valet d’Coeur", "kind": "shop", "address": "4408 rue Saint-Denis", "area": "Plateau-Mont-Royal", "note": "Board games, role-playing, cards and puzzles in French and English.", "site": "http://www.levalet.com/", "flip": 0, "dx": 13, "x": 569.03, "y": 330.21},
      {"id": "strategie", "name": "Boutique Stratégie", "kind": "shop", "address": "3423 rue Saint-Denis", "area": "Plateau-Mont-Royal", "note": "Chess sets, strategy and logic games, and books.", "site": "http://strategygames.ca/boutique_jeux_strategie.html", "flip": 1, "dx": 0, "x": 605.79, "y": 352.99},
      {"id": "divertioz", "name": "Divertioz", "kind": "shop", "address": "150 rue Sainte-Catherine Ouest", "area": "Ville-Marie", "note": "Board games, logic toys, puzzles and model kits downtown.", "site": "http://www.divertioz.com/", "flip": 0, "dx": 0, "x": 611.31, "y": 387.21},
      {"id": "facetoface", "name": "Face to Face Games", "kind": "shop", "address": "1501 rue Barré, suite 201", "area": "Griffintown", "note": "Trading cards first, plus board games and tables to play at.", "site": "http://www.facetofacegames.com/", "flip": 0, "dx": 0, "x": 610.02, "y": 451.5},
      {"id": "expedition", "name": "L’Expédition", "kind": "shop", "address": "6571 rue Saint-Hubert", "area": "La Petite-Patrie", "note": "Trading cards, miniatures and board games, with tournaments.", "site": "https://www.expeditionjeux.com/", "flip": 1, "dx": 0, "x": 510.04, "y": 279.66},
      {"id": "halte", "name": "La Halte Ludique", "kind": "shop", "address": "7585 rue Saint-Hubert", "area": "Villeray", "note": "Neighbourhood games shop that also rents games.", "site": "https://halteludique.ca/", "flip": 1, "dx": 0, "x": 471.12, "y": 254.39},
      {"id": "chezgeeks", "name": "Chez Geeks", "kind": "shop", "address": "1460 rue Jean-Talon Est", "area": "Villeray", "note": "Card games, board games, role-playing and collectibles.", "site": "http://www.chezgeeks.com/", "flip": 0, "dx": 0, "x": 499.11, "y": 244.67},
      {"id": "tiktaktoc", "name": "Tik Tak Toc", "kind": "shop", "address": "3122 rue Masson", "area": "Rosemont", "note": "Toys, puzzles and board games on rue Masson.", "site": "http://www.tiktaktoc.ca/", "flip": 0, "dx": 0, "x": 589.12, "y": 232.59},
      {"id": "ludold", "name": "Jeux Ludold", "kind": "shop", "address": "6620 boul. des Galeries-d’Anjou", "area": "Anjou", "note": "New and used board games, plus rentals.", "site": "http://www.ludold.com/", "flip": 0, "dx": 0, "x": 635.83, "y": 63.98},
      {"id": "gklajeunesse", "name": "Game Keeper Lajeunesse", "kind": "shop", "address": "10810 rue Lajeunesse", "area": "Ahuntsic", "note": "Cards, role-playing and board games.", "site": "http://www.gamekeeperonline.com/", "flip": 0, "dx": 0, "x": 337.18, "y": 209.29},
      {"id": "gkverdun", "name": "Game Keeper Verdun", "kind": "shop", "address": "4430 rue Wellington", "area": "Verdun", "note": "Board games and trading cards on Wellington.", "site": "http://www.gamekeeperverdun.com/", "flip": 0, "dx": 0, "x": 606.75, "y": 566.21},
      {"id": "maitre", "name": "Le Maître du Jeu", "kind": "shop", "address": "4329 rue Wellington", "area": "Verdun", "note": "Independent board game shop with a wide range.", "site": "http://lemaitredujeu.ca/", "flip": 1, "dx": -18, "x": 606.02, "y": 562.92},
      {"id": "threekings", "name": "Three Kings Loot", "kind": "shop", "address": "5175 rue Sherbrooke Ouest", "area": "Notre-Dame-de-Grâce", "note": "Trading cards, board games and retro video games, with event tables.", "site": "http://www.threekingsloot.com/", "flip": 0, "dx": 0, "x": 501.43, "y": 507.08}
    ];
  }

  mtlLook(kind) {
    if (kind === 'both') return { flag: '#36B14A', base: '#F5CB1D', ink: '#4F5A10', label: 'Caf\u00e9 and shop' };
    if (kind === 'shop') return { flag: '#36B14A', base: '#36B14A', ink: '#155B27', label: 'Shop' };
    return { flag: '#F5CB1D', base: '#F5CB1D', ink: '#7A5C00', label: 'Caf\u00e9 or bar' };
  }

  // ───────── How to play: our own short guides, read on the site ─────────
  // Written by us in our own words. Rulebooks belong to their publishers: only add the real text or a file here once a publisher has said yes in writing.
  // Each guide: [goal, set up, on your turn, ending and scoring, easy to miss]
  sbGuideText() {
    return {
      "Catan": ["Be the first to reach 10 points on your own turn.", ["Lay out the island hexes and number tokens. The robber starts on the desert.", "Going round the table, everyone places one settlement and one road. Then go back the other way for a second of each.", "Take one resource for each hex touching your second settlement."], ["Roll both dice. Every settlement next to a hex with that number earns one of its resource, and every city earns two.", "Trade with other players, or with the bank at 4 for 1. A harbour gives you a better rate.", "Build with what you have. Road: brick, lumber. Settlement: brick, lumber, wool, grain. City: 3 ore, 2 grain. Development card: ore, wool, grain."], ["Settlements are worth 1 point and cities 2.", "Longest Road (5 or more in a row) and Largest Army (3 or more knights played) are worth 2 each.", "The game stops as soon as someone has 10 points on their turn."], ["On a 7, nobody collects. Anyone holding more than 7 cards discards half, and the roller moves the robber and steals a card.", "Settlements must always be at least two road lengths apart."]],
      "Wingspan": ["Have the most points after four rounds of filling your reserve with birds.", ["Everyone gets a player mat, 8 action cubes, 5 bird cards and one of each food.", "Keep any mix of birds and food you like, but pay 1 food for each bird you keep.", "Look at 2 bonus cards and keep 1."], ["Place a cube and take one of four actions: play a bird, gain food, lay eggs or draw bird cards.", "For the last three, the more birds you have in that habitat, the more you get.", "Then move the cube left along the row and use the brown power of each bird it passes, if you want."], ["You have 8 turns in the first round, then 7, 6 and 5. Each round ends with a shared goal to score.", "Add up birds, bonus cards, round goals, eggs, stored food and tucked cards."], ["Birds further along a row cost eggs as well as food.", "Pink powers work on other players' turns, so keep an eye on them."]],
      "Azul": ["Score the most points by tiling your wall.", ["Put out 5, 7 or 9 factory discs for 2, 3 or 4 players, and place 4 random tiles on each.", "The first player token goes in the middle of the table."], ["Pick one colour from one disc and take every tile of it. Push the rest of that disc into the middle.", "Or take every tile of one colour from the middle. The first person to do so also takes the first player token.", "Put your tiles in one pattern line. Each line holds one colour, and extra tiles fall to your floor line."], ["When all tiles are taken, each full pattern line moves one tile to the wall. It scores 1 point, or more when it touches others in its row or column.", "Floor tiles lose you points.", "The game ends after the round in which someone finishes a full row across. Then add 2 for each full row, 7 for each full column and 10 for each colour with all five tiles placed."], ["You cannot start a pattern line in a colour that its wall row already has.", "Pattern lines that are not full stay where they are for the next round."]],
      "Ticket to Ride": ["Score the most points by claiming train routes and joining the cities on your tickets.", ["Everyone takes 45 trains and 4 train cards.", "Deal 3 destination tickets each. Keep at least 2.", "Turn 5 train cards face up beside the deck."], ["Do one thing: draw train cards, claim a route or draw more tickets.", "Drawing cards gets you 2, from the face-up row or the deck. A face-up locomotive counts as both.", "To claim a route, play as many cards of its colour as it has spaces. Locomotives are wild.", "Drawing tickets gives you 3, and you must keep at least 1."], ["When someone has 2 trains or fewer left, everyone gets one last turn, that player included.", "Routes score more the longer they are, from 1 point for one train to 15 for six.", "Finished tickets add their points, and unfinished ones take theirs away. The longest continuous path earns 10 more."], ["You may claim only one route on a turn.", "With 2 or 3 players, only one side of a double route can be used."]],
      "Carcassonne": ["Score the most points from roads, cities, monasteries and fields.", ["Put the start tile in the middle and shuffle the rest face down.", "Everyone takes 8 meeples. One of them marks your place on the score track."], ["Draw a tile and place it so that every edge matches its neighbours.", "You may put one meeple on that tile, on a road, city, monastery or field that nobody has claimed yet.", "If you finished anything, score it and take the meeples on it back."], ["A finished road scores 1 a tile. A finished city scores 2 a tile and 2 for each shield. A monastery with tiles all round it scores 9.", "When the tiles run out, unfinished roads and cities score 1 a tile and 1 a shield, and a monastery scores 1 for itself and each tile around it.", "Each field scores 3 for every finished city it touches."], ["Meeples in fields stay there until the end of the game.", "If players tie for most meeples on something, each of them scores it in full."]],
      "Pandemic": ["Work together to find all four cures before time runs out.", ["Everyone gets a role and starts in Atlanta, which has a research station.", "Draw 9 infection cards. The first three cities get 3 cubes, the next three get 2 and the last three get 1.", "Deal the starting hands, then shuffle epidemic cards evenly through the player deck. Use 4, 5 or 6 for an easier or harder game."], ["Take up to 4 actions: move, build a research station, treat a disease, share a card or find a cure.", "Draw 2 player cards. If one is an epidemic, deal with it at once.", "Turn over infection cards for the current rate and add a cube to each city."], ["You all win the moment the fourth cure is found.", "You all lose at the eighth outbreak, if a colour runs out of cubes, or if there are no player cards left to draw."], ["A cure takes 5 cards of one colour at a research station.", "A city that should get a fourth cube has an outbreak instead, and spreads one cube to every neighbour.", "Your hand limit is 7 cards."]],
      "Uno": ["Be the first to get rid of all your cards.", ["Deal 7 cards each and turn one over to start the discard pile."], ["Play a card that matches the top one by colour, number or symbol, or play a wild.", "If you can't, draw one card. You may play it straight away if it fits.", "Skip misses a player, Reverse changes direction and Draw Two makes the next player pick up 2 and miss a turn."], ["The round ends when somebody plays their last card.", "If you keep score, that player earns points for every card left in the other hands. First to 500 wins."], ["Say \"Uno\" when you are down to one card. If someone catches you first, draw 2.", "You may only play a Wild Draw Four when you hold nothing in the current colour.", "Many homes stack Draw Two cards, but that is a house rule. Agree before you start."]],
      "Monopoly": ["Be the last player who is not bankrupt.", ["Everyone picks a token, starts on Go and takes $1,500.", "Shuffle Chance and Community Chest, and choose someone to be the bank."], ["Roll both dice and move. Doubles give you another roll, but three doubles in a row send you to jail.", "Land on a property nobody owns and you may buy it. If you don't, it goes to auction.", "Land on someone else's and you pay rent.", "Collect $200 each time you pass Go."], ["If you can't pay a debt even after selling buildings and mortgaging, you are bankrupt and out.", "For a shorter game, set a time limit. The player with the most cash and property wins."], ["Own every property of a colour to charge double rent and start building houses.", "Build evenly across a colour. After 4 houses, the next step is a hotel.", "Money on Free Parking is a house rule, and it makes the game longer."]],
      "Wavelength": ["Be the first team to 10 points by reading each other's minds.", ["Split into two teams. The team that goes second starts with 1 point.", "Each round, one player on the active team is the Psychic."], ["The Psychic draws a card with two opposites, such as hot and cold, spins the wheel and peeks at where the target is.", "They close the screen and give one clue that sits at that spot between the two.", "Their team talks it over and turns the dial to where they think the target is.", "The other team guesses whether the real spot is to the left or the right."], ["Open the screen. The dial scores 4 in the centre, then 3 or 2 as it gets further off.", "The other team scores 1 if it guessed the right side.", "First to 10 wins."], ["The Psychic must keep a straight face while the team talks.", "If your team scores 4 and is still behind, you go again."]],
      "Root": ["Be the first to 30 points, with a faction that plays unlike any other.", ["Each player takes a different faction and follows the set-up steps on its board.", "Deal 3 cards each."], ["Every turn has three parts: Birdsong, Daylight and Evening. Your faction board says what you can do in each.", "The Marquise de Cat builds up workshops, sawmills and recruiters. The Eyrie adds to a list of orders that it must carry out every turn. The Woodland Alliance spreads sympathy and then revolts. The Vagabond travels alone with items and quests.", "In Evening, draw cards and discard down to 5."], ["The first player to reach 30 points wins at once.", "From 10 points, you may play a dominance card and try to win by ruling certain clearings instead."], ["To move, you must rule the clearing you leave or the one you enter. You rule it when you have the most warriors and buildings there.", "In battle, roll two dice. The attacker takes the higher number and the defender the lower, but you can't hit more often than you have warriors there.", "Against the Alliance, the defender takes the higher number."]],
      "7 Wonders": ["Build the city worth the most points over three ages.", ["Everyone takes a wonder board and 3 coins.", "Use the cards marked for your number of players. Deal 7 cards each at the start of every age."], ["Everyone picks a card at the same time and reveals together.", "Use it in one of three ways: build it, tuck it under your wonder to build a stage, or discard it for 3 coins.", "Pass the rest of your hand on. Left in ages one and three, right in age two."], ["At the end of each age, compare shields with both neighbours. A win is worth 1, 3 or 5 points by age, and a loss costs 1.", "After age three, add military, coins (1 point for every 3), wonder stages, blue, yellow, green and purple cards."], ["You may buy a missing resource from a neighbour for 2 coins. They can't refuse.", "You can't build two cards with the same name.", "Each age has six turns. The last card in each hand is thrown away."]],
      "Just One": ["Guess as many of 13 mystery words as you can, as one team.", ["Shuffle and deal 13 cards into a pile.", "Everyone gets an easel and a pen."], ["The guesser takes a card without looking and stands it on their easel. They pick a number from 1 to 5, and that is the word.", "Everyone else secretly writes a one-word clue.", "Before the guesser looks, compare clues. Any that match are hidden.", "The guesser sees what is left and makes one guess, or passes."], ["A right guess scores the card. A pass loses that card. A wrong guess loses it and the next card in the pile too.", "When the pile is empty, count your cards. 13 is a perfect score."], ["Clues that are nearly the same, such as prince and princess, count as matching.", "Clues can't be made-up words, translations or part of the word itself."]],
      "Harmonies": ["Build the landscape with the most points, and give animals places to live.", ["Everyone takes a board.", "Fill each space on the central board with 3 random tokens, and turn 5 animal cards face up."], ["Take all 3 tokens from one space and place them on your board. This is the only step you have to do.", "Once a turn, you may take an animal card. You can have 4 on the go.", "Whenever your landscape matches the pattern on one of your animal cards, you may place a cube from it."], ["The end comes when the bag is empty or someone has 2 or fewer empty spaces. Finish the round so that everyone has had the same number of turns.", "Score trees, mountains, fields, buildings and water, then add the points on your animal cards."], ["Trees are green on top of up to 2 brown. Mountains stack up to 3 grey, and score only next to another mountain.", "A token with an animal cube on it can't be covered."]],
      "Brass: Birmingham": ["Finish with the most points after building industry through the canal and rail eras.", ["Everyone takes a player board, their industry tiles, link tiles and 17 pounds.", "Deal 8 cards each. Use only the board locations and cards for your number of players."], ["Take 2 actions, and discard a card for each. In the very first round you take only 1.", "You can build an industry, add canals or railways, develop, sell, take a loan, or scout for wild cards. You can also pass.", "At the end of the round, whoever spent least goes first in the next. Then everyone collects income."], ["Each era ends when the deck and all hands are empty.", "Score your links and every industry tile that has been flipped.", "After the canal era, links and level 1 industries leave the board. The game ends after the rail era."], ["Selling cotton, goods or pottery usually needs beer.", "A location card lets you build in that town. An industry card only works inside your own network.", "A loan gives you 30 pounds, but it drops your income by 3 levels."]],
      "Cockroach Poker": ["There is no winner, only one loser. Don't let it be you.", ["Shuffle and deal out all 64 cards. There are 8 each of 8 creatures."], ["Slide a card face down to another player and say what it is. You can lie.", "They can call it true or false, then turn it over. If they are right, you take the card face up in front of you. If they are wrong, they take it.", "Or they can peek, then pass it to someone who hasn't seen it, with the same claim or a new one.", "Whoever takes the card starts the next one."], ["You lose if you have 4 of the same creature face up in front of you.", "You also lose if it is your turn to pass a card and your hand is empty."], ["The last player who hasn't seen the card can't pass it on. They have to call it."]],
      "Spot It": ["Spot the match first. Any two cards share exactly one symbol.", ["Pick one of the mini-games. These steps are for the simplest one.", "Deal each player one card face down. The rest go in a pile in the middle, face up.", "On a count of three, everyone turns their card over."], ["All play at once. Find the symbol that is on both your card and the top of the pile.", "Call it out, take that card and put it on top of yours.", "Look for a match between your new card and the new top of the pile."], ["When the pile is gone, whoever took the most cards wins."], ["Symbols can be a different size on each card.", "To switch it around, deal out all the cards but one and race to get rid of yours."]],
      "Spirit Island": ["Play as spirits working together to drive the invaders off the island.", ["Each player takes a spirit and one part of the island.", "Set up the fear cards, the invader deck and the blight card. New players should pick a low-complexity spirit."], ["Spirit phase: grow, gain energy, then choose and pay for power cards.", "Use your fast powers.", "Invaders act: score any fear earned, then they ravage, build and explore in the lands shown.", "Use your slow powers, then clear damage and take the next round."], ["You win by clearing what the current terror level asks for. The more fear you cause, the less you need to clear.", "You lose if the blight runs out, a spirit has no presence left on the board, or the invader deck is empty when you need a card."], ["When invaders deal 2 or more damage to a land, it is blighted and you lose presence there.", "The Dahan strike back if they survive a ravage.", "Slow powers land after the invaders act, so plan a step ahead."]],
      "The Crew": ["Finish each mission together by making sure the right player wins the right cards.", ["Deal out all the cards. Whoever has the 4 rocket is commander and leads the first trick.", "Turn up the task cards that the mission asks for. Starting with the commander, take turns choosing them."], ["The leader plays a card and everyone else must follow its colour if they can.", "The highest card in that colour takes the trick, unless someone played a rocket. Rockets always win, highest first.", "Whoever wins the trick leads the next one."], ["To complete a task, win the trick that has that card in it.", "Do them all and you move on to the next mission. If one becomes impossible, deal again and retry. There are 50."], ["You can't talk about your hand.", "Once a mission, between tricks, you may show one card and mark it as your highest, lowest or only card of that colour. It can't be a rocket."]],
      "Gloomhaven: Jaws of the Lion": ["Fight through a story campaign together, one scenario at a time.", ["Each player picks one of four mercenaries.", "Open the scenario book to your mission. The map is printed on the page.", "The first five scenarios teach you the rules as you go, so start there."], ["Everyone secretly chooses 2 cards. The number on your leading card sets when you act.", "Turn over a card for each kind of monster, then act in order from the lowest number.", "On your turn, use the top half of one card and the bottom half of the other.", "Each attack turns over a modifier card, which can raise, lower or cancel the damage."], ["Meet the scenario's goal to win, then collect rewards and move the story on.", "You fail if every mercenary is exhausted."], ["Resting brings your discards back, but you lose one card each time. Your hand is your clock.", "You are exhausted when your health hits zero, or when you can neither play 2 cards nor rest.", "You can talk about plans, but not give exact numbers."]],
      "Codenames": ["Find all of your team's words before the other team finds theirs.", ["Split into two teams, and choose a spymaster for each.", "Lay out 25 words in a 5 by 5 grid.", "Only the spymasters see the key. The team that starts has 9 words to find and the other has 8."], ["Your spymaster gives a clue: one word and one number, for how many words it fits.", "The team touches words one at a time. A right guess lets them keep going, up to one more than the number.", "A neutral word or one of the other team's ends the turn."], ["The first team with all its words found wins.", "Touch the assassin and your team loses on the spot."], ["A clue can't use any word you can still see on the table.", "The team has to make at least one guess every turn.", "Spymasters: no faces, no hints."]],
      "Sea Salt & Paper": ["Collect sets of cards, and decide when to end the round.", ["Shuffle the deck and turn 2 cards over to start two discard piles."], ["Draw 2 cards from the deck, keep 1 and discard the other on either pile. Or take the top card of a discard pile.", "You may play pairs in front of you for points and an effect. Two crabs let you search a discard pile, two boats give you another turn, two fish draw a card, and a shark with a swimmer steals one.", "With 7 points or more, you can end the round."], ["Say Stop and everyone scores their cards.", "Say Last Chance and the others get one more turn. If you still have the best score, you score your cards and a colour bonus, and they get only the bonus. If you don't, it is the other way round.", "Play to 40 points with 2 players, 35 with 3 or 30 with 4."], ["The colour bonus is 1 point for each card in the colour you have most of.", "Collect all 4 mermaids and you win the whole game at once."]],
      "Friday": ["Help Robinson survive the island and beat two pirate ships. A game for one.", ["Shuffle Robinson's starting cards. They are weak, and that is the point.", "Start with 20 life points in the easier levels.", "Set out the hazard deck, the ageing cards and 2 pirate ships."], ["Draw 2 hazards, choose one to face and discard the other.", "Turn over as many of your cards as the hazard gives you for free. Each extra card costs 1 life.", "Reach the hazard's number and it joins your deck as a better card.", "Fall short and you lose life for the difference. You can use that loss to remove weak cards for good."], ["Go through the hazard deck three times. It gets harder each time.", "Then fight both pirates. Beat them to win. If you have to pay life that you don't have, you lose."], ["Losing early fights on purpose is a good way to clean up your deck.", "Every time you reshuffle, an ageing card goes in, and those hurt."]],
      "Great Western Trail": ["Drive cattle to Kansas City again and again, and finish with the most points.", ["Everyone takes a player board, a deck of 14 cattle cards and some starting money.", "Draw a starting hand and set out the neutral buildings, the cattle market and the job market."], ["Move your cattle driver along the trail, up to your step limit. Empty spots don't count.", "Use the building you stop on. On your own or a neutral one, take its actions. Anywhere else, take one small side action.", "Draw back up to your hand limit."], ["In Kansas City, show your hand and earn money for each different breed. Then send the herd to a city by train and start the trail again.", "When the job market fills up, the game is nearly over and the other players each get one last turn.", "Score buildings, cattle, deliveries, stations, hazards, objectives, workers and more."], ["Two cows of the same breed count only once, so use the trail to swap out doubles.", "Cowboys buy cattle, craftsmen put up buildings and engineers move your train."]],
      "Cascadia": ["Build the landscape with the most points from habitats and wildlife.", ["Everyone starts with a set of 3 joined habitat tiles.", "Draw one scoring card for each of the five animals.", "Set out 4 habitat tiles, each paired with an animal token."], ["Take one pair: a tile and the token next to it.", "Add the tile anywhere that touches your landscape. Edges don't have to match, but matching them scores more.", "Place the token on any empty tile that shows that animal."], ["The game ends when the tiles run out, after 20 turns each.", "Score each animal by its card, then 1 point a tile for your largest area of each habitat. The biggest area of each kind earns a bonus.", "Unused nature tokens are worth 1 each."], ["Placing an animal on a tile with only one habitat earns a nature token. Spend it to choose any tile with any animal.", "If all 4 tokens on offer match, replace them. If 3 match, you may."]]
    };
  }

  sbRules(db, g) {
    const S = this.state || {};
    const n = S.rulesFor;
    const x = n ? this.sbGame(n) : null;
    const text = this.sbGuideText();
    const label = g && text[g.name] ? 'How to play' : 'Rules at a glance';
    const open = () => { if (g) { this._sbRulesFrom = document.activeElement; this.setState({ rulesFor: g.name }); setTimeout(() => { const b = document.getElementById('sb-rules'); if (b) b.focus(); }, 60); } };
    if (!x) return { isOpen: false, label, open, parts: [] };
    const close = () => { this.setState({ rulesFor: null }); const b = this._sbRulesFrom; setTimeout(() => { if (b && b.isConnected) b.focus(); }, 60); };
    const t = text[x.name];
    const asked = !!(db.rulesAsked || {})[x.name];
    const part = (title, list, color) => ({ title, color, steps: list.map((s, i) => ({ no: String(i + 1), text: s })) });
    return {
      isOpen: true, label, open, close, key: (e) => { if (e && e.key === 'Escape') { e.stopPropagation(); close(); } },
      name: x.name, aria: 'How to play ' + x.name, facts: [x.players, x.time, x.format, x.mode].filter(Boolean).map((f) => ({ text: f })),
      hasGuide: !!t, noGuide: !t, goal: t ? t[0] : '',
      parts: t ? [part('Set up', t[1], '#4D7EA8'), part('On your turn', t[2], '#C84B35'), part('Ending and scoring', t[3], '#4C8B67'), part('Easy to miss', t[4], '#8A5A14')] : [],
      ask: () => this.sbSave(db, { rulesAsked: Object.assign({}, db.rulesAsked || {}, { [x.name]: !asked }) }),
      askLabel: asked ? 'Asked for \u2713' : 'Ask for this guide', askPressed: asked ? 'true' : 'false', askBg: asked ? '#E1EFE6' : '#262033', askInk: asked ? '#2E6B48' : '#FBF1EC',
    };
  }

  // Reviews by other players, by game: [player id, stars, when, words, 'friends' when only friends see it, play id]
  sbReviewData() {
    if (this._sbRevOf !== BG.world) {
      this._sbRevOf = BG.world;
      this._sbRev = {};
      BG.world.plays.filter((p) => p.review).forEach((p) => { (this._sbRev[p.game] = this._sbRev[p.game] || []).push([p.by, p.score ? Number(p.score).toFixed(1) : '', BG.ago(p.at), p.review, p.vis === 'friends' ? 'friends' : '', p.id]); });
    }
    return this._sbRev;
  }

  sbEventOf(e) {
    const own = e.host === BG.uid;
    const pretty = e.date ? this.sbDate(e.date) : '';
    const tile = e.date ? this.sbTile(e.date) : { mon: 'NEW', day: '\u2013' };
    const week = e.date ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(e.date + 'T12:00').getDay()] + (FR ? ' ' : ', ') : '';
    const names = (e.invited || []).map((i) => (this.sbPeople().all.find((p) => p.id === i) || {}).name).filter(Boolean);
    return {
      id: e.id, date: e.date || '', scope: e.scope, vis: e.vis, mon: tile.mon, day: tile.day, when: week + (pretty || 'Date to be set'), time: e.time, title: e.title, place: e.place,
      price: e.price, host: own ? 'you' : e.hostName, hostId: e.host, going: e.going, interested: e.interested, who: e.who || [], invite: e.invited || [],
      blurb: !own ? '' : e.vis === 'invite' ? 'You are hosting. Invited: ' + (names.join(', ') || 'nobody yet') + '.' : e.vis === 'friends' ? 'You are hosting. All your friends can see this.' : 'You are hosting. Everyone can see this.',
    };
  }

  // Signed in to a real account: the things you share come from the database, not from this browser
  sbShared(full) {
    if (!BG.on) return full;
    const w = BG.world;
    const me = BG.uid;
    full.guest = !BG.member;
    full.profile = Object.assign({}, full.profile, { email: BG.email });
    if (!BG.member) return full;
    const set = (l) => { const o = {}; l.forEach((i) => { o[i] = true; }); return o; };
    const own = (l) => l.filter((x) => x.by === me);
    full.events = w.events.filter((e) => e.host === me).map((e) => this.sbEventOf(e));
    full.rsvps = set(w.events.filter((e) => e.mine === 'going').map((e) => e.id));
    full.interest = set(w.events.filter((e) => e.mine === 'interested').map((e) => e.id));
    full.following = set(w.follows);
    full.friendAsk = set(w.asksOut);
    full.threads = own(w.threads).map((t) => ({ id: t.id, when: BG.day(t.at), title: t.title, text: t.text, at: t.at }));
    full.guides = own(w.guides).map((g) => Object.assign({}, g, { by: me, when: this.sbDate(BG.day(g.at)) }));
    full.comments = {};
    own(w.comments).forEach((c) => { (full.comments[c.key] = full.comments[c.key] || []).push({ id: c.id, when: BG.day(c.at), text: c.text, at: c.at }); });
    full.chats = {};
    full.referrals = w.referrals;
    return full;
  }

  // What other players can see of you
  sbPublicCard() {
    this.sbLoad();
    const db = this._sbFull;
    const type = this.sbProfile(db);
    const st = this.sbStanding(db);
    const best = {};
    (db.log || []).forEach((p) => { const v = this.sbScores(p).mine; if (typeof v === 'number' && (best[p.game] === undefined || v > best[p.game])) best[p.game] = v; });
    const p = db.profile || {};
    return {
      name: p.name, full: p.fullShow === 'me' ? '' : p.fullName || '', fullOpen: p.fullShow === 'all', color: p.color, bio: p.bio || '', city: p.location || '', public: p.publicProfile !== false, scores: type.isTyped ? type.scores.map((s) => Math.round(s * 100) / 100) : [0, 0, 0, 0, 0],
      ranked: (db.ranked || []).map((r) => [r.name, r.stars, Number(this.sbYour(db, r.name).score)]), adv: db.adv || {}, owned: db.owned || [], top3: (db.top3 || []).filter(Boolean),
      wins: db.wins || {}, best, lists: (db.lists || []).map((l) => (l.about ? [l.name, l.games, l.about] : [l.name, l.games])), points: st.points, plays: st.plays, count: this.sbCount(db),
      customs: (db.customs || []).filter((c) => c.status === 'review').slice(0, 60).map((c) => ({ raw: c.raw, home: !!c.home, maker: c.maker || '', scored: !!c.scored, blurb: c.blurb || '' })),
    };
  }

  // A play as others see it: guests without an account are never named
  sbPublicPlay(p, db) {
    const me = (db.profile || {}).name || '';
    const guests = p.guests || [];
    const name = (n) => (n === 'You' ? me : guests.indexOf(n) >= 0 ? 'Guest' : n);
    const sc = (p.scores || []).filter((x) => x && typeof x.score === 'number').slice().sort((a, b) => b.score - a.score).map((x) => name(x.name) + ' ' + x.score).join(' \u00b7 ');
    return {
      id: p.id, game: p.game, when: p.when || '', players: (p.players || []).map(name), winner: name(p.winner || ''), stars: p.stars || 0, score: p.stars ? this.sbYour(db, p.game).score || p.stars.toFixed(2) : '',
      result: typeof p.teamScore === 'number' ? 'Team score ' + p.teamScore : sc, review: p.review || '', vis: p.vis === 'friends' ? 'friends' : 'public',
    };
  }

  // Everyone else on the points table, best first. People with a private profile have no name here, unless you are friends
  sbBoard() {
    const w = BG.world;
    if (this._sbBoardOf !== w) {
      this._sbBoardOf = w;
      this._sbBoard = w.players.map((p) => ({ id: p.id, name: p.name, color: p.color, scores: p.scores || [0, 0, 0, 0, 0], points: p.points || 0 }))
        .concat(w.hidden.map((p) => ({ id: '', name: '', color: '', scores: p.scores || [0, 0, 0, 0, 0], points: p.points || 0 }))).sort((a, b) => b.points - a.points);
    }
    return this._sbBoard;
  }

  // Who wrote something, by id. People you cannot open (a private profile) still have the name they posted under
  sbAuthor(x) {
    const p = this.sbPeople();
    const found = x.by === 'scoreboard' ? p.experts[0] : p.all.find((y) => y.id === x.by);
    return found || { id: '', name: x.name || 'A player', short: x.name || 'A player', initials: String(x.name || 'P').slice(0, 2).toUpperCase(), color: x.color || '#6B6470', isExpert: false, line: '' };
  }

  // ───────── Scores from other sites ─────────
  // To add a site: put its file in static/data as { "Game name": [page id, average, number of ratings] } and add a line here.
  // "scale" is the top score on that site, "page" its address for a game. Check the site's terms first.
  sbSources() {
    return [{ key: 'bgg', name: 'BoardGameGeek', scale: 10, asOf: 'December 24, 2026', site: 'https://boardgamegeek.com', page: 'https://boardgamegeek.com/boardgame/', file: 'data/bgg-ratings.json' }];
  }

  sbOutside() {
    if (!(window.BOARDGAMR || {}).outsideScores) return null;
    if (!this._sbOutAsked) {
      this._sbOutAsked = true;
      Promise.all(this.sbSources().map((x) => fetch(x.file).then((res) => { if (!res.ok) throw new Error(x.key); return res.json(); }).then((all) => Object.assign({ all }, x), () => null))).then((got) => {
        this._sbOut = got.filter(Boolean);
        if (this._sbAlive !== false) this.forceUpdate();
      });
    }
    return this._sbOut || null;
  }

  // The average rating players gave on other sites, on 5 stars. Every site counts once, whatever its size
  sbAverage(name) {
    const parts = (this._sbOut || []).filter((x) => x.all[name] && x.all[name][1] > 0).map((x) => ({ name: x.name, was: x.all[name][1], scale: x.scale, stars: x.all[name][1] / x.scale * 5, n: x.all[name][2] || 0, asOf: x.asOf, href: x.page + x.all[name][0] }));
    return parts.length ? { parts, stars: parts.reduce((a, x) => a + x.stars, 0) / parts.length, n: parts.reduce((a, x) => a + x.n, 0) } : null;
  }

  // Puts what players say about each game onto the games themselves, whenever new data arrives
  sbStamp() {
    const w = BG.world;
    const out = this.sbOutside();
    if (this._sbStamped === w && this._sbStampLib === this._sbLib && this._sbStampOut === out) return;
    this._sbStampOut = out;
    this._sbStamped = w;
    this._sbStampLib = this._sbLib;
    const keys = this.sbFacets().map((f) => f.key);
    const put = (g) => {
      const r = w.ratings[g.name];
      const f = w.facets[g.name];
      g.ranks = r ? r.n : 0;
      const own = r ? Number(r.r) : 0;
      // The average from other sites leads until five players have ranked the game here. Then our own score takes over
      g.avg = out ? this.sbAverage(g.name) : null;
      g.isOurs = !g.avg || g.ranks >= 5;
      g.rating = g.isOurs ? own : g.avg.stars;
      g.votes = g.isOurs ? g.ranks : g.avg.n;
      // For the order: a game with one 5-star rank should not beat one that twenty people love, so few ratings pull toward an average game.
      // Our players' ranks pull a game away from its average as they come in: at five ranks, half and half
      const base = g.avg ? (g.avg.stars * g.avg.n + 3.2 * 1000) / (g.avg.n + 1000) : out ? 3.2 : 3;
      const hold = out ? 5 : 3;
      g.weight = g.avg && !g.isOurs ? base : (own * g.ranks + base * hold) / (g.ranks + hold);
      g.weekPlays = w.week[g.name] || 0;
      g.adv = f ? keys.map((k) => (f[k] ? Number(f[k][0]) : 0)) : null;
      g.advN = f ? Math.max.apply(null, Object.keys(f).map((k) => f[k][1])) : 0;
    };
    const list = this._sbCat || [];
    list.forEach(put);
    const seen = {};
    list.forEach((g) => { seen[g.name] = 1; });
    const more = Object.keys(w.ratings).concat(Object.keys(w.week), ...(out || []).map((x) => Object.keys(x.all))).filter((n) => !seen[n] && (seen[n] = 1)).map((n) => (this._sbLib && this._sbLib.byName[n]) || (out ? { name: n } : null)).filter(Boolean);
    more.forEach(put);
    const rated = list.concat(more).filter((g) => g.votes);
    rated.sort((a, b) => (b.weight - a.weight) || (b.votes - a.votes)).forEach((g, i) => { g.rank = i + 1; });
    list.filter((g) => !g.votes).forEach((g, i) => { g.rank = rated.length + 1 + i; });
    this._sbRated = rated.length;
    // every ranked game, best first. Empty until the outside ratings are in, so nobody sees an order that is about to change
    this._sbRankList = !out && (window.BOARDGAMR || {}).outsideScores ? [] : rated.length >= 100 ? rated : rated.concat(list.filter((g) => !g.votes));
    // where each game stands on each advanced rating
    keys.forEach((k, i) => {
      const has = list.concat(more).filter((g) => g.adv && g.adv[i]).sort((a, b) => b.adv[i] - a.adv[i]);
      has.forEach((g, at) => { g.advRank = g.advRank || []; g.advRank[i] = at + 1; g.advOf = has.length; });
    });
  }

  // Comments under a post: yours and everyone else's, oldest first
  // Reviews from plays you merged into this entry, as comments by the people who wrote them. Only you see them here
  sbMergedSaid(db, key) {
    if (db.isGuest || key.indexOf('play-') !== 0 || !Object.keys(db.merged || {}).length) return [];
    return this.sbTagged(db).filter((t) => t.said && t.into === key.slice(5)).map((t) => {
      const x = this.sbAuthor({ by: t.by, name: t.byName, color: t.color });
      return { at: t.at, name: x.name, when: BG.ago(t.at), text: t.said, isMine: false, canReport: true, report: () => this.sfReport('play', t.id, x), isPerson: !x.isExpert, color: x.color, bg: x.isExpert ? x.color : this.sbTint(x.color), initials: x.isExpert ? x.initials : '', href: x.id ? 'player.html' : '#', see: x.id ? this.sbSee(x.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); }, remove: () => {}, hasEntry: true, entryLabel: 'See ' + x.name + '\u2019s entry', entry: this.sbSeeEntry(t) };
    });
  }

  // Opens somebody else's entry: on the Home feed, or on their page once it is too old for the feed
  sbSeeEntry(t) {
    return (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (BG.world.plays.some((p) => p.id === t.id)) { this.setState({ feedOnly: false }); this.sbGoTo('home', { post: 'play-' + t.id }); return; }
      this.sbSee(t.by)();
      location.href = 'player.html';
    };
  }

  sbTalk(db, key) {
    const S = this.state || {};
    const guest = !!db.isGuest;
    const opened = S.talkOpen || {};
    const drafts = S.talkDraft || {};
    const isOpen = !!opened[key];
    const draft = drafts[key] || '';
    const you = this.sbYou();
    const list = BG.world.comments.filter((c) => c.key === key && c.by !== BG.uid).map((c) => {
      const x = this.sbAuthor(c);
      return { at: c.at, name: x.name, when: BG.ago(c.at), text: c.text, isMine: false, canReport: !guest, report: () => this.sfReport('comment', c.id, x), isPerson: !x.isExpert, color: x.color, bg: x.isExpert ? x.color : this.sbTint(x.color), initials: x.isExpert ? x.initials : '', href: x.id ? 'player.html' : '#', see: x.id ? this.sbSee(x.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); }, remove: () => {} };
    }).concat(guest ? [] : ((db.comments || {})[key] || []).map((c) => ({
      at: c.at || Date.now(), name: 'You', when: c.at ? BG.ago(c.at) : c.when === this.sbToday() ? 'Today' : this.sbDate(c.when), text: c.text, isMine: true, canReport: false, report: () => {}, isPerson: true, color: you, bg: this.sbTint(you), initials: '', href: 'profile.html', see: () => {},
      remove: () => { const now = this.sbLoad(); const all = now.comments || {}; this.sbSave(now, { comments: Object.assign({}, all, { [key]: (all[key] || []).filter((y) => y.id !== c.id) }) }); },
    }))).concat(this.sbMergedSaid(db, key)).sort((a, b) => a.at - b.at);
    const post = () => {
      const text = draft.trim();
      if (!text) return;
      const now = this.sbLoad();
      if (now.isGuest) { this.sbJoin(); return; }
      const all = now.comments || {};
      this.sbSave(now, { comments: Object.assign({}, all, { [key]: (all[key] || []).concat([{ id: BG.id('c'), when: this.sbToday(), text }]) }) });
      this.setState({ talkDraft: Object.assign({}, drafts, { [key]: '' }) });
    };
    const n = list.length;
    const words = n + (n === 1 ? ' comment' : ' comments');
    return {
      list, isEmpty: n === 0, isOpen, expanded: isOpen ? 'true' : 'false', fill: isOpen ? '#F6DAD3' : 'none', countLabel: String(n), heading: n ? words : 'Comments', label: (isOpen ? 'Hide ' : 'Show ') + words,
      toggle: () => this.setState({ talkOpen: Object.assign({}, opened, { [key]: !isOpen }) }),
      canWrite: !guest, mustJoin: guest, join: () => this.sbJoin('new'),
      draft, setDraft: (e) => this.setState({ talkDraft: Object.assign({}, drafts, { [key]: e.target.value }) }), key: (e) => { if (e && e.key === 'Enter') post(); }, post,
    };
  }

  // Asks for the name other players will see: after signing in without a profile, or when the name was taken
  sbAskName(error) { this.setState({ joinOpen: true, joinStep: 'name', joinError: error || '', joinBusy: false, navOpen: false }); }

  sbWelcome() {
    const name = BG.read('bg_join', '');
    BG.write('bg_join', null);
    if (name) { this.setState({ joinOpen: false, joinStep: '', joinCode: '' }); this.sbFresh({ name }); } else this.sbAskName('');
  }

  // Our own name, however it is spaced, punctuated or spelled with numbers
  sbOurs(n) {
    return String(n || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/0/g, 'o').replace(/4/g, 'a').indexOf('boardgamr') >= 0;
  }

  // ───────── Guides: blog posts recommending games for one type of player. These are our own ─────────
  sbHouseGuides() {
    return [
      { id: 'types', by: 'scoreboard', pole: 'everyone', types: true, when: 'Dec 24', title: 'Meet the ten player types, and what their symbols mean',
        intro: 'Every player on Boardgamr has a type, like The Full-Table Board Baron, and a small symbol on their meeple to go with it. You do not choose it. It comes from the games you rank and the games you win.\nHere is what each one says about a player, and how to read the name.', picks: [] },
      { id: 'g-strategic', by: 'scoreboard', pole: 'strategic', when: 'Dec 24', title: 'Four games for the player who plans ten turns ahead',
        intro: 'You know this player. They go quiet on turn two, and by turn nine you find out why.\nThese four reward that patience. None of them is quick to learn, so pick one, play it three times, and let the plan come to you.',
        picks: [['Brass: Birmingham', 'Every canal and coal mine sets up something later. The best economic game we know for seeing a long plan pay off.'], ['Great Western Trail', 'Your deck, your herd and your route all pull in different directions. Working out which one to back is the whole evening.'], ['Root', 'Each faction plays by its own rules, so the planner has to read three other plans as well as their own.'], ['Spirit Island', 'Plan together instead of against each other. The invaders show you what is coming, and you still run out of turns.']] },
      { id: 'g-party', by: 'scoreboard', pole: 'party', when: 'Dec 24', title: 'Six friends, one table, nobody reads the rules',
        intro: 'Six people, and you want to be playing in five minutes. What do you put on the table?\nThese are the boxes we reach for first. All four seat six, and you can teach each one before the snacks arrive.',
        picks: [['Just One', 'Everybody writes a clue, and matching clues cancel out. The groans are the best part.'], ['Codenames', 'Split into two teams of three. Quiet people turn out to be terrifying spymasters.'], ['Wavelength', 'One dial, one clue, and a long argument about how spicy ketchup is.'], ['Cockroach Poker', 'Pure bluffing with a deck of pests. Nobody wins, exactly one person loses.']] },
      { id: 'g-solo', by: 'scoreboard', pole: 'solo', when: 'Dec 24', title: 'A table for one: where to start with solo games',
        intro: 'Playing alone is not the backup plan. A good solo game gives you a puzzle, a quiet hour and nobody waiting for you to move.\nStart at the top of this list and work down as you want more to chew on.',
        picks: [['Friday', 'Built for one player and nothing else. It is small, tense and over in 25 minutes.'], ['Cascadia', 'Gentle tile-laying that you play against your own best score.'], ['Wingspan', 'The birds are lovely, and the solo opponent keeps you honest without much upkeep.'], ['Gloomhaven: Jaws of the Lion', 'A full campaign that teaches itself as you go. Leave it set up if you can.']] },
      { id: 'g-coop', by: 'scoreboard', pole: 'coop', when: 'Dec 24', title: 'Beat the game, not each other',
        intro: 'Some tables would rather share a win than fight over one. If a competitive game has ever ended your night early, try these.\nWe have ordered them from the shortest to the longest.',
        picks: [['The Crew', 'Trick-taking where you win as a team and can barely talk. One more mission always turns into five.'], ['Pandemic', 'Still the one we hand to newcomers. Everybody has a job, and every turn matters.'], ['Spirit Island', 'For the group that has beaten Pandemic and wants a much harder evening.']] },
    ];
  }

  // Open another page, or stay here when this is already it
  sbGoTo(page, intent) {
    this.sbIntent(this.sbLoad(), Object.assign({ to: page }, intent));
    if (this._sbHere === page && this.sbArrive) { this.sbArrive(); return; }
    location.href = page === 'home' ? 'index.html' : page + '.html';
  }
}
