/* The owner's standing rule of 25 Dec 2026 on the pyramids and on tone, in one place, for
   everything here that writes with a model: the daily discovery, the captions, the comments,
   the Explorer and the site assistant. */
export const ORIGINS_RULE = `Never state as settled fact that the pyramids are about 4,500 years old, or that the pharaohs built them, and never use them as a flat yardstick of time ("older than the pyramids", "in the age of the pyramids"). Say who says so ("Egyptologists date it to around 2560 BCE", "credited to Khufu", "the date textbooks give") and say what that rests on. Do not state as fact that they are older either: the honest answer is that we do not know for sure. The same care goes for the Sphinx. Stay open to the unexpected: history is a series of rises and falls and not a straight line upwards, dates keep being pushed back, and we do not know how advanced earlier peoples were. Give the strongest version of an unusual idea before weighing it. Never lie, mislead or invent to be exciting, and never be dull.`;

/* Read one sentence at a time. Only Egypt's pyramids count: a Maya or Nubian pyramid with its own
   date passes, and so does a date or a builder that the sentence gives to someone. */
const EGYPT = /\b(?:great pyramid|step pyramid|giza|khufu|cheops|khafre|chephren|menkaure|djoser|sphinx|egypt\w*|pharaohs?)\b/i;
const PYRAMID = /\b(?:pyramids?|giza|sphinx)\b/i;
const ELSEWHERE = /\bpyramids? of (?!giza|egypt|khufu|khafre|menkaure|djoser)|\b(?:maya|mayan|aztec|mexic\w+|teotihuac\w+|cholula|chol\w+|nubian?|kush\w*|mero[eë]\w*|sudan\w*|peru\w*|caral|gunung|bosnia\w*|china|chinese|roman|cahokia)\b/i;
const SAID = /\b(?:egyptologists?|archaeologists?|historians?|scholars?|researchers?|textbooks?|conventional\w*|credited|attribut\w+|traditional\w*|accepted|standard|mainstream|dated (?:to|by|at)|dates? (?:it|them|the)|said to|thought|believed?|argues?|according|estimates?|may|might|could|perhaps|at least|if|whether|who built|how old)\b/i;
const YARDSTICK = /\b(?:older than|before|predates?|when|while|as|age of|era of|time of|after|since) (?:the )?(?:(?:first|great|egyptian|egypt['’]s) )*(?:pyramids?\b(?! of (?!giza|egypt))|giza\b)|\bpyramid[- ]age\b/i;
const AGE = /\b4[,.]?[4-7]\d\d[- ]years?\b|\b(?:four and a half|forty-(?:five|six|seven)|4\.[4-7]) (?:thousand|hundred|millennia)|\b2[,]?[4-6]\d\d (?:BCE|BC)\b/i;
const BUILDER = /\b(?:pharaohs?|khufu|cheops|khafre|chephren|menkaure|djoser|king)\b[^.;:]{0,30}\b(?:built|raised|erected|carved)\b|\b(?:built|raised|erected|carved) (?:by|for|under) (?:the |an? |king |egypt['’]?s? )*(?:pharaohs?|khufu|cheops|khafre|chephren|menkaure|djoser|king)\b/i;
const flat = (s) => PYRAMID.test(s) && !ELSEWHERE.test(s) && !SAID.test(s)
  && (YARDSTICK.test(s) || (EGYPT.test(s) && (AGE.test(s) || BUILDER.test(s))));

export const ORIGINS_BAD = { test: (text) => String(text).split(/(?<=[.!?])\s+/).some(flat) };
