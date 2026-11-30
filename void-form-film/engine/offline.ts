// EBML variable-length sizes; cluster-local millisecond timecodes fit int16.
type Bytes=Uint8Array<ArrayBuffer>;
function join(parts:Bytes[]):Bytes{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;}
function integer(n:number):Bytes{const a=[n%256];while((n=Math.floor(n/256))>0)a.unshift(n%256);return Uint8Array.from(a);}
function size(n:number){let count=1;while(n>=2**(7*count)-1)count++;const out=new Uint8Array(count);for(let i=count-1;i>=0;i--){out[i]=n%256;n=Math.floor(n/256);}out[0]|=1<<(8-count);return out;}
function el(id:number,...parts:Bytes[]){const body=join(parts);return join([integer(id),size(body.length),body]);}
const num=(id:number,n:number)=>el(id,integer(n)),str=(id:number,s:string)=>el(id,new TextEncoder().encode(s));
function float(n:number){const buf=new ArrayBuffer(8);new DataView(buf).setFloat64(0,n);return new Uint8Array(buf);}
interface Packet{ms:number; key:boolean;data:Bytes}
function mux(packets:Packet[],width:number,height:number,fps:number){
 const header=el(0x1a45dfa3,num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),str(0x4282,'webm'),num(0x4287,4),num(0x4285,2));
 const info=el(0x1549a966,num(0x2ad7b1,1000000),str(0x4d80,'Void Form'),str(0x5741,'Void Form'),el(0x4489,float(57000)));
 const tracks=el(0x1654ae6b,el(0xae,num(0xd7,1),num(0x73c5,1),num(0x83,1),str(0x86,'V_VP8'),num(0x23e383,Math.round(1e9/fps)),el(0xe0,num(0xb0,width),num(0xba,height))));
 const clusters:Bytes[]=[];let blocks:Bytes[]=[],base=0;
 for(const packet of packets){if(packet.key&&blocks.length){clusters.push(el(0x1f43b675,num(0xe7,base),...blocks));blocks=[];base=packet.ms;}
 const dt=packet.ms-base;blocks.push(el(0xa3,Uint8Array.of(129,dt>>8,dt&255,packet.key?128:0),packet.data));}
 clusters.push(el(0x1f43b675,num(0xe7,base),...blocks));
 const parts=[info,tracks,...clusters];return new Blob([header,integer(0x18538067),size(parts.reduce((n,p)=>n+p.length,0)),...parts],{type:'video/webm'});
}
export async function offline(canvas:HTMLCanvasElement,width:number,fps:number,draw:(t:number)=>void,progress:(t:number)=>void,signal:AbortSignal){
 if(typeof VideoEncoder==='undefined')throw Error('Frame-accurate export requires WebCodecs. Select real-time capture.');
 const config:VideoEncoderConfig={codec:'vp8',width,height:width*9/16,framerate:fps,bitrate:width===1920?18000000:8000000};
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP8 encoding is unavailable at this resolution. Select real-time capture.');
 const packets:Packet[]=[];let failure:Error|undefined;
 const encoder=new VideoEncoder({error:e=>{failure=e;},output:chunk=>{const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);packets.push({ms:Math.round(chunk.timestamp/1000),key:chunk.type==='key',data});}});
 try{encoder.configure(config);
 for(let i=0;i<57*fps;i++){signal.throwIfAborted();if(failure)throw failure;const t=i/fps;draw(t);
 const frame=new VideoFrame(canvas,{timestamp:Math.round(t*1e6),duration:Math.round((i+1)*1e6/fps)-Math.round(t*1e6)});try{encoder.encode(frame,{keyFrame:i%(fps*2)===0});}finally{frame.close();}
 if(encoder.encodeQueueSize>5)await encoder.flush();if(i%4===0){progress(t);await new Promise(r=>setTimeout(r,0));}}
 await encoder.flush();signal.throwIfAborted();if(failure)throw failure;if(packets.length!==57*fps)throw Error('Incomplete encoder output.');
 return mux(packets,width,width*9/16,fps);
 }finally{if(encoder.state!=='closed')encoder.close();}
}
