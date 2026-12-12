import { Lesson } from '../types/models';

export const NUTRITION_LESSONS: Lesson[] = [
  {
    id: 'lesson-calories',
    order: 1,
    title: 'Understanding Calories in Everyday Meals',
    subtitle: 'Why calories measure energy, not “good” or “bad” food',
    durationMinutes: 3,
    xpReward: 40,
    category: 'Foundations',
    intro: 'Calories are simply units of energy your body uses to think, walk, study, work, and keep your organs running.',
    slides: [
      {
        heading: 'Energy in, energy out — without fear',
        body: 'Every food gives your body fuel. A plate of boiled white rice with stew and fish gives energy from carbohydrates, protein, and cooking fats working together.',
        nigerianExamples: [
          { food: '1 Medium wrap of Eba (~330g)', note: 'Around 488 kcal — mostly fast-burning energy' },
          { food: '1 Serving spoon of Egusi (~90g)', note: 'Around 165 kcal — rich in fats and seed protein' },
        ],
        takeaway: 'Knowing calorie estimates helps you understand portion sizes, not fear your favourite meals.',
      },
      {
        heading: 'Why oil changes the numbers fast',
        body: 'Fats carry 9 kcal per gram—more than double carbs or protein (4 kcal per gram). That is why two plates of Jollof rice of the same size can differ by 150+ kcal depending on oil.',
        nigerianExamples: [
          { food: '1 Tablespoon Palm Oil', note: '~124 kcal on its own' },
          { food: 'Boiled vs. Fried Plantain (150g)', note: 'Boiled ~174 kcal vs. Dodo ~378 kcal' },
        ],
        takeaway: 'Small shifts in cooking oil often matter more than cutting out staples.',
      },
    ],
    quiz: [
      {
        id: 'q-cal-1',
        question: 'Why does fried plantain (dodo) have noticeably more calories than boiled plantain of the same weight?',
        options: [
          'Plantain absorbs cooking oil during frying, and fat has 9 kcal per gram',
          'Boiling removes all the carbohydrates from plantain',
          'Frying turns starch into pure protein',
          'Boiled plantain has zero calories',
        ],
        correctIndex: 0,
        explanation: 'Frying adds absorbed vegetable oil. Since fat provides 9 kcal per gram, even a small amount of absorbed oil raises total energy.',
      },
      {
        id: 'q-cal-2',
        question: 'Which statement best describes calories?',
        options: [
          'A measurement of how much sugar is in a meal',
          'A unit of energy your body uses for daily movement and life',
          'A score showing whether a food is healthy or unhealthy',
          'Only found in swallows and rice',
        ],
        correctIndex: 1,
        explanation: 'Calories simply measure energy. Nutrient-dense foods like beans, fish, and vegetables also provide calories alongside protein, fibre, and vitamins.',
      },
    ],
  },
  {
    id: 'lesson-balanced-meal',
    order: 2,
    title: 'What Makes a Balanced Nigerian Plate?',
    subtitle: 'Building satisfying meals with foods already in your kitchen',
    durationMinutes: 4,
    xpReward: 40,
    category: 'Meal Building',
    intro: 'You do not need avocados and salmon to eat a balanced meal. Nigerian cuisine already has natural combinations that balance energy, protein, and fibre.',
    slides: [
      {
        heading: 'The 3-part Chopwell plate guide',
        body: 'Aim to pair an energy staple (rice, yam, swallow, plantain) with a clear protein source (beans, fish, egg, chicken, moi moi) and colourful vegetables or soup greens (efo, ugu, okra, salad).',
        nigerianExamples: [
          { food: 'Rice + Ewa Riro + Grilled Fish + Cabbage Salad', note: 'Energy + plant & animal protein + crunch & fibre' },
          { food: 'Amala + Ewedu + Gbegiri + Beef', note: 'Swallow paired with fibre-rich leaves and bean soup' },
        ],
        takeaway: 'Balance is about what you add to your plate, not removing Nigerian dishes.',
      },
    ],
    quiz: [
      {
        id: 'q-bal-1',
        question: 'How could you make a plain plate of White Rice and Tomato Stew more balanced?',
        options: [
          'Remove the rice completely and drink only water',
          'Add a side of beans or grilled fish plus steamed ugu or salad',
          'Double the amount of palm oil in the stew',
          'Eat only chin chin instead',
        ],
        correctIndex: 1,
        explanation: 'Adding beans or fish boosts protein, while ugu or salad adds fibre, micronutrients, and extra fullness.',
      },
    ],
  },
  {
    id: 'lesson-protein',
    order: 3,
    title: 'Where Does Your Protein Come From?',
    subtitle: 'Everyday Nigerian animal and plant protein champions',
    durationMinutes: 3,
    xpReward: 45,
    category: 'Macronutrients',
    intro: 'Protein helps repair muscles, keep you full longer after meals, and support your immune system.',
    slides: [
      {
        heading: 'Affordable Nigerian protein powerhouses',
        body: 'While meat and fish are classic protein sources, beans, moi moi, akara, eggs, groundnuts, and soy milk also contribute meaningful protein—especially on a tight budget.',
        nigerianExamples: [
          { food: '1 Medium wrap of Moi Moi (~180g)', note: 'Around 14g of protein plus fibre' },
          { food: '2 Boiled Eggs', note: 'Around 13.8g complete protein' },
          { food: '1 Medium cut Grilled Titus Fish (~140g)', note: 'Around 30g protein + omega-3 fats' },
        ],
        takeaway: 'Note that ponmo adds chew and flavour, but collagen protein is less complete than fish, eggs, chicken, or beans.',
      },
    ],
    quiz: [
      {
        id: 'q-pro-1',
        question: 'Which of these everyday Nigerian foods provides meaningful protein?',
        options: [
          'Moi moi and boiled eggs',
          'Soft drink',
          'Granulated sugar',
          'Lightly sweetened zobo',
        ],
        correctIndex: 0,
        explanation: 'Moi moi (made from cowpeas/beans) and eggs are both reliable, accessible protein sources in Nigerian diets.',
      },
    ],
  },
  {
    id: 'lesson-carbs',
    order: 4,
    title: 'Understanding Carbohydrates & Swallows',
    subtitle: 'Slow vs. quick energy from yam, beans, rice, and garri',
    durationMinutes: 4,
    xpReward: 40,
    category: 'Macronutrients',
    intro: 'Carbohydrates are your brain and muscles’ preferred energy source. The key difference is how quickly they digest and how much fibre comes with them.',
    slides: [
      {
        heading: 'Whole foods vs. refined starches',
        body: 'Foods with natural fibre—like boiled beans, ofada rice, whole wheat swallow, and boiled yam—release energy more steadily than sugary drinks or pastries.',
        nigerianExamples: [
          { food: 'Boiled Beans (1 plate)', note: '~18g fibre keeps blood sugar and hunger steady' },
          { food: 'Ofada Rice vs. White Rice', note: 'Ofada keeps its bran layer for extra fibre' },
        ],
        takeaway: 'Carbs are not the enemy—pairing staples with protein and vegetables slows digestion nicely.',
      },
    ],
    quiz: [
      {
        id: 'q-carb-1',
        question: 'Which Nigerian staple naturally comes with the highest amount of dietary fibre per plate?',
        options: [
          'Stewed honey beans (ewa riro)',
          'Granulated sugar',
          'Malt drink',
          'Sachet water',
        ],
        correctIndex: 0,
        explanation: 'Beans are rich in both soluble and insoluble fibre, which supports digestion and keeps you satisfied longer.',
      },
    ],
  },
  {
    id: 'lesson-cooking-methods',
    order: 5,
    title: 'How Cooking Methods Change Your Meal',
    subtitle: 'Boiled, roasted (boli), grilled, steamed, and deep-fried',
    durationMinutes: 3,
    xpReward: 40,
    category: 'Food Intelligence',
    intro: 'The exact same ingredient—plantain, yam, fish, or beans—behaves very differently nutritionally depending on how it is cooked.',
    slides: [
      {
        heading: 'Compare the Nigerian kitchen methods',
        body: 'Steaming (moi moi), boiling (yam, plantain), and roasting (boli, grilled fish) keep natural nutrients intact without soaking up excess cooking oil.',
        nigerianExamples: [
          { food: 'Boli (Roasted Plantain)', note: 'Sweet, smoky flavour with almost zero added fat' },
          { food: 'Moi Moi vs. Akara', note: 'Both come from beans, but steaming uses far less oil than deep-frying' },
        ],
        takeaway: 'Enjoy fried favourites like akara and dodo mindfully, and lean on boiled, steamed, or grilled options for everyday balance.',
      },
    ],
    quiz: [
      {
        id: 'q-cook-1',
        question: 'Both Moi Moi and Akara start from peeled beans. Why does Moi Moi generally contain less fat per 100g?',
        options: [
          'Moi Moi is steamed while Akara is deep-fried in hot oil',
          'Akara is made from palm kernel shells',
          'Moi Moi has no water in it',
          'Steaming removes all protein',
        ],
        correctIndex: 0,
        explanation: 'Deep-frying causes the whipped bean batter to absorb oil, whereas steaming cooks the batter gently with far less oil.',
      },
    ],
  },
  {
    id: 'lesson-portions',
    order: 6,
    title: 'Nigerian Portion Sizes Explained',
    subtitle: 'Why a plate of rice is not the same weight as a plate of beans',
    durationMinutes: 4,
    xpReward: 45,
    category: 'Portions',
    intro: 'Measuring everything on a digital kitchen scale is rarely practical in real life. Understanding everyday Nigerian containers makes tracking realistic.',
    slides: [
      {
        heading: 'Dericas, serving spoons, and wraps',
        body: 'Density matters! One serving spoon of garri swallow feels heavier than one serving spoon of leafy efo riro. And a "small wrap" of eba is very different from a "large buka wrap".',
        nigerianExamples: [
          { food: '1 Standard serving spoon of Jollof', note: '~75g (~120 kcal)' },
          { food: '1 Medium wrap of Eba', note: '~330g (~488 kcal)' },
        ],
        takeaway: 'Notice how many serving spoons or wraps feel comfortable for your body rather than automatically finishing a heaped plate.',
      },
    ],
    quiz: [
      {
        id: 'q-por-1',
        question: 'Why does Chopwell use different gram weights for “1 plate of rice” vs. “1 bowl of okra soup”?',
        options: [
          'Because different dishes have different densities and typical serving volumes',
          'Because all bowls weigh 1 kilogram',
          'To make okra soup look heavier than rice',
          'Because rice cannot be weighed in grams',
        ],
        correctIndex: 0,
        explanation: 'Food density and standard serving sizes differ widely across dishes, so realistic portion mapping prevents big estimation errors.',
      },
    ],
  },
  {
    id: 'lesson-labels',
    order: 7,
    title: 'Reading Packaged Food Labels in Nigeria',
    subtitle: 'Decoding biscuits, noodles, malt drinks, and cereals',
    durationMinutes: 4,
    xpReward: 40,
    category: 'Smart Shopping',
    intro: 'Packaged snacks and drinks often list calories "per serving" rather than for the whole pack or bottle.',
    slides: [
      {
        heading: 'Watch the serving count on the back',
        body: 'A 50cl soft drink or bottle of sweetened yoghurt might list calories for 250ml (half the bottle). Multiply by 2 if you finish the whole bottle!',
        nigerianExamples: [
          { food: 'Instant Noodles (Super pack)', note: '120g dry noodles has ~1.7x the calories of a 70g regular pack' },
          { food: 'Evaporated Milk Sachet (45g)', note: '~60 kcal — easy to measure cleanly' },
        ],
        takeaway: 'Always check two lines first: "Serving Size" and "Servings Per Container".',
      },
    ],
    quiz: [
      {
        id: 'q-lbl-1',
        question: 'A 500ml bottled drink says "110 kcal per 250ml serving". How many calories are in the whole bottle?',
        options: ['110 kcal', '220 kcal', '55 kcal', '500 kcal'],
        correctIndex: 1,
        explanation: 'Since 500ml contains two 250ml servings, drinking the full bottle provides 2 × 110 = 220 kcal.',
      },
    ],
  },
  {
    id: 'lesson-hydration',
    order: 8,
    title: 'Hydration & Everyday Nigerian Heat',
    subtitle: 'Pure water sachets, bottles, and why thirst lags behind',
    durationMinutes: 3,
    xpReward: 35,
    category: 'Habits',
    intro: 'In warm climates and busy commutes, mild dehydration often disguises itself as afternoon tiredness or sudden snack cravings.',
    slides: [
      {
        heading: 'Simple Nigerian water benchmarks',
        body: 'One standard "pure water" sachet holds 500ml (half a litre). Drinking 3 to 5 sachets—or 2 to 3 standard 75cl bottles—across the day keeps most adults well hydrated.',
        nigerianExamples: [
          { food: '1 Pure water sachet', note: '500 ml (0 kcal)' },
          { food: '1 Standard 75cl bottle', note: '750 ml (0 kcal)' },
          { food: 'Watermelon slice (200g)', note: 'Over 90% water — counts toward gentle hydration!' },
        ],
        takeaway: 'Sweetened drinks and sodas hydrate less cleanly than plain water and add liquid sugar quickly.',
      },
    ],
    quiz: [
      {
        id: 'q-hyd-1',
        question: 'Approximately how much water is in two standard Nigerian pure water sachets?',
        options: ['250 ml', '500 ml', '1,000 ml (1 litre)', '2,500 ml'],
        correctIndex: 2,
        explanation: 'A standard Nigerian sachet holds about 500 ml, so two sachets equal roughly 1 litre of water.',
      },
    ],
  },
  {
    id: 'lesson-budget',
    order: 9,
    title: 'Eating Well on a Student or Tight Budget',
    subtitle: 'High-value Nigerian nutrition without overspending',
    durationMinutes: 4,
    xpReward: 50,
    category: 'Practical Living',
    intro: 'Healthy eating does not require imported protein bars or expensive meal plans. Some of the most nutritious foods in Nigerian markets are also the most affordable.',
    slides: [
      {
        heading: 'Best nutrient-per-naira Nigerian picks',
        body: 'Beans, boiled eggs, Titus/mackerel fish, ugu leaves, garden eggs, roasted groundnuts, and seasonal fruits like banana and pawpaw give huge nutrition for modest cost.',
        nigerianExamples: [
          { food: 'Boiled Eggs + Bread or Yam', note: 'Fast, low-cost protein + energy breakfast' },
          { food: 'Garri + Roasted Groundnuts + Milk', note: 'Affordable energy, plant fats, and protein' },
          { food: 'Beans + Small Dodo or Garri', note: 'High fibre, high protein, keeps you full for hours' },
        ],
        takeaway: 'In-season fruits (mango, agbalumo, orange, pawpaw) are fresher, tastier, and far cheaper.',
      },
    ],
    quiz: [
      {
        id: 'q-bud-1',
        question: 'Which snack combination gives strong nutrition and fullness on a tight student budget?',
        options: [
          'Garden eggs with roasted groundnuts',
          'Two sugary carbonated soft drinks',
          'Plain sugar cubes',
          'Empty fried batter only',
        ],
        correctIndex: 0,
        explanation: 'Garden eggs provide crunch and fibre while roasted groundnuts supply healthy fats and plant protein at low cost.',
      },
    ],
  },
  {
    id: 'lesson-variety',
    order: 10,
    title: 'Food Variety Over Perfection',
    subtitle: 'Building sustainable habits without guilt or strict rules',
    durationMinutes: 3,
    xpReward: 45,
    category: 'Mindset',
    intro: 'No single Nigerian soup or staple gives every vitamin and mineral your body needs. Rotating your foods across the week matters far more than any single meal.',
    slides: [
      {
        heading: 'Zoom out to your week, not one plate',
        body: 'If Monday was heavy on rice and fried snacks, Tuesday can include okra soup, fish, and pawpaw. Missing a tracking day or enjoying party jollof never ruins your progress.',
        nigerianExamples: [
          { food: 'Rotate soups weekly', note: 'Alternate egusi, okra, efo riro, and ewedu for wider micronutrients' },
          { food: '2+ fruit colours per week', note: 'Orange, banana, watermelon, pawpaw' },
        ],
        takeaway: 'Consistency beats perfection. Show up kindly for your next meal.',
      },
    ],
    quiz: [
      {
        id: 'q-var-1',
        question: 'What is the healthiest way to respond if you miss logging meals for two days?',
        options: [
          'Skip breakfast and lunch to punish yourself',
          'Simply log your next meal calmly and keep learning',
          'Delete your account and give up',
          'Drink only water for 24 hours',
        ],
        correctIndex: 1,
        explanation: 'Sustainable nutrition habits grow from gentle consistency, never guilt or skipping meals.',
      },
    ],
  },
];
