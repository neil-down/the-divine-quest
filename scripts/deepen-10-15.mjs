// Deepen chapters 10-15 of chapters.json (batch 2 of the depth gate repair).
// Pattern established in deepen-6-9.mjs: 4 scenes each, 150+ words/scene,
// mid-scene flags tested via variantIf, exits preserve original next targets.
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'content/chapters.json';
const data = JSON.parse(readFileSync(P, 'utf8'));

const ch10 = {
  title: 'The Hope of Glory',
  theme: 'hope',
  location: 'The Veil Between Heaven and Earth',
  verse: '1 Peter 1:3',
  scenes: [
    {
      text: 'The veil is not a metaphor here. You can put a hand on it — cool, woven, thinner than any fabric has a right to be — and on the other side there is singing that does not need to be loud to be everywhere at once.\n\nPeter is the one who told you it exists. He calls it a living hope through the resurrection of Jesus Christ from the dead, and he says it the way a man says a thing he has already bet his life on and won. He was not always this certain. This is a man who warmed his hands at a charcoal fire and said he did not know the Lord.\n\nThe singing on the other side does not hurry him. That is what you notice first: whatever is on the other side of this cloth has all the time there is, and is not using it anxiously.',
      setting: 'Cool woven cloth under your palm. Warm light on the other side. No wind anywhere.',
      speaker: 'Peter',
      choices: [
        {
          text: 'Ask him what hope cost him',
          description: 'He writes about it as an inheritance that does not fade. Inheritance usually has a history.',
          effects: { faith: 8, wisdom: 8, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_peter_about_cost',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: '1 Peter 1:3'
        },
        {
          text: 'Put your ear against the veil',
          description: 'Singing that does not need to be loud still has words.',
          effects: { faith: 10, wisdom: 6, compassion: 6 },
          nextScene: 1,
          setFlag: 'listened_at_the_veil',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'Revelation 19:9'
        }
      ]
    },
    {
      text: 'He tells you what the hope is made of, and it is not the absence of trouble. He writes to people in trial — scattered, pressured, strangers in their own provinces — and his word for their inheritance is kept in heaven for you, and then, in the same breath, guarded by the power of God through faith.\n\nKept AND guarded. Not kept in spite of danger; kept from inside it.\n\nThen he says the thing you came here to hear and did not know you were bracing against: you are grieved by various trials, if need be, so that the tested genuineness of your faith — more precious than gold that perishes though it is tested by fire — may be found to result in praise and glory and honour at the revelation of Jesus Christ.\n\nThe trials are not the point of the trials. The gold is.',
      setting: 'The cloth moves, slightly, as if something on the other side leaned toward it and thought better of interrupting.',
      speaker: 'Peter',
      choices: [
        {
          text: 'Ask what the gold is for',
          description: 'Refined faith results in praise, glory and honour. He has thought about whose.',
          effects: { faith: 10, wisdom: 10, compassion: 6 },
          nextScene: 2,
          setFlag: 'asked_what_gold_is_for',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: '1 Peter 1:3'
        },
        {
          text: 'Tell him about a fire you are still in',
          description: 'He is not writing from above it. He is writing from the middle of his.',
          effects: { faith: 8, wisdom: 6, compassion: 12 },
          nextScene: 2,
          setFlag: 'told_peter_about_your_fire',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'The veil, the singing, the man who warmed his hands at a fire and then died for the thing he once denied.',
      choices: []
    },
    {
      text: 'The singing changes — or your hearing of it does. There are voices in it now: a woman who sang in a language that has no speakers left, a man who finished a letter with his own hand and meant every word, children whose names nobody wrote down. The cloud of witnesses is not an audience. It is a choir that was recruited from the middle of the fight.\n\nHope of glory, Peter says. Not hope of escape. The word he uses for hope is the word you use for an anchor — something thrown forward that holds, because the ground it is buried in is already secure.\n\nYou take your hand off the veil, because it is not time yet, and because you understand now that the cloth is not keeping you out. It is keeping you walking. The road exists, and it has an end, and the end has been singing since before you were born.',
      setting: 'The veil settles. The light does not diminish; you simply turn around, and it is behind you.',
      speaker: 'Peter',
      variantIf: { flag: 'listened_at_the_veil', text: 'You heard words in the singing, and you have been carrying one of them since. Peter does not ask which. He nods, the way you nod at a man holding a ticket.' },
      choices: [
        {
          text: 'Walk on — the road still has morning in it',
          description: 'An inheritance waiting is not an excuse to sit down beside the cloth.',
          effects: { faith: 12, wisdom: 8, compassion: 8 },
          next: 0,
          setFlag: 'walked_on_in_hope',
          special: 'portal_gold',
          gift: 'hope',
          fruit: 'joy',
          memoryVerse: 'Revelation 22:20'
        },
        {
          text: 'Stay and sit with Peter until the singing is finished',
          description: 'It will not be finished. That is part of what hope is.',
          effects: { faith: 10, wisdom: 10, compassion: 10 },
          next: 11,
          setFlag: 'stayed_with_peter',
          special: 'portal_blue',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'Psalm 46:10'
        }
      ]
    }
  ]
};

const ch11 = {
  title: 'The Communion of Saints',
  theme: 'communion',
  location: 'The Great Cloud of Witnesses',
  verse: 'Hebrews 12:1',
  scenes: [
    {
      text: 'The hall has no far wall, which is the first impossibility, and it has seats, which is the second. A stadium without a far end should feel like weather. This feels like a family.\n\nThey are everywhere: patriarchs who left countries on the word of a promise, prophets who were not believed in their own generation, a judge who asked for the sun to stand still and got it, a woman whose name the writer of Hebrews does not bother to give because her faith is the record. Witnesses. The word in the text is the word for someone in the gallery at a trial — but they are not testifying against you. They are testifying for you, and some of them are on their feet.\n\nYou came here expecting to be measured. Instead you are being cheered on by people who know exactly what the course costs, because they ran it.',
      setting: 'Torchlight and a wall that does not exist. Somebody in the gallery is shouting your name, or something very like it.',
      speaker: 'The Writer of Hebrews',
      choices: [
        {
          text: 'Ask the woman whose name was not written down',
          description: 'Hebrews lists her by what she did, not who she was. Find out what she did.',
          effects: { faith: 8, wisdom: 8, compassion: 10 },
          nextScene: 1,
          setFlag: 'spoke_to_the_unnamed_woman',
          gift: 'discernment',
          fruit: 'gentleness',
          memoryVerse: 'Hebrews 12:1'
        },
        {
          text: 'Ask why they are all looking at you',
          description: 'A cloud of witnesses is a strange thing to aim at one pilgrim.',
          effects: { faith: 8, wisdom: 10, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_why_they_watch',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Philippians 1:6'
        }
      ]
    },
    {
      text: 'The answer arrives as a sentence you have heard before and never understood from the inside: since we are compassed about with so great a cloud of witnesses, let us lay aside every weight, and the sin which doth so easily beset us, and let us run with patience the race that is set before us.\n\nThe witnesses are not the point. They are the stadium. The point is the running, and the writer is specific about two kinds of baggage: weights and the sin. Weights are not always sins — a man can carry a stone on a race course that is perfectly clean and perfectly fatal to his time. The sin that easily besets is different: it is the one shaped exactly like the gap in your armour.\n\nThen he names the runner: looking unto Jesus, the author and finisher of our faith, who for the joy set before Him endured the cross, despising the shame, and is seated at the right hand of the throne of God.',
      setting: 'The gallery leans forward as one body. Even the stone under your feet feels like a starting line.',
      speaker: 'The Writer of Hebrews',
      choices: [
        {
          text: 'Name your weight — set it down here',
          description: 'Not a sin. A stone. Something clean and heavy that has been slowing you for miles.',
          effects: { faith: 10, wisdom: 8, compassion: 8 },
          nextScene: 2,
          setFlag: 'laid_down_a_weight',
          gift: 'exhortation',
          fruit: 'self-control',
          memoryVerse: 'Hebrews 12:1'
        },
        {
          text: 'Ask about the joy He endured for',
          description: 'Cross, shame, and joy are in the same sentence, and the joy came first.',
          effects: { faith: 12, wisdom: 10, compassion: 6 },
          nextScene: 2,
          setFlag: 'asked_about_the_joy',
          gift: 'knowledge',
          fruit: 'faithfulness',
          memoryVerse: 'Hebrews 12:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A hall with no far wall. Witnesses on their feet. Two kinds of baggage on the floor where you left them.',
      choices: []
    },
    {
      text: 'Among the faces you find one you did not expect: the man who ran this course and wrote most of the list is here, and he is not in the gallery. He is at the rail, leaning over it, both hands open — a man who finished something and is now spent on behalf of people he never met.\n\nYou tell him his letters were read where you come from, including the hard ones, especially the hard ones. He says he knows. He says the letters were never the hard part; the boats were.\n\nThe communion of saints is not a doctrine you stand in front of. It is a hall you are already sitting in, full of people who dropped the same weight you just dropped, at the same kind of starting line, in their own century, and finished anyway — which is what the word witness means here: not spectator. Finished runner, still cheering.',
      setting: 'The rail, the open hands, the race still going on somewhere past the wall that is not there.',
      speaker: 'Paul',
      variantIf: { flag: 'laid_down_a_weight', text: 'Paul looks at the stone you set down and does not flinch. He has his own version of it — a thorn, he calls it, and he will not tell you what it is, only what was said about it: My grace is sufficient.' },
      choices: [
        {
          text: 'Take your place in the race',
          description: 'The cloud is not an exhibit. It is a starting gun that has been firing for four thousand years.',
          effects: { faith: 12, wisdom: 8, compassion: 10 },
          next: 0,
          setFlag: 'took_your_place_in_the_race',
          special: 'portal_green',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Hebrews 12:1'
        },
        {
          text: 'Ask Paul to name the thorn',
          description: 'He never would in the letters. There is no letter here.',
          effects: { faith: 8, wisdom: 12, compassion: 10 },
          next: 2,
          setFlag: 'asked_about_the_thorn',
          special: 'portal_blue',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: '2 Timothy 1:7'
        }
      ]
    }
  ]
};

const ch12 = {
  title: 'The New Heavens and New Earth',
  theme: 'eschatology',
  location: 'The Renewed Creation',
  verse: 'Revelation 21:4',
  scenes: [
    {
      text: 'John has been writing things that should not be able to be written — a scroll with seven seals, a beast that is also a kingdom, a woman clothed with the sun — and now he writes something worse: a city coming down from God out of heaven, prepared as a bride adorned for her husband.\n\nWorse, because a city can disappoint you and a metaphor cannot.\n\nHe hears a loud voice from the throne saying: Behold, the dwelling place of God is with man. He will dwell with them, and they will be His people, and God Himself will be with them as their God. The sentence is built like a staircase going down — God with man, them with Him, Him with them — as if the throne needed to say it four ways before anyone would believe the grammar.\n\nThen the sentence everyone in every century has carried in their chest: He will wipe away every tear from their eyes, and death shall be no more, and neither shall there be mourning nor crying nor pain any more, for the former things have passed away.',
      setting: 'A city descending. No wall worth the name. The light in it is not sunlight but does the same work.',
      speaker: 'John of Patmos',
      choices: [
        {
          text: 'Ask him what the former things were, exactly',
          description: 'He wrote through exile on an island. He had a list.',
          effects: { faith: 8, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_former_things',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Revelation 21:4'
        },
        {
          text: 'Ask about the water of life',
          description: 'The text mentions a river bright as crystal, and a tree whose leaves are for the healing of the nations.',
          effects: { faith: 10, wisdom: 8, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_the_river',
          gift: 'knowledge',
          fruit: 'faithfulness',
          memoryVerse: 'John 4:14'
        }
      ]
    },
    {
      text: 'The city has foundations, and the gates are never shut, and the street is gold that is transparent like glass — which means it was never about the gold. Nations walk by its light, and the kings of the earth bring their glory into it, which is the strangest sentence in the vision: rulers who spent their lives accumulating glory are shown arriving to contribute theirs to a lit street.\n\nNo temple. The Lord God Almighty and the Lamb are its temple. Nothing in this city mediates God to the people because nothing is left between them.\n\nAnd the servants shall serve Him, John writes, and they shall see His face. See it. The thing Moses asked for and was told he could not survive — granted, in a street, as an ordinary Tuesday activity for people who once needed the sun.',
      setting: 'Open gates. Transparent gold. A city that has never needed to lock anything.',
      speaker: 'John of Patmos',
      choices: [
        {
          text: 'Walk through a gate that has never been shut',
          description: 'Doors that do not close tell you what kind of security the city runs on.',
          effects: { faith: 12, wisdom: 8, compassion: 8 },
          nextScene: 2,
          setFlag: 'walked_through_the_gate',
          gift: 'worship',
          fruit: 'joy',
          memoryVerse: 'Revelation 21:4'
        },
        {
          text: 'Stand in the street and look for someone you lost',
          description: 'Every tear wiped is a tear with a history. This city has room for both halves of that sentence.',
          effects: { faith: 10, wisdom: 6, compassion: 14 },
          nextScene: 2,
          setFlag: 'looked_for_the_lost',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: 'Psalm 23:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'Open gates, a transparent street, and a city with no far wall of its own — the resemblance to another room is probably intentional.',
      choices: []
    },
    {
      text: 'The voice from the throne speaks one more time, and it is not about the city. It says: Behold, I am making all things new — not I have made, am making, present tense, with you standing in the street of the finished thing.\n\nThen the One seated on the throne says something that ends the tour: Behold, I am making all things new. And He says: It is done! I am the Alpha and the Omega, the Beginning and the End.\n\nAnd then, because a prophecy is a conversation and not a postcard, an invitation: Come. Whoever hears, let him come; let the one who desires take the water of life without price.\n\nWithout price. The whole book of Revelation, and the whole city, and the whole history of everything, arrives at a gate with no toll on it — and the gates are never shut.',
      setting: 'The voice. The open gate. The water that costs nothing and could not be afforded.',
      speaker: 'The Voice from the Throne',
      variantIf: { flag: 'looked_for_the_lost', text: 'You did not find who you were looking for in the street. Then a hand found your shoulder instead, and the face turned around is not the face you expected, and the tears are wiped from a direction you did not anticipate: yours, by someone who also lost, and got here first.' },
      choices: [
        {
          text: 'Come — take the water of life without price',
          description: 'The invitation at the end of the vision is addressed to whoever hears. That includes you.',
          effects: { faith: 14, wisdom: 8, compassion: 10 },
          next: 1,
          setFlag: 'came_for_the_water',
          special: 'portal_gold',
          gift: 'worship',
          fruit: 'joy',
          memoryVerse: 'Revelation 22:13'
        },
        {
          text: 'Go back through the gate and tell the road about this city',
          description: 'Prophecy is a lamp, and lamps are carried, not worshipped.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          next: 4,
          setFlag: 'carried_the_vision_back',
          special: 'portal_green',
          gift: 'evangelism',
          fruit: 'joy',
          memoryVerse: 'Revelation 22:20'
        }
      ]
    }
  ]
};

const ch13 = {
  title: 'The Reformation',
  theme: 'reformation',
  location: 'Wittenberg',
  verse: 'Galatians 2:16',
  scenes: [
    {
      text: 'October, and the Castle Church door has a fresh coat of paint, which means the hinges take the nails worse than usual. Luther has been climbing the stairs to this door his whole adult life in one way or another. Tonight he is carrying ninety-five sentences about indulgences, and a hammer, and the particular calm of a man who has stopped sleeping well about a thing and decided to stop.\n\nThe theses go up in Latin, because academic disputes were conducted in Latin, and because he is still a professor and not yet a revolutionary. He does not know yet that a printing shop in Nuremberg is going to translate them before he has finished explaining them to his own order.\n\nYou can hear the hammer. It is not a dramatic hammer. It is the sound of a man doing a small job with his hands while the century turns over behind him.',
      setting: 'Wet October street. Church door, fresh paint, four-inch nails. A monk who has read Romans 1:17 too many times to stay quiet.',
      speaker: 'Martin Luther',
      choices: [
        {
          text: 'Read the theses over his shoulder',
          description: 'Ninety-five sentences about a practice that sells forgiveness by the yard.',
          effects: { faith: 8, wisdom: 10, compassion: 6 },
          nextScene: 1,
          setFlag: 'read_the_theses',
          gift: 'teaching',
          fruit: 'self-control',
          memoryVerse: 'Galatians 2:16'
        },
        {
          text: 'Ask what started this — not the theses, the conscience',
          description: 'Men do not nail papers to doors over theology they find merely interesting.',
          effects: { faith: 8, wisdom: 8, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_about_his_conscience',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'Romans 8:1'
        }
      ]
    },
    {
      text: 'He tells you later, in a room above the castle, with the door shut against a city that is starting to ask questions in both directions: he was a monk who did everything. Fasted until his body failed, prayed until his voice failed, confessed so meticulously that his confessor told him to go out and sin something worth confessing.\n\nThen he read Romans 1:17: the righteous shall live by faith.\n\nNot by fasting. Not by confessing. Not by the long ladder he had been climbing until his hands bled — a ladder, he said, that had to reach all the way to heaven and could not, because the gap was not a matter of effort.\n\nThe Reformation is not, at root, a debate about indulgences. It is a monk, in a tower, discovering that the sentence had been right the whole time and he had been misreading the subject: it was never his righteousness being measured.',
      setting: 'A room above a city. Candles. A German Bible open at Romans, the page worn in one place.',
      speaker: 'Martin Luther',
      choices: [
        {
          text: 'Ask what he did with the terror of the old law',
          description: 'If righteousness is received, what becomes of the years spent earning?',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_about_the_terror',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: 'Galatians 2:16'
        },
        {
          text: 'Ask about the printing shops',
          description: 'The theses were academic. The presses made them a movement. He has opinions.',
          effects: { faith: 6, wisdom: 12, compassion: 6 },
          nextScene: 2,
          setFlag: 'asked_about_the_presses',
          gift: 'knowledge',
          fruit: 'self-control',
          memoryVerse: '2 Timothy 3:16'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A city beginning to argue in both directions. A door with ninety-five nails in it. A monk who has stopped sleeping well and started writing hymns instead.',
      choices: []
    },
    {
      text: 'In the morning the door has company — other papers, other hands, the beginnings of a wall of arguments in German where Latin used to keep the ordinary person out. The city is reading. That is the thing nobody planned: not a reformation of the church\'s finances, but a reformation of who is allowed to hold the text.\n\nLuther stands in the street with ink on his sleeve — it will be years yet before the legend about the ink, but the sleeve already deserves it. He tells you the whole thing collapses without one sentence: by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, so no one can boast.\n\nA gift cannot be sold, because the moment a price is attached it stops being a gift. That is the whole ninety-five sentences, and the door, and the hammer, and the century.',
      setting: 'Morning. Papers on a church door in a language the town can read. Ink on a sleeve.',
      speaker: 'Martin Luther',
      variantIf: { flag: 'asked_about_his_conscience', text: 'He answers the question you asked about his conscience as if he has been carrying the answer to give away: the terror did not leave. It was answered. There is a difference, and the difference has a Name, and the Name is on the page in front of him.' },
      choices: [
        {
          text: 'Stand under the door and read it all again',
          description: 'Public theology in the common tongue, nailed where everyone passes. It has never been done exactly like this.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          next: 14,
          setFlag: 'stood_under_the_door',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'joy',
          memoryVerse: 'Ephesians 2:8'
        },
        {
          text: 'Take the argument into the streets and keep translating',
          description: 'A reformation the town cannot read is a reformation the town cannot keep.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          next: 15,
          setFlag: 'kept_translating',
          special: 'portal_green',
          gift: 'teaching',
          fruit: 'faithfulness',
          memoryVerse: 'Galatians 2:16'
        }
      ]
    }
  ]
};

const ch14 = {
  title: 'The Church Fathers',
  theme: 'church-history',
  location: 'The Hall of the Ancient Witnesses',
  verse: 'Jude 3',
  scenes: [
    {
      text: 'The hall smells like torch smoke and old papyrus, and the men in it are arguing — politely, in Greek, with the specific intensity of people who know the next century is going to ask them what they decided.\n\nAthanasius is on his feet. Small man, bishop of a city nobody outside the empire can find, and he has been saying the same sentence for decades against a majority that keeps winning: the Son is not a created thing. He is not the first and best of creatures. He is of the substance of the Father. Homoousios. The word cost him five exiles.\n\nThe Arians have the emperor. They have the councils, mostly. They have the arithmetic — if the Son is begotten, they say, then there was a time when He was not.\n\nAthanasius answers with the thing their arithmetic cannot account for: if the Son is a creature, the creature cannot reveal God, and salvation by union with God becomes a category error dressed as doctrine.',
      setting: 'Torch smoke. Scrolls older than the nations they were written in. A bishop who has been exiled five times and is still standing.',
      speaker: 'Athanasius',
      choices: [
        {
          text: 'Ask why the word homoousios matters so much',
          description: 'One Greek syllable, five exiles. He can explain what is riding on it.',
          effects: { faith: 10, wisdom: 12, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_about_homoousios',
          gift: 'teaching',
          fruit: 'self-control',
          memoryVerse: 'John 14:6'
        },
        {
          text: 'Ask what five exiles cost him',
          description: 'Doctrine has a body count, and the body belongs to someone with a name.',
          effects: { faith: 8, wisdom: 8, compassion: 12 },
          nextScene: 1,
          setFlag: 'asked_about_the_exiles',
          gift: 'mercy',
          fruit: 'patience',
          memoryVerse: '2 Timothy 3:16'
        }
      ]
    },
    {
      text: 'Augustine arrives mid-argument the way weather arrives — first the pressure drops, then the man. He has come from a different direction than Athanasius: not against a heresy about the Son, but against the older question about the will. His own was famously unreliable for years. He knows what it is to want the good and do the other thing, and to write volumes about it.\n\nHe sits down next to you while the hall argues, and says, unprompted, the sentence he spent his life unpacking: our hearts are restless until they rest in You.\n\nHe does not say it as comfort. He says it as diagnosis. The restlessness in the room — the ambition of the Arians, the ambition of the bishops, his own ambition once — is not the disease\'s strangest symptom. It is the disease\'s clearest evidence: nothing finite has ever once stopped the hunger, in any century, in any heresy, in any man.',
      setting: 'A pressure drop, then a large man with a large past sits down beside you and names the hunger in the room.',
      speaker: 'Augustine of Hippo',
      choices: [
        {
          text: 'Ask him about the restless years',
          description: 'He wrote them down. All of them. In Latin. Publicly.',
          effects: { faith: 8, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_about_the_restless_years',
          gift: 'discernment',
          fruit: 'gentleness',
          memoryVerse: 'Psalm 86:5'
        },
        {
          text: 'Ask what rest actually looks like, if not the end of wanting',
          description: 'Confessions are long. The conclusion should be short.',
          effects: { faith: 10, wisdom: 12, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_about_rest',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: 'Psalm 46:10'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'Torch smoke, argument in Greek, a bishop standing and a doctor sitting, both of whom have paid in full for the sentences they are saying.',
      choices: []
    },
    {
      text: 'The hall quiets for a reason that has nothing to do with argument. Jude has been writing, on the far side of the room, a single sentence that the next eighteen centuries will carry into every council that matters: contend earnestly for the faith which was once for all delivered to the saints.\n\nOnce for all. Not revised by each generation\'s appetite. Not delivered to the brightest, but delivered — handed over, like a family possession, from people who received it to people who will.\n\nAthanasius and Augustine do not agree about everything, and the hall is big enough for both of them, and the faith they are both contending for is the same one. That is what a canon is: not a boundary drawn to exclude, but a wall built so the fire inside it can be handed, intact, to the next century.\n\nThe torches burn down. The arguing continues. The faith that was delivered is still here, which is the only proof of its delivery that was ever going to count.',
      setting: 'One sentence, once for all, delivered. Torch smoke settling into papyrus smell. The argument going on without either of them winning, which is also part of the delivery.',
      speaker: 'Jude',
      variantIf: { flag: 'asked_about_the_exiles', text: 'Athanasius tells you the exile years without self-pity, the way a man reads a shipping manifest. The detail he repeats, years later, is not the voyages: it is a line from his own writings, scratched by supporters onto walls wherever he was allowed to stand — Athanasius against the world.' },
      choices: [
        {
          text: 'Contend for the faith — take up the sentence Jude wrote',
          description: 'Once for all delivered is a fact; earnestly contended for is a job, and someone has to do it.',
          effects: { faith: 14, wisdom: 10, compassion: 8 },
          next: 15,
          setFlag: 'took_up_the_contention',
          special: 'portal_gold',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Jude 3'
        },
        {
          text: 'Write down what the hall decided, before the torches fail',
          description: 'Delivered implies a chain. Chains are kept by hands that write things down.',
          effects: { faith: 10, wisdom: 14, compassion: 8 },
          next: 13,
          setFlag: 'wrote_down_the_delivery',
          special: 'portal_blue',
          gift: 'teaching',
          fruit: 'self-control',
          memoryVerse: '2 Timothy 3:16'
        }
      ]
    }
  ]
};

const ch15 = {
  title: 'Perseverance & Glory',
  theme: 'perseverance',
  location: 'The Threshold of the City of God',
  verse: 'Philippians 1:6',
  scenes: [
    {
      text: 'The road has been long enough now that you have stopped counting miles and started counting mornings. Every one of them you woke up on this road was a morning the enemy\'s strongest case — that you would not finish — failed in public.\n\nPaul walks beside you for the last stretch, and he is old here, and he is not in prison here, which is how you know this stretch is not yet in the history books. He says the sentence you have been walking toward since the crossroads: being confident of this very thing, that He who has begun a good work in you will complete it until the day of Jesus Christ.\n\nHe does not say you will complete it. He says He who began it will. The whole grammar of perseverance, compressed into one verse, with the weight on the wrong subject — deliberately, graciously, the wrong subject.',
      setting: 'A threshold in sight. Morning number you have lost count of. A man beside you who has been faithful in much and unfaithful in some, and writes about both.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what makes someone finish',
          description: 'He has watched people start well and not finish. He has also been one of them, briefly.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_makes_finishers',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Philippians 1:6'
        },
        {
          text: 'Ask him what he is facing when he gets back',
          description: 'This stretch is not yet written. What is, is a road toward Rome and a trial he can feel coming.',
          effects: { faith: 8, wisdom: 10, compassion: 12 },
          nextScene: 1,
          setFlag: 'asked_about_pauls_road',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'Colossians 3:23'
        }
      ]
    },
    {
      text: 'He answers both questions with the same letter — the one he writes from a cell, which is where the confident sentence about completion comes from. A man in a cell, writing about finishing.\n\nI have fought the good fight, he writes. I have finished the race. I have kept the faith. There is laid up for me the crown of righteousness, which the Lord, the righteous Judge, will give me on that Day — and not to me only but also to all who have loved His appearing.\n\nNot to me only. Even at the finish line, with the crown in sight, he widens the sentence until it includes you. That is either the characteristic of a man who has finally understood grace, or of a man who has spent too long in a cell — and Paul would say those are the same diagnosis.',
      setting: 'A letter from a cell, dictating finish lines to a man who can still walk. The threshold is closer now; the light on it is not the light of this road.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what the good fight actually was',
          description: 'He fought something. It was not the Romans.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_about_the_good_fight',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Ephesians 6:12'
        },
        {
          text: 'Tell him his letters carried you this far',
          description: 'Not flattery. A report from a later century, delivered at a threshold.',
          effects: { faith: 10, wisdom: 8, compassion: 14 },
          nextScene: 2,
          setFlag: 'thanked_paul',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: '2 Timothy 3:16'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'The threshold, closer. A fight described from a cell. A race described by a man who can still walk, to a man who can still walk, about a finishing that has never once depended on either of them.',
      choices: []
    },
    {
      text: 'At the threshold itself you understand what the whole road was: not a test you pass, but a work Someone else is doing, in you, at the pace of someone who has all the time there is and is not wasting any of it.\n\nThe good work in you was begun in a moment — you can point at it, the way you can point at a sunrise — and completed over a lifetime, which is why the two halves of Philippians 1:6 are the same sentence: the same He, the same work, the same Day.\n\nBehind you the road has every morning on it that you thought nobody saw. Ahead, the city has foundations, and a Gate that has never been shut, and Someone who began a thing in you and does not leave half-finished things lying around.\n\nPaul said not to me only. He meant it. Step through.',
      setting: 'The threshold. The city. The particular light of a morning that does not end, on a road that finally does.',
      variantIf: { flag: 'thanked_paul', text: 'Paul receives your thanks the way a man accepts a letter he does not recognise at first — reading it twice, holding it slightly away from the torchlight, and then saying the name of the person who actually carried it, and it is not his.' },
      choices: [
        {
          text: 'Cross the threshold — the work completes where it began',
          description: 'He who began it will complete it. You have walked far enough to know which pronoun the road was about.',
          effects: { faith: 16, wisdom: 10, compassion: 12 },
          next: 16,
          setFlag: 'crossed_the_threshold',
          special: 'portal_gold',
          gift: 'worship',
          fruit: 'joy',
          memoryVerse: 'Philippians 1:6'
        },
        {
          text: 'Turn back one more time and call others forward',
          description: 'Not everyone is at your threshold. Some are at their own crossroads, and your road is evidence.',
          effects: { faith: 12, wisdom: 12, compassion: 14 },
          next: 17,
          setFlag: 'called_others_forward',
          special: 'portal_green',
          gift: 'evangelism',
          fruit: 'peace',
          memoryVerse: 'Hebrews 12:1'
        }
      ]
    }
  ]
};

const map = { 10: ch10, 11: ch11, 12: ch12, 13: ch13, 14: ch14, 15: ch15 };

// Mid-scene placeholders get real text + flag-testing choices per chapter.
const midScenes = {
  10: {
    text: 'He tells you about the fire, then — not as metaphor. The churches he writes to are scattered through Pontus, Galatia, Cappadocia, Asia, Bithynia, and none of them are having an easy decade. He does not promise their decade improves. He promises that the inheritance does not move, and that the testing is the process by which the thing you already have is shown to be what it is.\n\nGold, he says, is refined by fire. The fire is real; the fire is not the point; the gold comes out of it and somebody else gets the praise.\n\nThen he says the part he cannot say without his voice changing: whom having not seen, you love; in whom though now you do not see Him, yet believing, you rejoice with joy unspeakable and full of glory.',
    setting: 'The cloth under your palm. A man describing a fire he is currently inside, recommending it, because of what comes out.',
    speaker: 'Peter',
    variantIf: { flag: 'asked_peter_about_cost', text: 'He answers the question about what hope cost him with a name instead of a number: a boat, a net, a career, a wife\'s family, a city that knew him by a charcoal fire, and a cross that tradition says was upside down because he did not consider himself worthy to die the same way.' },
    choices: [
      {
        text: 'Ask him to explain joy unspeakable',
        description: 'A joy with a grammar problem: unspeakable, and yet full of glory, and yet written down.',
        effects: { faith: 10, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_about_unspeakable_joy',
        gift: 'teaching',
        fruit: 'peace',
        memoryVerse: 'Revelation 19:9'
      },
      {
        text: 'Ask who gets the praise when the gold comes out',
        description: 'He has been precise about the direction of glory in every sentence so far.',
        effects: { faith: 10, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_about_whose_praise',
        gift: 'wisdom',
        fruit: 'faithfulness',
        memoryVerse: '1 Peter 1:3'
      }
    ]
  },
  11: {
    text: 'The woman whose name was not written down comes when you ask, which tells you she has been waiting to be asked by someone who noticed the omission. She says she was offered a place in the list under a different heading — wife of, mother of — and declined it, and the writer, to his credit, listed her by the deed instead.\n\nWhat she did was receive the dead back. Some by resurrection, some the more ordinary way: she went to a door in Nain where a funeral procession was already moving, and the procession stopped, and the widow\'s son got up, and the text records it in eleven words because the text is not interested in her feelings about it.\n\nShe tells you the rest was quieter: years of believing a promise in a town where believing it cost her the protection of the town. Faith, she says, is mostly what you do on the years nobody writes down.',
    setting: 'A woman with no entry in the epistle, standing in the hall like she owns it, which she does.',
    speaker: 'The Widow of Nain',
    variantIf: { flag: 'asked_why_they_watch', text: 'She answers the question about why they are all looking, while she is here: because watching someone run the last stretch of a race is the only form of cheering that does not interrupt it.' },
    choices: [
      {
        text: 'Ask about the years nobody wrote down',
        description: 'Eleven words in Luke. Decades in her own body.',
        effects: { faith: 10, wisdom: 10, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_about_unwritten_years',
        gift: 'discernment',
        fruit: 'patience',
        memoryVerse: 'Hebrews 11:1'
      },
      {
        text: 'Ask how she kept faith in a town that priced it',
        description: 'Believing in public, in a small town, for decades, without the text recording any of it.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_how_she_kept_it',
        gift: 'exhortation',
        fruit: 'faithfulness',
        memoryVerse: 'Hebrews 12:1'
      }
    ]
  },
  12: {
    text: 'John tells you what the former things were, and the list is not abstract — he is writing it with his own handwriting from his own exile, on an island where the former things included being unable to leave.\n\nTears. Death. Mourning. Crying. Pain.\n\nFive words, and he has watched all five: the tears of the churches under Domitian, the deaths of people whose names he baptized, the mourning that followed the deaths, the crying that is mourning\'s audible half, and the pain — his own included, the pain of a century that fed Christians to games and then wrote it down as entertainment.\n\nHe says these will be no more. Not minimized. Not explained. No more — and the grammar of the sentence includes the Explanation being unnecessary, because a dwelling place of God with man is the kind of place where the former things cannot be brought up, because there is nowhere to put them.',
    setting: 'An exile\'s handwriting listing five words he has personal experience of, and then a sentence that retires all five.',
    speaker: 'John of Patmos',
    variantIf: { flag: 'asked_about_the_river', text: 'About the river: he describes it like a man who has stood on its bank, which is the unsettling thing about John — he describes visions the way other men describe towns they grew up in.' },
    choices: [
      {
        text: 'Ask about the tree whose leaves heal the nations',
        description: 'Nations that needed healing, healed by a tree that is also in a city with no temple.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_the_tree',
        gift: 'knowledge',
        fruit: 'goodness',
        memoryVerse: 'Revelation 21:4'
      },
      {
        text: 'Ask whether exile wrote this better than comfort could',
        description: 'He saw the city from an island. There is a tradition about that, and he has opinions.',
        effects: { faith: 8, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_exile_and_vision',
        gift: 'discernment',
        fruit: 'patience',
        memoryVerse: 'Revelation 22:13'
      }
    ]
  },
  13: {
    text: 'The presses question turns out to be his favourite. He says the thing with the energy of a man who has found a lever: the papacy wanted the text in Latin because Latin is a fence, and the presses took the fence down in six years.\n\nHe is not naive about what comes through the gap — his own translation starts riots, and the peasants\' revolt nearly ruins him, and he will carry that for the rest of his life in a way the hymn-singing years do not show. But the text in the kitchen is the thing he will not apologize for, ever, at any cost, because he was a kitchen: his father\'s house had one, and a hammer, and no Latin.\n\nSola Scriptura is not a slogan to him. It is the memory of climbing a ladder of human opinions until his hands bled, and then finding a book that said the ladder was the wrong instrument.',
    setting: 'Morning light on a printing shop\'s second-floor window. German type cases. A monk who owns a lever.',
    speaker: 'Martin Luther',
    variantIf: { flag: 'read_the_theses', text: 'You read the theses and noticed something he admits is true: the later ones are kinder than the first ones. He says the first ones were written in a week of not sleeping, and the rest of his life has been an argument with his own tone.' },
    choices: [
      {
        text: 'Ask what sola means when the text disagrees with you',
        description: 'He has had the text disagree with him. He wrote about the experience at length, in Latin, about his own bowels.',
        effects: { faith: 10, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_sola_costs',
        gift: 'wisdom',
        fruit: 'self-control',
        memoryVerse: '2 Timothy 3:16'
      },
      {
        text: 'Ask him to sing something instead of argue',
        description: 'He is a hymn writer. The town has opinions about which hymn is best. He has opinions about the town.',
        effects: { faith: 10, wisdom: 8, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_for_a_hymn',
        gift: 'worship',
        fruit: 'joy',
        memoryVerse: 'Colossians 3:17'
      }
    ]
  },
  14: {
    text: 'Augustine answers the restless-years question by telling it as a story about a pear tree, which is how you know he is serious: serious men tell embarrassing stories about themselves in order to make a point that cannot be made abstractly.\n\nHe and his friends stole pears they did not want, from a tree that was not theirs, in a night when nobody was hungry. He spent decades asking himself why. Not why he stole — that has a surface answer — but why the theft pleased him when the pears were worthless and his family had better fruit.\n\nHis answer, when it finally comes, is the one the whole hall is built on: the pleasure was in the transgression itself. The will was sick. Not weak — sick, preferring the fracture to the fruit.\n\nAnd yet. The same will, in a garden in Milan, heard a child singing tolle, lege — take up and read — and the same will, sick and exhausted and done arguing with itself, turned a page and read a sentence about putting on the Lord Jesus Christ, and was healed in the reading.',
    setting: 'A pear tree in Hippo, a garden in Milan, and the same will in both, which is the entire point of the story.',
    speaker: 'Augustine of Hippo',
    variantIf: { flag: 'asked_about_rest', text: 'About rest: he says the word he wants people to stop picturing as a chair. Rest, in his theology, is not the end of wanting — it is wanting the right thing at full speed without friction, and the right thing has a face.' },
    choices: [
      {
        text: 'Ask what the sentence on the page said, exactly',
        description: 'A man\'s whole will turned on one sentence. It is only fair to hear it.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_about_the_milan_sentence',
        gift: 'knowledge',
        fruit: 'faithfulness',
        memoryVerse: 'Romans 8:1'
      },
      {
        text: 'Ask whether the restless years were wasted',
        description: 'Confessions treats them as necessary, which is a strange thing for a saint to say about his own wreckage.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_wasted_years',
        gift: 'discernment',
        fruit: 'hope',
        memoryVerse: 'Romans 8:23'
      }
    ]
  },
  15: {
    text: 'The good fight, Paul says, was never against the men on the road. He lists his enemies in the letters — stones, shipwrecks, fastings, cold, night watches, the anxiety for all the churches — and every single item on the list is a circumstance. Not one of them is a person.\n\nWe wrestle, he says, against principalities, against powers, against the rulers of the darkness of this world — and the fight is good not because it is noble but because it has an ending, and he can see the ending from where he is sitting.\n\nHe fought it the way you finish anything long: not by feeling like finishing. By getting up. He says the word he uses for his own resume is I have fought — past tense, a completed thing, sitting in a letter written by a man whose next morning is a trial — and the tense is the testimony.',
    setting: 'A man describing a fight whose enemies were never on the road, in a present tense that is already looking at a finishing.',
    speaker: 'Paul',
    variantIf: { flag: 'asked_about_pauls_road', text: 'About his own road: he says Rome without flinching, and then he says something he has clearly said to himself in the dark — that a sentence delivered there is worth whatever the delivery costs, and that he has stopped itemizing the cost, because the itemizing was becoming its own kind of fear.' },
    choices: [
      {
        text: 'Ask him how to fight a fight you cannot see',
        description: 'He has a whole letter about armor, written from inside it, to people who could not see their enemy either.',
        effects: { faith: 12, wisdom: 10, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_how_to_fight_invisible_fights',
        gift: 'exhortation',
        fruit: 'faithfulness',
        memoryVerse: 'Ephesians 6:12'
      },
      {
        text: 'Ask about the thorn he never names',
        description: 'It is in the same body as the fight. It is probably in the same sentence as the finishing.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_the_thorn_again',
        gift: 'discernment',
        fruit: 'patience',
        memoryVerse: 'Ephesians 6:12'
      }
    ]
  }
};

for (const [idx, ch] of Object.entries(map)) {
  const i = Number(idx);
  ch.scenes[2] = midScenes[i];
  data.chapters[i] = ch;
}

writeFileSync(P, JSON.stringify(data, null, 2) + '\n');
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
for (const idx of Object.keys(map)) {
  const ch = data.chapters[idx];
  const w = ch.scenes.reduce((a, s) => a + words(s.text), 0);
  console.log(`${idx} ${ch.title}: ${ch.scenes.length} scenes, ${w} words, ${Math.round(w / ch.scenes.length)}/scene`);
}
