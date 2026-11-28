import { oval, path, stroke } from "./drawing.js";
import { paperCostume, paperPortrait } from "./resident-paper.js";

const FACE = new Path2D("M-6 -3 Q-9 -12 -2 -14 Q6 -16 8 -10 L8 -7 12 -4 9 -3 8 1 5 3 2 3 1 8 -5 7 -4 1Z");
const CHEEK = new Path2D("M2 -5 7 -6 8 -3 6 -1 7 0 4 2 2 1Z");
const COAT = new Path2D(
  "M-7 -54Q-1 -58 6 -52L7 -40 5 -34 12 -21 8 -20 5 -22 5 -17 -5 -20 -15 -18 -9 -34 -11 -44Z",
);
const APRON = new Path2D("M-6 -52 6 -52 9 -40 6 -34 15 -9Q3 -5 -17 -9L-9 -35 -9 -47Z");
const HAT = new Path2D("M-13 -13 -9 -15 -7 -22 0 -20 3 -18 9 -21 11 -17 6 -11 -1 -10Z");
const BONNET = new Path2D("M-9 -3Q-15 -7 -11 -14 -6 -22 3 -17L8 -11 5 -12 1 -9 -5 -8 -6 -3 -8 1Z");
const CURL = new Path2D(
  "M-10 -3Q-15 -4 -11 -10 -9 -17 -3 -16 4 -18 7 -12L3 -12 0 -9 -5 -9 -5 -2 -8 2 -12 2Z",
);
const TUFT = new Path2D(
  "M-10 -2Q-14 -8 -10 -14L-10 -17 -5 -16 -2 -19 2 -16 6 -16 8 -12 3 -13 -1 -8 -6 -8 -6 -3Z",
);
const CLOAK = new Path2D("M-7 -55Q-2 -57 5 -52L2 -40 -1 -32 -12 -16 -17 -15 -11 -29Z");
const STYLES = {
  usher: ["#422d31", "#896c59", "#bf966e", HAT, "#32272c", COAT],
  silvio: ["#48423f", "#8a7869", "#b59574", HAT, "#382e2e", COAT],
  lover: ["#713f43", "#9b6665", "#cc956f", CURL, "#4a302f", APRON],
  ada: ["#4c4f47", "#999078", "#b39170", BONNET, "#a29b81", APRON],
  neri: ["#514537", "#9f805b", "#c59666", TUFT, "#3d302c", COAT],
  carter: ["#4e413b", "#9b7d59", "#b09370", TUFT, "#392f2f", COAT],
  girl: ["#615451", "#ad947c", "#c29b79", CURL, "#493733", APRON],
  lucia: ["#765147", "#b39376", "#c9a17a", BONNET, "#957d69", APRON],
  printer: ["#543d33","#9e816f","#b69575",TUFT,"#443832",APRON],
  clerk: ["#303c4a","#baaa86","#d0ab85",CURL,"#a79884",COAT],
  tenor: ["#354744","#b79e76","#c69a72",CURL,"#483629",COAT],
  bina: ["#455350","#9c8c65","#ad805c",BONNET,"#ae863e",APRON],
  bice: ["#4e5261","#b5a18b","#c29678",BONNET,"#746b60",APRON],
  nella: ["#663d33","#a18d60","#a67f5d",CURL,"#786d59",APRON],
  orso: ["#333c50","#978e7e","#b08866",HAT,"#5b4130",APRON],
  ottavia: ["#6c4d40","#a2906a","#ba916b",BONNET,"#935c46",APRON],
  leone: ["#5e5241","#a6906d","#b38d6c",TUFT,"#514338",COAT],
};

export function wardrobe(person) {
  return STYLES[person];
}

export function costume(ctx, person,pose) {
  if(paperCostume(ctx,person,pose))return;
  const [wool, edge, , , , shape] = wardrobe(person);
  path(ctx, shape, wool, edge);
  if (shape === COAT) path(ctx, CLOAK, "#332d30");
  stroke(ctx, [[4, -50], [1, -44], [3, -42], [0, -35]], edge, 1.1);
  stroke(ctx, [[-4, -32], [-7, -20]], edge, 0.7);
  stroke(ctx, [[-6, -35], [5, -34]], "#372e30", 2);
  if (shape === APRON) {
    stroke(ctx, [[3, -32], [7, -14]], edge, 1.4);
    stroke(ctx, [[-4, -31], [-9, -12]], edge, 0.9);
  }
}

export function portrait(ctx, person, angle) {
  if(paperPortrait(ctx,person,angle))return;
  const [, edge, skin, hair, hairColour] = wardrobe(person);
  ctx.save();
  ctx.translate(-1, -56);
  ctx.rotate(angle);
  path(ctx, FACE, skin, edge);
  path(ctx, CHEEK, "#9a7455");
  path(ctx, hair, hairColour, edge);
  stroke(ctx, [[3, -8], [7, -9]], "#4c3731", 1);
  oval(ctx, 6.7, -7, 0.75, 0.6, "#30272a");
  stroke(ctx, [[7, 0], [5, 0.4]], "#694c40", 0.6);
  if (person === "silvio") {
    stroke(ctx, [[5, -2], [8, -2.2], [9, -1]], "#5c5146", 1.7);
    oval(ctx, -7, -14.6, 1.8, 1.4, "#a78e62");
  }
  ctx.restore();
}
