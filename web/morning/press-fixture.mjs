export function sendRoll(press){
  press.dock(1,8);
  press.dock(2,9);
  press.move(0,629,375);
  press.move(3,448,290);
  press.move(4,704,344);
  press.wait(3);
  press.dock(5,11);
  press.inspect(6);
  press.wait(8);
  press.proof(7);
}
