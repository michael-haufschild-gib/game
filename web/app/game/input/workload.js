// Dead loads carried in the hands, including the same curtain pig in the
// casting house and the ash wood. Sheaves lighten a haul but still need a
// planted operator to carry the tension between strokes.
const deadLoads=new Set([
  0,9,14,15,21,29,36,41,43,207,225,229,230,303,306,313,328,412,601,607,619,812,
  1302,1316,1801,1812,2109,2202,2303,2306,2309,4001,
]);
const bulky=new Set([8,13,205,206,302,305,626,813,817,2118,2310]);
const purchases=new Set([401,415,603,618,724,1100,1308,1601,1605,2101,2200,2201,2204,2502,4103]);

export function leverage(kind,mode) {
  if(mode==="inspect")return .23;
  if(deadLoads.has(kind))return .88;
  if(bulky.has(kind))return .66;
  return mode==="push" || mode==="turn" || purchases.has(kind) ? .56:.23;
}
