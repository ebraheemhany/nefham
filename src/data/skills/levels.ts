/** The programming course: ten levels, from one command to a command of your own. */
export type Level = {
  title: string;
  /** What is new in it, a line for each paragraph. */
  lesson: string[];
  /** How the new thing is written. */
  example?: string;
  task: string;
  hint: string;
  start: string;
  /** The program must solve all of these maps. See makeWorld for the letters. */
  maps: string[][];
  /** One good answer. Also the length to beat. */
  answer: string;
  /** Buttons under the editor: the words this level needs. */
  words: string[];
};

const L = (...lines: string[]) => lines.join("\n");

export const levels: Level[] = [
  {
    title: "أول برنامج",
    lesson: ["البرنامج أوامر مكتوبة، ينفّذها الجهاز سطرًا بعد سطر، من الأعلى إلى الأسفل.", "الأمر move() يحرّك الروبوت خطوة إلى الأمام. القوسان يعنيان: نفّذ."],
    example: L("move()", "move()"),
    task: "أوصل الروبوت إلى العلم.",
    hint: "عُدّ البلاطات من الروبوت إلى العلم. كل بلاطة تحتاج إلى move() واحد.",
    start: "move()\n",
    maps: [["E..G"]],
    answer: L("move()", "move()", "move()"),
    words: ["move()"],
  },
  {
    title: "الاستدارة",
    lesson: ["right() يدير الروبوت إلى يمينه هو، وleft() إلى يساره.", "الاستدارة لا تحرّكه من مكانه. بعدها يحتاج إلى move()."],
    example: L("move()", "right()", "move()"),
    task: "أوصل الروبوت إلى العلم في آخر الطريق.",
    hint: "تخيّل أنك تقف مكان الروبوت وتنظر حيث ينظر.",
    start: "move()\n",
    maps: [["E..", "  .", "  G"]],
    answer: L("move()", "move()", "right()", "move()", "move()"),
    words: ["move()", "right()", "left()"],
  },
  {
    title: "النجمة أولًا",
    lesson: ["take() يأخذ النجمة التي يقف الروبوت فوقها.", "ترتيب الأوامر مهم. إن طلبت النجمة قبل الوصول إليها، توقّف البرنامج."],
    example: L("move()", "take()"),
    task: "خذ النجمة، ثم أوصل الروبوت إلى العلم.",
    hint: "النجمة على بعد خطوتين. خذها قبل أن تكمل الطريق.",
    start: "",
    maps: [["E.*.", "   .", "  G."]],
    answer: L("move()", "move()", "take()", "move()", "right()", "move()", "move()", "right()", "move()"),
    words: ["move()", "right()", "left()", "take()"],
  },
  {
    title: "التكرار",
    lesson: ["بدل أن تكتب الأمر نفسه مرات كثيرة، اطلب من الجهاز أن يكرّره.", "for i in range(3): تعني: كرّر ما تحتي 3 مرات. الأوامر التابعة لها مزاحة بأربع مسافات."],
    example: L("for i in range(3):", "    move()"),
    task: "الطريق طويل. أوصل الروبوت إلى العلم بسطرين فقط.",
    hint: "كم خطوة بين الروبوت والعلم؟ ضع العدد داخل range.",
    start: L("for i in range(2):", "    move()"),
    maps: [["E......G"]],
    answer: L("for i in range(7):", "    move()"),
    words: ["for i in range(3):", "move()"],
  },
  {
    title: "نمط يتكرر",
    lesson: ["يمكن أن يكرّر for عدة أوامر معًا. ابحث عن الجزء الذي يعيد نفسه في الطريق."],
    task: "اصعد الدرج. ما الأوامر التي توصلك من درجة إلى التي بعدها؟",
    hint: "كل درجة: خطوة، ثم يمين، ثم خطوة، ثم يسار.",
    start: L("for i in range(3):", "    move()"),
    maps: [["E.", " ..", "  ..", "   G"]],
    answer: L("for i in range(3):", "    move()", "    right()", "    move()", "    left()"),
    words: ["for i in range(3):", "move()", "right()", "left()"],
  },
  {
    title: "ما بعد التكرار",
    lesson: ["السطر الذي يعود إلى أول السطر، بلا إزاحة، ينفّذه الجهاز مرة واحدة بعد أن ينتهي التكرار."],
    example: L("for i in range(2):", "    move()", "take()"),
    task: "اجمع النجوم الثلاث، ثم أكمل إلى العلم.",
    hint: "المسافة بين كل نجمة والتي بعدها خطوتان. بقيت بعد التكرار خطوة واحدة.",
    start: L("for i in range(3):", "    move()", "    take()"),
    maps: [["E*.*.*.G"]],
    answer: L("for i in range(3):", "    move()", "    take()", "    move()", "move()"),
    words: ["for i in range(3):", "move()", "take()"],
  },
  {
    title: "الشرط",
    lesson: ["if تعني: إذا كان الجواب نعم، فنفّذ ما تحتي. وإلا فتجاوزه.", "star_here() سؤال جوابه نعم أو لا: هل تحت الروبوت نجمة؟", "من هنا يُجرَّب برنامجك على أكثر من خريطة، والنجوم في أماكن مختلفة."],
    example: L("if star_here():", "    take()"),
    task: "اكتب برنامجًا واحدًا يجمع النجوم في الخريطتين.",
    hint: "بعد كل خطوة اسأل: هل هنا نجمة؟ ضع if داخل for، بإزاحة أكبر.",
    start: L("for i in range(7):", "    move()"),
    maps: [["E.**.*.G"], ["E*..*..G"]],
    answer: L("for i in range(7):", "    move()", "    if star_here():", "        take()"),
    words: ["for i in range(7):", "if star_here():", "move()", "take()"],
  },
  {
    title: "حتى تصل",
    lesson: ["أحيانًا لا تعرف عدد الخطوات. while تكرّر ما تحتها ما دام الشرط صحيحًا.", "not تعكس الجواب. إذن while not at_goal(): تعني: ما دمت لم تصل إلى العلم."],
    example: L("while not at_goal():", "    move()"),
    task: "ثلاث طرق مختلفة الطول، وبرنامج واحد لها كلها.",
    hint: "لا تستعمل عددًا. اطلب من الروبوت أن يتقدّم ما دام لم يصل.",
    start: "",
    maps: [["E....G"], ["E..G"], ["E......G"]],
    answer: L("while not at_goal():", "    move()"),
    words: ["while not at_goal():", "move()"],
  },
  {
    title: "وإلا",
    lesson: ["else تأتي بعد if، وتعني: وإلا فنفّذ هذا.", "wall_ahead() سؤال: هل الطريق أمامي مسدود؟"],
    example: L("if wall_ahead():", "    right()", "else:", "    move()"),
    task: "أخرج الروبوت من المتاهتين بالبرنامج نفسه. كل المنعطفات إلى اليمين.",
    hint: "ضع if وelse داخل while. في كل مرة: إما أن يستدير، وإما أن يتقدّم.",
    start: L("while not at_goal():", "    move()"),
    maps: [
      ["E...", "   .", "   .", "G..."],
      ["E.....", "     .", " G....", ],
    ],
    answer: L("while not at_goal():", "    if wall_ahead():", "        right()", "    else:", "        move()"),
    words: ["while not at_goal():", "if wall_ahead():", "else:", "move()", "right()"],
  },
  {
    title: "أمر من صنعك",
    lesson: ["def تصنع أمرًا جديدًا باسم تختاره. تكتب خطواته مرة، ثم تناديه متى شئت.", "هكذا تُبنى البرامج الكبيرة: من أوامر صغيرة، لكل منها عمل واحد."],
    example: L("def side():", "    move()", "    right()", "", "side()", "side()"),
    task: "دُر حول المربع، واجمع نجومه، وعُد إلى العلم حيث بدأت.",
    hint: "اصنع أمرًا يمشي ضلعًا واحدًا: ثلاث خطوات، ثم النجمة إن وُجدت، ثم يمين. كرّره أربع مرات.",
    start: L("def side():", "    move()", "", "for i in range(4):", "    side()"),
    maps: [["Q..*", ".  .", ".  .", "*..*"]],
    answer: L("def side():", "    for i in range(3):", "        move()", "    if star_here():", "        take()", "    right()", "", "for i in range(4):", "    side()"),
    words: ["def side():", "for i in range(3):", "if star_here():", "move()", "take()", "right()", "side()"],
  },
];
