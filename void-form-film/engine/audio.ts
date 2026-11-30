export function soundtrack(){
 const ctx=new AudioContext(),stream=ctx.createMediaStreamDestination(),gain=ctx.createGain();
 gain.connect(ctx.destination);gain.connect(stream);
 const rate=16000,buffer=ctx.createBuffer(1,57*rate,rate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++){
 const t=i/rate,p=t*2*Math.PI;let rings=0;
 for(const cue of [6,15,24,33,38,40,42,44,46,51]){
 const d=t-cue;if(d>0&&d<5)rings+=.065*Math.min(1,d*6)*Math.exp(-d*.95)*(Math.sin(p*164.8)+.4*Math.sin(p*392.7));}
 data[i]=Math.min(1,t/4,(57-t)/4)*(.09*Math.sin(p*41.2)+.055*Math.sin(p*61.74+.5*Math.sin(t*.36))+.03*Math.sin(p*82.55)+rings);}
 let source:AudioBufferSourceNode|undefined;
 function stop(){if(source){source.stop();source.disconnect();source=undefined;}}
 return {stream:stream.stream,stop,play(t:number){stop();if(t>=57)return;source=ctx.createBufferSource();source.buffer=buffer;source.connect(gain);source.start(0,t);},resume:()=>ctx.resume(),dispose(){stop();void ctx.close();}};
}
