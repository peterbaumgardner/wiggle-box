/* ============================================================================================================
   WIGGLE BOX GAME LIST: the home screen is built from this file.

   One line per game. A game's code lives in games/<key>/<key>.js (and games/<key>/<key>.css when css:true) and only
   loads when a child opens it, so a game with a bug can't break the home screen or any other game.

   Add a game:   npm run new-game -- <key> "Game Title"     (copies the template and adds a line here for you)
   Fields:
     key       folder and file name under games/, lower case, no spaces (also the #link: index.html#paint)
     title     name on the tile and in the game's top bar
     icon      one emoji for the tile
     color     tile colour: var(--sky|sun|berry|leaf|grape|tang|aqua) or any CSS colour
     age       shown on the tile, e.g. '3+'
     section   home-screen section: 'lab' | 'math' | 'think' | 'play'
     order     position inside the section (lower first)
     blurb     one short line under the title
     css       true if the game has games/<key>/<key>.css
     files     extra scripts to load first (shared data, an engine), e.g. ['games/atoms/atoms-sci.js']
     skill     the main skill a win in this game practises (docs/LEARNING_FRAMEWORK.md section 3); stars grow it
     pick      'little' or 'big': shown first on that player's home shelf (age under 5 = little); other games are under More
     music     background music mood ('play' | 'lab' | 'math' | 'think'; default: the section) or 'off' for games with their own sound
     ripple    false: no soft ring on every tap (drawing games)
     coach     false: no helping hand (js/coach.js)
     layout    'full': a slim top bar and an edge-to-edge stage, for games that need every pixel (Magic Paint)
   ============================================================================================================ */
registerSections([
  {key:'lab',   title:'Science Lab',  icon:'🔬', blurb:'Real physics and chemistry. Every lab shows the formulas live.'},
  {key:'math',  title:'Math Lab',     icon:'📐', blurb:'Algebra, geometry, fractions, primes, chance. Drag the math around.'},
  {key:'think', title:'Think Lab',    icon:'🧩', blurb:'Coding, logic and puzzles that stretch your brain.'},
  {key:'play',  title:'Play & Learn', icon:'🎈', blurb:'For the littlest scientists.'},
]);

registerGames([
  /* ---- Science Lab ---- */
  {key:'splash', skill:'think.cause', pick:'little', css:true, title:'Splash Lab', icon:'💧', color:'var(--aqua)', age:'2+', section:'lab', order:1,
   blurb:'Pour water, mix colors, see what floats'},
  {key:'physics', skill:'think.plan', pick:'big', css:true, title:'Physics Lab', icon:'🧲', color:'var(--sun)', age:'3+', section:'lab', order:2,
   blurb:'Build, crash, launch and solve puzzles'},
  {key:'sand', ripple:false, skill:'think.cause', pick:'big', title:'Element Box', icon:'🌋', color:'var(--tang)', age:'3+', section:'lab', order:3,
   blurb:'50 elements: TNT, fuses, fireworks, circuits, black holes and more!', css:true},
  {key:'space', skill:'think.cause', css:true, title:'Space Orbits', icon:'🪐', color:'var(--grape)', age:'4+', section:'lab', order:4,
   blurb:'Fling planets around the Sun and learn about them'},
  {key:'cannon', skill:'math.measure', title:'Cannon Launch', icon:'🎯', color:'var(--berry)', age:'8+', section:'lab', order:5,
   blurb:'Aim, fire, and let the math find the target.'},
  {key:'circuit', skill:'think.plan', pick:'big', title:'Circuit Lab', icon:'💡', color:'var(--sun)', age:'7+', section:'lab', order:6,
   blurb:'Wire batteries, bulbs and fans. See the current flow.'},
  {key:'laser', skill:'think.plan', title:'Laser Lab', icon:'🔦', color:'var(--grape)', age:'7+', section:'lab', order:7,
   blurb:'Bounce lasers off mirrors. Split light into a rainbow.'},
  {key:'atoms', skill:'think.cause', title:'Atom Builder', icon:'⚛️', color:'var(--aqua)', age:'8+', section:'lab', order:8,
   blurb:'Build real atoms, snap them into molecules, then make them react.', css:true, files:['games/atoms/atoms-sci.js']},
  {key:'bridge', skill:'create.design', pick:'big', css:true, title:'Bridge Builder', icon:'🌉', color:'var(--tang)', age:'7+', section:'lab', order:9,
   blurb:'Build with triangles. Watch the stress, then send the truck.'},
  {key:'waves', music:'off', skill:'think.cause', css:true, title:'Wave Lab', icon:'🌊', color:'var(--aqua)', age:'8+', section:'lab', order:10,
   blurb:'Swing pendulums, make ripples, see sound.'},

  /* ---- Math Lab ---- */
  {key:'graph', skill:'math.graphs', css:true, title:'Graph Rider', icon:'🎢', color:'var(--aqua)', age:'8+', section:'math', order:1,
   blurb:'Bend the track with equations. Ride through the stars.'},
  {key:'balance', skill:'math.algebra', pick:'big', title:'Balance Scale', icon:'⚖️', color:'var(--sun)', age:'6+', section:'math', order:2,
   blurb:'Find the mystery box. Keep the scale level.'},
  {key:'geo', css:true, skill:'math.geometry', title:'Shape Lab', icon:'📐', color:'var(--leaf)', age:'5+', section:'math', order:3,
   blurb:'Make the shape the game asks for. Corners, sides, area.'},
  {key:'potion', skill:'math.fractions', title:'Potion Lab', icon:'🧪', color:'var(--grape)', age:'6+', section:'math', order:4,
   blurb:'Pour fraction bottles to hit the magic line.'},
  {key:'forge', skill:'math.add', pick:'big', css:true, title:'Number Forge', icon:'🔨', color:'var(--tang)', age:'6+', section:'math', order:5,
   blurb:'Smash numbers together to make the target.'},
  {key:'primes', skill:'math.multiply', css:true, title:'Prime Garden', icon:'🌸', color:'var(--berry)', age:'7+', section:'math', order:6,
   blurb:'Wilt the multiples. Only the primes keep blooming.'},
  {key:'art', skill:'math.patterns', css:true, title:'Math Art', icon:'🌻', color:'var(--sun)', age:'6+', section:'math', order:7,
   blurb:'Turn a formula into art. Find the golden angle.'},
  {key:'chance', css:true, skill:'math.probability', title:'Chance Machine', icon:'🎲', color:'var(--leaf)', age:'7+', section:'math', order:8,
   blurb:'Drop 1,000 balls. Watch a bell curve appear.'},

  /* ---- Think Lab ---- */
  {key:'robo', skill:'think.plan', pick:'big', title:'Robo Code', icon:'🤖', color:'var(--leaf)', age:'6+', section:'think', order:1,
   blurb:'Snap code blocks together. Loops make it shorter!'},
  {key:'puzzles', skill:'think.plan', css:true, title:'Puzzle Box', icon:'🧠', color:'var(--grape)', age:'6+', section:'think', order:2,
   blurb:'Towers, lights, binary and number grids.'},

  /* ---- Play & Learn ---- */
  {key:'bubbles', skill:'reading.letters', pick:'little', css:true, title:'Bubble Pop', icon:'🫧', color:'var(--aqua)', age:'2+', section:'play', order:1,
   blurb:'Pop letters, numbers and animals'},
  {key:'fireworks', skill:'math.count', pick:'little', css:true, title:'Firework Sky', icon:'🎆', color:'var(--berry)', age:'2+', section:'play', order:2,
   blurb:'Tap for colors, shapes and counting fireworks'},
  {key:'paint', skill:'create.make', pick:'little', ripple:false, title:'Magic Paint', icon:'🎨', color:'var(--tang)', age:'2+', section:'play', order:3,
   blurb:'Paint, stamp, mix colors and color in pictures', files:['games/paint/paint-book.js'], css:true, layout:'full'},
  {key:'feed', skill:'math.count', pick:'little', title:'Hungry Monster', icon:'🍎', color:'var(--grape)', age:'3+', section:'play', order:4,
   blurb:'Feed Munch, mix silly snacks, and make discoveries together.', css:true},
  {key:'shapes', skill:'math.shapes', pick:'little', css:true, title:'Shape Sorter', icon:'🔺', color:'var(--leaf)', age:'2+', section:'play', order:5,
   blurb:'Drag each shape to its home'},
  {key:'music', music:'off', skill:'create.music', pick:'little', css:true, title:'Rainbow Piano', icon:'🎹', color:'var(--sun)', age:'2+', section:'play', order:6,
   blurb:'Play, copy me, and learn a song'},
  {key:'trace', ripple:false, skill:'motor.trace', title:'Letter Trace', icon:'✍️', color:'var(--leaf)', age:'2+', section:'play', order:7,
   blurb:'Discover letters, find matches, trace shapes, and grow into words'},
  {key:'words', skill:'reading.spelling', css:true, title:'Word Builder', icon:'🔤', color:'var(--berry)', age:'5+', section:'play', order:8,
   blurb:'Spell the picture, letter by letter'},
]);
