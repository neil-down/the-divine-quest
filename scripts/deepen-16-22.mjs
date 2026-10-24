// Deepen act2.json chapters 16-22 (batch 3a of the depth gate repair).
// Pattern from deepen-6-9/10-15: 4 scenes, 150+ words/scene, mid-scene flags
// tested via variantIf, exits preserve each chapter's original next targets.
// memoryVerse must exist in content/verses.json; fruit must be one of the nine.
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'content/act2.json';
const data = JSON.parse(readFileSync(P, 'utf8'));

const ch16 = {
  title: 'The Cost of Discipleship',
  theme: 'discipleship',
  location: 'The Narrow Road',
  verse: 'Luke 14:27',
  scenes: [
    {
      text: 'The road narrows here in the way roads narrowed before engineering: not a sign, just the country asserting itself. On the left, a man is building a tower and has stopped to count the cost, because he has heard what happens to men who start towers and cannot finish them. On the right, a king is marching toward a war and has already sent an envoy to ask about terms, because a king who cannot win with ten thousand should not pretend about two thousand.\n\nBoth men are being called ridiculous by their neighbours, and both men are being called wise by Jesus, in the same breath, for the same reason: they priced it first.\n\nHe has been walking ahead of you since the gate, and He has not slowed down to make this easier. Whoever does not bear his own cross and come after Me cannot be My disciple. The cross in this sentence is not a metaphor yet — it is the thing a man carries on the road to his own execution, and everyone on that road in this province knows exactly what it means.',
      setting: 'A tower with its foundations dug. A king with an envoy on the road. A cross being carried the wrong direction, uphill, by a man who has stopped arguing with it.',
      speaker: 'Jesus',
      choices: [
        {
          text: 'Ask what the tower man found when he counted',
          description: 'He dug the foundations before anyone called him wise. What was actually down there?',
          effects: { faith: 8, wisdom: 10, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_about_the_tower',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Luke 14:27'
        },
        {
          text: 'Ask why He uses executions as an illustration',
          description: 'He teaches in images from the worst thing that happens to a person. There is a reason, and He can be asked.',
          effects: { faith: 10, wisdom: 8, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_the_cross_images',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'John 14:6'
        }
      ]
    },
    {
      text: 'He answers with the sentence that has been making people leave His meetings since the beginning: if anyone comes to Me and does not hate his own father and mother and wife and children and brothers and sisters, yes, and even his own life, he cannot be My disciple.\n\nHe does not soften it. He has just watched several hundred people decide they have had enough teaching and start for home, and He turns to the twelve and asks if they want to go too, and the question is not rhetorical — it has the tone of a man who knows the next twelve hours of some of their lives.\n\nPeter answers for all of them: Lord, to whom shall we go? You have the words of eternal life.\n\nHate, in this sentence, is the word for a ranking so extreme that every other loyalty looks like hatred by comparison — which is what the ranking actually is, and everyone in Peter\'s century who has watched a family choose between a son and a throne understands the arithmetic without needing it explained.',
      setting: 'A crowd leaving. Twelve staying. A question with a real answer: to whom shall we go?',
      speaker: 'Jesus',
      choices: [
        {
          text: 'Ask what hating your family actually costs, in practice',
          description: 'Not the theology. The evening it happens, and the morning after.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_what_it_costs_in_practice',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: 'Luke 14:27'
        },
        {
          text: 'Ask what is worth that ranking',
          description: 'Peter already answered: the words of eternal life. Ask Him to defend the exchange.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_what_is_worth_it',
          gift: 'faith',
          fruit: 'faithfulness',
          memoryVerse: 'John 14:6'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A narrow road, a tower, a king, and a crowd that has thinned out considerably since the teaching started.',
      choices: []
    },
    {
      text: 'You are on the road now in the way He meant it — not listening to it, carrying it. The cross is heavier than it looked from the crowd, and it is also simpler: it is the particular death of a particular life, and it has your name on it, and nobody else can carry it, and you were never asked to carry anyone else\'s.\n\nHe walks beside you for the last stretch and does not offer to take the weight. That is the thing nobody tells you before you start: the cost He counts is not the cost of following Him from a comfortable distance. It is the cost of following Him from where you are standing, which is a different number for every person on this road and is always, when it is honestly calculated, too much and not enough.\n\nThe tower will be finished. The king will win with whatever he actually has. The road narrows, and then it does not, and then there is a gate, and it has never once been shut.',
      setting: 'The road, uphill. The weight, yours. The Gate, ahead, and a Man who has walked this road before and is not winded.',
      speaker: 'Jesus',
      variantIf: { flag: 'asked_what_it_costs_in_practice', text: 'You told Him what the evening cost, and He did not explain it away. He said the word He says to everyone who prices it honestly: in this world you will have tribulation. But be of good cheer. I have overcome the world.' },
      choices: [
        {
          text: 'Take up the cross and keep walking',
          description: 'Not heroically. One step at a time, the only way anything long has ever been walked.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 17,
          setFlag: 'took_up_the_cross',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'faithfulness',
          memoryVerse: 'Luke 14:27'
        },
        {
          text: 'Go back and find the ones who left the crowd',
          description: 'Several hundred people walked away from hard teaching today. Some of them are still on the road, looking over their shoulders.',
          effects: { faith: 10, wisdom: 12, compassion: 14 },
          next: 18,
          setFlag: 'went_back_for_the_walkaways',
          special: 'portal_green',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: 'Matthew 22:39'
        }
      ]
    }
  ]
};

const ch17 = {
  title: 'The Faith of Abraham',
  theme: 'justification',
  location: 'The Plains of Mamre',
  verse: 'Romans 4:3',
  scenes: [
    {
      text: 'Mamre, in the heat of the day, and Abraham is sitting at the entrance of his tent doing what he does now — which is waiting. Seventy-five years old when he left Haran on the word of a promise, and a hundred when the promise started getting specific, and neither of those numbers describes a man anyone would call a hero.\n\nPaul, walking these plains in a later century with a letter half-written, points at him and asks the question the whole chapter is built on: what does the Scripture say? Abraham believed God, and it was counted to him as righteousness.\n\nNot: Abraham obeyed, and it was counted. Not: Abraham achieved, and it was credited. Believed — the smallest verb in the passage, and the load-bearing one.\n\nPaul is writing to a church that has been arguing about whether righteousness is earned by keeping a law, and he has gone back past the law, past Sinai, to a man standing in a field who was given nothing to do except believe a sentence about stars and descendants.',
      setting: 'Hot noon. A tent. An old man who left everything on a promise and is still waiting on the same promise, with the stars in full view overhead.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask what believing actually looked like for him, day to day',
          description: 'Faith is a word we use for a feeling. For Abraham it was a decade of tent-pegs and altars.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_abrahams_faith_looked_like',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'Romans 4:3'
        },
        {
          text: 'Ask why Paul went back past the law at all',
          description: 'He could have argued from Sinai. He went to a field instead, before Sinai.',
          effects: { faith: 8, wisdom: 12, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_why_paul_went_back',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Galatians 2:16'
        }
      ]
    },
    {
      text: 'Abraham answers the first question himself, because Paul has gone to find water and the old man is not asleep after all. Day to day, he says, looked like this: a tent that moved. A altar he rebuilt in three countries. A wife he told a half-truth about twice, and both times it went badly, and both times the promise survived his own handling of it.\n\nThat last part, he says, is the part nobody puts on the wall. The counted-righteousness was not awarded to a man who got everything right. It was counted to him while he was still a man who counted sheep more reliably than he counted promises.\n\nThen he says the thing Paul will write down in a century: he believed, being as good as dead, that he would become the father of many nations — as many as the stars of heaven. The faith and the barrenness were in the same body, on the same night, and the text does not ask you to admire one and forget the other.',
      setting: 'An old man sitting in the dark outside his own tent, talking about the decades between a promise and a birth, without self-pity and without flattery.',
      speaker: 'Abraham',
      choices: [
        {
          text: 'Ask about the years after the promise and before the son',
          description: 'There were decades. The text flies over them. He did not.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_about_the_gap_years',
          gift: 'mercy',
          fruit: 'patience',
          memoryVerse: 'Hebrews 11:1'
        },
        {
          text: 'Ask what he did with the near-sacrifice of Isaac',
          description: 'Mount Moriah is on his horizon and he has not mentioned it once. You bring it up anyway.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_about_moriah',
          gift: 'faith',
          fruit: 'faithfulness',
          memoryVerse: 'Proverbs 3:5'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A field, a letter half-written, and a question Paul is circling: what counted as righteousness in a man who lied twice about his wife.',
      choices: []
    },
    {
      text: 'Paul comes back with the water and finishes the argument, because he has been waiting to finish it since the plains: to the one who does not work but believes in Him who justifies the ungodly, his faith is counted as righteousness.\n\nJustifies the ungodly. Not the improving. Not the nearly-there. The ungodly — and Paul knows exactly whose category that is, because he catalogued his own in a letter he would rather not have written: blasphemer, persecutor, insolent opponent, received mercy because he acted ignorantly in unbelief.\n\nThe counted-righteousness is not a wage for belief. It is a legal fiction with a real Name: Abraham\'s belief did not create righteousness, it received a verdict that belonged to someone else, credited to his account, the way a father credits an estate to a son who has not earned a drachma of it.\n\nThe stars are still overhead. The count has not stopped.',
      setting: 'Water returned to a field. An argument finished in the same words it started with, which is how you know it was true the whole time.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_why_paul_went_back', text: 'About going back past the law: Paul says it plainly — if righteousness were through the law, then Christ died for no purpose. The whole trip to Mamre was to prove that the gift-logic predates the covenant-logic by four hundred years, and that nobody was ever justified by their performance, in any era, including the one with the tablets.' },
      choices: [
        {
          text: 'Believe the same way he did — receive the verdict',
          description: 'Not work for it. Not wait until you qualify. The ungodly are exactly who this was aimed at.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 19,
          setFlag: 'received_the_verdict',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'peace',
          memoryVerse: 'Ephesians 2:8'
        },
        {
          text: 'Carry the argument to the ones still working for it',
          description: 'There are people in every century trying to earn what was given to a man asleep under his own stars.',
          effects: { faith: 10, wisdom: 12, compassion: 12 },
          next: 20,
          setFlag: 'carried_the_justification_argument',
          special: 'portal_green',
          gift: 'evangelism',
          fruit: 'kindness',
          memoryVerse: 'Galatians 2:16'
        }
      ]
    }
  ]
};

const ch18 = {
  title: 'The City of Refuge',
  theme: 'assurance',
  location: 'The City of Refuge',
  verse: 'Hebrews 6:19',
  scenes: [
    {
      text: 'You are running, and you did not start running, and the thing behind you is closer than it was this morning. There is blood on your hands that is not the kind anyone planned — the man was behind the axehead, the road curved, the animal lunged — and the law in this province has a category for it, and the category has a name: manslayer, and it carries the same road as murder until you reach a gate.\n\nSix cities stand in this land with the same job. Roads lead to them, and every road is a live coal in a fire of altars — the idea being that a running man\'s eye should find the gate before it finds the exhausted rest of his own legs.\n\nThe gate stands open. Inside: water, walls, elders at the door, and a rule that is both severe and kind: you stay inside these walls until the death of the high priest, and the day he dies, you walk out free, and the avenger of blood has no claim on you anymore, and the road home is safe in a way it has not been safe since the morning it happened.',
      setting: 'A gate. A road behind you with a man on it. Inside: a city built specifically for the worst moment of a person who did not mean it.',
      choices: [
        {
          text: 'Run through the gate',
          description: 'Not walk. Every yard between you and the gate is a yard the avenger covers.',
          effects: { faith: 10, wisdom: 6, compassion: 8 },
          nextScene: 1,
          setFlag: 'ran_through_the_gate',
          gift: 'faith',
          fruit: 'peace',
          memoryVerse: 'Hebrews 6:19'
        },
        {
          text: 'Stop at the threshold and look back first',
          description: 'The avenger is somewhere behind you. Looking back costs seconds you may not have.',
          effects: { faith: 8, wisdom: 10, compassion: 10 },
          nextScene: 1,
          setFlag: 'looked_back_at_the_threshold',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'Psalm 46:10'
        }
      ]
    },
    {
      text: 'Inside, the city has a rhythm that took you days to stop flinching at. Meals. Water drawn in daylight. Work of the ordinary kind. The elders know your name and your case and do not mention either, which is its own form of mercy — the city does not require you to narrate the worst day of your life at every gate.\n\nAn old man sits near the wall most evenings and tells you the rule without being asked, the way people tell you rules they have thought about for forty years: the avenger cannot come in. The road outside is neutral ground on both sides of the gate. And when the high priest dies — a real man, with a real death, in a real year — the sentence ends. Not commuted. Ended. You walk out, and the blood-avenger\'s claim is finished, because the death the law accepted as substitute did its work.\n\nThen he says the thing you did not expect: some men stay. Not because the rule keeps them. Because they have understood what the walls are a picture of, and they would rather live inside a picture of grace than walk out of it into a world that no longer has a reason to chase them.',
      setting: 'A walled city at evening. An old man who has been inside a long time and is not, by any measure, a prisoner.',
      speaker: 'The Elder at the Wall',
      choices: [
        {
          text: 'Ask who the high priest is, in the years that matter',
          description: 'The old man has been waiting for one particular death. He will tell you which.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_about_the_high_priest',
          gift: 'knowledge',
          fruit: 'faithfulness',
          memoryVerse: 'Hebrews 6:19'
        },
        {
          text: 'Ask what the avenger does on the day the priest dies',
          description: 'There is a man somewhere with a legitimate claim, and the claim is about to be ended by a death he did not cause.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_about_the_avenger_on_that_day',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: '1 John 1:9'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'Walls, an elder, a rule that is severe and kind in the same breath, and a road outside that is neutral ground on both sides of the gate.',
      choices: []
    },
    {
      text: 'The high priest dies on a morning you can point to, and the city knows before the sun is properly up — there is a sound at the wall that is not grief exactly, not entirely, the sound of a sentence ending for several hundred people at once.\n\nThe old man finds you and says only: today. Then he says the thing he has been carrying since you arrived: the anchor. We have this as a sure and steadfast anchor of the soul, a hope that enters into the inner place behind the curtain, where Jesus has gone as a forerunner on our behalf.\n\nAn anchor does not keep the ship from storms. It keeps the ship from drifting in them. That is the whole doctrine of assurance, in one object, held up by a man standing in a city built for the guilty, on the morning the sentence ended, watching people walk out of a gate that has been open the entire time.',
      setting: 'A death in the morning, not mourned entirely, not entirely un-mourned. A gate full of people walking out into a road that has stopped being dangerous.',
      speaker: 'The Elder at the Wall',
      variantIf: { flag: 'ran_through_the_gate', text: 'The elder asks whether you ran through the gate, and when you say yes, he nods: everyone does, the first time. Then he says the part nobody believes until they have lived it — that the second time, you walk, because you finally understand the city was never going to shut behind you.' },
      choices: [
        {
          text: 'Walk out with the others on the day the priest died',
          description: 'The road is safe now in a way it has not been since the morning it happened. Test it.',
          effects: { faith: 14, wisdom: 8, compassion: 10 },
          next: 20,
          setFlag: 'walked_out_on_that_day',
          special: 'portal_gold',
          gift: 'hope',
          fruit: 'joy',
          memoryVerse: 'Hebrews 6:19'
        },
        {
          text: 'Stay and become an elder at the wall',
          description: 'Some men stay. The city needs people who know the rule by heart and tell it without being asked.',
          effects: { faith: 12, wisdom: 12, compassion: 14 },
          next: 21,
          setFlag: 'stayed_to_become_an_elder',
          special: 'portal_blue',
          gift: 'service',
          fruit: 'faithfulness',
          memoryVerse: 'Colossians 3:23'
        }
      ]
    }
  ]
};

const ch19 = {
  title: 'The School of Grace',
  theme: 'sanctification',
  location: 'The School of Grace',
  verse: 'Titus 2:11',
  scenes: [
    {
      text: 'It does not look like a school. It looks like a life: a workshop with sawdust in the corners, a kitchen with a stubborn stove, a road with a season on it that has been bad since you can remember, and a Teacher who has been using all three longer than you have been alive.\n\nFor the grace of God has appeared, bringing salvation for all people, training us to renounce ungodliness and worldly passions, and to live self-controlled, upright, and godly lives in the present age.\n\nTraining. The word is the word for a gymnasium, for a trainer who is not impressed by your feelings about the workout. Grace does not merely justify and then leave you in the road — it appears, and it stays, and it trains, in the present age, which is the only tense any of this has ever operated in.\n\nThe curriculum is concrete: renounce — one category, subtracted. Live — another category, added. Self-controlled, upright, godly. Three subjects. A whole life of homework. And the thing doing the grading is the same thing doing the saving.',
      setting: 'A workshop, a kitchen, a bad road. A Trainer who is not impressed by your feelings about the workout and is not, either, in a hurry.',
      speaker: 'The Teacher',
      choices: [
        {
          text: 'Ask what renouncing actually requires, today',
          description: 'Not the theology of it. This morning\'s version, with your hands on the actual thing.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_renouncing_today',
          gift: 'exhortation',
          fruit: 'self-control',
          memoryVerse: 'Titus 2:11'
        },
        {
          text: 'Ask why grace does the training instead of the law',
          description: 'The law could also command renunciation. Grace does something the law never did.',
          effects: { faith: 10, wisdom: 12, compassion: 6 },
          nextScene: 1,
          setFlag: 'asked_why_grace_trains',
          gift: 'wisdom',
          fruit: 'faithfulness',
          memoryVerse: 'Galatians 2:16'
        }
      ]
    },
    {
      text: 'The Teacher takes you through a morning, which is how she teaches everything: not a lecture, a morning.\n\nThe stove fails at the hour you need it. You say something to the person in the next room that you would not say to a stranger. The road is still bad. By mid-morning you have a complete and well-argued case for your own improvement being stalled, and she listens to the whole case and then asks three questions: what did you renounce when the stove failed; what did you add when you said that; and was the road supposed to be the thing doing the sanctifying, or the thing you are being sanctified through.\n\nThe curriculum is always the same three subjects: subtract the ungodliness, add the self-controlled, do it in the present tense. The content changes daily. A gymnasium has a different workout every morning and the same muscles every morning, and the trainer is the same Person, and the Person is grace itself — which appeared, and stayed, and is standing in your kitchen.',
      setting: 'A failed stove, an unkind sentence, a bad road. A Teacher who teaches mornings, and asks questions in threes.',
      speaker: 'The Teacher',
      choices: [
        {
          text: 'Confess the sentence you said to the person next door',
          description: 'It has been in the room all morning. Renouncing it is not complicated; it is only public.',
          effects: { faith: 10, wisdom: 8, compassion: 12 },
          nextScene: 2,
          setFlag: 'confessed_the_morning_sentence',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: '1 John 1:9'
        },
        {
          text: 'Ask whether the bad road will ever not be bad',
          description: 'She has never once promised the road improves. Ask her directly what the road is for.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_what_the_road_is_for',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'James 1:2'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A school that looks exactly like your actual life, staffed by a Trainer who teaches mornings and asks questions in threes.',
      choices: []
    },
    {
      text: 'The lesson from the bad road, when she finally gives it, is not what you expected: the road was never supposed to get easier. It was supposed to get walked. Every mile of it is in the present tense, in the curriculum, under the Trainer — and the miles you walked badly are not wasted, because the gymnasium has never once thrown out a member for a bad Tuesday.\n\nShe says the thing the whole school exists to say: we are His workmanship, created in Christ Jesus for good works, which God prepared beforehand, that we should walk in them. Walk. Same verb as the road. The good works were prepared before you were, and the walking is the point, and the walking is grace all the way down — from the appearing, through the training, to the specific work on the specific morning in the specific kitchen.\n\nYou graduate from nothing. You leave nothing. You just get better at the three subjects, in the only tense there is, with the Trainer who did not take the job for the salary.',
      setting: 'The same road, walked one more morning. A school that does not graduate anyone in this life and is not, for that reason, a scam.',
      speaker: 'The Teacher',
      variantIf: { flag: 'asked_why_grace_trains', text: 'She answers your question about why grace and not the law: the law can point at ungodliness all day and has no opinion about your Tuesday. Grace appears, stays in the kitchen, and has a Trainer\'s interest in the actual muscles. The law diagnoses; grace enrols you.' },
      choices: [
        {
          text: 'Stay enrolled — the present age is the only classroom there is',
          description: 'No graduation in this life. Only better renouncing, better adding, and a Teacher who did not take the job for the salary.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 20,
          setFlag: 'stayed_enrolled',
          special: 'portal_gold',
          gift: 'exhortation',
          fruit: 'faithfulness',
          memoryVerse: 'Titus 2:11'
        },
        {
          text: 'Ask to be sent — schools produce people who leave',
          description: 'The training has a purpose beyond the classroom, and it is the road, and there are other kitchens.',
          effects: { faith: 12, wisdom: 12, compassion: 12 },
          next: 22,
          setFlag: 'asked_to_be_sent',
          special: 'portal_green',
          gift: 'service',
          fruit: 'goodness',
          memoryVerse: 'Colossians 3:17'
        }
      ]
    }
  ]
};

const ch20 = {
  title: 'The Shepherd\'s Rod and Staff',
  theme: 'comfort',
  location: 'The Valley of Deep Shadow',
  verse: 'Psalm 23:1',
  scenes: [
    {
      text: 'The valley has its own weather, and none of it is accidental: the shadow is deep because the walls are high, and the path has been walked by sheep long enough to be a path and not a suggestion. You have heard the psalm your whole life in rooms with light fixtures. It sounds different in the room it was written in.\n\nThe Lord is my shepherd; I shall not want.\n\nNot: the Lord provides everything I want. The sentence is about the shepherd, and what it produces in the sheep, and what it produces is not acquisition — it is the absence of want. A sheep that has a real shepherd stops wanting the way sheep want when they are unattended: panicked, scattering, inventing needs at a rate no pasture can supply.\n\nHe makes me lie down in green pastures. He leads me beside still waters. He restores my soul.\n\nMakes. Leads. Restores. Three verbs, none of them requested, all of them given — and the first one involves being made to lie down, which every sheep in this valley can tell you is occasionally a forced operation.',
      setting: 'High walls, deep shadow, a path worn by sheep. A Shepherd who has been walking this valley longer than the path has existed.',
      speaker: 'David',
      choices: [
        {
          text: 'Ask about being made to lie down',
          description: 'Green pastures sound lovely until you understand the shepherd sometimes makes it non-negotiable.',
          effects: { faith: 8, wisdom: 10, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_about_being_made_to_lie_down',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Psalm 23:1'
        },
        {
          text: 'Ask what restores a soul, specifically',
          description: 'He wrote the sentence. He knows what was restored, and when.',
          effects: { faith: 10, wisdom: 10, compassion: 10 },
          nextScene: 1,
          setFlag: 'asked_what_restores',
          gift: 'wisdom',
          fruit: 'gentleness',
          memoryVerse: 'Psalm 23:1'
        }
      ]
    },
    {
      text: 'David answers from inside the valley, which is the only place he will answer from — a man who was a shepherd before he was a king and a penitent after he was both.\n\nThe making-to-lie-down, he says, was the year after the roof. The year after he did the thing with Bathsheba and the thing with her husband, and the prophet came, and the child died, and he lay on the ground in front of the tabernacle for a week refusing food, and then he washed his face and went in to worship, which is the sentence in the psalm that people skip: He restores my soul — restored, past tense, by a man who had a soul worth restoring and no right to it.\n\nThen he says the other part: your rod and your staff, they comfort me. Rod for the predators — he killed a lion and a bear with the equipment of a shepherd, which is not the equipment of a soldier and never was. Staff for the wanderers — the crook, for pulling a sheep back from an edge it chose. Both are instruments of protection and both are instruments of correction, and the sheep are comforted by both, which tells you what sheep understand about correction that grown people spend decades unlearning.',
      setting: 'A man who worshipped in a valley he created, describing the instruments that pulled him back, without flinching at either.',
      speaker: 'David',
      choices: [
        {
          text: 'Ask what worship in a valley feels like before it works',
          description: 'He lay on the ground for a week. Then he washed his face. The order matters.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_about_worship_in_the_valley',
          gift: 'worship',
          fruit: 'patience',
          memoryVerse: 'Psalm 46:10'
        },
        {
          text: 'Ask how the staff and the rod differ in practice',
          description: 'Predators and wanderers need different instruments. He has used both.',
          effects: { faith: 8, wisdom: 12, compassion: 8 },
          nextScene: 2,
          setFlag: 'asked_rod_vs_staff',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Psalm 23:1'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A valley with its own weather, a path worn by sheep, and a Shepherd who answers questions about correction from inside the shadow.',
      choices: []
    },
    {
      text: 'You walk the last stretch of the valley in the psalm\'s own order, and you understand why the verse everybody quotes at funerals was written by a man about a Tuesday:\n\nEven though I walk through the valley of the shadow of death, I will fear no evil, for You are with me. Your rod and your staff, they comfort me. You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows. Surely goodness and mercy shall follow me all the days of my life, and I shall dwell in the house of the Lord forever.\n\nThrough. Not around. The valley is walked, not avoided, and the comfort is not the absence of the valley — the comfort is a Person with instruments and a table and an oil and a cup, all of which are produced in the worst location in the psalm, in the presence of the enemies, at the exact hour the shadow is deepest.\n\nGoodness and mercy, following. Not preceding. They follow the shepherd\'s sheep the way sheep are followed: from behind, steadily, all the days. The house was never in question. The road goes through it.',
      setting: 'The valley, walked through in the psalm\'s order. A table with enemies around it. A cup overflowing at the worst hour of the day.',
      speaker: 'David',
      variantIf: { flag: 'asked_what_restores', text: 'He answers what restored his soul, finally, without dressing it up: a dead child, a ground he lay on, and a decision to wash his face and go in and worship a God who had told him the truth to his face. Restoration, he says, is not the valley getting better. It is you getting your face washed and standing up inside it.' },
      choices: [
        {
          text: 'Walk the valley the rest of the way with the Shepherd',
          description: 'Through, not around. The table is already being set at the far end, and the enemies are already being seated around it.',
          effects: { faith: 14, wisdom: 10, compassion: 10 },
          next: 21,
          setFlag: 'walked_the_valley_through',
          special: 'portal_gold',
          gift: 'faith',
          fruit: 'peace',
          memoryVerse: 'Psalm 23:1'
        },
        {
          text: 'Go back to the entrance and walk in with someone else\'s hand',
          description: 'There are people at the mouth of this valley who have been standing there for years, waiting for someone who has been through it.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 22,
          setFlag: 'went_back_for_the_hesitant',
          special: 'portal_green',
          gift: 'mercy',
          fruit: 'kindness',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    }
  ]
};

const ch21 = {
  title: 'The Great Commission',
  theme: 'mission',
  location: 'The Mountain in Galilee',
  verse: 'Matthew 28:19',
  scenes: [
    {
      text: 'The mountain in Galilee has a view of the whole lake, which is how you know it is the right mountain: from up here you can see every village He ever walked into on the shore below, and some of the boats.\n\nAll authority in heaven and on earth has been given to Me. Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, teaching them to observe all that I have commanded you. And behold, I am with you always, to the end of the age.\n\nThe structure of the sentence is the thing everyone quotes past: authority first, then the go. The go is not motivated by your energy or your guilt or the state of the nations — it is grounded in a delegated authority that already belongs to Someone else and has already been won. You are not being asked to convince the world. You are being sent by the One who already owns it, with His own promise attached to the end of the commission like a signature at the bottom of a deed.\n\nNations. Not the ones you like. The grammar is expansive on purpose.',
      setting: 'A high place with a lake below it and every village He walked into still standing on the shore. The commission, with authority at the front and a presence at the back.',
      speaker: 'Jesus',
      choices: [
        {
          text: 'Ask what "make disciples" actually looks like on a Tuesday',
          description: 'Nations are a category. Tuesdays are the unit of measurement.',
          effects: { faith: 10, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_what_disciple_making_looks_like',
          gift: 'teaching',
          fruit: 'faithfulness',
          memoryVerse: 'Matthew 28:19'
        },
        {
          text: 'Ask why He ends with "I am with you"',
          description: 'The commission could have ended at teaching. It ends with a presence.',
          effects: { faith: 12, wisdom: 10, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_about_the_with_you',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'Matthew 28:19'
        }
      ]
    },
    {
      text: 'He answers the Tuesday question with people instead of principles, because that is how He answered everything: a fisherman who could not finish a sentence without putting his foot in it, a tax collector who had a ledger full of people who hated him, a zealot who had a list of people he was willing to kill, and a woman at a well who became the first evangelist in Samaria by accident — she left her jar and told a town.\n\nDisciple-making looks like that. It looks like someone who has been caught by authority going back to the places they came from and saying one true thing at a time, in their own language, to people they already know the names of. Baptizing them — a public act, in a public pool, in front of the town that knows your ledger. Teaching them to observe everything — not the parts that are comfortable, all of it, the parts about forgiveness and the parts about crosses.\n\nThe nations are made of villages. The villages are made of people you already know. That is the whole commission, unpacked, and it fits in a Tuesday.',
      setting: 'A list of His people with all their flaws intact. A commission that scales down to a village and up to a nation without changing shape.',
      speaker: 'Jesus',
      choices: [
        {
          text: 'Go to the village you came from',
          description: 'The one with your ledger in it. The one where everyone knows what you did.',
          effects: { faith: 12, wisdom: 8, compassion: 12 },
          nextScene: 2,
          setFlag: 'went_to_your_own_village',
          gift: 'evangelism',
          fruit: 'faithfulness',
          memoryVerse: 'Matthew 28:19'
        },
        {
          text: 'Ask to be sent somewhere you do not know anyone',
          description: 'All nations includes the ones whose names you would have to learn from scratch.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 2,
          setFlag: 'asked_to_be_sent_far',
          gift: 'service',
          fruit: 'goodness',
          memoryVerse: 'Matthew 28:19'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A mountain with a lake below it, a commission with authority at the front, and a Tuesday\'s worth of villages on the shore.',
      choices: []
    },
    {
      text: 'The commission has a structure and you have been carrying it all day: authority, go, disciples, nations, teaching, observing, and then the sentence that holds the whole thing up from underneath — and behold, I am with you always, to the end of the age.\n\nThe end of the age. He is standing on a mountain in Galilee describing a timeline that includes the last morning, and His final contribution to the commission He is giving is not a strategy or a target or a metric. It is His own presence, permanent, promised, attached to the going the way an anchor is attached to a rope.\n\nEvery missionary who ever got on a boat carried this sentence. Every village preacher who ever stood up in a room carried it. Every person who has ever said one true thing in their own language to someone they know the name of has been operating under the same authority and the same presence, from this mountain, in every century since.\n\nThe lake is still below. The villages are still there. The authority has not been recalled.',
      setting: 'The mountain, the lake, the villages. A presence at the end of a commission that has not stopped being in force in two thousand years.',
      speaker: 'Jesus',
      variantIf: { flag: 'asked_about_the_with_you', text: 'He answers why the commission ends with a presence: because the going will outlive every person who goes. Authority delegated without presence attached would be a sending into loneliness, and He does not send like that — He sends the way He walked: personally, into the actual places, staying to the actual end.' },
      choices: [
        {
          text: 'Go — under the authority and inside the presence',
          description: 'Both halves of the commission travel together. You do not go with one without the other.',
          effects: { faith: 14, wisdom: 10, compassion: 12 },
          next: 22,
          setFlag: 'went_under_the_commission',
          special: 'portal_gold',
          gift: 'evangelism',
          fruit: 'joy',
          memoryVerse: 'Matthew 28:19'
        },
        {
          text: 'Stay in Galilee and disciple the boats',
          description: 'The lake has villages on every shore and men who never left the water. He started with fishermen.',
          effects: { faith: 12, wisdom: 12, compassion: 12 },
          next: 23,
          setFlag: 'stayed_to_disciple_the_boats',
          special: 'portal_blue',
          gift: 'teaching',
          fruit: 'faithfulness',
          memoryVerse: 'Psalm 46:10'
        }
      ]
    }
  ]
};

const ch22 = {
  title: 'The Communion of the Body',
  theme: 'ecclesiology',
  location: 'The Body of Christ',
  verse: '1 Corinthians 12:12',
  scenes: [
    {
      text: 'The assembly meets in a house, which is the first surprise: you expected a building, and what you found is a room with the furniture pushed back and thirty people in it who clearly all know each other and all know the worst about at least three others present.\n\nPaul is writing to this exact congregation, and his letter is going to be read out loud, which means everyone will hear what he says about the hand and the foot and the eye. For just as the body is one and has many members, and all the members of the body, though many, are one body, so it is with Christ.\n\nThen the sentence that reorganizes how you see a room: the eye cannot say to the hand, "I have no need of you." Nor again the head to the feet, "I have no need of you."\n\nHe is writing to a church that has been arguing about spiritual gifts — some members impressive, some members quietly doing the actual work of the household — and his argument is not motivational. It is anatomical. The impressive parts cannot say they do not need the unimpressive parts, because that is not how bodies work, and the body in question is not a metaphor he invented. It is Christ, distributed.',
      setting: 'A house with furniture pushed back. Thirty people who know each other\'s worst. A letter being read out loud about hands and feet and the anatomy of a Person nobody in the room can see.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask who the hand and the foot are, here, tonight',
          description: 'The letter is anatomical. The room has actual people in it. Make the connection out loud.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 1,
          setFlag: 'asked_who_the_hand_is_tonight',
          gift: 'discernment',
          fruit: 'kindness',
          memoryVerse: '1 Corinthians 12:12'
        },
        {
          text: 'Ask why Paul compares the church to a body and not an army',
          description: 'He writes as a Roman citizen. He knows what armies look like. He chose the other image.',
          effects: { faith: 8, wisdom: 12, compassion: 8 },
          nextScene: 1,
          setFlag: 'asked_why_a_body',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: '1 Corinthians 12:12'
        }
      ]
    },
    {
      text: 'Paul answers the second question first, because he has been waiting to: an army has a chain of command and a single function. A body has interdependence and many. The church is not a unit doing one thing well; it is a person doing everything, through members who cannot see the whole and do not need to.\n\nThen the first question, and he does it the way he does everything — by pointing at actual people in the actual room: the woman who has been visiting the sick four mornings a week is a hand. The man who never speaks in the meeting but carries the chairs is a foot. The widow who prays while everyone sleeps is an interior organ, and you will never see it work from the outside, and the body dies without it in three days.\n\nGod has arranged the members, each of them individually, as He chose. Arranged. Not deployed — arranged, the way a household arranges its rooms, by Someone who lives there.\n\nAnd whether one member suffers, all suffer with it; one member is honoured, all rejoice with it.',
      setting: 'A room with actual hands and feet in it. A man pointing at them by name, during the reading of his own letter, without embarrassment.',
      speaker: 'Paul',
      choices: [
        {
          text: 'Ask about the members who cannot see themselves working',
          description: 'The interior organ. The four-mornings-a-week visitor. The people nobody would put on a poster.',
          effects: { faith: 10, wisdom: 10, compassion: 14 },
          nextScene: 2,
          setFlag: 'asked_about_the_invisible_members',
          gift: 'mercy',
          fruit: 'gentleness',
          memoryVerse: '1 Corinthians 12:12'
        },
        {
          text: 'Ask what suffering together means when you cannot feel it',
          description: 'Suffering with is anatomical, not sentimental. Bodies suffer in parts the mind has not noticed yet.',
          effects: { faith: 10, wisdom: 12, compassion: 12 },
          nextScene: 2,
          setFlag: 'asked_about_suffering_together',
          gift: 'discernment',
          fruit: 'patience',
          memoryVerse: 'Psalm 34:18'
        }
      ]
    },
    {
      text: 'variantPlaceholder',
      setting: 'A house, a letter, thirty people who know each other\'s worst, and an anatomy lesson that names them one by one without asking permission.',
      choices: []
    },
    {
      text: 'The reading finishes and the room does what rooms do after a letter: it gets awkward for exactly as long as it takes people to decide whether Paul meant them, and then someone starts making the tea, and the awkwardness becomes the beginning of obedience.\n\nPaul had one more thing to say and he said it at the end, the way he always puts the important part: and you are the body of Christ and individually members of it. Not: you are like one. You are one. The grammar has no hedge in it.\n\nThen he gives the assembly its rank list and it is not the rank list the room expected: God has appointed in the church first apostles, second prophets, third teachers, then miracles, then gifts of healing, helping, administrating, and various kinds of tongues. The list is a surprise on purpose, and the surprise is the point, and the point is the body again — arranged, every member individually, as He chose.\n\nThirty people in a house. Furniture pushed back. The body of Christ, distributed, indivisible, with the parts that cannot see themselves working and would not trade them if they could.',
      setting: 'The letter finished, the tea started, the awkwardness turning into obedience at the speed obedience always turns at.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_who_the_hand_is_tonight', text: 'You named the hand out loud and the room went quiet in the way rooms go quiet when something true has been said by someone who was not asked to say it. The hand in question is a woman who has not missed a sick-visit in four years and says she has never once felt like a hand.' },
      choices: [
        {
          text: 'Take your place in the body — arranged, not deployed',
          description: 'He chose the members individually. Arrangement implies a Someone who lives in the house.',
          effects: { faith: 14, wisdom: 10, compassion: 12 },
          next: 23,
          setFlag: 'took_your_place_in_the_body',
          special: 'portal_gold',
          gift: 'service',
          fruit: 'faithfulness',
          memoryVerse: '1 Corinthians 12:12'
        },
        {
          text: 'Stay and finish the tea — fellowship is also anatomy',
          description: 'The body eats together. The room has thirty people in it who know each other\'s worst, which is the definition of a congregation.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          next: 24,
          setFlag: 'stayed_for_the_tea',
          special: 'portal_blue',
          gift: 'mercy',
          fruit: 'kindness',
          memoryVerse: 'Matthew 22:39'
        }
      ]
    }
  ]
};

// Scene 2 (the "variantPlaceholder") gets real mid-chapter text per chapter.
const midScenes = {
  16: {
    text: 'The cross you are carrying has a shape by now, and the shape is your own life — not ended, exactly, but re-purposed: the same hands, the same road, the same arguments with the same family members, all of it now walking in the direction of a death that is also a resurrection, which is the part nobody warns you about when they warn you about the cost.\n\nHe warned you anyway. Whatever any of you gives up for My name, He said, you will receive back a hundredfold — and He said it in the same chapter as the cross, which means the hundredfold is not a different road. It is this road, walked long enough, by someone who has stopped counting the cost at every mile and started counting it once, at the beginning, the way the tower man did.\n\nThe counting was never meant to be continuous. It was meant to be honest, once, and then the building starts.',
    setting: 'A cross with a shape in it now. A tower going up behind you at the rate towers actually go up: slowly, and then suddenly.',
    speaker: 'Jesus',
    variantIf: { flag: 'asked_about_the_tower', text: 'The tower man tells you what was down where he dug: rock. Not soil, rock — which is why his foundation took three months and everyone called him obsessive, and why his tower will outlast theirs. Counting the cost, he says, mostly looks like finding out what the ground is actually made of.' },
    choices: [
      {
        text: 'Ask Him what the hundredfold actually includes',
        description: 'Fields, brothers, sisters, mothers, children — and persecutions. Same sentence.',
        effects: { faith: 12, wisdom: 10, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_about_the_hundredfold',
        gift: 'wisdom',
        fruit: 'joy',
        memoryVerse: 'Luke 14:27'
      },
      {
        text: 'Ask what to do on the mornings the cost feels like a mistake',
        description: 'The road has mornings. He has walked them.',
        effects: { faith: 10, wisdom: 10, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_about_the_hard_mornings',
        gift: 'exhortation',
        fruit: 'patience',
        memoryVerse: 'Philippians 1:6'
      }
    ]
  },
  17: {
    text: 'The plains of Mamre are quiet in the hour Paul walks them, which is the hour he thinks best: mid-day heat, no witnesses, a half-written letter in his hand and a question he has been carrying since Antioch — what, precisely, counted.\n\nHe kneels in the dust of the same field where Abraham believed the star-promise, and he says the sentence he will spend the whole letter unpacking: if Abraham was justified by works, he has something to boast in, but not before God. For what does the Scripture say? Abraham believed God, and it was counted to him as righteousness.\n\nCounted. A financial word. An accounting word. Paul spent years on the other side of ledgers — collecting for Rome, watching what money did to people, understanding exactly what it means when a debt is transferred from one account to another — and he uses the word anyway, deliberately, because the doctrine he is preaching is a transfer, and he has held both sides of such a transaction in his own hands and knows it is real.',
    setting: 'Mid-day heat on a plain where a promise was believed four hundred years before a law was given. A man with a half-written letter and dust on his knees.',
    speaker: 'Paul',
    variantIf: { flag: 'asked_about_the_gap_years', text: 'The gap years, Abraham tells anyone who asks, were mostly ordinary: tents moved, herds grew, arguments with Lot about pasture, a nephew rescued at enormous military odds, and a wife who laughed in a tent and was asked why, and answered honestly, and was asked a second time by a Man who already knew.' },
    choices: [
      {
        text: 'Ask what happens to boasting, if the whole thing is credited',
        description: 'He brings up boasting himself. He has a reason.',
        effects: { faith: 12, wisdom: 12, compassion: 8 },
        nextScene: 3,
        setFlag: 'asked_what_happens_to_boasting',
        gift: 'wisdom',
        fruit: 'self-control',
        memoryVerse: 'Ephesians 2:8'
      },
      {
        text: 'Ask about his own ledger — the one before Damascus',
        description: 'He collected for a living. He knows what transfers are.',
        effects: { faith: 10, wisdom: 10, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_about_his_own_ledger',
        gift: 'discernment',
        fruit: 'gentleness',
        memoryVerse: 'Romans 8:1'
      }
    ]
  },
  18: {
    text: 'The city inside the walls has an economy you did not expect: the newcomers work, the elders adjudicate, and there is a rhythm to the days that is not idleness — it is the particular activity of people who have been rescued and are not yet home, which is to say, ordinary life conducted under a permanent provision.\n\nA woman draws water at the well in the middle of the day, the way people do when they do not want to be where the crowds are, and she tells you she arrived eleven years ago with a case that would not have survived a public trial. Her husband died in a harvest accident — the kind of accident the law has categories for — and the road to this gate was the longest hour of her life, and the gate was open, and has not closed since.\n\nShe says the thing the elder at the wall does not say because he has said it once already: the city does not ask you to narrate. The elders know. The rule does not require a re-telling at every meal. Grace, in this economy, has the specific shape of being permanently rescued by people who already know the file and have decided to let you draw water in the middle of the day in peace.',
      setting: 'A well at mid-day. A woman eleven years rescued. An economy of permanent provision that nobody calls remarkable because everybody in it needed it.',
      choices: [
        {
          text: 'Ask what she does with the mornings now',
          description: 'Rescued people have to fill actual days. The doctrine has to survive contact with a Tuesday.',
          effects: { faith: 10, wisdom: 10, compassion: 12 },
          nextScene: 3,
          setFlag: 'asked_about_rescued_mornings',
          gift: 'mercy',
          fruit: 'patience',
          memoryVerse: 'Hebrews 6:19'
        },
        {
          text: 'Ask whether the avenger ever came to the gate anyway',
          description: 'The rule says he cannot enter. People test rules. Ask what happened when someone did.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_about_gate_tests',
          gift: 'discernment',
          fruit: 'peace',
          memoryVerse: 'Proverbs 18:10'
        }
      ]
  },
  19: {
    text: 'The school has a roll call, and the Teacher reads it in the mornings, and the names on it are the ordinary ones: the man whose stove failed and who snapped at his wife, the woman whose road has been bad for nine months running and who keeps showing up anyway, the teenager who renounced something on Monday and re-negotiated it by Thursday, and you.\n\nNone of them are being graded on improvement-speed. All of them are being graded on attendance, which is what grace does to a curriculum — it lowers the bar to the only requirement that was ever actually required, which is: keep coming back. The gymnasium has never once thrown out a member for a bad Tuesday, and the Teacher has said so in as many words, in a verse everybody quotes at funerals and nobody believes on a Thursday: He who began a good work in you will bring it to completion.\n\nThe lesson continues. The stove fails again. The road is still bad. Renounce, add, present tense. Attendance.',
    setting: 'A roll call with ordinary names on it. A curriculum that requires attendance above improvement-speed. A Teacher who has said so in as many words.',
    speaker: 'The Teacher',
    variantIf: { flag: 'asked_what_the_road_is_for', text: 'She answers what the road is for with a sentence from the curriculum itself: the road is not the test. The road is the classroom. Every bad mile is inside the present age, under the Trainer, and the Trainer has never once promised the road would get easier — only that the walking would be accompanied, and that the walking is the point.' },
    choices: [
      {
        text: 'Ask what happens to the members who stop attending',
        description: 'The gymnasium has a retention question. She has an answer, and it is not the one people fear.',
        effects: { faith: 12, wisdom: 12, compassion: 12 },
        nextScene: 3,
        setFlag: 'asked_about_those_who_stop',
        gift: 'exhortation',
        fruit: 'faithfulness',
        memoryVerse: 'Philippians 1:6'
      },
      {
        text: 'Ask to see the curriculum for the next year',
        description: 'She teaches mornings and asks in threes. Presumably she also plans ahead.',
        effects: { faith: 10, wisdom: 12, compassion: 10 },
        nextScene: 3,
        setFlag: 'asked_for_the_year_plan',
        gift: 'teaching',
        fruit: 'self-control',
        memoryVerse: 'Colossians 3:17'
      }
    ]
  },
  20: {
    text: 'You stop for water at a stream that runs down from the valley walls, and an old shepherd is there with his flock, and he tells you the thing every shepherd knows and no sermon has ever managed to say properly: the valley of the shadow is not a place sheep go to die. It is a place sheep go through, twice a year, between pastures, and the shadow is deep because the walls are high, and the walls are high because the route is the only route, and the route exists because the pastures on either end are worth the shadow.\n\nHe says the shadow is the exact word, too. Not the valley of death — the valley of the shadow of death. A shadow cannot touch you. It is cast by something, the shape of it is real, and it lies across the ground exactly where the ground is, but it has no substance and it has no hands, and a sheep that walks through a shadow arrives on the other side with the same wool it went in with.\n\nThen he says the other thing, which is the thing that gets people through it: the sheep go through in a group, and the Shepherd walks inside the shadow with them, and He has walked it enough times that He does not flinch at the dark, and He makes the sounds they need to hear to keep walking, and those sounds are the rod and the staff, and they comfort.',
      setting: 'A stream below high walls. An old shepherd describing shadows accurately, and the sounds a Shepherd makes in the dark to keep a flock walking.',
      speaker: 'The Old Shepherd',
      variantIf: { flag: 'asked_about_being_made_to_lie_down', text: 'About being made to lie down: the old shepherd says it plainly — a sheep that will not lie down will not chew its cud, and a sheep that will not chew its cud will not digest anything, and a sheep that digests nothing will not make it through the winter. Making it lie down is not punishment. It is the only way the food inside the sheep becomes nourishment instead of transit.' },
      choices: [
        {
          text: 'Ask about the sounds He makes in the dark',
          description: 'Rod and staff comfort — but shepherds also use their voice. Ask about the voice.',
          effects: { faith: 12, wisdom: 10, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_about_the_voice_in_the_dark',
          gift: 'worship',
          fruit: 'peace',
          memoryVerse: 'Psalm 23:1'
        },
        {
          text: 'Ask what the pastures on either end are worth',
          description: 'He said the route exists because the pastures are worth the shadow. Press him on worth.',
          effects: { faith: 10, wisdom: 12, compassion: 10 },
          nextScene: 3,
          setFlag: 'asked_what_the_pastures_are_worth',
          gift: 'wisdom',
          fruit: 'peace',
          memoryVerse: 'Psalm 23:1'
        }
      ]
  },
  21: {
    text: 'The commission does not say go and make converts. It says go and make disciples, and the difference between those two verbs is the difference between a campaign and a household: converts are produced in a moment; disciples are produced over years, in villages, by people who know their names.\n\nYou walk the shore road below the mountain and count the villages: eleven between the place He called the first fishermen and the place He said the last words. Every one of them has a house that could hold thirty people with the furniture pushed back. Every one of them has someone whose ledger the town knows, and someone who visits the sick four mornings a week, and someone who will not come inside a building with a cross on it but will sit at a well at mid-day and talk for an hour.\n\nThat is the field. The harvest is white. The workers are few, not because there is nobody willing but because almost nobody has been told the job is Tuesdays — that the nations are made of villages, and the villages are made of people whose names you already know, and the whole commission fits in a life.',
      setting: 'A shore road with eleven villages on it, each one with a room that could hold thirty people if the furniture moved and somebody told the truth.',
      speaker: 'Jesus',
      variantIf: { flag: 'went_to_your_own_village', text: 'You went to your own village, and the ledger was still there, and the town still knew what you did — and one person at the well listened anyway, for an hour, and asked a follow-up question, which is the first thing that has happened in that village in a long time that looked like a harvest.' },
      choices: [
        {
          text: 'Start with the village whose name you know best',
          description: 'The one with your ledger in it. The commission began with fishermen who could not finish a sentence.',
          effects: { faith: 14, wisdom: 10, compassion: 12 },
          nextScene: 3,
          setFlag: 'started_with_your_own_village',
          gift: 'evangelism',
          fruit: 'faithfulness',
          memoryVerse: 'Matthew 28:19'
        },
        {
          text: 'Walk the shore road and count the rooms that could hold thirty',
          description: 'Eleven villages. Eleven possible rooms with furniture pushed back. The arithmetic of the commission.',
          effects: { faith: 12, wisdom: 12, compassion: 12 },
          nextScene: 3,
          setFlag: 'counted_the_rooms',
          gift: 'leadership',
          fruit: 'goodness',
          memoryVerse: 'Matthew 28:19'
        }
      ]
  },
  22: {
    text: 'The house church has a problem and it is the problem every body has: one part is working harder than it can sustain, and the other parts have not been told they are parts.\n\nPaul addresses it in the letter being read tonight, and he does it with anatomy again — the foot cannot say, because it is not the hand, it does not belong to the body. Of course it belongs. The question is never belonging; belonging was settled when the body was assembled. The question is function, and function in a body is not a rank — it is a location, and every location has dignity in it because the body it belongs to is the body of Christ and not a committee.\n\nA woman in the corner has been copying letters by hand for three years, which is how the gospel has been reaching the villages Paul cannot enter. She has never once been asked to speak in the assembly. She has never once been listed in anyone\'s account of the gifts present in this room. Paul, when he finishes reading, walks over to where she is sitting and says, in front of everyone: the hand that writes is the hand of Christ in this church, and tonight the assembly owes her the honour due to a member the body cannot function without.',
      setting: 'A problem every body has: one part overworked, other parts not yet told they are parts. A letter that fixes it with anatomy, read out loud, in public.',
      speaker: 'Paul',
      variantIf: { flag: 'asked_who_the_hand_is_tonight', text: 'You asked who the hand is tonight, and the room named three people before Paul finished pointing. That is what a letter like this does when it is read in a room that knows each other: the naming starts immediately, and nobody needs a facilitator.' },
      choices: [
        {
          text: 'Honour the woman who copies the letters',
          description: 'Three years of a hand nobody listed. The body cannot function without her and has never said so.',
          effects: { faith: 12, wisdom: 10, compassion: 14 },
          nextScene: 3,
          setFlag: 'honoured_the_copyist',
          gift: 'exhortation',
          fruit: 'kindness',
          memoryVerse: '1 Corinthians 12:12'
        },
        {
          text: 'Ask Paul what to do about the part that is overworking',
          description: 'The foot that carries all the chairs. The hand that visits every sick person. Bodies have failure modes.',
          effects: { faith: 10, wisdom: 12, compassion: 12 },
          nextScene: 3,
          setFlag: 'asked_about_overwork',
          gift: 'wisdom',
          fruit: 'self-control',
          memoryVerse: 'Colossians 3:23'
        }
      ]
  }
};

const finalChapters = { 16: ch16, 17: ch17, 18: ch18, 19: ch19, 20: ch20, 21: ch21, 22: ch22 };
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
