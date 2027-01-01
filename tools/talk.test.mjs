/* Who may the studio answer? Run: node tools/talk.test.mjs. Nothing is sent and no model is asked. */
const ROOT = process.env.RC || new URL("../api/", import.meta.url).href;
const { lay, choose, crowd, closing, heated, ruling, transcript } = await import(ROOT + "_talk.js");
const ids = { ig: "@residualcontinuum", pageId: "100" }, NOW = Date.parse("2027-01-10T12:00:00Z"), ago = h => new Date(NOW - h * 3600e3).toISOString();
let bad = 0, n = 0;
const P = { us: { id: "100", name: "Residual Continuum" }, john: { id: "1", name: "John Stevens" }, ali: { id: "2", name: "Alistair Mabry" }, bo: { id: "3", name: "Bo Lind" } };
/* fb: [who, text, hours ago, { tag, parent, can }] */
function fb(top, rest, { blind = false, flat = true, noParent = false } = {}) {
  const mk = ([who, text, h, o = {}], id) => ({ id, message: (o.tag ? P[o.tag].name + " " : "") + text, created_time: ago(h), can_comment: o.can !== false, ...(blind && who !== "us" ? {} : { from: P[who] }), ...(o.tag && !blind ? { message_tags: [{ id: P[o.tag].id, name: P[o.tag].name }] } : {}), ...(noParent ? {} : { parent: { id: o.parent || "c" } }) });
  const c = mk(top, "c"); delete c.parent; const r = rest.map((x, i) => mk(x, "r" + i));
  if (flat) c.comments = { data: r }; else { c.comments = { data: r.filter(x => x.parent.id === "c").map(x => ({ ...x, comments: { data: r.filter(y => y.parent.id === x.id) } })) }; }
  return lay("facebook", c, ids);
}
const ig = (top, rest) => lay("instagram", { id: "c", username: top[0], text: top[1], timestamp: ago(top[2]), replies: { data: rest.map(([who, text, h], i) => ({ id: "r" + i, username: who === "us" ? "residualcontinuum" : who, text, timestamp: ago(h) })).reverse() } }, ids);
const t = (name, list, mode, id) => { n++; const g = choose(list, { now: NOW, since: 0 }); const ok = g.mode === mode && (!id || g.m.id === id); if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", name, "=>", g.mode || "silent: " + g.why, g.m ? g.m.id : ""); };

const fight = [["us", "BC and BCE count the same years.", 9], ["ali", "BCE has been used for over 150 years. If you could read you might know that!", 12, { tag: "john" }], ["john", "How long has AD and BC been used? Please refrain from revisionist history", 10, { tag: "ali", parent: "r1" }], ["us", "AD goes back to about 525.", 6, { tag: "john", parent: "r1" }], ["ali", "you should probably not be using the internet", 4, { tag: "john", parent: "r1" }], ["john", "i don't know what you mean by that", 3, { tag: "ali", parent: "r1" }], ["ali", "ahh so you dont have any clue what you are talking about. Just repeating REEE", 2.9, { tag: "john", parent: "r1" }], ["john", "So you accuse me of doing what you just did; and then I say sorry? Is that the 'script' here?", 2.8, { tag: "ali", parent: "r1" }]];
for (const o of [{}, { blind: true }, { flat: false }, { blind: true, noParent: true }]) t("the quarrel of 31 Dec " + JSON.stringify(o), fb(["john", "It's BC. Please refrain from revisionist history", 20], fight, o), "");
t("the same quarrel without our second reply", fb(["john", "It's BC", 20], fight.filter((_, i) => i !== 3)), "");
t("calm viewers, tagged, blind, fresh", fb(["john", "nice", 9], [["us", "x y z", 8], ["ali", "I think it was 1186", 0.3, { tag: "john" }]], { blind: true }), "");
const klaas = ["klaas", "Solved years ago. Used for knitting gloves.", 90];
t("klaas, first answer back", ig(klaas, [["us", "@klaas It does work on replicas.", 8], ["klaas", "@residualcontinuum maybe the roman ones were dug up while the knowledge never discontinued", 7]]), "us", "r1");
t("klaas signs off", ig(klaas, [["us", "@klaas It does work on replicas.", 8], ["klaas", "@residualcontinuum furthermore, im not at all an expert. Good luck with finding the truth. Its out there:-)", 3]]), "");
t("klaas after two of ours", ig(klaas, [["us", "a b", 8], ["klaas", "@residualcontinuum hm, and then?", 7], ["us", "c d", 6], ["klaas", "@residualcontinuum and the knobs?", 3]]), "");
t("a question to us, in a thread of two viewers", ig(klaas, [["us", "@klaas It works.", 8], ["mia", "@klaas interesting, my aunt knits", 7], ["mia", "@residualcontinuum how many are known?", 6]]), "us", "r2");
t("one viewer to another, ours before", ig(klaas, [["us", "@klaas It works.", 8], ["mia", "@klaas interesting, my aunt knits", 7]]), "");
t("viewers alone, calm, an open question", ig(["mia", "How many are known?", 30], [["klaas", "@mia about 50 I think", 20], ["mia", "@klaas not more than that? where are they from", 9]]), "room", "r1");
t("viewers alone, still talking", ig(["mia", "How many are known?", 3], [["klaas", "@mia about 50 I think", 0.5]]), "");
t("viewers alone, insults", ig(["mia", "How many are known?", 30], [["klaas", "@mia read a book", 20], ["mia", "@klaas nice manners", 9]]), "");
t("viewers alone, shouting", ig(["mia", "They were lamps", 30], [["klaas", "@mia NO THEY WERE NOT", 20]]), "");
t("a friend tagged", ig(["mia", "@klaas look at this", 5], []), "");
t("a first comment", ig(["mia", "They were lamps", 5], []), "us", "c");
t("a first troll", ig(["mia", "what moron wrote this", 5], []), "us", "c");
t("a first comment naming us and a friend", ig(["mia", "@residualcontinuum @klaas look", 5], []), "");
t("unmarked line right after us", ig(klaas, [["us", "@klaas It works.", 8], ["klaas", "so what were the knobs for?", 7]]), "maybe", "r1");
t("unmarked line by somebody else after us", ig(klaas, [["us", "@klaas It works.", 8], ["mia", "so what were the knobs for?", 7]]), "");
t("facebook, a reply under our reply, by parent", fb(["john", "Stop using AI", 20], [["us", "Which line?", 9], ["john", "For example: written in stone", 7, { parent: "r0" }]]), "us", "r1");
t("facebook, blind, no marks", fb(["john", "Stop using AI", 20], [["us", "Which line?", 9], ["john", "For example: written in stone", 7]], { blind: true }), "maybe", "r1");
t("facebook, tagged us", fb(["john", "Stop using AI", 20], [["us", "Which line?", 9], ["bo", "which AI is it?", 7, { tag: "us" }]]), "us", "r1");
t("said to us, then viewers went on", fb(["john", "hm", 20], [["us", "Which line?", 9], ["john", "the last", 7, { tag: "us" }], ["ali", "same here mate", 5, { tag: "john" }]]), "");
t("thanks", ig(klaas, [["us", "@klaas It works.", 8], ["klaas", "@residualcontinuum thanks!", 7]]), "");
t("thanks, with a question", ig(klaas, [["us", "@klaas It works.", 8], ["klaas", "@residualcontinuum thanks, and who found the first?", 7]]), "us", "r1");
t("our own comment is last", ig(klaas, [["klaas", "anyone?", 9], ["us", "@klaas It works.", 8]]), "");
const v = (to, o = {}) => ({ to, fight: false, closing: false, opening: false, ...o }), r = (name, mode, votes, go, many = true) => { n++; let x; try { x = !ruling(mode, votes, many); } catch { x = "throws"; } if (x !== go) bad++; console.log(x === go ? "ok  " : "FAIL", "ruling:", name, x); };
r("one sees a fight", "us", [v("us"), v("us", { fight: true })], false); r("both us", "us", [v("us"), v("everyone")], true); r("marked for us, one doubts", "us", [v("us"), v("another")], true); r("marked for us, both doubt", "us", [v("unclear"), v("another")], false);
r("one rude viewer, one sees a fight", "us", [v("us"), v("us", { fight: true })], true, false); r("maybe, split", "maybe", [v("us"), v("unclear")], false); r("maybe, agreed", "maybe", [v("us"), v("us")], true); r("maybe, one voice", "maybe", [v("us")], "throws");
r("room, one opening", "room", [v("another", { opening: true }), v("another")], false); r("room, both", "room", [v("another", { opening: true }), v("everyone", { opening: true })], true);
/* fixed rules on the wording of a reply */
const { faults } = await import(ROOT + "_replies.js"), F = "Ice Age foragers had the skill. The bone is about 31,000 years old, from Borneo. Ramesses III in Year 8, c. 1177 BCE. Around 1200 BCE the palaces burned.";
const w = (name, reply, said, refused) => { n++; const x = faults(reply, F, said); const ok = !!x === refused; if (!ok) bad++; console.log(ok ? "ok  " : "FAIL", "wording:", name, "=>", x || "fine"); };
w("the era line nobody asked for", "Same year either way: 25,000 BC, 25,000 BCE. The child lived for years after.", "Done by an Einstein 25,000 years ago. And then lost for 20,000 years.", true);
w("years ago turned into BC", "That puts it at 31,000 BC, in Borneo.", "how old", true);
w("years ago as they are", "The bone is 31,000 years old and from Borneo.", "how old", false);
w("a date with its era", "Ramesses III wrote it down around 1177 BCE.", "who wrote it", false);
w("the era line when somebody asks", "1200 BC and 1200 BCE are one and the same year. The palaces burned in both.", "It's BC, not BCE, stop it", false);
w("an example's opening", "Filed carefully, between the bones and the spears.", "you are idiots", true);
console.log(n - bad + " of " + n + " right"); if (process.env.SHOW) console.log(transcript(fb(["john", "It's BC", 20], fight)));
process.exit(bad ? 1 : 0);
