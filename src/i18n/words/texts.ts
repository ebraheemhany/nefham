/** The Arabic text, then what it says in English, French and German. Gaps such as {name} keep their names. */
export type Texts = Record<string, readonly [en: string, fr: string, de: string]>;
