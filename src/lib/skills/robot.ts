/**
 * The robot's language: a small part of Python, read and run here, one step at a time.
 * Everything it accepts means the same in Python; only the robot's own commands are ours.
 */
export class CodeError extends Error {
  readonly line: number;
  readonly said: Said;
  constructor(text: string, line: number, params?: Said["params"]) {
    super(text);
    this.line = line;
    this.said = { text, params };
  }
}
/** Something to tell the student, in Arabic with gaps. Show it with t(text, params). */
export type Said = { text: string; params?: Record<string, string | number> };

type Test = { kind: "ask"; name: string } | { kind: "sure"; value: boolean } | { kind: "not"; test: Test } | { kind: "and" | "or"; left: Test; right: Test };
type Step =
  | { kind: "call"; name: string; line: number }
  | { kind: "for"; times: number; body: Step[]; line: number }
  | { kind: "while"; test: Test; body: Step[]; line: number }
  | { kind: "if"; branches: { test: Test | null; body: Step[]; line: number }[]; line: number };
export type Program = { steps: Step[]; own: Map<string, Step[]> };

export const commands = { move: "يتقدّم خطوة", left: "يستدير يسارًا", right: "يستدير يمينًا", take: "يأخذ النجمة" } as const;
export const questions = { star_here: "هل تحتي نجمة؟", wall_ahead: "هل الطريق أمامي مسدود؟", at_goal: "هل وصلت إلى العلم؟" } as const;
const words = ["for", "while", "if", "elif", "else", "def", "pass"];

/* ---------- Reading ---------- */
type Line = { indent: number; text: string; line: number };

/** How many letters to change to turn one word into another. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
function closest(word: string, among: string[]) {
  const best = among.map((item) => ({ item, far: distance(word.toLowerCase(), item) })).sort((a, b) => a.far - b.far)[0];
  return best && best.far <= Math.floor(best.item.length / 2) ? best.item : null;
}

export function read(source: string): Program {
  const lines: Line[] = source
    // Arabic keyboards write these for the same keys.
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\t/g, "    ")
    .split("\n")
    .map((raw, i) => {
      const text = raw.replace(/#.*$/, "").trimEnd();
      return { indent: text.length - text.trimStart().length, text: text.trim(), line: i + 1 };
    })
    .filter((line) => line.text);
  const own = new Map<string, Step[]>();
  let at = 0;
  /** Inside a def, a command may be used before the line that makes it. Outside, Python has not met it yet. */
  let making = 0;

  const known = () => [...Object.keys(commands), ...own.keys()];

  function test(text: string, line: number): Test {
    const part = text.trim();
    for (const kind of ["or", "and"] as const) {
      const cut = part.search(new RegExp(`\\s${kind}\\s`));
      if (cut > 0) return { kind, left: test(part.slice(0, cut), line), right: test(part.slice(cut + kind.length + 2), line) };
    }
    if (/^not\s/.test(part)) return { kind: "not", test: test(part.slice(4), line) };
    if (part === "True" || part === "False") return { kind: "sure", value: part === "True" };
    const ask = part.match(/^([A-Za-z_]\w*)\s*(\(\s*\))?$/);
    if (!ask) throw new CodeError(part ? "لم أفهم الشرط «{part}»." : "اكتب شرطًا قبل النقطتين.", line, { part });
    const [, name, brackets] = ask;
    if (!(name in questions)) {
      const near = closest(name, Object.keys(questions));
      throw new CodeError(near ? "لا أعرف {name}. هل تقصد {near}؟" : name in commands ? "{name}() أمر وليس سؤالًا. الشرط سؤال جوابه نعم أو لا، مثل at_goal()." : "لا أعرف السؤال {name}.", line, { name, near: `${near}()` });
    }
    if (!brackets) throw new CodeError("اكتب {name}() بقوسين.", line, { name });
    return { kind: "ask", name };
  }

  /** The lines under a line that ends with a colon. */
  function body(head: Line): Step[] {
    const first = lines[at];
    if (!first || first.indent <= head.indent) throw new CodeError("بعد النقطتين اكتب الأوامر التابعة في سطر جديد، وأزحها إلى اليمين بأربع مسافات.", head.line);
    return block(first.indent);
  }
  function opened(line: Line, word: string) {
    if (!line.text.endsWith(":")) throw new CodeError("سطر {word} ينتهي بنقطتين (:).", line.line, { word });
    return line.text.slice(word.length, -1).trim();
  }

  function block(indent: number): Step[] {
    const steps: Step[] = [];
    while (at < lines.length) {
      const line = lines[at];
      if (line.indent < indent) break;
      if (line.indent > indent) throw new CodeError("هذا السطر مزاح أكثر من السطر الذي قبله. احذف المسافات الزائدة من أوله.", line.line);
      at++;
      const word = line.text.match(/^[A-Za-z_]\w*/)?.[0] ?? "";
      if (word === "for") {
        const rest = opened(line, "for");
        const loop = rest.match(/^[A-Za-z_]\w*\s+in\s+range\(\s*(\d{1,3})\s*\)$/);
        if (!loop) throw new CodeError("يُكتب التكرار هكذا: for i in range(3):", line.line);
        steps.push({ kind: "for", times: Number(loop[1]), body: body(line), line: line.line });
      } else if (word === "while") {
        const condition = test(opened(line, "while"), line.line);
        steps.push({ kind: "while", test: condition, body: body(line), line: line.line });
      } else if (word === "if") {
        const branches: { test: Test | null; body: Step[]; line: number }[] = [];
        const condition = test(opened(line, "if"), line.line);
        branches.push({ test: condition, body: body(line), line: line.line });
        while (lines[at]?.indent === indent && /^(elif|else)\b/.test(lines[at].text)) {
          const next = lines[at++];
          const last = next.text.startsWith("else");
          const rest = opened(next, last ? "else" : "elif");
          if (last && rest) throw new CodeError("else لا يأخذ شرطًا. اكتب else: وحدها، أو استعمل elif.", next.line);
          branches.push({ test: last ? null : test(rest, next.line), body: body(next), line: next.line });
          if (last) break;
        }
        steps.push({ kind: "if", branches, line: line.line });
      } else if (word === "elif" || word === "else") {
        throw new CodeError("{word} تأتي مباشرة بعد if، وبالإزاحة نفسها.", line.line, { word });
      } else if (word === "def") {
        const name = opened(line, "def").match(/^([A-Za-z_]\w*)\s*\(\s*\)$/)?.[1];
        if (!name) throw new CodeError("يُكتب الأمر الجديد هكذا: def step():", line.line);
        if (name in commands || name in questions || words.includes(name)) throw new CodeError("الاسم {name} مستعمل. اختر اسمًا آخر لأمرك.", line.line, { name });
        // Known inside its own lines too, as in Python.
        own.set(name, []);
        making++;
        own.set(name, body(line));
        making--;
      } else if (line.text === "pass") {
        continue;
      } else {
        const call = line.text.match(/^([A-Za-z_]\w*)\s*(\(\s*\))?\s*;?$/);
        if (!call) {
          const several = line.text.match(/^([A-Za-z_]\w*\(\s*\)\s*){2,}$/);
          const sent = line.text.match(/^([A-Za-z_]\w*)\s*\((.+)\)$/);
          throw new CodeError(several ? "اكتب كل أمر في سطر وحده." : sent && known().includes(sent[1]) ? "{name}() لا يأخذ شيئًا بين القوسين. لتكراره استعمل for." : "لم أفهم «{text}».", line.line, { name: sent?.[1] ?? "", text: line.text });
        }
        const [, name, brackets] = call;
        const later = !known().includes(name) && lines.some((other) => new RegExp(`^def\\s+${name}\\s*\\(`).test(other.text));
        if (later && making === 0) throw new CodeError("ناديت {name}() قبل أن تصنعه. انقل def {name}(): إلى أول البرنامج.", line.line, { name });
        if (!later && !known().includes(name)) {
          const near = closest(name, [...known(), ...words]);
          throw new CodeError(name in questions ? "{name}() سؤال، ومكانه بعد if أو while." : near ? "لا أعرف {name}. هل تقصد {near}؟" : "لا أعرف الأمر {name}.", line.line, { name, near: near && words.includes(near) ? near : `${near}()` });
        }
        if (!brackets) throw new CodeError("اكتب {name}() بقوسين. القوسان يعنيان: نفّذ.", line.line, { name });
        steps.push({ kind: "call", name, line: line.line });
      }
    }
    return steps;
  }

  if (lines[0]?.indent > 0) throw new CodeError("أول سطر يبدأ من أول السطر، بلا مسافات قبله.", lines[0].line);
  const steps = block(0);
  if (steps.length === 0) throw new CodeError(own.size > 0 ? "كتبت أمرًا جديدًا ولم تستعمله. اكتب اسمه بقوسين في آخر البرنامج." : "اكتب أمرًا واحدًا على الأقل، مثل move().", lines.at(-1)?.line ?? 1);
  return { steps, own };
}

/* ---------- The world ---------- */
export type Cell = { ground: boolean; block: "rock" | "tree" | null; goal: boolean; star: boolean };
export type World = { cells: Cell[][]; width: number; start: Robot };
/** Heading: 0 north, 1 east, 2 south, 3 west. */
export type Robot = { column: number; row: number; heading: number };

/** Reads a map: . path, * star, G flag, o rock, t tree, N E S W the robot, Q the robot facing east on the flag. */
export function makeWorld(map: string[]): World {
  const width = Math.max(...map.map((row) => row.length));
  let start: Robot = { column: 0, row: 0, heading: 1 };
  const cells = map.map((line, row) =>
    Array.from({ length: width }, (_, column): Cell => {
      const char = line[column] ?? " ";
      const heading = "NESW".indexOf(char);
      if (heading >= 0 || char === "Q") start = { column, row, heading: char === "Q" ? 1 : heading };
      return { ground: char !== " ", block: char === "o" ? "rock" : char === "t" ? "tree" : null, goal: char === "G" || char === "Q", star: char === "*" };
    }),
  );
  return { cells, width, start };
}
const ahead = ({ column, row, heading }: Robot): Robot => ({ column: column + [0, 1, 0, -1][heading], row: row + [-1, 0, 1, 0][heading], heading });
const open = (world: World, { column, row }: Robot) => {
  const cell = world.cells[row]?.[column];
  return Boolean(cell?.ground && !cell.block);
};

/* ---------- Running ---------- */
export type Moment = {
  line: number;
  robot: Robot;
  /** "column,row" of every star taken so far. */
  taken: string[];
  did: "move" | "turn" | "take" | "look";
};
const MOST = 500;

/** Yields what happens after each line, and throws a CodeError where the robot cannot go on. */
export function* run(program: Program, world: World): Generator<Moment> {
  let robot = world.start;
  let taken: string[] = [];
  let count = 0;
  const here = () => `${robot.column},${robot.row}`;
  const tick = (line: number, did: Moment["did"]): Moment => {
    if (++count > MOST) throw new CodeError("دار البرنامج طويلًا ولم ينتهِ. هل يصل الشرط في while إلى نهايته؟", line);
    return { line, robot, taken, did };
  };
  const answer = (test: Test): boolean => {
    if (test.kind === "not") return !answer(test.test);
    if (test.kind === "sure") return test.value;
    if (test.kind !== "ask") return test.kind === "and" ? answer(test.left) && answer(test.right) : answer(test.left) || answer(test.right);
    const cell = world.cells[robot.row][robot.column];
    if (test.name === "at_goal") return cell.goal;
    if (test.name === "star_here") return cell.star && !taken.includes(here());
    return !open(world, ahead(robot));
  };

  function* go(steps: Step[], depth: number): Generator<Moment> {
    for (const step of steps) {
      if (step.kind === "for") {
        for (let i = 0; i < step.times; i++) {
          yield tick(step.line, "look");
          yield* go(step.body, depth);
        }
      } else if (step.kind === "while") {
        while (true) {
          yield tick(step.line, "look");
          if (!answer(step.test)) break;
          yield* go(step.body, depth);
        }
      } else if (step.kind === "if") {
        for (const branch of step.branches) {
          yield tick(branch.line, "look");
          if (branch.test === null || answer(branch.test)) {
            yield* go(branch.body, depth);
            break;
          }
        }
      } else if (step.name === "move") {
        const next = ahead(robot);
        if (!open(world, next)) throw new CodeError(world.cells[next.row]?.[next.column]?.block ? "أمام الروبوت حاجز، فلم يستطع التقدّم." : "لا طريق أمام الروبوت، فتوقّف قبل أن يسقط.", step.line);
        robot = next;
        yield tick(step.line, "move");
      } else if (step.name === "left" || step.name === "right") {
        robot = { ...robot, heading: (robot.heading + (step.name === "right" ? 1 : 3)) % 4 };
        yield tick(step.line, "turn");
      } else if (step.name === "take") {
        if (!world.cells[robot.row][robot.column].star || taken.includes(here())) throw new CodeError("لا توجد نجمة تحت الروبوت ليأخذها.", step.line);
        taken = [...taken, here()];
        yield tick(step.line, "take");
      } else {
        if (depth > 40) throw new CodeError("الأمر {name}() ينادي نفسه بلا توقف.", step.line, { name: step.name });
        yield tick(step.line, "look");
        yield* go(program.own.get(step.name) ?? [], depth + 1);
      }
    }
  }
  yield* go(program.steps, 0);
}

/** What is still missing once the program has ended. Null when the level is solved. */
export function missing(world: World, last: Pick<Moment, "robot" | "taken">): Said | null {
  const stars = world.cells.flat().filter((cell) => cell.star).length;
  const goal = world.cells[last.robot.row][last.robot.column].goal;
  if (!goal) return { text: "انتهى البرنامج ولم يصل الروبوت إلى العلم." };
  const left = stars - last.taken.length;
  if (left > 0) return left === 1 ? { text: "وصل الروبوت، وبقيت نجمة لم يأخذها." } : { text: "وصل الروبوت، وبقيت نجوم لم يأخذها، عددها {left}.", params: { left } };
  return null;
}

/** Lines that do something: neither empty nor a comment. */
export const linesOf = (source: string) => source.split("\n").filter((line) => line.replace(/#.*$/, "").trim()).length;
