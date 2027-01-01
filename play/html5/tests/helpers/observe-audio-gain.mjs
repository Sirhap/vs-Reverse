export function watchAudio(){
  const edges=new WeakMap(),nodes=[],wall=[];
  const oldConnect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(to,...args){
    const r=oldConnect.call(this,to,...args);
    if(to instanceof AudioNode)edges.set(this,[...(edges.get(this)??[]),to]);
    return r;
  };
  function gain(node,seen=new Set(),level=1){
    if(seen.has(node))return [];
    if(node instanceof AudioDestinationNode)return [level];
    if(node instanceof GainNode)level*=node.gain.value;
    return (edges.get(node)??[]).flatMap(n=>gain(n,new Set(seen).add(node),level));
  }
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
  proto.start=function(...args){const result=start.apply(this,args);
    if(this.buffer){nodes.push(this);wall.push({kind:"start",id:nodes.length-1,n:this.buffer.length,hz:this.buffer.sampleRate,
      loop:this.loop,ch:this.buffer.numberOfChannels,tick:(window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??window.bvnStockTrainingFightEvidence?.rows.at(-1)?.tick??-1)+1,running:this.context.state==="running",gain:gain(this)});}return result;};
  proto.stop=function(...args){const i=nodes.indexOf(this);if(i>=0)wall.push({kind:"stop",id:i});return stop.apply(this,args);};
  Object.defineProperty(window,"actualVolumeProbe",{value:{read:()=>wall.slice(),live:id=>gain(nodes[id])}});
}
