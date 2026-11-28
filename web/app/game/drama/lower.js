import { cue as c, episode as e } from "./script.js";

export const LOWER = [
  e("bird", 45, { carter: 112, child: 227 }, [
    c("carter", "blanket", "Unwrap the soldier’s little parcel", "A green wooden beak comes out. An old woman took this parrot because both her hands were free. It says a word unfit for any theatre."),
    c("child", "bird", "Get the bird onto the painted branch", "The girl puts her finger behind its cold feet. “He used to get us put outside.” For a while it is possible to hear a real bird somewhere.", { give: "child" }),
    [c("carter", "blanket", "Fold the strip back into the soldier’s parcel", "The carter names the regiment by the stitching. Nobody has kept a list of the things that people passed to one another.", { flag: "blanket" }),
      c("child", "bird", "Turn the paper leaf so the bird has shelter", "A drop rolls off the beak. The girl leaves the branch in the ash for the woman to find.", { flag: "perch" })]
  ], "Under the stage, something shakes water out of its feathers."),
  e("boards", 48, { sill: 891, child: 809 }, [
    c("sill", "board", "Find hand-room on the unpainted side of the board", "The fingers Mara saw reach up under the curtain had nails, a wedding ring, a split knuckle. In the inquiry she called them a shadow."),
    c("child", "board", "Receive the end the girl holds out", "“I thought the boat would go if they kept coming.” The girl takes her hand away as soon as Mara has the weight.", { give: "mara" }),
    c("sill", "board", "Lay both boards down before turning them over", "“While they can still tell me.” The rest is on some other sheet. Mara sits on the edge of the bare board. The girl leaves her the end nearest the warm wall.")
  ], "The shadow of the old curtain remains down. The live boards are on this side.", true),
  e("trim", 52, { printer: 228, child: 103 }, [
    c("printer", "rule", "Line up the cutter’s steel edge with a piece of waste", "The trimmings all bear a small piece of somebody else’s writing. “I cut to size. I rarely see a whole word.”"),
    c("child", "ticket", "Help the girl open the fold under her shirt", "The girl flattens one corner and catches Mara’s wrist. “Everybody takes it. Nobody reads it.”"),
    [c("child", "ticket", "Hold the curling corner while she reads it herself", "She stumbles over the long street name and goes back to the beginning, furious. The printer puts down his knife. They wait.", { flag: "girl-read", give: "child" }),
      c("printer", "rule", "Set the cutter’s rule on the far corner", "He sees a little fish beside a mark and knows the hand. “That fellow used to bring my paper.” He turns the cutting blade away.", { flag: "fish", give: "printer" })]
  ], "The girl keeps her hand on the top of the first copy."),
  e("copy", 55, { child: 859, silvio: 920 }, [
    c("child", "proof", "Offer the pressure-marked board beside the girl’s sheet", "At the sill under the curtain it was this girl who held a boat for Lucia. Lucia gave her the names. “Take that. I’ll do the other side while they can still tell me.”"),
    c("child", "proof", "Cover the old spelling with a finger, then lift it", "Lucia put a single line through “Verri, Neri” and wrote “Ada, in her own right.” The wrong line can still be read. The girl lets Mara hold both sheets.", { give: "mara" }),
    c("silvio", "paper", "Hold the clean-paper rack for the prompter", "“Would you like me to read her part?” “Find me something to print on.” Silvio turns up both sleeves and goes under the rack.", { give: "silvio" })
  ], "The two marks and the correction can be seen together. Silvio has work again.", true),
  e("pins", 58, { lucia: 228, sill: 103 }, [
    c("sill", "spoon", "Bring the spoon into the reflection of the kitchen", "Lucia is forcing a card into the toe of a shoe. She has all the pins in her mouth. The light will hold this little piece of the kitchen as long as Mara wants."),
    c("lucia", "card", "Hold the edge while Lucia presses out the toe", "“If you stretch it any farther, you’ll grow another foot.” Lucia spits the pins into her palm one at a time. She cannot answer with her mouth full."),
    [c("sill", "spoon", "Set down the spoon on the cold side of the glass", "The spoon is too cold to keep in your fingers. Across the glass the very same spoon is sticky with boiled milk.", { flag: "cold-spoon" }),
      c("lucia", "shoes", "Turn the shoe to look at the seam she repaired", "The right shoe has three navy stitches. Mara has worn an identical repair thin with the edge of her heel.", { flag: "heel-stitch" })]
  ], "The kitchen waits in the ice for as long as the lamp is turned towards it."),
  e("sign", 61, { silvio: 843, child: 912 }, [
    c("silvio", "pen", "Steady Silvio’s paper while he signs for the early bell", "He writes his trade, his full name and the word “early.” There is a little turnip at the end out of long habit. He leaves it."),
    c("child", "pen", "Hold down the account with Mara’s left hand", "Mara writes with her right: “I saw people below. I lowered the curtain.” The girl sands the ink with a pinch of grit.", { give: "child" }),
    c("child", "ticket", "Set a paper musician by the unfilled line", "Some people were there and no neighbour knew a name for them. The spare musician has no face. The girl chooses the middle of the empty space.", { give: "child" })
  ], "The signed account and the roll have their separate headings.", true),
  e("square", 63, { clerk: 825, ada: 884, sill: 923 }, [
    c("clerk", "proof", "Lift the new sheet off the clerk’s boot", "The flooded theatre gives one last soft thump. A second sheet slips under a fruit seller’s cup. The clerk moves the old ledger to make room.", { give: "mara" }),
    c("ada", "proof", "Put the public roll into Ada’s outstretched hand", "“Verri, Neri,” the clerk begins. Ada says her husband’s name the way she called him to supper. Below his entry she finds her own. Came ashore the following morning.", { give: "ada" }),
    c("sill", "shoes", "Bring Lucia’s shoes out where the reading can be heard", "The neighbours have weighted the pages with a cup, a bell, a shoe. Lucia’s pair stand side by side. Her entry reads lost.", { give: "sill" }),
    c("sill", "packing", "Turn the packing card inside Mara’s own shoe", "The outline is exactly right for her foot. It only wanted turning over. Mara sits down to listen. Ada is quite slow at it. People wait.", { flag: "rest", give: "mara" })
  ], "Ada turns the page.")
];
