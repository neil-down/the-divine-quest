// Deepen chapters 6-9 of chapters.json from thin stubs to full chapters.
// Per content/DEPTH.md: 5 scenes, 150+ words each, setFlags tested later
// via variant/variantIf, exits preserve the chapter's original `next` targets.
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'content/chapters.json';
const data = JSON.parse(readFileSync(P, 'utf8'));

const chapters = [
  {
    title: 'The Well of Living Water',
    theme: 'living-water',
    location: 'The Well Outside the Town',
    verse: 'John 4:14',
    scenes: [
      {
        text: 'The road drops into Sychar in the heat of the sixth hour, and the town is empty — everyone sensible is indoors. You are not sensible, or you are too thirsty to care. Jacob\'s well stands in the open field exactly where it has stood for centuries, and a woman is drawing with a rope that has worn smooth in one place from a thousand hands like hers.\n\nShe sees you and does not greet you. There is a whole history in that silence: you are a traveller, she is a Samaritan, and the well itself is older than either of your quarrels. Her jar rests on the stone lip, half-filled, and she watches you the way people watch a fire — carefully, from a distance that is not only physical.\n\nYou are aware, suddenly, of your own thirst. Not the dramatic kind. The ordinary kind that has been there for hours because you kept walking.',
        setting: 'The rope creaks against the stone. Heat rises off the town behind her. The water in her jar is very still.',
        choices: [
          {
            text: 'Ask her for a drink',
            description: 'The direct thing. It crosses a line everyone present can see.',
            effects: { faith: 5, wisdom: 3, compassion: 6 },
            nextScene: 1,
            setFlag: 'asked_the_woman',
            gift: 'mercy',
            fruit: 'kindness',
            memoryVerse: 'John 4:14'
          },
          {
            text: 'Sit on the well edge and wait',
            description: 'The road has been long. The shade here is real. Let the conversation find you.',
            effects: { faith: 4, wisdom: 6, compassion: 3 },
            nextScene: 1,
            setFlag: 'waited_at_the_well',
            gift: 'discernment',
            fruit: 'patience',
            memoryVerse: 'Psalm 46:10'
          }
        ]
      },
      {
        text: 'His voice comes from behind you before you see Him — the particular tiredness of someone who has walked since dawn. He asks her for a drink, and the question is so ordinary that it takes a moment to notice how impossible it is: a Jewish man, a Samaritan woman, one jar between them.\n\nShe gives him the answer of someone who has thought about this exchange in advance. He answers with water that a person never comes back to drink from, and the whole register of the conversation changes. They are no longer talking about wells.\n\nShe asks where He gets this living water. Then she asks, with the first honesty in her voice: is He greater than Jacob, who dug this well?\n\nHe tells her that whoever drinks this water will thirst again, but whoever drinks what He gives will never thirst. The words land in the sixth hour heat like the first cold thing all day.',
        setting: 'The sun is directly overhead. Nobody in town is watching. The rope lies coiled between you like a held breath.',
        speaker: 'The Woman of Sychar',
        choices: [
          {
            text: 'Ask Him what this water is',
            description: 'She is asking the practical question. You can ask the other one.',
            effects: { faith: 8, wisdom: 6, compassion: 3 },
            nextScene: 2,
            setFlag: 'asked_about_the_water',
            gift: 'knowledge',
            fruit: 'faithfulness',
            memoryVerse: 'John 7:37'
          },
          {
            text: 'Watch her face instead of listening',
            description: 'The well has heard a thousand transactions. This is not one.',
            effects: { faith: 4, wisdom: 8, compassion: 8 },
            nextScene: 2,
            setFlag: 'watched_her_face',
            gift: 'discernment',
            fruit: 'gentleness',
            memoryVerse: 'Matthew 22:39'
          }
        ]
      },
      {
        text: 'He asks her to fetch her husband, and she says she has none. Five husbands, she says, and the man she lives with now is not her husband — she says it plainly, the way you tell a stranger the weather, because a stranger cannot judge you and everyone in town already has.\n\nHe does not judge her. He tells her she has said truly, and then He tells her something that has nothing to do with marriage and everything to do with worship: the hour is coming, and now is, when true worshippers will worship the Father in spirit and truth.\n\nShe says she knows Messiah is coming. He says: I am He.\n\nThen she leaves the jar on the stone and walks back into the town she came from, and she says something no one expects from a woman the town already talks about: come see a man who told me everything I ever did.',
        setting: 'The jar stays where she set it — full, abandoned, cooling in the sun. She is already past the first rooftops.',
        speaker: 'The Woman of Sychar',
        choices: [
          {
            text: 'Take up the jar she left',
            description: 'Someone should carry it. Water does not keep itself.',
            effects: { faith: 6, wisdom: 4, compassion: 10 },
            nextScene: 3,
            setFlag: 'took_the_jar',
            gift: 'service',
            fruit: 'goodness',
            memoryVerse: 'Colossians 3:23'
          },
          {
            text: 'Stay and listen to what He says to the disciples',
            description: 'They are coming back from town with food. They will have questions. He will have answers.',
            effects: { faith: 8, wisdom: 8, compassion: 4 },
            nextScene: 3,
            setFlag: 'stayed_for_the_teaching',
            gift: 'teaching',
            fruit: 'self-control',
            memoryVerse: 'Proverbs 9:10'
          }
        ]
      },
      {
        text: 'variantPlaceholder',
        setting: 'The town is waking up. Feet on the road. The jar is cold and heavy and real.',
        choices: []
      },
      {
        text: 'The disciples press Him to eat the food they brought, and He tells them He has food they do not know about. Then He looks at the road back into Sychar, where the woman is coming toward Him with people behind her, and He says the thing He says to every eye that opens: lift up your eyes and look on the fields, for they are white already to harvest.\n\nThe town is not what it was an hour ago. It is the same town — same dust, same heat, same well that has been here since Jacob dug it with a grief he was still carrying from a previous journey. But the woman went in and told the truth about herself to everyone who would listen, and they are coming out to hear the rest.\n\nHe tells the disciples: one sows and another reaps. They are being sent into a harvest that someone else began with a jar she never went back for.',
        setting: 'White fields, or a dusty town, or both — He is not always precise about which fields He means, and both readings have been saving people for two thousand years.',
        speaker: 'Jesus',
        choices: [
          {
            text: 'Go into the town with the jar',
            description: 'She started it. The harvest does not finish itself.',
            effects: { faith: 12, wisdom: 5, compassion: 10 },
            next: 7,
            setFlag: 'entered_sychar',
            special: 'portal_green',
            gift: 'evangelism',
            fruit: 'joy',
            memoryVerse: 'John 4:13-14'
          },
          {
            text: 'Stay at the well and give water to everyone who comes',
            description: 'Some fields are dug, not grown. This one has a rope that has worn smooth.',
            effects: { faith: 10, wisdom: 8, compassion: 12 },
            next: 9,
            setFlag: 'kept_the_well',
            special: 'portal_blue',
            gift: 'service',
            fruit: 'faithfulness',
            memoryVerse: 'Psalm 23:1'
          }
        ]
      }
    ]
  },
  {
    title: 'The Upper Room',
    theme: 'pentecost',
    location: 'The Upper Room',
    verse: 'Acts 2:4',
    scenes: [
      {
        text: 'The room is above a house you cannot name, in a city currently full of rooms just like it, filled with people who have come from everywhere for a feast. Judea smells like every other country at harvest, only more so — the whole Levant is camped outside.\n\nYou got in because someone owed someone a favour, or because the door was open, or because rooms full of frightened people usually leave a chair. Eleven men are here, and the number is the first thing that is wrong: there were twelve. They have been here for days doing something that looks from the outside like waiting and from the inside like holding very still.\n\nMary is here. She has been here since before any of this was called anything. She is not waiting the way the others are waiting — she is waiting the way you wait when you have already been told what the waiting is for.',
        setting: 'Oil lamps. The smell of a crowd below in the street. Someone has counted the chairs twice.',
        speaker: 'Mary, the Mother of Jesus',
        choices: [
          {
            text: 'Ask Mary what she is expecting',
            description: 'She heard a promise before any of them were chosen.',
            effects: { faith: 8, wisdom: 6, compassion: 4 },
            nextScene: 1,
            setFlag: 'asked_mary',
            gift: 'discernment',
            fruit: 'peace',
            memoryVerse: 'Luke 18:1'
          },
          {
            text: 'Sit with the frightened ones and say nothing',
            description: 'Some rooms need a quiet person more than they need another question.',
            effects: { faith: 5, wisdom: 5, compassion: 8 },
            nextScene: 1,
            setFlag: 'sat_with_the_frightened',
            gift: 'mercy',
            fruit: 'gentleness',
            memoryVerse: 'Psalm 34:18'
          }
        ]
      },
      {
        text: 'The noise comes first — a sound like a wind that filled the whole house and did not move a single shutter. Then something like tongues of fire, resting on each one. Then speech: Galileans speaking in languages they were never taught, and in the street below, Parthians and Medes and Elamites stopping dead in the middle of sentences because they can hear Galileans telling them the great works of God in their own tongues.\n\nThe crowd does not know what to do with an event that has witnesses. Some are amazed. Some are amused, the specific amusement of people who need the thing in front of them to be smaller than it is: they are full of new wine.\n\nPeter stands up. He has stood up before and gotten it wrong in front of everyone. He says, with the whole city listening: these men are not drunk, as you suppose, since it is only the third hour of the day.',
        setting: 'The street below has stopped being a street and started being an audience. Lamps are irrelevant now — the room has its own light.',
        speaker: 'Peter',
        choices: [
          {
            text: 'Listen to Peter preach from Joel',
            description: 'He quotes the prophet the way a man quotes something he has been reading at night.',
            effects: { faith: 10, wisdom: 8, compassion: 4 },
            nextScene: 2,
            setFlag: 'heard_peters_sermon',
            gift: 'teaching',
            fruit: 'faithfulness',
            memoryVerse: 'Acts 2:4'
          },
          {
            text: 'Go down into the crowd and answer questions',
            description: 'Three thousand sermons need someone standing next to them who can say it again more slowly.',
            effects: { faith: 6, wisdom: 6, compassion: 10 },
            nextScene: 2,
            setFlag: 'answered_in_the_crowd',
            gift: 'evangelism',
            fruit: 'kindness',
            memoryVerse: 'Matthew 28:19'
          }
        ]
      },
      {
        text: 'Peter finishes with the words the whole day has been building toward: God has made this Jesus, whom you crucified, both Lord and Christ. The text says the crowd was cut to the heart, which is a different thing from being impressed, and they ask the question that people ask when they finally understand they are standing inside the thing they have been arguing about: brothers, what shall we do?\n\nPeter tells them to repent and be baptized. Not to feel a certain way. To be baptized, in public, in front of the crowd that watched the crucifixion notices go up six weeks ago.\n\nThe verse says three thousand souls that day. The room held maybe a hundred and twenty. It is worth standing in the gap between those numbers and noticing what crossed it.',
        setting: 'The street has become water. The city has become a congregation. The upper room is suddenly just a room.',
        speaker: 'Peter',
        choices: [
          {
            text: 'Be baptized with the three thousand',
            description: 'In the city that asked for His blood. In front of people who know your name.',
            effects: { faith: 12, wisdom: 4, compassion: 8 },
            nextScene: 3,
            setFlag: 'baptized_at_pentecost',
            gift: 'faith',
            fruit: 'joy',
            memoryVerse: 'Acts 2:4'
          },
          {
            text: 'Help with the baptism — the water needs people',
            description: 'Three thousand is a number. Each one is a person who has to come up out of the water somewhere.',
            effects: { faith: 8, wisdom: 6, compassion: 12 },
            nextScene: 3,
            setFlag: 'helped_at_baptism',
            gift: 'service',
            fruit: 'goodness',
            memoryVerse: '1 Corinthians 12:13'
          }
        ]
      },
      {
        text: 'variantPlaceholder',
        setting: 'Evening. The city is rearranging itself around what happened at noon.',
        choices: []
      },
      {
        text: 'The days that follow do not stay in the upper room. The new community eats together, sells what it has, prays together, and carries favour with the whole city — and it keeps growing, because the text says the Lord added to their number daily those who were being saved.\n\nYou understand now why the room was arranged with that particular stillness when you arrived. They were not inventing courage. They were holding still under something that was about to happen to them, and Mary had been holding still under it longer than anyone.\n\nThe feast that brought three thousand strangers to Jerusalem has sent them home as a church, in every language at once. The room above the house is just a room. But every city they return to will have one.',
        setting: 'A city going home in fifty directions, carrying a fire that does not require a temple to keep burning.',
        choices: [
          {
            text: 'Carry it home — to your own city',
            description: 'Every one of the three thousand had a city. Yours is still there.',
            effects: { faith: 12, wisdom: 6, compassion: 10 },
            next: 10,
            setFlag: 'carried_it_home',
            special: 'portal_gold',
            gift: 'evangelism',
            fruit: 'hope',
            memoryVerse: 'Acts 2:4'
          },
          {
            text: 'Stay in Jerusalem and serve the growing church',
            description: 'Someone has to keep the upper room open, and keep counting the chairs.',
            effects: { faith: 10, wisdom: 8, compassion: 10 },
            next: 0,
            setFlag: 'stayed_to_serve',
            special: 'portal_blue',
            gift: 'leadership',
            fruit: 'faithfulness',
            memoryVerse: 'Colossians 3:17'
          }
        ]
      }
    ]
  },
  {
    title: 'The Valley of Doubt',
    theme: 'faith-in-darkness',
    location: 'A Shadowed Valley',
    verse: 'Hebrews 11:1',
    scenes: [
      {
        text: 'You find him in a room with the door shut, in a city that has stopped being safe. Thomas has a name for what he is doing here — he is grieving — but what it actually looks like is a man refusing to be comforted by testimony.\n\nThe others have seen. They have told him. He has heard them use the exact words he would use if he had seen it, and he does not believe them, and he says so out loud with a specificity that suggests he has been rehearsing this: unless I see the mark of the nails, unless I put my finger — I will not believe.\n\nThe valley he is in does not have a landscape. It has a locked room, a table, and eleven men who are no longer sure what to do with a friend who will not be argued into hope. He is not hostile. He is precise. Those are different things, and the difference is most of what is wrong with him.',
        setting: 'The door is bolted from the inside. Afternoon light finds one window and gives up.',
        speaker: 'Thomas, Called the Twin',
        choices: [
          {
            text: 'Argue with him — they saw Him, that should be enough',
            description: 'Evidence has weight. He is holding it wrong.',
            effects: { faith: 4, wisdom: 8, compassion: 4 },
            nextScene: 1,
            setFlag: 'argued_with_thomas',
            gift: 'exhortation',
            fruit: 'self-control',
            memoryVerse: '1 Peter 3:15'
          },
          {
            text: 'Sit in the room and not argue',
            description: 'He has already heard the testimony. Being heard is not the same as being helped.',
            effects: { faith: 6, wisdom: 6, compassion: 10 },
            nextScene: 1,
            setFlag: 'sat_with_thomas',
            gift: 'mercy',
            fruit: 'patience',
            memoryVerse: 'Psalm 34:18'
          }
        ]
      },
      {
        text: 'A week later the doors are still shut and He is suddenly standing among them, the way a sentence is suddenly complete: Peace be with you. He shows His hands and His side, and the room does what rooms do — it believes, briefly and completely, and then it laughs.\n\nThen He turns to Thomas. Not to the room. To Thomas, who has held out for evidence with the integrity of a man who would rather be wrong alone than comfortable in a crowd. He offers him exactly what he demanded, in the exact words he demanded it: put your finger, see My hands. Do not be faithless, but believing.\n\nThe valley has a floor, and Thomas is standing on it. What comes out of his mouth is not a retraction or an argument won. It is the shortest, highest sentence in the Gospel: My Lord and my God.',
        setting: 'The same room. The same window. Nothing about the furniture has changed and everything has.',
        speaker: 'Jesus',
        choices: [
          {
            text: 'Say nothing — this is not yours',
            description: 'Some confessions belong to the person making them.',
            effects: { faith: 8, wisdom: 10, compassion: 8 },
            nextScene: 2,
            setFlag: 'kept_silent_for_thomas',
            gift: 'discernment',
            fruit: 'gentleness',
            memoryVerse: 'Proverbs 18:10'
          },
          {
            text: 'Ask Him why He waited a week',
            description: 'The room had it on Sunday. Thomas waited until the eighth day.',
            effects: { faith: 10, wisdom: 8, compassion: 6 },
            nextScene: 2,
            setFlag: 'asked_about_the_week',
            gift: 'wisdom',
            fruit: 'faithfulness',
            memoryVerse: 'Psalm 77:19'
          }
        ]
      },
      {
        text: 'variantPlaceholder',
        setting: 'The room. The shut door. A week of arithmetic done by a man who refused to round.',
        choices: []
      },
      {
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
      }
    ]
  },
  {
    title: 'The Warfare of Prayer',
    theme: 'spiritual-warfare',
    location: 'A Plain Under Battle-Scarred Sky',
    verse: 'Ephesians 6:12',
    scenes: [
      {
        text: 'The plain is quiet in the specific way a place is quiet after violence has been through it — not peaceful, finished. There is armor here: a gauntlet in the grass, a breastplate leaned against a milestone, all of it sized for someone considerably larger than you.\n\nPaul finds you there, which means he has been walking the same road, which means he is between prisons again. He does not greet you first. He picks up the gauntlet, turns it over, and tells you the thing he has learned in rooms like this: we do not wrestle against flesh and blood.\n\nIt is the sentence that reorganizes every battle you have ever lost against a person. The enemy was never the person. The person was standing where the real thing was pushing.\n\nHe asks you to put on the whole armor of God — not part of it, not the parts that suit your temperament — that you may be able to stand in the evil day, and having done all, to stand.',
        setting: 'Someone else\'s armor, sized wrong, on a plain where the fighting is over. The sky has not decided what it is doing.',
        speaker: 'Paul, a Prisoner',
        choices: [
          {
            text: 'Put on the breastplate first',
            description: 'Hearts are what go first in a long fight.',
            effects: { faith: 8, wisdom: 6, compassion: 6 },
            nextScene: 1,
            setFlag: 'took_the_breastplate',
            gift: 'faith',
            fruit: 'faithfulness',
            memoryVerse: 'Ephesians 6:12'
          },
          {
            text: 'Ask him which piece he lost first',
            description: 'A man in prison has learned the order of these things the expensive way.',
            effects: { faith: 6, wisdom: 10, compassion: 6 },
            nextScene: 1,
            setFlag: 'asked_what_paul_lost',
            gift: 'wisdom',
            fruit: 'self-control',
            memoryVerse: 'Proverbs 3:5'
          }
        ]
      },
      {
        text: 'He names the pieces one at a time, and none of them are weapons — that is the first thing you notice when you stop panicking long enough to listen. Belt of truth. Breastplate of righteousness. Shoes of the gospel of peace. Shield of faith, which he says will quench all the fiery darts of the evil one. Helmet of salvation. Sword of the Spirit, which is the Word of God.\n\nSix pieces, and five of them are defensive. The war Paul is describing is not primarily a war you win by advancing; it is a war you win by remaining standing when the assault that will come, has come, and is currently in the mail.\n\nThen he says the part that is not armor at all: praying always with all prayer and supplication in the Spirit, and watching thereunto with all perseverance.\n\nPrayer is not one of the pieces. Prayer is what you are doing while wearing all of them.',
        setting: 'He lays the pieces out on the grass in order, the way a man lays out tools he has used today.',
        speaker: 'Paul, a Prisoner',
        choices: [
          {
            text: 'Take the shield and the helmet together',
            description: 'Faith and salvation — what you believe and whose you are.',
            effects: { faith: 10, wisdom: 6, compassion: 6 },
            nextScene: 2,
            setFlag: 'took_shield_and_helmet',
            gift: 'faith',
            fruit: 'self-control',
            memoryVerse: 'Hebrews 12:1'
          },
          {
            text: 'Ask what the fiery darts actually are',
            description: 'He said "all." A word like that usually comes from inventory.',
            effects: { faith: 8, wisdom: 10, compassion: 6 },
            nextScene: 2,
            setFlag: 'asked_about_the_darts',
            gift: 'discernment',
            fruit: 'patience',
            memoryVerse: '2 Timothy 1:7'
          }
        ]
      },
      {
        text: 'variantPlaceholder',
        setting: 'The plain, the mail, the armor on the grass between you.',
        choices: []
      },
      {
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
      }
    ]
  }
];

// scene 4 of each chapter is written above; scene index 3 (the variant
// placeholder) gets real text + flag-testing choices per DEPTH.md.
const scene3 = [
  {
    text: 'The road back into Sychar is not the road you walked in on, and it is not because the road moved. People are coming out of the town with their own jars, and they are looking at you the way you look at someone who was in a room when something happened. Someone asks you to say it again — not the theology of it, the woman part, the part where she left the jar.\n\nA man argues with you: He cannot be the Christ, can He? Nothing in his tone is hostile. He is doing arithmetic he cannot finish, out loud, in the heat, holding a jar that is getting heavier.\n\nYou have met Messiah, or you have met a well, and the difference between those two things is the difference between a town that comes out to hear and a town that stays indoors with the shutters closed.',
    setting: 'The same field. The same well. A different number of people standing around it.',
    speaker: 'The Woman of Sychar',
    variantIf: { flag: 'took_the_jar', text: 'You are still carrying her jar, and everyone who stops you notices it before they notice you. It is a strange evangelistic tool: full, cold, and not yours.' },
    choices: [
      {
        text: 'Tell them what He said about worship in spirit and truth',
        description: 'The part that was said to her first, about a location for worship that is not a mountain.',
        effects: { faith: 8, wisdom: 8, compassion: 6 },
        nextScene: 4,
        setFlag: 'taught_about_worship',
        gift: 'teaching',
        fruit: 'gentleness',
        memoryVerse: 'John 4:14'
      },
      {
        text: 'Tell them only that He told her everything she ever did',
        description: 'Sometimes the shortest sermon is the one that gets repeated the furthest.',
        effects: { faith: 6, wisdom: 6, compassion: 10 },
        nextScene: 4,
        setFlag: 'told_the_short_sermon',
        gift: 'evangelism',
        fruit: 'joy',
        memoryVerse: 'John 4:13-14'
      }
    ]
  },
  {
    text: 'The days after Pentecost do not look like the day of Pentecost, and this is the part nobody writes songs about. They met daily in the temple and broke bread in each other\'s houses with glad and generous hearts, and the text says they had favour with all the people — and the Lord kept adding to them daily.\n\nFavour with all the people is a slow sentence. It means someone brought a neighbour who had been arguing about the Crucifixion and needed to hear it again more calmly. It means the widows are being fed and someone is keeping a list, and the list is longer than the room.\n\nPeter and John go up to the temple at the hour of prayer and a man who has never walked sits by the Beautiful Gate and asks them for alms, and Peter says something he does not have: silver and gold have I none.',
    setting: 'A gate, a man who has been carried here every day since he was born, and two men with no money and an instruction.',
    speaker: 'Peter',
    variantIf: { flag: 'answered_in_the_crowd', text: 'Several people from the crowd recognize you — you answered their questions on the day of the wind. They follow you into the temple courts, still asking, still carrying the exact sentences they were carrying in the street.' },
    choices: [
      {
        text: 'Go up to the temple with Peter and John',
        description: 'The hour of prayer is a schedule. Everything else that day was not.',
        effects: { faith: 8, wisdom: 6, compassion: 8 },
        nextScene: 4,
        setFlag: 'went_up_to_the_temple',
        gift: 'worship',
        fruit: 'faithfulness',
        memoryVerse: 'Acts 2:4'
      },
      {
        text: 'Stay and serve the growing household',
        description: 'Bread has to be broken somewhere, and the somebody has to break it.',
        effects: { faith: 6, wisdom: 8, compassion: 10 },
        nextScene: 4,
        setFlag: 'served_the_household',
        gift: 'service',
        fruit: 'goodness',
        memoryVerse: 'Colossians 3:17'
      }
    ]
  },
  {
    text: 'The week is over and you have spent it doing what the others have been doing since the resurrection: eating, praying, arguing about what the words meant, and holding still. Thomas has not spoken about it. Nobody asks him to. The room has learned the particular mercy of letting a man arrive at his own sentence.\n\nHe has been counting, you realize. Not days — he is past days now. He has been counting fingers, in the way you count something you have decided in advance you will only believe once. The others think he is refusing comfort. You have come to think he is refusing a counterfeit, which is a lonelier and holier thing.\n\nTonight he is asleep for the first time since it happened. The door is still bolted. The window still gives up after one shaft of light.',
    setting: 'A week of arithmetic. A bolted door. A friend asleep for the first time in eight days.',
    speaker: 'Thomas, Called the Twin',
    variantIf: { flag: 'argued_with_thomas', text: 'He has not forgotten that you argued with him. He is not angry about it. He simply has not changed his position, and he wants you to know that the arguing did not hurt the position, only the evening.' },
    choices: [
      {
        text: 'Ask him what he will do if they are right',
        description: 'Not to move him. To hear the answer of a man who has actually priced it.',
        effects: { faith: 8, wisdom: 8, compassion: 8 },
        nextScene: 4,
        gift: 'discernment',
        fruit: 'patience',
        memoryVerse: 'Hebrews 11:1'
      },
      {
        text: 'Tell him you have doubted too',
        description: 'Not as a technique. As a fact you have not said out loud in a room full of believers.',
        effects: { faith: 6, wisdom: 6, compassion: 12 },
        nextScene: 4,
        setFlag: 'confessed_your_own_doubt',
        gift: 'exhortation',
        fruit: 'kindness',
        memoryVerse: 'Psalm 34:18'
      }
    ]
  },
  {
    text: 'The day of the assembly is not what the plain prepared you for. Prayer, Paul says, is not a piece you pick up. It is what you do in every piece — the thing happening while you stand, watching, with the shield up and the fire arriving on schedule.\n\nHe kneels on the grass of the plain, in front of armor sized for someone larger, with his wrists already forward, and he prays out loud, and his prayer is not for escape. He prays for the Ephesians to be strengthened in the inner man, to dwell in love, to know the love of Christ which passes knowledge.\n\nThis is the warfare. Not the storm over the plain — the kneeling inside it. The enemy\'s case against you has always been that you will stop praying, go quiet, and stand there with the armor on and your mouth shut. Paul\'s answer, from prison, with everything taken from him except the ability to kneel: keep watching. Keep speaking. Having done all.',
    setting: 'He prays on his knees on a battlefield, and the sky does not clear, and he does not ask it to.',
    speaker: 'Paul, a Prisoner',
    variantIf: { flag: 'asked_what_paul_lost', text: 'He answers the question you asked about what he lost first, without irony: sight of the road. He says he lost the assumption that he knew where the fight was, before he lost anything you can see.' },
    choices: [
      {
        text: 'Kneel on the plain and pray with him',
        description: 'He is going back to prison. You have the grass and the time and the same enemy.',
        effects: { faith: 10, wisdom: 8, compassion: 10 },
        nextScene: 4,
        setFlag: 'knelt_with_paul',
        gift: 'worship',
        fruit: 'peace',
        memoryVerse: 'Philippians 4:6'
      },
      {
        text: 'Ask him to teach you to pray like that',
        description: 'Not the words. The order — how a man kneels in an evil day and does not panic.',
        effects: { faith: 8, wisdom: 12, compassion: 8 },
        nextScene: 4,
        setFlag: 'asked_paul_to_teach_prayer',
        gift: 'teaching',
        fruit: 'self-control',
        memoryVerse: 'Psalm 46:10'
      }
    ]
  }
];

scene3.forEach((sc, i) => {
  chapters[i].scenes[3] = sc;
});

[6, 7, 8, 9].forEach((idx, i) => {
  data.chapters[idx] = chapters[i];
});

writeFileSync(P, JSON.stringify(data, null, 2) + '\n');
console.log('chapters 6-9 rewritten:', [6, 7, 8, 9].map((i) => data.chapters[i].title).join(' | '));
