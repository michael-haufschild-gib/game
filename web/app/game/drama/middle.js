import { cue as c, episode as e } from "./script.js";

export const MIDDLE = [
  e("wage", 23, { carter: 717, clerk: 227 }, [
    c("carter", "coin", "Roll the carter’s coin onto its narrow edge", "The coin holds steady where the desk tilts. “My pay for standing in the down pan. She had a basket so I held her by the elbow.”"),
    c("clerk", "receipt", "Compare the rate on the clerk’s carbon copy", "He pricks two sums with a pin. The rate for taking the risk was one penny. The sum for keeping the risk off a councillor was thirty."),
    [c("carter", "coin", "Return his penny to his empty palm", "He closes his fist. “It was good money. I bought half a cabbage.”", { give: "carter", flag: "paid" }),
      c("clerk", "receipt", "Lay the coin on the charge for the lower gallery", "The carter takes the penny away. The clean round spot stays on the receipt for the next customer to see.", { give: "clerk", flag: "charge" })]
  ], "The carter measures the slope again with one foot. He keeps his wages."),
  e("marks", 27, { carter: 844, silvio: 913 }, [
    c("carter", "iron", "Wipe the fly weight with the carter’s sleeve", "Three knife cuts. Mara put one in for each finger-width of working clearance. At full drop there was room left for a person’s hand."),
    c("silvio", "receipt", "Hold up the reservation while Silvio looks", "“I worked that drop,” Mara says. “You worked all of them,” he tells her. It is almost the kindest possible answer."),
    c("carter", "receipt", "Leave the charge with the people who carried it", "A passenger steps off the brass pan. Another lifts his shoe higher to be polished. Mara goes over the next gap without Silvio’s arm.", { give: "carter" })
  ], "Anyone standing by the pan can now read the account.", true),
  e("deputies", 30, { carter: 123, ada: 222 }, [
    c("carter", "towel", "Keep the towel clear of the petition boat", "He starts up his speaking voice. “The unfortunate wife of the missing gentleman—” Ada shuts his mouth by putting the wet corner over it."),
    c("ada", "towel", "Move the wet corner into Ada’s free hand", "“My husband’s name is Neri. If you must call my name, call mine.” She wipes the carter’s spectacles for him.", { give: "ada" }),
    [c("carter", "horn", "Turn the hearing cone towards the quiet bank", "A man is giving his address. He has been waiting to get past the street number for a year.", { flag: "heard-address" }),
      c("ada", "towel", "Hold the fold steady at the broken stitch", "Ada shows where the dragging sleeve tore the ninth thread across the others. She can find the stitch with her eyes shut.", { flag: "felt-stitch" })]
  ], "The carter takes down the street number on the back of his wage slip."),
  e("tune", 34, { ada: 851, neri: 918 }, [
    c("ada", "towel", "Open the stitched hem beside the water", "“Nine. I was still holding his sleeve.” Ada finds the eighth knot. Neri used to sing along with the ringing. The ninth spoiled the tune."),
    c("neri", "spoon", "Touch Neri’s spoon to the rim of the boat", "One bank finds the next note. Then the other bank does. The wooden spoon makes one soft beat against the hull; the two parts go on without it."),
    c("ada", "towel", "Let Ada gather the deposition in her own hands", "The city bell tolls and every mouth shuts. “Who had the bell rope?” Mara asks. Silvio goes ahead to hold the gate.", { give: "ada" })
  ], "The hem remains open at the crossing of the two hands.", true),
  e("prompter", 37, { silvio: 212, clerk: 115 }, [
    c("clerk", "book", "Put the clerk’s prompt book level on the tomb lid", "“Stand there, madam. Our evidence is quite plain from there.” From his heel marks on the flags, the page looks perfectly white."),
    c("silvio", "hat", "Lift Silvio’s cap beside the mark in the book", "The drawing is a turnip. Silvio made one in the margin every time somebody owed him a drink. The clerk puts his writing hand in his pocket.",{give:"mara"}),
    [c("silvio", "hat", "Hand him back the hat", "He puts it on backwards. For a few seconds he looks young enough to be ashamed of something small.", { give: "silvio", flag: "hat-back" }),
      c("clerk", "hat", "Set it by the book so the marks stay together", "Silvio’s hair is pressed flat across his head. He tries to smooth it without lifting his burned sleeve.", { give: "clerk", flag: "hat-as-proof" })]
  ], "The mark in the book and the mark on the cap belong to one hand."),
  e("wrist", 41, { silvio: 767, sill: 923 }, [
    c("silvio", "book", "Hold the charred cue where his left palm fits", "He turns up his sleeve of his own accord. The burn goes right round. “I rang it. I looked down once. I could have leaned out.”"),
    c("silvio", "lamp", "Lift the prompt light from his fingers", "“After the bell. What did you hear?” “You,” he says. “Telling them to stand back.” For a year he has let her remember asking if everyone was across.", { give:"sill" }),
    c("sill", "lamp", "Take the light from the book when he moves aside", "Silvio makes room for one person on the planks. His hand stays where her elbow used to be, just long enough to look foolish.", { give: "mara" })
  ], "The prompter waits here with his burned wrist uncovered.", true)
];
