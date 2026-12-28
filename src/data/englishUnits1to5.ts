import { LessonData } from '../types';

export const PB_PDF_URL = `${import.meta.env.BASE_URL}assets/aistudio/en_PB_g-8_6ef4b4b2.pdf`;
export const WB_PDF_URL = `${import.meta.env.BASE_URL}assets/aistudio/english_WB_g-8_06881848.pdf`;

const IMG_COMMUNITY = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_community_1798097466737.jpg`;
const IMG_WINGS = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_wings_1798097467274.jpg`;
const IMG_NATURE = `${import.meta.env.BASE_URL}src/assets/images/lesson_english_nature_1798097467375.jpg`;

export const ENGLISH_UNITS_1_TO_5: LessonData[] = [
  // =========================================================
  // UNIT 1: PLAN THE WORK WORK THE PLAN
  // =========================================================
  {
    id: 'eng-u1-plan-work',
    subjectId: 'english',
    term: 'Term 1',
    unitNumber: 1,
    pageRange: 'PB pp. 1–11 · WB pp. 1–7',
    pbPdfUrl: PB_PDF_URL,
    pbPdfPage: 15,
    wbPdfUrl: WB_PDF_URL,
    wbPdfPage: 11,
    title: 'Plan the Work, Work the Plan',
    titleSi: 'වැඩේ සැලසුම් කරන්න — සැලසුම ක්‍රියාත්මක කරන්න',
    overview:
      'Complete official Unit 1 covering English Camp planning dialogue, Reflexive Pronouns (object & emphasis), Science Society motto, scout packing list, Countable Nouns plurals, Robert Frost’s poem "A Time to Talk", Amitha’s pen-friend letter, weekly plan tables, and /pl/ vs /pr/ pronunciation.',
    overviewSi:
      'Grade 8 English පොතේ Unit 1 සම්පූර්ණ පාඩම! English Camp සැලසුම් dialogue එක, Reflexive Pronouns (myself/yourself/himself/herself/itself/ourselves/themselves), Countable Nouns බහුවචන, "A Time to Talk" කවිය, පෑන් මිතුරු ලිපිය, සහ Workbook එකේ /pl/ සහ /pr/ වචන තෝරන exercises සේරම එකට මෙතැන තියෙනවා Sachee!',
    image: IMG_COMMUNITY,
    sections: [
      {
        title: 'Dialogue: Planning the English Camp (At Saranga’s House)',
        type: 'dialogue',
        pageRef: 'PB p. 1–2',
        contentEn:
          'Saranga, Amitha, Rajeshwari, and Milan meet at Saranga’s house to organize the School English Camp. Saranga’s Aunty warmly offers refreshments.\nResponsibilities assigned:\n• Jude — sounds\n• Ruvin & Meena — decorations\n• Art teacher — invitation card for the Chief Guest\n• English teacher — games\n• Amitha’s mother — costumes',
        explanationSi:
          'Saranga ගේ ගෙදරට යාළුවෝ ටික එකතු වෙලා English Camp එක plan කරනවා. හැමෝටම වෙන වෙනම වැඩ බෙදා දෙන නිසා (sounds = Jude, decorations = Ruvin & Meena, invitation = Art teacher, games = English teacher, costumes = Amitha’s mother) වැඩේ ලේසියෙන් සාර්ථක වෙනවා.',
      },
      {
        title: 'Learning Point: Reflexive Pronouns',
        type: 'grammar',
        pageRef: 'PB pp. 3–4',
        contentEn:
          'Subject Pronoun → Reflexive Pronoun\n• I → myself\n• You (singular) → yourself  |  You (plural) → yourselves\n• He → himself\n• She → herself\n• It → itself\n• We → ourselves\n• They → themselves\n\nTwo Uses:\n1. As an object (same person does and receives the action): I hurt myself. / She looked at herself in the mirror.\n2. For emphasis (highlighting who did it): The principal himself praised the team. / I prepared this meal myself.',
        explanationSi:
          'Reflexive Pronouns පාවිච්චි කරන ක්‍රම 2ක් තියෙනවා: (1) ක්‍රියාව කරන කෙනාම එහි ප්‍රතිඵලයත් ලබන විට ("I cut myself" — මම මගේ අත කපාගත්තා). (2) අවධාරණය කරන්න ("I did it myself" — මමමයි මේක කළේ!). ඒකවචන නම් -self, බහුවචන නම් -selves!',
      },
      {
        title: 'Dialogue: Science Society Planning & Motto',
        type: 'dialogue',
        pageRef: 'PB p. 5',
        contentEn:
          'Saranga and Ravi talk at the Science Society meeting. Their inspiring motto is: "Plan the work, work the plan."\nKey wisdom quote from the lesson: "Time spent for planning is an investment."',
        explanationSi:
          '"Plan the work, work the plan" කියන්නේ වැඩේ හරියට සැලසුම් කරලා ඒ සැලසුම අනුව ක්‍රියාත්මක වෙන්න කියන එකයි. සැලසුම් කරන්න වැය කරන කාලය අනාගතයට කරන ආයෝජනයක් (investment)!',
      },
      {
        title: 'Learning Point: Countable Nouns (Count Nouns) — Plural Form',
        type: 'grammar',
        pageRef: 'PB p. 8',
        contentEn:
          'Countable nouns can be counted (1, 2, 3...) and have singular and plural forms:\n• Add -s: a book → books, a cup → cups, a boot → boots, a uniform → uniforms, a vase → vases\n• Add -es (ending in -s, -sh, -ch, -x, -o): a bus → buses, a mango → mangoes, a toothbrush → toothbrushes, a compass → compasses, a torch → torches, a tomato → tomatoes, a box → boxes\n• Note on "cloth" vs "clothes": a cloth → cloths (pieces of fabric); clothes (garments we wear).',
        explanationSi:
          'ගණන් කරන්න පුළුවන් නාම පද (Countable Nouns) බහුවචන කරනකොට සාමාන්‍යයෙන් -s දානවා. අගට -s, -sh, -ch, -x, -o තියෙනවා නම් -es දානවා (bus → buses, torch → torches, box → boxes, tomato → tomatoes).',
      },
      {
        title: 'Poem: "A Time to Talk" by Robert Frost',
        type: 'poem',
        pageRef: 'PB p. 9',
        contentEn:
          'When a friend calls to me from the road\nAnd slows his horse to a meaning walk,\nI don’t stand still and look around\nOn all the hills I haven’t hoed,\nAnd shout from where I am, What is it?\nNo, not as there is a time to talk.\nI thrust my hoe in the mellow ground,\nBlade-end up and five feet tall,\nAnd plod: I go up to the stone wall\nFor a friendly visit.',
        explanationSi:
          'මේ Robert Frost ගේ ලස්සන කවියේ තේරුම: කොච්චර වැඩ තිබුණත් (hills I haven’t hoed), යාළුවෙක් පාරේ ඉඳලා කතා කරනකොට තමන්ගේ වැඩේ පැත්තකින් තියලා ගල් තාප්පය ළඟට ගිහින් හිතවත්ව කතා කරන්න වෙලාවක් වෙන් කරන්න ඕනෙ!',
      },
      {
        title: 'Letter: Amitha’s Pen-Friend Letter to Svetlana (Russia)',
        type: 'reading',
        pageRef: 'PB p. 10',
        contentEn:
          '5, Vijay Road,\nPuttalam.\n20th February\n\nDear Svetlana,\nAmitha writes from Sri Lanka to her Russian pen-friend Svetlana about the Nature Club’s beach clean-up programme, how they planned the work, collected litter, and kept the coast clean.',
        explanationSi:
          'ලිපියක ආකෘතිය බලන්න: දකුණු පැත්තේ ලිපිනය සහ දිනය → Dear Svetlana, → විස්තරය → Friendly closing. Puttalam ඉඳලා රුසියාවේ Svetlana ට Nature Club beach clean-up වැඩසටහන ගැන Amitha ලියනවා.',
      },
      {
        title: 'Workbook Dialogue: Rakitha & Chamitha Weekly Plan',
        type: 'dialogue',
        pageRef: 'WB p. 1',
        contentEn:
          'Rakitha: Hi Chamitha! What do you plan to do on Wednesday afternoon?\nChamitha: I plan to visit my grandmother with my parents.\nRakitha: Sounds good. On Monday morning I plan to play cricket. Would you like to join?\nChamitha: Sorry, I can’t. I plan to finish my project on Monday.\nRakitha: Ok, what about Friday afternoon? I hope to go to the library with my brother. Would you like to come with me?\nChamitha: I’d love to. I’m free on Friday afternoon.\nRakitha: Great! Do you have any other plans this week?\nChamitha: Yes I do. On Tuesday and Thursday morning I plan to do my English homework. On Monday afternoon I hope to play draughts with my brother. On Wednesday morning I have to go to the dentist. Other than these, I don’t have any other plans.',
        explanationSi:
          'Rakitha සහ Chamitha ගේ සතියේ සැලසුම් කතාව! බලන්න "I plan to...", "I hope to...", "I have to..." වගේ වාක්‍ය රටා පාවිච්චි කරලා තියෙන හැටි. Workbook Activity 02 වගුව පුරවන්න මේ dialogue එක කියවන්න.',
      },
    ],
    notes: [
      {
        heading: 'Reflexive Pronouns — Quick Table',
        pageRef: 'PB p. 3',
        contentEn:
          'I → myself | You (sg.) → yourself | You (pl.) → yourselves | He → himself | She → herself | It → itself | We → ourselves | They → themselves.',
        contentSi: 'Subject එකට ගැලපෙන Reflexive Pronoun එක හරියටම තෝරන්න! One person = -self, More than one = -selves.',
      },
      {
        heading: 'Expressing Plans & Invitations',
        pageRef: 'WB pp. 1–3',
        contentEn:
          '• "I plan to..." / "I hope to..." (your plans)\n• "I have to..." (necessary task, e.g., go to the dentist)\n• "Would you like to join?" (polite invitation)\n• "I’d love to!" / "Sorry, I can’t." (accepting / declining politely)',
        contentSi: 'සැලසුම් කියන්න "I plan to / hope to", අනිවාර්ය වැඩකට "I have to", ආරාධනා කරන්න "Would you like to...?" පාවිච්චි කරන්න.',
      },
      {
        heading: 'Pronunciation: /pl/ vs /pr/ Initial Consonant Blends',
        pageRef: 'WB pp. 4–5',
        contentEn:
          '/pl/ starts with p + l: plant, play, plump, plumber, pluck, planet, pliers, platform, pleasure, plaster, plastic, plural, place, plane, platoon, plan, plug.\n/pr/ starts with p + r: protect, prepare, proud, pronounce, pray, prize, principal, price, press, prince, princess, printer, present, priest, promise.',
        contentSi: 'මුල් අකුරු දෙකෙන්ම උච්චාරණය හරියට අල්ලගන්න! "pl" = ප්ල (play, plant, pliers). "pr" = ප්‍ර (pray, prize, printer, prince).',
      },
    ],
    activities: [
      {
        activityNumber: 'PB Act 1.1 & 1.2',
        title: 'English Camp Dialogue & Comprehension',
        pageRef: 'PB pp. 1–2',
        instruction: 'Read the dialogue at Saranga’s house and answer the 6 comprehension questions.',
        items: [
          '1. Where did the friends meet to plan the English Camp?',
          '2. Who was in charge of sounds?',
          '3. Who took responsibility for decorations?',
          '4. Who prepared the invitation card for the Chief Guest?',
          '5. Who planned the games for the camp?',
          '6. Who helped with the costumes?',
        ],
        hintSi: 'Dialogue එකේ හැම කෙනාටම දුන්නු වැඩ ටික ලැයිස්තුවකට ලියන්න.',
        modelAnswer:
          '1. At Saranga’s house.\n2. Jude.\n3. Ruvin and Meena.\n4. The Art teacher.\n5. The English teacher.\n6. Amitha’s mother.',
      },
      {
        activityNumber: 'PB Act 1.3 (A & B)',
        title: 'Reflexive Pronouns — Rearrange & Mark Emphasis',
        pageRef: 'PB p. 4',
        instruction: '(A) Rearrange words into meaningful sentences. (B) Mark ^ where reflexive pronoun can be added for emphasis.',
        items: [
          '(A1) himself / cooked / He / dinner',
          '(A2) mirror / herself / in / She / saw / the',
          '(A3) ourselves / We / enjoyed / at / party / the',
          '(A4) by / It / itself / closed / door / the',
          '(A5) painted / They / themselves / classroom / the',
          '(B) Identify where to insert ^ for emphasis: "I baked this cake (^)." / "The principal (^) congratulated us."',
        ],
        hintSi: 'Reflexive pronoun එක object එකක් විදිහට හෝ emphasis (අවධාරණය) කරන්න subject එකට පස්සෙ හෝ වාක්‍යය අගට එනවා.',
        modelAnswer:
          'A1. He cooked dinner himself.\nA2. She saw herself in the mirror.\nA3. We enjoyed ourselves at the party.\nA4. The door closed by itself.\nA5. They painted the classroom themselves.\nB. I baked this cake myself. / The principal himself congratulated us.',
      },
      {
        activityNumber: 'PB Act 1.4',
        title: 'Science Society Meeting — MCQs & Discussion',
        pageRef: 'PB p. 5',
        instruction: 'Read the dialogue between Saranga and Ravi and recall the key motto and meaning.',
        items: [
          'Motto: "Plan the work, work the plan."',
          'Quote: "Time spent for planning is an investment."',
          'Answer: Why is planning called an investment?',
          'Discuss: How do you plan your school society events?',
        ],
        hintSi: 'Investment = අනාගතයේ හොඳ ප්‍රතිඵලයක් ලබාගන්න දැන් කරන යෙදවීමක්.',
        modelAnswer:
          'Planning is called an investment because spending a little time organizing first saves time, avoids mistakes, and gives better results later.',
      },
      {
        activityNumber: 'PB Act 1.5 & 1.6',
        title: 'Scouts Packing List & Raju’s Packing Sequence',
        pageRef: 'PB pp. 6–7',
        instruction: 'Listen to Themiya & Thenuka’s scout packing list and sequence the 11 bag-packing steps.',
        items: [
          'Items mentioned: cups, mugs, soap, water, clothes, compass, uniforms, toothbrushes, washing powder, combs, flip-flops, mirror, toothpaste, money, mobile phone, torch, caps, boots.',
          'Sequence Task: Arrange heavy items at the bottom, rolled clothes in the middle, and quick-access items (torch, water bottle, compass) in outer pockets.',
        ],
        hintSi: 'බර දේවල් යටට, ඇඳුම් රෝල් කරලා මැදට, ඉක්මනින් ඕන දේවල් (torch, water) එළියේ සාක්කු වලට!',
        modelAnswer:
          'Put sleeping gear/heavy items at the bottom, roll clothes tightly to save space, keep toiletries in a waterproof pouch, and place torch, compass, and water bottle where you can reach them quickly.',
      },
      {
        activityNumber: 'PB Act 1.7',
        title: 'Plural Forms of 10 Countable Nouns',
        pageRef: 'PB p. 8',
        instruction: 'Write the plural form of each noun.',
        items: ['cup, cloth, toothbrush, compass, torch, boot, uniform, tomato, box, vase'],
        hintSi: '-sh, -ch, -s, -x, -o අගට එන වචන වලට -es එකතු කරන්න!',
        modelAnswer:
          'cups, cloths, toothbrushes, compasses, torches, boots, uniforms, tomatoes, boxes, vases',
      },
      {
        activityNumber: 'PB Act 1.8',
        title: 'Poem "A Time to Talk" — Fill-in-the-Blanks',
        pageRef: 'PB p. 9',
        instruction: 'Complete the summary blanks about Robert Frost’s poem and draw the scene.',
        items: [
          '1. The poem has ______ lines.',
          '2. The poet says there is always a time to ______.',
          '3. He stops his farm work for a friendly ______.',
          '4. Even though he is ______, he welcomes his friend.',
          '5. The poet was ______ the hills before his friend arrived.',
        ],
        hintSi: 'වචන: 10, talk, visit/help, busy, hoeing.',
        modelAnswer: '1. 10 (ten)\n2. talk\n3. visit (or help)\n4. busy\n5. hoeing',
      },
      {
        activityNumber: 'PB Act 1.9',
        title: 'Reply to Amitha’s Pen-Friend Letter',
        pageRef: 'PB p. 10–11',
        instruction: 'Answer 5 questions on Amitha’s letter to Svetlana and write a friendly reply letter.',
        items: [
          '1. Who wrote the letter? (Amitha)',
          '2. Where does she live? (5, Vijay Road, Puttalam)',
          '3. When was it written? (20th February)',
          '4. Where does Svetlana live? (Russia)',
          '5. What club activity did Amitha describe? (Nature Club beach clean-up)',
        ],
        hintSi: 'Reply letter එකේ ඔයාගේ පාසලේ සංවිධානය කළ පරිසර වැඩසටහනක් ගැන ලියන්න.',
        modelAnswer:
          'Include sender address, date, "Dear Amitha,", thank her for her letter, describe one planned school event, and close warmly with "With love," + your name.',
      },
    ],
    workbookActivities: [
      {
        activityNumber: 'WB Act 01 & 02',
        title: 'Chamitha’s Weekly Grid & Kevin’s Weekly Plan',
        pageRef: 'WB pp. 1–2',
        instruction: 'Read Rakitha & Chamitha’s dialogue to fill Chamitha’s weekly grid, then answer 6 questions on Kevin’s plan table.',
        items: [
          'Chamitha Mon AM: Finish project | Mon PM: Play draughts with brother',
          'Tue AM & Thu AM: English homework | Wed AM: Dentist | Wed PM: Visit grandmother | Fri PM: Library with brother',
          'Kevin Q1: What are Kevin’s plans for Monday?',
          'Kevin Q2: When is Kevin visiting his grandmother?',
          'Kevin Q3: Where is Kevin going on Thursday morning?',
          'Kevin Q4: How is Kevin going to spend Friday morning?',
          'Kevin Q5: Tell us about your plans for tomorrow.',
          'Kevin Q6: What are your plans for the weekend?',
        ],
        hintSi: 'Table එකේ Morning/Afternoon rows හරියට බලලා සම්පූර්ණ වාක්‍යයෙන් උත්තර ලියන්න.',
        modelAnswer:
          'Q1: Play badminton in the morning and study Maths in the afternoon.\nQ2: Wednesday afternoon.\nQ3: To the library.\nQ4: He is going to finish the Science project.\nQ5 & Q6: (Personal answer using "I plan to..." / "I am going to...").',
      },
      {
        activityNumber: 'WB Act 03',
        title: 'Weekend Book Exhibition Dialogue Completion',
        pageRef: 'WB p. 3',
        instruction: 'Complete Yalini, Nipuna, Pavith, and Deshan’s dialogue using the 5 box phrases.',
        items: [
          'Box phrases: they’ll like it too | mother will join us too | Saturday morning is better | about going to the book exhibition | We can have breakfast',
          'Pavith: How ______?',
          'Deshan: Yes, ______ Where shall we meet?',
          'Nipuna: Good idea again. My ______',
          'Deshan: When should we meet? I think ______',
          'Yalini: ______ at my place before we leave.',
        ],
        hintSi: 'සංවාදයේ අර්ථය සහ විරාම ලකුණු (? / .) බලලා වාක්‍ය ඛණ්ඩය දාන්න.',
        modelAnswer:
          '1. about going to the book exhibition\n2. they’ll like it too.\n3. mother will join us too.\n4. Saturday morning is better.\n5. We can have breakfast',
      },
      {
        activityNumber: 'WB Act 04',
        title: '/pl/ vs /pr/ Word Sorting & 10 Picture Labels',
        pageRef: 'WB pp. 4–5',
        instruction: 'Read all 32 words aloud, sort into /pl/ and /pr/, then label pictures a–j.',
        items: [
          '32 words: Plant, Play, Plump, Protect, Plumber, Prepare, Pluck, Planet, Pliers, Platform, Proud, Pleasure, Plaster, Plastic, Pronounce, Plural, Pray, Place, Prize, Principal, Price, Press, Prince, Plane, Princess, Printer, Platoon, Present, Priest, Plan, Promise, Plug.',
          'Picture labels (p. 5): a. printer, b. planet, c. princess, d. plant, e. present, f. pliers, g. pray, h. play, i. plug, j. priest.',
        ],
        hintSi: 'p. 5 රූප 10ට ගැලපෙන වචන Word list එකෙන්ම හොයන්න!',
        modelAnswer:
          'a. printer  b. planet  c. princess  d. plant  e. present  f. pliers  g. pray  h. play  i. plug  j. priest',
      },
      {
        activityNumber: 'WB Act 05',
        title: 'Listening — Radio Programme & Morning Planning Tips',
        pageRef: 'WB pp. 6–7',
        instruction: 'Complete the FM radio info card, answer 4 MCQs, and share how you plan your day.',
        items: [
          '1. The key to a successful day is... (plan everything the previous night / write down plan)',
          '2. Clothes should be arranged the day before mainly because... (a. might need ironing / b. torn / c. difficult in a hurry)',
          '3. A written piece of paper at hand reminds... (things forgotten and plan of the day)',
          '4. Start the day early leaving a margin to... (avoid delays that are likely to happen)',
        ],
        hintSi: 'කලින් දවසේ රෑ ඇඳුම් ලෑස්ති කරගන්න, ලියාගත්තු සැලසුමක් ළඟ තියාගන්න, කලින් නැගිටින්න.',
        modelAnswer: '1. plan everything the previous night\n2. (a) they might need to be ironed (verify with teacher audio)\n3. (c) things that can be forgotten and the plan of the day.\n4. (a) avoid delays that are likely to happen',
      },
    ],
    fillBlanks: [
      {
        id: 'u1-fb-reflexive',
        title: 'Reflexive Pronouns Practice',
        source: 'PB pp. 3–4',
        instruction: 'Type or tap the right reflexive pronoun for each blank.',
        wordBank: ['myself', 'yourself', 'himself', 'herself', 'itself', 'ourselves', 'themselves'],
        items: [
          { prompt: 'I prepared the study chart by ______.', answer: 'myself', hintSi: 'I → myself' },
          { prompt: 'Saranga organized the microphones ______.', answer: 'himself', hintSi: 'Saranga (he) → himself' },
          { prompt: 'Amitha looked at ______ in the mirror.', answer: 'herself', hintSi: 'Amitha (she) → herself' },
          { prompt: 'The automatic door closed by ______.', answer: 'itself', hintSi: 'door (it) → itself' },
          { prompt: 'We enjoyed ______ at the English Camp.', answer: 'ourselves', hintSi: 'We → ourselves' },
          { prompt: 'They painted the decorations ______.', answer: 'themselves', hintSi: 'They → themselves' },
          { prompt: 'Did you pack your school bag ______, Sachee?', answer: 'yourself', hintSi: 'You (one person) → yourself' },
        ],
      },
      {
        id: 'u1-fb-wb3',
        title: 'WB Act 03: Book Exhibition Dialogue',
        source: 'WB p. 3',
        instruction: 'Complete the dialogue using the exact phrases from the Workbook box.',
        wordBank: [
          'about going to the book exhibition',
          'they’ll like it too',
          'mother will join us too',
          'Saturday morning is better',
          'We can have breakfast',
        ],
        items: [
          { prompt: 'Pavith: How ______?', answer: 'about going to the book exhibition', hintSi: 'යෝජනාවක් අහන්න: How about...?' },
          { prompt: 'Deshan: Yes, ______. Where shall we meet?', answer: 'they’ll like it too', alternatives: ["they'll like it too"], hintSi: 'Rajeshwari සහ එයාගේ මල්ලිත් කැමති වෙයි.' },
          { prompt: 'Nipuna: Good idea again. My ______.', answer: 'mother will join us too', hintSi: 'My... අම්මත් එනවා කියන එක.' },
          { prompt: 'Deshan: When should we meet? I think ______.', answer: 'Saturday morning is better', hintSi: 'කවදද හමුවෙන්නේ?' },
          { prompt: 'Yalini: ______ at my place before we leave.', answer: 'We can have breakfast', hintSi: 'යන්න කලින් උදේ කෑම ගන්න පුළුවන්.' },
        ],
      },
      {
        id: 'u1-fb-plurals',
        title: 'PB Act 1.7: Countable Noun Plurals',
        source: 'PB p. 8',
        instruction: 'Write the plural form of each noun.',
        items: [
          { prompt: 'one toothbrush → two ______', answer: 'toothbrushes', hintSi: '-sh → +es' },
          { prompt: 'one compass → two ______', answer: 'compasses', hintSi: '-ss → +es' },
          { prompt: 'one torch → three ______', answer: 'torches', hintSi: '-ch → +es' },
          { prompt: 'one tomato → five ______', answer: 'tomatoes', hintSi: '-o → +es' },
          { prompt: 'one box → four ______', answer: 'boxes', hintSi: '-x → +es' },
          { prompt: 'one uniform → ten ______', answer: 'uniforms', hintSi: 'just +s' },
        ],
      },
    ],
    trueFalseItems: [
      { statement: 'Chamitha is free on Monday morning to play cricket with Rakitha.', answer: false, explanationSi: 'වැරදියි! Chamitha ට සඳුදා උදේ project එක ඉවර කරන්න තියෙනවා.', source: 'WB p. 1' },
      { statement: 'Chamitha has to go to the dentist on Wednesday morning.', answer: true, explanationSi: 'නිවැරදියි! "On Wednesday morning I have to go to the dentist."', source: 'WB p. 1' },
      { statement: 'Kevin plans to finish his Science project on Friday morning.', answer: true, explanationSi: 'නිවැරදියි! WB p. 2 table එකේ Friday Morning = Finish the Science project.', source: 'WB p. 2' },
      { statement: 'Kevin is visiting his grandmother on Friday afternoon.', answer: false, explanationSi: 'වැරදියි! එයා ආච්චි බලන්න යන්නේ Wednesday afternoon.', source: 'WB p. 2' },
      { statement: 'In Robert Frost’s poem, the speaker ignores his friend because he is busy hoeing.', answer: false, explanationSi: 'වැරදියි! එයා වැඩේ නවත්තලා ගල් තාප්පය ළඟට ගිහින් යාළුවා එක්ක කතා කරනවා.', source: 'PB p. 9' },
    ],
    matchingExercises: [
      {
        id: 'u1-match-pronouns',
        title: 'Match Subject → Reflexive Pronoun',
        source: 'PB p. 3',
        instruction: 'Tap a subject pronoun on the left, then tap its matching reflexive pronoun on the right.',
        pairs: [
          { left: 'I', right: 'myself' },
          { left: 'You (one person)', right: 'yourself' },
          { left: 'He', right: 'himself' },
          { left: 'She', right: 'herself' },
          { left: 'We', right: 'ourselves' },
          { left: 'They', right: 'themselves' },
        ],
      },
      {
        id: 'u1-match-camp',
        title: 'Who Did What? (English Camp Team)',
        source: 'PB p. 1',
        instruction: 'Match each person to their assigned task.',
        pairs: [
          { left: 'Jude', right: 'Sounds' },
          { left: 'Ruvin & Meena', right: 'Decorations' },
          { left: 'Art teacher', right: 'Invitation card' },
          { left: 'English teacher', right: 'Games' },
          { left: 'Amitha’s mother', right: 'Costumes' },
        ],
      },
    ],
    wordSorts: [
      {
        id: 'u1-sort-pl-pr',
        title: 'WB Act 04: Sort /pl/ and /pr/ Words',
        source: 'WB p. 4',
        instruction: 'Tap a word and place it in the /pl/ or /pr/ column!',
        categories: ['/pl/', '/pr/'],
        items: [
          { word: 'Plant', category: '/pl/' },
          { word: 'Protect', category: '/pr/' },
          { word: 'Plumber', category: '/pl/' },
          { word: 'Prepare', category: '/pr/' },
          { word: 'Planet', category: '/pl/' },
          { word: 'Proud', category: '/pr/' },
          { word: 'Pliers', category: '/pl/' },
          { word: 'Printer', category: '/pr/' },
          { word: 'Platform', category: '/pl/' },
          { word: 'Princess', category: '/pr/' },
          { word: 'Pleasure', category: '/pl/' },
          { word: 'Promise', category: '/pr/' },
          { word: 'Plug', category: '/pl/' },
          { word: 'Priest', category: '/pr/' },
          { word: 'Platoon', category: '/pl/' },
          { word: 'Principal', category: '/pr/' },
        ],
      },
    ],
    writingPrompts: [
      {
        title: 'Trace: Reflexive Pronoun',
        targetText: 'myself',
        instruction: 'Write "myself" neatly on the notebook lines with your finger.',
        instructionSi: 'රූල් උඩ "myself" අකුරු ලස්සනට ලියන්න — AI Teacher check කරයි!',
        source: 'PB p. 3',
      },
      {
        title: 'Write Unit 1 Motto',
        targetText: 'Plan the work',
        instruction: 'Write "Plan the work" clearly across the canvas.',
        instructionSi: 'Capital P එක ලොකුවට දාලා "Plan the work" ලියන්න.',
        source: 'PB p. 5',
      },
      {
        title: 'Spelling Practice: /pr/ & /pl/',
        targetText: 'principal',
        instruction: 'Practice writing the tricky spelling word "principal".',
        instructionSi: 'principal (විදුහල්පති) අකුරු වැරදෙන්නේ නැතුව ලියලා පුරුදු වෙන්න.',
        source: 'WB p. 4',
      },
    ],
    vocabulary: [
      { word: 'investment', meaningSi: 'ආයෝජනය', example: 'Time spent for planning is an investment.' },
      { word: 'responsibility', meaningSi: 'වගකීම', example: 'Jude took responsibility for sounds.' },
      { word: 'refreshments', meaningSi: 'සංග්‍රහ / පාන වර්ග', example: 'Saranga’s aunty offered refreshments.' },
      { word: 'decorations', meaningSi: 'සැරසිලි', example: 'Ruvin and Meena made colourful decorations.' },
      { word: 'costumes', meaningSi: 'වේදිකා ඇඳුම්', example: 'Amitha’s mother sewed the costumes.' },
      { word: 'compass', meaningSi: 'මාලිමාව', example: 'The scouts packed a compass for direction.' },
      { word: 'flip-flops', meaningSi: 'රබර් සෙරෙප්පු', example: 'Bring flip-flops for the camp.' },
      { word: 'hoeing', meaningSi: 'උදැල්ලෙන් පොළොව කොටමින්', example: 'The poet was hoeing the hills.' },
      { word: 'mellow', meaningSi: 'මෘදු / සාරවත්', example: 'He thrust his hoe in the mellow ground.' },
      { word: 'draughts', meaningSi: 'ඩ්‍රාෆ්ට්ස් ක්‍රීඩාව', example: 'Chamitha plans to play draughts with his brother.' },
      { word: 'dentist', meaningSi: 'දන්ත වෛද්‍යවරයා', example: 'I have to go to the dentist on Wednesday.' },
      { word: 'exhibition', meaningSi: 'ප්‍රදර්ශනය', example: 'Let’s go to the book exhibition on Saturday.' },
      { word: 'plumber', meaningSi: 'ජලනල කාර්මිකයා', example: 'The plumber repaired the leaking tap.' },
      { word: 'pliers', meaningSi: 'අඬුව', example: 'Pass me the pliers from the toolbox.' },
      { word: 'pronounce', meaningSi: 'උච්චාරණය කරනවා', example: 'Pronounce /pl/ and /pr/ words clearly.' },
    ],
    examples: [
      {
        title: 'Object vs Emphasis Reflexive Pronoun',
        problem: 'Identify the difference: (a) I hurt myself. (b) I baked the cake myself.',
        solutionSteps: '(a) "myself" receives the action (object). (b) "myself" emphasizes that I — not anyone else — baked it.',
        explanationSi: '(a) එකේ තුවාල වුණේ මටමයි (object). (b) එකේ වෙන කවුරුත් නෙවෙයි, මමමයි හැදුවේ කියලා stress කරනවා!',
      },
      {
        title: 'Plural Rule (-es vs -s)',
        problem: 'Make plural: torch, compass, cup, tomato, box.',
        solutionSteps: 'torch→torches (-ch), compass→compasses (-ss), cup→cups (+s), tomato→tomatoes (-o), box→boxes (-x).',
        explanationSi: '-ch, -sh, -s, -x, -o අගට එන වචන වලට -es එකතු කරන්න!',
      },
      {
        title: 'Reading a Weekly Plan Grid (WB p. 2)',
        problem: 'Question: Where is Kevin going on Thursday morning?',
        solutionSteps: 'Look across row "Morning" and column "Thursday" → "Go to the library". Answer: He is going to the library.',
        explanationSi: 'Table එකේ row (Morning) සහ column (Thursday) හමුවෙන තැන තමයි උත්තරේ!',
      },
    ],
    homework: [
      {
        task: 'Write your own weekly plan table (Monday–Friday, Morning & Afternoon) like Chamitha & Kevin.',
        hintSi: 'I plan to / I hope to / I have to පාවිච්චි කරලා වාක්‍ය 5කුත් ලියන්න.',
        modelAnswer: 'Monday AM: Go to school | PM: Revise English Unit 1.\nTuesday AM: School | PM: Play cricket.\nWednesday PM: Complete Maths homework.',
      },
      {
        task: 'Write 5 sentences using reflexive pronouns (myself, yourself, himself, herself, themselves).',
        hintSi: 'එකක්වත් අමතක නොකර හැම එකෙන්ම එක වාක්‍යය ගානේ ලියන්න.',
        modelAnswer: '1. I tidied my room myself.\n2. Be careful not to hurt yourself.\n3. He cooked lunch himself.\n4. She made the card herself.\n5. They cleaned the hall themselves.',
      },
    ],
    mcqs: [
      { id: 'u1-q1', question: 'We cleaned the whole classroom by ______.', options: ['himself', 'ourselves', 'ourself', 'themselves'], correctIndex: 1, topic: 'Reflexive Pronouns', explanationSi: 'We බහුවචන නිසා "ourselves".' },
      { id: 'u1-q2', question: 'What is the plural of "compass"?', options: ['compasss', 'compasses', 'compi', 'compassies'], correctIndex: 1, topic: 'Countable Plurals', explanationSi: '-ss අගට එන නිසා -es → compasses.' },
      { id: 'u1-q3', question: 'In the English Camp dialogue, who prepared the decorations?', options: ['Jude', 'Ruvin and Meena', 'Art teacher', 'Milan'], correctIndex: 1, topic: 'PB Act 1.1', explanationSi: 'Ruvin සහ Meena තමයි decorations කළේ.' },
      { id: 'u1-q4', question: 'Which proverb is the Science Society’s motto in Unit 1?', options: ['Time is gold', 'Plan the work, work the plan', 'Practice makes perfect', 'Look before you leap'], correctIndex: 1, topic: 'PB Act 1.4', explanationSi: 'Unit 1 මාතෘකාවත් මේකයි: "Plan the work, work the plan"!' },
      { id: 'u1-q5', question: 'Who wrote the poem "A Time to Talk"?', options: ['William Blake', 'Robert Frost', 'R. L. Stevenson', 'J. K. Rowling'], correctIndex: 1, topic: 'PB Act 1.8', explanationSi: '"A Time to Talk" ලිව්වේ Robert Frost.' },
      { id: 'u1-q6', question: 'Which word starts with the /pr/ sound?', options: ['Pliers', 'Plumber', 'Principal', 'Planet'], correctIndex: 2, topic: 'WB Act 04 /pl/ vs /pr/', explanationSi: 'Principal = /pr/ ශබ්දය. අනිත් 3ම /pl/!' },
      { id: 'u1-q7', question: 'According to WB p. 1, where is Chamitha going on Wednesday morning?', options: ['Library', 'Dentist', 'Cricket ground', 'Grandmother’s house'], correctIndex: 1, topic: 'WB Act 01–02', explanationSi: 'බදාදා උදේ Dentist, බදාදා හවස ආච්චි බලන්න.' },
      { id: 'u1-q8', question: 'The cat dried ______ near the warm stove.', options: ['himself', 'herself', 'itself', 'themselves'], correctIndex: 2, topic: 'Reflexive Pronouns', explanationSi: 'සතෙක් / දෙයක් (it) → itself.' },
    ],
    readingPassage:
      'When a friend calls to me from the road and slows his horse to a meaning walk, I don’t stand still and look around on all the hills I haven’t hoed. I thrust my hoe in the mellow ground, blade-end up and five feet tall, and go up to the stone wall for a friendly visit.',
    speakingPrompt:
      'Tell a friend your plans for this week using "I plan to...", "I hope to...", and "I have to..." like Rakitha and Chamitha.',
    practicalTask: {
      title: 'Pen-Friend Reply Letter',
      prompt: 'Write a short letter to a pen-friend describing a school event you planned with your classmates. Use at least one reflexive pronoun (e.g., ourselves, myself).',
      instructionSi: 'ඔයාගේ ලිපිනය, දිනය, Dear ___, event එකේ විස්තර, සහ reflexive pronoun එකක් දාලා ලිපිය ලියන්න.',
      checklist: ['Address & Date', 'Greeting & Closing', 'Team responsibilities', 'One reflexive pronoun'],
    },
  },

  // =========================================================
  // UNIT 2: WINGED FRIENDS
  // =========================================================
  {
    id: 'eng-u2-wings',
    subjectId: 'english',
    term: 'Term 1',
    unitNumber: 2,
    pageRange: 'PB pp. 12–22 · WB pp. 8–15',
    pbPdfUrl: PB_PDF_URL,
    pbPdfPage: 26,
    wbPdfUrl: WB_PDF_URL,
    wbPdfPage: 18,
    title: 'Winged Friends',
    titleSi: 'පියාපත් ඇති මිතුරන් — කුරුල්ලන්ගේ ලෝකය',
    overview:
      'Complete official Unit 2: Jeewaka & Yasith bird dialogue, 6 Flightless Birds, Peacock & Fox fable, Antonyms (un-, im-, il-, dis-, in-), Obligation & Advice (should / must / have to / has to), "Brainy, the painter" poem, Bird crossword, Weaver-bird & Magpie fact writing, and /br/, /bl/, /kr/, /kl/ sorting.',
    overviewSi:
      'Unit 2 සම්පූර්ණයෙන්ම! පියාඹන්න බැරි කුරුල්ලන් 6 දෙනා (Flightless Birds), Peacock & Fox කතාව, Antonyms (විරුද්ධ පද), should / must / have to වල වෙනස, Weaver-bird හා Magpie විස්තර, සහ Workbook crossword & word sort සේරම මෙතැන තියෙනවා!',
    image: IMG_WINGS,
    sections: [
      {
        title: 'Dialogue: Jeewaka & Yasith — Bird Lovers',
        type: 'dialogue',
        pageRef: 'PB p. 12',
        contentEn:
          'Jeewaka and Yasith talk about a TV programme on birds. They discuss the Kagu (a rare white crested flightless bird), Yasith’s sister’s scrapbook, the School Zoologists’ Association, and what an "ornithologist" (a scientist who studies birds) does.',
        explanationSi:
          'Ornithologist කියන්නේ කුරුල්ලන් ගැන හදාරන විද්‍යාඥයෙක්. Kagu කියන්නේ සුදු පාට හිස් මුදුනේ කෙඳි (crest) තියෙන, පියාඹන්න බැරි කුරුල්ලෙක්.',
      },
      {
        title: 'Reading: 6 Amazing Flightless Birds',
        type: 'table',
        pageRef: 'PB pp. 14–15',
        contentEn:
          '1. Fuegian Steamer Ducks — powerful wings used to paddle across water.\n2. Inaccessible Island Rail — world’s smallest flightless bird.\n3. Emperor Penguins — largest penguins, swim gracefully in Antarctica.\n4. Takahe — rare colourful New Zealand bird once thought extinct.\n5. Kiwi — nocturnal bird of New Zealand with nostrils at tip of beak.\n6. Cassowary — tall, powerful bird with a helmet-like casque on its head.',
        explanationSi:
          'ලෝකයේ පියාඹන්න බැරි විශේෂ කුරුල්ලන් 6 දෙනෙක්! Inaccessible Island Rail = කුඩාම flightless bird. Kiwi = නවසීලන්තයේ රාත්‍රී කුරුල්ලා.',
      },
      {
        title: 'Story: The Peacock and the Fox',
        type: 'reading',
        pageRef: 'PB p. 16',
        contentEn:
          'A peacock complains that he cannot sing like a nightingale. A wise fox reminds him that everyone has unique gifts — the peacock has dazzling feathers while the nightingale has a sweet voice.\nMoral: "We should not compare ourselves with others."',
        explanationSi:
          'මේ කතාවේ වැදගත්ම පාඩම: අපි අනිත් අයත් එක්ක අපිව සසඳන්න හොඳ නැහැ! හැමෝටම තමන්ටම ආවේණික ලස්සන දක්ෂතාවයක් තියෙනවා.',
      },
      {
        title: 'Word Guide: Antonyms (Prefixes un-, im-, il-, dis-, in-)',
        type: 'grammar',
        pageRef: 'PB pp. 17–19',
        contentEn:
          '• Prefix antonyms: kind → unkind, patient → impatient, possible → impossible, legal → illegal, honest → dishonest, fortunate → unfortunate, common → uncommon, complete → incomplete.\n• Different-word antonyms: maximum ↔ minimum, happy ↔ sad, urban ↔ rural, beautiful ↔ ugly, absent ↔ present, local ↔ foreign, true ↔ false, victory ↔ defeat, cheap ↔ expensive, early ↔ late, narrow ↔ wide, complex ↔ simple.',
        explanationSi:
          'විරුද්ධ පද (Antonyms) හදන ක්‍රම 2යි: (1) මුලට un-, im-, il-, dis-, in- එකතු කිරීම. (2) සම්පූර්ණයෙන් වෙනම වචනයක් භාවිතා කිරීම (victory ↔ defeat, urban ↔ rural).',
      },
      {
        title: 'Learning Point: Obligation & Advice (should, must, have to / has to)',
        type: 'grammar',
        pageRef: 'PB p. 20',
        contentEn:
          '• SHOULD / SHOULDN’T — friendly advice or the right thing to do.\n  Ex: You should wash your hands before having meals.\n• MUST / MUST NOT (mustn’t) — strong rule, safety law, or strict obligation.\n  Ex: You must be silent in the library. / You must not use the mobile phone when driving.\n• HAVE TO / HAS TO — external obligation or necessity. (Negative: don’t have to = NOT necessary!)\n  Ex: You don’t have to walk to school. There is a bus now.',
        explanationSi:
          'උපදෙසක් නම් "should / shouldn’t". තද නීතියක් නම් "must / must not". අවශ්‍යතාවයක් නැත්නම් "don’t have to" (අනිවාර්ය නෑ කියන තේරුම).',
      },
      {
        title: 'Workbook Reading: Weaver-bird & Magpie Fact Sheets',
        type: 'reading',
        pageRef: 'WB pp. 13–14',
        contentEn:
          'Weaver-bird is a small bird with brown or gray feathers. It has a conical beak. It makes a very elaborate nest using dry grass and mud. This nest which hangs from a tree has its entrance at the bottom of the nest. It lays 2–6 eggs at a time and incubates them for 9–20 days. Weaver-bird feeds on grains, seeds, fruits and insects. It lives in woodlands away from busy human settlements.',
        explanationSi:
          'Weaver-bird (වඩු කුරුල්ලා) තමන්ගේ කූඩුව වියන්නේ වියළි තණකොළ සහ මැටි වලින් — කූඩුවේ දොර තියෙන්නේ යටින්! මේක කියවලා Magpie ගැන ඒ වගේම ඡේදයක් ලියන්න.',
      },
    ],
    notes: [
      {
        heading: 'Bird Parts & Study Terms',
        pageRef: 'PB p. 13',
        contentEn: 'crest (feathers on head), flightless (cannot fly), migrant (travels seasonally), scrapbook (book of collected pictures/facts), ornithologist (scientist who studies birds).',
        contentSi: 'කුරුල්ලන් ගැන ඉගෙනගන්න වටිනා වචන 5ක් — PB Act 2.2 matching එකෙත් මේවා තියෙනවා!',
      },
      {
        heading: 'Strong Rule vs Not Necessary',
        pageRef: 'WB p. 14',
        contentEn: 'must not = forbidden (තහනම්). don’t have to = no need (අවශ්‍ය නැත). Remember the huge difference!',
        contentSi: 'Must not සහ don’t have to පටලවාගන්න එපා! "You must not be noisy in a hospital" (තහනම්). "You don’t have to walk" (බස් එක තියෙන නිසා යන්න අවශ්‍ය නෑ).',
      },
    ],
    activities: [
      {
        activityNumber: 'PB Act 2.1 & 2.2',
        title: 'Bird Dialogue — True/False & Word Matching',
        pageRef: 'PB pp. 12–13',
        instruction: 'Answer 5 True/False statements and match 5 bird vocabulary words to their meanings.',
        items: [
          'Words: crest, flightless, migrant, scrapbook, ornithologist',
        ],
        hintSi: 'Ornithologist = bird scientist. Flightless = cannot fly.',
        modelAnswer: 'crest = tuft of feathers on head | flightless = unable to fly | migrant = bird moving seasonally | scrapbook = book for pictures/notes | ornithologist = scientist studying birds.',
      },
      {
        activityNumber: 'PB Act 2.3',
        title: 'Flightless Birds Fact Grid',
        pageRef: 'PB pp. 14–15',
        instruction: 'Read the 6 cards and fill the grid comparing Fuegian Steamer Ducks, Inaccessible Island Rail, Emperor Penguins, Takahe, Kiwi, and Cassowary.',
        items: ['Record Name, Habitat/Country, Food, and Special Feature for each bird.'],
        hintSi: 'Kiwi & Takahe = New Zealand. Emperor Penguin = Antarctica.',
        modelAnswer: 'All 6 birds are flightless and adapted to ground or water life instead of flight.',
      },
      {
        activityNumber: 'PB Act 2.4',
        title: 'Peacock & Fox + Antonym Jar & Dictionary Antonyms',
        pageRef: 'PB pp. 16–19',
        instruction: 'Read the fable, find 5 one-word meanings, match the 10 Antonym Jar pairs, and write 10 dictionary antonyms.',
        items: [
          'Dictionary antonyms: victory, cheap, answer, uncommon, local, complex, early, narrow, legal, fortunate',
        ],
        hintSi: 'uncommon ↔ common, legal ↔ illegal, fortunate ↔ unfortunate.',
        modelAnswer: 'victory↔defeat, cheap↔expensive, answer↔question, uncommon↔common, local↔foreign, complex↔simple, early↔late, narrow↔wide, legal↔illegal, fortunate↔unfortunate.',
      },
      {
        activityNumber: 'PB Act 2.5–2.7',
        title: 'Should / Must / Have to Substitution & Writing',
        pageRef: 'PB pp. 20–21',
        instruction: 'Form sentences using the substitution table, complete 7 fill-blanks, and write 3 positive + 3 negative sentences.',
        items: ['Subjects: You / A student / We / Children / Passengers / An adult'],
        hintSi: 'A student / An adult (singular) → has to. We / Children / You → have to.',
        modelAnswer: 'Example: A student has to obey teachers. Passengers must wear seatbelts. Children should respect elders.',
      },
      {
        activityNumber: 'PB Act 2.8 & 2.9',
        title: 'Poem "Brainy, the painter" & /br/ vs /bl/ Table',
        pageRef: 'PB p. 22',
        instruction: 'Read the poem aloud and sort words starting with /br/ and /bl/.',
        items: ['Examples: brain, brown, brush, bright vs blue, black, blend, blow'],
        hintSi: 'b + r (/br/) සහ b + l (/bl/) ශබ්ද වෙනම කියලා බලන්න.',
        modelAnswer: '/br/: brain, brush, brown, bright, bring. /bl/: blue, black, blend, blow, block.',
      },
    ],
    workbookActivities: [
      {
        activityNumber: 'WB Act 01',
        title: '6 Bird Mind-Maps & Pamphlet',
        pageRef: 'WB p. 8',
        instruction: 'Complete the 5-circle mind-map (Habitat, Colour, Physical features, Food, Special facts) for these 6 birds.',
        items: [
          '1) Ceylon jungle fowl (Wali Kukula / Kattu Koli)',
          '2) Ceylon rufous babbler (Demalichcha / Uurkuruvi)',
          '3) Ostrich   4) Swan   5) Eagle   6) Hanging parrot',
        ],
        hintSi: 'වලි කුකුළා ශ්‍රී ලංකාවේ ජාතික කුරුල්ලා! එයා ගැන pamphlet එකක් හදන්න.',
        modelAnswer: 'Example (Ceylon jungle fowl): Habitat: forests & scrublands | Colour: bright orange/red/black (male) | Special fact: National bird of Sri Lanka.',
      },
      {
        activityNumber: 'WB Act 02',
        title: 'Bird Crossword Puzzle',
        pageRef: 'WB p. 9',
        instruction: 'Solve all Across and Down clues from the official Workbook crossword.',
        items: [
          'Across 1: The largest flightless bird in the world. (7 letters)',
          'Across 2: Threatened with extinction. (10 letters)',
          'Across 3: The common name for the Ceylon lorikeet. (13 letters)',
          'Across 5: The long feathers on the back of bird form this. (4 letters)',
          'Down 1: A scientist who studies birds. (13 letters)',
          'Down 4: Sweet juice taken by bees, butterflies etc. from flowers. (6 letters)',
          'Down 6: Where a bird lays its eggs and takes care of its young. (4 letters)',
          'Down 7: A large and white aquatic bird. (4 letters)',
        ],
        hintSi: 'Letters ගාන ගණන් කරන්න: OSTRICH (7), ENDANGERED (10), HANGINGPARROT (13), TAIL (4).',
        modelAnswer: 'Across: 1. OSTRICH, 2. ENDANGERED, 3. HANGING PARROT, 5. TAIL\nDown: 1. ORNITHOLOGIST, 4. NECTAR, 6. NEST, 7. SWAN',
      },
      {
        activityNumber: 'WB Act 03–05',
        title: 'Listening Sheet, Jungle Wedding Story & Origami Twirling Bird',
        pageRef: 'WB pp. 10–12',
        instruction: 'Complete Jeewaka & Suresh’s bird info sheet, continue "Once there was a wedding in the jungle.", and fold the origami twirling bird.',
        items: ['Origami steps: square paper → diagonal folds → triangle flaps → twist tail to twirl!'],
        hintSi: 'Creative story එකේදි peacock, parrot, crow වගේ කුරුල්ලන් ගැන ලස්සන දෙබස් දාන්න.',
        modelAnswer: 'Include bird name, speciality, appearance (feathers/tail/head), habitat, and food.',
      },
      {
        activityNumber: 'WB Act 06',
        title: 'Weaver-bird Grid & Magpie Paragraph',
        pageRef: 'WB pp. 13–14',
        instruction: 'Fill the 9-field grid from the Weaver-bird passage, then write a paragraph about the Magpie using the given notes.',
        items: [
          'Magpie notes: bright black and white | beak: short and sharp | tail: long | size: small, about 15cm with its tail | diet: insects, fruits, dead animals, nuts | eggs: about 5 | habitat: fields, meadows, grasslands.',
        ],
        hintSi: 'Weaver-bird ඡේදය ආදර්ශයට අරගෙන හැම fact එකකටම සම්පූර්ණ වාක්‍යයක් ලියන්න.',
        modelAnswer:
          'Weaver-bird grid: Brown or gray feathers | Conical beak | Elaborate hanging nest (bottom entrance) | 2–6 eggs | 9–20 days | Grains, seeds, fruits, insects | Woodlands | Small.\nMagpie: The Magpie is a small bird about 15 cm long including its long tail. It has bright black and white feathers and a short, sharp beak...',
      },
      {
        activityNumber: 'WB Act 07',
        title: 'Must / Should / Shouldn’t / Must Not / Don’t Have To',
        pageRef: 'WB p. 14',
        instruction: 'Complete all 6 official Workbook sentences.',
        items: [
          '1. You ______ be silent in the library.',
          '2. You ______ use the mobile phone when driving.',
          '3. You ______ wash your hands before having meals.',
          '4. You ______ walk to school. There is a bus now.',
          '5. You ______ be noisy in a hospital.',
          '6. It’s late. I think we ______ go now.',
        ],
        hintSi: 'driving = must not | library = must | hands = should | bus exists = don’t have to.',
        modelAnswer: '1. must\n2. must not\n3. should\n4. don’t have to\n5. shouldn’t (or must not)\n6. should',
      },
      {
        activityNumber: 'WB Act 08',
        title: '/br/, /bl/, /kr/, /kl/ Word Sorting Table',
        pageRef: 'WB p. 15',
        instruction: 'Read aloud and place the matching words into /br/, /bl/, /kr/, and /kl/.',
        items: [
          'List includes: brown, brush, bring, bridge, branch, brave, brain, brother | blame, black, blood, block, blaze, blast, blind | cry, crisp | claim, class, clay, clean, climb, clock, close.',
        ],
        hintSi: 'c + r = /kr/ (cry, crisp). c + l = /kl/ (claim, class, clay, clean, climb, clock, close). Note: list also includes bonus /fr/fl/dr words!',
        modelAnswer: '/br/: brown, brush, bring, bridge, branch, brave, brain, brother\n/bl/: blame, black, blood, block, blaze, blast, blind\n/kr/: cry, crisp\n/kl/: claim, class, clay, clean, climb, clock, close',
      },
    ],
    fillBlanks: [
      {
        id: 'u2-fb-wb7',
        title: 'WB Act 07: Modals (must / should / don’t have to)',
        source: 'WB p. 14',
        instruction: 'Fill in every blank with the best modal expression.',
        wordBank: ['must', 'should', 'shouldn’t', 'must not', 'don’t have to'],
        items: [
          { prompt: 'You ______ be silent in the library.', answer: 'must', hintSi: 'පුස්තකාල නීතිය!' },
          { prompt: 'You ______ use the mobile phone when driving.', answer: 'must not', alternatives: ["mustn't"], hintSi: 'රිය පදවනකොට තහනම්!' },
          { prompt: 'You ______ wash your hands before having meals.', answer: 'should', hintSi: 'හොඳ පුරුද්දක් / උපදෙසක්' },
          { prompt: 'You ______ walk to school. There is a bus now.', answer: 'don’t have to', alternatives: ["dont have to", "don't have to"], hintSi: 'බස් එක තියෙන නිසා අවශ්‍ය නෑ!' },
          { prompt: 'You ______ be noisy in a hospital.', answer: 'shouldn’t', alternatives: ['must not', "shouldn't"], hintSi: 'රෝහලේ ශබ්ද කරන්න හොඳ නෑ.' },
          { prompt: 'It’s late. I think we ______ go now.', answer: 'should', hintSi: 'දැන් යන්න ඕනේ (උපදෙසක්).' },
        ],
      },
      {
        id: 'u2-fb-crossword',
        title: 'WB Act 02: Bird Crossword Answers',
        source: 'WB p. 9',
        instruction: 'Type the exact bird vocabulary word for each clue.',
        items: [
          { prompt: 'Largest flightless bird in the world:', answer: 'ostrich', hintSi: 'O _ _ _ _ _ _ (7 letters)' },
          { prompt: 'Threatened with extinction:', answer: 'endangered', hintSi: 'E _ _ _ _ _ _ _ _ _' },
          { prompt: 'A scientist who studies birds:', answer: 'ornithologist', hintSi: 'O _ _ _ _ _ _ _ _ _ _ _ _' },
          { prompt: 'Sweet juice taken from flowers:', answer: 'nectar', hintSi: 'N _ _ _ _ _' },
          { prompt: 'Large white aquatic bird:', answer: 'swan', hintSi: 'S _ _ _' },
        ],
      },
    ],
    matchingExercises: [
      {
        id: 'u2-match-antonyms',
        title: 'PB Act 2.4: Antonym Jar Pairs',
        source: 'PB p. 18',
        instruction: 'Match each word with its exact opposite (antonym).',
        pairs: [
          { left: 'maximum', right: 'minimum' },
          { left: 'urban', right: 'rural' },
          { left: 'local', right: 'foreign' },
          { left: 'patient', right: 'impatient' },
          { left: 'absent', right: 'present' },
          { left: 'legal', right: 'illegal' },
          { left: 'victory', right: 'defeat' },
          { left: 'complex', right: 'simple' },
        ],
      },
    ],
    wordSorts: [
      {
        id: 'u2-sort-br-bl-kr-kl',
        title: 'WB Act 08: Sort /br/, /bl/, /kr/ and /kl/',
        source: 'WB p. 15',
        instruction: 'Sort these official Workbook words into the 4 consonant cluster columns!',
        categories: ['/br/', '/bl/', '/kr/', '/kl/'],
        items: [
          { word: 'brown', category: '/br/' },
          { word: 'blame', category: '/bl/' },
          { word: 'cry', category: '/kr/' },
          { word: 'claim', category: '/kl/' },
          { word: 'bridge', category: '/br/' },
          { word: 'black', category: '/bl/' },
          { word: 'crisp', category: '/kr/' },
          { word: 'class', category: '/kl/' },
          { word: 'branch', category: '/br/' },
          { word: 'blood', category: '/bl/' },
          { word: 'clock', category: '/kl/' },
          { word: 'brave', category: '/br/' },
          { word: 'climb', category: '/kl/' },
          { word: 'blind', category: '/bl/' },
          { word: 'brother', category: '/br/' },
          { word: 'close', category: '/kl/' },
        ],
      },
    ],
    writingPrompts: [
      { title: 'Bird Term: Ornithologist', targetText: 'ornithologist', instruction: 'Write "ornithologist" slowly and neatly.', instructionSi: 'විභාගයට නිතර එන වචනයක් — ලියලා පුරුදු වෙන්න.', source: 'WB p. 9' },
      { title: 'Spelling: Endangered', targetText: 'endangered', instruction: 'Practice writing "endangered".', instructionSi: 'වඳවී යාමේ තර්ජනයට ලක්වූ = endangered.', source: 'WB p. 9' },
    ],
    vocabulary: [
      { word: 'ornithologist', meaningSi: 'කුරුල්ලන් ගැන හදාරන විද්‍යාඥයා', example: 'An ornithologist studies bird behaviour.' },
      { word: 'crest', meaningSi: 'කුරුල්ලෙකුගේ හිසේ පිහාටු කෙඳි', example: 'The Kagu has a white crest.' },
      { word: 'flightless', meaningSi: 'පියාඹන්න බැරි', example: 'Ostriches and kiwis are flightless birds.' },
      { word: 'migrant', meaningSi: 'සංක්‍රමණික කුරුල්ලා', example: 'Migrant birds travel long distances.' },
      { word: 'endangered', meaningSi: 'වඳවී යාමේ තර්ජනයට ලක්වූ', example: 'We must protect endangered species.' },
      { word: 'nectar', meaningSi: 'මල් පැණි', example: 'Sunbirds drink sweet nectar.' },
      { word: 'conical', meaningSi: 'කේතු හැඩැති', example: 'The weaver-bird has a conical beak.' },
      { word: 'elaborate', meaningSi: 'සංකීර්ණ හා සියුම් ලෙස සෑදූ', example: 'It makes an elaborate hanging nest.' },
      { word: 'incubates', meaningSi: 'බිත්තර රකිනවා', example: 'It incubates eggs for 9–20 days.' },
      { word: 'settlements', meaningSi: 'ජනාවාස', example: 'It lives away from human settlements.' },
      { word: 'compare', meaningSi: 'සසඳනවා', example: 'We should not compare ourselves with others.' },
      { word: 'antonym', meaningSi: 'විරුද්ධ අර්ථය දෙන වචනය', example: 'The antonym of urban is rural.' },
    ],
    examples: [
      { title: 'Must not vs Don’t have to', problem: 'Compare: (a) You must not talk in an exam. (b) You don’t have to stay late today.', solutionSteps: '(a) Talking is forbidden. (b) Staying late is optional / not necessary.', explanationSi: 'Must not = කරන්නම එපා! Don’t have to = කරන්න ඕනෙම නෑ!' },
      { title: 'Turning Notes into a Bird Paragraph', problem: 'Notes: Magpie | black & white | 15cm | fields', solutionSteps: 'Combine into complete sentences with articles and verbs: "The Magpie is a small black and white bird about 15cm long. It lives in fields..."', explanationSi: 'කෙටි notes ටික is/has/lives/feeds වගේ verbs දාලා සම්පූර්ණ වාක්‍ය කරන්න!' },
    ],
    homework: [
      { task: 'Write the complete paragraph about the Magpie (WB p. 13 b) using all 8 facts.', hintSi: 'bright black and white, short sharp beak, long tail, 15cm, insects/fruits/nuts, 5 eggs, grasslands.', modelAnswer: 'The Magpie is a small bird about 15cm long with its tail. It has bright black and white feathers and a short, sharp beak. It feeds on insects, fruits, dead animals, and nuts. It lays about 5 eggs at a time and lives in fields, meadows, and grasslands.' },
    ],
    mcqs: [
      { id: 'u2-q1', question: 'What is a scientist who studies birds called?', options: ['Dentist', 'Ornithologist', 'Biologist', 'Plumber'], correctIndex: 1, topic: 'Unit 2 Vocabulary', explanationSi: 'කුරුල්ලන් ගැන හදාරන්නා = Ornithologist.' },
      { id: 'u2-q2', question: 'You ______ walk to school. There is a bus now.', options: ['must not', 'don’t have to', 'shouldn’t', 'must'], correctIndex: 1, topic: 'Obligation & Advice', explanationSi: 'බස් එක තියෙන නිසා අවශ්‍ය නැහැ = don’t have to.' },
      { id: 'u2-q3', question: 'Which is the largest flightless bird in the world?', options: ['Kiwi', 'Takahe', 'Ostrich', 'Hanging parrot'], correctIndex: 2, topic: 'WB Act 02', explanationSi: 'ලොකුම flightless bird = Ostrich.' },
      { id: 'u2-q4', question: 'What is the antonym of "urban"?', options: ['modern', 'rural', 'noisy', 'foreign'], correctIndex: 1, topic: 'Antonyms', explanationSi: 'Urban (නාගරික) ↔ Rural (ග්‍රාමීය).' },
      { id: 'u2-q5', question: 'Where is the entrance to a Weaver-bird’s nest?', options: ['At the top', 'At the bottom', 'On the roof', 'Underground'], correctIndex: 1, topic: 'WB Act 06', explanationSi: 'Weaver-bird කූඩුවේ දොර තියෙන්නේ යටින් (at the bottom).' },
      { id: 'u2-q6', question: 'What is the moral of "The Peacock and the Fox"?', options: ['Fly faster', 'Do not compare ourselves with others', 'Eat more seeds', 'Live in cities'], correctIndex: 1, topic: 'PB Act 2.4', explanationSi: 'අපිව අනිත් අය එක්ක සසඳන්න හොඳ නැහැ!' },
      { id: 'u2-q7', question: 'Which prefix forms the opposite of "legal"?', options: ['un-', 'im-', 'il-', 'dis-'], correctIndex: 2, topic: 'Antonyms', explanationSi: 'legal → illegal.' },
      { id: 'u2-q8', question: 'Which word belongs in the /kl/ column?', options: ['crisp', 'cry', 'climb', 'brother'], correctIndex: 2, topic: 'WB Act 08', explanationSi: 'climb = /kl/.' },
    ],
    readingPassage:
      'The Weaver-bird is a small bird with brown or gray feathers and a conical beak. It makes a very elaborate nest using dry grass and mud. This nest hangs from a tree and has its entrance at the bottom. It feeds on grains, seeds, fruits, and insects.',
    speakingPrompt:
      'Talk about one endemic or flightless bird (like the Ceylon jungle fowl or Kiwi) — its colour, habitat, food, and special feature.',
    practicalTask: {
      title: 'Write a Paragraph on the Magpie (WB p. 13)',
      prompt: 'Using the Workbook facts (bright black & white, short sharp beak, long tail, 15 cm, insects/fruits/dead animals/nuts, ~5 eggs, fields/meadows/grasslands), write a neat paragraph about the Magpie.',
      instructionSi: 'Workbook එකේ දීලා තියෙන කරුණු 8ම දාලා Magpie ගැන ලස්සන paragraph එකක් ලියන්න.',
      checklist: ['Appearance & size', 'Diet & eggs', 'Habitat', 'Clear sentences'],
    },
  },

  // =========================================================
  // UNIT 3: LET'S BE CONSIDERATE
  // =========================================================
  {
    id: 'eng-u3-cool-steps',
    subjectId: 'english',
    term: 'Term 1',
    unitNumber: 3,
    pageRange: 'PB pp. 23–33 · WB pp. 16–26',
    pbPdfUrl: PB_PDF_URL,
    pbPdfPage: 37,
    wbPdfUrl: WB_PDF_URL,
    wbPdfPage: 26,
    title: "Let's Be Considerate",
    titleSi: 'අන්‍යයන් ගැන සැලකිලිමත් වෙමු',
    overview:
      'Complete official Unit 3: Bus stop dialogue (Rusiru & old lady), Conjunctions (as, since, so), "Courtesy" reading, "The Magic Words" story, Contracted Forms, Uncountable Noun Quantifier Plurals, Tongue Twisters, "My Shadow" poem, "The King and The Monkey" story (WB), ATM teller sequence, and Letter posting steps.',
    overviewSi:
      'Unit 3 සම්පූර්ණ නිල පාඩම! බස් නැවතුමේ ආචාරශීලී dialogue එක, as / since / so වලින් වාක්‍ය එකතු කරන හැටි, "The Magic Words" කතාව, Contracted Forms (wasn’t / won’t / I’ll), Uncountable Nouns බහුවචන (two bags of rice), "My Shadow" කවිය, සහ Workbook එකේ "The King and The Monkey" කතාව හා ATM / Letter posting පියවර සේරම මෙතැන තියෙනවා!',
    sections: [
      {
        title: 'Learning Point: Conjunctions — "as", "since", "so"',
        type: 'grammar',
        pageRef: 'PB pp. 24–25 · WB p. 16',
        contentEn:
          '• "AS" & "SINCE" introduce the REASON (cause):\n  As/Since it was raining, he went by a taxi.\n  He went by a taxi as/since it was raining.\n• "SO" introduces the RESULT (effect), usually after a comma:\n  It was raining, so he went by a taxi.',
        explanationSi:
          'හේතුව (reason) කියන වාක්‍යයට මුලින් "as" හෝ "since" දාන්න. ප්‍රතිඵලය (result) කියන වාක්‍යයට මුලින් ", so" දාන්න! උදා: It was very cold, so we put on our coats.',
      },
      {
        title: 'Reading & Story: "Courtesy" & "The Magic Words"',
        type: 'reading',
        pageRef: 'PB pp. 26–29',
        contentEn:
          '1. "Courtesy": What is courtesy (showing respect & kindness), How to be courteous (say please, thank you, excuse me, sorry), and How courtesy influences society (builds harmony and peace).\n2. "The Magic Words": A king searches for magic words to make his people happy. An old wizard fails, but a young teacher reveals two golden parchments: "PLEASE" and "THANK YOU".',
        explanationSi:
          'සමාජය ලස්සන කරන මැජික් වචන දෙක තමයි "Please" සහ "Thank you"! කතා කරනකොට කරුණාවෙන් හා ගෞරවයෙන් හැසිරෙන එකට තමයි Courtesy කියන්නේ.',
      },
      {
        title: 'Learning Point: Contracted Forms (Short Forms)',
        type: 'grammar',
        pageRef: 'PB p. 30 · WB p. 22',
        contentEn:
          'was not → wasn’t | were not → weren’t | will not → won’t | shall not → shan’t\nhas not → hasn’t | had not → hadn’t | must not → mustn’t | should not → shouldn’t\ncannot → can’t | do not → don’t | does not → doesn’t\nI will → I’ll | she will → she’ll | we are → we’re | we have → we’ve | he is → he’s | I would → I’d',
        explanationSi:
          'Apostrophe (’) එක දාලා වචන දෙකක් කෙටි කරලා ලියන එකට Contracted Forms කියනවා! විශේෂයෙන් "will not → won’t" සහ "shall not → shan’t" හොඳින් මතක තියාගන්න!',
      },
      {
        title: 'Learning Point: Uncountable Nouns — Plural Quantifiers',
        type: 'grammar',
        pageRef: 'PB p. 31 · WB pp. 22–23',
        contentEn:
          'Uncountable nouns (sugar, rice, milk, water, paper, bread, cake) have no plural "-s". Instead, make the CONTAINER / UNIT plural!\n• a packet of milk → packets of milk\n• a bag of rice → bags of rice\n• a piece of cake → pieces of cake\n• a bottle of milk → bottles of milk\n• a pot of rice → pots of rice\n• a sheet of paper → sheets of paper\n• a kilo of rice → kilos of rice\n• a glass of water → glasses of water\n• a slice of bread → slices of bread',
        explanationSi:
          'Sugar, milk, rice, bread වගේ ගණන් කරන්න බැරි දේවල් වලට -s දාන්න බෑ. ඒ වෙනුවට ඒවා මනින කොටස (packets, bags, pieces, glasses, slices, kilos) බහුවචන කරන්න!',
      },
      {
        title: 'Story (WB): "The King and The Monkey" (Panchathanthra)',
        type: 'reading',
        pageRef: 'WB p. 21',
        contentEn:
          'Once there was a king, who had a pet monkey. It was treated royally and moved freely in the king’s palace. It was also allowed to enter the king’s personal rooms which were closed even for the most trustworthy servants.\nOne afternoon, the king was asleep and the monkey was in his room. All of a sudden a fly came into the room and sat on the king’s chest. The monkey swayed it away, but the fly returned back to the king’s chest. The monkey got very angry. It took the sword and started chasing the fly with it. When the fly sat on the king’s chest again, the monkey hit the fly with all his might. The fly flew away, but the king was severely wounded.',
        explanationSi:
          'Panchathanthra කතාවක්! මෝඩ වඳුරා රජතුමාගේ පපුවේ වැහුව මැස්සට කඩුවෙන් ගැහුවාම මැස්සා ඉගිලිලා ගියා, රජතුමාට තුවාල වුණා! පාඩම: හිතන්නේ නැතුව වැඩ කරන මිතුරෙක් නිසා අනතුරක් වෙන්න පුළුවන්.',
      },
      {
        title: 'Poem: "My Shadow" by R. L. Stevenson',
        type: 'poem',
        pageRef: 'PB p. 33',
        contentEn:
          'A playful poem about the child’s little shadow that jumps into bed before him, grows taller and shorter like an India-rubber ball, and sometimes hides behind the buttercups before sunrise.',
        explanationSi:
          'R. L. Stevenson ගේ ලස්සන ළමා කවියක් — අපේ සෙවණැල්ල (shadow) අපි යන හැමතැනටම එන, වෙලාවකට ලොකු වෙන වෙලාවකට පොඩි වෙන පුංචි මිතුරෙක් වගේ!',
      },
    ],
    notes: [
      {
        heading: '6 Courtesy Quotes from WB p. 19',
        pageRef: 'WB p. 19',
        contentEn:
          '• "All doors open to courtesy." — Thomas Fuller\n• "Gratitude is the most exquisite form of courtesy." — Jacques Maritain\n• "An excess of courtesy is discourtsey." — Japanese proverb\n• "Courteous men learn courtesy from the discourteous." — Persian proverb',
        contentSi: 'Courtesy ගැන ප්‍රසිද්ධ කියමන්! Poster එකක් හදනකොට මේවා පාවිච්චි කරන්න පුළුවන්.',
      },
      {
        heading: 'Tongue Twisters (PB Act 3.8 & WB Act 10)',
        pageRef: 'PB p. 32 · WB p. 26',
        contentEn:
          '1. Swan swam over the pond, swim swan swim! Swan swam back again, well swum swan!\n2. I scream, you scream, we all scream for ice cream!\n3. The Great Greek grape growers grow great Greek grapes.',
        contentSi: 'වේගයෙන් කියවලා උච්චාරණය හදාගන්න මරු tongue twisters 3ක්!',
      },
    ],
    activities: [
      {
        activityNumber: 'PB Act 3.1 & 3.2',
        title: 'Bus Stop Dialogue & Conjunctions',
        pageRef: 'PB pp. 23–24',
        instruction: 'Read Rusiru, his mother, the old lady, and the bus conductor dialogue and answer 4 Qs + 3 conjunction blanks.',
        items: ['Remember courteous expressions: Excuse me, Please take my seat, Thank you very much, You’re welcome.'],
        hintSi: 'වැඩිහිටි ආච්චිට ආසනය දෙන එක හොඳ ආචාරශීලී පුරුද්දක්!',
        modelAnswer: 'Use "as/since" before reasons and "so" before results.',
      },
      {
        activityNumber: 'PB Act 3.3',
        title: 'Join Sentences Using since / as / so',
        pageRef: 'PB p. 25',
        instruction: 'Match and join 5 sentence pairs with since/as and 5 pairs with ", so".',
        items: ['Example: He worked hard, so he won first place. / As he worked hard, he won first place.'],
        hintSi: 'Reason → as/since. Result → , so.',
        modelAnswer: 'Check which clause happens FIRST (reason) and which happens BECAUSE of it (result).',
      },
      {
        activityNumber: 'PB Act 3.4 & 3.5',
        title: '"Courtesy" & "The Magic Words" Reading Qs',
        pageRef: 'PB pp. 26–29',
        instruction: 'Answer 5 comprehension questions on each reading passage.',
        items: ['What were the two magic words written on the parchments? (Please & Thank you)'],
        hintSi: 'Quote: "Politeness is to human nature what warmth is to wax."',
        modelAnswer: 'The two magic words are "Please" and "Thank you".',
      },
      {
        activityNumber: 'PB Act 3.6 & 3.7',
        title: 'Contracted Forms Table & 9 Quantifier Plurals',
        pageRef: 'PB pp. 30–31',
        instruction: 'Complete the 9-row long/short form table and write plural forms of all 9 pictured uncountable phrases.',
        items: ['packet of milk, bag of rice, piece of cake, bottle of milk, pot of rice, sheet of paper, kilo of rice, glass of water, slice of bread'],
        hintSi: 'Container එක විතරක් බහුවචන කරන්න!',
        modelAnswer: 'packets of milk, bags of rice, pieces of cake, bottles of milk, pots of rice, sheets of paper, kilos of rice, glasses of water, slices of bread.',
      },
      {
        activityNumber: 'PB Act 3.8 & 3.9',
        title: 'Tongue Twisters & "My Shadow" Poem',
        pageRef: 'PB pp. 32–33',
        instruction: 'Read 5 tongue twisters aloud and answer 6 questions about R. L. Stevenson’s "My Shadow".',
        items: ['Read the tongue twisters slowly first, then faster in Speaking Practice!'],
        hintSi: 'කවියේ shadow එක හඳුන්වන්නේ "he" විදිහට.',
        modelAnswer: 'The poet compares his shadow’s sudden growth to an India-rubber ball.',
      },
    ],
    workbookActivities: [
      {
        activityNumber: 'WB Act 01',
        title: 'Join 5 Pairs Using ALL 3 (as, since, so)',
        pageRef: 'WB p. 16',
        instruction: 'Combine each pair three different ways using as, since, and so.',
        items: [
          '1. He went by a taxi. It was raining.',
          '2. She has hurt her knees. She can’t walk.',
          '3. I was very tired last night. I went to bed early.',
          '4. It was very cold. We put on our coats.',
          '5. I hurried. I was able to watch it.',
        ],
        hintSi: 'හැම යුගලයකටම වාක්‍ය 3ක් (a: as, b: since, c: so) ලියන්න!',
        modelAnswer:
          '1. As/Since it was raining, he went by a taxi. | It was raining, so he went by a taxi.\n2. As/Since she has hurt her knees, she can’t walk. | She has hurt her knees, so she can’t walk.\n3. As/Since I was very tired last night, I went to bed early. | I was very tired last night, so I went to bed early.\n4. As/Since it was very cold, we put on our coats. | It was very cold, so we put on our coats.\n5. As/Since I hurried, I was able to watch it. | I hurried, so I was able to watch it.',
      },
      {
        activityNumber: 'WB Act 02–04',
        title: '6 Courtesy Situations, Quotes & Poster',
        pageRef: 'WB pp. 17–20',
        instruction: 'Circle Yes/No for situations A–F and write the reason, then design a courtesy poster.',
        items: [
          'A. Parking a car disorderly (No — blocking the way)',
          'B. Offering a seat to an old man (Yes)',
          'C. Sharing food (Yes)',
          'D. Keeping bags on seats in a public vehicle (No)',
          'E. Jumping a queue (No)',
          'F. Spitting everywhere (No)',
        ],
        hintSi: 'A, D, E, F = අනුන්ට කරදරයක් වෙන දේවල් (No). B, C = හොඳ පුරුදු (Yes).',
        modelAnswer: 'Courteous: B, C. Not courteous: A, D, E, F.',
      },
      {
        activityNumber: 'WB Act 05',
        title: 'The King and The Monkey — 6 Questions',
        pageRef: 'WB p. 21',
        instruction: 'Read the Panchathanthra story and answer all 6 questions.',
        items: [
          '1. How was the monkey treated by the king?',
          '2. How many characters are there in the story?',
          '3. Did he allow his servants to enter his personal rooms?',
          '4. Who was with the king when he was asleep?',
          '5. What did the fly do after coming into the room?',
          '6. According to the story, who is to be blamed for the incident?',
        ],
        hintSi: 'Characters = 3 (king, monkey, fly).',
        modelAnswer:
          '1. Treated royally and moved freely in the palace.\n2. Three (the king, the monkey, and the fly).\n3. No, they were closed even for trustworthy servants.\n4. The pet monkey.\n5. It sat on the king’s chest.\n6. The king (for trusting a foolish monkey with a sword / allowing it into his room) or the monkey for acting foolishly.',
      },
      {
        activityNumber: 'WB Act 06 & 07',
        title: 'Contracted Forms Rewrite & Collective Plurals',
        pageRef: 'WB pp. 22–23',
        instruction: 'Rewrite 5 sentences using contracted forms, then fill 5 blanks with plural collective nouns.',
        items: [
          'Act 06: (1) I would → I’d | (2) Do not / We are → Don’t / We’re | (3) We have / we are → We’ve / we’re | (4) he is → he’s | (5) does not → doesn’t',
          'Act 07 box: a packet of tea, a herd of elephants, a heap of stones, a team of players, a pair of shoes',
        ],
        hintSi: 'Plural වලට packets, herds, heaps, teams, pairs!',
        modelAnswer:
          'Act 07: 1. herds of elephants  2. teams of players  3. heaps of stones  4. pairs of shoes  5. packets of tea',
      },
      {
        activityNumber: 'WB Act 08–11',
        title: 'Post a Letter, ATM Sequence, Tongue Twisters & Telephone',
        pageRef: 'WB pp. 23–26',
        instruction: 'Write 5 steps to post a letter, order ATM pictures a–i, read 3 tongue twisters, and classify phone failure messages.',
        items: [
          'Letter steps: 1) First, write the letter. 2) Then, put it in an envelope and seal it. 3) Next, write the address. 4) And then, paste a stamp. 5) Finally, post it in the post box.',
        ],
        hintSi: 'Connectors: First, Then, Next, And then, Finally.',
        modelAnswer: 'ATM typical order: insert card (a) → language (d) → PIN (i) → account (b) → transaction (c) → amount (g) → confirm (h) → receipt (e) → take cash (f).',
      },
    ],
    fillBlanks: [
      {
        id: 'u3-fb-wb7',
        title: 'WB Act 07: Plural Collective Nouns',
        source: 'WB pp. 22–23',
        instruction: 'Fill in the plural form of the right collective noun phrase.',
        wordBank: ['herds of elephants', 'teams of players', 'heaps of stones', 'pairs of shoes', 'packets of tea'],
        items: [
          { prompt: 'The pictures with ______ in the jungle won the first prize in the art exhibition.', answer: 'herds of elephants', hintSi: 'අලි රංචු!' },
          { prompt: 'How many ______ are there in the tournament?', answer: 'teams of players', hintSi: 'ක්‍රීඩක කණ්ඩායම්!' },
          { prompt: 'There are two ______ near the flower bed.', answer: 'heaps of stones', hintSi: 'ගල් ගොඩවල්!' },
          { prompt: 'There was a grand sale at the shoe shop. We can buy many ______.', answer: 'pairs of shoes', hintSi: 'සපත්තු ජෝඩු!' },
          { prompt: 'Did you buy two ______?', answer: 'packets of tea', hintSi: 'තේ පැකට්!' },
        ],
      },
      {
        id: 'u3-fb-contractions',
        title: 'WB Act 06: Contracted Forms',
        source: 'WB p. 22',
        instruction: 'Write the short (contracted) form.',
        items: [
          { prompt: 'I would → ______', answer: "I'd", alternatives: ['I’d'], hintSi: 'Apostrophe + d' },
          { prompt: 'will not → ______', answer: "won't", alternatives: ['won’t'], hintSi: 'Special form!' },
          { prompt: 'do not → ______', answer: "don't", alternatives: ['don’t'] },
          { prompt: 'we are → ______', answer: "we're", alternatives: ['we’re'] },
          { prompt: 'does not → ______', answer: "doesn't", alternatives: ['doesn’t'] },
          { prompt: 'we have → ______', answer: "we've", alternatives: ['we’ve'] },
        ],
      },
    ],
    trueFalseItems: [
      { statement: 'Parking a car disorderly so it blocks the way is courteous.', answer: false, explanationSi: 'වැරදියි! ඒක අනිත් අයට කරදරයක්.', source: 'WB p. 18' },
      { statement: 'Offering a seat to an old man in a bus is courteous.', answer: true, explanationSi: 'නිවැරදියි! වැඩිහිටියන්ට ගරු කිරීම courtesy.', source: 'WB p. 18' },
      { statement: 'In "The King and The Monkey", the king allowed servants into his personal rooms.', answer: false, explanationSi: 'වැරදියි! රහස්‍ය සේවකයින්ටවත් ඇතුළු වෙන්න දුන්නේ නෑ.', source: 'WB p. 21' },
      { statement: 'The contracted form of "will not" is "willn’t".', answer: false, explanationSi: 'වැරදියි! "will not" = "won’t".', source: 'PB p. 30' },
    ],
    matchingExercises: [
      {
        id: 'u3-match-quantifiers',
        title: 'Match Uncountable Items → Quantifiers',
        source: 'PB p. 31',
        instruction: 'Pair each uncountable noun with the right container/measure.',
        pairs: [
          { left: 'milk', right: 'packets of' },
          { left: 'bread', right: 'slices of' },
          { left: 'paper', right: 'sheets of' },
          { left: 'water', right: 'glasses of' },
          { left: 'cake', right: 'pieces of' },
          { left: 'rice', right: 'kilos of' },
        ],
      },
    ],
    writingPrompts: [
      { title: 'Magic Words', targetText: 'please thank you', instruction: 'Write the two magic words cleanly on the pad.', instructionSi: '"please thank you" කියලා ලස්සනට ලියන්න.', source: 'PB p. 28' },
      { title: 'Contraction Practice', targetText: "won't", instruction: 'Practice writing the apostrophe in "won’t".', instructionSi: 'will not වල කෙටි රූපය apostrophe එක්ක ලියන්න.', source: 'PB p. 30' },
    ],
    vocabulary: [
      { word: 'courtesy', meaningSi: 'ආචාරශීලීභාවය', example: 'All doors open to courtesy.' },
      { word: 'considerate', meaningSi: 'අනුන් ගැන සැලකිලිමත්', example: 'Be considerate on public buses.' },
      { word: 'gratitude', meaningSi: 'කෘතඥතාවය', example: 'Gratitude is a form of courtesy.' },
      { word: 'queue', meaningSi: 'පෝලිම', example: 'Do not jump the queue.' },
      { word: 'trustworthy', meaningSi: 'විශ්වාසවන්ත', example: 'He was a trustworthy servant.' },
      { word: 'severely', meaningSi: 'බරපතළ ලෙස', example: 'The king was severely wounded.' },
      { word: 'swayed', meaningSi: 'පන්නා දැමුවා / වැනුවා', example: 'The monkey swayed the fly away.' },
      { word: 'seal', meaningSi: 'මුද්‍රා තබනවා (ලියුම් කවරය)', example: 'Put the letter inside and seal it.' },
      { word: 'parchment', meaningSi: 'ලියන පත්‍රිකාව', example: 'Two magic words were on the parchment.' },
      { word: 'contraction', meaningSi: 'කෙටි රූපය', example: 'Isn’t is a contraction of is not.' },
    ],
    examples: [
      { title: 'Joining with as, since, so (WB p. 16)', problem: 'It was very cold. We put on our coats.', solutionSteps: 'Reason = "It was very cold". Result = "We put on our coats".\n→ As it was very cold, we put on our coats.\n→ Since it was very cold, we put on our coats.\n→ It was very cold, so we put on our coats.', explanationSi: 'මුලට as/since දැම්මොත් comma එක මැදට. මැදට so දැම්මොත් ඊට කලින් comma එකක්!' },
      { title: 'Uncountable Plural Rule', problem: 'Make plural: a slice of bread, a sheet of paper.', solutionSteps: 'two slices of bread, three sheets of paper (never "breads" or "papers").', explanationSi: 'Slice සහ Sheet කියන වචන වලට විතරක් -s එකතු කරන්න!' },
    ],
    homework: [
      { task: 'Write 5 steps to post a letter using First, Then, Next, And then, Finally (WB p. 23).', hintSi: 'write, put & seal, write address, paste stamp, post.', modelAnswer: '1) First, write the letter neatly.\n2) Then, put it inside an envelope and seal it.\n3) Next, write the address clearly on the front.\n4) And then, paste a postage stamp on the top right corner.\n5) Finally, post the letter in the post box.' },
    ],
    mcqs: [
      { id: 'u3-q1', question: 'It was raining heavily, ______ he went by taxi.', options: ['as', 'since', 'so', 'because'], correctIndex: 2, topic: 'Conjunctions', explanationSi: 'ප්‍රතිඵලය (result) ඉස්සරහා ", so".' },
      { id: 'u3-q2', question: 'What is the contracted form of "will not"?', options: ['willn’t', 'won’t', 'wan’t', 'don’t'], correctIndex: 1, topic: 'Contracted Forms', explanationSi: 'will not → won’t.' },
      { id: 'u3-q3', question: 'Choose the correct plural phrase:', options: ['two waters', 'two glass of water', 'two glasses of water', 'two glasses of waters'], correctIndex: 2, topic: 'Uncountable Quantifiers', explanationSi: 'Water එකට -s එන්නේ නෑ! glasses of water.' },
      { id: 'u3-q4', question: 'In "The King and The Monkey", what weapon did the monkey use?', options: ['Stick', 'Sword', 'Bow', 'Stone'], correctIndex: 1, topic: 'WB Act 05', explanationSi: 'වඳුරා කඩුවක් (sword) අරගෙනයි මැස්සට ගැහුවේ.' },
      { id: 'u3-q5', question: 'Which is a courteous behaviour?', options: ['Jumping a queue', 'Keeping bags on bus seats', 'Offering a seat to an elder', 'Spitting on the road'], correctIndex: 2, topic: 'WB Act 02', explanationSi: 'වැඩිහිටියෙක්ට ආසනය දෙන එක ආචාරශීලීයි.' },
      { id: 'u3-q6', question: 'Who wrote the poem "My Shadow"?', options: ['Robert Frost', 'R. L. Stevenson', 'William Blake', 'Enid Blyton'], correctIndex: 1, topic: 'PB Act 3.9', explanationSi: '"My Shadow" ලිව්වේ R. L. Stevenson.' },
    ],
    readingPassage:
      'Swan swam over the pond, swim swan swim! Swan swam back again, well swum swan! I scream, you scream, we all scream for ice cream! The Great Greek grape growers grow great Greek grapes.',
    speakingPrompt:
      'Say two tongue twisters clearly and then explain 3 ways we can show courtesy on a school bus or in public.',
    practicalTask: {
      title: 'Design a Courtesy Slogan & Poster Text (WB p. 20)',
      prompt: 'Write an attractive slogan on courtesy and 4 polite rules for your classroom using "please", "thank you", and one sentence with "so".',
      instructionSi: 'ලස්සන slogan එකක් සහ courtesy නීති 4ක් ලියන්න.',
      checklist: ['Catchy slogan', 'Please & Thank you', 'One sentence with "so"'],
    },
  },

  // =========================================================
  // UNIT 4: MOTHER NATURE
  // =========================================================
  {
    id: 'eng-u4-mother-nature',
    subjectId: 'english',
    term: 'Term 2',
    unitNumber: 4,
    pageRange: 'PB pp. 34–48 · WB pp. 27–36',
    pbPdfUrl: PB_PDF_URL,
    pbPdfPage: 48,
    wbPdfUrl: WB_PDF_URL,
    wbPdfPage: 37,
    title: 'Mother Nature',
    titleSi: 'මිහිකත සහ සොබාදහම',
    overview:
      'Complete official Unit 4: Hussain & Kaveen trip dialogue, Silent Letters (s, l, k, n, t, h), Hidden Beauties in India & Seethawaka/Haggala Gardens, Nature-inspired Creations (biomimicry), William Blake’s "A Nurse’s Song", Prepositions of Movement, Collective & Compound Noun Plurals, Compost making, and Dr. C.W.W. Kannangara & J.K. Rowling biographies.',
    overviewSi:
      'Unit 4 සම්පූර්ණයෙන්ම! Silent Letters (island, knock, autumn, listen), Seethawaka & Haggala උද්භිද උද්‍යාන, සොබාදහමෙන් හැදුණු නිර්මාණ (Eiffel Tower, aeroplane, lotus effect), Prepositions (through, across, over, along, into), Compound Noun plurals (sons-in-law), Compost, සහ Dr. C. W. W. Kannangara / J. K. Rowling චරිත කතා සේරම මෙතැන!',
    image: IMG_NATURE,
    sections: [
      {
        title: 'Silent Letters Guide',
        type: 'grammar',
        pageRef: 'PB p. 34 · WB p. 28',
        contentEn:
          '• Silent S: island, aisle\n• Silent L: should, could, half\n• Silent K: knock, knit, knife, knuckle, knot, knee\n• Silent N: autumn, column\n• Silent T: nestle, bustle, listen, whistle, castle\n• Silent H: hour, honour, honest\n• Silent W: wrap, write',
        explanationSi:
          'ලියනකොට තියෙනවා, හැබැයි කියවනකොට ශබ්ද වෙන්නේ නැති අකුරු = Silent Letters! උදා: Island (s නෑ), Knock/Knee (k නෑ), Autumn (n නෑ), Listen/Castle (t නෑ), Honest/Hour (h නෑ).',
      },
      {
        title: 'Reading: Nature-Inspired Creations (Biomimicry)',
        type: 'table',
        pageRef: 'PB pp. 38–39',
        contentEn:
          '• Aeroplane ← Birds (studied by Leonardo da Vinci)\n• Eiffel Tower ← Human bone tissue structure\n• Telegraph poles ← Blades of grass\n• Crystal Palace ← Giant tropical water lily (Joseph Paxton)\n• Lotus effect (self-cleaning paint) ← Lotus leaf\n• Ultrasound ← Bats (echolocation)\n• Flippers ← Frogs’ webbed feet',
        explanationSi:
          'විද්‍යාඥයෝ සොබාදහම දිහා බලලා අලුත් නිර්මාණ කරපු හැටි! ගුවන් යානය කුරුල්ලන්ගෙන්, Crystal Palace නෙළුම්/ඕලු පත්‍රයකින්, flippers ගෙම්බාගේ කකුල් වලින්!',
      },
      {
        title: 'Learning Point: Prepositions of Movement & Place',
        type: 'grammar',
        pageRef: 'PB pp. 42–43 · WB pp. 30–31',
        contentEn:
          'over (jumping over a fence/wall), along (walking along the beach/street), through (train running through a tunnel), across (swimming/walking across the river/road), into (put coins into the drawer), around, up, down, under.\nPlace prepositions (WB p. 31): in, near, behind, on, above, next to, under, below, in front of.',
        explanationSi:
          'Through = උමගක්/වනාන්තරයක් මැදින්. Along = වෙරළ/පාර දිගේ. Across = පාර/ගඟ හරහා. Over = වැටක්/බිත්තියක් උඩින් පනිමින්. Into = ඇතුළට.',
      },
      {
        title: 'Learning Point: Collective & Compound Noun Plurals',
        type: 'grammar',
        pageRef: 'PB p. 44 · WB pp. 32–33',
        contentEn:
          'Collective plurals: schools of fish, groups of people, herds of elephants, pairs of shoes, heaps of stones, teams of players, flocks of birds, bunches of keys, packs of cards.\nCompound noun plurals: keyboard → keyboards, teapot → teapots, blackboard → blackboards, bedroom → bedrooms, son-in-law → sons-in-law, daughter-in-law → daughters-in-law!',
        explanationSi:
          'son-in-law බහුවචන කරනකොට "sons-in-law" කියලා ප්‍රධාන නාමපදයට (son/daughter) -s එකතු කරන්න! "son-in-laws" වැරදියි!',
      },
      {
        title: 'Biography (WB p. 34): Dr. C. W. W. Kannangara',
        type: 'reading',
        pageRef: 'WB pp. 34–35',
        contentEn:
          'Dr. C. W. W. Kannangara was born on 13th October 1884 in Ambalangoda. He studied at Wesleyan English High School and Richmond College in Galle. He served as a teacher first and became a lawyer in 1910. He entered politics in 1919 and became the first Minister of Education in Sri Lanka. He introduced free education for all and started Central Schools, serving 16 years as Minister of Education. He passed away on 23rd September 1969 in Colombo. He is known as the "Father of Free Education".',
        explanationSi:
          'නිදහස් අධ්‍යාපනයේ පියා — ආචාර්ය C. W. W. කන්නන්ගර! 1884 ඔක්තෝබර් 13 උපත, මුලින් ගුරුවරයෙක්, 1910 නීතිඥයෙක්, 1919 දේශපාලනයට, අවුරුදු 16ක් අධ්‍යාපන ඇමති, 1969 සැප්තැම්බර් 23 අභාවය.',
      },
    ],
    notes: [
      {
        heading: 'Seethawaka & Haggala Botanical Gardens',
        pageRef: 'PB p. 37 · WB p. 29',
        contentEn:
          'Seethawaka Wet Zone: 105 acres, Avissawella/Ilukowita, opened Oct 2014 (started 2008), Kumbuk trees, 8.00 a.m.–5.00 p.m.\nHaggala: 16 km from Nuwara Eliya, 5400 feet above sea level, 28 hectares, established in 1861, first Cinchona then Tea, Dec–Feb cold / Apr–Aug warm, ~10,000 species of flora, famous for orchids & roses.',
        contentSi: 'ලංකාවේ ප්‍රසිද්ධ උද්භිද උද්‍යාන 2ක විස්තර! Writing tasks වලට මේ points ටික ඉතාම වැදගත්.',
      },
      {
        heading: 'How to Make Compost (PB Act 4.6)',
        pageRef: 'PB pp. 45–46',
        contentEn: '5 steps using cage & barrel method: collect green/brown waste, layer inside, add inoculants, keep moist & turn for oxygen, harvest dark rich compost after decomposition.',
        contentSi: 'කාබනික පොහොර (compost) හදන පියවර 5! කොළ පාට (wet) සහ දුඹුරු පාට (dry) කසළ තට්ටු දාලා දිරාපත් වෙන්න දෙනවා.',
      },
    ],
    activities: [
      {
        activityNumber: 'PB Act 4.1',
        title: 'Hussain & Kaveen Trip Call + Silent Letters',
        pageRef: 'PB p. 34',
        instruction: 'Read the phone dialogue about the annual Kandy trip (bus 5.30 a.m., come 5.00 a.m., banana leaf breakfast) and spot silent letters (half, hour, wrap, write, know).',
        items: ['Complete 5 dialogue blanks.'],
        hintSi: 'wrap/write = silent w, know = silent k, hour = silent h, half = silent l.',
        modelAnswer: 'Bus leaves at 5.30 a.m., assemble by 5.00 a.m.',
      },
      {
        activityNumber: 'PB Act 4.2',
        title: 'Hidden Beauties in India & Seethawaka Gardens',
        pageRef: 'PB pp. 35–37',
        instruction: 'Read about Nohkilakai Falls, Matheran Hill Station, and Bellum Caves (Pataalaganga), then write an article on Seethawaka Wet Zone Botanical Gardens.',
        items: ['Include 105 acres, Ilukowita, opened Oct 2014, Kumbuk trees, 8.00–5.00 p.m.'],
        hintSi: 'Fact grid එකේ හැම point එකක්ම full sentences කරලා ලියන්න.',
        modelAnswer: 'Seethawaka Wet Zone Botanical Gardens covers 105 acres in Ilukowita near Avissawella...',
      },
      {
        activityNumber: 'PB Act 4.3 & 4.4',
        title: 'Nature-Inspired Creations & "A Nurse’s Song"',
        pageRef: 'PB pp. 38–41',
        instruction: 'Complete the biomimicry table and answer 5 Qs + 6 rhyming pairs from William Blake’s poem.',
        items: ['Aeroplane, Eiffel Tower, Telegraph poles, Crystal Palace, Lotus effect, Ultrasound, Flippers.'],
        hintSi: 'William Blake ගේ කවියේ ළමයි හිරු බැස යන තුරු සෙල්ලම් කරන්න ඉල්ලනවා.',
        modelAnswer: 'Check the biomimicry table in Notes for every exact match.',
      },
      {
        activityNumber: 'PB Act 4.5–4.8',
        title: 'Magic Sword Prepositions, Compost & "Mother Nature" Song',
        pageRef: 'PB pp. 42–48',
        instruction: 'Order the 9-step "Magic sword in the cave" path, practice collective plurals, learn the 5 compost steps, label Mr. Raj’s building, and sing "Mother Nature".',
        items: ['Movement prepositions: over, around, through, along, up, down, into, across, under.'],
        hintSi: 'Collective nouns plural: groups of boys, flocks of birds, herds of elephants, bunches of keys, packs of cards.',
        modelAnswer: 'Remember plural goes on the group noun (groups, flocks, herds, bunches, packs).',
      },
    ],
    workbookActivities: [
      {
        activityNumber: 'WB Act 01–03',
        title: 'Kaveen’s Note & Silent Letter Exercises',
        pageRef: 'WB pp. 27–28',
        instruction: 'Write Kaveen’s note to Hussain (can’t come, want to rest, join trip tomorrow, inform teacher, call evening), sort 9 silent letter words, and circle silent letters in 10 words.',
        items: [
          'Act 02: Island, should, could, autumn, knock, nestle, column, bustle, aisle',
          'Act 03: knit (k), honour (h), knife (k), listen (t), honest (h), knuckle (k), whistle (t), knot (k), castle (t), knee (k)',
        ],
        hintSi: 'Silent S: island, aisle. Silent L: should, could. Silent K: knock. Silent N: autumn, column. Silent T: nestle, bustle.',
        modelAnswer: 'S: island, aisle | L: should, could | K: knock | N: autumn, column | T: nestle, bustle',
      },
      {
        activityNumber: 'WB Act 04',
        title: 'Write About Haggala Botanical Gardens',
        pageRef: 'WB p. 29',
        instruction: 'Write a full description using all 9 points (a–i).',
        items: ['16 km from Nuwara Eliya, 5400 ft, 28 hectares, est. 1861, Cinchona→Tea, Dec–Feb cold, Apr–Aug warm, ~10,000 flora, orchids & roses.'],
        hintSi: 'මුලින් පිහිටීම සහ උස, ඊළඟට ඉතිහාසය, අවසානයේ දේශගුණය සහ මල් වර්ග!',
        modelAnswer: 'Haggala Botanical Gardens is situated 16 km from Nuwara Eliya at 5400 feet above sea level...',
      },
      {
        activityNumber: 'WB Act 05, 06 & 08',
        title: 'Prepositions Fill-in-Blanks & Classroom Picture',
        pageRef: 'WB pp. 30–31',
        instruction: 'Complete 5 movement blanks (Act 05), 10 preposition blanks (Act 06), and write 9 classroom sentences (Act 08).',
        items: [
          'Act 05: (1) along the beach (2) across the road (3) through the tunnel (4) over the fence (5) into the drawer',
          'Act 06: about, with, across, by, over, on, without, over, along, on',
        ],
        hintSi: 'Classroom (WB p. 31): The clock is above the cleaning chart. The vase is on the teacher’s table.',
        modelAnswer: 'Act 05: 1. along  2. across  3. through  4. over  5. into\nAct 06: 1. about  2. with  3. across  4. by  5. over  6. on  7. without  8. over  9. along  10. on',
      },
      {
        activityNumber: 'WB Act 09, 11 & 12',
        title: 'Collective Plurals & Compound Noun Plurals',
        pageRef: 'WB pp. 32–33',
        instruction: 'Write collective plurals & match pictures A–F, then fill 5 compound plural blanks and 6 collective blanks.',
        items: [
          'Act 11 box: Keyboard, teapot, son-in-law, blackboard, daughter-in-law, bedroom',
          '1) There are two ______ in the tea set. (teapots)',
          '2) All the ______ were placed in front of the pupils. (blackboards)',
          '3) There were many ______ at different prices... (keyboards)',
          '4) My uncle is going to buy a house with five ______. (bedrooms)',
          '5) My aunt has three ______ and two ______. (sons-in-law, daughters-in-law)',
        ],
        hintSi: 'son-in-law → sons-in-law! (in-laws නෙවෙයි!)',
        modelAnswer: '1. teapots  2. blackboards  3. keyboards  4. bedrooms  5. sons-in-law / daughters-in-law',
      },
      {
        activityNumber: 'WB Act 13 & 14',
        title: 'Dr. C. W. W. Kannangara Flowchart & J. K. Rowling Bio',
        pageRef: 'WB pp. 34–36',
        instruction: 'Complete the 7-box timeline chart for Dr. Kannangara, then write a biography paragraph about J. K. Rowling.',
        items: [
          'J. K. Rowling notes: British novelist, screenwriter, film producer | Born 31st July, Yate, UK | St. Michael’s Primary, Wyedean College | Univ. of Exeter & Edinburgh | Harry Potter series (400M+ copies) | Oct 2010: Most influential woman in Britain.',
        ],
        hintSi: 'Dr. Kannangara: 1884 → Wesleyan & Richmond College → Teacher → Lawyer (1910) → Politics (1919) → 16 yrs Minister of Education → Died 1969.',
        modelAnswer: 'Follow the exact chronological boxes in WB p. 35 and write J. K. Rowling’s life in simple past tense.',
      },
    ],
    fillBlanks: [
      {
        id: 'u4-fb-prep5',
        title: 'WB Act 05: Prepositions of Movement',
        source: 'WB p. 30',
        instruction: 'Choose the right preposition for every blank.',
        wordBank: ['along', 'across', 'through', 'over', 'into'],
        items: [
          { prompt: 'We walk ______ the beach every evening.', answer: 'along', hintSi: 'වෙරළ දිගේ' },
          { prompt: 'When the traffic warden signaled, they walked ______ the road.', answer: 'across', hintSi: 'පාර හරහා' },
          { prompt: 'Look! The train is running ______ the tunnel.', answer: 'through', hintSi: 'උමග මැදින්' },
          { prompt: 'Let’s jump ______ the fence.', answer: 'over', hintSi: 'වැට උඩින්' },
          { prompt: 'My grandfather put some coins ______ the drawer and locked it.', answer: 'into', hintSi: 'ලාච්චුව ඇතුළට' },
        ],
      },
      {
        id: 'u4-fb-compound',
        title: 'WB Act 11: Compound Noun Plurals',
        source: 'WB p. 33',
        instruction: 'Write the plural form of the compound nouns.',
        wordBank: ['teapots', 'blackboards', 'keyboards', 'bedrooms', 'sons-in-law', 'daughters-in-law'],
        items: [
          { prompt: 'There are two ______ in the tea set.', answer: 'teapots' },
          { prompt: 'All the ______ were placed in front of the pupils.', answer: 'blackboards' },
          { prompt: 'There were many ______ at different prices, so I bought the cheapest one.', answer: 'keyboards' },
          { prompt: 'My uncle is going to buy a house with five ______.', answer: 'bedrooms' },
          { prompt: 'My aunt has three ______ and two daughters-in-law.', answer: 'sons-in-law', hintSi: 'son → sons!' },
        ],
      },
    ],
    wordSorts: [
      {
        id: 'u4-sort-silent',
        title: 'WB Act 02: Silent Letter Sorter',
        source: 'WB p. 28',
        instruction: 'Place each word under its silent letter column!',
        categories: ['Silent S', 'Silent L', 'Silent K', 'Silent N', 'Silent T'],
        items: [
          { word: 'Island', category: 'Silent S' },
          { word: 'aisle', category: 'Silent S' },
          { word: 'should', category: 'Silent L' },
          { word: 'could', category: 'Silent L' },
          { word: 'knock', category: 'Silent K' },
          { word: 'autumn', category: 'Silent N' },
          { word: 'column', category: 'Silent N' },
          { word: 'nestle', category: 'Silent T' },
          { word: 'bustle', category: 'Silent T' },
        ],
      },
    ],
    matchingExercises: [
      {
        id: 'u4-match-bio',
        title: 'PB Act 4.3: Nature-Inspired Creations',
        source: 'PB pp. 38–39',
        instruction: 'Match the human invention with what inspired it in nature.',
        pairs: [
          { left: 'Aeroplane', right: 'Birds' },
          { left: 'Eiffel Tower', right: 'Human bone tissues' },
          { left: 'Crystal Palace', right: 'Giant water lily' },
          { left: 'Ultrasound', right: 'Bats' },
          { left: 'Flippers', right: 'Frogs' },
          { left: 'Telegraph poles', right: 'Blades of grass' },
        ],
      },
    ],
    writingPrompts: [
      { title: 'Silent Letter Word', targetText: 'autumn', instruction: 'Write "autumn" cleanly (remember silent n at the end!).', instructionSi: 'අග "n" අකුර අමතක නොකර "autumn" ලියන්න.', source: 'WB p. 28' },
      { title: 'Compound Plural', targetText: 'sons-in-law', instruction: 'Write "sons-in-law" with hyphens clearly.', instructionSi: 'Hyphens දෙක එක්ක "sons-in-law" ලියන්න.', source: 'WB p. 33' },
    ],
    vocabulary: [
      { word: 'aisle', meaningSi: 'පේළි අතර මාවත', example: 'Keep the aisle clear (silent s).' },
      { word: 'autumn', meaningSi: 'සරත් සෘතුව', example: 'Leaves fall in autumn (silent n).' },
      { word: 'cultivation', meaningSi: 'වගාව', example: 'First cultivation in Haggala was Cinchona.' },
      { word: 'flora', meaningSi: 'ශාක ප්‍රජාව', example: 'About 10,000 species of flora are planted there.' },
      { word: 'decomposition', meaningSi: 'දිරාපත් වීම', example: 'Compost forms through decomposition.' },
      { word: 'free education', meaningSi: 'නිදහස් අධ්‍යාපනය', example: 'Dr. C. W. W. Kannangara introduced free education.' },
      { word: 'novelist', meaningSi: 'නවකතාකාරිය / නවකතාකරු', example: 'J. K. Rowling is a British novelist.' },
      { word: 'whisk/whistle', meaningSi: 'උරුහම් බානවා / සිවුරුවම', example: 'Whistle has a silent t.' },
    ],
    examples: [
      { title: 'Plural of "son-in-law"', problem: 'Write plural of son-in-law and daughter-in-law.', solutionSteps: 'Pluralize the main noun (son / daughter) → sons-in-law, daughters-in-law.', explanationSi: 'ප්‍රධාන වචනයට විතරයි -s එන්නේ!' },
    ],
    homework: [
      { task: 'Complete Dr. C. W. W. Kannangara’s 7-step life summary in your notebook (WB p. 35).', hintSi: '1884, Galle schools, teacher, 1910 lawyer, 1919 politics, 16 years Minister, 1969.', modelAnswer: 'Born 1884 Ambalangoda → Wesleyan & Richmond College → Teacher → Lawyer (1910) → Entered politics (1919) → First Minister of Education for 16 yrs, free education & Central Schools → Died 1969 Colombo.' },
    ],
    mcqs: [
      { id: 'u4-q1', question: 'Which letter is silent in "autumn" and "column"?', options: ['m', 'n', 'u', 't'], correctIndex: 1, topic: 'Silent Letters', explanationSi: 'autumn / column අග "n" silent.' },
      { id: 'u4-q2', question: 'Look! The train is running ______ the tunnel.', options: ['over', 'across', 'through', 'into'], correctIndex: 2, topic: 'Prepositions', explanationSi: 'උමගක් මැදින් = through.' },
      { id: 'u4-q3', question: 'What is the plural of "daughter-in-law"?', options: ['daughter-in-laws', 'daughters-in-law', 'daughters-in-laws', 'daughter-ins-law'], correctIndex: 1, topic: 'Compound Plurals', explanationSi: 'daughters-in-law!' },
      { id: 'u4-q4', question: 'Who is known as the "Father of Free Education" in Sri Lanka?', options: ['Sir Edmund Hillary', 'Dr. C. W. W. Kannangara', 'Joseph Paxton', 'Leonardo da Vinci'], correctIndex: 1, topic: 'WB Act 13', explanationSi: 'ආචාර්ය C. W. W. කන්නන්ගර.' },
      { id: 'u4-q5', question: 'Which creation was inspired by the giant water lily?', options: ['Eiffel Tower', 'Crystal Palace', 'Aeroplane', 'Ultrasound'], correctIndex: 1, topic: 'PB Act 4.3', explanationSi: 'Joseph Paxton ගේ Crystal Palace.' },
      { id: 'u4-q6', question: 'In which year was Haggala Botanical Gardens established?', options: ['1861', '1910', '1948', '2014'], correctIndex: 0, topic: 'WB Act 04', explanationSi: 'Haggala ආරම්භ කළේ 1861.' },
    ],
    readingPassage:
      'Dr. C. W. W. Kannangara was born on 13th October 1884 in Ambalangoda. He studied in Galle, served as a teacher, and became a lawyer in 1910. He introduced free education for all and is honoured as the Father of Free Education.',
    speakingPrompt:
      'Speak about Dr. C. W. W. Kannangara or Haggala Botanical Gardens using 4 or 5 clear facts.',
    practicalTask: {
      title: 'Biography Paragraph: J. K. Rowling (WB p. 36)',
      prompt: 'Write a neat biography paragraph about J. K. Rowling using all the Workbook notes (birthplace, schools, universities, Harry Potter, 400M copies, 2010 award).',
      instructionSi: 'Simple Past tense පාවිච්චි කරලා J. K. Rowling ගැන ලස්සන ඡේදයක් ලියන්න.',
      checklist: ['Birthplace & date', 'Schools & Universities', 'Harry Potter & other books', '2010 honour'],
    },
  },

  // =========================================================
  // UNIT 5: BETWEEN THE MILES
  // =========================================================
  {
    id: 'eng-u5-between-miles',
    subjectId: 'english',
    term: 'Term 2',
    unitNumber: 5,
    pageRange: 'PB pp. 49–61 · WB pp. 37–44',
    pbPdfUrl: PB_PDF_URL,
    pbPdfPage: 63,
    wbPdfUrl: WB_PDF_URL,
    wbPdfPage: 47,
    title: 'Between the Miles',
    titleSi: 'සැතපුම් අතර — රටවල්, විශ්මයන් සහ සැසඳීම්',
    overview:
      'Complete official Unit 5: Lahiru & Kenta Akimoto (Japan) dialogue, Suffixes (-ful, -less, -ness, -ly), Morning assembly speech on Japan, Smallest Things in the World, Comparatives & Superlatives (regular & irregular), Solar System Planets, World Wonders, Shoe shop dialogue, Lahiru’s letter, 13 Sources of Water, and Water Filter sequencing.',
    overviewSi:
      'Unit 5 සම්පූර්ණයෙන්ම! ජපානයේ Kenta Akimoto, Suffixes (-ful / -less / -ness / -ly), Comparatives & Superlatives (good/better/best, bad/worse/worst, far/farther/further), සෞරග්‍රහ මණ්ඩලයේ ග්‍රහලෝක, ලෝකයේ කුඩාම දේවල්, ජල ප්‍රභව 13, සහ Water Filter එකක් හදන පියවර සේරම මෙතැන තියෙනවා!',
    sections: [
      {
        title: 'Learning Point: Suffixes (-ful, -less, -ness, -ly)',
        type: 'grammar',
        pageRef: 'PB p. 51 · WB p. 38',
        contentEn:
          '• -ful (full of): helpful, playful, hopeful, joyful, painful, cheerful, successful\n• -less (without): helpless, spotless, painless, worthless, restless, careless, hopeless\n• -ness (noun / state): fairness, tidiness, sickness, illness, happiness\n• -ly (adverb): suddenly, fairly, neatly, joyfully\nNote: tidy → tidiness (y changes to i!).',
        explanationSi:
          'වචනයක අගට එකතු කරන කොටසක් = Suffix! "-ful" = පිරුණු (helpful). "-less" = නැති (careless / painless). "-ness" = නාම පදයක් (illness, tidiness). "-ly" = ක්‍රියා විශේෂණයක් (suddenly).',
      },
      {
        title: 'Learning Point: Comparatives & Superlatives',
        type: 'grammar',
        pageRef: 'PB pp. 55–56 · WB p. 40',
        contentEn:
          '• Short adjectives: fast → faster → fastest | small → smaller → smallest | high → higher → highest | cheap → cheaper → cheapest\n• Double consonant (CVC): fat → fatter → fattest | big → bigger → biggest\n• Ending in -y: easy → easier → easiest | happy → happier → happiest\n• Long adjectives (2+ syllables): beautiful → more beautiful → most beautiful | intelligent → more intelligent → most intelligent | expensive → more expensive → most expensive | dangerous → more dangerous → most dangerous | difficult → more difficult → most difficult\n• Irregular: good → better → best | bad → worse → worst | far → farther/further → farthest/furthest | old → older/elder → oldest/eldest\n• Equal comparison: "as + adjective + as" (A lion isn’t as fast as a cheetah.)',
        explanationSi:
          'දෙන්නෙක් සසඳන්න Comparative (-er / more + than). 3ක් හෝ වැඩි ගණනක් අතරින් උපරිමයට Superlative (the + -est / most). Good/bad/far වගේ irregular වචන හොඳට පාඩම් කරන්න!',
      },
      {
        title: 'Facts from PB: Japan, Smallest Things & World Wonders',
        type: 'reading',
        pageRef: 'PB pp. 49–59',
        contentEn:
          '• Japan (Kenta Akimoto, Nagoya): ~6,500 km from Sri Lanka (~8.5 hr flight), trains average delay only 18 seconds, speeds up to 500 km/h, ~1,500 earthquakes/year, famous for punctuality & cleanliness.\n• Smallest Things: Jaragua lizard (16 mm, Dominican Republic), Sumatra fish (7.9 mm, Indonesia), Teddy bear (5 mm, Germany — Bettina Kaminski), Thumbelina dwarf horse (43 cm / 26 kg, USA), Teeny Ted book (Canada).\n• World Wonders: Hillier Pink Lake (Australia), Athabasca Falls (Canada), Giant’s Causeway (Northern Ireland), Jacob’s Well (Texas, USA).',
        explanationSi:
          'ලෝකයේ විශ්මයජනක කරුණු ටික! ජපානයේ trains වල average delay එක තත්පර 18යි! ලෝකයේ කුඩාම කටුස්සා Jaragua (16mm).',
      },
    ],
    notes: [
      {
        heading: '13+ Sources of Water (WB pp. 41–42)',
        pageRef: 'WB pp. 41–42',
        contentEn:
          'spring, fountain, stream, river, pond, lake, reservoir, well, hand pump, rain, ocean, waterfall, tube well, canal, sea.',
        contentSi: 'Workbook එකේ පින්තූර වලට ගැලපෙන ජල ප්‍රභව වචන! පාඩම් කරලා මතක තියාගන්න.',
      },
      {
        heading: 'Building a Water Filter (WB p. 43)',
        pageRef: 'WB p. 43',
        contentEn:
          'Materials: clear plastic bottle, scissors/knife, cotton balls, fine sand/charcoal, coarse sand, gravel, large rocks, cup.\nCorrect Order:\n1. First, cut the bottom of the clear plastic bottle.\n2. Stand the bottle upside down on the top of the container.\n3. Fill inside with layers of cotton, sand, gravel and rocks.\n4. Pour unclean water into the bottle.\n5. See how clean the water runs.',
        contentSi: 'බෝතලය කපලා යටිකුරු කරලා, cotton → fine sand → coarse sand → gravel → rocks තට්ටු දාලා වතුර පෙරන්න!',
      },
    ],
    activities: [
      {
        activityNumber: 'PB Act 5.1',
        title: 'Lahiru & Parents — Japan Pen-Friend Dialogue',
        pageRef: 'PB pp. 49–50',
        instruction: 'Answer 4 True/False and 5 MCQs about Kenta Akimoto from Nagoya, Japan.',
        items: ['Distance ~6,500 km, flight ~8.5 hours.'],
        hintSi: 'Nagoya තියෙන්නේ ජපානයේ.',
        modelAnswer: 'Kenta lives in Nagoya, Japan, about 6,500 km from Sri Lanka.',
      },
      {
        activityNumber: 'PB Act 5.2 & 5.3',
        title: 'Suffix Table, Poorni’s Puppy & Speech on Japan',
        pageRef: 'PB pp. 51–53',
        instruction: 'Add suffixes to 6 words (help, spot, sudden, fair, pain, worth), complete Poorni’s story (6 blanks), and answer 6 Qs on the Japan speech.',
        items: ['spot→spotless, sudden→suddenly, fair→fairness, pain→painful/painless, worth→worthless.'],
        hintSi: 'Speech fact: ~1,500 earthquakes per year, train avg delay 18s.',
        modelAnswer: 'All facts come directly from PB p. 52–53.',
      },
      {
        activityNumber: 'PB Act 5.4–5.6',
        title: 'Smallest Things Grid & Solar System Planets',
        pageRef: 'PB pp. 54–57',
        instruction: 'Complete the Smallest Things table and 8 comparative/superlative planet blanks.',
        items: ['Jupiter = biggest planet | Mercury = smallest/closest | Venus = hottest planet.'],
        hintSi: 'Superlative ඉස්සරහා "the" දාන්න අමතක කරන්න එපා!',
        modelAnswer: 'Jupiter is the biggest, Mercury is the smallest, Venus is the hottest planet.',
      },
      {
        activityNumber: 'PB Act 5.7–5.10',
        title: 'Poem "If all the seas...", World Wonders, Airport & Song',
        pageRef: 'PB pp. 58–61',
        instruction: 'Find rhyming pairs, answer 6 World Wonders Qs + 4 synonyms, listen to airport announcement, and sing "Hey Brother".',
        items: ['Hillier Lake (Australia), Athabasca Falls (Canada), Giant’s Causeway (N. Ireland), Jacob’s Well (Texas).'],
        hintSi: 'Write your own fun "If all the..." poem!',
        modelAnswer: 'Check PB p. 58–61 for full reading passages.',
      },
    ],
    workbookActivities: [
      {
        activityNumber: 'WB Act 01',
        title: 'Shoe Shop Dialogue (Ekmali & Shopkeeper)',
        pageRef: 'WB p. 37',
        instruction: 'Complete the 7 blanks using the exact box phrases.',
        items: [
          'Box: can come back / next week / Thank you / Good morning / Would you like to try them on / your size in black / what colour do you prefer / give me a second',
        ],
        hintSi: 'කඩේක සාමාන්‍ය කතාබහක් — greeting → colour → try on → size → thank you.',
        modelAnswer:
          '1. Good morning  2. what colour do you prefer  3. give me a second  4. Would you like to try them on  5. your size in black  6. next week  7. can come back  8. Thank you',
      },
      {
        activityNumber: 'WB Act 02 & 03',
        title: 'Suffix Table & Lahiru’s Letter to Injured Aunt',
        pageRef: 'WB p. 38',
        instruction: 'Add suffixes to 6 base words, then fill the 6 blanks in Lahiru’s letter.',
        items: [
          'Act 02: rest (restful/restless), play (playful), hope (hopeful/hopeless), joy (joyful/joyfully), tidy (tidiness/tidily), sick (sickness).',
          'Act 03: (i) painful (pain)  (ii) careless (care)  (iii) illness (ill)  (iv) treatment (treat)  (v) successful (success)  (vi) cheerful (cheer).',
        ],
        hintSi: 'Letter එකේ "always ____ (care) when climbing" → careless (නොසැලකිලිමත්)!',
        modelAnswer: '(i) painful  (ii) careless  (iii) illness  (iv) treatment  (v) successful  (vi) cheerful',
      },
      {
        activityNumber: 'WB Act 04 & 05',
        title: 'Personal Letter + Comparative/Superlative Tables',
        pageRef: 'WB pp. 39–40',
        instruction: 'Write a letter about a gift, fill the 10-row adjective table, and complete 10 sentence blanks.',
        items: [
          'Table: good, easy, small, beautiful, bad, far, happy, fat, fast, difficult.',
        ],
        hintSi: '9th sentence: "A lion isn’t as ____ as a cheetah." → base form "fast"!',
        modelAnswer:
          '1. more intelligent  2. more important  3. best  4. cheapest  5. more expensive  6. worse  7. highest  8. more dangerous  9. fast  10. more beautiful',
      },
      {
        activityNumber: 'WB Act 06–08',
        title: 'Sources of Water, Water Filter Order & 10-Sentence Picture',
        pageRef: 'WB pp. 41–44',
        instruction: 'Label the 13 water source photos, number the 5 water filter steps, and write 10 sentences describing the family reading picture.',
        items: ['Filter steps: 1. Cut bottom, 2. Stand upside down, 3. Fill layers, 4. Pour unclean water, 5. See clean water run.'],
        hintSi: 'Family reading picture (p. 44): Father reading in armchair, mother on chair, boy on sofa, cat sleeping above sofa, girl reading on carpet with dog!',
        modelAnswer: 'Filter order (top to bottom on WB p. 43): 4, 3, 5, 1, 2.',
      },
    ],
    fillBlanks: [
      {
        id: 'u5-fb-letter',
        title: 'WB Act 03: Lahiru’s Letter (Suffixes)',
        source: 'WB p. 38',
        instruction: 'Add the right suffix to each word in brackets.',
        items: [
          { prompt: 'Is it very ______ (pain)?', answer: 'painful', hintSi: 'වේදනාකාරී' },
          { prompt: 'My mother says you’re always ______ (care) when climbing stairs.', answer: 'careless', hintSi: 'නොසැලකිලිමත්' },
          { prompt: 'You’ll have to rest because of this ______ (ill).', answer: 'illness', hintSi: 'අසනීපය (noun)' },
          { prompt: 'I’m sure the ______ (treat) will be...', answer: 'treatment', hintSi: 'ප්‍රතිකාරය' },
          { prompt: '...will be ______ (success) and...', answer: 'successful', hintSi: 'සාර්ථක' },
          { prompt: '...you’ll be as ______ (cheer) as you used to be.', answer: 'cheerful', hintSi: 'සතුටුදායක' },
        ],
      },
      {
        id: 'u5-fb-comp',
        title: 'WB Act 05: Comparatives & Superlatives',
        source: 'WB p. 40',
        instruction: 'Write the exact comparative, superlative, or equal form.',
        items: [
          { prompt: 'Elephants are ______ (intelligent) than other animals.', answer: 'more intelligent' },
          { prompt: 'Health is ______ (important) than money.', answer: 'more important' },
          { prompt: 'My school is the ______ (good) school in our area.', answer: 'best' },
          { prompt: 'Salt is the ______ (cheap) thing.', answer: 'cheapest' },
          { prompt: 'Shoes are ______ (expensive) than slippers.', answer: 'more expensive' },
          { prompt: 'The weather today is ______ (bad) than it was yesterday.', answer: 'worse' },
          { prompt: 'Everest is the ______ (high) mountain in the world.', answer: 'highest' },
          { prompt: 'A shark is ______ (dangerous) than a dolphin.', answer: 'more dangerous' },
          { prompt: 'A lion isn’t as ______ (fast) as a cheetah.', answer: 'fast', hintSi: 'as ___ as = base adjective!' },
          { prompt: 'The rose is ______ (beautiful) than the shoe flower.', answer: 'more beautiful' },
        ],
      },
    ],
    matchingExercises: [
      {
        id: 'u5-match-adj',
        title: 'Irregular Adjectives (WB p. 40)',
        source: 'WB p. 40',
        instruction: 'Match each adjective to its comparative & superlative form.',
        pairs: [
          { left: 'good', right: 'better / best' },
          { left: 'bad', right: 'worse / worst' },
          { left: 'far', right: 'farther / farthest' },
          { left: 'easy', right: 'easier / easiest' },
          { left: 'fat', right: 'fatter / fattest' },
          { left: 'difficult', right: 'more / most difficult' },
        ],
      },
    ],
    writingPrompts: [
      { title: 'Suffix Spelling', targetText: 'successful', instruction: 'Write "successful" cleanly (double c, double s, single l!).', instructionSi: 'Double c, double s — අවසානයට එක l එකයි!', source: 'WB p. 38' },
      { title: 'Superlative Practice', targetText: 'most beautiful', instruction: 'Write "most beautiful" neatly.', instructionSi: '"beautiful" අකුරු හරියට ලියන්න.', source: 'WB p. 40' },
    ],
    vocabulary: [
      { word: 'punctual', meaningSi: 'වෙලාවට වැඩ කරන', example: 'Japanese people are very punctual.' },
      { word: 'delay', meaningSi: 'ප්‍රමාදය', example: 'Average train delay in Japan is 18 seconds.' },
      { word: 'reservoir', meaningSi: 'ජලාශය', example: 'A reservoir stores fresh water.' },
      { word: 'fountain', meaningSi: 'වතුර මල', example: 'The park has a sparkling fountain.' },
      { word: 'canal', meaningSi: 'ඇළ මාර්ගය', example: 'Boats travel along the canal.' },
      { word: 'cheerful', meaningSi: 'ප්‍රීතිමත්', example: 'You will be cheerful again soon.' },
      { word: 'careless', meaningSi: 'නොසැලකිලිමත්', example: 'Don’t be careless on the stairs.' },
      { word: 'treatment', meaningSi: 'ප්‍රතිකාරය', example: 'The doctor’s treatment was successful.' },
      { word: 'gravel', meaningSi: 'බොරළු / කුඩා ගල්', example: 'Put gravel inside the water filter.' },
      { word: 'charcoal', meaningSi: 'අඟුරු', example: 'Sand or charcoal helps filter water.' },
    ],
    examples: [
      { title: 'as ___ as Rule', problem: 'A lion isn’t as ______ (fast) as a cheetah.', solutionSteps: 'With "as ... as", ALWAYS use the base adjective: "fast" (not faster!).', explanationSi: 'as ... as මැදට හැමවෙලේම සාමාන්‍ය (positive) වචනය දාන්න!' },
    ],
    homework: [
      { task: 'Write the 5 steps to build a water filter in correct order (WB p. 43).', hintSi: 'Start with: First, cut the bottom...', modelAnswer: '1. First, cut the bottom of the clear plastic bottle.\n2. Stand the bottle upside down on the top of the container.\n3. Fill inside with layers of cotton, sand, gravel and rocks.\n4. Pour unclean water into the bottle.\n5. See how clean the water runs.' },
    ],
    mcqs: [
      { id: 'u5-q1', question: 'The weather today is ______ than yesterday.', options: ['badder', 'worse', 'worst', 'more bad'], correctIndex: 1, topic: 'Irregular Comparatives', explanationSi: 'bad → worse → worst.' },
      { id: 'u5-q2', question: 'A lion isn’t as ______ as a cheetah.', options: ['fast', 'faster', 'fastest', 'more fast'], correctIndex: 0, topic: 'Equal Comparison', explanationSi: 'as ___ as → base adjective "fast".' },
      { id: 'u5-q3', question: 'Which planet is the biggest in our solar system?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], correctIndex: 2, topic: 'PB Act 5.6', explanationSi: 'ලොකුම ග්‍රහලෝකය = Jupiter.' },
      { id: 'u5-q4', question: 'You’ll have to rest because of this ______ (ill).', options: ['illful', 'illness', 'illless', 'illy'], correctIndex: 1, topic: 'Suffixes (WB p. 38)', explanationSi: 'ill → illness (නාම පදය).' },
      { id: 'u5-q5', question: 'Which is the FIRST step to build a water filter (WB p. 43)?', options: ['Pour unclean water', 'Cut the bottom of the bottle', 'Fill with rocks', 'See clean water'], correctIndex: 1, topic: 'WB Act 07', explanationSi: 'මුලින්ම බෝතලයේ පතුල කපන්න ඕනෙ!' },
      { id: 'u5-q6', question: 'Which country is Kenta Akimoto from?', options: ['Australia', 'Russia', 'Japan', 'Canada'], correctIndex: 2, topic: 'PB Act 5.1', explanationSi: 'Kenta = Nagoya, Japan.' },
    ],
    readingPassage:
      'In Japan, trains are famous for being punctual, with an average delay of only eighteen seconds. Every year Japan experiences around 1,500 earthquakes, yet people rebuild quickly with discipline, teamwork, and cleanliness.',
    speakingPrompt:
      'Compare two countries or two animals using a comparative (-er/more), a superlative (the -est/most), and "as...as".',
    practicalTask: {
      title: 'Describe the Family Reading Picture (WB p. 44)',
      prompt: 'Write 6 to 10 sentences describing a cozy family reading evening in a living room (father, mother, boy on sofa, sleeping cat, girl reading on carpet with her dog).',
      instructionSi: 'Present Continuous tense (is reading, is sleeping) පාවිච්චි කරලා රූපයේ ඉන්න හැමෝම ගැන වාක්‍ය 6–10ක් ලියන්න.',
      checklist: ['Use is/are + verb-ing', 'Describe 5 characters', 'Neat punctuation'],
    },
  },
];
