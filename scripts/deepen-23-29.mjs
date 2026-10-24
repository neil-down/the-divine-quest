// Deepen act2.json chapters 23-29 (batch 3b of the depth gate repair).
// 4 scenes, 150+ words/scene, mid-scene flags tested via variantIf,
// exits preserve each chapter's original next targets.
// memoryVerse must exist in content/verses.json; fruit must be one of the nine.
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'content/act2.json';
const data = JSON.parse(readFileSync(P, 'utf8'));

const ch23 = {
  title: 'The Testing of Faith',
  theme: 'trials',
  location: "The Refiner's Fire",
  verse: 'James 1:2',
  scenes: [
    {
      text: 'The fire is not metaphorical here. A refinery sits at the end of a valley, and the ore comes in looking like rock, and the men who work it know exactly what the heat is for: the dross has a melting point, the silver has a higher one, and the skill of the refiner is knowing which is which by watching the surface.\n\nJames writes to people who are being scattered — the word is the word for a seed thrown by a sower or a dog driven from a village — and his first sentence to them is not a comfort. Count it all joy, my brothers, when you meet trials of various kinds. Not: count it understandable. Not: count it survivable. Joy — and the word is chosen, and the choosing is the test.\n\nFor you know that the testing of your faith produces steadfastness. The arithmetic is visible in the furnace: heat applied, ore held, something leaving that was never the silver, and something remaining that always was.',
      setting: 'A refinery at the end of a valley. Ore that looks like rock. A heat with a purpose the ore cannot feel while it is being refined.',
      speaker: 'James',
      choices: [
        {
          text: 'Ask why joy is the required response and not merely endurance',
          description: 'He could have said endure. He said rejoice. The difference is the whole letter.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_why_joy',
          gift: 'wisdom',
          fruit: 'joy',
          memoryVerse: 'James 1:2'
        },
        {
          text: 'Ask what the dross actually is, in a person',
          description: 'The fire removes something. Everyone knows what comes off the silver. Nobody talks about what comes off them.',
          effects: { faith: 10, wisdom: 8, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_what_the_dross_is',
          gift: 'discernment',
          fruit: 'self-control',
          memoryVerse: '1 Peter 1:3'
        }
      ]
    },
    {
      text: 'James answers the second question with a scene from a workshop, because he was a man who made things with his hands before he was a man who made sentences: the dross is not the ore. The dross is what the ore has gathered on the way — the slag from the smelting, the ash from the road, the oxide from the air. It was never part of the silver. It is simply what silver looks like when it has lived in a world.\n\nThen the first question, and this is the part that costs him something to write: the joy is not in the fire. The joy is in the arithmetic. The fire is temporary and produces something permanent; the dross was never yours and its removal is not a loss; and the One holding the ore has done this before, and knows the exact temperature at which the silver is pure, and does not leave the room.\n\nLet steadfastness have its full effect, that you may be perfect and complete, lacking in nothing. Perfect and complete — the words for a ship arriving in harbor, for a tool that has finished being made. The fire does not destroy the work. It finishes it.',
      setting: 'A workshop with scales and a furnace. A man who made things explaining what comes off silver, and why the removal is not a grief.',
      speaker: 'James',
      choices: [
        {
          text: 'Ask what steadfastness produces once it has had its full effect',
          description: 'He says the fire produces steadfastness. He also says steadfastness produces something. Ask what.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_steadfastness_produces',
          gift: 'knowledge',
          fruit: 'patience',
          memoryVerse: 'Hebrews 12:1'
        },
        {
          text: 'Ask about the men who do not arrive complete',
          description: 'Some ore does not make it. Some saints do not finish. He has buried people. Ask him about them.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 2,
          setFlag: 'asked_about_those_who_dont_finish',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: 'Philippians 1:6'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A furnace with a purpose the ore cannot feel, a dross that was never the silver, and a Refiner who does not leave the room.',
      speaker: 'James',
      variantIf: { flag: 'asked_what_the_dross_is', text: 'About the dross being what silver looks like when it has lived in a world — James nods, and says the thing he has watched happen in his own brother, in his own life: the fire does not introduce the impurity. It reveals it. And revelation, in a furnace, is the first step of removal, and removal is the first step of purity, and purity is the whole point of the heat.' },
      choices: [
        {
          text: 'Ask what the Refiner looks for when He decides the silver is ready',
          description: 'There is a moment the fire comes off. The skill is knowing the moment.',
          effects: { faith: 12, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_when_the_fire_comes_off',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Psalm 23:1'
        },
        {
          text: 'Ask whether the ore can refuse the fire',
          description: 'A man can walk out of a trial. He can also stay. Ask what staying requires.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 3,
          setFlag: 'asked_whether_ore_can_refuse',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'James 1:2'
        }
      ]
    },
    {
      text: 'The fire comes off when the surface holds a mirror — that is the test the refiners use, and James confirms it without surprise: when the silver reflects the refiner\'s face, the heat is done, because the purpose of the heat was never the heat. It was the face.\n\nThen the thing about refusing: the ore cannot refuse, because ore has no will. The man can — and does, and did, and will again — and the letter he is reading was written by a man who watched his own brother refuse every fire until the last one, and then stand up inside it.\n\nSo the arithmetic stands: trials of various kinds, counted as joy, producing steadfastness, producing completeness, lacking in nothing — and the nothing it lacks is not circumstance. It is the face of the Refiner, reflected in the surface, which was always the point, and the fire was always the means, and the room was never empty.\n\nYou walk out of the valley and the ore in your hands weighs the same as when you came in. That is how you know the fire was real: it did not take anything that was yours.',
      setting: 'The fire off. The surface holding a mirror. A Refiner whose face was the point of the whole operation.',
      speaker: 'James',
      variantIf: { flag: 'asked_about_those_who_dont_finish', text: 'James does not dodge the ones who did not finish. He says some ore cracks in the heat — not because the fire was wrong, but because the ore had a fault line the smelting could not find and the fire could not heal. And he says the thing that keeps him preaching: the fault line was never hidden from the Refiner, and the Refiner does not grade on the ore\'s prior history, and there is a resurrection, and it is not a second chance at the smelting. It is the end of the need for one.' },
      choices: [
        {
          text: 'Count it joy — stay in the heat until the surface reflects',
          description: 'Not because the fire is pleasant. Because the Refiner does not leave the room, and the face was always the point.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 24,
          setFlag: 'counted_it_joy',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'joy',
          memoryVerse: 'James 1:2'
        },
        {
          text: 'Go back into the valley for the ore that is still cracking',
          description: 'There is ore in the heat right now with fault lines nobody has named. Someone should stand beside the furnace.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 25,
          setFlag: 'went_back_to_the_furnace',
          special: 'portal_green',
          gift: 'mercy',
          fruit: 'kindness',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    }
  ]
};

const ch24 = {
  title: 'The Renewal of the Mind',
  theme: 'transformation',
  location: 'The Altar of Living Sacrifice',
  verse: 'Romans 12:2',
  scenes: [
    {
      text: 'The altar is not what you expected. It is not stone and it is not fire — it is a body, standing on its own two feet, with its hands open, and the fire is the kind that does not consume wood. Paul has been arguing for eleven chapters about what God has done, and now, with the word therefore still ringing, he says the thing the whole argument was building toward: present your bodies as a living sacrifice, holy and acceptable to God, which is your spiritual worship.\n\nLiving sacrifice. The phrase is a contradiction in the grammar of altars — altars are for things that die, and this one is for a thing that keeps breathing — and Paul uses it anyway, because the old altar-system produced dead offerings and the new one produces living ones, and the difference is the whole religion.\n\nThen the sentence everybody knows and almost nobody believes: do not be conformed to this world, but be transformed by the renewal of your mind. Conformed — the word for a stamp pressing shape into metal. Transformed — the word for a moth becoming a butterfly, a change of being and not merely of form. Between those two verbs sits every decision a person will ever make.',
      setting: 'An altar that does not burn. A body with its hands open. Two verbs — conformed and transformed — with a life between them.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what a living sacrifice actually looks like on a Tuesday',
          description: 'Altars are dramatic. Tuesdays are not. He has written about both.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_living_sacrifice_looks_like',
          gift: 'teaching',
          fruit: 'self-control',
          memoryVerse: 'Romans 12:2'
        },
        {
          text: 'Ask why the mind is the thing renewed and not the heart',
          description: 'He could have said heart. He has said heart in other letters. Here he says mind.',
          effects: { faith: 8, wisdom: 12, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_why_the_mind',
          gift: 'wisdom',
          fruit: 'faithfulness',
          memoryVerse: 'Romans 12:2'
        }
      ]
    },
    {
      text: 'Paul answers the second question first, because it is the one his own congregation in Rome would have asked: in his language there is no clean division between mind and heart — the word he uses for mind covers the whole interior faculty of a person, the seat of the will and the affections and the reason, and when he says renewed mind he means the entire inner country being re-governed.\n\nThen the Tuesday question, and he does not give a principle. He gives a list: present your bodies — the actual hands, the actual mouth, the actual feet — as a living sacrifice. Worship is not first a feeling at an altar. It is first a body, presented, kept presented, in the ordinary hours when presenting it costs nothing and in the extraordinary hours when it costs everything.\n\nAnd the renewal works from the inside out: the mind renewed produces a body presented, and the body presented feeds the mind renewed, and the two together produce discernment — that you may discern what is the will of God, what is good and acceptable and perfect. Discernment is not a mystical gift here. It is the harvest of a life that has stopped being conformed and started being transformed.',
      setting: 'A man explaining what renewed means in his language, and what presented means on a Tuesday, without either becoming a slogan.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what conformity to this world actually costs you',
          description: 'The stamp presses shape into metal. Ask what shape, and what it costs to keep it.',
          effects: { faith: 10, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_what_conformity_costs',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Romans 12:2'
        },
        {
          text: 'Ask what happens when the renewal stalls',
          description: 'Some sacrifices stay on the altar and stop changing. He pastored people like that.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_when_renewal_stalls',
          gift: 'exhortation',
          fruit: 'patience',
          memoryVerse: 'Philippians 1:6'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'An altar without fire, a mind being re-governed, and a discernment that is the harvest of both.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_why_the_mind', text: 'About why mind and not heart: Paul says it plainly — in his vocabulary the heart is the mind and the mind is the heart, and when he wants the whole interior country re-governed he reaches for the word that covers the seat of the will and the affections and the reason all at once. Renewal, in his grammar, is not a patch on one room. It is a new administration of the entire house.' },
      choices: [
        {
          text: 'Ask what the renewed mind discerns first, when it works',
          description: 'He says the harvest is knowing the will of God. Ask what that knowing feels like from the inside.',
          effects: { faith: 12, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_what_discernment_feels_like',
          gift: 'knowledge',
          fruit: 'goodness',
          memoryVerse: 'Proverbs 3:5'
        },
        {
          text: 'Ask to be put back on the altar when you have walked off it',
          description: 'The sacrifice can leave. It usually does, more than once. Ask about the return.',
          effects: { faith: 12, wisdom: 10, compassion: 12 },
          nextScene: 3,
          setFlag: 'asked_about_returning_to_the_altar',
          gift: 'worship',
          fruit: 'love',
          memoryVerse: '1 John 1:9'
        }
      ]
    },
    {
      text: 'The discernment, when it works, does not feel like a revelation. It feels like a room getting quieter — the noise of the world\'s stamping and the noise of your own wanting both dropping below the level at which they can dictate, and a third thing underneath becoming audible, which is the will of God, which was always good and acceptable and perfect and was always underneath the noise.\n\nAnd the return: Paul has walked off the altar himself, in his own history, in the things he did to people who did not deserve it, and he does not describe the return as a second conversion. He describes it as the sacrifice remembering what it is — which is what sacrifices do, when someone speaks its Name over it again, and the body standing on its own two feet with its hands open is not a one-time posture. It is a posture, held, the way anything long is held: one morning at a time.\n\nDo not be conformed. Be transformed. The two verbs are still standing where he left them, and between them is every decision you will make in this century and the next, and the altar does not move.',
      setting: 'A room getting quieter. A third thing underneath the noise becoming audible. An altar that has not moved.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_what_conformity_costs', text: 'Conformity costs you yourself — that is Paul\'s answer, and he knows the price from the inside, because the stamping-press of his own era had shaped him into a man who approved of executions before he met the Light. The shape the world presses is never presented as a shape. It is presented as common sense, and the renewal of the mind is the slow discovery that most of what felt like common sense was a stamp.' },
      choices: [
        {
          text: 'Present your body again — the altar does not move',
          description: 'Not a one-time posture. A posture, held, the way anything long is held: one morning at a time.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 25,
          setFlag: 'presented_your_body_again',
          special: 'portal_gold',
          gift: 'worship',
          fruit: 'faithfulness',
          memoryVerse: 'Romans 12:2'
        },
        {
          text: 'Go find the sacrifice that has walked off and is pretending it was never on',
          description: 'There are people who were presented once and have spent years pretending the altar was not real. They know your name.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 26,
          setFlag: 'went_for_the_walked_off',
          special: 'portal_green',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: 'Matthew 22:39'
        }
      ]
    }
  ]
};

const ch25 = {
  title: 'The Marriage Supper of the Lamb',
  theme: 'consummation',
  location: 'The New Jerusalem',
  verse: 'Revelation 19:9',
  scenes: [
    {
      text: 'The city does not have a skyline the way cities have skylines. It has a brightness, and the brightness is a Person — the glory of God illuminating it, and its lamp being the Lamb — and the nations walk by its light, and the kings bring their glory into it, and nothing accursed is in it, and the throne is there, and servanthood is there, and they will see His face.\n\nBlessed are those who are invited to the marriage supper of the Lamb. The sentence is spoken by one of the seven angels, and John falls down to worship the angel, which is the mistake every visionary makes at some point, and the angel says the thing that corrects every mistake of that kind: worship God. The invitation was never to the messenger.\n\nA supper. Not a tribunal, not a sentencing, not a balance-scale. A supper — which is the most domestic form of celebration there is, a table with a host and guests and food and conversation and the particular intimacy of people who have decided to stay at the table past the point of obligation.',
      setting: 'A brightness that is a Person. A supper with a Host. An invitation delivered by an angel who refuses to be worshipped.',
      speaker: 'John',
      choices: [
        {
          text: 'Ask who gets invited, and how the invitation arrived',
          description: 'An invitation implies a guest list and a sender. Both are knowable.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_the_invitation',
          gift: 'knowledge',
          fruit: 'peace',
          memoryVerse: 'Revelation 19:9'
        },
        {
          text: 'Ask what a supper with no curse in it actually feels like',
          description: 'Every supper you have ever attended had something wrong at the table. This one does not. Ask what that is like.',
          effects: { faith: 12, wisdom: 8, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_what_uncursed_feels_like',
          gift: 'worship',
          fruit: 'joy',
          memoryVerse: 'Revelation 21:4'
        }
      ]
    },
    {
      text: 'The invitation, John says, arrived the way every invitation from this Host has ever arrived: by word of mouth, through witnesses, across centuries, to people who had no standing to expect it. The guest list was written before the foundation of the world, and the writing was not a selection among the worthy — it was a decision by the Host to have guests at all, and to pay the cost of their seating Himself.\n\nThen the second question, and the answer is given to him as a vision rather than a description, because descriptions fail at this particular table: He will wipe away every tear from their eyes, and death shall be no more, and neither shall there be mourning nor crying nor pain anymore, for the former things have passed away.\n\nPassed away — not repaired, not improved, passed away, the way a season passes and is not merely between seasons. At this supper there is no ache underneath the laughter, because the thing that produced ache has been removed from the creation, and the removal is total, and the table is the proof.',
      setting: 'A guest list written before the world. A Host who pays for His own guests. A table where the ache underneath laughter has been removed.',
      speaker: 'John',
      choices: [
        {
          text: 'Ask what the Host paid for the seating',
          description: 'An invitation with no cost to the guest implies a cost to someone. Ask who.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_what_the_host_paid',
          gift: 'faith',
          fruit: 'love',
          memoryVerse: '1 Corinthians 15:3-4'
        },
        {
          text: 'Ask who is already at the table, from your century',
          description: 'The supper has guests from every era. Some of them you knew.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_who_is_already_there',
          gift: 'discernment',
          fruit: 'kindness',
          memoryVerse: 'Hebrews 12:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A supper with a Host who paid His own guests\' way in, a guest list from before the foundation, and a city lit by a Lamb.',
      speaker: 'John',
      variantIf: { flag: 'asked_what_uncursed_feels_like', text: 'What uncursed feels like: John tries twice and stops trying, and says the thing that settles it — they will see His face, and His name will be on their foreheads, and there will be no night. The feeling, he says, is the feeling of a room where you are finally, permanently, unmistakably recognized, and the recognition is by Someone who knew your file and invited you anyway, and the file has been burned.' },
      choices: [
        {
          text: 'Ask what they eat at the supper, and whether the Host eats with them',
          description: 'A supper where the Host does not sit down is not a supper. He has a record of sitting down with sinners.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_if_the_host_sits_down',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'John 14:6'
        },
        {
          text: 'Ask what the nations bring into the city, and what their glory is',
          description: 'Kings bring their glory. Every culture that walked by the light brought something with them. Ask what.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_what_the_nations_bring',
          gift: 'knowledge',
          fruit: 'goodness',
          memoryVerse: 'Revelation 21:4'
        }
      ]
    },
    {
      text: 'The Host sits down — that is the answer to the first question, and it is given without fanfare, because a Host who does not sit at His own table is not a Host, and this One has never once been that. He washed feet before He was betrayed. He cooked breakfast on a beach after He was restored. He has a record of sitting down with people who had no standing, and the supper is the permanent version of that record.\n\nAnd the nations bring their glory — not their gold, their glory, which is the particular beauty each culture was made to carry and most of them carried badly and some of them carried well: a melody, a form of justice, a way of building, a way of grieving, a way of rejoicing, redeemed at last of its distortions and laid on the table of a Lamb who accepts the offering and does not send it back.\n\nThen the last thing, and it is the thing the whole book has been moving toward: they will see His face, and His name will be on their foreheads, and there will be no night. Blessed are those who are invited. Blessed — the word for happy, the word for fortunate, the word for a person who has ended up exactly where they should be, at a table they did not pay for, with a Host who did.',
      setting: 'A Host sitting down. Nations laying their redeemed glory on a table. A face being seen, and the seeing being permanent.',
      speaker: 'John',
      variantIf: { flag: 'asked_who_is_already_there', text: 'Who is already at the table: John names a few — the woman at the well who became Samaria\'s first evangelist by accident, the thief who was promised a place the same afternoon he asked, the centurion who understood command well enough to recognize a better one. And then he says the thing that makes the table a table and not a museum: every guest arrived by the same door, and the door had a Name, and the Name was spoken over them before they knew it.' },
      choices: [
        {
          text: 'Take your seat — the invitation was written before you could refuse it',
          description: 'The guest list was written before the foundation of the world. The Host paid. The seat is held.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 25,
          setFlag: 'took_your_seat_at_the_supper',
          special: 'portal_gold',
          gift: 'hope',
          fruit: 'joy',
          memoryVerse: 'Revelation 19:9'
        },
        {
          text: 'Carry the invitation to the ones who think they are not on any list',
          description: 'There are people who have heard about the supper and assumed the guest list was for someone else. They are wrong, and you can tell them.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 25,
          setFlag: 'carried_the_invitation',
          special: 'portal_blue',
          gift: 'evangelism',
          fruit: 'kindness',
          memoryVerse: 'John 3:16'
        }
      ]
    }
  ]
};

const ch26 = {
  title: 'The Sealing of the Spirit',
  theme: 'assurance',
  location: "The Dove's Resting Place",
  verse: 'Ephesians 1:13',
  scenes: [
    {
      text: 'The river runs through a garden that has not been watered by any rain — the water comes up from below, the way living things get their water, and on either side of it is the tree of life, and its leaves are for the healing of the nations, and it bears fruit every month. John is describing the end of the story, and the end of the story has a river, and the river has a source, and the source is a throne.\n\nBut the sealing he has been writing about in another letter is earlier in the sequence than the river. In Him you also, when you heard the word of truth, the gospel of your salvation, and believed in Him, were sealed with the promised Holy Spirit, who is the guarantee of our inheritance until we acquire possession of it.\n\nSealed. The word is for a stamp of ownership, for a signet ring pressed into wax, for the mark a shepherd puts on a sheep that is his — and Paul uses it in a legal context too, where a seal means a transaction is finished and the goods are held. Both meanings are live at once, and the Spirit is both.',
      setting: 'A river with a throne for a source. A seal that is both ownership and guarantee. A dove with somewhere to rest.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what the guarantee actually guarantees',
          description: 'A guarantee with no collateral is a wish. He has collateral.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_the_guarantee_guarantees',
          gift: 'knowledge',
          fruit: 'peace',
          memoryVerse: 'Ephesians 1:13'
        },
        {
          text: 'Ask whether a seal can be broken',
          description: 'Sheep get marked. Wax gets cracked. Ask what kind of seal this is.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_whether_a_seal_can_break',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'John 14:6'
        }
      ]
    },
    {
      text: 'Paul answers the guarantee question with the thing every guarantee in the ancient world was measured against: the down payment. The Spirit is the arrabon — the deposit, the earnest, the first installment that legally obligates the giver to deliver the rest. When a man bought a field and left a deposit with the seller, the transaction was binding from that moment, and the deposit was not a bribe. It was a bond.\n\nAnd the collateral for this particular bond is the character of the One who signed it — which is why Paul can say, in the same letter, that the God who began a good work will bring it to completion, and why the whole assurance-doctrine of the New Testament hangs not on the strength of the seal but on the strength of the Sealer.\n\nThen the second question: no. The seal of the living God, in his grammar, is not a wax that cracks. It is the Spirit Himself, given as a down payment, held by a hand that does not drop things, and the transaction is finished from the moment of the deposit — the possession awaits, the title does not.',
      setting: 'A deposit left with a seller. A transaction binding from the first installment. A Sealer whose character is the collateral.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what the possession is that the deposit is a down payment toward',
          description: 'There is something being waited for. The deposit implies a delivery. Ask what arrives.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_the_possession_is',
          gift: 'knowledge',
          fruit: 'peace',
          memoryVerse: 'Romans 8:23'
        },
        {
          text: 'Ask how the sealing feels from inside, on ordinary days',
          description: 'Doctrine is clear. Tuesdays are not. Ask what a sealed person experiences when nothing feels sealed.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 2,
          setFlag: 'asked_what_sealing_feels_like',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: 'Romans 8:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A deposit that binds the giver, a Sealer who does not drop things, and a down payment that is also a Person.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_whether_a_seal_can_break', text: 'About whether the seal can break: Paul turns it around — the question is not whether the seal can break but whether the Sealer can stop being faithful, and the answer to that question has been tested in every century by every kind of human failure and has held every time. The wax analogy fails at the exact point people want it to work: this seal is not a substance pressed into a person. It is a Person dwelling in a person, and He does not vacate what He has signed.' },
      choices: [
        {
          text: 'Ask what the dove has to do with the seal',
          description: 'There is a bird in the story, and a river, and a throne. Ask how they connect.',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_about_the_dove',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'Acts 2:4'
        },
        {
          text: 'Ask what to do with the mornings you feel unsealed',
          description: 'Feelings are not the seal, but the mornings are real. Ask what a sealed man does on those mornings.',
          effects: { faith: 12, wisdom: 10, compassion: 12 },
          nextScene: 3,
          setFlag: 'asked_about_unsealed_mornings',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Philippians 1:6'
        }
      ]
    },
    {
      text: 'The dove, Paul says, is the seal’s signature — the Spirit descending and remaining, the way a seal remains pressed, the way a bird settles and does not immediately fly on. At the river the dove has somewhere to rest, because the whole creation at last is a place where the Spirit is not grieved, and grief is what drives a dove from a room.\n\nAnd the unsealed mornings: the answer is the one he gives in the same letter, and it is not a feeling-heuristic. It is a return to the deposit — you believed, you were sealed, the sealing was not a sensation then and is not a sensation now, and the mornings when it feels like nothing are precisely the mornings the doctrine was written for, because feelings were never the collateral. The Sealer\'s character is the collateral, and He does not change with your weather.\n\nSo the guarantee stands: a down payment received, a transaction binding, a possession awaiting, a Sealer who holds — and the river at the end of the story has a throne for a source, and the throne has never once been abdicated, and the dove has never once been asked to leave.',
      setting: 'The dove settled. The mornings explained. A guarantee that was never a feeling and has never once failed.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_what_sealing_feels_like', text: 'What it feels like, finally: Paul says it feels like nothing on the good days and like absence on the bad ones, and that is why he did not write about feelings — he wrote about a deposit. The man who feels most unsealed is often the one most securely sealed, because the feelings are weather and the deposit is geology, and Paul would rather you stood on the rock than checked the sky.' },
      choices: [
        {
          text: 'Rest in the seal — the Sealer holds what He has signed',
          description: 'Not a substance pressed into you. A Person dwelling in you. He does not vacate what He has signed.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 27,
          setFlag: 'rested_in_the_seal',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'peace',
          memoryVerse: 'Ephesians 1:13'
        },
        {
          text: 'Go find the one who is certain they were never sealed at all',
          description: 'There are people who heard the word, believed, and have spent years assuming the deposit was never made for them. The deposit was made. Someone should tell them.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 28,
          setFlag: 'went_for_the_unsealed',
          special: 'portal_green',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: '1 John 1:9'
        }
      ]
    }
  ]
};

const ch27 = {
  title: 'The Coming King',
  theme: 'hope',
  location: 'The Watchtower',
  verse: 'Revelation 22:20',
  scenes: [
    {
      text: 'The watchtower stands at the edge of a city that has been waiting a long time, and the waiting has a specific shape: a man on a wall with a horizon in front of him and a promise behind him, and the promise is a sentence with a verb in the future tense — behold, I am coming soon.\n\nJohn writes the last page of the last book of the book, and the last thing he writes is not a doctrine or a chart. It is an agreement: He who testifies to these things says, Surely I am coming soon. Amen. Come, Lord Jesus.\n\nThe amen is his, and the come is his, and the two together are the whole posture of a church that has been living between a coming and a coming — the first one finished, the second one promised, and the centuries in between not empty but occupied by a people who watch.\n\nWatching, in his grammar, is not passive. It is the specific activity of a man on a wall who has been told the hour is not his to know and has decided that not knowing the hour does not mean not watching.',
      setting: 'A wall, a horizon, a promise with a verb in the future tense, and a man on duty because he was told to be.',
      speaker: 'John',
      choices: [
        {
          text: 'Ask why the hour is hidden if the coming is sure',
          description: 'He could have given a date. He gave a promise and withheld the calendar. Ask why.',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_why_the_hour_is_hidden',
          gift: 'wisdom',
          fruit: 'patience',
          memoryVerse: 'Revelation 22:20'
        },
        {
          text: 'Ask what watching actually looks like, hour by hour',
          description: 'Not the theology of watchfulness. The practice of it, for a person with a job and a family and a bad back.',
          effects: { faith: 10, wisdom: 10, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_what_watching_looks_like',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Matthew 25:13'
        }
      ]
    },
    {
      text: 'The hour is hidden because a date known becomes a date managed — that is the first part of the answer, and John gives it without flattery: every generation that has computed a date has either delayed repentance until the week of the calculation or been shattered when the week passed. The hidden hour is not a cruelty. It is a mercy that keeps every generation in the same posture: ready now.\n\nThen the practice of watching, and he does not give a rule. He gives a picture — lamps with oil in them, a master who came at an hour the servants did not expect, and the commendation going not to the ones who guessed the hour right but to the ones whose lamps were still lit when the door was opened.\n\nLamps with oil. Not lamps with theories about oil, not lamps with schedules for oiling, lamps with oil in them — which is to say, the watching is not a specialized spiritual activity reserved for monks. It is the ordinary faithfulness of keeping your light lit on an ordinary Tuesday, done for so long and so consistently that when the knock comes at 2 a.m. the lamp is not dark.',
      setting: 'A hidden hour that is mercy and not cruelty. Lamps with actual oil. A knock that comes at an unexpected hour to people who stayed ready.',
      speaker: 'John',
      choices: [
        {
          text: 'Ask what the oil is, specifically',
          description: 'The parable has a substance in the lamps. Ask what it is in a person.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_the_oil_is',
          gift: 'knowledge',
          fruit: 'self-control',
          memoryVerse: 'Acts 2:4'
        },
        {
          text: 'Ask what happens to the watchtower when the King actually comes',
          description: 'A watchtower exists for the waiting. When the waited-for arrives, what happens to the tower?',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_happens_to_the_tower',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Hebrews 13:8'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A hidden hour kept merciful. Lamps with oil. A tower built for a waiting that will not always be.',
      speaker: 'John',
      variantIf: { flag: 'asked_what_watching_looks_like', text: 'What watching looks like, hour by hour: John says it looks like the opposite of what people expect — not anxiety on a wall but faithfulness in a field. The servants who were ready were not the ones who stopped working. They were the ones who kept working with their lamps lit, and the master\'s arrival interrupted nothing that mattered, because everything they were doing when he came was something they would have been doing anyway if he had come a year later.' },
      choices: [
        {
          text: 'Ask whether the King wants the tower to keep standing after He comes',
          description: 'Some structures exist for the waiting. Ask what His arrival does to them.',
          effects: { faith: 12, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_about_the_towers_future',
          gift: 'knowledge',
          fruit: 'goodness',
          memoryVerse: 'Hebrews 13:8'
        },
        {
          text: 'Ask what to say to the weary who have been watching a long time',
          description: 'Some watchers are old. Some have been on the wall so long they have stopped expecting the knock. Ask what to say to them.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 3,
          setFlag: 'asked_what_to_say_to_the_weary',
          gift: 'mercy',
          fruit: 'patience',
          memoryVerse: 'Revelation 22:20'
        }
      ]
    },
    {
      text: 'The tower, John says, does not outlive its purpose — but it does not disappear either. It becomes a memory with a teaching function, the way the passover is a memory with a teaching function: the wall where the watchmen stood becomes part of the city\'s story, and every generation tells the next one about the waiting, not because the waiting continues but because the waiting shaped the people who did it, and the shaping is the inheritance.\n\nAnd to the weary: he says the thing he has been carrying since the first page of the letter — surely I am coming soon. Not: I might. Not: keep checking. Surely — the word for truly, the word for reliably, the word a man uses when he is staking his own character on a sentence. And then he does the thing that turns doctrine into relationship: he prays it back. Come, Lord Jesus.\n\nThat is what you say to the weary. Not a date. Not a rebuke for being weary. You say the amen with them, and the come with them, and you stand on the wall beside them, and the horizon does not move, but the standing-together does something to the waiting that the waiting alone never could.',
      setting: 'A tower becoming a memory with a teaching function. An amen prayed back. Two watchers on one wall, saying the same sentence to the same horizon.',
      speaker: 'John',
      variantIf: { flag: 'asked_why_the_hour_is_hidden', text: 'About the hidden hour, finally: John says the hour is hidden the way a gift is hidden — not to be cruel to the waiting ones but to keep them in relationship rather than in arithmetic. A date known becomes a date managed, and managing a date is not the same as loving a Person, and the coming is of a Person, and the whole point of the wall is the relationship with the One who said He would come, not the calendar on the wall beside the watcher.' },
      choices: [
        {
          text: 'Keep the lamps lit — the coming is sure and the hour is His',
          description: 'Surely I am coming soon. The amen is yours and the coming is His and the oil is today\'s faithfulness.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 28,
          setFlag: 'kept_the_lamps_lit',
          special: 'portal_gold',
          gift: 'hope',
          fruit: 'faithfulness',
          memoryVerse: 'Revelation 22:20'
        },
        {
          text: 'Go stand beside the watcher who has stopped expecting the knock',
          description: 'There is someone on a wall somewhere who has been watching so long they have begun to think the wall is the point. The wall is not the point. Someone should stand with them.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 29,
          setFlag: 'went_for_the_disappointed_watcher',
          special: 'portal_green',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    }
  ]
};

const ch28 = {
  title: 'The Strong Tower',
  theme: 'refuge',
  location: 'The Name of the Lord',
  verse: 'Proverbs 18:10',
  scenes: [
    {
      text: 'The name of the Lord is a strong tower; the righteous run into it and are safe. The proverb has a physical referent — every town in this province has a tower, and the tower is the last structure standing when everything else burns, and the running is what people do when the fire is visible and the gate is open.\n\nProverbs was compiled by men who watched sieges. They knew what a tower was for. They knew what running looked like. They knew the difference between a tower that stands and a tower that was built by a man who cut corners, and they put the difference in a sentence that has outlived every tower in the region.\n\nThe Name. Not the walls — the Name. The tower in the proverb is real, but the safety is not located in the stone; it is located in the Name the stone was built to honor, and the running is the act of a person who has decided which of those two things they are trusting when the fire is visible.',
      setting: 'A tower with a gate that has never been shut. A Name that does the actual sheltering. A fire visible on the horizon.',
      speaker: 'Solomon',
      choices: [
        {
          text: 'Ask what running into a tower looks like when you cannot see a tower',
          description: 'The proverb has stone in it. Most refuges people need do not come with stone.',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_running_looks_like',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: 'Proverbs 18:10'
        },
        {
          text: 'Ask about the false towers people run into first',
          description: 'When the fire is visible, people run. They do not always run to the right place. Ask about the wrong ones.',
          effects: { faith: 8, wisdom: 12, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_about_false_towers',
          gift: 'discernment',
          fruit: 'self-control',
          memoryVerse: 'Proverbs 3:5'
        }
      ]
    },
    {
      text: 'Solomon answers the second question with a list he has watched fill up in his own courts: the tower of wealth, which stands until the fire is hot enough to melt the foundation it was built on; the tower of reputation, which is a wall with a painted face and no thickness; the tower of a particular person, which is a real tower for a while, until the person gets tired or sick or dies; and the tower of one\'s own competence, which is the most-visited false tower in the province and the hardest to leave, because it looks like faithfulness from the inside.\n\nThen the first question: running into the Name when you cannot see a tower looks exactly like what it is — a person, in the dark, saying the Name out loud because it is the only solid thing within reach. Prayer. Scripture spoken aloud. The particular act of a man who cannot see the walls but knows the gate is open and steps through anyway.\n\nThe righteous run into it and are safe. Safe — the word for high, the word for lifted up, the word for a place the fire cannot reach because the place is above the fire\'s jurisdiction.',
      setting: 'A list of false towers with their foundations exposed. A Name spoken aloud in the dark. A safety that is above the fire\'s jurisdiction.',
      speaker: 'Solomon',
      choices: [
        {
          text: 'Ask what makes the Name a tower and not merely a word',
          description: 'Words do not shelter people. Names of real Persons do. Ask what is behind this Name.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_is_behind_the_name',
          gift: 'knowledge',
          fruit: 'faithfulness',
          memoryVerse: 'John 14:6'
        },
        {
          text: 'Ask about the people who were already inside when you arrived',
          description: 'Towers have occupants. Ask who has been living in this one.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_who_is_inside',
          gift: 'discernment',
          fruit: 'kindness',
          memoryVerse: 'Hebrews 12:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A Name that shelters, false towers with exposed foundations, and a gate that has never once been shut.',
      speaker: 'Solomon',
      variantIf: { flag: 'asked_about_false_towers', text: 'About the false towers: Solomon says the thing that makes them false is not that they are worthless — wealth is real, reputation is useful, competent people do competent things — it is that they burn. Every single one of them has a melting point, and the fire that tests it is not always dramatic; sometimes it is a slow heat of years, and the tower stands, and the standing is mistaken for permanence, until the morning it is not.' },
      choices: [
        {
          text: 'Ask what the Name was doing before anyone built a tower around it',
          description: 'The Name predates the tower. Ask what it was before the refuge was constructed.',
          effects: { faith: 12, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_what_the_name_was_doing',
          gift: 'worship',
          fruit: 'love',
          memoryVerse: 'Exodus 33:18'
        },
        {
          text: 'Ask how to bring someone who is standing in a burning tower',
          description: 'There are people in towers that are already on fire who cannot name the fire. Ask how to get them out.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 3,
          setFlag: 'asked_how_to_rescue',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: 'James 5:16'
        }
      ]
    },
    {
      text: 'Before the tower, the Name was a Person walking — that is what Solomon says, and it is the thing the whole book has been building toward: the Name was in the garden in the cool of the day, and in the fire with the three men, and on the road with the stranger who broke bread and was gone, and the tower was built around the Name the way watchtowers are built around a fire that was already burning and already saving people before the first stone was laid.\n\nAnd the rescue: you do not argue a man out of a burning tower. You stand at the gate and you say his name, and then you say the Name, and you keep saying both until he hears one of them over the sound of his own tower coming down, and when he finally runs he will not be running because your argument was good. He will be running because the Name is louder than the fire, and the gate is open, and you are standing in it.\n\nThe name of the Lord is a strong tower. The stone was never the point. The Name was always the point. And the running — that ungraceful, undignified, full-speed running of a person who has finally admitted the fire is real — is the most righteous thing a body can do with its legs.',
      setting: 'A Name that was walking before it was built around. A gate with someone standing in it. A running that is the most righteous thing a body can do.',
      speaker: 'Solomon',
      variantIf: { flag: 'asked_who_is_inside', text: 'Who is inside: everyone who has ever run in from a fire with their clothes still smoking — the woman whose marriage was the false tower, the man whose competence was the false tower, the teenager whose friends were the false tower. The tower is crowded with people who do not talk about what they were running from, which is its own form of manners, and the manners are why the gate is still open: nobody inside is required to narrate the fire they came in from.' },
      choices: [
        {
          text: 'Run into the Name — the gate has never once been shut',
          description: 'Not the stone. The Name. Not dignity. Speed. The fire is real and the gate is open and the Name is louder.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 29,
          setFlag: 'ran_into_the_name',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'peace',
          memoryVerse: 'Proverbs 18:10'
        },
        {
          text: 'Stand in the gate and say both names until the burning ones run',
          description: 'His name and the Name, over and over, until one of them is louder than the fire. Someone is standing in a tower that is already on fire.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 25,
          setFlag: 'stood_in_the_gate',
          special: 'portal_blue',
          gift: 'evangelism',
          fruit: 'love',
          memoryVerse: 'Matthew 22:39'
        }
      ]
    }
  ]
};

const ch29 = {
  title: 'The Firstfruits of Glory',
  theme: 'resurrection',
  location: 'The Vineyard at Sunrise',
  verse: 'Romans 8:23',
  scenes: [
    {
      text: 'The vineyard is awake before the sun is, which is how vineyards have always worked — the pickers come in the dark so the fruit reaches the press before the heat. Paul is walking between the rows with a letter half-finished, and the letter has a sentence in it that he has been circling for a chapter: not only the creation, but we ourselves, who have the firstfruits of the Spirit, groan inwardly as we wait eagerly for adoption as sons, the redemption of our bodies.\n\nFirstfruits. The word is agricultural and everyone in this province knows what it means: the first handful of grain brought to the temple, held up, offered, and then — this is the part people forget — the rest of the harvest was coming. The firstfruits were never the whole crop. They were the guarantee of the crop, the sample that legally obligated the field to deliver the remainder.\n\nWe have the firstfruits of the Spirit. The down payment from the other letter, in agricultural packaging: a sample of the resurrection, given now, to people whose bodies are still the old vintage, waiting for the new one.',
      setting: 'A vineyard in the dark before sunrise. A first handful of grain held up at a temple. A sample of a harvest that has not fully arrived.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what the firstfruits taste like, in a person',
          description: 'A sample is meant to be tasted. Ask what the Spirit-sample of resurrection tastes like from inside.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_firstfruits_taste_like',
          gift: 'worship',
          fruit: 'joy',
          memoryVerse: 'Romans 8:23'
        },
        {
          text: 'Ask why the whole creation is groaning and not just the people',
          description: 'He includes the creation itself in the waiting. Ask what the vineyard has to do with redemption.',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_why_creation_groans',
          gift: 'knowledge',
          fruit: 'patience',
          memoryVerse: 'Romans 8:23'
        }
      ]
    },
    {
      text: 'Paul answers the second question while standing in the actual dirt of the actual vineyard, which is the only place he would answer it: the creation was subjected to futility — not by its own will but by the will of Him who subjected it — in hope that the creation itself will be set free from its bondage to corruption and obtain the freedom of the glory of the children of God. The vineyard did not choose its blight. The soil did not consent to the thorns. The whole ground is in the same waiting as the people standing on it, and the waiting has the same object: the morning when the children of God are revealed and the field is revealed with them.\n\nThen the first question, and he laughs a little, because the taste is not dramatic: the firstfruits of the Spirit taste like a harvest you cannot yet see, experienced as a homesickness for a home you have never visited. Love in a person who has no reason to love. Joy in a person whose circumstances have given joy no standing. Peace that passes the arithmetic. These are the first handful of grain, held up at the temple, and they taste like the rest of the crop, and the rest of the crop is coming.',
      setting: 'Dirt underfoot. A creation in the same waiting as the people on it. A homesickness for a home never visited, which is the taste of firstfruits.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what the redemption of the body specifically promises',
          description: 'He names it: the redemption of our bodies. Ask what that morning looks like for a body that has been failing.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_what_redemption_of_bodies_means',
          gift: 'knowledge',
          fruit: 'joy',
          memoryVerse: '1 Corinthians 15:3-4'
        },
        {
          text: 'Ask what to do with the groaning while you wait',
          description: 'The waiting is real and the groaning is real. Ask what a groaning person does between the firstfruits and the harvest.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 2,
          setFlag: 'asked_what_to_do_while_groaning',
          gift: 'exhortation',
          fruit: 'patience',
          memoryVerse: 'Romans 8:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A first handful of grain held up at a temple. A creation groaning with its people. A harvest that is coming and has not fully arrived.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_what_firstfruits_taste_like', text: 'Paul gets specific about the taste, finally: it tastes like the morning you forgave someone who had earned the opposite, and something in you knew the forgiveness was not yours. It tastes like the hymn that broke you open in a room full of strangers. It tastes like the particular peace of a man who has stopped managing his own reputation and discovered that the managing was the burden, not the reputation. These are the firstfruits. They are small, and they are real, and they taste exactly like the harvest.' },
      choices: [
        {
          text: 'Ask whether the harvest changes the firstfruits or fulfills them',
          description: 'The sample and the crop are the same substance. Ask what happens to the sample when the crop arrives.',
          effects: { faith: 12, wisdom: 12, compassion: 8 },
          nextScene: 3,
          setFlag: 'asked_sample_vs_harvest',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: '1 Corinthians 15:3'
        },
        {
          text: 'Ask what the vineyard will look like on the morning everything is redeemed',
          description: 'He includes the field in the promise. Ask what the field looks like when the promise lands.',
          effects: { faith: 10, wisdom: 10, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_what_the_field_looks_like_then',
          gift: 'worship',
          fruit: 'goodness',
          memoryVerse: 'Revelation 21:4'
        }
      ]
    },
    {
      text: 'The harvest does not change the firstfruits — it fulfills them. The sample was always the same substance as the crop; the only thing the harvest adds is volume and visibility. The love that was a firstfruit becomes a love without the interference. The peace that passed the arithmetic becomes a peace with no arithmetic left to pass. The same Person, the same substance, the waiting finished.\n\nAnd the field: Paul looks at the actual vineyard around him, in the actual pre-dawn dark, and says the thing the whole letter has been building toward — I consider that the sufferings of this present time are not worth comparing with the glory that is to be revealed to us. Not worth comparing. The scales do not tip. The sufferings are real and they are on the scale and the glory is on the other side and the comparison is not close.\n\nThe sun comes up over the vineyard. The pickers come in from the dark with their baskets. The first handful goes to the temple, and the rest of the harvest is in the ground, and the ground has been waiting since the curse, and the waiting has a date on it, and the date has a Name, and the Name has never once failed to keep an appointment.\n\nYou pick up a basket. The firstfruits are in your hands and they taste like the morning, and the morning is real, and the rest of the crop is coming.',
      setting: 'The sun over a vineyard. A comparison that does not tip. A basket in your hands with the morning in it.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_why_creation_groans', text: 'About why the whole creation groans: Paul points at the vineyard — the soil did not sin, the vine did not eat the fruit, and yet the ground was subjected to thorns in the same judgment that subjected the man. The creation is in solidarity with the fall, and it will be in solidarity with the redemption, and the morning the children of God are revealed is also the morning the field is set free, and the two freedoms have the same Source and the same date.' },
      choices: [
        {
          text: 'Wait with the field — the firstfruits taste like the morning and the morning is coming',
          description: 'The sufferings are not worth comparing. The sample was always the same substance as the crop. The Name has never failed an appointment.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 25,
          setFlag: 'waited_with_the_field',
          special: 'portal_gold',
          gift: 'hope',
          fruit: 'joy',
          memoryVerse: 'Romans 8:23'
        },
        {
          text: 'Carry firstfruits to the ones whose field looks dead this season',
          description: 'There are vines in this province that look like the curse got the last word. Bring them a handful of the harvest that is coming.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 25,
          setFlag: 'carried_firstfruits_to_the_dead_looking',
          special: 'portal_blue',
          gift: 'mercy',
          fruit: 'kindness',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    }
  ]
};

// Scene 2 (the "variantPlaceholder") gets real mid-chapter text per chapter.
const midScenes = {
  23: {
    text: 'The refinery has a second room, and the second room is where the men who work the furnace talk about what they have seen. One of them has been at it forty years and he tells you the thing every refiner knows and no textbook has ever said properly: the ore does not know it is being refined while it is being refined. It knows heat. It knows the leaving of things it had grown used to calling part of itself. It does not know the silver underneath, and it will not know the silver until the surface holds a mirror, and the mirror is the first moment the ore sees what it actually is.\n\nThen he says the other part: not all the heat is the same heat. There is the heat that removes, and there is the heat that proves, and the refiner knows the difference by the surface. James, when he writes his letter, is careful about this — he does not say trials are good. He says count them as joy, which is an act of arithmetic performed by a person who can see what the heat is producing even while the heat is still on.\n\nSteadfastness, he says, is what the heat produces first. And steadfastness is not a feeling. It is a staying — the specific quality of a man who has been in the fire and did not leave, and whose staying has produced something in the metal that was not there before the heat, and that could not have been produced any other way.',
    setting: 'A second room in the refinery where the men talk about mirrors, and heat that produces staying, and ore that does not know what it is until the surface reflects.',
    speaker: 'The Old Refiner',
    variantIf: { flag: 'asked_why_joy', text: 'About why joy and not merely endurance: the old refiner says it the way men who work with fire say things — joy is the correct arithmetic, and endurance is the wrong arithmetic, and the difference is not sentimental. Endurance says the heat will end. Joy says the heat is producing something. One of those sentences is about the fire. The other is about the silver. James wrote the one about the silver.' },
    choices: [
      {
        text: 'Ask what happens to ore that has been refined so long it forgot it was ore',
        description: 'Some metal has been in the heat so long the original form is a rumor. Ask what the refiner does then.',
        effects: { faith: 12, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_ore_that_forgot',
        gift: 'mercy',
        fruit: 'gentleness',
        memoryVerse: 'Psalm 34:18'
      },
      {
        text: 'Ask whether the refiner ever keeps a piece he refined for himself',
        description: 'The silver goes somewhere. Ask where, and whether any of it stays with the man who made it.',
        effects: { faith: 10, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_whether_refiner_keeps_any',
        gift: 'worship',
        fruit: 'love',
        memoryVerse: 'Exodus 33:18'
      }
    ]
  },
  24: {
    text: 'The altar in the vision does not have a fire on it, and Paul explains why as you walk around it: the fire moved. The fire that used to sit on stone and consume wood has been relocated into the person standing beside the altar, and what it consumes now is the old administration of the self — the regime of wanting that ran the house before the presented body re-opened its hands.\n\nHe says the thing about transformation that almost nobody quotes: it happens by the renewing of your mind, which means it happens at the speed minds actually change, which is slow. Not the speed of decisions — decisions are fast. The speed of habits becoming character, which is the speed of months and years, which is the speed of a stamp being replaced by a transformation, which is the speed of a moth becoming a butterfly, which from the inside feels like nothing is happening and from the outside looks like a different species.\n\nThen the part about discernment: the renewed mind does not merely avoid wrong. It recognizes good — what is good and acceptable and perfect — with the specific perceptiveness of a man who has been looking at one thing for so long he can now spot it in a crowd. Discernment is not a mystical sight. It is a trained eye, trained by a renewed mind, fed by a presented body, on an altar that does not move.',
    setting: 'An altar with the fire relocated into the person beside it. A transformation at the speed of months. A discernment that is a trained eye and not a mystical sight.',
    speaker: 'Paul',
    variantIf: { flag: 'asked_what_living_sacrifice_looks_like', text: 'What it looks like on a Tuesday: Paul lists it without ceremony — the body you took to work, the mouth you used in the meeting, the hands you used at the sink, the commute you did not enjoy, the colleague you did not like, all of it presented, all of it worship. The living sacrifice is not a special event with incense. It is a Tuesday with the hands open, which is why almost nobody puts it on a poster.' },
    choices: [
      {
        text: 'Ask what the old administration was, before the fire moved',
        description: 'Something ran the house before the presented body. Ask what the regime was that has been replaced.',
        effects: { faith: 10, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_about_the_old_administration',
        gift: 'discernment',
        fruit: 'self-control',
        memoryVerse: 'Romans 6:23'
      },
      {
        text: 'Ask what to do with a mind that has been renewed in one room and not another',
        description: 'The renewal is real but it is not evenly distributed. Some rooms in the house are still under the old regime.',
        effects: { faith: 12, wisdom: 10, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_about_uneven_renewal',
        gift: 'exhortation',
        fruit: 'patience',
        memoryVerse: 'Philippians 1:6'
      }
    ]
  },
  25: {
    text: 'The city has an economy you did not expect, and the economy is glory: the nations walk by the light of the Lamb, and the kings of the earth bring their glory into the city, and nothing accursed is in it, and the tree of life stands on either side of the river with its leaves for the healing of the nations — and healing, in a city with no death in it, is not the repair of something broken. It is the beauty of something whole being recognized by people who have only ever seen the broken version.\n\nAn angel shows John the river of the water of life, bright as crystal, flowing from the throne of God and of the Lamb, and on either side of the river is the tree of life with its twelve kinds of fruit, yielding its fruit every month, and the leaves of the tree are for the healing of the nations. Every month — not a season, not a harvest with a famine attached. Perpetual yield. A creation that has stopped failing.\n\nThen the sentence that reorganizes everything: they will see His face, and His name will be on their forefaces, and they will reign forever and ever. Face to face. The thing Moses asked for and was put in the cleft of the rock for. The thing every vision in the book has been circling. Given, at last, permanently, to a city full of people who were invited by a Lamb.',
    setting: 'A river bright as crystal. A tree yielding every month. A face being seen by a city full of people who were invited by a Lamb.',
    speaker: 'John',
    variantIf: { flag: 'asked_who_is_already_there', text: 'About who is already there: John has seen them — a great multitude that no one could number, from every nation, from all tribes and peoples and languages, standing before the throne and before the Lamb, clothed in white robes, with palm branches in their hands, crying out with a loud voice: salvation belongs to our God who sits on the throne, and to the Lamb. He could not count them. That was the point of the vision: the guest list is bigger than any census could reach.' },
    choices: [
      {
        text: 'Ask what they wear in the city, and why white',
        description: 'The robes are white and the angels say so. Ask what the white means and where it came from.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_about_the_white_robes',
        gift: 'knowledge',
        fruit: 'peace',
        memoryVerse: 'Revelation 19:9'
      },
      {
        text: 'Ask what reigning means, in a city with nothing to conquer',
        description: 'Kings reign over something. Ask what the reign looks like when the war is finished.',
        effects: { faith: 10, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_reigning_means',
        gift: 'wisdom',
        fruit: 'goodness',
        memoryVerse: 'Revelation 22:13'
      }
    ]
  },
  26: {
    text: 'The dove in the other gospels rests once, and the resting is the sign — the Spirit descending and remaining, the way a seal remains pressed, the way a bird settles on a branch it has chosen and does not immediately take off again. At the river in the last book the dove has somewhere to rest permanently, because the whole creation at last is a place where the Spirit is not grieved, and grief is what drives a dove from a room, and the room has been cleaned.\n\nPaul, writing his letter in a different century, uses the word sealed for the same event the gospels show as a dove: the moment of settling, the moment of remaining, the moment the transaction is marked complete and the goods are held. Sealed with the promised Holy Spirit — who is the guarantee of our inheritance until we acquire possession of it.\n\nThen the thing about ordinary days: the seal is not a sensation and was never meant to be one. It is a legal reality in a spiritual jurisdiction, and legal realities do not depend on the sealed person\'s weather. The man who feels unsealed on Tuesday morning is operating on the same deposit he received the day he believed, and the deposit was not a feeling then, and it is not a feeling now, and the doctrine exists precisely for the mornings when nothing feels like anything.',
    setting: 'A dove with somewhere to rest. A seal that is legal and not sensory. Mornings when nothing feels like anything, which is when the doctrine was written for.',
    speaker: 'Paul',
    variantIf: { flag: 'asked_what_the_guarantee_guarantees', text: 'What it guarantees: Paul says the word arrabon — the down payment, the first installment, the deposit that legally obligates the giver to deliver the rest. The guarantee is not that you will feel sealed. The guarantee is that the One who sealed you has signed a transaction with His own character as the collateral, and His character has been tested in every century by every kind of human failure and has held every time.' },
    choices: [
      {
        text: 'Ask what the Spirit does all day, in a person, besides being a seal',
        description: 'A seal is a legal function. Ask what the Person does besides the legal function.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_the_spirit_does_all_day',
        gift: 'knowledge',
        fruit: 'faithfulness',
        memoryVerse: 'Acts 2:4'
      },
      {
        text: 'Ask about the grief that drives doves from rooms',
        description: 'He mentioned the dove resting. Doves leave rooms too. Ask what grieves the Spirit and what does not.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_what_grieves_the_spirit',
        gift: 'discernment',
        fruit: 'gentleness',
        memoryVerse: '1 John 1:9'
      }
    ]
  },
  27: {
    text: 'The watchtower has a history, and the history is the point: every generation of watchers has stood on this same wall and said the same sentence, and the sentence has never once been withdrawn, and the wall has never once been abandoned, and the fact that some generations waited longer than others does not mean the promise was slower in those generations. It means the promise is the same and the waiting is variable and the wall is always manned.\n\nA man who has been on the wall sixty years tells you the thing old watchers tell young ones: the waiting is not a delay between the promise and the fulfillment. The waiting is the fulfillment\'s first phase — the phase in which the people being delivered are made into the kind of people who can stand at a table, and the wall is the gymnasium, and the watching is the exercise, and the oil in the lamps is the accumulated faithfulness of decades of ordinary Tuesdays done under an expected knock.\n\nThen he says the part that settles it: the hour is not yours to know and the coming is not in doubt, and those two sentences are not in tension — they are the two halves of a relationship, and the relationship is the point, and the calendar was never the point.',
    setting: 'A wall with sixty years on it. A waiting that is a first phase and not a delay. Two sentences that are halves of a relationship and not a contradiction.',
    speaker: 'The Old Watchman',
    variantIf: { flag: 'asked_what_watching_looks_like', text: 'What it looks like, hour by hour: the old man says it looks like work — the actual work of your actual life, done with the lamps lit, which is to say done under the expectation that the knock could come in the middle of the report, or the commute, or the argument with your son. The masters who were commended were not the ones who stopped working. They were the ones whose work was the kind that did not need to be interrupted if the door opened.' },
    choices: [
      {
        text: 'Ask what he says to watchers who have begun to think the wall is the point',
        description: 'Some watchers have been up there so long the tower became the home and the King became the theory. Ask what he says to them.',
        effects: { faith: 10, wisdom: 12, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_what_to_say_to_wall_lovers',
        gift: 'exhortation',
        fruit: 'kindness',
        memoryVerse: 'Psalm 23:1'
      },
      {
        text: 'Ask what the first thing he will do when the knock comes is',
        description: 'He has imagined the moment for sixty years. Ask what the first motion is.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_first_motion_at_the_knock',
        gift: 'worship',
        fruit: 'peace',
        memoryVerse: 'Revelation 22:20'
      }
    ]
  },
  28: {
    text: 'The tower in the proverb has a builder, and the builder is named, and the naming is the whole theology: the name of the Lord is a strong tower. Not the name of the strong man who built it, not the name of the dynasty that funded it, not the name of the general who defended it — the Name, which belongs to Someone who was walking in gardens and standing in fires long before any stone was stacked.\n\nSolomon, who built towers for a living and knew exactly which ones would stand, writes the sentence with the precision of a man who has watched stone fail: the righteous run into it and are safe. Safe — the word for lifted up, for high, for a place above the jurisdiction of the fire. The stone of a real tower can be breached. The Name cannot, because the Name is not stone, and the safety was never in the stone, and everybody in this province who has ever run from a fire toward a gate knows the difference between the wall they can see and the safety they cannot.\n\nThen the running: ungraceful, undignified, full-speed, the running of a person who has finally admitted the fire is real. The proverb does not say the righteous walk into it with composure. It says they run. The running is part of the righteousness — it is the bodily confession that the fire is real and the Name is louder and the gate is open.',
    setting: 'A tower with a Name instead of a builder\'s plaque. Stone that can be breached and a Name that cannot. Running that is a bodily confession.',
    speaker: 'Solomon',
    variantIf: { flag: 'asked_what_running_looks_like', text: 'What running looks like without stone: Solomon says it looks like a person in the dark saying the Name out loud because it is the only solid thing within reach — which is prayer, which is Scripture spoken aloud, which is the specific act of a man who cannot see the walls but knows the gate is open and steps through anyway. The stone in the proverb is illustrative. The Name is the actual tower, and the Name is available in every room where a person can speak.' },
    choices: [
      {
        text: 'Ask what the gate of the Name was doing before any tower was built around it',
        description: 'The Name predates the stone. Ask what the safety was before the structure.',
        effects: { faith: 12, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_the_gate_was_before_stone',
        gift: 'worship',
        fruit: 'love',
        memoryVerse: 'Exodus 33:18'
      },
      {
        text: 'Ask what makes running into the Name different from running into a bottle or a ledger',
        description: 'People run into things. The false towers were listed. Ask what makes this running different at the level of the feet.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_what_makes_this_running_different',
        gift: 'discernment',
        fruit: 'self-control',
        memoryVerse: 'Proverbs 3:5'
      }
    ]
  },
  29: {
    text: 'The vineyard at sunrise has a particular quality of light that the pickers have a word for and the theologians do not: the hour when the fruit is cool enough to pick and the sun is warm enough to see by, and the whole field is between the dark and the heat, and the harvest begins. Paul stands in that light with a letter half-finished and says the sentence he has been building toward for a chapter: the sufferings of this present time are not worth comparing with the glory that is to be revealed to us.\n\nNot worth comparing. The scales do not tip because there is no contest — the sufferings are real and they are heavy and they are on the scale, and the glory is on the other side, and the comparison is not close, and the reason it is not close is not that the sufferings are small. It is that the glory is a different category of thing: the sufferings are temporal by definition and the glory is not, and comparing a temporal thing to an eternal thing is not a weighing. It is a category error.\n\nThen the firstfruits, and he holds up an actual handful of grain from the actual field, and says: this is what the Spirit tastes like in a person who is still waiting for the rest of the crop. Love without the interference. Joy that circumstances did not authorize. Peace that passes arithmetic. Homesickness for a home never visited. These are the firstfruits. They are small. They are real. They taste exactly like the harvest.',
    setting: 'The hour between dark and heat. A handful of grain held up in actual light. A comparison that is not close because it is a different category of thing.',
    speaker: 'Paul',
    variantIf: { flag: 'asked_what_redemption_of_bodies_means', text: 'What the redemption of bodies means: Paul does not describe it in detail — he says it is adoption, it is the redemption of these bodies, it is the freedom of the glory of the children of God, and then he points at the vineyard: the field that was subjected to thorns in the same judgment that subjected the man will be set free in the same redemption that redeems the man, and the morning is shared, and the freedom is shared, and the glory is the kind of glory that has a body in it.' },
    choices: [
      {
        text: 'Ask what the pickers do with the first handful, specifically',
        description: 'The firstfruits go to the temple. Ask what happens at the temple with them.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_happens_at_the_temple',
        gift: 'worship',
        fruit: 'faithfulness',
        memoryVerse: 'Colossians 3:17'
      },
      {
        text: 'Ask what the field looks like in the hour before the curse',
        description: 'The field was subjected to futility. Ask what it looked like before the subjection.',
        effects: { faith: 10, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_the_field_looked_like_before',
        gift: 'knowledge',
        fruit: 'goodness',
        memoryVerse: 'Revelation 21:4'
      }
    ]
  }
};

const finalChapters = { 23: ch23, 24: ch24, 25: ch25, 26: ch26, 27: ch27, 28: ch28, 29: ch29 };
for (const [idx, ch] of Object.entries(finalChapters)) {
  const i = Number(idx) - 16;
  ch.scenes[2] = midScenes[idx];
  data.chapters[i] = ch;
}

writeFileSync(P, JSON.stringify(data, null, 2) + '\n');
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
for (const idx of Object.keys(finalChapters)) {
  const ch = data.chapters[Number(idx) - 16];
  const w = ch.scenes.reduce((a, s) => a + words(s.text), 0);
  console.log(`${idx} ${ch.title}: ${ch.scenes.length} scenes, ${w} words, ${Math.round(w / ch.scenes.length)}/scene`);
}
