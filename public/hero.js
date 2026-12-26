// Rice terraces at first light. The land, its shadows and its mirror image are traced once at full
// resolution, a few tiles per frame; after that only sky, water, mist and light move.
const LIB=`#version 300 es
precision highp float;precision highp int;
const vec3 O=vec3(0.,3.25,0.);const float ZF=1.62,PT=.30,FAR=60.;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const mat2 R2=mat2(.8,.6,-.6,.8);
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=R2*p*2.03+7.1;a*=.5;}return s;}
vec3 ray(vec2 u){return normalize(vec3(u.x,u.y-PT,ZF));}
vec3 haze(vec3 d,vec3 S){float l=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(S.x,0.,S.z))),0.);return mix(vec3(.15,.29,.33),vec3(1.02,.46,.36),pow(l,14.)*.78);}
`;
const BAKE=LIB+`uniform vec2 r,off;uniform vec3 S;uniform int N;layout(location=0)out vec4 A;layout(location=1)out vec4 B;layout(location=2)out vec4 C;
float K(vec2 p){float v=abs(p.x+sin(p.y*.21)*1.5);return (n(p*.31)*1.55+n(p*.8+9.)*.42+n(p*2.1+3.)*.07+smoothstep(.5,8.,v)*3.1+smoothstep(14.,40.,p.y)*1.6)/.2;}
// x: height, y: how far out of the water, z: paddy id, w: tree
vec4 G(vec2 p){float k=K(p),l=floor(k),f=k-l,b=smoothstep(.76,.97,f),e=max(smoothstep(.88,.98,f),1.-smoothstep(.02,.085,f)),c=n(p*.5+l*7.3)*5.,g=fract(c);
 e=max(e,1.-smoothstep(.016,.045,min(g,1.-g)));float up=b+e*.13,h=(l+max(up,.045))*.2,t=0.;
 vec2 q=p/1.15,i=floor(q);float a=h1(i+17.);if(a>.72&&abs(p.x+sin(p.y*.21)*1.5)>2.6){vec2 o=(vec2(h1(i+3.),h1(i+5.))*.5+.25-fract(q))*1.15;float w=.13+.15*h1(i+9.),z=1.-dot(o,o)/(w*w);if(z>0.){t=pow(z,.62)*w*(1.5+1.1*n(p*19.)+.7*n(p*47.));h+=t;}}
 return vec4(h,up,l*13.+floor(c),t);}
float H(vec2 p){return G(p).x;}
float march(vec3 o,vec3 d,float q,float far,int m){for(int i=0;i<m;i++){vec3 p=o+d*q;float e=p.y-H(p.xz);if(e<.0012*q){float a=max(q-max(.02*q,.05),0.),b=q;for(int k=0;k<7;k++){float x=(a+b)*.5;vec3 w=o+d*x;if(w.y<H(w.xz)+.0008*x)b=x;else a=x;}return b;}q+=max(e*.36,.0022*q);if(q>far||p.y>9.)break;}return -1.;}
float shade(vec3 p){float s=1.,q=.03;for(int i=0;i<30;i++){vec3 w=p+S*q;float e=w.y-H(w.xz);s=min(s,.5+18.*e/q);if(s<0.)break;q+=clamp(e*.7,.025,.6);if(q>9.)break;}return smoothstep(0.,1.,s);}
vec3 land(vec3 p,vec3 d,vec4 g,float q,bool full){float x=.004+q*.0016;vec2 e=vec2(x,0.);float gr=fb(p.xz*7.),bl=n(R2*p.xz*52.+p.y*vec2(9.,33.))*.6+n(p.xz*vec2(121.,83.)+p.y*61.)*.4,fi=mix(n(R2*p.xz*187.+p.y*40.),n(p.xz*390.+p.y*170.),.5);
 vec3 N=normalize(vec3(H(p.xz-e.xy)-H(p.xz+e.xy),2.*x,H(p.xz-e.yx)-H(p.xz+e.yx)));float ny=N.y;float am=.55/(1.+q*.12);N=normalize(N+vec3(bl-.5,.15,fi-.5)*am);
 vec3 c=mix(vec3(.030,.085,.018),vec3(.20,.30,.045),gr*gr*1.7)*(.28+.85*bl+.62*fi);c=mix(c,vec3(.075,.050,.030)*(.5+gr),smoothstep(.52,.75,n(p.xz*4.+p.y*9.))*(1.-ny)*.8);if(g.w>.001)c=mix(vec3(.012,.040,.016),vec3(.10,.17,.035),smoothstep(.25,.8,n(p.xz*31.+p.y*23.)*.55+bl*.5));
 float ao=1.;if(full){float o=0.;for(int i=1;i<5;i++){float a=float(i)*1.7,z=.05*float(i*i);vec2 w=vec2(cos(a),sin(a))*z;o+=max(H(p.xz+w)-p.y,0.)/z;o+=max(H(p.xz-w)-p.y,0.)/z;}ao=1./(1.+o*.42);}
 float sh=full?shade(p+N*.012):.7,bk=pow(max(dot(d,S),0.),3.);vec3 L=vec3(1.,.53,.27)*3.6*sh*(max(dot(N,S),0.)*.9+bk*.55*(.4+bl)+.07);L+=vec3(.27,.36,.46)*ao*(.5+.5*N.y)*1.15;return c*L*1.5;}
void main(){A=B=C=vec4(0.);float dep=0.,dn=0.;for(int s=0;s<N;s++){float a=float(s)+.5;vec2 j=vec2(fract(a*.7549),fract(a*.5698+.1));vec2 u=((gl_FragCoord.xy+off-.5+j)*2.-r)/r.y;vec3 d=ray(u);float q=march(O,d,.8,FAR,220);if(q<0.)continue;dep+=q;dn+=1.;vec3 p=O+d*q;vec4 g=G(p.xz);float fg=1.-exp(-q*q*.0009-q*.006);
  bool wet=g.y<.05&&g.w<.001;if(wet){float id=h1(vec2(g.z,4.)),pl=step(.5,id);vec2 w=(id>.75?R2:mat2(1.))*p.xz*vec2(31.,19.);vec2 ce=fract(w)-.5+(vec2(h1(floor(w)),h1(floor(w)+7.))-.5)*.34;float hh=h1(floor(w)+5.),tu=step(length(ce*vec2(1.5+1.6*n(w*7.),1.)),.36*(.55+.6*n(p.xz*2.3)))*step(.10,hh)*pl;if(tu>.5){float v=h1(floor(w)+2.),t2=n(w*vec2(9.,2.));vec3 c=mix(vec3(.05,.15,.02),vec3(.27,.42,.07),v*.6+t2*.5)*(.55+t2);float sh=shade(p+vec3(0.,.02,0.));c*=vec3(1.,.55,.3)*2.2*sh*(.25+.9*pow(max(dot(d,S),0.),3.))+vec3(.27,.36,.46)*.9;A+=vec4(mix(c*1.4,haze(d,S),fg),1.);continue;}}
  if(wet){C.r+=1.;C.g+=floor(g.x/.2+.01);vec3 b=vec3(d.x,-d.y,d.z);float m=march(p+vec3(0.,.004,0.),b,.02,14.,70);if(m>0.){vec3 w=p+b*m;vec3 c=land(w,b,G(w.xz),q+m,false);float f2=1.-exp(-(q+m)*(q+m)*.0009-(q+m)*.006);B+=vec4(mix(c*.8,haze(d,S),f2),1.);}}
  else A+=vec4(mix(land(p,d,g,q,true),haze(d,S),fg),1.);}
 float w=max(C.r,1.);C=vec4(C.r/float(N),C.g/w/40.,dn>0.?sqrt(dep/dn/FAR):1.,1.);B=vec4(sqrt(clamp(B.rgb/w*.4,0.,1.)),B.a/w);A=vec4(sqrt(clamp(A.rgb/float(N)*.4,0.,1.)),A.a/float(N));}`;
const SKY=LIB+`uniform vec3 S;uniform float t;out vec4 F;in vec2 v;
float cl(vec2 p){vec2 w=vec2(fb(p*.7+t*.006),fb(p*.7+5.2));return fb(p+w*1.5+vec2(t*.012,0.));}
void main(){vec3 d=normalize(vec3((v.x*2.-1.)*1.7,v.y*v.y*1.5,1.));float l=max(dot(d,S),0.),y=d.y;vec3 c=mix(vec3(.42,.56,.58),vec3(.10,.25,.36),smoothstep(0.,.32,y));c=mix(c,vec3(.022,.065,.14),smoothstep(.18,.8,y));c=mix(c,vec3(1.12,.40,.36),pow(l,6.)*.80*(1.-smoothstep(.05,.62,y)*.75));c+=vec3(1.5,.62,.24)*pow(l,55.)*.55;
 vec2 p=d.xz/(y+.16)*1.05;float a=cl(p),b=cl(p+normalize(S.xz-d.xz*.6)*.16),m=smoothstep(.45,.68,a)*smoothstep(.015,.13,y),li=clamp((a-b)*3.4+.42,0.,1.);
 vec3 k=mix(mix(vec3(.17,.20,.30),vec3(.50,.22,.27),pow(l,4.)),mix(vec3(.66,.50,.56),vec3(2.1,.98,.58),pow(l,3.)),li);k+=vec3(1.7,.75,.35)*pow(l,14.)*(1.-smoothstep(.55,.85,a));c=mix(c,k,m*.88);
 float ci=smoothstep(.45,.85,fb(p*vec2(.55,2.3)+vec2(t*.004,9.)))*smoothstep(.05,.3,y);c+=mix(vec3(.12,.13,.17),vec3(.75,.33,.25),pow(l,2.))*ci*.35*(1.-m);F=vec4(sqrt(clamp(c*.4,0.,1.)),1.);}`;
const VIEW=LIB+`uniform vec2 r,m;uniform vec3 S;uniform float t,s,e;uniform sampler2D a,b,c,k;out vec4 F;
vec3 D(vec3 x){return x*x*2.5;}
vec3 sky(vec3 d){return D(texture(k,vec2(clamp(d.x/max(d.z,.05),-1.7,1.7)/3.4+.5,sqrt(clamp(d.y/max(d.z,.05)/1.5,0.,1.)))).rgb);}
float rid(float x,float f,float o){return n(vec2(x*f,o))*.55+n(vec2(x*f*2.3,o+3.))*.27+n(vec2(x*f*5.1,o+7.))*.12+n(vec2(x*f*12.,o+11.))*.05+n(vec2(x*f*29.,o+13.))*.02;}
void main(){vec2 g=gl_FragCoord.xy/r;g=(g-.5)*(.945-s*.03)+.5+vec2(0.,s*.018);float z=texture(c,g).b;z=z*z*FAR;vec2 sh=m*vec2(.020,.010)*(1./(1.+z*.16)-.22);g+=sh;vec4 M=texture(c,g),L=texture(a,g);vec2 u=(g*2.-1.)*vec2(r.x/r.y,1.);vec3 d=ray(u),hz=haze(d,S);float q=M.b*M.b*FAR,lan=L.a,wat=M.r,l=max(dot(d,S),0.);
 vec3 x=vec3(0.);float op=1.-lan-wat;if(op>.003){x=sky(vec3(d.x,max(d.y,0.),d.z));vec3 su=mix(vec3(6.,1.6,.4),vec3(9.,4.8,1.5),e);x=mix(x,su,smoothstep(.99966,.99980,l))+vec3(2.2,.95,.34)*pow(l,1400.)*1.1+vec3(1.3,.46,.20)*pow(l,170.)*.45;
  float w=d.x/d.z,y=d.y/d.z;for(int i=0;i<3;i++){float f=float(i),h=(.150-.034*f)*rid(w+f*3.7+4.,2.3+f*1.1,f*5.+2.)*1.7+.012-.006*f;float cv=smoothstep(-.0010,.0010,h-y);vec3 rc=mix(vec3(.09,.19,.25),hz,.62-.17*f);rc=mix(rc,hz*1.05,smoothstep(.06,-.01,y)*.6);x=mix(x,rc,cv);}x*=op;}
 if(wat>.003){float hy=(floor(M.g*40.+.5)+.045)*.2,w=(hy-O.y)/min(d.y,-.004);vec3 p=O+d*w;float fa=1./(1.+w*.10);vec2 P=p.xz;float gu=smoothstep(.35,.75,n(P*.45+vec2(t*.11,t*.05)));vec2 rp=vec2(n(P*vec2(9.,15.)+vec2(t*.7,t*.5))-.5,n(P*vec2(11.,19.)-vec2(t*.45,t*.8))-.5)*.6+vec2(n(P*31.+t*1.3)-.5,n(P*37.-t*1.1)-.5)*.35*fa;rp*=(.012+.050*gu)*fa;
  vec3 N=normalize(vec3(rp.x,1.,rp.y)),v=reflect(d,N);v.y=abs(v.y);vec4 R=texture(b,g+vec2(rp.x,rp.y*1.6)*.55);vec3 re=mix(sky(v),D(R.rgb)/max(R.a,.02),R.a);float fr=.46+.54*pow(1.-max(dot(-d,N),0.),2.2);vec3 bo=vec3(.030,.060,.050)+vec3(.05,.03,.015)*n(P*2.);vec3 y=mix(bo,re,fr);float sp=max(dot(v,S),0.);y+=vec3(2.6,1.25,.55)*pow(sp,420.)*1.4*(1.-R.a)+vec3(1.,.42,.2)*pow(sp,36.)*.16*(1.-R.a);y=mix(y,hz,1.-exp(-w*w*.0009-w*.006));x+=y*wat;}
 x+=D(L.rgb);
 if(op<.98){vec3 p=O+d*q;float ms=smoothstep(.42,.80,fb(p.xz*vec2(.22,.34)+vec2(t*.035,t*.012)))*smoothstep(5.,20.,q)*exp(-max(p.y-1.2,0.)*.75);x=mix(x,hz*1.06+.03,ms*.62*(1.-op));}
 x+=vec3(1.,.40,.24)*(pow(l,16.)*.035+pow(l,70.)*.07)*(.6+.4*e);x*=mix(.58,.90,e);x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);x=pow(clamp(x,0.,1.),vec3(1./1.42));float g2=dot(x,vec3(.3,.59,.11));x=mix(vec3(g2),x,1.18);x*=1.-.22*dot(u*.55,u*.55);F=vec4(x+(h1(gl_FragCoord.xy+fract(t)*61.)-.5)/90.,1.);}`;
const VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
export function hero(cv,calm){const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
 const prog=f=>{const P=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(P,x)}gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(P)||gl.getError());return null}const c={};return{P,u:k=>c[k]??=gl.getUniformLocation(P,k)}};
 const bake=prog(BAKE),skyP=prog(SKY),view=prog(VIEW);if(!bake||!skyP||!view)return false;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tex=(w,h)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x};
 const target=(w,h,k)=>{const f=gl.createFramebuffer(),t=[];gl.bindFramebuffer(gl.FRAMEBUFFER,f);for(let i=0;i<k;i++){t.push(tex(w,h));gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t[i],0)}gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return{f,t,w,h,free(){t.forEach(x=>gl.deleteTexture(x));gl.deleteFramebuffer(f)}}};
 const SW=1024,SH=512,skyT=target(SW,SH,1);let show=null,next=null,tiles=[],W=0,H=0,S=[0,0,1],vis=true,raf=0,mx=0,my=0,tx=0,ty=0,last=0,slow=0,sc=Math.min(devicePixelRatio||1,2),budget=1,frame=0,dead=false;
 const sun=()=>{const a=W/H,x=Math.min(.43,.31*a),y=.205,l=Math.hypot(x,y,1);S=[x/l,y/l,1/l]};
 const trace=(T,x,y,w,h,N)=>{gl.useProgram(bake.P);gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,T.w,T.h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);gl.uniform2f(bake.u('r'),T.w,T.h);gl.uniform2f(bake.u('off'),0,0);gl.uniform3fv(bake.u('S'),S);gl.uniform1i(bake.u('N'),N);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)};
 const size=()=>{const cap=Math.sqrt(4.4e6/Math.max(1,cv.clientWidth*cv.clientHeight));sc=Math.min(sc,cap);const w=Math.max(1,Math.round(cv.clientWidth*sc)),h=Math.max(1,Math.round(cv.clientHeight*sc));if(w===W&&h===H)return;const same=show&&Math.abs(w/h/(W/H)-1)<.02;W=cv.width=w;H=cv.height=h;sun();next?.free();
  // A small, rough trace first, so there is a picture straight away. A sharp one of the same shape stays up instead.
  if(!same){show?.free();show=target(Math.ceil(W/3),Math.ceil(H/3),3);trace(show,0,0,show.w,show.h,1)}next=target(W,H,3);tiles=[];const n=96;for(let y=0;y<H;y+=n)for(let x=0;x<W;x+=n)tiles.push([x,y,Math.min(n,W-x),Math.min(n,H-y)]);tiles.sort((a,b)=>Math.abs(a[1]-H*.45)-Math.abs(b[1]-H*.45)).reverse()};
 const draw=ms=>{raf=0;if(dead||!show)return;const dt=last?ms-last:0;last=ms;
  if(tiles.length){budget=dt>26?Math.max(1,budget*.7):Math.min(14,budget+.5);for(let i=0;i<(calm?1e4:budget)&&tiles.length;i++)trace(next,...tiles.pop(),4);if(!tiles.length){show.free();show=next;next=null;cv.dataset.ready=1;last=0}}
  else if(dt>42&&dt<400){if(++slow>40&&sc>.8){sc=Math.max(.8,sc*.82);slow=0;size()}}else slow=Math.max(0,slow-1);
  const t=ms/1000+40;mx+=(tx+Math.sin(t*.13)*.8-mx)*.04;my+=(ty+Math.sin(t*.09)*.4-my)*.04;
  if(frame++%2===0||calm){gl.useProgram(skyP.P);gl.bindFramebuffer(gl.FRAMEBUFFER,skyT.f);gl.viewport(0,0,SW,SH);gl.uniform3fv(skyP.u('S'),S);gl.uniform1f(skyP.u('t'),t);gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(view.P);[...show.t,skyT.t[0]].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(view.u('abck'[i]),i)});gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(view.u('r'),W,H);gl.uniform2f(view.u('m'),mx,my);gl.uniform3fv(view.u('S'),S);gl.uniform1f(view.u('t'),t);gl.uniform1f(view.u('s'),Math.min(1,scrollY/innerHeight));gl.uniform1f(view.u('e'),calm?1:1-Math.pow(1-Math.min(1,Math.max(0,(ms-700)/3200)),3));gl.drawArrays(gl.TRIANGLES,0,3);if(vis&&(!calm||tiles.length))kick()},kick=()=>{raf||=requestAnimationFrame(draw)};
 new ResizeObserver(()=>{size();kick()}).observe(cv);new IntersectionObserver(e=>{vis=e[0].isIntersecting;last=0;vis&&kick()}).observe(cv);
 cv.addEventListener('webglcontextlost',()=>{dead=true;cv.dispatchEvent(new Event('heroend'))});
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=(e.clientX/innerWidth-.5)*2;ty=-(e.clientY/innerHeight-.5)*2},{passive:true});return true}
