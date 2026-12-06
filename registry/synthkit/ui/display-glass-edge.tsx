/* The glass face's backdrop: Edge. A soft form larger than the screen, one curved edge crossing the glass, its colour
   running dark to light in the Display's tint and slowly stirring, with a rim where the light catches the edge, a halo
   of its own colour past it, and fine grain. Every motion is a function of time modulo an 8.9 second loop, so the
   last frame meets the first.

   Drawn by the shared glass renderer (display-glass-gl), one WebGL context for the page. Behind the canvas sits a
   still CSS gradient in the same colours (.sk-gls-edge in display.css): it shows before the first frame, and in
   place of the shader where there is no WebGL2. Reduced motion holds one moment. The screen's content is lit on its
   own terms: the sun moves the Display's surround, not what the glass shows.

   A tint is five colours, light to dark, and the glass behind: `--sk-glass-<tint>-1` … `-5` and `-bg`. */
import * as React from "react"
import { glassScreen } from "@/components/synthkit/display-glass-gl"

export type GlassTint = "blue" | "red" | "violet" | "green"
export const GLASS_TINTS: GlassTint[] = ["blue", "red", "violet", "green"]

const FRAG = `precision highp float;
uniform vec2 R; uniform float T, D;
uniform vec3 uStop[5]; uniform vec3 uBright; uniform vec3 uBg;
out vec4 o;
const float TAU=6.2831853, LOOP=8.9, PHASE=.8;
/* the Edge's setting: the form is 1.5 times the screen's long side across, turned 200 degrees */
const float ZOOM=1.5, TURN=200., DIR=208., SPREAD=.8, BEND=.5, BLEND=.27, FLOW=.8;
const vec2 LIGHT=vec2(.35,.11); const float TRAVEL=.41, STRENGTH=.3, HIGH=.3, RIM=.5, RIMTINT=.7, HALO=.3, HALOK=.4;
const float SOFT=4., GRAIN=.16, GRAINPX=1.5;

vec3 lab2lin(vec3 c){
  vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z); l=l*l*l;
  return vec3(4.0767416621*l.x-3.3077115913*l.y+.2309699292*l.z,-1.2684380046*l.x+2.6097574011*l.y-.3413193965*l.z,-.0041960863*l.x-.7034186147*l.y+1.7076147010*l.z); }
vec3 lin2srgb(vec3 c){ c=clamp(c,0.,1.); return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
/* highlights roll off instead of clipping */
vec3 roll(vec3 c){ vec3 k=.8+.2*tanh((c-.8)/.2); return mix(max(c,0.),k,step(.8,c)); }
float hash(vec2 p){ vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
/* the ramp: light at 0, dark at 1, the stops evenly spaced; blend eases each step */
vec3 ramp(float t){ t=clamp(t,0.,1.)*4.; int i=int(min(floor(t),3.)); float f=t-float(i); f=mix(f,f*f*(3.-2.*f),BLEND);
  return mix(uStop[i],uStop[i+1],f); }
/* the form: a river stone, a little lopsided. Form space, radius about 1 */
float sdForm(vec2 p){ float a=atan(p.y,p.x); return (length(p)-(1.+.07*sin(2.*a+1.)+.045*sin(3.*a-.4)))*.8; }
/* the light: a slow figure on a closed path, home again at the end of the loop */
vec2 lightAt(float ph){ return LIGHT+TRAVEL*.5*vec2(sin(ph)+.35*sin(3.*ph),.7*(sin(2.*ph+.7)-sin(.7))); }

void main(){
  float ph=TAU*fract(T/LOOP+PHASE);
  float unit=.5*max(R.x,R.y);                        /* device px per screen unit: the long side */
  float Rf=.62*ZOOM;
  vec2 p=(gl_FragCoord.xy-.5*R)/unit;
  float cr=cos(radians(TURN)), sr=sin(radians(TURN));
  mat2 toForm=mat2(cr,-sr,sr,cr), toScreen=mat2(cr,sr,-sr,cr);
  vec2 f=toForm*p/Rf;
  float br=1.+.025*sin(ph);                           /* breathing */
  float d=sdForm(f/br)*br*Rf;
  vec2 e=vec2(.003,0);
  vec2 g=toScreen*normalize(vec2(sdForm((f+e.xy)/br)-sdForm((f-e.xy)/br),sdForm((f+e.yx)/br)-sdForm((f-e.yx)/br))+1e-6);
  /* surface: a dome rising from the edge */
  float h=sqrt(clamp(-d/(.55*Rf),0.,1.));
  vec3 n=normalize(vec3(-dFdx(h),-dFdy(h),1.2/(.55*Rf*unit)));
  /* colour: the ramp runs along a direction, bent round the form's middle, stirred by a slow flow */
  vec2 pq=d>0.?p-g*d:p; vec2 qb=pq/Rf;
  float dir=radians(DIR)+.06*sin(ph); vec2 ax=vec2(cos(dir),sin(dir));
  float u=dot(qb,ax), v=dot(qb,vec2(-ax.y,ax.x));
  float t=.5+.5*(u-BEND*.55*(v*v-.3));
  vec2 fl=.8*vec2(cos(ph),sin(ph));
  float n1=noise(qb*1.4+fl), n2=noise(qb*1.4+vec2(n1,-n1)*1.3-fl.yx);
  t+=.08*sin(ph)+.3*FLOW*(n2-.5);
  t=.5+(t-.5)/SPREAD*.8;
  vec3 lab=ramp(t);
  /* a soft edge, in CSS px */
  float dpx=d*unit, w=max(1.5,SOFT*D);
  float cov=1.-smoothstep(-.5*w,.5*w,dpx);
  /* light: a soft bloom where it falls, a rim on the side that faces it */
  vec2 L2=lightAt(ph); vec3 L=normalize(vec3(L2,.8));
  vec3 rgb=lab2lin(lab);
  vec3 hot=lab2lin(vec3(min(uBright.x+.08,1.),uBright.yz*.6));
  vec2 dq=pq-L2*Rf*.5; float sg=Rf*mix(.15,.55,HIGH);
  rgb+=hot*exp(-dot(dq,dq)/(sg*sg))*STRENGTH*.6*(.5+.5*max(dot(n,L),0.));
  vec2 Lxy=normalize(L2+1e-6);
  float rim=pow(1.-n.z,4.)*smoothstep(-.3,.9,dot(g,Lxy))*smoothstep(.4,1.,cov);
  rgb+=mix(hot,lab2lin(vec3(lab.x+.12,lab.yz*1.5)),RIMTINT)*rim*RIM*2.5;
  /* halo: the form's colour carried into the glass, a little further on the lit side */
  float lean=.6+.4*smoothstep(-1.,1.,dot(g,Lxy));
  float hs=max(HALO*Rf*unit*lean*(1.+.2*sin(ph+2.)),1.);
  float k=exp(-max(dpx,0.)/hs);
  float a=clamp(cov+(1.-cov)*HALOK*k*k,0.,1.);
  vec3 c=lin2srgb(roll(mix(uBg,rgb,a)));
  /* grain: fixed cells in CSS px, still, on the form and just past its edge */
  float gz=hash(floor(gl_FragCoord.xy/max(GRAINPX*D,1.)))*2.-1.;
  c+=gz*GRAIN*.11*(1.-smoothstep(0.,max(.4*Rf*unit,w),dpx));
  o=vec4(clamp(c,0.,1.),1.); }`

/* ---------- colour: a token's hex → linear → OKLab ---------- */
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
function rgbOf(css: string): [number, number, number] | null {
  const s = css.trim()
  const h = /^#([0-9a-f]{6})$/i.exec(s)
  if (h) { const n = parseInt(h[1], 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
  const m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(s)
  return m ? [+m[1] / 255, +m[2] / 255, +m[3] / 255] : null
}
function oklab([r, g, b]: [number, number, number]): [number, number, number] {
  r = lin(r); g = lin(g); b = lin(b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

/** The Edge backdrop for a glass Display. Sits first inside the glass; the glass clips it to its own corners. */
export function GlassEdge({ tint }: { tint: GlassTint }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const cv = ref.current; if (!cv) return
    /* the tint's colours are tokens, read where the Display sits so a theme can change them */
    const css = getComputedStyle(cv)
    const tok = (k: string) => rgbOf(css.getPropertyValue(`--sk-glass-${tint}-${k}`))
    const ramp = ["1", "2", "3", "4", "5"].map(tok), bg = tok("bg")
    if (ramp.some((c) => !c) || !bg) return
    const labs = ramp.map((c) => oklab(c!))
    const stop = new Float32Array(15); labs.forEach((l, i) => stop.set(l, i * 3))
    const u = { uStop: stop, uBright: labs[0], uBg: bg.map(lin) }
    const stopDraw = glassScreen(cv, { frag: FRAG, uniforms: () => u, still: 0 })
    return () => stopDraw?.()
  }, [tint])
  return <div className="sk-gls-edge" aria-hidden><canvas ref={ref} /></div>
}
