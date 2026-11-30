// Intersect the studio floor and far wall analytically in camera space.
export const backdropVertex=`#version 300 es
out vec2 screen;
void main(){screen=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(screen,.999,1.);}`;
export const backdropFragment=`#version 300 es
precision highp float;
in vec2 screen;uniform vec3 eye,aim;uniform float t;out vec4 color;
void main(){
 float visible=smoothstep(25.,29.,t)*(1.-smoothstep(40.,46.,t));
 vec3 f=normalize(aim-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 d=normalize(f+screen.x*16./9./2.45*r+screen.y/2.45*u);
 float wall=(-6.-eye.z)/d.z,floorHit=(-1.72-eye.y)/d.y;
 bool floorPlane=floorHit>0.&&floorHit<wall;
 vec3 p=eye+d*(floorPlane?floorHit:wall);
 float band=exp(-abs(p.x+.28*p.y+.08*p.z+1.7)*2.);
 float relief=floorPlane?.8:.48+.35*smoothstep(.0,.07,fract((p.x+.2)*.55));
 float light=(.011+.12*band)*relief;
 if(floorPlane)light+=.055*exp(-abs(p.x+.09*p.z+1.65)*1.8)*exp(-.13*abs(p.z));
 float haze=.04*exp(-abs(screen.x+.14*screen.y+.45)*8.)*smoothstep(-1.,1.,screen.y);
 color=vec4(vec3(1.,.99,.96)*(light+haze)*visible,1.);
}`;
