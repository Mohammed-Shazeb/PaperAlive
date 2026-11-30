import {backdropVertex,backdropFragment} from './chamber';
import {vertex,fragment} from './shaders';
export const scenes=['Nothingness','Liquid Intelligence','Impossible Geometry','Monument','Disintegration','Rebirth'];
export const starts=[0,8,17,27,37,47], stills=[4,12,22,32,42,53];
// Cubic Hermite interpolation with derivatives in world units per second.
const keys=[[0,.0,.2,1.9,-.64,.16],[5,.35,.28,2.1,-.5,.16],[8,.65,.4,2.36,-.2,.1],[13,1.3,1.15,3.05,0,0],[22,1.85,1.05,3.35,0,0],[26,.35,.25,2.3,0,0],[28,-.24,-.17,2.65,0,0],[33,-1.2,-.55,3.8,0,0],[42,-.4,.6,5.1,0,0],[48,.8,.65,3.65,0,0],[57,1.15,.75,5.8,0,0]];
function camera(t:number){
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],q=keys[Math.min(i+2,keys.length-1)],d=b[0]-a[0],u=(t-a[0])/d;
 return a.slice(1).map((_,j)=>{const k=j+1;return (1-u)**2*((1+2*u)*a[k]+u*d*(b[k]-p[k])/(b[0]-p[0]))+u*u*((3-2*u)*b[k]+(u-1)*d*(q[k]-a[k])/(q[0]-a[0]));});
}
export function renderer(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL2 is required. Enable browser graphics acceleration and reload.');
 function link(g:WebGL2RenderingContext,vs:string,fs:string){const gl=g;const program=gl.createProgram()!;
 for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as const){
 const shader=gl.createShader(kind)!;gl.shaderSource(shader,source);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Shader compilation failed');
 gl.attachShader(program,shader);gl.deleteShader(shader);}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Shader link failed');
 return program;}
 const program=link(gl,vertex,fragment),back=link(gl,backdropVertex,backdropFragment);
 const chamberEye=gl.getUniformLocation(back,"eye"),chamberAim=gl.getUniformLocation(back,"aim"),chamberTime=gl.getUniformLocation(back,"t");
 gl.useProgram(program);
 const vertices:number[]=[],indices:number[]=[];
 for(let y=0;y<8;y++)for(let x=0;x<32;x++){
 const base=vertices.length/4;
 for(let j=0;j<=6;j++)for(let i=0;i<=10;i++)vertices.push((x+i/10)/32,(y+j/6)/8,x,y);
 for(let j=0;j<6;j++)for(let i=0;i<10;i++){const a=base+j*11+i;indices.push(a,a+1,a+11,a+11,a+1,a+12);}
 }
 const buffer=gl.createBuffer(),index=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(const [name,offset] of [['uv',0],['tile',8]] as const){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,16,offset);}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);
 const time=gl.getUniformLocation(program,'t'),eye=gl.getUniformLocation(program,'eye'),aim=gl.getUniformLocation(program,'aim');
 return {draw(t:number,w:number){if(canvas.width!==w||canvas.height!==Math.round(w*9/16)){canvas.width=w;canvas.height=Math.round(w*9/16);}
 gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const [x,y,z,ax,ay]=camera(t);
 if(t>25&&t<46){gl.disable(gl.DEPTH_TEST);gl.useProgram(back);gl.uniform1f(chamberTime,t);gl.uniform3f(chamberEye,x,y,z);gl.uniform3f(chamberAim,ax,ay,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);}
 gl.useProgram(program);gl.uniform1f(time,t);gl.uniform3f(eye,x,y,z);gl.uniform3f(aim,ax,ay,0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);},
 dispose(){gl.deleteBuffer(buffer);gl.deleteBuffer(index);gl.deleteProgram(program);gl.deleteProgram(back);}};
}

