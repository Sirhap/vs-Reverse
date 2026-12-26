// GameInputer.render drains the 0.1s window on every main wall. Only a polled
// grounded catch grant samples the edge (isJustDownDelay).
export function sampleStockThrowButton(previous,down,{poll=true,fps=60,wall}={}){
 const timed=Number.isInteger(wall),elapsed=timed&&Number.isInteger(previous?.wall)?Math.max(0,wall-previous.wall):1;
 const left=Math.max(0,(previous?.left??0)-elapsed),held=previous?.held===true;
 return Object.freeze({left:poll&&down&&!held ? .1*fps:left,held:poll?!!down:held,...(timed?{wall}:{})});
}
