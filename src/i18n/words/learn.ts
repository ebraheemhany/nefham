import type { Texts } from "./texts";

/** Subject and lesson pages. */
export const learn = {
  "أتممته: ": ["Completed: ", "Terminée\u00a0: ", "Abgeschlossen: "],
  "شاهدت شرحه: ": ["Watched: ", "Vue\u00a0: ", "Angesehen: "],
  "فيه فيديو: ": ["Has a video: ", "Avec vidéo\u00a0: ", "Mit Video: "],
  "بلا فيديو بعد: ": ["No video yet: ", "Pas encore de vidéo\u00a0: ", "Noch kein Video: "],
  "فيديو درس {title}": ["Video for the lesson {title}", "Vidéo de la leçon {title}", "Video zur Lektion {title}"],
  "راجع": ["Review", "Revoir", "Wiederholen"],
  "أكمل": ["Continue", "Continuer", "Weiterlernen"],
  "شاهد": ["Watch", "Regarder", "Ansehen"],
  "{verb} درس\u00a0{title}": ["{verb}: {title}", "{verb}\u00a0: {title}", "{verb}: {title}"],
} satisfies Texts;
