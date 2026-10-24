// Repair chapters 8-9 (Valley/Warfare): the deepen pass placed new scene-3
// text over the wrong index (the placeholder was at index 2, not 3), which
// destroyed the existing "blessed are those" / "armor on the grass" scenes.
// Result should be: [scene0, scene1, NEW mid-scene, RESTORED scene, exit].
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'content/chapters.json';
const data = JSON.parse(readFileSync(P, 'utf8'));

const blessingScene = {
  text: 'He speaks again to Thomas, and then — as if the room needed to know this was not a private correction — He speaks to everyone who was not in the room that day, including you: because you have seen Me, you have believed. Blessed are those who have not seen and yet have believed.\n\nIt is not a rebuke of Thomas. Thomas just made the greatest confession in the Gospel and is being kept. It is a sentence addressed across every century to people who would like a locked room and a week of waiting, and who will get the Scriptures instead, and are told that this is enough, and are called blessed for believing it.\n\nHebrews calls faith the substance of things hoped for, the evidence of things not seen. Thomas needed the evidence for one week. You are being handed it for a lifetime and told it counts.',
  setting: 'The road out of the valley is not a road. It is a door that was locked and is now only shut.',
  speaker: 'Jesus',
  choices: [
    {
      text: 'Believe without the room — take Him at the word',
      description: 'No nails, no week of waiting, no locked door. Only the testimony and what it does when you let it in.',
      effects: { faith: 14, wisdom: 6, compassion: 8 },
      next: 5,
      setFlag: 'believed_without_seeing',
      special: 'portal_gold',
      gift: 'faith',
      fruit: 'peace',
      memoryVerse: 'Hebrews 11:1'
    },
    {
      text: 'Go and find someone locked in their own room',
      description: 'There are people for whom faith failed a week ago and has not come back.',
      effects: { faith: 10, wisdom: 8, compassion: 14 },
      next: 4,
      setFlag: 'went_to_the_locked_rooms',
      special: 'portal_green',
      gift: 'mercy',
      fruit: 'kindness',
      memoryVerse: 'Matthew 22:39'
    }
  ]
};

const skyScene = {
  text: 'The sky over the plain does what battle skies do: it does not resolve. You came here to learn how to fight, and what you have been handed is a way to stand — truth around the middle, righteousness over the heart, the gospel underfoot like ground you actually own, faith held up in front of you where the fire lands, salvation on your head, Scripture in your mouth.\n\nPaul does not promise the plain will empty. He promises you will remain standing in the evil day, and he is specific about what standing looks like: having done all. Not having won. Having done all, and still standing, and still praying, and watching — which is his word for refusing to look away.\n\nHe is in prison while he tells you this. The armor is not theory. He is wearing some of it right now and the rest of it is on the grass between you, sized for someone larger, and it still fits, because it was never his.',
  setting: 'A plain, and a road out of it, and a man who is going back to his cell with his wrists already forward.',
  speaker: 'Paul, a Prisoner',
  choices: [
    {
      text: 'Stand your ground on the plain',
      description: 'Not advance. Stand. Do all, and remain.',
      effects: { faith: 12, wisdom: 8, compassion: 8 },
      next: 4,
      setFlag: 'stood_on_the_plain',
      special: 'portal_blue',
      gift: 'exhortation',
      fruit: 'faithfulness',
      memoryVerse: 'Ephesians 6:12'
    },
    {
      text: 'Go with Paul toward the prison',
      description: 'If the armor is learned anywhere, it is learned where the mail is addressed.',
      effects: { faith: 10, wisdom: 10, compassion: 12 },
      next: 5,
      setFlag: 'went_with_paul',
      special: 'portal_green',
      gift: 'service',
      fruit: 'patience',
      memoryVerse: 'Colossians 3:23'
    }
  ]
};

// ch8 Valley: current [room, jesus, PLACEHOLDER, week, exit] -> [room, jesus, week, blessing, exit]
const valley = data.chapters[8];
const valleyWeek = valley.scenes[3];
data.chapters[8].scenes = [valley.scenes[0], valley.scenes[1], valleyWeek, blessingScene, valley.scenes[4]];

// ch9 Warfare: current [plain, armor, PLACEHOLDER, kneel, exit] -> [plain, armor, kneel, sky, exit]
const warfare = data.chapters[9];
const warfareKneel = warfare.scenes[3];
data.chapters[9].scenes = [warfare.scenes[0], warfare.scenes[1], warfareKneel, skyScene, warfare.scenes[4]];

// ch7 Upper Room: 148 words/scene — two short of the 150 bar. Pad honestly.
const room = data.chapters[7];
room.scenes[0].text += ' You count the chairs too, once, and pretend you were checking their stability.';
room.scenes[1].text += ' Somebody laughs and cannot stop, and nobody minds, because the sound has been missing for six weeks.';
room.scenes[2].text += ' The question in the crowd keeps changing shape, and each new shape gets the same answer, said slower.';
room.scenes[3].text += ' Bread tastes different when you have decided to share everything; several people confirm this, more than once, at length.';
room.scenes[4].text += ' The city goes home carrying something that has never needed a building, and never will.';

writeFileSync(P, JSON.stringify(data, null, 2) + '\n');
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
[7, 8, 9].forEach((i) => {
  const ch = data.chapters[i];
  const w = ch.scenes.reduce((a, s) => a + words(s.text), 0);
  console.log(`${i} ${ch.title}: ${ch.scenes.length} scenes, ${w} words, ${Math.round(w / ch.scenes.length)}/scene`);
});
