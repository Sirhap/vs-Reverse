// Canonical BVN 3.3 Rukia gigai only: source fighter.xml startFrame=1,
// outer F2 => #499. This bounded lane is level ground, primary horizontal
// velocity, no push/secondary velocity, attacks, assists or transformations.
export const STOCK_RUKIA_WALK = Object.freeze({
  fighter:"rukia", sprite:499, outerFrame:2, speed:6, speedPlus:.5, heavy:1, jumpPower:15,
  idleFrame:1, idleChild:15, idleChildren:16, first:10, last:24, loop:25,
  footsteps:Object.freeze([14,22]), outerX:-.55, outerY:-23.7,
  bounds:Object.freeze({x:-227/20,y:-890/20,w:1319*21528/65536/20,h:810*72356/65536/20}),
});
