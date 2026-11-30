export const vertex = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 tile;
uniform float t;
uniform vec3 eye, aim;
out vec3 world, normal;
out vec2 chart;
out float architecture;
const float PI=3.14159265;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float windowAt(float a,float b,float c,float d){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
vec3 surface(vec2 st){
 float u=2.*PI*st.x,v=2.*PI*st.y;
 float lat=PI*(st.y-.5);
 vec3 sphere=vec3(cos(lat)*cos(u),sin(lat),cos(lat)*sin(u));
 float ribs=.5+.5*cos(48.*u);
 float fold=sin(3.*u+t*.105);
 float waist=.91+.22*fold;
 vec2 section=rot(2.*u+.65*sin(t*.17))*vec2(.37*cos(v),.085*sin(v));
 float radius=waist+section.x+.025*ribs;
 vec3 ribbon=vec3(radius*cos(u),section.y+.44*sin(2.*u+t*.14),radius*sin(u));
 float knotR=.86+.30*cos(3.*u);
 vec3 knot=vec3(knotR*cos(2.*u),.49*sin(3.*u),knotR*sin(2.*u));
 vec3 tangent=normalize(vec3(-3.*.30*sin(3.*u)*cos(2.*u)-2.*knotR*sin(2.*u),1.47*cos(3.*u),-3.*.30*sin(3.*u)*sin(2.*u)+2.*knotR*cos(2.*u)));
 vec3 side=normalize(cross(tangent,vec3(0,1,0)));
 knot+=(.215+.028*ribs)*cos(v)*side+.14*sin(v)*cross(side,tangent);
 vec2 corners=sign(vec2(cos(u),sin(u)))*pow(abs(vec2(cos(u),sin(u))),vec2(.55));
 float flute=.055*pow(.5+.5*cos(64.*u),2.);
 vec3 gate=vec3(corners.x*(.82+.22*cos(v)+flute),corners.y*(1.12+.22*cos(v)+flute),.30*sin(v)+.20*sin(2.*u));
 vec3 p=mix(sphere,ribbon,windowAt(6.,11.,49.,52.));
 p=mix(p,knot,windowAt(15.,20.,25.,29.));
 p=mix(p,gate,windowAt(24.,29.,44.,49.));
 p=mix(p,ribbon,.66*windowAt(51.8,53.,53.,54.8));
 p.yz=rot(.38+.20*sin(t*.13))*p.yz;
 p.xy=rot(-.38+.15*cos(t*.1))*p.xy;
 return p;
}
void main(){
 float spread=windowAt(36.,42.,42.,47.5);
 vec2 center=(tile+.5)/vec2(32,8);
 vec2 st=mix(uv,center,.13*spread);
 vec3 p=surface(st);
 vec3 n=normalize(cross(surface(st+vec2(.00025,0))-surface(st-vec2(.00025,0)),surface(st+vec2(0,.00025))-surface(st-vec2(0,.00025)))+vec3(1e-10));
 if(spread>0.){
 vec3 origin=surface(center); float phase=tile.x*.91+tile.y*2.13;
 vec3 off=p-origin; off.xz=rot(spread*sin(phase)*1.8)*off.xz;
 n.xz=rot(spread*sin(phase)*1.8)*n.xz;
 p=origin+off+spread*(origin*(.44+.26*sin(phase))+vec3(.16*sin(phase),.15*cos(phase),.85*sin(phase*.64)));
 }
 world=p; normal=n;chart=st;architecture=windowAt(24.,30.,44.,49.);
 vec3 forward=normalize(aim-eye), right=normalize(cross(forward,vec3(0,1,0))),up=cross(right,forward);
 vec3 ray=p-eye;float z=dot(ray,forward);
 gl_Position=vec4(dot(right,ray)*2.45*9./16.,dot(up,ray)*2.45,z*1.002-.06,z);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 world,normal;in vec2 chart;in float architecture;
uniform vec3 eye;uniform float t;
out vec4 color;
float panel(vec3 r,vec3 axis,vec2 size,float softness){
 axis=normalize(axis); vec3 horizontal=normalize(cross(axis,vec3(0,1,0)));
 float facing=dot(r,axis);
 vec2 pos=vec2(dot(r,horizontal),dot(r,cross(horizontal,axis)))/max(.001,facing);
 vec2 edge=abs(pos)-size;
 return (1.-smoothstep(-softness,softness,max(edge.x,edge.y)))*smoothstep(.0,.15,facing);
}
void main(){
 vec3 n=normalize(normal),v=normalize(eye-world);n=faceforward(n,-v,n);
 vec3 r=reflect(-v,n);
 float box=panel(r,vec3(-.6,1.,.3),vec2(.87,.24),.12);
 float strip=panel(r,vec3(1.,.36,-.4),vec2(.14,1.4),.045);
 float top=panel(r,vec3(.2,.75,-1.),vec2(1.4,.32),.17);
 float floorLight=panel(r,vec3(-.4,-.7,.45),vec2(1.1,.5),.35);
 float facing=clamp(dot(v,n),0.,1.);
 vec3 light=vec3(.034+.10*(.5+.5*r.y)) + box*vec3(2.8,2.74,2.63)+strip*vec3(3.8,3.65,3.42)+top*vec3(1.6,1.7,1.85)+floorLight*vec3(.48,.44,.39);
 float brushing=1.+architecture*.035*sin(chart.y*1600.);
 light*=brushing*mix(.76,1.1,pow(1.-facing,3.))*mix(1.,.71,architecture);
 float seam=exp(-abs(chart.y-.52)*600.)*smoothstep(4.,7.,t)*(1.-smoothstep(7.,10.,t));
 light+=vec3(.65,.52,.38)*seam;
 light*=smoothstep(.55,5.,t)*(1.-smoothstep(54.5,57.,t));
 color=vec4(pow(light/(1.+light),vec3(.4545)),1.);
}`;
