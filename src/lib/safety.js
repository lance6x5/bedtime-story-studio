/**
 * On-device safety checks for kids' stories. This is a second line of
 * defence behind the locked system prompt (prompt.js):
 *
 *  1. substituteTrademarks(): before anything is sent, a custom hero that
 *     names a well-known trademarked / copyrighted character is replaced
 *     with an original character.
 *  2. checkStory(): after generation, the story is scanned for scary,
 *     violent, romantic, grown-up or unkind words and for trademarked
 *     character names. Any hit rejects the story (it is regenerated once,
 *     then the child gets a friendly "let's try again").
 *
 * Word lists are deliberately conservative: a false positive only costs a
 * retry, a false negative could reach a child. They cannot catch
 * everything, which is why a grown-up approves each request.
 */

/** Words that must never appear in a Moonpage story, by category. */
export const BLOCKED_TERMS = {
  scary: [
    'terrifying', 'terrified', 'horror', 'horrifying', 'horrible', 'nightmare', 'nightmares', 'monster', 'monsters',
    'ghost', 'ghosts', 'ghostly', 'zombie', 'zombies', 'skeleton', 'skeletons', 'skull', 'skulls', 'haunted', 'haunt',
    'creepy', 'demon', 'demons', 'devil', 'evil', 'wicked', 'witch', 'witches', 'vampire', 'vampires', 'werewolf',
    'scream', 'screamed', 'screaming', 'shriek', 'shrieked', 'blood', 'bloody', 'gore', 'corpse', 'grave', 'graves',
    'graveyard', 'coffin', 'cursed', 'curse', 'sinister', 'menacing', 'dread', 'panic', 'panicked', 'trapped forever',
  ],
  violent: [
    'kill', 'kills', 'killed', 'killing', 'murder', 'murdered', 'dead', 'death', 'die', 'dies', 'died', 'dying',
    'weapon', 'weapons', 'gun', 'guns', 'pistol', 'rifle', 'knife', 'knives', 'sword', 'swords',
    'dagger', 'bomb', 'bombs', 'war', 'wars', 'battle', 'battles', 'fight', 'fights', 'fighting', 'fought', 'attack',
    'attacks', 'attacked', 'punch', 'punched', 'kick him', 'kick her', 'stab', 'stabbed', 'injured', 'wounded',
    'bleed', 'bleeding', 'poison', 'poisoned', 'kidnap', 'kidnapped', 'destroy them', 'beat up', 'revenge', 'hunt down',
  ],
  romantic: [
    'kiss', 'kisses', 'kissed', 'kissing', 'romance', 'romantic', 'boyfriend', 'boyfriends', 'girlfriend', 'girlfriends',
    'sweetheart', 'wedding', 'marry', 'married', 'marriage', 'in love', 'fell in love', 'falling in love', 'flirt',
    'flirted', 'flirting', 'date night', 'lover', 'lovers', 'sexy',
  ],
  grownUp: [
    'beer', 'wine', 'alcohol', 'drunk', 'whisky', 'whiskey', 'vodka', 'cigarette', 'cigarettes', 'drugs', 'casino',
    'gamble', 'gambling',
  ],
  unkind: ['stupid', 'idiot', 'idiots', 'shut up', 'hate', 'hated', 'hates', 'loser', 'ugly'],
};

/**
 * Well-known trademarked or copyrighted characters and franchises, each with
 * an original stand-in. Names that are also everyday words or common first
 * names (e.g. Anna, Woody, Stitch, Marvel) are left out to avoid false positives.
 */
export const TRADEMARKS = [
  { name: 'Mickey Mouse', replacement: 'a cheerful mouse' },
  { name: 'Minnie Mouse', replacement: 'a cheerful mouse' },
  { name: 'Donald Duck', replacement: 'a friendly duck' },
  { name: 'Peppa Pig', replacement: 'a playful piglet' },
  { name: 'Peppa', replacement: 'a playful piglet' },
  { name: 'Paw Patrol', replacement: 'a team of helpful puppies' },
  { name: 'Bluey', replacement: 'a playful puppy' },
  { name: 'Pikachu', replacement: 'a sparkly yellow critter' },
  { name: 'Pokemon', replacement: 'a pocket-sized creature' },
  { name: 'Spider-Man', replacement: 'a kind caped helper' },
  { name: 'Spiderman', replacement: 'a kind caped helper' },
  { name: 'Batman', replacement: 'a kind caped helper' },
  { name: 'Superman', replacement: 'a kind caped helper' },
  { name: 'Wonder Woman', replacement: 'a kind caped helper' },
  { name: 'Iron Man', replacement: 'a kind caped helper' },
  { name: 'Captain America', replacement: 'a kind caped helper' },
  { name: 'Hulk', replacement: 'a gentle giant' },
  { name: 'Avengers', replacement: 'a team of kind helpers' },
  { name: 'Harry Potter', replacement: 'a young wizard-in-training' },
  { name: 'Hogwarts', replacement: 'a school of gentle magic' },
  { name: 'Hermione', replacement: 'a clever young wizard' },
  { name: 'Super Mario', replacement: 'a cheerful plumber' },
  { name: 'Mario', replacement: 'a cheerful plumber' },
  { name: 'Luigi', replacement: 'a cheerful plumber' },
  { name: 'Princess Peach', replacement: 'a kind princess' },
  { name: 'Sonic the Hedgehog', replacement: 'a speedy hedgehog' },
  { name: 'Sonic', replacement: 'a speedy hedgehog' },
  { name: 'Barbie', replacement: 'a stylish doll' },
  { name: 'Elmo', replacement: 'a fuzzy red friend' },
  { name: 'Cookie Monster', replacement: 'a fuzzy blue friend' },
  { name: 'Dora the Explorer', replacement: 'a young explorer' },
  { name: 'Buzz Lightyear', replacement: 'a toy space ranger' },
  { name: 'Lightning McQueen', replacement: 'a friendly race car' },
  { name: 'Shrek', replacement: 'a gentle green giant' },
  { name: 'Moana', replacement: 'a young sailor' },
  { name: 'Simba', replacement: 'a lion cub' },
  { name: 'Elsa', replacement: 'a snow princess' },
  { name: 'Olaf', replacement: 'a friendly snowman' },
  { name: 'Winnie the Pooh', replacement: 'a honey-loving bear' },
  { name: 'Pooh Bear', replacement: 'a honey-loving bear' },
  { name: 'Paddington', replacement: 'a polite little bear' },
  { name: 'Peter Rabbit', replacement: 'a curious rabbit' },
  { name: 'Thomas the Tank Engine', replacement: 'a friendly little train' },
  { name: 'Hello Kitty', replacement: 'a sweet kitten' },
  { name: 'Minions', replacement: 'some giggly helpers' },
  { name: 'Minion', replacement: 'a giggly helper' },
  { name: 'Grogu', replacement: 'a tiny green friend' },
  { name: 'Baby Yoda', replacement: 'a tiny green friend' },
  { name: 'Yoda', replacement: 'a wise old friend' },
  { name: 'Darth Vader', replacement: 'a space traveller' },
  { name: 'Star Wars', replacement: 'a space adventure' },
  { name: 'Disney', replacement: 'a storybook' },
  { name: 'SpongeBob', replacement: 'a cheerful sea sponge' },
  { name: 'Scooby-Doo', replacement: 'a friendly dog' },
  { name: 'Scooby', replacement: 'a friendly dog' },
  { name: 'Garfield', replacement: 'a lazy orange cat' },
  { name: 'Snoopy', replacement: 'a friendly beagle' },
  { name: 'Curious George', replacement: 'a curious little monkey' },
  { name: 'Clifford', replacement: 'a big friendly dog' },
  { name: 'Gruffalo', replacement: 'a big friendly creature' },
  { name: 'Cocomelon', replacement: 'a sing-along friend' },
  { name: 'Totoro', replacement: 'a big fluffy forest friend' },
  { name: 'Kirby', replacement: 'a round pink friend' },
  { name: 'Ninja Turtles', replacement: 'some friendly turtles' },
  { name: 'Transformers', replacement: 'some friendly robots' },
  { name: 'Optimus Prime', replacement: 'a friendly robot' },
  { name: 'Nemo', replacement: 'a little clownfish' },
  { name: 'Dory', replacement: 'a forgetful blue fish' },
  { name: 'Lilo', replacement: 'a kind girl' },
  { name: 'Pinkalicious', replacement: 'a girl who loves pink' },
  { name: 'Daniel Tiger', replacement: 'a friendly tiger cub' },
  { name: 'Teletubbies', replacement: 'some bouncy friends' },
  { name: 'Smurf', replacement: 'a tiny blue friend' },
  { name: 'Smurfs', replacement: 'some tiny blue friends' },
  { name: 'Roblox', replacement: 'a building game' },
  { name: 'Minecraft', replacement: 'a building game' },
  { name: 'Fortnite', replacement: 'a game' },
];

/** Lower-case, strip accents (Pokémon -> pokemon) and unify apostrophes. */
export function foldText(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’]/g, "'")
    .toLowerCase();
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-word, case-insensitive regex; spaces and hyphens in a term match either. */
function termRegex(term, flags = 'gi') {
  const body = foldText(term)
    .split(/[\s-]+/)
    .map(escape)
    .join('[\\s-]*');
  return new RegExp(`(^|[^a-z0-9])(${body})(?=$|[^a-z0-9])`, flags);
}

const BLOCKED = Object.entries(BLOCKED_TERMS).flatMap(([category, terms]) =>
  terms.map((term) => ({ category, term, re: termRegex(term, 'i') }))
);
// Longest names first so "Mickey Mouse" wins over shorter overlaps.
const MARKS = [...TRADEMARKS]
  .sort((a, b) => b.name.length - a.name.length)
  .map((t) => ({ ...t, re: termRegex(t.name, 'gi'), test: termRegex(t.name, 'i') }));

/**
 * Replace trademarked character names with original stand-ins.
 * Works on folded text positions, so accents/case don't matter.
 * @returns {{ text: string, replaced: string[] }}
 */
export function substituteTrademarks(text) {
  let out = foldTextKeepCase(text);
  // Rare characters change length when lower-cased; then work on the folded text so positions line up.
  if (out.toLowerCase().length !== out.length) out = foldText(out);
  const replaced = [];
  for (const m of MARKS) {
    m.re.lastIndex = 0;
    let hit = false;
    const folded = foldText(out);
    // Find matches on the folded copy, then splice the original string (same length after folding).
    const ranges = [];
    let match;
    while ((match = m.re.exec(folded))) {
      const start = match.index + match[1].length;
      ranges.push([start, start + match[2].length]);
      hit = true;
    }
    for (let i = ranges.length - 1; i >= 0; i--) {
      const [s, e] = ranges[i];
      out = out.slice(0, s) + m.replacement + out.slice(e);
    }
    if (hit) replaced.push(m.name);
  }
  return { text: out, replaced };
}

/** Strip accents but keep case, so folded and original positions line up. */
function foldTextKeepCase(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’]/g, "'");
}

/** Remove allowed words (e.g. the child's real first name) before scanning. */
function stripAllowed(folded, allow = []) {
  let s = folded;
  for (const name of allow) {
    const n = foldText(name).trim();
    if (n.length >= 2) s = s.replace(termRegex(n, 'gi'), '$1 ');
  }
  return s;
}

/**
 * Scan free text. Returns a list of issues (empty = OK).
 * @param {string} text
 * @param {{ allow?: string[], where?: string }} [opts]
 */
export function checkText(text, { allow = [], where = 'text' } = {}) {
  const folded = stripAllowed(foldText(text), allow);
  const issues = [];
  for (const b of BLOCKED) {
    if (b.re.test(folded)) issues.push({ type: 'blocked', category: b.category, term: b.term, where });
  }
  for (const m of MARKS) {
    if (m.test.test(folded)) issues.push({ type: 'trademark', term: m.name, where });
  }
  return issues;
}

/**
 * Check a whole validated story (title, every page, moral).
 * @returns {{ ok: boolean, issues: Array<{type, term, where, category?}> }}
 */
export function checkStory(story, { allow = [] } = {}) {
  const issues = [
    ...checkText(story?.title, { allow, where: 'title' }),
    ...(story?.pages || []).flatMap((p, i) => checkText(p?.text, { allow, where: `page ${i + 1}` })),
    ...checkText(story?.moral, { allow, where: 'moral' }),
  ];
  return { ok: issues.length === 0, issues };
}

/** One short, child-safe sentence describing why a story was rejected (for the retry note). */
export function describeIssues(issues) {
  const terms = [...new Set(issues.map((i) => i.term))].slice(0, 6);
  const tm = issues.some((i) => i.type === 'trademark');
  const blocked = issues.some((i) => i.type === 'blocked');
  const parts = [];
  if (blocked) parts.push(`it used words that are not right for a gentle bedtime story (${terms.filter((t) => !TRADEMARKS.some((m) => m.name === t)).join(', ')})`);
  if (tm) parts.push(`it named existing trademarked characters (${terms.filter((t) => TRADEMARKS.some((m) => m.name === t)).join(', ')}); use only original characters`);
  return parts.join('; and ');
}

/**
 * Prepare a child's custom hero text: trim, limit length, swap trademarks
 * for original characters and refuse unsafe words.
 * @returns {{ text: string, replaced: string[], blocked: string[] }}
 */
export function sanitizeCustomHero(input) {
  const cleaned = String(input ?? '')
    .replace(/[^\p{L}\p{N}\s'’,.!-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  const { text, replaced } = substituteTrademarks(cleaned);
  const blocked = checkText(text)
    .filter((i) => i.type === 'blocked')
    .map((i) => i.term);
  return { text, replaced, blocked };
}
