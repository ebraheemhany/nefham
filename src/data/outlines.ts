/**
 * Units and lessons for every subject, one outline per school level.
 *
 * SAMPLE DATA. Every grade in a level shares the same outline, so these are not
 * any ministry's real table of contents. The content team replaces them with the
 * actual units of each grade before launch.
 *
 * It is long, so lesson pages read it on the server. Only the booking form ships it
 * to the browser, to list the lessons of any grade.
 */
import type { Level, SubjectArt } from "./curriculum";

/** A lesson is a title until it has content. `content` names an entry in lesson-content.ts. */
export type LessonEntry = string | { title: string; content: string };
export type UnitOutline = { title: string; lessons: LessonEntry[] };

const unit = (title: string, ...lessons: LessonEntry[]): UnitOutline => ({ title, lessons });

export const outlines: Record<SubjectArt, Partial<Record<Level, UnitOutline[]>>> = {
  arabic: {
    early: [
      unit("الحروف والأصوات", "الحركات القصيرة", "المدّ بالألف والواو والياء", "السكون والشدّة", "التنوين"),
      unit("من الكلمة إلى الجملة", "أقرأ كلمات من ثلاثة أحرف", "اللام الشمسية واللام القمرية", "أرتّب الكلمات في جملة", "علامات الترقيم الأولى"),
      unit("أقرأ وأفهم", "أقرأ قصة قصيرة", "من فعل ماذا؟", "معنى الكلمة من الجملة", "أحكي القصة بكلماتي"),
      unit("أكتب بنفسي", "أنسخ بخط واضح", "أكتب ما أسمع", "أصف صورة", "أكتب بطاقة تهنئة"),
    ],
    primary: [
      unit("القراءة والفهم", "الفكرة الرئيسية للنص", "المعنى من السياق", "الحقيقة والرأي", "ألخّص فقرة"),
      unit("الجملة العربية", "الجملة الاسمية والجملة الفعلية", "المبتدأ والخبر", "الفعل والفاعل", "المفعول به"),
      unit("الإملاء", "التاء المربوطة والتاء المفتوحة", "همزة الوصل وهمزة القطع", "الهمزة في آخر الكلمة", "الألف اللينة"),
      unit("الكتابة", "كيف أبدأ الفقرة؟", "أدوات الربط", "وصف مكان أحبّه", "كتابة رسالة"),
    ],
    middle: [
      unit("نحو الجملة", "الفاعل ونائب الفاعل", "كان وأخواتها", "إنّ وأخواتها", "الأفعال الخمسة"),
      unit("النص الأدبي", "عناصر القصة", "الصورة الشعرية", "الفكرة والعاطفة", "كيف أحلّل بيتًا؟"),
      unit("المكمّلات", "المفعول المطلق", "المفعول لأجله", "الحال", "التمييز"),
      unit("التعبير", "المقال القصير", "التلخيص", "كتابة التقرير", "الإقناع بالدليل"),
    ],
    secondary: [
      unit("البلاغة", "التشبيه وأركانه", "الاستعارة", "الكناية", "المحسّنات البديعية"),
      unit("النحو", "النعت", "البدل", "العدد وتمييزه", "الممنوع من الصرف"),
      unit("عصور الأدب", "الشعر الجاهلي", "الأدب في العصر العباسي", "الأدب الأندلسي", "مدارس الشعر الحديث"),
      unit("القراءة الناقدة", "تحليل المقال", "الحجّة والمغالطة", "المقارنة بين نصين", "كتابة رأي مدعوم"),
    ],
  },

  math: {
    early: [
      unit("الأعداد", "العدّ حتى 100", "الآحاد والعشرات", "أكبر من وأصغر من", "العدد الزوجي والفردي"),
      unit("الجمع والطرح", "الجمع حتى 100", "الطرح حتى 100", "الجمع بإعادة التجميع", "مسائل من حياتي"),
      unit("بداية الضرب", "مجموعات متساوية", "الضرب جمع متكرر", "جدول 2 وجدول 5", "أقسم بالتساوي"),
      unit("الأشكال والقياس", "أشكال حولي", "الطول بالسنتيمتر", "أقرأ الساعة", "النقود"),
    ],
    primary: [
      unit("الكسور", "معنى الكسر", "الكسور المتكافئة", { title: "جمع الكسور", content: "fractions" }, "طرح الكسور"),
      unit("الأعداد الكبيرة", "القيمة المكانية", "التقريب", "الضرب في عدد من رقمين", "القسمة المطوّلة"),
      unit("الكسور العشرية", "من الكسر إلى العدد العشري", "مقارنة الأعداد العشرية", "جمع الأعداد العشرية", "النسبة المئوية"),
      unit("الهندسة والقياس", "أنواع الزوايا", "أنواع المثلثات", "المحيط والمساحة", "الحجم"),
    ],
    middle: [
      unit("الأعداد", "الأعداد الصحيحة", "ترتيب العمليات", "الأسس والجذور", "النسبة والتناسب"),
      unit("الجبر", "المقدار الجبري", "حل المعادلات", "المتباينات", "التحليل إلى عوامل"),
      unit("الهندسة", "الزوايا والمستقيمات المتوازية", "تطابق المثلثات", "نظرية فيثاغورس", "الدائرة"),
      unit("البيانات", "المتوسط والوسيط والمنوال", "التمثيل البياني", "الاحتمال", "قراءة الجداول"),
    ],
    secondary: [
      unit("الدوال", "مفهوم الدالة", "الدالة التربيعية", "الدالة الأسية", "اللوغاريتمات"),
      unit("حساب المثلثات", "النسب المثلثية", "دائرة الوحدة", "المتطابقات المثلثية", "قانون الجيب"),
      unit("التفاضل", "النهايات", "مشتقة الدالة", "قواعد الاشتقاق", "القيم العظمى والصغرى"),
      unit("الإحصاء", "الانحراف المعياري", "الارتباط", "التباديل والتوافيق", "التوزيع الطبيعي"),
    ],
    sat: [
      unit("Algebra", "Linear Equations", "Systems of Equations", "Linear Inequalities", "Linear Functions"),
      unit("Advanced Math", "Equivalent Expressions", "Quadratic Functions", "Exponential Functions", "Nonlinear Equations"),
      unit("Problem Solving and Data Analysis", "Ratios and Rates", "Percentages", "Probability", "Scatterplots"),
      unit("Geometry and Trigonometry", "Area and Volume", "Lines, Angles and Triangles", "Right Triangles", "Circles"),
    ],
    igcse: [
      unit("Number", "Fractions, Decimals and Percentages", "Ratio and Proportion", "Standard Form", "Indices"),
      unit("Algebra", "Quadratic Equations", "Simultaneous Equations", "Sequences", "Graphs of Functions"),
      unit("Geometry and Trigonometry", "Angles and Polygons", "Circle Theorems", "Pythagoras’ Theorem", "Sine and Cosine Rules"),
      unit("Statistics and Probability", "Averages and Spread", "Cumulative Frequency", "Probability Trees", "Venn Diagrams"),
    ],
  },

  science: {
    early: [
      unit("الكائنات الحية", "حي أم غير حي؟", "أجزاء النبات", "أين تعيش الحيوانات؟", "دورة حياة الفراشة"),
      unit("جسمي", "الحواس الخمس", "أسناني", "طعام صحي", "كيف أتحرّك؟"),
      unit("المواد من حولي", "صلب وسائل", "خشن وناعم", "ماذا يذوب في الماء؟", "ماذا يحدث للثلج؟"),
      unit("الأرض والسماء", "الليل والنهار", "الفصول الأربعة", "الطقس اليوم", "الشمس والقمر"),
    ],
    primary: [
      unit("الأنظمة البيئية", "السلسلة الغذائية", "البناء الضوئي", "تكيّف الكائنات", "حماية البيئة"),
      unit("المادة وخواصها", "حالات المادة", "دورة الماء في الطبيعة", "المخاليط وفصلها", "الكتلة والحجم"),
      unit("القوى والطاقة", "الدفع والسحب", "الاحتكاك", "الدائرة الكهربائية", "الضوء والظل"),
      unit("الأرض والفضاء", "طبقات الأرض", "الصخور والمعادن", "النظام الشمسي", "أطوار القمر"),
    ],
    middle: [
      unit("المادة ومكوّناتها", "الذرة", "العنصر والمركّب", "الجدول الدوري", "التفاعل الكيميائي"),
      unit("القوى والحركة", "السرعة", "لماذا تطفو الأجسام؟", "الضغط", "الشغل والقدرة"),
      unit("الخلية والجسم", "الخلية وأجزاؤها", "الجهاز الهضمي", "الجهاز الدوري", "الوراثة"),
      unit("الطاقة والموجات", "انتقال الحرارة", "الصوت", "انكسار الضوء", "المغناطيس والكهرباء"),
    ],
    secondary: [
      unit("الطاقة", "الطاقة وتحوّلاتها", "حفظ الطاقة", "الطاقة المتجددة", "كفاءة الآلات"),
      unit("الأنظمة الحية", "من الخلية إلى الكائن", "الاتزان الداخلي", "المناعة", "التنوع الحيوي"),
      unit("المادة والتفاعلات", "بنية الذرة", "الروابط بين الذرات", "الأحماض والقواعد", "سرعة التفاعل"),
      unit("الأرض والمناخ", "الغلاف الجوي", "دورة الكربون", "تغيّر المناخ", "الموارد الطبيعية"),
    ],
  },

  english: {
    early: [
      unit("Letters and Sounds", "Letters and Sounds", "Short Vowels", "Reading Three-Letter Words", "Rhyming Words"),
      unit("My World", "Hello, My Name Is", "My Family", "Colours and Numbers", "My School Bag"),
      unit("Everyday Words", "Food I Like", "Animals", "What Are You Wearing?", "Days of the Week"),
      unit("First Sentences", "This Is, That Is", "I Can, I Can’t", "In, On, Under", "I Have a Question"),
    ],
    primary: [
      unit("Grammar", "Present Simple", "Present Continuous", "Past Simple", "Comparing Things"),
      unit("Reading", "Finding the Main Idea", "Guessing New Words", "Reading a Story", "Reading for Details"),
      unit("Listening and Speaking", "Asking for Directions", "Talking About Your Day", "Ordering Food", "Giving Your Opinion"),
      unit("Writing", "Capital Letters and Full Stops", "Joining Sentences", "Writing an Email", "Describing a Place"),
    ],
    middle: [
      unit("Tenses", "Past Simple or Present Perfect?", "Past Continuous", "Future Forms", "Used To"),
      unit("Building Sentences", "First and Second Conditional", "Passive Voice", "Relative Clauses", "Reported Speech"),
      unit("Reading", "Skimming and Scanning", "Fact and Opinion", "Making Inferences", "Understanding Tone"),
      unit("Writing", "Paragraph Structure", "Writing a Review", "For and Against Essay", "Formal Letters"),
    ],
    secondary: [
      unit("Advanced Grammar", "Conditional Sentences", "Modals of Deduction", "Perfect Tenses", "Inversion"),
      unit("Vocabulary", "Collocations", "Phrasal Verbs", "Word Formation", "Academic Words"),
      unit("Reading", "Analysing an Argument", "Comparing Two Texts", "Understanding Literature", "Timed Reading"),
      unit("Writing", "Writing a Thesis Statement", "Argument Essay", "Writing a Report", "Editing Your Work"),
    ],
    sat: [
      unit("Craft and Structure", "Words in Context", "Text Structure and Purpose", "Comparing Two Texts", "Reading Poetry"),
      unit("Information and Ideas", "Central Ideas and Details", "Evidence in Texts", "Evidence in Graphs", "Inferences"),
      unit("Standard English Conventions", "Sentence Boundaries", "Subject and Verb Agreement", "Verb Forms", "Punctuation"),
      unit("Expression of Ideas", "Transitions", "Using Research Notes", "Pacing the Module", "Full Practice Set"),
    ],
    igcse: [
      unit("Reading", "Explicit and Implicit Meaning", "Writing a Summary", "The Writer’s Effect", "Selecting Evidence"),
      unit("Directed Writing", "Writing a Letter", "Writing a Speech", "Writing an Article", "Evaluating a Text"),
      unit("Composition", "Descriptive Writing", "Narrative Writing", "Strong Openings", "Varied Sentences"),
      unit("Accuracy", "Punctuation That Works", "Common Spelling Errors", "Tense Consistency", "Editing Under Time"),
    ],
  },

  social: {
    early: [
      unit("أنا ومدرستي", "خريطة مدرستي", "قواعد الصف", "من يعمل في المدرسة؟", "أساعد زميلي"),
      unit("بيتي وحيّي", "عائلتي", "أماكن في الحي", "عنواني", "آداب الطريق"),
      unit("وطني", "علم بلادي", "مدن بلادي", "مناسبات وطنية", "مهن تخدمنا"),
      unit("الزمن والمكان", "أمس واليوم وغدًا", "الجهات الأربع", "بيوت الأجداد", "كيف نسافر؟"),
    ],
    primary: [
      unit("الخرائط", "قراءة الخريطة", "مقياس الرسم", "الجهات الأصلية والفرعية", "خطوط الطول ودوائر العرض"),
      unit("بيئات بلادي", "السهل والجبل والصحراء", "المناخ", "الموارد الطبيعية", "السكان"),
      unit("حضارات قديمة", "كيف نعرف الماضي؟", "حضارات على ضفاف الأنهار", "الكتابة الأولى", "طرق التجارة"),
      unit("المواطنة", "الحقوق والواجبات", "العمل التطوعي", "كيف تُدار المدينة؟", "ترشيد الاستهلاك"),
    ],
    middle: [
      unit("الوطن العربي", "الموقع والأهمية", "تضاريس الوطن العربي", "المناخ والنبات", "السكان والمدن"),
      unit("من التاريخ الإسلامي", "الدولة الأموية", "الدولة العباسية", "العلماء والاختراعات", "الأندلس"),
      unit("الاقتصاد", "الزراعة", "الصناعة", "التجارة والموانئ", "الطاقة"),
      unit("العالم الحديث", "عصر الكشوف الجغرافية", "الثورة الصناعية", "حركات الاستقلال", "المنظمات الدولية"),
    ],
  },

  islamic: {
    early: [
      unit("عقيدتي", "الله خالق كل شيء", "أركان الإسلام", "أحب رسولي", "أركان الإيمان"),
      unit("عبادتي", "أتوضأ", "أوقات الصلاة", "صلاتي خطوة بخطوة", "دعائي"),
      unit("القرآن الكريم", "سورة الفاتحة", "سورة الإخلاص", "آداب التلاوة", "سورة الناس"),
      unit("أخلاقي", "الصدق", "برّ الوالدين", "آداب الطعام", "التحية"),
    ],
    primary: [
      unit("العبادات", "صفة الوضوء", "شروط الصلاة", "الصيام", "الزكاة"),
      unit("التلاوة", "أحكام المدّ", "آداب حامل القرآن", "تفسير سورة الضحى", "تفسير سورة العصر"),
      unit("السيرة", "مولد النبي ونشأته", "بداية الوحي", "الهجرة إلى المدينة", "المؤاخاة"),
      unit("الآداب", "الأمانة", "حق الجار", "آداب الحوار", "الرفق بالحيوان"),
    ],
    middle: [
      unit("التجويد", "أحكام النون الساكنة", "أحكام الميم الساكنة", "القلقلة", "أنواع المدود"),
      unit("الفقه", "الطهارة", "صلاة الجماعة", "زكاة المال", "مناسك الحج"),
      unit("الحديث", "كيف وصلنا الحديث؟", "حديث: إنما الأعمال بالنيات", "حديث: الدين النصيحة", "حفظ اللسان"),
      unit("السيرة", "صلح الحديبية", "فتح مكة", "حجة الوداع", "الخلفاء الراشدون"),
    ],
  },

  physics: {
    secondary: [
      unit("الحركة", "الإزاحة والسرعة المتجهة", "التسارع", "السقوط الحر", "المقذوفات"),
      unit("القوى", "قوانين نيوتن للحركة", "الاحتكاك", "الشغل والطاقة", "الزخم"),
      unit("الكهرباء", "التيار والجهد", "قانون أوم", "التوصيل على التوالي والتوازي", "الحث الكهرومغناطيسي"),
      unit("الموجات والفيزياء الحديثة", "خصائص الموجات", "التداخل والحيود", "الظاهرة الكهروضوئية", "النشاط الإشعاعي"),
    ],
    igcse: [
      unit("Motion and Forces", "Speed and Acceleration", "Forces and Newton’s Laws", "Moments", "Momentum"),
      unit("Energy", "Work and Power", "Thermal Energy Transfer", "Energy Resources", "Efficiency"),
      unit("Waves", "Properties of Waves", "Reflection and Refraction", "The Electromagnetic Spectrum", "Sound"),
      unit("Electricity and Magnetism", "Current and Voltage", "Series and Parallel Circuits", "Electromagnetism", "Transformers"),
    ],
  },

  chemistry: {
    secondary: [
      unit("بنية المادة", "نماذج الذرة", "التوزيع الإلكتروني", "الجدول الدوري", "الروابط الكيميائية"),
      unit("الحساب الكيميائي", "المول", "وزن المعادلات", "التركيز", "نسبة الناتج"),
      unit("التفاعلات", "سرعة التفاعل", "الاتزان الكيميائي", "الأحماض والقواعد", "الأكسدة والاختزال"),
      unit("الكيمياء العضوية", "الهيدروكربونات", "التسمية", "المجموعات الوظيفية", "البوليمرات"),
    ],
    igcse: [
      unit("Atoms and Bonding", "Atomic Structure", "Ionic Bonding", "Covalent Bonding", "Metals"),
      unit("Quantities", "The Mole", "Balancing Equations", "Concentration", "Percentage Yield"),
      unit("Reactions", "Rates of Reaction", "Acids, Bases and Salts", "Electrolysis", "Redox"),
      unit("Organic Chemistry", "Alkanes and Alkenes", "Alcohols", "Polymers", "Fractional Distillation"),
    ],
  },

  biology: {
    secondary: [
      unit("الخلية", "تركيب الخلية", "النقل عبر الغشاء", "انقسام الخلية", "الإنزيمات"),
      unit("الوراثة", "تركيب DNA", "بناء البروتين", "قوانين مندل", "الطفرات"),
      unit("أجهزة الجسم", "الجهاز العصبي", "الهرمونات", "جهاز المناعة", "التنفس الخلوي"),
      unit("النبات والبيئة", "البناء الضوئي", "النقل في النبات", "انتقال الطاقة في النظام البيئي", "التنوع الحيوي"),
    ],
    igcse: [
      unit("Cells", "Cell Structure", "Diffusion and Osmosis", "Enzymes", "Cell Division"),
      unit("The Human Body", "Digestion", "The Heart and Circulation", "Gas Exchange", "The Nervous System"),
      unit("Plants", "Photosynthesis", "Transport in Plants", "Plant Hormones", "Reproduction in Plants"),
      unit("Inheritance and Ecosystems", "DNA and Genes", "Monohybrid Crosses", "Food Webs", "The Carbon Cycle"),
    ],
  },

  digital: {
    primary: [
      unit("جهازي", "أجزاء الحاسوب", "الملفات والمجلدات", "أكتب مستندًا", "أبحث بذكاء"),
      unit("أبرمج", "أول برنامج لي", "الأوامر بالترتيب", "التكرار", "إذا حدث كذا"),
      unit("أصمّم", "عرض تقديمي", "أحرّر صورة", "ألوان وخطوط", "ملصق لمدرستي"),
      unit("آمن على الإنترنت", "كلمة مرور قوية", "معلوماتي الشخصية", "التنمّر الإلكتروني", "أتحقّق من الخبر"),
    ],
    middle: [
      unit("التفكير البرمجي", "الخوارزميات", "المخططات الانسيابية", "المتغيرات", "الحلقات والشروط"),
      unit("البيانات", "الجداول الحسابية", "الدوال في الجداول", "الرسوم البيانية", "تنظيم البيانات"),
      unit("الشبكات", "كيف يعمل الإنترنت؟", "صفحة ويب بسيطة", "الحوسبة السحابية", "أمن المعلومات"),
      unit("تقنيات حديثة", "ما الذكاء الاصطناعي؟", "الروبوت", "إنترنت الأشياء", "مشروعي الرقمي"),
    ],
  },
};
