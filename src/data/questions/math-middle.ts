/** Grades 7 to 9. Drawn fresh every time, like the primary bank. */
import { between, mix, pick, say, shuffled, type Bank, type Bit, type Question, type Random } from "./types";

const line = (...parts: Bit[]): Bit[] => parts;
/** The minus sign stays on the left of its number inside Arabic text. */
const signed = (n: number) => (n < 0 ? `\u2066−${-n}\u2069` : String(n));
const inBrackets = (n: number) => (n < 0 ? `\u2066(−${-n})\u2069` : String(n));
const numbers = (random: Random, right: number, wrong: number[], unit = "") => {
  const show = (n: number) => `${signed(n)}${unit}`;
  return mix(random, show(right), [...wrong, right + 1, right + 2, right + 3].filter((n) => n !== right && Number.isInteger(n)).map(show));
};
const positive = (random: Random, right: number, wrong: number[], unit = "") => numbers(random, right, wrong.filter((n) => n > 0), unit);

function integers(random: Random): Question {
  const a = between(random, 3, 12);
  let b = between(random, 2, 14);
  if (a === b) b += 1;
  if (random() < 0.5) {
    const right = b - a;
    return { prompt: line({ sum: [inBrackets(-a), "+", b, "=", "؟"] }), ...numbers(random, right, [-right, a + b, -(a + b)]), why: say("إشارتان مختلفتان: نطرح الأصغر من الأكبر، ونأخذ إشارة الأكبر. الناتج {right}.", { right: signed(right) }) };
  }
  const right = a + b;
  return { prompt: line({ sum: [a, "−", inBrackets(-b), "=", "؟"] }), ...numbers(random, right, [a - b, b - a, -right]), why: say("طرح عدد سالب يساوي جمع معكوسه: {a} زائد {b} يساوي {right}.", { a, b, right }) };
}
function order(random: Random): Question {
  const a = between(random, 2, 12), b = between(random, 2, 9), c = between(random, 2, 9), right = a + b * c;
  return { prompt: line({ sum: [a, "+", b, "×", c, "=", "؟"] }), ...positive(random, right, [(a + b) * c, a * b + c, a + b + c]), why: say("الضرب قبل الجمع: {product} أولًا، ثم نضيف {a}.", { product: b * c, a }) };
}
function powers(random: Random): Question {
  if (random() < 0.5) {
    const a = between(random, 4, 13);
    return { prompt: say("ما قيمة {power}؟", { power: `\u2066${a}²\u2069` }), ...positive(random, a * a, [a * 2, a + 2, a * a + a]), why: say("مربع العدد هو العدد مضروبًا في نفسه: {a} في {a} يساوي {square}، وليس {a} في 2.", { a, square: a * a }) };
  }
  const a = between(random, 5, 15);
  return { prompt: say("ما الجذر التربيعي الموجب للعدد {square}؟", { square: a * a }), ...positive(random, a, [(a * a) / 2, a + 1, a - 1, a * 2]), why: say("لأن {a} في {a} يساوي {square}.", { a, square: a * a }) };
}
function proportion(random: Random): Question {
  const rate = between(random, 6, 15), a = between(random, 3, 6), b = a + between(random, 1, 4), right = rate * b;
  return {
    prompt: say("تنتج آلة {made} قطعة في {a} ساعات. كم قطعة تنتج في {b} ساعات بالمعدل نفسه؟", { made: rate * a, a, b }),
    ...positive(random, right, [rate * a + (b - a), rate * a + b, right + rate]),
    why: say("معدّلها في الساعة {rate}، وفي {b} ساعات تنتج {right}.", { rate, b, right }),
  };
}
function evaluate(random: Random): Question {
  const x = say("س");
  if (random() < 0.5) {
    const a = between(random, 3, 7), b = between(random, 2, 9);
    return { prompt: say("بسّط: {a}س + {b}س", { a, b }), ...mix(random, `${a + b}${x}`, [`${a + b}${x}²`, `${a * b}${x}`, `${a * b}${x}²`]), why: say("حدّان متشابهان: نجمع المعاملين، {a} و{b}، ويبقى س كما هو.", { a, b }) };
  }
  const a = between(random, 2, 7), b = between(random, 1, 9), n = between(random, 2, 8), right = a * n + b;
  return { prompt: say("ما قيمة {a}س + {b} عندما س = {n}؟", { a, b, n }), ...positive(random, right, [a + n + b, a * (n + b), a * 10 + n + b]), why: say("نضع {n} مكان س: {a} في {n} يساوي {product}، ثم نضيف {b}.", { n, a, product: a * n, b }) };
}
function equation(random: Random): Question {
  const a = between(random, 2, 8), x = between(random, 2, 12), b = between(random, 2, 15), c = a * x + b;
  return { prompt: say("حل المعادلة: {a}س + {b} = {c}", { a, b, c }), ...positive(random, x, [c - b, x + b, x + 1, x - 1]), why: say("نطرح {b} من الطرفين: {a}س = {rest}، ثم نقسم على {a}: س = {x}.", { a, b, x, rest: c - b }) };
}
function inequality(random: Random): Question {
  const a = between(random, 2, 6), x = between(random, 3, 10), b = between(random, 1, 9), c = a * x + b;
  return { prompt: say("ما أكبر عدد صحيح س يجعل {a}س + {b} أصغر من {c}؟", { a, b, c }), ...positive(random, x - 1, [x, x + 1, c - b]), why: say("عند س = {x} يتساوى الطرفان، ونحن نريد الأصغر، فأكبر عدد صحيح هو {right}.", { x, right: x - 1 }) };
}
function factor(random: Random): Question {
  const p = between(random, 2, 6), q = p + between(random, 1, 4);
  const x = say("س");
  const pair = (m: number, n: number) => `(${x} + ${m})(${x} + ${n})`;
  return { prompt: say("حلّل: س² + {sum}س + {product}", { sum: p + q, product: p * q }), ...mix(random, pair(p, q), [pair(1, p * q), pair(p, q + 1), pair(p + 1, q)]), why: say("نبحث عن عددين مجموعهما {sum} وحاصل ضربهما {product}: هما {p} و{q}.", { sum: p + q, product: p * q, p, q }) };
}
function parallel(random: Random): Question {
  const a = between(random, 8, 16) * 5;
  const size = a === 90 ? 65 : a;
  const alternate = random() < 0.5;
  const right = alternate ? size : 180 - size;
  return {
    prompt: say(alternate ? "مستقيمان متوازيان يقطعهما ثالث، وإحدى الزوايا الداخلية {size}°. ما قياس الزاوية الداخلية المتبادلة معها؟" : "مستقيمان متوازيان يقطعهما ثالث، وإحدى الزوايا الداخلية {size}°. ما قياس الزاوية الداخلية التي معها في الجهة نفسها من القاطع؟", { size }),
    ...positive(random, right, [180 - right, 90, right + 10], "°"),
    why: alternate ? say("الزاويتان المتبادلتان داخليًا متساويتان عند توازي المستقيمين.") : say("مجموع الزاويتين الداخليتين في جهة واحدة 180°، فالباقي {right}°.", { right }),
  };
}
function congruent(random: Random): Question {
  const [ab, bc, ca] = shuffled(random, [5, 6, 7, 8, 9]).slice(0, 3);
  return {
    prompt: say("المثلث أ ب ج يطابق المثلث د هـ و بالترتيب نفسه. أ ب = {ab} سم، ب ج = {bc} سم، ج أ = {ca} سم. ما طول هـ و؟", { ab, bc, ca }),
    ...positive(random, bc, [ab, ca, ab + bc], say(" سم")),
    why: say("الرأس هـ يقابل ب، والرأس و يقابل ج، فالضلع هـ و يساوي ب ج، أي {bc} سم.", { bc }),
  };
}
function pythagoras(random: Random): Question {
  const [a, b, c] = pick(random, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
  if (random() < 0.5) return { prompt: say("مثلث قائم الزاوية، ضلعا القائمة {a} سم و{b} سم. ما طول الوتر؟", { a, b }), ...positive(random, c, [a + b, b - a, c + 2], say(" سم")), why: say("مربع الوتر = {aa} + {bb} = {cc}، فالوتر {c} سم.", { aa: a * a, bb: b * b, cc: c * c, c }) };
  return { prompt: say("مثلث قائم الزاوية، وتره {c} سم وأحد ضلعي القائمة {a} سم. ما طول الضلع الآخر؟", { c, a }), ...positive(random, b, [c - a, c + a, b + 1], say(" سم")), why: say("مربع الضلع = {cc} ناقص {aa}، أي {bb}، فالضلع {b} سم.", { cc: c * c, aa: a * a, bb: b * b, b }) };
}
function circle(random: Random): Question {
  const r = pick(random, [7, 14, 21]), around = (2 * 22 * r) / 7, area = (22 * r * r) / 7;
  const wantArea = random() < 0.5;
  return {
    prompt: [say(wantArea ? "دائرة نصف قطرها {r} سم. ما مساحتها؟ (ط =" : "دائرة نصف قطرها {r} سم. ما محيطها؟ (ط =", { r }), [22, 7], ")"],
    ...positive(random, wantArea ? area : around, [wantArea ? around : area, around / 2, (wantArea ? area : around) * 2], wantArea ? say(" سم²") : say(" سم")),
    why: wantArea ? say("المساحة = ط × نق²، ونصف القطر في نفسه {rr}، فالناتج {area} سم².", { rr: r * r, area }) : say("المحيط = 2 × ط × نق، أي {around} سم.", { around }),
  };
}
function average(random: Random): Question {
  const mean = between(random, 8, 20), d = between(random, 1, 3), e = between(random, 4, 6);
  const list = shuffled(random, [mean - e, mean - d, mean + 1, mean + d + 1, mean + e - 2]);
  const sorted = [...list].sort((x, y) => x - y);
  if (random() < 0.5) return { prompt: say("ما المتوسط الحسابي للأعداد: {list}؟", { list: list.join(say("، ")) }), ...positive(random, mean, [sorted[2], mean + 2, mean - 1, sorted[4]]), why: say("المجموع {sum}، نقسمه على عددها وهو 5: {mean}.", { sum: mean * 5, mean }) };
  return { prompt: say("ما الوسيط للأعداد: {list}؟", { list: list.join(say("، ")) }), ...positive(random, sorted[2], [list[2], mean, sorted[1], sorted[3]]), why: say("نرتّبها: {sorted}. العدد في الوسط هو {middle}.", { sorted: sorted.join(say("، ")), middle: sorted[2] }) };
}
function sector(random: Random): Question {
  const p = pick(random, [10, 20, 25, 30, 40, 50]), right = p * 3.6;
  return { prompt: say("يمثّل قطاع في رسم دائري {p}% من الطلاب. ما قياس زاويته؟", { p }), ...positive(random, right, [p, 180 - right, right / 2, 360 - right], "°"), why: say("الدائرة كلها 360°، و{p}% منها {right}°.", { p, right }) };
}
function chance(random: Random): Question {
  const red = between(random, 3, 6), blue = red + between(random, 1, 5), all = red + blue;
  return {
    prompt: say(blue > 10 ? "في كيس {red} كرات حمراء و{blue} كرة زرقاء. نسحب كرة دون أن ننظر. ما احتمال أن تكون حمراء؟" : "في كيس {red} كرات حمراء و{blue} كرات زرقاء. نسحب كرة دون أن ننظر. ما احتمال أن تكون حمراء؟", { red, blue }),
    ...mix(random, [[red, all]], [[[red, blue]], [[blue, all]], [[1, all]]]),
    why: [say("الكرات الحمراء {red} من أصل {all}:", { red, all }), [red, all]],
  };
}
function readTable(random: Random): Question {
  const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء"].map((day) => say(day));
  const sold = shuffled(random, [12, 15, 18, 21, 24, 27, 30]).slice(0, 4);
  const high = Math.max(...sold), low = Math.min(...sold), right = high - low;
  return {
    prompt: say("يبيّن الجدول عدد الكتب المستعارة من المكتبة. ما الفرق بين أكثر يوم وأقل يوم؟"),
    table: [[say("اليوم"), ...days], [say("الكتب"), ...sold.map(String)]],
    ...positive(random, right, [high, low, Math.abs(sold[0] - sold[3]), high + low]),
    why: say("الأكثر {high} والأقل {low}، والفرق {right}.", { high, low, right }),
  };
}

export const mathMiddle: Bank = {
  "1-1": [integers], "1-2": [order], "1-3": [powers], "1-4": [proportion],
  "2-1": [evaluate], "2-2": [equation], "2-3": [inequality], "2-4": [factor],
  "3-1": [parallel], "3-2": [congruent], "3-3": [pythagoras], "3-4": [circle],
  "4-1": [average], "4-2": [sector], "4-3": [chance], "4-4": [readTable],
};
