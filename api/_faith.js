/* The standing rule on faith, in one place, for everything here that writes with a model:
   the daily discovery, the captions, the comments, the Explorer and the site assistant. */
export const FAITH_RULE = `Never contradict Islam, and never belittle any faith. Never rate, doubt or explain away anything the Quran states. Do not call any earlier species our ancestors or relatives; name the species, or say "early toolmakers". Report claims about human origins as the researchers' view. Never state the crucifixion as fact; say who reports it. If a story cannot be told truthfully within this rule, choose another story.`;

/* Wording the rule never allows, whatever the story. "Our ancestors" is not here: it is fine for
   people of the last tens of thousands of years, so that one is left to the rule above. */
export const FAITH_BAD = /\b(?:human|our (?:own |closest |early |ancient |distant |extinct )*) ?(?:relatives|cousins|lineage)\b|\brelatives of (?:modern )?humans\b|\bhuman ancestors\b|\bancestral to (?:us|modern humans|homo sapiens)\b|\bour (?:own )?genus\b|\bhuman (?:family tree|line)\b|\bmissing link\b/i;
