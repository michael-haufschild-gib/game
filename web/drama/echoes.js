// Later witnesses remember the material choice at which Mara met them.
const LINES = new Map([
  ["orchestra", [0, [
    ["fiddle", "Under the board sit eighteen paper people. The usher turns his little fiddle towards them. The girl whispers, “Don’t let him bow yet. Half of them haven’t sat down.”"],
    ["reed", "The paper bassoon fits between eighteen folded players under the board. “He still hasn’t got any cheeks.” The usher puffs his. This time the girl laughs."]]]],
  ["voice", [0, [
    ["two-calls", "“Two parts,” the singer says when Mara mentions the shoes. “One fee.” From the other side a voice promises to come up. The singer puts a finger to her lips. It is the landlady practising her line."]]]],
  ["promise", [1, [
    ["kept-voice", "The singer’s ribbon is still tied to her wrist. Silvio holds the other end of the rail. “She can go on saying it from there. You can have one more listen.”"],
    ["quiet-pipe", "The landlady puts her cup down to listen with them. A mouth so close to Lucia’s pen has nothing to say. Silvio steadies the rail with both hands."]]]],
  ["towel", [1, [
    ["sang", "One bowl is scratched where Neri used to beat time with his spoon. The girl taps his phrase. Ada finishes it before she lets Mara take the two portions."],
    ["trousers", "The girl sets the little figure with the clean paper trousers in a grease mark that fits its feet. Two bowls went below. The bill came back with Neri’s thumbprint on the hem."]]]],
  ["marks", [0, [
    ["charge", "The carter puts his penny in the round clean patch on the receipt. He passes Mara the iron with the other hand. Three short cuts. She knows them by feel."],
    ["paid", "The carter has kept the paid penny. He lends it to Mara to scrape the dirt away. Three short cuts come clear. She could find them shut-eyed."]]]],
  ["tune", [0, [
    ["felt-stitch", "Ada finds the ninth stitch with her eyes closed. Mara has felt it already. “Nine,” Ada says. “I was still holding his sleeve.” For once nobody asks her how she knows."],
    ["heard-address", "The carter repeats a street number from his wage slip. Somebody on the far bank answers. Ada finds the ninth stitch. “I was still holding his sleeve.”"]]]],
  ["wrist", [0, [
    ["hat-as-proof", "Silvio rubs the dent his cap left above his ear. “Let him keep the turnip.” He turns back his sleeve. The rope burn goes right round. “I rang it. I could have leaned out.”"],
    ["hat-back", "Silvio takes off the cap she gave him back. He has folded his burned hand inside it. “I rang it,” he says into the crushed brim. “I looked down once.”"]]]],
  ["boards", [2, [
    ["perch", "“While they can still tell me.” The bare board rests against the branch the girl set for the parrot. The only thing to move for a long time is the branch."],
    ["blanket", "The soldier’s folded blanket goes under the planks to keep their wet edges apart. On one: “while they can still tell me.” The other has nothing Mara can read."]]]],
  ["copy", [0, [
    ["girl-read", "The girl reads it aloud herself. “Take that. I’ll do the other side while they can still tell me.” She held a boat for Lucia. Lucia handed her these names."],
    ["fish", "The cutter recognizes his paper carrier’s fish on the girl’s copy. From below the sill comes Lucia’s voice: “Take that. I’ll do the other side while they can still tell me.”"]]]],
  ["sign", [2, [
    ["left-hand","The girl lays down the fiddler. Its paper bow still rests in the left hand. Below the names the ticket takes a little piece of the ink. There is room on either side."],
    ["low-note","The long paper bassoon goes down crooked. The girl eases the reed straight with her thumbnail. She leaves the faceless player below the names, with room on either side."]]]],
  ["square", [2, [
    ["heel-stitch", "Three navy stitches run through the right heel. The real leather is soft enough to crease beneath Mara’s thumb. Beside Lucia’s name, in ordinary daylight, the entry reads lost."],
    ["cold-spoon", "A spoon has been laid across the public sheet to keep the edge down. It catches the daylight. Mara sets the shoes together beneath Lucia’s entry. Lost."]]]],
]);

export function delivered(play, index, cue, flags) {
  const memory = LINES.get(play.id);
  if (!memory || memory[0] !== index) return cue.line;
  return memory[1].find(([flag]) => flags.has(flag))?.[1] ?? cue.line;
}
