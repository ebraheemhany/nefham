/** Everyday conversations. Written by hand; a teacher of each language should review them before launch. */
export type LanguageId = "en" | "fr" | "de";
export const languages: { id: LanguageId; name: string; /** For the voices of the device. */ voice: string }[] = [
  { id: "en", name: "الإنجليزية", voice: "en-GB" },
  { id: "fr", name: "الفرنسية", voice: "fr-FR" },
  { id: "de", name: "الألمانية", voice: "de-DE" },
];

export type SituationId = "hello" | "cafe" | "way" | "shop" | "travel" | "help";
export const situations: { id: SituationId; name: string; text: string }[] = [
  { id: "hello", name: "أول لقاء", text: "تحيّي شخصًا وتتعرّف إليه." },
  { id: "cafe", name: "في المقهى", text: "تطلب شيئًا وتسأل عن الحساب." },
  { id: "way", name: "في الطريق", text: "تسأل عن مكان وتفهم الجواب." },
  { id: "shop", name: "في المتجر", text: "تسأل عن السعر والمقاس." },
  { id: "travel", name: "في السفر", text: "تحجز وتسأل عن الموعد والبوابة." },
  { id: "help", name: "عند الحاجة", text: "تطلب المساعدة أو الطبيب." },
];

/** The Arabic is also the key to the meaning in the site's other languages. */
export type Phrase = { text: string; ar: string };
const p = (text: string, ar: string): Phrase => ({ text, ar });

export const phrases: Record<LanguageId, Record<SituationId, Phrase[]>> = {
  en: {
    hello: [
      p("Hi, how are you?", "مرحبًا، كيف حالك؟"),
      p("I'm fine, thank you.", "أنا بخير، شكرًا لك."),
      p("What's your name?", "ما اسمك؟"),
      p("Nice to meet you.", "سعدت بلقائك."),
      p("Where are you from?", "من أين أنت؟"),
      p("See you tomorrow!", "أراك غدًا!"),
    ],
    cafe: [
      p("Can I have a coffee, please?", "هل يمكنني أن أحصل على قهوة من فضلك؟"),
      p("I'd like some water.", "أريد بعض الماء."),
      p("With milk, please.", "مع الحليب من فضلك."),
      p("How much is it?", "كم ثمنه؟"),
      p("Can we have the bill, please?", "هل يمكننا أن نحصل على الحساب من فضلك؟"),
      p("It was delicious.", "كان لذيذًا."),
    ],
    way: [
      p("Excuse me, where is the station?", "عفوًا، أين المحطة؟"),
      p("Go straight ahead.", "امشِ إلى الأمام مباشرة."),
      p("Turn left at the corner.", "انعطف يسارًا عند الزاوية."),
      p("Is it far from here?", "هل هو بعيد من هنا؟"),
      p("It's next to the bank.", "إنه بجانب البنك."),
      p("I'm lost.", "لقد ضللت الطريق."),
    ],
    shop: [
      p("I'm just looking, thanks.", "أنا أتفرّج فقط، شكرًا."),
      p("How much does this cost?", "كم ثمن هذا؟"),
      p("Do you have a bigger size?", "هل عندكم مقاس أكبر؟"),
      p("Can I try it on?", "هل يمكنني أن أجرّبه؟"),
      p("It's too expensive.", "إنه غالٍ جدًا."),
      p("I'll take it.", "سآخذه."),
    ],
    travel: [
      p("I have a reservation.", "عندي حجز."),
      p("What time does the train leave?", "في أي ساعة يغادر القطار؟"),
      p("One ticket to London, please.", "تذكرة واحدة إلى لندن من فضلك."),
      p("Here is my passport.", "هذا جواز سفري."),
      p("Where is the gate?", "أين البوابة؟"),
      p("I've lost my bag.", "أضعت حقيبتي."),
    ],
    help: [
      p("Can you help me, please?", "هل يمكنك مساعدتي من فضلك؟"),
      p("I don't feel well.", "لا أشعر أنني بخير."),
      p("My head hurts.", "رأسي يؤلمني."),
      p("I need a doctor.", "أحتاج إلى طبيب."),
      p("Where is the pharmacy?", "أين الصيدلية؟"),
      p("Call an ambulance!", "اتصل بالإسعاف!"),
    ],
  },
  fr: {
    hello: [
      p("Bonjour, comment allez-vous ?", "مرحبًا، كيف حالك؟"),
      p("Je vais bien, merci.", "أنا بخير، شكرًا."),
      p("Comment vous appelez-vous ?", "ما اسمك؟"),
      p("Je m'appelle Adam.", "اسمي آدم."),
      p("D'où venez-vous ?", "من أين أنت؟"),
      p("À demain !", "إلى الغد!"),
    ],
    cafe: [
      p("Je voudrais un café, s'il vous plaît.", "أريد قهوة من فضلك."),
      p("Je voudrais de l'eau.", "أريد ماءً."),
      p("Avec du lait, s'il vous plaît.", "مع الحليب من فضلك."),
      p("C'est combien ?", "كم الثمن؟"),
      p("L'addition, s'il vous plaît.", "الحساب من فضلك."),
      p("C'était délicieux.", "كان لذيذًا."),
    ],
    way: [
      p("Excusez-moi, où est la gare ?", "عفوًا، أين محطة القطار؟"),
      p("Allez tout droit.", "امشِ إلى الأمام مباشرة."),
      p("Tournez à gauche.", "انعطف يسارًا."),
      p("C'est loin d'ici ?", "هل هو بعيد من هنا؟"),
      p("C'est à côté de la banque.", "إنه بجانب البنك."),
      p("Je cherche cette adresse.", "أبحث عن هذا العنوان."),
    ],
    shop: [
      p("Je regarde, merci.", "أنا أتفرّج، شكرًا."),
      p("Combien ça coûte ?", "كم ثمن هذا؟"),
      p("Avez-vous une taille plus grande ?", "هل عندكم مقاس أكبر؟"),
      p("Je peux l'essayer ?", "هل يمكنني أن أجرّبه؟"),
      p("C'est trop cher.", "إنه غالٍ جدًا."),
      p("Je le prends.", "سآخذه."),
    ],
    travel: [
      p("J'ai une réservation.", "عندي حجز."),
      p("À quelle heure part le train ?", "في أي ساعة يغادر القطار؟"),
      p("Un billet pour Paris, s'il vous plaît.", "تذكرة واحدة إلى باريس من فضلك."),
      p("Voici mon passeport.", "هذا جواز سفري."),
      p("Où est la porte d'embarquement ?", "أين بوابة الصعود إلى الطائرة؟"),
      p("J'ai perdu mon sac.", "أضعت حقيبتي."),
    ],
    help: [
      p("Pouvez-vous m'aider ?", "هل يمكنك مساعدتي؟"),
      p("Je ne me sens pas bien.", "لا أشعر أنني بخير."),
      p("J'ai mal à la tête.", "رأسي يؤلمني."),
      p("J'ai besoin d'un médecin.", "أحتاج إلى طبيب."),
      p("Où est la pharmacie ?", "أين الصيدلية؟"),
      p("Appelez une ambulance !", "اتصل بالإسعاف!"),
    ],
  },
  de: {
    hello: [
      p("Hallo, wie geht es Ihnen?", "مرحبًا، كيف حالك؟"),
      p("Mir geht es gut, danke.", "أنا بخير، شكرًا."),
      p("Wie heißen Sie?", "ما اسمك؟"),
      p("Ich heiße Adam.", "اسمي آدم."),
      p("Woher kommen Sie?", "من أين أنت؟"),
      p("Bis morgen!", "إلى الغد!"),
    ],
    cafe: [
      p("Ich möchte einen Kaffee, bitte.", "أريد قهوة من فضلك."),
      p("Ich möchte etwas Wasser.", "أريد بعض الماء."),
      p("Mit Milch, bitte.", "مع الحليب من فضلك."),
      p("Was kostet das?", "كم الثمن؟"),
      p("Die Rechnung, bitte.", "الحساب من فضلك."),
      p("Es war sehr lecker.", "كان لذيذًا جدًا."),
    ],
    way: [
      p("Entschuldigung, wo ist der Bahnhof?", "عفوًا، أين محطة القطار؟"),
      p("Gehen Sie geradeaus.", "امشِ إلى الأمام مباشرة."),
      p("Biegen Sie links ab.", "انعطف يسارًا."),
      p("Ist es weit von hier?", "هل هو بعيد من هنا؟"),
      p("Es ist neben der Bank.", "إنه بجانب البنك."),
      p("Ich suche diese Adresse.", "أبحث عن هذا العنوان."),
    ],
    shop: [
      p("Ich schaue mich nur um, danke.", "أنا أتفرّج فقط، شكرًا."),
      p("Wie viel kostet das?", "كم ثمن هذا؟"),
      p("Haben Sie das eine Nummer größer?", "هل عندكم مقاس أكبر؟"),
      p("Kann ich es anprobieren?", "هل يمكنني أن أجرّبه؟"),
      p("Das ist zu teuer.", "إنه غالٍ جدًا."),
      p("Ich nehme es.", "سآخذه."),
    ],
    travel: [
      p("Ich habe eine Reservierung.", "عندي حجز."),
      p("Wann fährt der Zug ab?", "في أي ساعة يغادر القطار؟"),
      p("Eine Fahrkarte nach Berlin, bitte.", "تذكرة واحدة إلى برلين من فضلك."),
      p("Hier ist mein Reisepass.", "هذا جواز سفري."),
      p("Wo ist das Gate?", "أين البوابة؟"),
      p("Ich habe meine Tasche verloren.", "أضعت حقيبتي."),
    ],
    help: [
      p("Können Sie mir helfen?", "هل يمكنك مساعدتي؟"),
      p("Mir geht es nicht gut.", "لا أشعر أنني بخير."),
      p("Ich habe Kopfschmerzen.", "رأسي يؤلمني."),
      p("Ich brauche einen Arzt.", "أحتاج إلى طبيب."),
      p("Wo ist die Apotheke?", "أين الصيدلية؟"),
      p("Rufen Sie einen Krankenwagen!", "اتصل بالإسعاف!"),
    ],
  },
};

/** "en-cafe" and back. */
export const stepsOf = () => languages.flatMap((language) => situations.map((situation) => `${language.id}-${situation.id}`));
export function findStep(step: string) {
  const [id, place] = step.split("-");
  const language = languages.find((item) => item.id === id);
  const situation = situations.find((item) => item.id === place);
  return language && situation ? { language, situation, list: phrases[language.id][situation.id] } : null;
}
