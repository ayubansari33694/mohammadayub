/**
 * The scene of the "under development" page: the personal mark written in wet ink on paper.
 * The gold stroke runs down, then the teal one, then one drop falls and becomes the drop of the mark.
 * After that a small drop joins it every few seconds and the page trembles. The ink leans towards the pointer.
 * Plain browser JavaScript (one WebGL shader), sent inside the page. Shapes are measured from public/brand/ayub-mark.png.
 */
const frag = String.raw`
precision highp float;
uniform vec3 M,paper,gold,teal,lamp;uniform vec4 K,F,Q,P[6];uniform float T,night;
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/max(dot(c,c),1e-3),0.,1.))-r;}
float tear(vec2 p,vec2 c,float r,float h){p-=c;p=vec2(abs(p.x),-p.y);float b=r/h,a=sqrt(1.-b*b),k=dot(p,vec2(-b,a));if(k<0.)return length(p)-r;if(k>a*h)return length(p-vec2(0.,h));return dot(p,vec2(a,b))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 ink(vec2 p){
  float pull=Q.z*26.*exp(-dot(p-Q.xy,p-Q.xy)/9000.);
  float g=K.x>0.?cap(p,vec2(301.,117.),mix(vec2(301.,117.),vec2(118.,542.),K.x),117.*min(1.,.25+K.x*1.6)):1e4;
  float t=K.y>0.?cap(p,vec2(634.,117.),mix(vec2(634.,117.),vec2(450.,542.),K.y),117.*min(1.,.25+K.y*1.6)):1e4;
  float d=K.z>0.?tear(p,vec2(782.,F.w),K.z,max(K.w,K.z*1.02)):1e4;
  if(F.y>0.)d=smin(d,tear(p,vec2(782.,F.x),F.y,F.z),70.);
  float m=min(g,min(t,d));
  return vec2(m-pull*smoothstep(90.,0.,abs(m)),g<min(t,d)?0.:1.);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,M.y-gl_FragCoord.y),p=px/M.z;p-=vec2(M.x/M.z,0.);
  vec2 s=vec2(0.);
  for(int i=0;i<6;i++){vec2 v=p-P[i].xy;float a=P[i].z,l=length(v)+1e-3,w=(l-a*430.)/70.;s+=v/l*P[i].w*exp(-a*.95-w*w)*sin(w*3.6)*smoothstep(0.,.25,a);}
  vec2 q=p+s*13.;
  vec2 c=ink(q);float d=c.x;vec2 g=vec2(0.);
  /* a wide step rounds off creases, the way a liquid surface would */
  if(d<4.){float e=17.;g=vec2(ink(q+vec2(e,0.)).x-ink(q-vec2(e,0.)).x,ink(q+vec2(0.,e)).x-ink(q-vec2(0.,e)).x)/(2.*e);}
  float aa=1.2/M.z;
  /* paper */
  float grain=hash(floor(px/1.5))-.5,pulp=noise(p*vec2(.02,.035))*.6+noise(p*.09)*.4-.5;
  vec3 col=paper*(1.+grain*.028+pulp*.022);
  vec2 lit=(px-lamp.xy)/lamp.z;col*=mix(1.03,.93,smoothstep(0.,1.3,length(lit)));
  col+=dot(s,vec2(-.6,-.8))*mix(.085,.05,night);
  float sh=ink(q-vec2(16.,30.)).x;
  vec3 tint=c.y<.5?gold:teal;
  col*=1.-mix(.26,.5,night)*smoothstep(70.,-40.,sh);
  col=mix(col,col*.55+tint*.45,.34*exp(-max(d,0.)/26.)); /* ink soaking into the paper edge */
  /* ink */
  float x=clamp(-d/78.,0.,1.),h=sqrt(max(1.-(1.-x)*(1.-x),0.));
  vec2 n2=g*(1.-x)+(vec2(noise(p*.011+T*.16),noise(p*.011+40.-T*.13))-.5)*.22*x+s*.5;
  vec3 N=normalize(vec3(n2,max(h,.06)));
  float dif=dot(N,normalize(vec3(-.45,-.6,.75)));
  vec3 body=tint*(.5+.62*max(dif,0.));
  body+=tint*.28*pow(max(dot(N.xy,vec2(.5,.66)),0.),1.5);
  vec2 b=N.xy-vec2(-.4,-.5);b=vec2(b.x*.8+b.y*.6,b.y*.8-b.x*.6);
  float win=smoothstep(.42,.24,abs(b.x))*smoothstep(.2,.1,abs(b.y));
  float rim=smoothstep(.2,.0,abs(length(N.xy)-.8))*smoothstep(-.2,.9,dot(normalize(N.xy+1e-4),vec2(.55,.83)));
  body=mix(body,vec3(1.,.985,.95),clamp(win*.78+rim*.13,0.,1.));
  col=mix(col,body,smoothstep(aa,-aa,d));
  gl_FragColor=vec4(col,1.);
}`;

export const scene = String.raw`
(function(){
var root=document.documentElement,c=document.getElementById('ink'),box=document.getElementById('mark'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false});if(!gl)return;
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,${JSON.stringify(frag)}));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
var U={};['M','paper','gold','teal','lamp','K','F','Q','P','T','night'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)/255})}
function look(){var n=root.dataset.theme==='dark';gl.uniform3fv(U.paper,rgb(n?'#111815':'#f3eee4'));gl.uniform3fv(U.gold,rgb(n?'#c8953a':'#b8872f'));gl.uniform3fv(U.teal,rgb(n?'#0b8f81':'#047a6e'));gl.uniform1f(U.night,n?1:0)}
var k=1,ox=0,oy=0,top=-500,dpr=1,fine=1,slow=0,seen=0;
function size(){var w=c.clientWidth,h=c.clientHeight;dpr=Math.min(devicePixelRatio||1,w<700?2:1.5)*fine;c.width=w*dpr;c.height=h*dpr;gl.viewport(0,0,c.width,c.height);
var a=c.getBoundingClientRect(),b=box.getBoundingClientRect();k=b.width/900;ox=b.left-a.left;oy=b.top-a.top;top=-oy/k-160;
gl.uniform3f(U.M,ox*dpr,c.height-oy*dpr,k*dpr);gl.uniform3f(U.lamp,c.width*.36,-c.height*.1+oy*-dpr,Math.max(c.width,c.height));if(still)draw(99)}
var rip=[];for(var i=0;i<6;i++)rip.push([0,0,-99,0]);
function ring(x,y,t,s){rip.shift();rip.push([x,y,t,s])}
function ease(x){x=Math.max(0,Math.min(1,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
var LAND=2.95,EVERY=6.4,hits=0,q=[0,0,0],want=[0,0,0],last=[0,0,0];
function draw(t){
var g=ease((t-.25)/1.25),e=ease((t-.95)/1.35),r=0,h=1,y=543,f=[0,0,1];
if(t<LAND){var u=(t-LAND+.62)/.62;if(u>0){r=30;h=150;y=top+(543-top)*u*u}}
else{var a=t-LAND,o=Math.exp(-3.4*a)*Math.cos(10.5*a);r=117.5-(87*o);h=290-190*Math.exp(-4.2*a)*Math.cos(9*a);
if(still){r=117.5;h=290}
else{var n=Math.floor(a/EVERY),b=a-n*EVERY,d=EVERY-b;
if(d<.6){var v=1-d/.6;f=[top+(430-top)*v*v,20,86]}
if(n>0){var z=Math.exp(-2.6*b)*Math.sin(11*b);r+=9*z;h-=34*z;if(b<.25)f=[430+b*420,20*(1-b/.25)+.1,60]}
if(n>=hits){hits=n+1;ring(782,543,t,n?.75:1.5)}}}
for(var i=0;i<3;i++)q[i]+=(want[i]-q[i])*.09;
gl.uniform4f(U.K,g,e,r,h);gl.uniform4f(U.F,f[0],f[1],f[2],y);gl.uniform4f(U.Q,q[0],q[1],q[2],0);gl.uniform1f(U.T,t);
gl.uniform4fv(U.P,rip.reduce(function(s,p){return s.concat([p[0],p[1],Math.max(0,Math.min(20,t-p[2])),t-p[2]>20?0:p[3]])},[]));
gl.drawArrays(gl.TRIANGLES,0,3)}
var clock=0,was=0;
function at(ev){var a=c.getBoundingClientRect();return[(ev.clientX-a.left-ox)/k,(ev.clientY-a.top-oy)/k]}
if(!still){
addEventListener('pointermove',function(ev){var p=at(ev);want=[p[0],p[1],1];if(!q[2]){q[0]=p[0];q[1]=p[1]}
if(ev.pointerType==='mouse'&&Math.hypot(p[0]-last[0],p[1]-last[1])>190&&clock-last[2]>.22){last=[p[0],p[1],clock];ring(p[0],p[1],clock,.3)}},{passive:true});
addEventListener('pointerdown',function(ev){var p=at(ev);want=[p[0],p[1],1];ring(p[0],p[1],clock,1.1)},{passive:true});
document.addEventListener('pointerleave',function(){want[2]=0});
addEventListener('pointerup',function(ev){if(ev.pointerType!=='mouse')want[2]=0})}
look();size();root.classList.add('live');
addEventListener('resize',size);if(document.fonts)document.fonts.ready.then(size);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){theme();look();if(still)draw(99)});
c.addEventListener('webglcontextlost',function(){root.classList.remove('live');still=true});
if(!still)requestAnimationFrame(function go(n){if(still)return;var ms=was?n-was:0;was=n;clock+=Math.min(.1,ms/1000);
/* a slower phone or computer gets a softer picture instead of a jerky one */
if(ms&&ms<400){slow+=ms;if(++seen===24){if(slow/24>27&&fine>.45){fine*=.74;size()}slow=seen=0}}
draw(clock);requestAnimationFrame(go)});
})()`;
