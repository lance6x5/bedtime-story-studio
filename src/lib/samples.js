/**
 * Bundled sample stories, written for Moonpage (original characters and
 * text, same licence as the app). They make the app usable without an API
 * key and are checked by the same validator and safety filter as AI stories.
 */
const AT = Date.UTC(2026, 10, 27, 19, 0, 0);

export const SAMPLE_STORIES = [
  {
    id: 'sample-pip-lantern',
    source: 'sample',
    createdAt: AT,
    choices: { hero: 'bunny', customHero: '', setting: 'forest', lesson: 'brave', mood: 'cozy', length: 3 },
    title: 'Pip and the Little Lantern',
    pages: [
      {
        text: 'At the edge of the Whispering Wood lived a small bunny named Pip. Pip had soft grey ears, a fluffy white tail, and one very important job. Every evening, Pip carried a little lantern to the old oak tree, so the forest friends could find their way home.',
        scene: ['forest', 'sunset', 'bunny', 'lantern', 'tree'],
      },
      {
        text: 'One evening the wind went whoosh, and the lantern flickered out. The path looked long and shadowy. Pip\'s whiskers wiggled. "I feel a little wobbly inside," Pip whispered. "But my friends are waiting." So Pip took one slow, deep breath, and then another.',
        scene: ['forest', 'night', 'bunny', 'lantern', 'clouds'],
      },
      {
        text: 'Hop, hop, hop. Pip moved carefully along the path. Soon, tiny lights began to glow between the ferns. Blink. Blink. Blink. It was the fireflies! "We saw your lantern go out," they hummed. "May we light the way with you?"',
        scene: ['forest', 'night', 'fireflies', 'bunny', 'mushroom'],
      },
      {
        text: 'Together they bobbed and hopped all the way to the old oak tree. Owl, Hedgehog and the Mouse family were waiting there, cosy in their scarves. "Pip, you came!" they cheered softly. Owl struck a new wick, and the little lantern glowed warm and golden again.',
        scene: ['forest', 'night', 'owl', 'lantern', 'tree', 'bunny'],
      },
      {
        text: 'Pip yawned a big, happy yawn. Being brave did not mean feeling no wobbles at all. It meant taking one small hop, and then the next. Pip snuggled into a mossy bed under the stars, and the whole Whispering Wood drifted off to sleep. Goodnight, Pip.',
        scene: ['forest', 'night', 'stars', 'bunny', 'blanket'],
      },
    ],
    moral: 'Being brave means taking one small step, even when you feel a little wobbly.',
  },
  {
    id: 'sample-bolt-stars',
    source: 'sample',
    createdAt: AT - 1000,
    choices: { hero: 'robot', customHero: '', setting: 'space-station', lesson: 'sharing', mood: 'funny', length: 3 },
    title: 'Bolt Shares the Stars',
    pages: [
      {
        text: 'High above the clouds, on a round and shiny space station, lived a curious little robot called Bolt. Bolt had a blinking blue light on top of its head, and it beeped whenever it was happy. Beep-boop! Bolt was happy most of the time.',
        scene: ['space-station', 'robot', 'planet', 'stars'],
      },
      {
        text: 'Bolt\'s favourite thing in the whole station was the big round window. From there you could see a swirly purple planet and a thousand twinkling stars. Bolt pressed its nose to the glass every single night and counted. "One star, two stars, three hundred and twelve stars!"',
        scene: ['space-station', 'robot', 'planet', 'star'],
      },
      {
        text: 'One night, a new little robot rolled into the room. Its name was Nib, and it had squeaky wheels. Nib peeked at the window, but Bolt was right in the middle of it. Squeak, squeak went Nib\'s wheels, very quietly. Bolt\'s light blinked. "Would you like to look too?"',
        scene: ['space-station', 'robot', 'stars', 'planet'],
      },
      {
        text: 'Bolt scooted over, and Nib rolled up close. "Oh!" said Nib. "That star looks like a teaspoon!" Bolt giggled a bubbly robot giggle. Bolt had never noticed the teaspoon star before. Then Nib found a star shaped like a sock, and another like a sleepy cat.',
        scene: ['space-station', 'robot', 'star', 'cat'],
      },
      {
        text: 'The window was even better with two. Now there were teaspoon stars and sock stars and cat stars to find. When it was time for bed, Bolt and Nib plugged in side by side, their lights glowing soft and slow. Beep... boop... goodnight, stars.',
        scene: ['space-station', 'robot', 'stars', 'bed'],
      },
    ],
    moral: 'When we share the things we love, we often find something new to love together.',
  },
  {
    id: 'sample-ember-flight',
    source: 'sample',
    createdAt: AT - 2000,
    choices: { hero: 'dragon', customHero: '', setting: 'castle', lesson: 'new-things', mood: 'adventurous', length: 3 },
    title: 'Ember Tries the Tallest Tower',
    pages: [
      {
        text: 'In a cosy castle on a green hill lived a little dragon named Ember. Ember had rosy scales, round golden eyes and two small wings that were still learning what to do. Ember loved warm cocoa, picture books and the sound of rain on the castle roof.',
        scene: ['castle', 'day', 'dragon', 'cocoa', 'book'],
      },
      {
        text: 'Every morning the castle swallows swooped around the tallest tower. "Come and fly with us, Ember!" they called. Ember looked up at the tower. It was very tall. "Maybe tomorrow," said Ember, and went back to the picture books. Tomorrow came, and again Ember said, "Maybe tomorrow."',
        scene: ['castle', 'day', 'dragon', 'bird', 'clouds'],
      },
      {
        text: 'One sunny afternoon, Grandma Tortoise came slowly up the castle path. "Trying something new is like tasting a new soup," she said. "Just one little sip to start." Ember thought about that. One little sip did not sound so hard. Ember climbed just one step of the tower.',
        scene: ['castle', 'day', 'dragon', 'flower'],
      },
      {
        text: 'Then one more step. Then a hop. Then a flap, flap, flap! Ember\'s wings caught the breeze, and for a moment, Ember floated above the castle garden like a dandelion seed. "I did it!" Ember laughed, landing softly in the flowers. The swallows twirled in a happy circle.',
        scene: ['castle', 'sunset', 'dragon', 'bird', 'rainbow'],
      },
      {
        text: 'That evening Ember curled up by the window with a mug of warm cocoa. The sky turned pink, then lavender, then deep blue. "Tomorrow," Ember whispered, "I will try two little steps." And with a sleepy smile, the little dragon closed its golden eyes.',
        scene: ['castle', 'night', 'dragon', 'cocoa', 'stars'],
      },
    ],
    moral: 'New things feel easier when we start with one small try.',
  },
  {
    id: 'sample-nova-shells',
    source: 'sample',
    createdAt: AT - 3000,
    choices: { hero: 'explorer', customHero: '', setting: 'ocean', lesson: 'patience', mood: 'cozy', length: 3 },
    title: 'Nova Waits for the Tide',
    pages: [
      {
        text: 'Nova was a young space explorer with a silver helmet and a backpack full of maps. Nova had visited the moon and two very small planets. But today, Nova was exploring somewhere new and wonderful: the seaside, where the waves went swish and the sand was warm.',
        scene: ['ocean', 'day', 'explorer', 'map', 'shell'],
      },
      {
        text: 'Nova wanted to find the rainbow shell. Everyone in the seaside village said it hid in the rock pools. But the sea was covering all the rock pools. "Hurry up, sea!" Nova called. Swish, said the sea, taking its time.',
        scene: ['ocean', 'day', 'explorer', 'boat', 'clouds'],
      },
      {
        text: 'A little crab named Pebble scuttled by. "The sea moves when it is ready," said Pebble. "While we wait, would you like to build a sandcastle?" So Nova and Pebble built a sandcastle with four towers, a shell door and a seaweed flag.',
        scene: ['ocean', 'day', 'explorer', 'shell'],
      },
      {
        text: 'Slowly, slowly, the sea slipped back. The rock pools appeared, shining like little mirrors. And there, in the smallest pool, was a shell that shimmered pink and blue and gold. Nova did not pick it up. Nova just looked and smiled. Some treasures are best left where they live.',
        scene: ['ocean', 'sunset', 'explorer', 'shell', 'fish'],
      },
      {
        text: 'As the sun went down, Nova sat on the warm sand beside Pebble and watched the first stars appear. "Waiting was nice after all," said Nova. The waves sang their slow, swishy song, and the little explorer\'s eyes grew heavy. Goodnight, sea. Goodnight, Pebble.',
        scene: ['ocean', 'night', 'explorer', 'stars'],
      },
    ],
    moral: 'Good things come to those who can wait, and waiting can be fun too.',
  },
];

/** Ids of the bundled samples (they cannot be deleted). */
export const SAMPLE_IDS = new Set(SAMPLE_STORIES.map((s) => s.id));
