/* The standing rule on faith, in one place, for everything here that writes with a model:
   the daily discovery, the captions, the comments, the Explorer and the site assistant. */
export const FAITH_RULE = `Never contradict Islam, and never belittle any faith. Never rate, doubt or explain away anything the Quran states. Do not call any earlier species our ancestors or relatives; name the species, or say "early toolmakers". Report claims about human origins as the researchers' view. Never state the crucifixion as fact; say who reports it. Never say that early humans or Homo sapiens mixed with, or had children with, Neanderthals, Denisovans or any other kind of human, or that people today carry their DNA or genes; the finds themselves, their dates and the genomes read from old bones are fine. If a story cannot be told truthfully within this rule, choose another story.`;

/* Wording the rule never allows, whatever the story. "Our ancestors" is not here: it is fine for
   people of the last tens of thousands of years, so that one is left to the rule above. */
const KIN = /\b(?:human|our (?:own |closest |early |ancient |distant |extinct )*) ?(?:relatives|cousins|lineage)\b|\brelatives of (?:modern )?humans\b|\bhuman ancestors\b|\bancestral to (?:us|modern humans|homo sapiens)\b|\bour (?:own )?genus\b|\bhuman (?:family tree|line)\b|\bmissing link\b/i;

/* The owner's rule of 25 Dec 2026: no mixing between our species and other kinds of human, and no
   DNA of theirs in people today. Read one sentence at a time, so a genome read from an old bone,
   DNA in cave dirt, or Denny's Neanderthal mother and Denisovan father still pass. */
const OTHERS = /\b(?:neanderth?als?|denisovans?|homo erectus|(?:archaic|extinct|other|ghost) (?:humans?|hominins?|lineages?|populations?))\b/i;
const US = /\b(?:homo sapiens|sapiens|modern humans?|modern people|early humans?|our species|our ancestors|people (?:today|alive|living)|living people|present-day|non-african|(?:people|everyone|populations?) (?:\w+ ){0,3}outside (?:of )?africa|tibetans?|papuans?|us|we|our)\b/i;
const MIXED = /\binterbre\w+|\bintrogress\w+|\badmix\w+|\bhybridi[sz]\w+|\bmixed with\b|\bmixing with\b|\bhad children\b|\bmated\b/i;
const CARRY = /\b(?:carry|carries|carried|inherit\w*|share[sd]?|lives? on|survives?|still in|ancestry|passed (?:on|down))\b/i;
const mixes = (s) => OTHERS.test(s) && US.test(s) && (MIXED.test(s) || (CARRY.test(s) && /\b(?:dna|genes?|genomes?|gene variants?|ancestry)\b/i.test(s)));

export const FAITH_BAD = { test: (text) => KIN.test(text) || String(text).split(/(?<=[.!?])\s+/).some(mixes) };
