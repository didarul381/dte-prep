// Built-in test: works without an API key.
const SAMPLE = {
  id: 'sample', level: 2, photos: [376, 237, 513, 419],
  words: [
    { w: 'borrow', real: true, l: 1 }, { w: 'journey', real: true, l: 1 }, { w: 'repair', real: true, l: 1 }, { w: 'polite', real: true, l: 1 },
    { w: 'frindle', real: false, l: 1 }, { w: 'plomer', real: false, l: 1 }, { w: 'garnow', real: false, l: 1 }, { w: 'steach', real: false, l: 1 },
    { w: 'reluctant', real: true, l: 2 }, { w: 'sustain', real: true, l: 2 }, { w: 'thorough', real: true, l: 2 }, { w: 'scarcity', real: true, l: 2 },
    { w: 'mendorous', real: false, l: 2 }, { w: 'unclisp', real: false, l: 2 }, { w: 'pertation', real: false, l: 2 }, { w: 'brastful', real: false, l: 2 },
    { w: 'ubiquitous', real: true, l: 3 }, { w: 'candor', real: true, l: 3 }, { w: 'exacerbate', real: true, l: 3 }, { w: 'tenuous', real: true, l: 3 },
    { w: 'obsellient', real: false, l: 3 }, { w: 'vernactive', real: false, l: 3 }, { w: 'disquorate', real: false, l: 3 }, { w: 'calumbrous', real: false, l: 3 },
  ],
  fills: [
    { s: 'I got up really [early] this morning, so I am feeling quite sleepy now.', l: 1 },
    { s: 'Please close the [window] because cold air is coming into the room.', l: 1 },
    { s: 'She forgot her umbrella and got completely wet in the [heavy] rain.', l: 1 },
    { s: 'The company plans to [reduce] its costs by using less electricity.', l: 2 },
    { s: 'Although the task looked simple, it was [surprisingly] difficult to finish on time.', l: 2 },
    { s: 'The museum is free for students, but adults must pay an entrance [charge] at the door.', l: 2 },
    { s: 'The evidence was too weak to [justify] such a serious accusation against him.', l: 3 },
    { s: 'After years of drought, farmers were forced to [abandon] fields that could no longer produce crops.', l: 3 },
    { s: 'Her explanation was so [ambiguous] that everyone in the meeting understood it differently.', l: 3 },
  ],
  dict: [
    { s: 'The bus was late again this morning.', l: 1 }, { s: 'Could you help me carry these boxes?', l: 1 }, { s: 'My sister works in a small bakery.', l: 1 },
    { s: 'Most of the students had already finished their reports.', l: 2 }, { s: 'Have you decided which course you will take next year?', l: 2 }, { s: 'The new library offers quiet rooms for group study.', l: 2 },
    { s: 'Although the results were promising, the researchers decided to repeat the experiment.', l: 3 }, { s: 'The committee has postponed its decision until further evidence becomes available.', l: 3 }, { s: 'Had we known about the delay, we would have taken an earlier train.', l: 3 },
  ],
  passages: [
    { title: 'How Bees Find Flowers', text: 'Bees visit hundreds of flowers every day to collect food. They use both color and smell to choose the best plants in a large field. When a bee discovers a rich source of food, it returns to the hive and performs a special dance. The dance tells other bees the direction and the distance of the flowers. This simple system helps the whole colony save time and energy. Without it, many bees would search for food alone.' },
    { title: 'City Opens Night Market', text: 'A new night market opened in the center of the city on Friday. Local farmers and young designers sold fresh fruit, warm meals and handmade clothes to thousands of visitors. The council hopes that the event will bring more people into the area after work. Several shop owners said that their sales had already increased since the first evening. Some residents, however, complained about the noise and the lack of parking spaces. The market will run every weekend until the end of March.' },
    { title: 'The Old Key', text: 'Mina found a small key under the floor of her grandmother’s house. It was covered with dust and looked much older than anything else in the room. She tried it in every door, but none of the locks would turn. Then she remembered the wooden box that had stood on the shelf since her childhood. Her hands were shaking when the key moved slowly and the lid opened. Inside lay a letter with her own name on it.' },
  ],
  reading: [
    {
      kind: 'expository',
      part1: 'Tides are the regular rise and fall of the sea. They are caused [mainly] by the pull of the moon on the water of the Earth. As our planet turns, different coasts pass [through] areas where the water is higher or lower. Most places therefore [experience] two high tides and two low tides every day. The sun also has an effect, but it is much [weaker] because the sun is so far away. When the sun and the moon line up, their forces [combine], and the tides become unusually strong. People who live near the sea have [observed] these patterns for thousands of years and have used them to plan fishing and [travel].',
      options: [['rarely', 'loudly', 'politely'], ['without', 'despite', 'until'], ['invent', 'refuse', 'purchase'], ['brighter', 'younger', 'cheaper'], ['disappear', 'argue', 'hesitate'], ['ignored', 'invented', 'borrowed'], ['furniture', 'silence', 'medicine']],
      bridge: 'Today, this ancient knowledge is being used in a new way: to produce electricity.',
      bridgeWrong: ['The moon was first visited by human beings in the summer of 1969.', 'For this reason, fishing is no longer allowed along most coasts.', 'Many tourists, however, prefer mountains to beaches during the summer.'],
      part2: 'Tidal power stations place large turbines under the water. As the tide flows in and out, it turns the blades and generates energy. Unlike wind or sunlight, tides can be predicted many years in advance, so engineers know exactly how much power they will receive. The main difficulty is cost, because equipment must survive salt water and powerful storms. Scientists are also studying how the turbines affect fish and other sea life. If these problems can be solved, tidal energy could supply many coastal communities with clean and reliable electricity.',
      hl: [{ q: 'What advantage do tides have over wind or sunlight?', a: 'tides can be predicted many years in advance' }, { q: 'Why is tidal power expensive?', a: 'equipment must survive salt water and powerful storms' }],
      idea: 'Tides follow predictable patterns that people have long used and can now turn into clean energy.',
      ideaWrong: ['Tidal power stations have already replaced wind and solar energy in most countries.', 'The sun has a stronger effect on the sea than the moon does.', 'Fishing communities are strongly opposed to building turbines under the sea.'],
      title: 'Tides: From Ancient Pattern to Modern Power', titleWrong: ['Why the Moon Is Moving Away', 'A Guide to Fishing at Night', 'The Dangers of Coastal Storms', 'How Wind Turbines Are Built'],
    },
    {
      kind: 'narrative',
      part1: 'Rafi had practiced the speech every night for two weeks, but when he [reached] the stage, his mind went empty. The lights were bright, and hundreds of faces were [staring] at him. He looked down at his notes and realized with [horror] that he had brought the wrong pages. For a moment he wanted to run [away]. Then he saw his little sister in the front row, holding up a drawing she had made of him with a microphone and a huge [smile]. He took a deep breath and [folded] the useless papers. If he could not read his speech, he would simply have to [tell] his story.',
      options: [['painted', 'sold', 'forgot'], ['shouting', 'cooking', 'sleeping'], ['delight', 'hunger', 'patience'], ['inside', 'together', 'above'], ['bill', 'storm', 'ladder'], ['cooked', 'watered', 'planted'], ['wash', 'break', 'measure']],
      bridge: 'So he put the notes in his pocket and began to speak from memory.',
      bridgeWrong: ['The audience had already gone home by the time he arrived.', 'His sister had never learned how to draw a microphone.', 'He bought new paper at the shop beside the theater.'],
      part2: 'He started with the day his family moved to the city with only two suitcases. His voice trembled at first, but it grew stronger with each sentence. He described the teacher who had stayed after school to help him with English, and the friends who had shared their lunch. People laughed at his jokes, and some wiped their eyes. When he finished, there was a short silence, and then the whole room stood up. Later, a judge told him that it was the most honest speech she had heard in years. Rafi smiled, touched the papers in his pocket, and decided never to read a speech again.',
      hl: [{ q: 'How did the teacher help Rafi?', a: 'stayed after school to help him with English' }, { q: 'What did the judge think of the speech?', a: 'it was the most honest speech she had heard in years' }],
      idea: 'Losing his notes led Rafi to speak honestly, and this made his speech a success.',
      ideaWrong: ['Rafi won the contest because he had memorized every word of his notes.', 'Rafi’s sister wrote a better speech and gave it to him on stage.', 'Rafi decided to stop speaking in public because he was too nervous.'],
      title: 'The Speech Without Notes', titleWrong: ['A Teacher’s Long Day', 'Two Suitcases for Sale', 'The Judge Who Never Smiled', 'Drawing Lessons for Beginners'],
    },
  ],
  listening: [
    {
      who: 'another student',
      scenario: 'You are a first-year student in a biology class. You missed the last lecture because you were ill, and there is a quiz on Friday. You want to ask your classmate Nora if you can borrow her notes and study together. You are free on Wednesday afternoon, but you have a part-time job on Thursday.',
      qs: [{ q: 'Why did you miss the lecture?', s: 'I missed it because I was [ill].' }, { q: 'What is happening on Friday?', s: 'There is [a quiz] on Friday.' }, { q: 'What do you want to do with Nora?', s: 'I want to borrow her notes and [study together].' }],
      turns: [
        { hear: '', reply: 'Hi Nora, do you have a minute? I missed Monday’s biology lecture because I was ill.', wrong: ['Hi Nora, I really enjoyed Monday’s biology lecture. What did you think?', 'Good morning, madam. I am writing to complain about the lecture.', 'Hi Nora, are you feeling better? I heard you were ill on Monday.'] },
        { hear: 'Oh no, I wondered where you were! Are you feeling better now? We covered quite a lot, actually.', reply: 'Much better, thanks. Would it be possible to borrow your notes?', wrong: ['Yes, I covered it with a blanket. It was very cold.', 'No, I have never been to that place before.', 'Thanks, you can borrow my notes whenever you want.'] },
        { hear: 'Of course. My handwriting is a bit messy, though, so some parts may be hard to understand.', reply: 'That’s fine. Maybe we could go through them together before Friday’s quiz?', wrong: ['Then I don’t need them. Your handwriting is terrible.', 'I agree, the professor speaks far too quickly.', 'Great, so the quiz has been cancelled?'] },
        { hear: 'Good idea, I need to review as well. How about Thursday after class?', reply: 'I work on Thursdays, unfortunately. Does Wednesday afternoon suit you?', wrong: ['Thursday is perfect. I’m free all day.', 'I would rather study after the quiz, on Saturday.', 'Yes, last Thursday was a lot of fun.'] },
        { hear: 'Wednesday works. I finish at two. Shall we meet in the library or in the cafe?', reply: 'Let’s meet in the library at half past two. It’s quieter there.', wrong: ['Yes, I like both coffee and tea.', 'The library was built about fifty years ago.', 'Let’s meet at one, before you finish your class.'] },
        { hear: 'Perfect. I’ll bring my notes and the textbook. See you on Wednesday!', reply: 'Thank you so much, Nora. I really appreciate it. See you then!', wrong: ['Why would you bring a textbook to a cafe?', 'See you on Friday evening, then.', 'You’re welcome. I’m always happy to help you.'] },
      ],
    },
    {
      who: 'a professor',
      scenario: 'You are a history student, and you are writing a research paper about trade in the Indian Ocean. Your topic is too broad, and you cannot find enough good sources. You are visiting Professor Lane during her office hours to ask for advice. The first draft is due in three weeks.',
      qs: [{ q: 'What is your paper about?', s: 'It is about [trade in the Indian Ocean].' }, { q: 'What is the problem with your topic?', s: 'The topic is [too broad].' }, { q: 'When is the first draft due?', s: 'It is due [in three weeks].' }],
      turns: [
        { hear: '', reply: 'Good afternoon, Professor Lane. Could I ask you for some advice about my research paper?', wrong: ['Hey, Lane! I need you to fix my paper.', 'Good afternoon, Professor. I have come to hand in my final draft.', 'Good afternoon, Professor. Could you recommend a good beach?'] },
        { hear: 'Certainly, have a seat. Remind me, what are you working on, and how is it going so far?', reply: 'I’m writing about trade in the Indian Ocean, but I think my topic is too broad.', wrong: ['It’s going very well. I have already finished everything.', 'I’m working at a restaurant near the station.', 'I’m writing about the Atlantic, and it is too narrow.'] },
        { hear: 'Yes, that covers many centuries and dozens of ports. Have you thought about focusing on a single city or product?', reply: 'I could focus on the cotton trade from Bengal. Would that be narrow enough?', wrong: ['No, I would like to add the Pacific Ocean too.', 'I bought a cotton shirt in the city yesterday.', 'Yes, single people often live in cities.'] },
        { hear: 'That is a great choice. I would also limit the period, perhaps to the seventeenth century. How are you getting on with sources?', reply: 'That’s my other problem. I haven’t been able to find enough reliable ones.', wrong: ['I prefer my food without any sauces, thank you.', 'I have more sources than I could ever need.', 'The seventeenth century ended a long time ago.'] },
        { hear: 'Then talk to our subject librarian. She can show you trading company records, and many of them are available online.', reply: 'That sounds very useful. I’ll make an appointment with her this week.', wrong: ['I don’t think libraries are useful any more.', 'So you will write to the company for me?', 'I’ll visit her next year, after I graduate.'] },
        { hear: 'Good. Send me a short outline before you start writing, and I will give you some comments.', reply: 'Thank you, Professor. I’ll email it by Monday so I have time before the draft is due.', wrong: ['There’s no need. I don’t like comments.', 'Thank you. I’ll send it after the final deadline.', 'Could you write the outline and send it to me?'] },
      ],
    },
  ],
  iw: { p1: 'Describe a time when you had to learn something new in a short period. What did you learn, and how did you do it?', p2: 'Some people say that learning quickly means forgetting quickly. Explain how you could make sure that new knowledge stays with you for a long time.' },
  rts: { q: 'Talk about a place in your town that you like to visit.', bullets: ['Where is it?', 'How often do you go there?', 'What do you do there?', 'Why would you recommend it to others?'] },
  isp: [
    { topic: 'Food', qs: ['Hi there! Let’s talk about food. What do you usually eat for breakfast?', 'Do you prefer cooking at home or eating at a restaurant? Why?', 'How do you think people’s eating habits have changed over the last twenty years?'] },
    { topic: 'Technology', qs: ['Now let’s talk about technology. Which app do you use most often?', 'Tell me about a time when technology caused a problem for you.', 'Do you think children should be allowed to use smartphones at school? Why or why not?'] },
  ],
  ws: 'Some people prefer to live in a big city, while others prefer a small town. Which do you prefer, and why? Give specific reasons and examples.',
  ss: 'Describe a person who has influenced your life. How did you meet this person, what did you learn from them, and how has it changed the way you live?',
};

// The invented words of the built-in test, each with the real word it looks like.
const SAMPLE_LIKE = {
  frindle: ['friendly', 'বন্ধুসুলভ'], plomer: ['plumber', 'পানির মিস্ত্রি'], garnow: ['garden', 'বাগান'], steach: ['teach', 'শেখানো'],
  mendorous: ['tremendous', 'বিশাল, দারুণ'], unclisp: ['unclasp', 'আঁকড়ে ধরা জিনিস ছাড়া'], pertation: ['presentation', 'উপস্থাপনা'], brastful: ['boastful', 'অহংকারী'],
  obsellient: ['obedient', 'বাধ্য'], vernactive: ['vernacular', 'স্থানীয় ভাষা'], disquorate: ['discourage', 'নিরুৎসাহিত করা'], calumbrous: ['cumbersome', 'ভারী ও ঝামেলার'],
};
