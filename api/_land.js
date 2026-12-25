/**
 * Residual Continuum: naming the land around Jerusalem
 * ------------------------------------------------------------------
 * The owner's standing rule (22 Dec 2026): that land is called Palestine.
 * LAND_RULE goes into every prompt that writes for the site or the studio.
 * landWords() is the check on what a model wrote anyway. It changes only wording
 * that names the land. Names of institutions, titles, quotations, the state as an
 * actor and the ancient people and kingdom of Israel stay as they are.
 */

export const LAND_RULE = `Name the land around Jerusalem "Palestine", never "Israel", whatever the source calls it: "a cave in
Palestine", "a site in Palestine", not "a cave in Israel" or "an Israeli site". Keep "Israel" only in the exact name of an
institution (Israel Antiquities Authority), a title or a quotation, for the state as an actor, and for the ancient people or
kingdom of Israel. Do not comment on the choice of name.`;

const PLACES = "sites?|caves?|coasts?|coastlines?|deserts?|cit(?:y|ies)|towns?|villages?|valleys?|hills?|soil|waters|shores?";
const WHERE = "in|across|from|off|near|within|throughout|around|outside";
const NOT_THE_LAND = "(?!['’]s\\b|\\s+(?:and|or)\\s+Judah|\\s+(?:Antiquities|Museum|Exploration|Nature|Oriental|Finkelstein))";

export function landWords(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(new RegExp(`\\b((?:what is now|now part of) )(?:(?:northern|southern|central|coastal|eastern|western) )?Israel\\b${NOT_THE_LAND}`, "g"), (m) => m.replace("Israel", "Palestine"))
    .replace(new RegExp(`\\b(?:modern-day|present-day|modern|today['’]s) Israel\\b${NOT_THE_LAND}`, "g"), "Palestine")
    .replace(new RegExp(`\\b((?:${WHERE}) (?:(?:northern|southern|central|coastal|eastern|western) )?)Israel\\b${NOT_THE_LAND}`, "gi"), "$1Palestine")
    .replace(new RegExp(`\\b([Nn]orthern|[Ss]outhern|[Cc]entral|[Cc]oastal) Israel\\b${NOT_THE_LAND}`, "g"), "$1 Palestine")
    .replace(new RegExp(`\\b([Aa])n Israeli (${PLACES})\\b`, "g"), "$1 Palestinian $2")
    .replace(new RegExp(`\\bIsraeli (${PLACES})\\b`, "g"), "Palestinian $1");
}

/* A source that names the land in other words supports the name Palestine. */
export const namesTheLand = (source) => /\b(?:israel|west bank|gaza|jerusalem|galilee|negev|jud(?:a)?ean desert)/i.test(String(source || ""));
