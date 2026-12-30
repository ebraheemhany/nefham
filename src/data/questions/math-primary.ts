/** Grades 4 to 6. Numbers are drawn fresh every time; the wrong options are the mistakes students really make. */
import { between, mix, pick, pointed, say, shuffled, written as text, type Bank, type Bit, type Question, type Random } from "./types";
import type { FractionValue } from "@/data/lesson-content";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const simple = ([a, b]: FractionValue): FractionValue => [a / gcd(a, b), b / gcd(a, b)];
const same = (x: FractionValue, y: FractionValue) => x[0] * y[1] === y[0] * x[1];
const line = (...parts: Bit[]): Bit[] => parts;

/** Fractions as options: none of the wrong ones may equal the right one under another name. */
function fractions(random: Random, right: FractionValue, wrong: FractionValue[]) {
  const extra: FractionValue[] = [[right[0] + 1, right[1]], [right[0], right[1] + 1], [right[0] + 1, right[1] + 2], [right[0] + 2, right[1] + 1]];
  const kept: FractionValue[] = [];
  for (const option of [...wrong, ...extra]) if (option[0] > 0 && option[1] > 0 && !same(option, right) && !kept.some((k) => same(k, option))) kept.push(option);
  return mix(random, [right], kept.map((option) => [option]));
}
/** Numbers as options. Wrong ones must stay positive. */
const numbers = (random: Random, right: number, wrong: number[], unit = "") => {
  const show = (n: number) => `${text(n)}${unit}`;
  const spare = [right + 1, right + 2, right + 10, right + 20].filter((n) => Number.isInteger(right) || n > 0);
  return mix(random, show(right), [...wrong, ...spare].filter((n) => n > 0 && Math.abs(n - right) > 1e-9).map(show));
};

function meaning(random: Random): Question {
  const b = pick(random, [5, 7, 8, 9]);
  const a = between(random, 2, b === 8 ? 3 : Math.floor(b / 2));
  const story = pick(random, ["قُسّمت فطيرة إلى {b} أجزاء متساوية، وأُخذ منها {a}. ما الكسر الذي أُخذ؟", "قُسّم لوح شوكولاتة إلى {b} أجزاء متساوية، وأُخذ منها {a}. ما الكسر الذي أُخذ؟", "قُسّم شريط ورق إلى {b} أجزاء متساوية، وأُخذ منها {a}. ما الكسر الذي أُخذ؟"]);
  return {
    prompt: say(story, { a, b }),
    ...fractions(random, [a, b], [[b - a, b], [a, b - a], [b, a]]),
    why: line(say("المقام عدد الأجزاء كلها، والبسط عدد الأجزاء المأخوذة:"), [a, b]),
  };
}
function equivalent(random: Random): Question {
  const [a, b] = pick<FractionValue>(random, [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8]]);
  const k = between(random, 2, 5);
  return {
    prompt: line(say("أي كسر يساوي"), [a, b], say("؟")),
    ...fractions(random, [a * k, b * k], [[a + k, b + k], [a * k, b], [a, b * k]]),
    why: line(say("نضرب البسط والمقام في العدد نفسه، وهو {k}:", { k }), { sum: [[a, b], "=", [a * k, b * k]] }),
  };
}
function simplest(random: Random): Question {
  const right = pick<FractionValue>(random, [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6]]);
  const k = between(random, 2, 6);
  const [a, b]: FractionValue = [right[0] * k, right[1] * k];
  return {
    prompt: line(say("ما أبسط صورة للكسر"), [a, b], say("؟")),
    ...fractions(random, right, [[Math.max(1, a - k), b - k], [right[0], right[1] + 1], [right[0] + 1, right[1] + 1]]),
    why: line(say("نقسم البسط والمقام على {k}:", { k }), { sum: [[a, b], "=", right] }),
  };
}
const addFractions = (sign: "+" | "−") => (random: Random): Question => {
  for (;;) {
    const b = between(random, 2, 5);
    const k = between(random, 2, 4);
    const big = b * k;
    const a = between(random, 1, b - 1);
    const c = between(random, 1, big - 1);
    const top = sign === "+" ? a * k + c : a * k - c;
    if (top <= 0 || top >= big || gcd(a, b) > 1 || gcd(c, big) > 1) continue;
    const right = simple([top, big]);
    const careless: FractionValue = sign === "+" ? [a + c, b + big] : [Math.abs(a - c) || 1, big - b];
    return {
      prompt: line({ sum: [[a, b], sign, [c, big], "=", "؟"] }),
      ...fractions(random, right, [careless, [sign === "+" ? a + c : Math.abs(a - c) || 1, big], [top, big + b]]),
      why: line(say("نوحّد المقامات أولًا:"), { sum: [[a * k, big], sign, [c, big], "=", [top, big], ...(right[1] === big ? [] : (["=", right] as const))] }),
    };
  }
};

const places = ["الآحاد", "العشرات", "المئات", "الآلاف", "عشرات الآلاف", "مئات الآلاف"];
function placeValue(random: Random): Question {
  const digits = shuffled(random, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6);
  const n = Number(digits.join(""));
  const at = between(random, 1, 5);
  const digit = digits[5 - at];
  const value = digit * 10 ** at;
  return {
    prompt: say("ما قيمة الرقم {digit} في العدد {n}؟", { digit, n: text(n) }),
    ...numbers(random, value, [digit, value * 10, value / 10].filter((v) => v >= 1)),
    why: say("الرقم {digit} في خانة {place}، فقيمته {value}.", { digit, place: say(places[at]), value: text(value) }),
  };
}
function rounding(random: Random): Question {
  const [unit, task] = pick(random, [[100, "قرّب العدد {n} إلى أقرب مئة."], [1000, "قرّب العدد {n} إلى أقرب ألف."], [10000, "قرّب العدد {n} إلى أقرب عشرة آلاف."]] as const);
  let n = between(random, 12000, 98000);
  if (n % unit === 0) n += 37;
  const right = Math.round(n / unit) * unit;
  const down = Math.floor(n / unit) * unit;
  const next = Math.floor((n % unit) / (unit / 10));
  return {
    prompt: say(task, { n: text(n) }),
    ...numbers(random, right, [right === down ? down + unit : down, right + unit, Math.round(n / (unit / 10)) * (unit / 10), right - unit]),
    why: next >= 5 ? say("ننظر إلى الرقم الذي على يمين خانة التقريب، وهو {next}: 5 أو أكبر، فنزيد واحدًا.", { next }) : say("ننظر إلى الرقم الذي على يمين خانة التقريب، وهو {next}: أصغر من 5، فتبقى الخانة كما هي.", { next }),
  };
}
function multiply(random: Random): Question {
  const a = between(random, 12, 68), b = between(random, 2, 7) * 10 + between(random, 2, 9);
  const ones = b % 10, tens = Math.floor(b / 10), right = a * b;
  return {
    prompt: line({ sum: [a, "×", b, "=", "؟"] }),
    ...numbers(random, right, [a * ones + a * tens, right + 10, right - 100, right + 100]),
    why: say("نضرب في الآحاد: {ones}، ثم في العشرات: {tens}، ثم نجمع: {all}.", { ones: text(a * ones), tens: text(a * tens * 10), all: text(right) }),
  };
}
function divide(random: Random): Question {
  const b = between(random, 11, 24), right = between(random, 13, 48);
  return {
    prompt: line({ sum: [b * right, "÷", b, "=", "؟"] }),
    ...numbers(random, right, [right + 1, right - 1, right + 10, right - 10]),
    why: line(say("نتأكد بالضرب:"), { sum: [right, "×", b, "=", b * right] }),
  };
}
function remainder(random: Random): Question {
  const b = between(random, 6, 12), q = between(random, 11, 30), r = between(random, 1, b - 1), n = b * q + r;
  return {
    prompt: say(b > 10 ? "نوزّع أقلامًا عددها {n} على علب، في كل علبة {b} قلمًا. كم قلمًا يبقى؟" : "نوزّع أقلامًا عددها {n} على علب، في كل علبة {b} أقلام. كم قلمًا يبقى؟", { n, b }),
    ...numbers(random, r, [b - r, r + 1, q, b]),
    why: say("تمتلئ {boxes} علبة وتأخذ {used}، ويبقى {left}.", { boxes: q, used: b * q, left: r }),
  };
}

function toDecimal(random: Random): Question {
  const b = pick(random, [2, 4, 5, 10, 20, 25, 100]);
  let a = between(random, 1, b - 1);
  while (gcd(a, b) > 1) a = between(random, 1, b - 1);
  const right = a / b;
  const base = b <= 10 && b !== 4 ? 10 : 100;
  return {
    prompt: line(say("اكتب"), [a, b], say("في صورة عدد عشري.")),
    ...numbers(random, right, [Number(`0.${a}${b}`), right / 10, right * 10, Number(`${a}.${b}`), 1 - right].filter((n) => n < 100)),
    why: b === base ? line(say("المقام يحدّد عدد الخانات بعد الفاصلة:"), { sum: [[a, b], "=", text(right)] }) : line(say("نحوّل المقام إلى {base}:", { base }), { sum: [[a, b], "=", [right * base, base], "=", text(right)] }),
  };
}
function biggestDecimal(random: Random): Question {
  const d = between(random, 4, 8);
  const right = `0.${d}`;
  const wrong = [`0.${d - 1}${between(random, 5, 9)}`, `0.0${between(random, 5, 9)}`, `0.${d - 2}${between(random, 1, 9)}${between(random, 1, 9)}`];
  return {
    prompt: say("أي عدد هو الأكبر؟"),
    ...mix(random, pointed(right), wrong.map(pointed)),
    why: say("نقارن الأجزاء من عشرة أولًا: {d} هي الأكبر. عدد الأرقام بعد الفاصلة لا يحدّد الأكبر.", { d }),
  };
}
function addDecimals(random: Random): Question {
  const a = between(random, 11, 89), b = between(random, 101, 899);
  const x = a / 10, y = b / 100, right = (a * 10 + b) / 100;
  return {
    prompt: line({ sum: [text(x), "+", text(y), "=", "؟"] }),
    ...numbers(random, right, [(a + b) / 100, (a + b) / 10, right + 0.1, right + 1]),
    why: say("نضع الفاصلة تحت الفاصلة، ونكتب {x} في صورة {long}، ثم نجمع: {all}.", { x: text(x), long: pointed(x.toFixed(2)), all: text(right) }),
  };
}
function percent(random: Random): Question {
  const p = pick(random, [10, 20, 25, 50, 75]), n = between(random, 2, 15) * 20;
  const right = (p * n) / 100;
  return {
    prompt: say("كم يساوي {p}% من {n}؟", { p, n }),
    ...numbers(random, right, [n - right, n / p, n - p, right * 2].filter((v) => v > 0 && Number.isInteger(v))),
    why: line(say("{p}% تعني", { p }), [p, 100], say("من العدد:"), { sum: [n, "×", simple([p, 100]), "=", right] }),
  };
}

const angleNames = ["حادة", "قائمة", "منفرجة", "مستقيمة"];
function angle(random: Random): Question {
  const answer = between(random, 0, 3);
  const size = [between(random, 15, 85), 90, between(random, 95, 170), 180][answer];
  return {
    prompt: say("زاوية قياسها {size}°. ما نوعها؟", { size }),
    options: angleNames.map((name) => say(name)),
    answer,
    why: say(["أصغر من 90°، فهي حادة.", "تساوي 90°، فهي قائمة.", "بين 90° و180°، فهي منفرجة.", "تساوي 180°، فهي مستقيمة."][answer]),
  };
}
function sides(random: Random): Question {
  const answer = between(random, 0, 2), a = between(random, 5, 9);
  const lengths = [[a, a, a], [a, a, a + between(random, 1, 3)], [a, a + 1, a + 3]][answer];
  return {
    prompt: say("أطوال أضلاع مثلث: {lengths} سم. ما نوعه حسب أضلاعه؟", { lengths: shuffled(random, lengths).join(say("، ")) }),
    options: ["متساوي الأضلاع", "متساوي الساقين", "مختلف الأضلاع"].map((name) => say(name)),
    answer,
    why: say(["أضلاعه الثلاثة متساوية.", "فيه ضلعان متساويان، طول كل منهما {a} سم.", "لا يتساوى فيه أي ضلعين."][answer], { a }),
  };
}
function thirdAngle(random: Random): Question {
  const a = between(random, 7, 16) * 5, b = between(random, 4, 14) * 5, right = 180 - a - b;
  return {
    prompt: say("زاويتان في مثلث قياسهما {a}° و{b}°. ما قياس الزاوية الثالثة؟", { a, b }),
    ...numbers(random, right, [a + b, 180 - a, 180 - b, right + 10], "°"),
    why: say("مجموع زوايا المثلث 180°، ومجموع الزاويتين {sum}°، فالباقي {right}°.", { sum: a + b, right }),
  };
}
const rectangle = (area: boolean) => (random: Random): Question => {
  const w = between(random, 3, 9), l = w + between(random, 2, 7);
  const around = 2 * (l + w), inside = l * w;
  const unit = area ? say(" سم²") : say(" سم");
  return {
    prompt: say(area ? "مستطيل طوله {l} سم وعرضه {w} سم. ما مساحته؟" : "مستطيل طوله {l} سم وعرضه {w} سم. ما محيطه؟", { l, w }),
    ...numbers(random, area ? inside : around, [area ? around : inside, l + w, (area ? inside : around) + l], unit),
    why: area ? say("المساحة = الطول × العرض، أي {inside} سم².", { inside }) : say("المحيط مجموع الأضلاع الأربعة: {l} و{w} و{l} و{w}، أي {around} سم.", { l, w, around }),
  };
};
function volume(random: Random): Question {
  const a = between(random, 3, 8), b = between(random, 2, 6), c = between(random, 2, 5), right = a * b * c;
  return {
    prompt: say("صندوق طوله {a} سم وعرضه {b} سم وارتفاعه {c} سم. ما حجمه؟", { a, b, c }),
    ...numbers(random, right, [a + b + c, a * b, 2 * (a * b + b * c + a * c), right + a], say(" سم³")),
    why: say("الحجم = الطول × العرض × الارتفاع. مساحة القاعدة {base} سم²، نضربها في الارتفاع {c} فنحصل على {right} سم³.", { base: a * b, c, right }),
  };
}

export const mathPrimary: Bank = {
  "1-1": [meaning],
  "1-2": [equivalent, simplest],
  "1-3": [addFractions("+")],
  "1-4": [addFractions("−")],
  "2-1": [placeValue],
  "2-2": [rounding],
  "2-3": [multiply],
  "2-4": [divide, remainder],
  "3-1": [toDecimal],
  "3-2": [biggestDecimal],
  "3-3": [addDecimals],
  "3-4": [percent],
  "4-1": [angle],
  "4-2": [sides, thirdAngle],
  "4-3": [rectangle(true), rectangle(false)],
  "4-4": [volume],
};
