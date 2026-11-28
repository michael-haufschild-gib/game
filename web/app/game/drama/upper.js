import { cue as c, episode as e } from "./script.js";

export const UPPER = [
  e("shoes", 0, { sill: 232, silvio: 92 }, [
    c("sill", "slip", "Turn out Lucia’s left shoe", "The left shoe gives up half a damp kitchen slip. Lucia used good paper even for stuffing. A second white corner sticks out of its mate.", { give: "mara" }),
    c("sill", "packing", "Ease the second card out of the right shoe", "A voice behind the lid says, “Your left shoe has a hole.” Mara turns hers over. There is a hole.", { give: "mara" }),
    c("silvio", "slip", "Bring the half-slip to the prompter’s light", "A pen and two fingers appear by the light. “Do the voice again,” Mara says. Silvio puts the lid on his head like a hat."),
    c("sill", "shoes", "Set the shoes together on the sill", "Mara keeps the card to cover the hole in her sole. Outside, the clerk draws breath to read the next name.", { give: "sill" })
  ], "Lucia’s shoes stand side by side. Someone has worn away the sill between their heels."),
  e("shoe-call", 1, { "first-last": 112, "second-last": 235, "red-last":135 }, [
    [c("first-last", "satin", "Turn a court shoe by its little heel", "Satin, with a wooden heel hollowed out to save weight. Someone has written LADY inside. Mara finds a second word in smaller letters. First call."),
      c("second-last", "satin", "Read the rose shoe under the second step", "HER ANSWER. Second call. A little hollow has worn through the lining at the heel. Someone in wardrobe has darned it with pink thread."),
      c("red-last", "satin", "Turn the red court heel beside the straw pair", "The red satin is pieced from a skirt. Inside the heel someone has written LADY, First call. One buckle is a painted disc of horn.")],
    [c("first-last", "satin", "Compare the heel of the first costume", "LADY. First call. Under the heel is the same small darn. Two parts for one pair of feet. The wardrobe has charged the singer for two buckles.", {flag:"two-calls"}),
      c("second-last", "satin", "Look inside the rose-coloured shoe by the step", "HER ANSWER. Second call. The same foot has worn a hollow in both shoes. The wardrobe has charged the singer for two buckles.", {flag:"two-calls"}),
      c("red-last", "satin", "Compare the darn under the red lining", "LADY, First call. Her other heel has the same darn. They charged for a second buckle and gave her a painted piece of horn.", {flag:"two-calls"})]
  ], "The parts have different names. The same heel wore both out."),
  e("seat", 2, { usher: 227, child: 115 }, [
    c("usher", "ticket", "Take the usher’s unpunched ticket", "“One for the lower.” He holds a punch in his other hand. Each time he closes it, the empty little hole lands in his cuff.", { give: "mara" }),
    c("child", "ticket", "Offer the ticket where the child waits", "She turns it over. “Did my mum buy it?” Mara says she found it. The girl gives it back. “Then I’ll have to work for it.”"),
    [c("child", "reed", "Fold a player with a long paper reed", "She pinches the paper into a bassoon. “Now it needs a man with cheeks.” The usher tries blowing his out.", { give: "child", flag: "reed" }),
      c("usher", "fiddle", "Crease the ticket over the usher’s fiddle bow", "He shows the girl where to score a paper bridge. “I played before they put me on the door.” She gives him the smallest violin he has ever held.", { give: "usher", flag: "fiddle" })]
  ], "The mark from the moulding still runs down her cheek. The usher has stopped asking her to move."),
  e("orchestra", 6, { child: 848, usher: 911 }, [
    c("child", "ticket", "Take the loose end of the floorboard where her ticket stirs", "Under the boards sit eighteen little paper people. None has a face. “When I draw eyes they all look at the door.”"),
    c("usher", "baton", "Lift the broken pencil across the usher’s rail", "He lifts it to conduct. Nobody moves. “I used to tear the stubs,” he says. “My job was to tell how many came back through.”", { give: "usher" }),
    [c("child", "reed", "Set the bassoonist in the open place", "She makes a dreadful low note with her lips. The usher lays a thumb behind the tiny player to keep it upright.", { flag: "low-note", give: "child" }),
      c("usher", "fiddle", "Set the fiddler at the edge of the row", "He brings the figure up to his eye. “You’ve put the fiddle in the left hand.” The girl turns it round. “He’s bowed to the wrong house for years!”", { flag: "left-hand", give: "child" })],
    c("child", "board", "Ease the floorboard down as the girl draws out her wedge", "She keeps a folded square under her shirt. Mara asks whether it is another player. The girl lays one finger across the fold. Mara lets it be.")
  ], "The girl keeps the orchestra in the reinstated row. A draught lifts a single seat ticket.", true),
  e("voice", 9, { silvio: 104, lover: 211 }, [
    c("lover", "ribbon", "Catch the listener’s ribbon by the knot", "“There. He said he would.” From the other side the very same voice says of course again. It is the landlady practising her line."),
    c("silvio", "horn", "Turn Silvio’s speaking cone towards his own ear", "A laugh comes down the tube. Silvio takes off his cap. He was seventeen when he made that laugh; he cannot make it now."),
    [c("lover", "ribbon", "Let the listener hold the loose end", "She knots it to herself. “I’ve got to live up here somehow.”", { give: "lover", flag: "kept-voice" }),
      c("silvio", "horn", "Lay the speaking cone on its felt bed", "The landlady undoes her collar and drinks some water where nobody could hear her before.", { give: "silvio", flag: "quiet-pipe" })]
  ], "The rehearsed answer has an ordinary woman at the far end of it."),
  e("promise", 13, { silvio: 863, sill: 920 }, [
    c("sill", "ribbon", "Hold the voice ribbon against the scored sill", "The ribbon flicks nine times. Then a nib catches in the wood. “Two r’s?” Someone standing below answers Lucia."),
    c("silvio", "horn", "Hold the tube out to Silvio", "He puts his weight on the opposite rail to steady it. His mouth never comes near the tube. “You can have one more listen.”"),
    c("sill", "ribbon", "Untie the piece that keeps saying ‘I’m coming up’", "The promise goes thin. A stove door shuts somewhere much nearer. Mara lets go.", { give: "sill" })
  ], "Silvio keeps the little balcony level after Mara has stepped off.", true),
  e("spoon", 16, { neri: 229, child: 127 }, [
    c("neri", "spoon", "Polish the back of Neri’s serving spoon", "Neri turns it towards his face. His nose is now longer than the spoon. The girl comes close enough for him to make her cross-eyed.", { give: "mara" }),
    c("child", "spoon", "Tilt the spoon until the girl can see herself", "She pushes her lower lip up over her nose. Neri puts his face beside hers. Mara laughs once, hurts her hip on the bench, and laughs again.", { give: "child" }),
    [c("neri", "bowl", "Set down another bowl for the kitchen pair", "Neri sings for the bowl. The first syllable comes out four times when he talks; it comes out once when he sings.", { flag: "sang" }),
      c("child", "ticket", "Help her prop a paper player beside the spoon", "The little player goes face first in a drop of soup. Neri cuts a fresh pair of paper trousers out of a bill.", { flag: "trousers" })]
  ], "Neri makes faces until the girl’s bowl comes back clean."),
  e("towel", 20, { ada: 878, child: 929 }, [
    c("ada", "towel", "Take the wet corner while Ada unfolds her towel", "There are nine red knots in the hem. “Eight are for the tune. The ninth is where I stopped.”", { give: "mara" }),
    c("child", "slip", "Hold the two meal portions level with the hatch", "Two hands took these bowls downstairs after the bell. The girl rubs the grease mark with her thumb. It does not come off."),
    c("ada", "towel", "Fold Ada’s towel with the knots on the outside", "“I signed for two,” Ada says. “I was entitled to sign for two.” Mara takes the slip, leaves Ada the towel and makes room for a second name.", { give: "ada" })
  ], "Ada keeps the red knots against her thumb. Neri’s bowl still stands in the hatch.", true)
];
