var WinterTreeNative=(()=>{var mt=Object.defineProperty;var ri=Object.getOwnPropertyDescriptor;var ni=Object.getOwnPropertyNames;var ai=Object.prototype.hasOwnProperty;var si=(n,t)=>{for(var e in t)mt(n,e,{get:t[e],enumerable:!0})},li=(n,t,e,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of ni(t))!ai.call(n,a)&&a!==e&&mt(n,a,{get:()=>t[a],enumerable:!(r=ri(t,a))||r.enumerable});return n};var ci=n=>li(mt({},"__esModule",{value:!0}),n);var ki={};si(ki,{ClearScreen:()=>ot,ColorPicker:()=>at,FileSave:()=>rt,Tree:()=>it,ViewportLayout:()=>st});var se=Object.freeze({treeParticles:76500,lowerCanopyParticles:29800,upperCanopyParticles:17800,groundParticles:14600,garlandParticles:2480,garlandTurns:5.85,garlandStreams:7,garlandFlowSpeed:.052,rotationSpeed:.087,dustColor:[.49,.67,.88],silverColor:[.84,.93,1],whiteColor:[.98,.99,1],champagneColor:[1,.86,.66],festiveRed:[1,.21,.29],festiveGold:[1,.75,.31],bloomThreshold:.2,bloomStrength:1.53,maxRenderHeight:1080,phases:{firstTouch:.78,secondTouch:1.62,ribbonStart:1.62,ribbonEnd:6.8,crown:7.25,decor:7.38,title:8.05}}),me=2*Math.PI,ze=2.54,Ve=1.29,Ye=.84,Dt=(n,t=0,e=1)=>Math.max(t,Math.min(e,n)),Ne=(n,t,e)=>n+(t-n)*e;function Se(n,t,e){let r=Dt((e-n)/(t-n));return r*r*(3-2*r)}function Ie(n){let t=n>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function hi(n,t=0,e=0){let r=Ie(181224),a=n+t+e,u=new Float32Array(a*10),d=[];for(let v=0;v<13;v++){let E=.018+v*.071,Y=Math.round(19-v*1.12);for(let j=0;j<Y;j++){let J=(j+(r()-.5)*.73)*me/Y+v*1.41,Z=E+(r()-.5)*.034,H=Ve*(1-E)**Ye*(.86+.17*r());d.push({tip:Z,radius:H,angle:J,bend:.1+.09*r()})}}for(let v=0;v<a;v++){let E=v>=n,Y=v>=n+t,j=!E&&r()<.82,J,Z,H;if(j){let D=d[Math.floor(r()*d.length)],h=.24+.76*r()**.73,f=D.radius*h,m=D.radius*(.7-h*.56),z=(r()+r()-1)*m*.52,S=(r()+r()-1)*m*.092,A=D.angle+(1-h)*.22*Math.sin(D.angle*3);J=Math.cos(A)*f-Math.sin(A)*z,H=Math.sin(A)*f+Math.cos(A)*z;let R=.02*Math.pow(h,5);Z=ze*(D.tip+D.bend*(1-h)**1.6+R)+S}else if(E){let D=r(),h=Y?.49+.464*(1-(1-D)**.69):.012+.55*D**.82,f=r()*me,m=Ve*(1-h)**Ye,z=r()<.65?.64+.3*r()**.84:.2+.57*Math.sqrt(r()),S=.976+.023*Math.sin(f*9+h*49),A=m*z*S;J=Math.cos(f)*A,H=Math.sin(f)*A,Z=h*ze}else{let D=r()<.3?r():1-r()**.65,h=r()*me,f=.75+.307*r()**.72,m=1+.055*Math.sin(D*26*Math.PI+Math.sin(h*3)*.8),z=Ve*(1-D)**Ye*f*m;J=Math.cos(h)*z,H=Math.sin(h)*z,Z=ze*D}let o=r()*me;v%3===0&&(o=Math.floor(o/me*3)*me/3+(r()+r()-1)*.73);let G=E?.32+1.36*r()**.82:.38+1.96*r()**.88,V=Math.cos(o)*G,ee=-.021+Math.sin(o*2)*.087+.4*r()**2.2,s=Math.sin(o)*G,l=r(),x=!E&&l<.012,g=x&&r()<.09,y=l>.987&&j,k=j&&l>.92&&l<.945,C=x?g?7:2+r()*2.2:.91+r()**1.9*1.52,b=Y?.88:j||E?1:.79,P=x?.65+r()*.39:(.19+r()**1.48*.6)*b,U=r(),q=0;x&&(q=g?2:1),y&&(q=3),k&&(q=l<.933?4:5),u.set([J,Z,H,V,ee,s,y?11+C*8.3:k?1.6+C*.88:C*(Y?.93:1),y?.025+.08*P:k?.52+.43*U:P,U,q],v*10)}return u}function di(){let t=new Float32Array(4324);for(let e=0;e<=1080;e++)t.set([e/1080,-1,e/1080,1],e*4);return t}function fi(n,t){let e=Ie(401827),r=66,a=new Float32Array((n+t*r)*4);for(let u=0;u<n;u++){let d=(e()+e()-1)*1.12,v=u%3===0?2:0;a.set([e(),d,e(),v],u*4)}for(let u=0;u<t;u++){let d=(u+.13*Math.sin(u*9.1))/t,v=u%3===1?4:3;for(let E=0;E<r;E++){let Y=E===0?0:.0015+.036*e()**1.42;a.set([d,Y,e(),v],(n+u*r+E)*4)}}return a}var xt=`
  const float TAU=6.28318530718,TREE_HEIGHT=2.54,TREE_RADIUS=1.29,TREE_TAPER=.84;
  uniform float uTime,uRotation,uPixels,uBrightness,uRibbonWidth,uGain;
  uniform mat4 uMVP;uniform vec2 uViewYaw;uniform float uShape,uTreeScale,uQuality;
  vec3 turn(vec3 position,float angle){float cs=cos(angle),sn=sin(angle);return vec3(position.x*cs-position.z*sn,position.y,position.z*cs+position.x*sn);}
  float viewDepth(vec3 position){return position.z*uViewYaw.x+position.x*uViewYaw.y;}
  vec3 project(vec3 position){
    if(uShape>.5&&uShape<1.5)position.xz*=.91+.09*cos(position.y*31.);
    if(uShape>1.5)position.xz*=.76;
    vec3 world=vec3(position.x,-position.z,position.y)*((9.5-.88)/2.54)*uTreeScale+vec3(0.,0.,.88);
    vec4 clip=uMVP*vec4(world,1.);return vec3(clip.xy/clip.w,1./clip.w);
  }
`,Ft=`#version 300 es
  precision highp float;
  in vec3 vColor;
  in float vKind;
  out vec4 outputColor;

  void main() {
    vec2 offset = abs(gl_PointCoord * 2.0 - 1.0);
    float distance2 = dot(offset, offset);
    float core = exp(-2.85 * distance2) * (1.0 - smoothstep(.47, 1.0, distance2));
    if (vKind > 1.5 && vKind < 2.5) {
      float arms = exp(-min(offset.x, offset.y) * 19.0) * exp(-max(offset.x, offset.y) * 2.35);
      core = exp(-8.0 * distance2) + arms * .72 * (1.0 - smoothstep(.64, 1.0, max(offset.x, offset.y)));
    }
    outputColor = vec4(vColor * core, 1.0);
  }
`,pi=`#version 300 es
  precision highp float;
  layout(location = 0) in vec3 aPosition;
  layout(location = 1) in vec3 aOrigin;
  layout(location = 2) in vec4 aStyle;
  uniform float uGrowth;
  uniform vec3 uDust;
  uniform vec3 uSilver;
  uniform vec3 uWhite;
  uniform vec3 uFestiveRed;
  uniform vec3 uFestiveGold;
  out vec3 vColor;
  out float vKind;
  ${xt}

  void main() {
    float seed = aStyle.z;
    float height = clamp(aPosition.y / TREE_HEIGHT, 0.0, 1.0);
    vec3 target = turn(aPosition, uRotation);
    target.xz *= 1.0 + .007 * sin(uTime * .93 + target.y * 3.1);
    float gather = 1.0;
    float opening = 1.0;
    vec3 position = target;
    if (uGrowth < 1.15) {
      float wake = uGrowth - height + (seed - .5) * .056;
      opening = smoothstep(-.029, .066, wake);
      gather = smoothstep(-.034, .096, wake);
      vec3 scattered = turn(aOrigin, uTime * .69 - gather);
      vec3 approach = target;
      approach.xz = target.xz * (1.06 + .12 * seed) + scattered.xz * .092;
      approach.y -= .043 + .138 * seed;
      position = mix(approach, target, gather);
      position.y += sin(gather * 3.14159265) * (.019 + .069 * seed);
    }
    vec3 p = project(position);
    gl_Position = vec4(p.xy, 0.0, 1.0);

    float depth = viewDepth(target);
    float nearSide = smoothstep(-1.05, .96, depth);
    float edge = .64 + .36 * smoothstep(-.18, .21, depth);
    float breathing = .93 + .07 * sin(uTime * 1.13 + target.y * 1.85);
    float flicker = .60 + .40 * pow(.5 + .5 * sin(seed * 127.0 + uTime * (1.22 + 4.5 * seed)), 2.0);
    float festive = step(3.5, aStyle.w);
    float mist = step(2.5, aStyle.w) - festive;
    float bulb = step(.5, aStyle.w) - step(2.5, aStyle.w);
    float sparkle = pow(.5 + .5 * sin(seed * 352.0 + uTime * (2.25 + 4.6 * seed)), 7.0);
    float light = aStyle.y * mix(.49 + .59 * nearSide, .57 + .43 * edge, bulb)
      * (.55 + .45 * gather) * mix(flicker, .39 + .91 * sparkle, bulb)
      * opening * breathing;
    float folds = sin(aPosition.y * 18.0 + 1.7 * sin(aPosition.x * 11.0 + aPosition.z * 8.0))
      * sin(aPosition.z * 7.0 + aPosition.x * 8.0 - aPosition.y * 12.0);
    float frost = smoothstep(.16, .82, folds);
    light *= mix(1.0 + .50 * frost, (.57 + .65 * frost) * gather, mist);
    light *= 1.0 + .145 * (1.0 - smoothstep(.16, .60, height)) * gather;
    float colorMix = clamp(seed * .63 + nearSide * .38, 0.0, 1.0);
    vec3 silver = mix(uDust, uSilver, colorMix);
    vec3 accent = mix(uFestiveRed, uFestiveGold, step(4.5, aStyle.w));
    float accentOn = festive * smoothstep(.66, 1.11, uGrowth);
    vColor = mix(mix(silver, uWhite, bulb), accent, accentOn) * light;
    vKind = aStyle.w;
    float pixelSize=aStyle.x*uPixels*p.z*mix(1.07,.91+.28*sparkle,bulb);
    vColor*=uBrightness*min(1.,pow(pixelSize/uQuality,2.));gl_PointSize=max(uQuality,pixelSize);
  }
`,Gt=`
  uniform float uTurns;
  uniform float uLaunchLift;

  vec3 garland(float along, float across) {
    float h = mix(.009, .994, along);
    float angle = along * TAU * uTurns + 1.11 + uRotation * .87;
    float bend = 1.0 + .027 * sin(along * 39.0) + .013 * sin(angle * 3.0 - along * 12.0);
    float radius = (TREE_RADIUS * pow(1.0 - h, TREE_TAPER) + mix(.185, .016, along)) * bend;
    radius += across * mix(.021, .004, along);
    float halfWidth = (.0065 + .026 * pow(1.0 - along, .76))*uRibbonWidth;
    float lift = (sin(angle + .77) * .038 + cos(along * 21.0) * .035) * (1.0 - along);
    float jump = uLaunchLift * sin(3.14159265 * clamp(along / .164, 0.0, 1.0));
    return vec3(cos(angle) * radius, TREE_HEIGHT * h + lift + jump + halfWidth * across, sin(angle) * radius);
  }

  vec3 beadLine(float along, float across) {
    float h = mix(.034, .981, along);
    float angle = along * TAU * 8.50 - .84 + uRotation;
    float scallop = pow(.5 + .5 * cos(angle * 3.0 + 1.30), 1.5);
    float radius = (TREE_RADIUS * pow(1.0 - h, TREE_TAPER) + .016) * (1.0 + .057 * sin(angle * 4.0));
    float y = TREE_HEIGHT * h - (.100 * scallop - .016 * across) * (1.0 - h);
    return vec3(cos(angle) * radius, y, sin(angle) * radius);
  }

  float frontLight(vec3 position, float along) {
    float radius = length(position.xz);
    float nearSide = viewDepth(position) / max(radius, .03);
    return mix(.30 + .70 * smoothstep(-.55, .59, nearSide), .88, smoothstep(.91, 1.0, along));
  }
`,ui=`#version 300 es
  precision highp float;
  layout(location = 0) in vec2 aRibbon;
  out float vAlong;
  out float vAcross;
  out float vNear;
  ${xt}
  ${Gt}

  void main() {
    vec3 position = garland(aRibbon.x, aRibbon.y);
    gl_Position = vec4(project(position).xy, 0.0, 1.0);
    vAlong = aRibbon.x;
    vAcross = aRibbon.y;
    vNear = frontLight(position, aRibbon.x);
  }
`,mi=`#version 300 es
  precision highp float;
  in float vAlong;
  in float vAcross;
  in float vNear;
  uniform float uTime;
  uniform float uLit;
  uniform vec3 uDust;
  uniform vec3 uSilver;
  uniform vec3 uWhite;
  uniform float uGain;
  out vec4 outputColor;

  void main() {
    float reveal = smoothstep(0.0, .009, uLit - vAlong);
    float tip = exp(-pow((uLit - vAlong) * 44.0, 2.0)) * (1.0 - smoothstep(.97, 1.02, uLit));
    float crest = vAcross + .12 + .045 * sin(vAlong * 219.0 - uTime * 2.4);
    float core = exp(-29.0 * crest * crest) * 1.04;
    float fabric = exp(-5.3 * pow(vAcross - .10, 2.0)) * .15;
    float flow = pow(.5 + .5 * cos(vAlong * 108.0 - uTime * 6.9 + sin(vAlong * 94.0)), 9.0);
    float taper = smoothstep(0.0, .019, vAlong) * (1.0 - .52 * smoothstep(.975, 1.0, vAlong));
    float light = (core + fabric) * (.88 + .13 * flow + .49 * tip)
      * vNear * reveal * taper * (1.0 - smoothstep(.73, 1.0, abs(vAcross)));
    vec3 color = mix(uSilver, uWhite, clamp(core, 0.0, 1.0));
    outputColor = vec4(mix(uDust, color, .72 + .26 * core) * light*uGain, 1.0);
  }
`,gi=`#version 300 es
  precision highp float;
  layout(location = 0) in vec4 aStyle;
  uniform float uLit;
  uniform float uFlowSpeed;
  uniform vec3 uSilver;
  uniform vec3 uWhite;
  uniform vec3 uChampagne;
  out vec3 vColor;
  out float vKind;
  ${xt}
  ${Gt}

  float visiblePart(float along) {
    return smoothstep(0.0, .019, uLit - along) * smoothstep(.003, .036, along)
      * (1.0 - smoothstep(.960, .999, along));
  }

  void drawStream() {
    float delay = aStyle.y;
    float seed = aStyle.z;
    float head = 1.0 - step(.0004, delay);
    float life = 1.0 - smoothstep(.004, .037, delay);
    float along = fract(aStyle.x + uFlowSpeed * uTime) - delay;
    float flutter = sin(seed * 125.0 + uTime * (3.0 + 3.0 * seed));
    float across = -.10 + flutter * (.05 + 11.0 * delay);
    vec3 position = garland(clamp(along, 0.0, 1.0), across);
    vec3 p = project(position);
    gl_Position = vec4(p.xy, 0.0, 1.0);
    float light = mix((.35 + .49 * seed) * life, 1.43 + .14 * flutter, head);
    vec3 tone = mix(vec3(.59, .88, 1.0), uChampagne * vec3(1.0, .93, .72), step(3.5, aStyle.w));
    float depth = mix(.22, 1.0, frontLight(position, along));
    vColor = mix(tone, uWhite, head * .23) * light * visiblePart(along) * depth;
    vKind = 0.0;
    float pixelSize=uPixels*p.z*mix(.93+2.*seed*life,10.7+.70*flutter,head);
    vColor*=uGain*min(1.,pow(pixelSize/uQuality,2.));gl_PointSize=max(uQuality,pixelSize);
  }

  void main() {
    if (aStyle.w > 2.5) {
      drawStream();
      return;
    }
    float seed = aStyle.z;
    float beads = step(1.5, aStyle.w);
    float along = fract(aStyle.x + uTime * (.021 + .023 * seed) * (1.0 - beads));
    float across = aStyle.y + .09 * sin(seed * 70.0 + uTime * 2.0);
    vec3 position = beads > .5 ? beadLine(along, across) : garland(along, across);
    vec3 p = project(position);
    gl_Position = vec4(p.xy, 0.0, 1.0);
    float glimmer = pow(.5 + .5 * sin(seed * 137.0 + uTime * 2.35 + along * 12.0), 3.6);
    float pixelSize=uPixels*p.z*(.80+1.48*seed);gl_PointSize=max(uQuality,pixelSize);
    vec3 color = mix(uSilver, uChampagne, beads * (.48 + .47 * seed));
    float light = mix(.10 + .29 * glimmer, .35 + .46 * glimmer, beads);
    vColor = color * light * visiblePart(along) * frontLight(position, along)*uGain*min(1.,pow(pixelSize/uQuality,2.));
    vKind = 0.0;
  }
`,qe=(9.5-.88)/ze,Ce=n=>[1,3,5].map(t=>parseInt(n.slice(t,t+2),16)/255);function Ot(n,t){let e=Ce(n),r=Ce(t);return e.map((a,u)=>Math.pow(a/Math.max(.01,r[u]),1.7))}var Bt=n=>n[0]*.2126+n[1]*.7152+n[2]*.0722;function gt(n){let t=Math.max(...n),e=Math.min(...n),r=t-e,a=(t+e)/2,u=0;return r&&(u=t===n[0]?((n[1]-n[2])/r+6)%6:t===n[1]?(n[2]-n[0])/r+2:(n[0]-n[1])/r+4),[u/6,r?r/(1-Math.abs(2*a-1)):0,a]}function bi(n,t,e){let r=t*Math.min(e,1-e),a=u=>{let d=(u+n*12)%12;return e-r*Math.max(-1,Math.min(d-3,9-d,1))};return[a(0),a(8),a(4)]}function vt(n,t,e,r){let a=gt(Ce(t)),u=gt(Ce(e)),d=a[0]-u[0];if(Math.abs(d)<1e-5)return r;let v=Bt(r);if(a[1]<.005)return[v,v,v];let E=gt(n),Y=bi((E[0]+d+1)%1,Math.max(E[1],a[1]),E[2]),j=v/Math.max(1e-4,Bt(Y));return Y.map(J=>J*j)}function bt(n,t){return"#"+vt(Ce(n),t,"#d6edff",Ce(n)).map(e=>Math.max(0,Math.min(255,Math.round(e*255))).toString(16).padStart(2,"0")).join("")}function Wt(n){let t=[],e=[],r=[];function a(x,g){let y=n.createProgram();for(let[k,C]of[[n.VERTEX_SHADER,x],[n.FRAGMENT_SHADER,g]]){let b=n.createShader(k);if(n.shaderSource(b,C.trimStart()),n.compileShader(b),!n.getShaderParameter(b,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(b));n.attachShader(y,b),n.deleteShader(b)}if(n.linkProgram(y),!n.getProgramParameter(y,n.LINK_STATUS))throw Error(n.getProgramInfoLog(y));return t.push(y),{p:y,u:new Map}}function u(x,g){return x.u.has(g)||x.u.set(g,n.getUniformLocation(x.p,g)),x.u.get(g)}let d=(x,g,y)=>n.uniform1f(u(x,g),y),v=(x,g,y)=>n.uniform3fv(u(x,g),y);function E(x,g){let y=n.createBuffer(),k=n.createVertexArray();e.push(y),r.push(k),n.bindVertexArray(k),n.bindBuffer(n.ARRAY_BUFFER,y),n.bufferData(n.ARRAY_BUFFER,x,n.DYNAMIC_DRAW);let C=g.reduce((P,U)=>P+U,0),b=0;return g.forEach((P,U)=>{n.enableVertexAttribArray(U),n.vertexAttribPointer(U,P,n.FLOAT,!1,C*4,b*4),b+=P}),n.bindVertexArray(null),{buffer:y,vao:k,count:x.length/C}}let Y=a(pi,Ft),j=a(ui,mi),J=a(gi,Ft),Z=E(new Float32Array,[3,3,4]),H=E(di(),[2]),o=E(fi(se.garlandParticles,se.garlandStreams),[4]),G="",V=null;function ee(x){let g=.45+x.ornaments/80,y=g.toFixed(3);if(y===G)return;G=y;let k=hi(Math.round(se.treeParticles*g),Math.round(se.lowerCanopyParticles*g),Math.round(se.upperCanopyParticles*g));Z.count=k.length/10,n.bindBuffer(n.ARRAY_BUFFER,Z.buffer),n.bufferData(n.ARRAY_BUFFER,k,n.DYNAMIC_DRAW)}function s({mvp:x,pixelScale:g,pixelDensity:y,time:k,stage:C,style:b,yaw:P}){ee(b);let U=Ce(b.bodyColor),q=Ce(b.light),D=vt(se.dustColor,b.bodyColor,"#d6edff",U.map((R,O)=>R*se.dustColor[O]/se.silverColor[O])),h=Ot(b.ribbonColor,"#d6edff"),f=b.ribbon?b.ribbonGlow/75*b.brightness/100*3.2:0;V={dust:D,silver:U,highlight:q};for(let R of[Y,j,J])n.useProgram(R.p),d(R,"uQuality",y);let m=k+12,z=C>=7.6?1.2:Ne(-.05,1.2,Se(4,7.6,C)),S=C>=8.9?1.1:Ne(-.02,1.1,Se(6.3,8.9,C));function A(R,O){n.useProgram(R.p),n.uniformMatrix4fv(u(R,"uMVP"),!1,x),n.uniform2f(u(R,"uViewYaw"),Math.cos(P+Math.PI/2),Math.sin(P+Math.PI/2)),d(R,"uTime",m),d(R,"uRotation",12*se.rotationSpeed),d(R,"uTreeScale",b.treeScale/100),d(R,"uPixels",g*qe/225*b.pointSize/72*b.treeScale/100),d(R,"uBrightness",b.brightness/100*2.6),d(R,"uRibbonWidth",b.ribbonWidth/70),d(R,"uShape",b.shape==="fir"?1:b.shape==="spiral"?2:0),d(R,"uGain",f);let B=O?h:[1,1,1];v(R,"uDust",O?vt(se.dustColor,b.ribbonColor,"#d6edff",se.dustColor.map((N,$)=>N*B[$])):D),v(R,"uSilver",O?se.silverColor.map((N,$)=>N*B[$]):U),v(R,"uWhite",O?se.whiteColor.map((N,$)=>N*B[$]):q),v(R,"uChampagne",se.champagneColor.map((N,$)=>N*B[$])),d(R,"uLit",S),d(R,"uTurns",b.ribbonLoops),d(R,"uLaunchLift",0)}C>3.8&&(A(Y,!1),d(Y,"uGrowth",z),v(Y,"uFestiveRed",se.festiveRed),v(Y,"uFestiveGold",se.festiveGold),n.bindVertexArray(Z.vao),n.drawArrays(n.POINTS,0,Z.count)),f>0&&S>-.02&&(A(j,!0),n.bindVertexArray(H.vao),n.drawArrays(n.TRIANGLE_STRIP,0,H.count),A(J,!0),n.bindVertexArray(o.vao),n.drawArrays(n.POINTS,0,o.count))}function l(){for(let x of t)n.deleteProgram(x);for(let x of e)n.deleteBuffer(x);for(let x of r)n.deleteVertexArray(x)}return{draw:s,update:ee,dispose:l,stats:()=>({bodyPalette:V,bodyPoints:Z.count,garlandPoints:o.count,source:"\u5723\u8BDE\u6811\u4EE3\u7801.html"})}}function Ut(n,t,e,r){let a=1;function u(o,G,V,ee,s,l={}){let x=r(),g=x.treeScale/100;if(x.shape==="fir"){let k=.91+.09*Math.cos(V*31);G*=k,ee*=k}else x.shape==="spiral"&&(G*=.76,ee*=.76);let y=n(G*qe*g,-ee*qe*g,.88+V*qe*g);return l.x=y.x,l.y=y.y,l.scale=y.scale*qe*g/225,l}function d(o,G){let V=Ie(48151),ee=document.createElement("canvas");ee.width=ee.height=384;let s=ee.getContext("2d");s.translate(192,192),s.scale(3,3);let l=33,x=Array.from({length:10},(D,h)=>{let f=-Math.PI/2+h*Math.PI/5,m=h%2===0?l:l*.43;return[m*Math.cos(f),m*Math.sin(f)]}),g=["#c2d7e4","#f2fcff","#96b3c7","#d7e6ee","#809caf","#c2d7e3","#93b0c4","#edf8ff","#afc7d7","#f3fbff"],y=["#324654","#8ba2b2","#415766","#8098a6","#344650","#718c9e","#324656","#6e889a","#496473","#78909c"],k=new Path2D;x.forEach(([D,h],f)=>{f===0?k.moveTo(D,h):k.lineTo(D,h)}),k.closePath(),s.save(),s.clip(k),x.forEach(([D,h],f)=>{let[m,z]=x[(f+1)%10],S=s.createLinearGradient(-D*.15,-h*.15,D,h);S.addColorStop(0,y[f]),S.addColorStop(.55,g[f]),S.addColorStop(.8,y[f]),S.addColorStop(1,g[f]),s.beginPath(),s.moveTo(0,0),s.lineTo(D*1.02,h*1.02),s.lineTo(m*1.02,z*1.02),s.closePath(),s.fillStyle=S,s.fill(),s.strokeStyle="rgba(182,209,228,.18)",s.lineWidth=.47,s.stroke();for(let A=1;A<=12;A++){let R=A/13;s.beginPath(),s.moveTo(D*R,h*R),s.quadraticCurveTo((D+m)*R*.43,(h+z)*R*.43,m*R,z*R),s.strokeStyle=f%2===0?"rgba(245,252,255,.22)":"rgba(20,42,59,.26)",s.lineWidth=A%3===0?.45:.25,s.stroke()}});for(let D=0;D<1430;D++){let h=(V()-.5)*2*l,f=(V()-.5)*2*l,m=V(),z=.17+V()**1.75*1.2;s.strokeStyle=m>.27?`rgba(232,247,255,${m*.59})`:"rgba(11,35,52,.34)",s.lineWidth=.37,s.beginPath(),s.moveTo(h,f),s.lineTo(h+z*.65,f-z*.6),s.stroke()}s.restore(),s.strokeStyle="rgba(227,243,252,.7)",s.lineWidth=.72,s.stroke(k),s.save(),s.scale(.89,.89),s.setLineDash([.7,1.8]),s.strokeStyle="rgba(232,250,255,.62)",s.lineWidth=.52,s.stroke(k),s.restore(),x.forEach(([D,h],f)=>{if(f%2!==0)return;let m=s.createLinearGradient(0,0,D,h);m.addColorStop(0,"rgba(226,245,255,.81)"),m.addColorStop(.5,"rgba(227,243,255,.15)"),m.addColorStop(1,"rgba(238,250,255,.67)"),s.strokeStyle=m,s.lineWidth=.7,s.beginPath(),s.moveTo(0,0),s.lineTo(D*.985,h*.985),s.stroke()});let C=document.createElement("canvas");C.width=C.height=768;let b=C.getContext("2d");b.translate(384,384),b.scale(2,2);let P=b.createRadialGradient(0,0,2,0,0,117);P.addColorStop(0,"rgba(202,241,255,.52)"),P.addColorStop(.16,"rgba(150,219,255,.30)"),P.addColorStop(.36,"rgba(91,172,245,.13)"),P.addColorStop(.64,"rgba(70,138,222,.052)"),P.addColorStop(1,"rgba(70,138,222,0)"),b.fillStyle=P,b.fillRect(-117,-117,234,234);let U=[[-.033,149,1.8,.83],[Math.PI-.033,128,1.6,.74],[-1.48,102,1.6,.78],[1.59,93,1.55,.64],[-.7,103,1.15,.69],[-2.38,106,1.27,.69],[.64,98,1,.62],[2.4,96,.97,.59],[-1.11,71,.69,.41],[2.9,85,.61,.47],[.3,86,.68,.45],[1.99,65,.69,.39]];for(let[D,h,f,m]of U){b.save(),b.rotate(D);let z=b.createLinearGradient(0,0,h,0);z.addColorStop(0,`rgba(145,205,255,${m*.36})`),z.addColorStop(.57,`rgba(101,172,249,${m*.13})`),z.addColorStop(1,"rgba(101,172,249,0)"),b.fillStyle=z,b.beginPath(),b.moveTo(0,-f*4.9),b.quadraticCurveTo(h*.37,-f*.4,h,0),b.quadraticCurveTo(h*.37,f*.4,0,f*4.9),b.closePath(),b.fill();let S=b.createLinearGradient(0,0,h,0);S.addColorStop(0,`rgba(250,255,255,${m})`),S.addColorStop(.26,`rgba(229,249,255,${m*.99})`),S.addColorStop(.58,`rgba(175,223,253,${m*.52})`),S.addColorStop(1,"rgba(148,201,248,0)"),b.fillStyle=S,b.beginPath(),b.moveTo(0,-f),b.quadraticCurveTo(h*.34,-f*.41,h,0),b.quadraticCurveTo(h*.34,f*.41,0,f),b.closePath(),b.fill(),b.restore()}let q=Array.from({length:15},()=>({angle:V()*me,distance:37+V()*50,phase:V()*me,size:.28+V()**1.8*.92}));for(let D of[ee,C]){let h=D.getContext("2d"),f=h.getImageData(0,0,D.width,D.height),m=Ot(o,"#d8f8ff");for(let z=0;z<f.data.length;z+=4)for(let S=0;S<3;S++)f.data[z+S]*=m[S];h.putImageData(f,0,0)}return function(h,f,m,z){let S=u(z,m.x,m.y,m.z),A=S.scale*m.radius*225/l,R=Se(se.phases.ribbonEnd-.1,se.phases.crown+.45,f),O=.96+.04*Math.sin(f*1.73),B=Dt((m.light-.93)*2.15);h.save(),h.translate(S.x,S.y),h.scale(A,A);let N=(.64+.42*R+.115*B)*O,$=192*N;h.globalAlpha=a*Math.min(1,(.73+.2*R+.06*B)*G/65),h.drawImage(C,-$,-$,$*2,$*2),h.fillStyle=o;for(let pe of q){let re=(.5+.5*Math.sin(pe.phase+f*1.7))**3,ge=pe.distance*N;h.globalAlpha=a*(re*(.32+.25*R)),h.beginPath(),h.arc(Math.cos(pe.angle)*ge,Math.sin(pe.angle)*ge,pe.size,0,me),h.fill()}h.save(),h.rotate(m.roll),h.scale(Math.cos(m.yaw),1),h.globalAlpha=a*.98,h.drawImage(ee,-64,-64,128,128);let le=h.createRadialGradient(0,0,0,0,0,14);le.addColorStop(0,"rgba(255,255,255,.82)"),le.addColorStop(.25,o==="#d8f8ff"?"rgba(232,253,255,.49)":o+"7d"),le.addColorStop(1,o==="#d8f8ff"?"rgba(166,218,253,0)":o+"00"),h.globalAlpha=a*(.6+.24*R+.13*B),h.fillStyle=le,h.fillRect(-14,-14,28,28),h.restore(),h.restore()}}function v(o){let G=Ie(684231),V=96,ee={highlight:"#ffcebc",light:"#ed4c53",middle:"#c12638",shade:"#52121e",edge:"#ba3745",cold:"#e5a4a3"},s={highlight:"#fff3c8",light:"#f4c565",middle:"#c78c31",shade:"#6b3e19",edge:"#dfb162",cold:"#fbe1a0"},l={highlight:"#f5faff",light:"#c9d8e4",middle:"#9eacbe",shade:"#42586b",edge:"#a7bdcb",cold:"#d6ecfa"};for(let b of Object.keys(l))l[b]=bt(l[b],o);let x={highlight:"#cfecda",light:"#66aa82",middle:"#337653",shade:"#132d22",edge:"#569271",cold:"#a8c7ad"};function g(b,P,U="round",q=s){let D=document.createElement("canvas");D.width=D.height=V;let h=D.getContext("2d"),f=48,m=58,z=new Path2D;U==="drop"?(z.moveTo(48,31),z.bezierCurveTo(34,33,26,43,27,56),z.bezierCurveTo(28,70,36,82,48,92),z.bezierCurveTo(60,82,68,70,69,56),z.bezierCurveTo(70,43,62,33,48,31),z.closePath()):z.arc(f,m,27,0,me),h.save(),h.clip(z);let S=h.createRadialGradient(39,44,3,51,60,37);S.addColorStop(0,b.highlight),S.addColorStop(P==="matte"?.19:.11,b.light),S.addColorStop(.53,b.middle),S.addColorStop(.79,b.shade),S.addColorStop(1,b.edge),h.fillStyle=S,h.fillRect(18,28,60,66);let A=h.createLinearGradient(24,49,75,64);if(A.addColorStop(0,"transparent"),A.addColorStop(.28,b.cold),A.addColorStop(.73,b.light),A.addColorStop(1,"transparent"),h.fillStyle=A,h.globalAlpha=P==="mirror"?.3:.15,h.beginPath(),h.moveTo(18,54),h.bezierCurveTo(34,60,56,55,78,47),h.lineTo(78,68),h.bezierCurveTo(54,69,36,72,18,60),h.closePath(),h.fill(),P==="etched"){h.strokeStyle=b.highlight,h.lineWidth=1.05;for(let O=-3;O<=3;O++)h.globalAlpha=.18+.1*(1-Math.abs(O)/3),h.beginPath(),h.moveTo(f+O*3,32),h.bezierCurveTo(f+O*9,49,f+O*7,73,f+O*1.7,92),h.stroke()}else if(P==="matte"){h.globalAlpha=.36;for(let O=0;O<155;O++){let B=G();h.fillStyle=B>.42?b.highlight:b.shade,h.fillRect(23+G()*50,32+G()*52,.8+B*1.25,.8+B)}}h.globalAlpha=P==="matte"?.36:.72,h.strokeStyle=b.highlight,h.lineWidth=P==="mirror"?2.7:1.7,h.lineCap="round",h.beginPath(),h.ellipse(43,55,19,16,-.81,3.22,4.74),h.stroke(),h.restore(),h.strokeStyle=b.edge,h.lineWidth=1.1,h.globalAlpha=.58,h.stroke(z),h.globalAlpha=1,h.strokeStyle=q.cold,h.lineWidth=1.65,h.beginPath(),h.ellipse(48,23,4,5.4,.12,0,me),h.stroke();let R=h.createLinearGradient(39,28,56,28);return R.addColorStop(0,q.shade),R.addColorStop(.28,q.light),R.addColorStop(.49,q.highlight),R.addColorStop(.68,q.middle),R.addColorStop(1,q.shade),h.fillStyle=R,h.beginPath(),h.roundRect(40,26,16,9,[1,1,3,3]),h.fill(),D}let y={red:[g(ee,"mirror"),g(ee,"mirror","drop")],gold:[g(s,"etched"),g(s,"etched","drop")],silver:[g(l,"matte","round",l)],spruce:[g(x,"mirror")]},C=[[.1367,5.6655,.8929,14.91,"red",0],[.1376,1.2673,.931,16.29,"gold",0],[.1368,2.3838,.9176,15.4,"silver",0],[.1367,4.5321,.9038,17.35,"gold",0],[.2165,2.9806,.9492,14.78,"gold",0],[.2194,4.031,.8519,13.28,"red",0],[.2184,5.2446,.8898,14.47,"gold",0],[.2179,1.3954,.8999,14.8,"spruce",0],[.2938,5.38,.9307,15.52,"red",0],[.3428,.5584,.8577,14.4,"silver",0],[.3126,2.3733,.9449,10.56,"red",0],[.3126,3.4287,.8784,11.16,"gold",0],[.396,.7867,.9595,10.94,"gold",0],[.4017,2.5398,.8543,14.88,"red",0],[.3978,4.9931,.8962,15.18,"gold",0],[.4282,5.3887,.9345,14.16,"red",1],[.4949,3.1841,.9594,14.73,"red",0],[.4974,3.9886,.8873,11.32,"silver",0],[.5185,.5582,.9132,10.2,"red",0],[.4963,2.6139,.9558,12.68,"gold",1],[.5985,5.0683,.8751,12.31,"gold",0],[.5905,2.453,.8805,12.46,"spruce",0],[.593,3.0236,.872,11.51,"gold",0],[.6362,1.0704,.8508,10.54,"red",0],[.6756,3.1923,.9014,9.43,"gold",0],[.7144,5.8034,.9243,10.56,"red",0],[.7622,4.268,.9496,8.69,"gold",0],[.7509,5.4865,.8849,8.28,"red",1],[.7715,2.2933,.872,9.5,"silver",0],[.8452,1.1127,.9612,10.56,"spruce",0],[.8429,2.8316,.9377,8.45,"gold",1]].map(([b,P,U,q,D,h],f)=>({height:b,angle:P,radius:Ve*(1-b)**Ye*U,diameter:q,sprite:y[D][h]??y[D][0],start:se.phases.decor+.15+.7*b+.29*G(),phase:f*2.3999632,light:.76+.18*G(),front:0,screen:{}}));return function(P,U,q){if(U<se.phases.decor)return;let D=12*se.rotationSpeed,[h,f]=q.orientation;for(let m of C){let z=m.angle+D,S=Math.cos(z),A=Math.sin(z),R=ze*m.height,O=m.radius*(1+.007*Math.sin(U*.93+R*3.1));m.front=A*h+S*f,u(q,S*O,R,A*O,16/9,m.screen)}C.sort((m,z)=>m.front-z.front);for(let m of C){let z=Se(m.start,m.start+.71,U),S=Se(-.12,.62,m.front),A=z*S*m.light;if(A<.015)continue;let{x:R,y:O,scale:B}=m.screen,N=m.diameter*B,$=N*V/54,le=Math.sin(U*1.27+m.phase)*.13+.045*Math.cos(m.angle+D);P.save(),P.globalAlpha=a*A,P.translate(R,O),P.rotate(le),P.strokeStyle="rgba(158, 193, 215, .61)",P.lineWidth=.63,P.beginPath(),P.moveTo(0,-N*.5),P.lineTo(0,1.1),P.stroke(),P.drawImage(m.sprite,-$*.5,-$*.24,$,$),P.restore()}}}function E(o){let ee=se.phases.decor,s={halo:"#e8a258",line:"#ffdda3",shadow:"#21152b",grains:["#e7a261","#ffce86","#ffe7ad","#fff6d9"]},l={halo:"#7ebceb",line:"#def8ff",shadow:"#111f3b",grains:["#86bce7","#baecff","#dcf9ff","#f4ffff"]};for(let f of["halo","line","shadow"])l[f]=bt(l[f],o);l.grains=l.grains.map(f=>bt(f,o));function x(){let f=document.createElement("canvas");f.width=f.height=280;let m=f.getContext("2d");return m.scale(2,2),m.translate(140/2,140/2),m.lineCap=m.lineJoin="round",{canvas:f,context:m}}function g(f,m,z,S,A=25){return Array.from({length:A+1},(R,O)=>{let B=O/A,N=1-B;return[0,1].map($=>f[$]*N**3+3*m[$]*N*N*B+3*z[$]*N*B*B+S[$]*B**3)})}function y(f,m,z,S,A=0,R=me){return Array.from({length:41},(O,B)=>{let N=Ne(A,R,B/40);return[f+z*Math.cos(N),m+S*Math.sin(N)]})}function k(f,m,z,S,A=1,R=1){f.save(),f.beginPath(),f.moveTo(...m[0]);for(let O=1;O<m.length;O++)f.lineTo(...m[O]);f.strokeStyle=z.shadow,f.globalAlpha=a*(.49*A),f.lineWidth=5.4,f.stroke(),f.strokeStyle=z.halo,f.globalAlpha=a*(.24*A),f.lineWidth=6.1,f.stroke(),f.strokeStyle=z.line,f.globalAlpha=a*(.86*A),f.lineWidth=2.15,f.stroke();for(let O=1;O<m.length;O++){let[B,N]=m[O-1],[$,le]=m[O],pe=Math.hypot($-B,le-N),re=Math.max(1,Math.round(pe*.37*R));for(let ge=0;ge<re;ge++){if(S()<.15)continue;let Me=(ge+S())/re,we=S()**2.6*2.65,ue=S()*me,be=Ne(B,$,Me)+Math.cos(ue)*we,ce=Ne(N,le,Me)+Math.sin(ue)*we,ye=S();f.globalAlpha=a*(A*(.4+.59*ye)),f.fillStyle=z.grains[Math.floor(S()*z.grains.length)],f.beginPath(),f.arc(be,ce,.74+ye**1.93*1.94,0,me),f.fill()}}f.restore()}function C(f,m,z,S,A,R){let O=f.createRadialGradient(m,z,0,m,z,A);O.addColorStop(0,S.grains[3]),O.addColorStop(.29,S.grains[2]),O.addColorStop(1,`${S.halo}00`),f.save(),f.globalAlpha=a*R,f.fillStyle=O,f.fillRect(m-A,z-A,A*2,A*2),f.restore()}function b(f,m){let{canvas:z,context:S}=x(),A=Ie(m),R=g([-7,-42],[-34,-43],[-23,3],[-f,28]),O=R.map(([B,N])=>[-B,N]);k(S,R,s,A,.99),k(S,O,s,A,.72),k(S,y(0,-49,5.4,6.8),s,A,.85),k(S,g([-8,-41],[-5,-44],[5,-44],[8,-41],9),s,A,.78);for(let B of[-.59,-.25,.18,.59]){let N=g([B*11,-39],[B*38,-33],[B*27,10],[B*f,25]);k(S,N,s,A,B<0?.51:.36,.64)}return k(S,y(0,29.5,f,8.8,Math.PI,me),s,A,.61),k(S,y(0,29.5,f,9.7,0,Math.PI),s,A,1),k(S,y(0,24.4,f-5,7.1,.14,Math.PI-.14),s,A,.48),k(S,[[0,26],[1.9,42]],s,A,.64),k(S,y(1.9,44.4,4.5,4.7),s,A,.66),C(S,1.4,43.5,s,5.1,.82),C(S,-f+7,34,s,5,.73),C(S,-17,-36,s,4.4,.67),{canvas:z,span:f*2+3,attachY:140/2-55}}function P(f,m,z){let{canvas:S,context:A}=x(),R=Ie(z),O=12+m*4,B=Array.from({length:7},(N,$)=>{let le=$*Math.PI/3;return[Math.sin(le)*O,-Math.cos(le)*O]});k(A,B,l,R,.85);for(let N=0;N<6;N++){let $=N*Math.PI/3,le=Math.cos($),pe=Math.sin($),re=(ue,be)=>[ue*le-be*pe,ue*pe+be*le],ge=.72+.24*R();k(A,[re(0,-O),re(0,-f+9)],l,R,ge);for(let ue of[-1,1]){let be=24+m*3;k(A,[re(0,-be),re(ue*(9+m*4),-be-9),re(ue*(14+m),-be-10)],l,R,ge*.81),k(A,[re(0,-f+17),re(ue*(8.8-m),-f+9),re(ue*(11.8-m),-f+7)],l,R,ge*.69)}k(A,[re(0,-f+11),re(4,-f+4),re(0,-f-1),re(-4,-f+4),re(0,-f+11)],l,R,ge*.82);let[Me,we]=re(0,-f+1.3);C(A,Me,we,l,4.8+1.8*R(),.65+.3*R())}return{canvas:S,span:2*(f+3),attachY:140/2-f}}let U=[b(39,78253),b(43,64758),b(46,88151)],q=[P(51,.18,97240),P(54,.66,81852),P(56,1.1,22716)],h=[{h:.475,angle:.12,shell:.91,diameter:28,onset:.02,bell:!0,art:U[1]},{h:.681,angle:2.2,shell:.9,diameter:25.6,onset:.3,bell:!0,art:U[0]},{h:.339,angle:4.3,shell:.93,diameter:30.3,onset:.56,bell:!0,art:U[2]},{h:.827,angle:-.19,shell:.96,diameter:23.7,onset:.37,bell:!0,art:U[0]},{h:.577,angle:-.41,shell:.94,diameter:28,onset:.62,bell:!0,art:U[1]},{h:.371,angle:-.33,shell:.87,diameter:32.6,onset:.24,bell:!1,art:q[0]},{h:.574,angle:1.49,shell:.96,diameter:28.8,onset:.43,bell:!1,art:q[2]},{h:.763,angle:3.11,shell:.92,diameter:26.2,onset:.7,bell:!1,art:q[0]},{h:.521,angle:4.88,shell:.91,diameter:30.6,onset:.84,bell:!1,art:q[1]},{h:.71,angle:.36,shell:.9,diameter:26.8,onset:.53,bell:!1,art:q[2]},{h:.424,angle:1.72,shell:.94,diameter:31.1,onset:.68,bell:!1,art:q[0]},{h:.632,angle:4.05,shell:.96,diameter:28.5,onset:.77,bell:!1,art:q[1]},{h:.329,angle:1.24,shell:.93,diameter:29.2,onset:.23,bell:!0,art:U[1]},{h:.756,angle:1.49,shell:.93,diameter:25,onset:.51,bell:!0,art:U[0]},{h:.414,angle:3.58,shell:.9,diameter:27.5,onset:.72,bell:!0,art:U[2]},{h:.303,angle:.11,shell:.91,diameter:31.9,onset:.18,bell:!1,art:q[1]},{h:.502,angle:1.61,shell:.94,diameter:30,onset:.56,bell:!1,art:q[2]},{h:.635,angle:.19,shell:.91,diameter:28.8,onset:.35,bell:!1,art:q[0]},{h:.805,angle:.6,shell:.94,diameter:26.1,onset:.76,bell:!1,art:q[1]},{h:.69,angle:5.2,shell:.93,diameter:29.5,onset:.66,bell:!1,art:q[2]}].map((f,m)=>({...f,radius:Ve*(1-f.h)**Ye*f.shell,phase:m*2.3999632+.72,point:{}}));return function(m,z,S){if(z<ee)return;let A=12*se.rotationSpeed,[R,O]=S.orientation;for(let B of h){let N=B.angle+A,$=Math.cos(N),le=Math.sin(N),pe=ze*B.h,re=B.radius*(1+.007*Math.sin(z*.93+pe*3.1));B.front=le*R+$*O,u(S,$*re,pe,le*re,16/9,B.point)}h.sort((B,N)=>B.front-N.front);for(let B of h){let N=z-ee-B.onset;if(N<=0)continue;let $=Se(0,.57,N),le=Se(-.46,.39,B.front),pe=.96+.04*Math.sin(z*1.24+B.phase),re=$*(.14+.86*le)*pe,{x:ge,y:Me,scale:we}=B.point,ue=B.diameter*we*(.98+.09*$),be=ue/B.art.span,ce=140*be,ye=ue*(B.bell?.23:.2),Fe=(.132+.044*(1-$))*Math.sin(z*1.61+B.phase)+.028*Math.cos(z*2.14-B.phase);m.save(),m.globalAlpha=a*re,m.translate(ge,Me),m.rotate(Fe),m.lineWidth=.62,m.strokeStyle=B.bell?"rgba(245,218,161,.52)":"rgba(179,227,244,.52)",m.beginPath(),m.moveTo(0,-.6),m.lineTo(0,ye+.5),m.stroke(),m.scale((B.bell?.91:.8)+.14*le,1),m.drawImage(B.art.canvas,-ce/2,ye-B.art.attachY*be,ce,ce);let Re=Math.max(0,Math.sin(z*1.01+B.phase+.39))**6;m.globalAlpha=a*(re*Re*.73),m.fillStyle=B.bell?"#fff0c3":"#effdff",m.beginPath(),m.arc(-ue*.18,ye+ue*(B.bell?.46:.29),.7+.24*we,0,me),m.fill(),m.restore()}}}let Y,j,J="",Z,H="";return function(G,V,ee){let s=r();if(s.treeModel!=="spruce")return;s.bodyColor!==J&&(J=s.bodyColor,Y=v(J),j=E(J));let l={orientation:[Math.cos(e().yaw+Math.PI/2),Math.sin(e().yaw+Math.PI/2)]};if(ee>7.6&&(G.save(),a=Se(7.6,8.7,ee),Y(G,V+12,l),j(G,V+12,l),G.restore()),s.topper==="star"&&ee>8.2){let x=s.topperColor+":"+s.topperGlow;x!==H&&(H=x,Z=d(s.topperColor,s.topperGlow)),G.save(),a=Se(8.2,9.4,ee),Z(G,V+12,{x:0,y:ze,z:0,radius:.12*s.topperSize/75,light:1,roll:0,yaw:Math.sin(V*.33)*.1},l),G.restore()}}}var vi={PARTICLE_VS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform mat4 u_mvp;\r
uniform float u_time;
uniform float u_stage;
uniform float u_particle_time,u_galaxy_time,u_wind_offset,u_particle_depth,u_snow_view_angle;uniform float u_tree_scale,u_sample_scale;\r
uniform float u_pixel_scale;\r
in vec3 in_pos;\r
in vec3 in_color;\r
in float in_size;\r
in float in_phase;\r
in float in_kind;\r
in float in_speed;\r
out vec3 v_color;\r
out float v_phase;\r
out float v_speed;\r
flat out int v_kind;\r
void main() {\r
    int kind = int(in_kind + 0.5);\r
    float effectTime=(kind==4||kind==5||kind==12||kind==14)?u_particle_time:(kind==0||kind==6||kind==7||kind==13)?u_galaxy_time:u_time;
    vec3 p = in_pos;
    if(kind>=15&&kind<=17){
      p.z=mod(in_pos.z-u_particle_time*in_speed+47.,40.)-7.;
      p.y=mix(5.,in_pos.y,u_particle_depth);
      p.x+=sin(u_particle_time*.39+in_phase)*.40+u_wind_offset*(.65+fract(in_phase)*.55);
      p.x=mod(p.x+45.,90.)-45.;
      p.xy=mat2(cos(u_snow_view_angle),sin(u_snow_view_angle),-sin(u_snow_view_angle),cos(u_snow_view_angle))*p.xy;
      vec4 snowClip=u_mvp*vec4(p,1.);gl_Position=snowClip;
      float snowSize=in_size*u_pixel_scale/max(snowClip.w,.1);
      gl_PointSize=clamp(snowSize,(kind==15?1.1:kind==16?1.8:4.)*u_sample_scale,(kind==17?52.:24.)*u_sample_scale);
      v_color=in_color*smoothstep(2.9,4.,u_stage);v_phase=in_phase;v_speed=in_speed;v_kind=kind;return;
    }
    if(kind==18){
      float a=u_galaxy_time*.014;p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;
      p.xy+=.025*vec2(sin(u_galaxy_time*.31+in_phase),cos(u_galaxy_time*.26+in_phase));
      vec4 groundClip=u_mvp*vec4(p,1.);gl_Position=groundClip;
      gl_PointSize=clamp(in_size*u_pixel_scale/max(groundClip.w,.1),1.2*u_sample_scale,12.*u_sample_scale);
      v_color=in_color*smoothstep(2.9,4.,u_stage);v_phase=in_phase;v_speed=in_speed;v_kind=kind;return;
    }\r
    if (kind == 5 || kind == 12) {\r
        p.z = mod(in_pos.z - effectTime * in_speed + 38.0, 29.0) - 4.0;\r
        p.x += sin(effectTime * 0.39 + in_phase) * 0.85;\r
        p.y += cos(effectTime * 0.28 + in_phase * 0.81) * 0.48;\r
    } else if (kind == 1 || kind == 2 || kind == 3 || kind == 7 || kind == 8 || kind == 10 || kind == 11) {\r
        float a = p.z<.40?u_galaxy_time*.014:effectTime*.065;\r
        p.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xy;\r
        float taper = clamp((9.50 - p.z) / 2.5, 0.0, 1.0);\r
        p.xy += 0.012 * taper * vec2(sin(effectTime * 1.2 + in_phase),\r
                                     cos(effectTime * 1.1 + in_phase));\r
    } else if (kind == 0 || kind == 13 || kind == 14) {\r
        float a = u_galaxy_time * 0.014;\r
        p.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xy;\r
        if (kind == 14) {\r
            p.z += .13*sin(effectTime*in_speed+in_phase);\r
            p.xy += .18*vec2(sin(effectTime*.19+in_phase),cos(effectTime*.17+in_phase));\r
        }\r
    }\r
    if(kind==4||kind==5||kind==12||kind==14){p.x+=u_wind_offset*(.65+fract(in_phase)*.55);p.y=mix(5.,p.y,u_particle_depth);p.xy=mat2(cos(u_snow_view_angle),sin(u_snow_view_angle),-sin(u_snow_view_angle),cos(u_snow_view_angle))*p.xy;}
    bool treePart=kind==1||kind==2||kind==3||kind==8||kind==11||(kind==10&&p.z>.5);
    float assembly=smoothstep(4.0+fract(in_phase)*.3,7.15+fract(in_phase)*.3,u_stage);
    if(treePart&&assembly<1.){float a=in_phase*5.+effectTime*.25;float r=4.+fract(in_phase*13.)*5.;p=mix(vec3(cos(a)*r,sin(a)*r,4.5+sin(in_phase)*.3),p,assembly);}
    if(treePart||kind==9){p.xy*=u_tree_scale;p.z=.88+(p.z-.88)*u_tree_scale;}
    vec4 clip = u_mvp * vec4(p, 1.0);\r
    gl_Position = clip;\r
    float sz = in_size * u_pixel_scale / max(clip.w, 0.1);if(treePart||kind==9)sz*=u_tree_scale;\r
    if (kind == 6) sz *= 1.0 + 0.11 * sin(effectTime * 3.4 + in_phase);\r
    if (kind == 0) sz *= 1.36;\r
    if (kind == 13) sz *= 1.15;\r
    if (kind == 1) sz *= 1.12;\r
    if (kind == 5) sz *= 1.25;\r
    // Reserve halo space around the star; its physical silhouette stays fixed.\r
    if (kind == 9) sz *= 1.6;\r
    float max_size = (kind == 9) ? 153.6 : ((kind == 6) ? 96.0 : ((kind == 12) ? 52.0 : ((kind == 5) ? 16.0 : ((kind == 13) ? 10.0 : ((kind == 11 || kind == 10) ? 24.0 : ((kind == 4 || kind == 7) ? 9.0 : 12.0))))));\r
    gl_PointSize = clamp(sz, 1.5*u_sample_scale, max_size*u_sample_scale);\r
    v_color = in_color;
    if(treePart)v_color*=smoothstep(3.2,4.2,u_stage);
    else if(kind!=9)v_color*=smoothstep(2.9,4.,u_stage);\r
    // Compare radial depth with the cone axis using the existing MVP.\r
    // The front glitters strongly; the far side remains softly visible.\r
    float axis_w = (u_mvp * vec4(0.0,0.0,p.z,1.0)).w;\r
    float facing = clamp((axis_w-clip.w)/max(length(p.xy),.05),-1.0,1.0);\r
    if (kind == 1 || kind == 2 || kind == 8) {\r
        v_color *= .48+.52*smoothstep(-.65,.65,facing);\r
    } else if (kind == 3 || kind == 11) {\r
        v_color *= .78+.22*smoothstep(-.65,.65,facing);\r
    }\r
    v_phase = in_phase;\r
    v_speed = in_speed;\r
    v_kind = kind;\r
}\r
\r
`,PARTICLE_FS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform float u_time;
uniform float u_particle_time,u_galaxy_time;
uniform float u_stage,u_topper,u_topglow;uniform vec3 u_top_tint;\r
uniform float u_density_normalizer;\r
in vec3 v_color;\r
in float v_phase;\r
in float v_speed;\r
flat in int v_kind;\r
out vec4 frag;\r
// Unit five-point star: outer radius 0.83, inner/outer ratio 0.46.\r
// p uses an upward-positive Y coordinate. There is one point at the top.\r
float star5_sdf(vec2 p) {\r
    const vec2 v[10] = vec2[10](\r
        vec2(0.0, 1.0),\r
        vec2(0.27038122, 0.37214782),\r
        vec2(0.95105652, 0.30901699),\r
        vec2(0.43748599, -0.14214782),\r
        vec2(0.58778525, -0.80901699),\r
        vec2(0.0, -0.46),\r
        vec2(-0.58778525, -0.80901699),\r
        vec2(-0.43748599, -0.14214782),\r
        vec2(-0.95105652, 0.30901699),\r
        vec2(-0.27038122, 0.37214782)\r
    );\r
    p /= 0.83;\r
    float d2 = 100.0;\r
    bool inside = false;\r
    for (int i = 0; i < 10; ++i) {\r
        vec2 a = v[i];\r
        vec2 b = v[(i+1)%10];\r
        vec2 e = b-a;\r
        vec2 w = p-a;\r
        vec2 nearest = w-e*clamp(dot(w,e)/dot(e,e),0.0,1.0);\r
        d2 = min(d2,dot(nearest,nearest));\r
        if ((a.y > p.y) != (b.y > p.y)) {\r
            float crossing_x = a.x+(p.y-a.y)*(b.x-a.x)/(b.y-a.y);\r
            if (p.x < crossing_x) inside = !inside;\r
        }\r
    }\r
    return 0.83*sqrt(d2)*(inside ? -1.0 : 1.0);\r
}\r
\r
vec3 star5_emission(vec2 point_coord, float time) {\r
    // OpenGL's default point-coordinate origin is upper-left.\r
    vec2 p = vec2(point_coord.x,-point_coord.y)*1.6;\r
    float sd = star5_sdf(p);\r
    // Round the very sharp polygon corners by 0.006 sprite units.\r
    sd -= 0.006;\r
    float aa = max(fwidth(sd),0.006);\r
    float coverage = 1.0-smoothstep(-aa,aa,sd);\r
    float center = exp(-dot(p,p)*6.0);\r
    vec3 champagne = vec3(3.55,2.26,0.75);\r
    vec3 warm_white = vec3(9.5,8.6,6.8);\r
    vec3 body = mix(champagne,warm_white,center)*coverage;\r
    // Smooth outline haze, no random cloud and no extra four-ray cross.\r
    float halo = exp(-max(sd,0.0)*7.0)*(1.0-coverage)*0.32;\r
    vec3 glow = vec3(1.25,0.88,0.42)*halo;\r
    glow += vec3(1.0,.87,.55)*.12*exp(-dot(p,p)*3.0)*(1.0-coverage);\r
    glow *= 1.0-smoothstep(1.30,1.60,length(p));\r
    float pulse = 0.96+0.04*sin(time*1.7);\r
    return (body+glow)*pulse;\r
}\r
\r
void main() {
    float effectTime=(v_kind==4||v_kind==5||v_kind==12||v_kind==14)?u_particle_time:(v_kind==0||v_kind==6||v_kind==7||v_kind==13)?u_galaxy_time:u_time;\r
    vec2 p = gl_PointCoord*2.0-1.0;\r
    float rr = dot(p,p);
    if(v_kind>=15){
      if(rr>1.)discard;
      float flake;
      if(v_kind==18)flake=.72*exp(-rr*9.)+.015*exp(-rr*3.);
      else if(v_kind==15)flake=exp(-rr*7.5)*(1.-smoothstep(.65,1.,rr));
      else if(v_kind==17)flake=exp(-rr*3.1)*(1.-smoothstep(.62,1.,rr))*.42;
      else{
        float a=v_phase+u_particle_time*(.12+v_speed*.08);
        vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
        flake=.68*exp(-dot(q*vec2(.95,1.18),q*vec2(.95,1.18))*8.);
        flake+=.32*exp(-dot(q-vec2(.22,.08),q-vec2(.22,.08))*20.);
        flake+=.27*exp(-dot(q+vec2(.13,.20),q+vec2(.13,.20))*24.);
        flake*=1.-smoothstep(.65,1.,rr);
      }
      // Diffuse snow has stable brightness: no sparkle pulse or star rays.
      frag=vec4(v_color*flake,1.);return;
    }\r
    // Compute star derivatives over the full sprite before any circular cut.\r
    if (v_kind == 9) {\r
        vec3 emitted=star5_emission(p,effectTime);
        if(u_topper>1.5){vec2 q=vec2(p.x,-p.y)*1.55;q.y+=.17;float a=dot(q,q)-.72;float f=a*a*a-q.x*q.x*q.y*q.y*q.y;float aa=max(fwidth(f),.006);float cover=1.-smoothstep(-aa,aa,f);float center=exp(-dot(q,q)*3.);emitted=mix(vec3(3.55,2.26,.75),vec3(9.5,8.6,6.8),center)*cover+vec3(.3,.2,.12)*exp(-abs(f)*7.);}
        emitted*=u_top_tint*mix(.35,1.,u_topglow)*smoothstep(8.2,9.4,u_stage)*step(.5,u_topper);
        frag = vec4(emitted,1.0);\r
        return;\r
    }\r
    if (rr > 1.0) discard;\r
    float glow = 0.0;\r
    if (v_kind == 0) {\r
        glow = .68*exp(-rr*15.0)+.012*exp(-rr*3.0);\r
    } else if (v_kind == 1) {\r
        glow = .90*exp(-rr*14.0)+.035*exp(-rr*3.0);\r
    } else if (v_kind == 2) {\r
        glow = 1.10*exp(-rr*18.0)+.020*exp(-rr*3.0);\r
    } else if (v_kind == 3) {\r
        glow = .85*exp(-rr*13.0)+.020*exp(-rr*2.5);\r
    } else if (v_kind == 4) {\r
        glow = .90*exp(-rr*12.0)+.018*exp(-rr*3.0);\r
    } else if (v_kind == 5) {\r
        float a = v_phase*1.9;\r
        vec2 q = mat2(cos(a),-sin(a),sin(a),cos(a))*p;\r
        float diamond = 1.0-smoothstep(.32,.63,abs(q.x)+.80*abs(q.y));\r
        float shape = fract(v_phase*3.34)>.82 ? diamond : exp(-rr*9.0);\r
        glow = .60*exp(-rr*10.0)+.18*shape;\r
    } else if (v_kind == 6) {\r
        glow = .95*exp(-rr*7.0)+.025*exp(-rr*2.0);\r
    } else if (v_kind == 7) {\r
        float cross = exp(-abs(p.x)*24.0)*exp(-abs(p.y)*2.8)\r
                    + exp(-abs(p.y)*24.0)*exp(-abs(p.x)*2.8);\r
        glow = 1.15*exp(-rr*25.0)+.075*cross;\r
    } else if (v_kind == 8) {\r
        glow = .70*exp(-rr*12.0)+.045*exp(-rr*2.8);\r
    } else if (v_kind == 10) {\r
        float rays = exp(-abs(p.x)*30.0)*exp(-abs(p.y)*2.4)\r
                   + exp(-abs(p.y)*30.0)*exp(-abs(p.x)*2.4);\r
        glow = .90*exp(-rr*35.0)+.20*rays;\r
    } else if (v_kind == 11) {\r
        glow = .95*exp(-rr*9.0)+.07*exp(-rr*2.7);\r
    } else if (v_kind == 12) {\r
        glow = .25*(1.0-smoothstep(.55,1.0,sqrt(rr)))+.18*exp(-rr*3.0);\r
    } else if (v_kind == 13) {\r
        glow = .95*exp(-rr*12.0)+.012*exp(-rr*2.5);\r
    } else if (v_kind == 14) {\r
        glow = .90*exp(-rr*12.0)+.015*exp(-rr*3.0);\r
    }\r
    float pulse = .84+.16*sin(effectTime*(1.5+v_speed)+v_phase*7.2);\r
    if (v_kind == 4) {\r
        pulse = .70+.30*pow(.5+.5*sin(effectTime*2.3+v_phase*6.8),3.0);\r
    } else if (v_kind == 10) {\r
        pulse = .35+.65*pow(.5+.5*sin(effectTime*(1.4+v_speed)+v_phase),5.0);\r
    } else if (v_kind == 11) {\r
        pulse = .80+.20*sin(effectTime*(1.1+v_speed)+v_phase);\r
    } else if (v_kind == 6 || v_kind == 12) {\r
        pulse = .95+.05*sin(effectTime*1.3+v_phase);\r
    }\r
    float gain = .46;\r
    if      (v_kind == 1) gain = .31;\r
    else if (v_kind == 2) gain = .36;\r
    else if (v_kind == 3) gain = .40;\r
    else if (v_kind == 4) gain = 1.05;\r
    else if (v_kind == 5) gain = .58;\r
    else if (v_kind == 6) gain = .75;\r
    else if (v_kind == 7) gain = .85;\r
    else if (v_kind == 8) gain = .30;\r
    else if (v_kind == 10) gain = 1.10;\r
    else if (v_kind == 11) gain = .78;\r
    else if (v_kind == 12) gain = .45;\r
    else if (v_kind == 13) gain = .70;\r
    else if (v_kind == 14) gain = .75;\r
    vec3 emission = v_color*glow;\r
    if (v_kind == 11) {\r
        emission += vec3(1.0,.94,.95)*.50*exp(-rr*40.0);\r
    }\r
    float normalization = v_kind == 6 ? 1.0 : u_density_normalizer;\r
    frag = vec4(emission*pulse*gain*normalization,1.0);\r
}\r
\r
`,RIBBON_VS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform mat4 u_mvp;\r
uniform float u_time;uniform float u_tree_scale;\r
in vec3 in_pos;\r
in vec3 in_color;\r
in float in_edge;\r
in float in_progress;\r
out vec3 v_color;\r
out float v_edge, v_progress;\r
void main() {\r
    vec3 p = in_pos;\r
    float a = u_time * 0.065;\r
    p.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xy;\r
    p.xy*=u_tree_scale;p.z=.88+(p.z-.88)*u_tree_scale;
    vec4 clip = u_mvp * vec4(p, 1.0);\r
    gl_Position = clip;\r
    v_edge = in_edge;\r
    float axis_w = (u_mvp * vec4(0.0,0.0,p.z,1.0)).w;\r
    float facing = clamp((axis_w-clip.w)/max(length(p.xy),.05),-1.0,1.0);\r
    v_color = in_color*(.48+.52*smoothstep(-.65,.65,facing));\r
    v_progress = in_progress;\r
}\r
\r
`,RIBBON_FS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform float u_time;
uniform float u_stage,u_ribbon_gain;uniform vec3 u_ribbon_tint;\r
in vec3 v_color;\r
in float v_edge, v_progress;\r
out vec4 frag;\r
void main() {\r
    float center = pow(max(0.0, 1.0 - abs(v_edge)), .80);\r
    float shimmer = .84 + .16 * sin(v_progress * 200.0 - u_time * 1.6);\r
    float envelope = smoothstep(0.0, .018, v_progress) *\r
                     (1.0 - smoothstep(.97, 1.0, v_progress));\r
    float intensity = .045 * center * shimmer * envelope;\r
    float reveal=u_stage>=8.9?1.0:smoothstep(v_progress-.01,v_progress+.01,smoothstep(6.3,8.9,u_stage));
    intensity*=u_ribbon_gain*reveal;
    frag = vec4(v_color * u_ribbon_tint * intensity, intensity);\r
}\r
\r
`,QUAD_VS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
layout(location=0) in vec2 in_position;\r
out vec2 v_uv;\r
void main() {\r
    v_uv = in_position * 0.5 + 0.5;\r
    gl_Position = vec4(in_position, 0.0, 1.0);\r
}\r
\r
`,EXTRACT_FS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform sampler2D u_scene;\r
uniform float u_threshold;\r
in vec2 v_uv;\r
out vec4 frag;\r
void main() {\r
    vec3 c = texture(u_scene, v_uv).rgb;\r
    frag = vec4(max(c - vec3(u_threshold), vec3(0.0)), 1.0);\r
}\r
\r
`,BLUR_FS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform sampler2D u_tex;\r
uniform vec2 u_step;\r
in vec2 v_uv;\r
out vec4 frag;\r
void main() {\r
    vec3 c = texture(u_tex, v_uv).rgb * 0.2270270;\r
    c += texture(u_tex, v_uv + u_step * 1.3846154).rgb * 0.3162162;\r
    c += texture(u_tex, v_uv - u_step * 1.3846154).rgb * 0.3162162;\r
    c += texture(u_tex, v_uv + u_step * 3.2307692).rgb * 0.0702703;\r
    c += texture(u_tex, v_uv - u_step * 3.2307692).rgb * 0.0702703;\r
    frag = vec4(c, 1.0);\r
}\r
\r
`,COMPOSITE_FS:`#version 300 es\r
precision highp float;\r
precision highp int;\r
uniform sampler2D u_scene;\r
uniform sampler2D u_bloom;\r
uniform vec3 u_background,u_haze_tint;uniform float u_haze_strength;
uniform float u_bloom_strength;\r
uniform float u_exposure;\r
uniform float u_aspect;\r
in vec2 v_uv;\r
out vec4 frag;\r
void main() {\r
    vec3 hdr = texture(u_scene, v_uv).rgb\r
             + texture(u_bloom, v_uv).rgb * u_bloom_strength;\r
    vec3 color = vec3(1.0) - exp(-max(hdr, vec3(0.0)) * u_exposure);\r
    color = pow(color, vec3(1.05));\r
    vec2 uv = (v_uv - 0.5) * vec2(u_aspect, 1.0);\r
    vec3 sky = vec3(0.006, 0.004, 0.006)\r
             + vec3(0.013, 0.007, 0.004) * exp(-dot(uv, uv) * 1.3)*u_haze_tint*u_haze_strength;
    sky+=u_background-vec3(4./255.,3./255.,6./255.);\r
    vec2 floor_cloud = uv - vec2(0.0, -0.34);\r
    float haze = exp(-((floor_cloud.x*floor_cloud.x)/.21 +\r
                       (floor_cloud.y*floor_cloud.y)/.045));\r
    sky += vec3(.028,.015,.007) * haze*u_haze_tint*u_haze_strength;\r
    float vig = 1.0 - 0.25 * smoothstep(0.28, 1.32, length(uv));\r
    frag = vec4((color + sky) * vig, 1.0);\r
}\r
\r
`};function yt(n,t){let e={...t},r,a=.9,u,d,v=12,E=0,Y=0,j=0,J={textContent:""},Z=new Map,H=c=>(Z.has(c)||Z.set(c,{textContent:vi[c]||"",value:"",setAttribute(){}}),Z.get(c)),o,G,V,ee,s,l,x,g,y,k,C,b,P,U=0,q=0,D,h,f,m=!1,z="medium",S=0,A=0,R=-Math.PI/2,O=.43,B=23,N=0,$=!0,le=0,pe=!0,re=new Map,ge=0,Me=.44,we=.9,ue=0,be={champagne:[[2.25,1.78,.93],[1.62,1.26,.63],[2.55,2.14,1.3]],pink:[[2.14,1.28,1.75],[1.72,.96,1.49]]},ce=Math.PI*2,ye=9.5,Fe=3.72,Re=.88,He=4.85,Be=matchMedia("(pointer:coarse)").matches||matchMedia("(max-width:767px)").matches,De=()=>matchMedia("(max-width:767px)").matches&&n.clientHeight>n.clientWidth*1.1,kt=()=>De()?23:31.45;B=kt();let Si=De();z="medium",H("quality").value=z,H("hint").textContent=Be?"\u5355\u6307\u65CB\u8F6C \xB7 \u53CC\u6307\u7F29\u653E \xB7 \u70B9\u51FB\u4E0A\u65B9\u6309\u94AE\u4FDD\u5B58\u56FE\u7247":"\u62D6\u52A8\u65CB\u8F6C \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 \u7A7A\u683C\u6682\u505C \xB7 S \u4FDD\u5B58\u622A\u56FE",H("toggle").textContent=$?"\u275A\u275A":"\u25B6",H("toggle").setAttribute("aria-label",$?"\u6682\u505C\u81EA\u52A8\u65CB\u8F6C":"\u7EE7\u7EED\u81EA\u52A8\u65CB\u8F6C");function Nt(c){error.style.display="flex",errorText.textContent=c,console.error(c)}let lt=(c,i,p)=>Math.max(i,Math.min(p,c)),Ti=(c,i,p)=>c+(i-c)*p,_e=c=>(c=lt(c,0,1),c*c*(3-2*c));class St{constructor(i=2026){this.s=i|0,this.s||(this.s=1)}rand(){let i=this.s;return i^=i<<13,i^=i>>>17,i^=i<<5,this.s=i,(i>>>0)/4294967296}between(i,p){return i+(p-i)*this.rand()}int(i){return Math.floor(this.rand()*i)}gauss(){return Math.sqrt(-2*Math.log(Math.max(1e-9,this.rand())))*Math.cos(ce*this.rand())}normal(i,p){return i+p*this.gauss()}pick(i,p){let M;if(p){let F=this.rand(),K=0;M=i.length-1;for(let Q=0;Q<p.length;Q++)if(K+=p[Q],F<K){M=Q;break}}else M=this.int(i.length);let L=this.between(.85,1.15);return i[M].map(F=>F*L)}}function xe(c,i=0){let p=Math.max(0,1-c);return[Fe*Math.pow(p,.9),ce*He*c+.35+i,Re+(ye-Re)*c]}function Le(c){let i=Math.max(0,1-c);return Math.min((.32+.095*Math.pow(Math.sin(c*ce*2.4+.6),2))*Math.sqrt(i),.72*(ye-Re)/.9*i)}let Ee=1600,Te=new Float64Array(Ee+1),Ht=0;function ct(){let c=xe(0),i=[c[0]*Math.cos(c[1]),c[0]*Math.sin(c[1]),c[2]],p=0;Te[0]=0;for(let M=1;M<=Ee;M++){let[L,F,K]=xe(M/Ee),Q=[L*Math.cos(F),L*Math.sin(F),K];p+=Math.hypot(Q[0]-i[0],Q[1]-i[1],Q[2]-i[2]),Te[M]=p,i=Q}Ht=p}ct();function Xe(c,i=0,p=1){let M=Math.max(0,Math.floor(i*Ee)),L=Math.min(Ee,Math.ceil(p*Ee)),F=c.between(Te[M],Te[L]);for(;M+1<L;){let K=M+L>>1;Te[K]<F?M=K:L=K}return lt((M+(F-Te[M])/Math.max(1e-9,Te[L]-Te[M]))/Ee,i,p)}function ht(c,i){let p=_e((i-.78)/.17);return[c[0]*(1+.18*p),c[1]*(1-.035*p),c[2]*(1-.62*p)]}function Tt(c){let i=new St(2026),p=new St(8202026),M=[];function L(w,_,T,W,I,X,ne=0){M.push(w,_,T,W[0],W[1],W[2],I,i.between(0,ce),X,ne)}function F(w){return Math.round(w*c)}let K=[2,2.7,3.5,4.4,5.4,6.5,7.7,9,10.4,11.9,13.5,15.3],Q=K.map(w=>Math.pow(w,.8)),ae=Q.reduce((w,_)=>w+_,0);function oe(){let w=i.rand()*ae;for(let _=0;_<K.length;_++)if(w-=Q[_],w<=0)return _;return K.length-1}for(let w=0;w<F(84e3);w++){let _=oe(),T=K[_],W=i.between(0,ce),I=T+.075*Math.sin(3*W+T*.8)+.04*Math.sin(7*W-T)+i.normal(0,.1+.007*T),X=_%4===2?i.pick(be.pink):i.pick(be.champagne,[.42,.3,.28]),ne=.3+.7*Math.pow(.5+.5*Math.sin(W*3+T*.76),.65),te=lt((T-1)/4.3,.18,1),ie=ne*te*i.between(.4,1.1);X=X.map(ve=>ve*ie);let fe=_e((I-10.5)/6.5);X=X.map(ve=>ve*(1-fe)),I+=.1*Math.pow(Math.max(0,I-10),2),L(I*Math.cos(W),I*Math.sin(W),i.normal(.02,.035),X,i.between(.05,.104),0)}for(let w=0;w<F(65e3);w++){let _=Math.sqrt(i.between(4,275.56000000000006)),T=i.between(0,ce),W=i.pick([[1.48,1.17,.62],[1.9,1.49,.82],[1.65,.91,1.38]],[.4,.33,.27]).map(X=>X*i.between(.16,.62)),I=_e((_-10.5)/6.5);W=W.map(X=>X*(1-I)),_+=.1*Math.pow(Math.max(0,_-10),2),L(_*Math.cos(T),_*Math.sin(T),i.normal(.01,.05),W,i.between(.044,.096),0)}for(let w=0;w<F(3e4);w++){let _=i.int(4),T=i.between(2.5,16),W=_*Math.PI/2+T*.33+i.normal(0,.1),I=_===1?i.pick([[2.15,1.17,1.69],[1.85,1.13,1.63]]):i.pick([[2.1,1.68,.85],[2.55,2.08,1.16]]),X=i.between(.18,.68)*(1-_e((T-10.5)/6.5));I=I.map(ne=>ne*X),T+=.1*Math.pow(Math.max(0,T-10),2),L(T*Math.cos(W),T*Math.sin(W),i.normal(.04,.035),I,i.between(.05,.102),0)}for(let w=0;w<F(5e3);w++){let _=Math.sqrt(i.between(6.25,256)),T=i.between(0,ce),W=i.pick([[3.65,2.95,1.65],[3.45,2.72,1.15],[3.65,2.12,2.83]],[.45,.29,.26]),I=1-_e((_-10.5)/6.5);W=W.map(X=>X*I),_+=.1*Math.pow(Math.max(0,_-10),2),L(_*Math.cos(T),_*Math.sin(T),i.between(.03,.12),W,i.between(.094,.21),7)}for(let w=0;w<F(950);w++){let _=Math.abs(i.normal(.2,.11)),T=i.between(0,ce);L(_*Math.cos(T),_*Math.sin(T),i.normal(.4,.18),i.pick([[2.95,2.06,.95],[3.2,2.5,1.3],[2.5,1.5,.62]]),i.between(.055,.11),7)}L(0,0,.35,[1.12,.68,.26],1.45,6),L(0,0,.39,[2.4,1.55,.72],.52,6);for(let w=0;w<F(59e3);w++){let _=Xe(i),[T,W,I]=xe(_),X=Le(_),ne=i.between(-1,1),te=ne*X,ie=-.9*Fe/(ye-Re)*Math.pow(Math.max(1-_,1e-4),-.1);T+=te*ie+i.normal(0,.04*Math.sqrt(1-_)+.002),I+=te+i.normal(0,.021*Math.sqrt(1-_)+.001);let fe=i.pick([[2.65,2.3,2.48],[2.4,1.88,2.17],[2.15,1.27,1.69],[2.8,2.58,2.69]],[.32,.3,.18,.2]),ve=(.18+.82*Math.pow(Math.max(0,1-ne*ne),.7))*(.4+.6*_e(_/.12));fe=ht(fe.map(oi=>oi*ve),_),L(T*Math.cos(W),T*Math.sin(W),I,fe,i.between(.055,.108),1)}for(let w=0;w<F(21e3);w++){let _=Xe(i),[T,W,I]=xe(_),X=Le(_),ne=[-.75,-.28,.33,.78][i.int(4)]+i.normal(0,.11);T-=ne*X*.38,T+=i.normal(0,.022*Math.sqrt(1-_)+.001),I+=ne*X+i.normal(0,.017*Math.sqrt(1-_)+.001);let te=ht(i.pick([[3.05,2.86,2.96],[2.8,2.46,2.69],[3.2,2.8,2.96]]).map(ie=>ie*(.4+.6*_e(_/.12))),_);L(T*Math.cos(W),T*Math.sin(W),I,te,i.between(.048,.092),2)}for(let w=0;w<F(24e3);w++){let _=Xe(i,0,.94),[T,W,I]=xe(_),X=Math.pow(i.rand(),.6),ne=(.28+.42*(1-_))*X;T+=ne*.2+i.normal(0,.12*Math.sqrt(1-_)),W+=i.normal(0,.023),I-=ne+i.normal(0,.1*Math.sqrt(1-_));let te=i.pick([[1.65,.76,1.29],[1.8,.98,1.44],[1.25,.77,1.4]]).map(ie=>ie*i.between(.24,.68));L(T*Math.cos(W),T*Math.sin(W),I,te,i.between(.042,.095),8)}for(let w=0;w<F(2100);w++){let _=Xe(i,.81,1),[T,W,I]=xe(_,Math.PI),X=Le(_);I+=i.between(-.5,.5)*X,T+=i.normal(0,.014*Math.sqrt(1-_));let ne=i.pick([[3.35,2.73,1.25],[3.55,2.86,1.42]]).map(te=>te*.72*_e((_-.81)/.075));L(T*Math.cos(W),T*Math.sin(W),I,ne,i.between(.048,.087),2)}for(let w=0;w<F(31e3);w++){let _=Math.pow(i.rand(),1.25)*.96,[T,,W]=xe(_),I=i.between(0,ce),X=T*Math.sqrt(i.between(.035,1)),ne=i.pick([[1.6,.85,1.38],[1.9,1.04,1.55],[1.12,.78,1.32]]).map(te=>te*i.between(.24,.7));L(X*Math.cos(I),X*Math.sin(I),W,ne,i.between(.04,.096),3)}for(let w=0;w<F(650);w++){let _=Math.pow(i.rand(),1.45)*.93,[T,,W]=xe(_),I=i.between(0,ce),X=T*Math.sqrt(i.between(.04,.96)),ne=i.pick([[3.1,2.72,2.97],[3.45,3.14,3.27],[3.2,2.13,2.77],[3.2,2.63,1.6]],[.33,.31,.28,.08]),te=i.rand()<.055?i.between(.34,.44):i.between(.16,.33);L(X*Math.cos(I),X*Math.sin(I),W,ne,te,11,i.between(.15,.8))}for(let w=0;w<F(150);w++){let _=Math.pow(i.rand(),1.25)*.92,[T,,W]=xe(_);T*=i.between(.45,1.03);let I=i.between(0,ce);L(T*Math.cos(I),T*Math.sin(I),W,i.pick([[3.7,3.2,3.5],[3.9,2.92,1.6],[3.8,2.3,3]]),i.between(.33,.6),10,i.between(.2,1.3))}for(let w=0;w<F(130);w++){let _=i.between(3.5,15),T=i.between(0,ce);L(_*Math.cos(T),_*Math.sin(T),i.between(.05,.18),i.pick([[3.2,2.61,1.48],[3.5,2.78,1.4],[3.5,1.92,2.8]],[.45,.3,.25]),i.between(.24,.48),10,i.between(.2,1.2))}L(0,0,9.93,[1,1,1],1.62,9);for(let w=0;w<F(12500);w++)L(i.between(-45,45),i.between(-45,45),i.between(-7,33),i.pick([[1.9,1.52,.85],[2.3,1.97,1.28],[2.2,1.25,1.85]],[.43,.32,.25]).map(_=>_*i.between(.4,1.2)),i.between(.09,.216),4);for(let w=0;w<F(2600);w++)L(i.between(-18,18),i.between(-18,18),i.between(-4,27),i.pick([[2.65,2.2,1.3],[2.95,2.66,1.95],[2.8,1.75,2.4]],[.42,.32,.26]).map(_=>_*i.between(.62,1.28)),i.between(.1125,.275),5,i.between(.45,1.15));for(let w=0;w<F(65);w++)L(i.between(-16,16),i.between(-10,12),i.between(-3,20),i.pick([[.5,.4,.19],[.44,.34,.2],[.47,.23,.37]],[.42,.32,.26]),i.between(.5,1.12),12,i.between(.35,.85));for(let w=0;w<F(11e3);w++){let _=Math.sqrt(p.between(14.44,272.25)),T=p.between(0,ce),W=p.pick([[3.4,2.65,1.45],[3.55,3,1.85],[3.4,1.8,2.7]],[.44,.3,.26]).map(I=>I*p.between(.65,1.1)*(1-_e((_-10.5)/6.5)));_+=.1*Math.pow(Math.max(0,_-10),2),L(_*Math.cos(T),_*Math.sin(T),p.between(.025,.1),W,p.between(.105,.22),13)}for(let w=0;w<F(15e3);w++){let _=Math.sqrt(p.between(10.240000000000002,275.56000000000006)),T=p.between(0,ce),W=p.pick([[1.85,1.46,.78],[2,1.64,1],[1.95,1.08,1.62]],[.44,.3,.26]).map(I=>I*p.between(.2,.58)*(1-_e((_-10.5)/6.5)));_+=.1*Math.pow(Math.max(0,_-10),2),L(_*Math.cos(T),_*Math.sin(T),p.normal(.025,.04),W,p.between(.055,.11),0)}for(let w=0;w<F(5e3);w++)L(p.between(-45,45),p.between(-45,45),p.between(-7,33),p.pick([[2.2,1.8,1.14],[2.6,2.3,1.62],[2.4,1.5,2.1]],[.43,.32,.25]).map(_=>_*p.between(.45,1.2)),p.between(.09,.216),4);for(let w=0;w<F(1040);w++)L(p.between(-18,18),p.between(-18,18),p.between(-4,27),p.pick([[2.8,2.35,1.45],[3.05,2.75,2.05],[2.95,1.9,2.55]],[.42,.32,.26]).map(_=>_*p.between(.62,1.28)),p.between(.1125,.275),5,p.between(.45,1.15));for(let w=0;w<F(5e3);w++){let _=Math.sqrt(p.between(49,484)),T=p.between(0,ce),W=-Math.log(Math.max(1e-7,p.rand()))+.08,I=(1-_e((_-10)/13))*Math.exp(-W*.13),X=p.pick([[2.8,2.2,1.28],[2.85,2.45,1.65],[2.65,1.5,2.2]],[.45,.3,.25]).map(ne=>ne*I*p.between(.3,.72));L(_*Math.cos(T),_*Math.sin(T),W,X,p.between(.085,.205),14,p.between(.2,.65))}return new Float32Array(M)}function Pt(){let c=1e3,i=[],p=[];for(let M=0;M<2;M++){let L=i.length/8;for(let F=0;F<c;F++){let K=F/(c-1),[Q,ae,oe]=xe(K,.018*M*(1-K)),w=Le(K)*(M===0?1:.65),_=-.9*Fe/(ye-Re)*Math.pow(Math.max(1-K,1e-4),-.1),T=ht(M===0?[1.05,.55,.79]:[.65,.47,.66],K);for(let W=-1;W<=1;W+=2){let I=Q+W*w*_;i.push(I*Math.cos(ae),I*Math.sin(ae),oe+W*w,...T,W,K)}}for(let F=0;F<c-1;F++){let K=L+F*2;p.push(K,K+1,K+2,K+2,K+1,K+3)}}return{v:new Float32Array(i),i:new Uint16Array(p)}}function At(c,i){let p=o.createShader(c);if(o.shaderSource(p,i.trimStart()),o.compileShader(p),!o.getShaderParameter(p,o.COMPILE_STATUS))throw new Error(o.getShaderInfoLog(p));return p}function Ge(c,i){let p=o.createProgram(),M=At(o.VERTEX_SHADER,c),L=At(o.FRAGMENT_SHADER,i);if(o.attachShader(p,M),o.attachShader(p,L),o.linkProgram(p),o.deleteShader(M),o.deleteShader(L),!o.getProgramParameter(p,o.LINK_STATUS))throw new Error(o.getProgramInfoLog(p));return p}function ke(c,i){return o.getUniformLocation(c,i)}function he(c,i,p){o.uniform1f(ke(c,i),p)}function je(c,i,p){o.uniform1i(ke(c,i),p)}function Ct(c,i,p,M){o.uniform2f(ke(c,i),p,M)}function dt(c,i,p,M,L){let F=o.createVertexArray();o.bindVertexArray(F),o.bindBuffer(o.ARRAY_BUFFER,i);let K=0;for(let[Q,ae]of M){let oe=o.getAttribLocation(c,Q);oe!==-1&&(o.enableVertexAttribArray(oe),o.vertexAttribPointer(oe,ae,o.FLOAT,!1,p*4,K*4)),K+=ae}return L&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,L),o.bindVertexArray(null),F}function Ke(c,i,p){let M=o.createTexture();o.bindTexture(o.TEXTURE_2D,M),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,p?o.RGBA16F:o.RGBA8,c,i,0,o.RGBA,p?o.HALF_FLOAT:o.UNSIGNED_BYTE,null);let L=o.createFramebuffer();if(o.bindFramebuffer(o.FRAMEBUFFER,L),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,M,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw o.deleteFramebuffer(L),o.deleteTexture(M),new Error("GPU framebuffer not supported");return{tex:M,fbo:L,w:c,h:i}}function Pe(c){c&&(o.deleteFramebuffer(c.fbo),o.deleteTexture(c.tex))}function Xt(c,i){Pe(D),Pe(h),Pe(f);let p=!!o.getExtension("EXT_color_buffer_float");try{D=Ke(c,i,p)}catch{D=Ke(c,i,!1),p=!1}m=!1,h=f=null;try{h=Ke(Math.max(1,c>>1),Math.max(1,i>>1),p),f=Ke(Math.max(1,c>>1),Math.max(1,i>>1),p),m=!0}catch(M){Pe(h),Pe(f),h=f=null,console.warn("Bloom disabled:",M.message)}}function Oe(c){o.bindFramebuffer(o.FRAMEBUFFER,c?c.fbo:null),o.viewport(0,0,c?c.w:S,c?c.h:A)}function We(c,i){o.activeTexture(o.TEXTURE0+i),o.bindTexture(o.TEXTURE_2D,c.tex)}function $e(c){o.useProgram(c),o.bindVertexArray(y),o.drawArrays(o.TRIANGLE_STRIP,0,4)}function jt(c,i){let p=new Float32Array(16);for(let M=0;M<4;M++)for(let L=0;L<4;L++)for(let F=0;F<4;F++)p[M*4+L]+=c[M*4+F]*i[F*4+L];return p}function Rt(c){B=kt()/(e.sceneZoom/100),O=e.sceneTilt/100;let i=Math.cos(O),p=Math.sin(O),M=Math.cos(R),L=Math.sin(R),F=De()?5.55:4.2,K=[B*i*M,B*i*L,F+B*p],Q=[-i*M,-i*L,-p],ae=Math.hypot(Q[1],Q[0]),oe=[Q[1]/ae,-Q[0]/ae,0],w=[oe[1]*Q[2]-oe[2]*Q[1],oe[2]*Q[0]-oe[0]*Q[2],oe[0]*Q[1]-oe[1]*Q[0]],_=(fe,ve)=>fe[0]*ve[0]+fe[1]*ve[1]+fe[2]*ve[2],T=[...oe,-_(oe,K),...w,-_(w,K),...Q.map(fe=>-fe),_(Q,K),0,0,0,1],W=1/Math.tan(47*Math.PI/360),I=.1,X=180,ne=[W/c,0,0,0,0,W,0,0,0,0,(X+I)/(I-X),2*I*X/(I-X),0,0,-1,0],te=jt(ne,T),ie=new Float32Array(16);for(let fe=0;fe<4;fe++)for(let ve=0;ve<4;ve++)ie[ve*4+fe]=te[fe*4+ve];return ie}function Kt(){if(o=n.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"}),!o)throw new Error("\u6B64\u6D4F\u89C8\u5668\u6216\u8BBE\u5907\u4E0D\u652F\u6301 WebGL 2\u3002\u8BF7\u5C1D\u8BD5\u66F4\u65B0\u6D4F\u89C8\u5668\u6216\u5F00\u542F\u786C\u4EF6\u52A0\u901F\u3002");G=Ge(H("PARTICLE_VS").textContent,H("PARTICLE_FS").textContent),V=Ge(H("RIBBON_VS").textContent,H("RIBBON_FS").textContent),ee=Ge(H("QUAD_VS").textContent,H("EXTRACT_FS").textContent),s=Ge(H("QUAD_VS").textContent,H("BLUR_FS").textContent),l=Ge(H("QUAD_VS").textContent,H("COMPOSITE_FS").textContent),P=o.createBuffer(),o.bindBuffer(o.ARRAY_BUFFER,P),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW),y=dt(l,P,2,[["in_position",2]]);for(let i of[ee,s,l])if(o.getAttribLocation(i,"in_position")!==o.getAttribLocation(l,"in_position"))throw new Error("Fullscreen shader attribute layout mismatch");k=o.createBuffer(),C=o.createBuffer(),b=o.createBuffer();let c=Pt();o.bindBuffer(o.ARRAY_BUFFER,C),o.bufferData(o.ARRAY_BUFFER,c.v,o.STATIC_DRAW),o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,b),o.bufferData(o.ELEMENT_ARRAY_BUFFER,c.i,o.STATIC_DRAW),U=c.i.length,g=dt(V,C,8,[["in_pos",3],["in_color",3],["in_edge",1],["in_progress",1]],b),x=dt(G,k,10,[["in_pos",3],["in_color",3],["in_size",1],["in_phase",1],["in_kind",1],["in_speed",1]]),o.disable(o.DEPTH_TEST),o.useProgram(ee),je(ee,"u_scene",0),he(ee,"u_threshold",.57),o.useProgram(s),je(s,"u_tex",0),o.useProgram(l),je(l,"u_scene",0),je(l,"u_bloom",1),$t(),ft()}function $t(){let i=1*(z==="low"?Be?.34:.47:z==="high"?Be?.8:1.3:Be?.57:.9);a=i;let p=performance.now();J.textContent="\u751F\u6210\u7C92\u5B50\u4E2D\u2026",r=Tt(i);let M=Lt(r);q=M.length/10,o.bindBuffer(o.ARRAY_BUFFER,k),o.bufferData(o.ARRAY_BUFFER,r.byteLength,o.DYNAMIC_DRAW),o.bufferSubData(o.ARRAY_BUFFER,0,M),o.useProgram(G),he(G,"u_density_normalizer",1/i),J.textContent=`${q.toLocaleString()} \u7C92\u5B50 \xB7 ${Math.round(performance.now()-p)} ms`}function Et(c,i){c=Math.max(1,Math.round(c)),i=Math.max(1,Math.round(i)),!(c===S&&i===A)&&(n.width=c,n.height=i,S=c,A=i,Xt(c,i))}function ft(){let c=n.getBoundingClientRect(),i=Math.min(Math.max(devicePixelRatio||1,2),2.5),p=3840,M=Math.min(1,p/Math.max(c.width*i,c.height*i));Et(c.width*i*M,c.height*i*M)}let Qe=0,Ue,zt="",Ze=0,Je=0,pt=0,et=[];function ut(c){return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)}function Ae(c,i){let p=F=>[1,3,5].map(K=>parseInt(F.slice(K,K+2),16)),M=p(c),L=p(i);return M.map((F,K)=>Math.pow(F/Math.max(1,L[K]),1.7))}function Qt(){return Ae(e.topperColor,"#ffe7a5")}function Lt(c){let i=new Float32Array(c.length+(Ue?.length||0)),p=Ae(e.bodyColor,"#f5e8f3"),M=Ae(e.light,"#e8b6d3"),L=Ae(e.ribbonColor,"#eeb9d5"),F=ut(e.galaxyColor),K=ut(e.particleColor);Qe=0,Je=0,pt=0,et=[];let Q=0;for(let ae=0;ae<c.length;ae+=10){let oe=Math.round(c[ae+8]),w=[4,5,12,14].includes(oe),_=[0,6,7,13].includes(oe)||oe===10&&c[ae+2]<.5,T=Math.sin(c[ae+7]*172.31)*.5+.5;if([1,2,3,8,10,11].includes(oe)&&c[ae+2]>.5||oe===9&&(e.treeModel==="ribbon"||e.topper!=="heart")||w&&T>e.snow/100||_&&(!e.galaxyVisible||T>e.galaxyDensity/100))continue;let I=Q;i.set(c.subarray(ae,ae+10),I),Q+=10;let X=oe;if([1,2,3,8,10,11].includes(X)&&i[I+2]>.5){Qe++;let te=X===2?L:X===10||X===11?M:p;for(let ie=0;ie<3;ie++)i[I+3+ie]*=te[ie]*e.brightness/100;i[I+6]*=e.pointSize/72}if(X===2)for(let te=0;te<3;te++)i[I+3+te]*=e.ribbon?e.ribbonGlow/75:0;if(X===9&&(i[I+6]*=e.topperSize/95),_){if(e.groundMode==="motes"){let te=Ae(e.galaxyColor,"#dce8ef");for(let ie=0;ie<3;ie++)i[I+3+ie]*=te[ie]}else{i[I+8]=18;let te=.48+T*.72;for(let ie=0;ie<3;ie++)i[I+3+ie]=F[ie]*te}pt++}if(w&&e.particleMode==="motes"){i[I+6]*=e.particleSize/100;let te=Ae(e.particleColor,"#eef4f8");for(let ie=0;ie<3;ie++)i[I+3+ie]*=te[ie]*e.particleOpacity/85;Je++}if(w&&e.particleMode!=="motes"){let te=X===5?16:X===12?17:15,ie=(te===15?.55+T*.5:te===16?1.15+T*.85:.7+T*.45)*e.particleOpacity/100;i[I+8]=te,i[I+6]*=e.particleSize/100,i[I+9]=te===15?.45+T*.55:te===16?1+i[I+9]*.8:1.6+i[I+9]*.7;for(let fe=0;fe<3;fe++)i[I+3+fe]=K[fe]*ie;Je++,et.length<8&&et.push({x:i[I],y:i[I+1],z:i[I+2],phase:i[I+7],speed:i[I+9],size:i[I+6],kind:te})}}if(e.treeModel==="ribbon"&&Ue)for(let ae=0;ae<Ue.length;ae+=10){let oe=Q;i.set(Ue.subarray(ae,ae+10),oe),Q+=10;let w=Math.round(i[oe+8]);if(w===9){i[oe+6]*=e.topperSize/95;continue}Qe++;let _=w===2?L:w===10||w===11?M:p;for(let T=0;T<3;T++)i[oe+3+T]*=_[T]*e.brightness/100;if(i[oe+6]*=e.pointSize/72,w===2)for(let T=0;T<3;T++)i[oe+3+T]*=e.ribbon?e.ribbonGlow/75:0}return i.subarray(0,Q)}let Zt=Le;Le=c=>Zt(c)*e.ribbonWidth/70*(e.shape==="spiral"?.68:1);let Jt=xe;xe=(c,i=0)=>{let p=Jt(c,i);return e.shape==="fir"&&(p[0]*=.91+.09*Math.cos(c*ce*He)**2),p};function It(c){e={...c},d?.update(e);let i=JSON.stringify([e.shape,e.ornaments,e.ribbonLoops,e.ribbonWidth]);if(e.treeModel==="ribbon"&&i!==zt){zt=i,He=e.ribbonLoops,ct();let p=Tt(a*(.45+e.ornaments/80)),M=[];for(let F=0;F<p.length;F+=10){let K=Math.round(p[F+8]);if(K===9||[1,2,3,8,10,11].includes(K)&&p[F+2]>.5)for(let Q=0;Q<10;Q++)M.push(p[F+Q])}Ue=new Float32Array(M);let L=Pt();o.bindBuffer(o.ARRAY_BUFFER,C),o.bufferData(o.ARRAY_BUFFER,L.v,o.STATIC_DRAW)}if(r){let p=Lt(r);q=p.length/10,o.bindBuffer(o.ARRAY_BUFFER,k),p.byteLength>Ze&&(Ze=Math.max(r.byteLength,p.byteLength),o.bufferData(o.ARRAY_BUFFER,Ze,o.DYNAMIC_DRAW)),o.bufferSubData(o.ARRAY_BUFFER,0,p)}}function ei(){return et.map(c=>{let i=((c.z-E*c.speed+47)%40+40)%40-7,p=((c.x+Math.sin(E*.39+c.phase)*.4+j*(.65+c.phase%1*.55)+45)%90+90)%90-45,M=5+(c.y-5)*e.particleDepth/100,L=R+Math.PI/2,F=tt(p*Math.cos(L)-M*Math.sin(L),p*Math.sin(L)+M*Math.cos(L),i);return{...c,worldZ:i,screenX:F.x,screenY:F.y,screenScale:F.scale}})}function tt(c,i,p){let M=u||Rt(S/A),L=M[3]*c+M[7]*i+M[11]*p+M[15];return{x:(1+(M[0]*c+M[4]*i+M[8]*p+M[12])/L)*S/2,y:(1-(M[1]*c+M[5]*i+M[9]*p+M[13])/L)*A/2,scale:A*.5/Math.tan(47*Math.PI/360)/L}}function ti(){d?.dispose(),Pe(D),Pe(h),Pe(f);for(let c of[k,C,b,P])o.deleteBuffer(c);for(let c of[G,V,ee,s,l])o.deleteProgram(c);for(let c of[x,g,y])o.deleteVertexArray(c)}function ii(c,i={}){N=c,E=i.particleTime??c,Y=i.galaxyTime??c,j=i.windOffset??0,v=i.stage??12,R=-Math.PI/2+(i.angle||0)+(e.rotate?c*.065:0),i.width?Et(i.width,i.height):ft();let p=A/Math.max(1,n.clientHeight||A);Me=.44*e.glow/65,we=.9;let M=Rt(S/A);for(let F=0;F<16;F+=4)M[F]+=.03*M[F+3];u=M;let L=A*.5/Math.tan(47*Math.PI/360);o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),Oe(D),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(G),o.uniformMatrix4fv(ke(G,"u_mvp"),!1,M),he(G,"u_time",N),he(G,"u_pixel_scale",L),he(G,"u_particle_time",E),he(G,"u_galaxy_time",Y),he(G,"u_wind_offset",j),he(G,"u_snow_view_angle",R+Math.PI/2),he(G,"u_particle_depth",e.particleDepth/100),he(G,"u_stage",v),he(G,"u_tree_scale",e.treeScale/100),he(G,"u_sample_scale",p),he(G,"u_topper",e.topper==="none"?0:e.topper==="heart"?2:1),he(G,"u_topglow",e.topperGlow/65),o.uniform3fv(ke(G,"u_top_tint"),Qt()),o.bindVertexArray(x),o.drawArrays(o.POINTS,0,q),e.treeModel==="ribbon"?(o.useProgram(V),o.uniformMatrix4fv(ke(V,"u_mvp"),!1,M),he(V,"u_time",N),he(V,"u_stage",v),he(V,"u_tree_scale",e.treeScale/100),he(V,"u_ribbon_gain",e.ribbon?e.ribbonGlow/75:0),o.uniform3fv(ke(V,"u_ribbon_tint"),Ae(e.ribbonColor,"#eeb9d5")),o.bindVertexArray(g),o.drawElements(o.TRIANGLES,U,o.UNSIGNED_SHORT,0)):d.draw({mvp:M,pixelScale:L,pixelDensity:p,time:N,stage:v,style:e,yaw:R}),o.disable(o.BLEND),m&&(Oe(h),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),We(D,0),$e(ee),Oe(f),We(h,0),o.useProgram(s),Ct(s,"u_step",2*p/h.w,0),$e(s),Oe(h),We(f,0),o.useProgram(s),Ct(s,"u_step",0,2*p/h.h),$e(s)),Oe(null),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),We(D,0),We(m?h:D,1),o.useProgram(l),he(l,"u_bloom_strength",m?Me:0),he(l,"u_exposure",we),he(l,"u_aspect",S/A),o.uniform3fv(ke(l,"u_background"),ut(e.sceneBackground)),o.uniform3fv(ke(l,"u_haze_tint"),Ae(e.sceneHazeColor,"#6c3a21")),he(l,"u_haze_strength",e.sceneHaze/100),$e(l)}return He=4.85,ct(),Kt(),Ze=r.byteLength,d=Wt(o),It(e),{render:ii,resize:ft,update:It,project:tt,dimensions:()=>({width:S,height:A}),view:()=>({yaw:R,pitch:O,distance:B,targetZ:De()?5.55:4.2,mvp:u?Array.from(u):null}),stats:()=>({renderer:"WebGL2",implementation:"Pink-Gold-Christmas-Tree",treeSource:e.treeModel==="spruce"?"\u5723\u8BDE\u6811\u4EE3\u7801.html":"Pink-Gold-Christmas-Tree",treeModel:e.treeModel,treeScale:e.treeScale,bodyPalette:d.stats().bodyPalette,treeBounds:[tt(0,0,.88),tt(0,0,.88+8.62*e.treeScale/100)],pointCount:q+(e.treeModel==="spruce"?d.stats().bodyPoints:0),bodyPoints:e.treeModel==="spruce"?d.stats().bodyPoints:Qe,snowCount:Je,groundSnowCount:pt,snowSamples:ei(),particleTime:E,galaxyTime:Y,windOffset:j,quality:z,clock:N,hdr:D&&m,bloom:m,renderSize:{width:S,height:A},bloomSize:h?{width:h.w,height:h.h}:null,distance:B,pitch:O,camera:{yaw:R,pitch:O,distance:B,targetZ:De()?5.55:4.2,mvp:u?Array.from(u):null}}),dispose:ti}}var de=(n,t=0,e=1)=>Math.max(t,Math.min(e,n)),_t=n=>1-Math.pow(1-de(n),3),wt=n=>(n=de(n),n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2),xi=n=>{n=de(n);let t=1.85;return 1+(t+1)*Math.pow(n-1,3)+t*Math.pow(n-1,2)},yi=n=>{n=de(n);let t=7.5625,e=2.75;return n<1/e?t*n*n:n<2/e?t*(n-=1.5/e)*n+.75:n<2.5/e?t*(n-=2.25/e)*n+.9375:t*(n-=2.625/e)*n+.984375};function _i(n){let t=n|0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function qt(n){return n<=2.8?0:n<=6?4+(n-2.8)/3.2*3.15:n<=7?7.15+(n-6)*1.35:n<=8.2?8.5+(n-7)/1.2*3.5:12}var it=class{constructor(t,e,r,a){Object.assign(this,{canvas:t,readState:e,onProgress:r,onPhoto:a,elapsed:0,clock:0,particleClock:0,galaxyClock:0,windOffset:0,pointerWind:0,angle:0,started:!1,active:!0,dirty:!0,last:0,frames:0,images:[],hits:[],wishHits:[],giftHits:[],mouseX:.5,mouseY:.5,mouseVX:0,mouseVY:0,mouseActive:!1,firedStar:!1,firedOrns:new Set,bursts:[],embers:[],shockwaves:[],flyingWishes:[],onWish:null,onGift:null,onFirework:null}),this.paused=matchMedia("(prefers-reduced-motion: reduce)").matches,this.engine=yt(t,e()),this.overlay=document.createElement("canvas"),this.overlay.setAttribute("aria-hidden","true"),Object.assign(this.overlay.style,{position:"absolute",inset:"0",width:"100%",height:"100%",pointerEvents:"none"}),t.parentElement.append(this.overlay),this.ctx=this.overlay.getContext("2d"),this.treeDecor=Ut((d,v,E)=>this.engine.project(d,v,E),()=>this.engine.dimensions(),()=>this.engine.view(),e),this._initStageData(),this.observer=new ResizeObserver(()=>this.resize()),this.observer.observe(t.parentElement);let u=(d,v)=>{let E=t.getBoundingClientRect();if(!E.width||!E.height)return;let Y=de((d.clientX-E.left)/E.width,0,1),j=de((d.clientY-E.top)/E.height,0,1),J=(Y-this.mouseX)/Math.max(.016,v),Z=(j-this.mouseY)/Math.max(.016,v);this.mouseVX=de(this.mouseVX*.45+J*.55,-6,6),this.mouseVY=de(this.mouseVY*.45+Z*.55,-6,6),this.mouseX=Y,this.mouseY=j,this.mouseActive=!0};t.addEventListener("pointerdown",d=>{this.started&&(this.drag={x:d.clientX,y:d.clientY,angle:this.angle,moved:!1},u(d,.03),t.setPointerCapture(d.pointerId))}),t.addEventListener("pointermove",d=>{let v=performance.now(),E=this.pointer?(v-this.pointer.t)/1e3:.03;if(u(d,E),!this.drag&&this.pointer){let J=(d.clientX-this.pointer.x)/Math.max(.016,E);this.pointerWind=WinterCore.clamp(this.pointerWind+J*.0022,-4.5,4.5,0)}if(this.pointer={x:d.clientX,t:v},!this.drag)return;let Y=d.clientX-this.drag.x,j=d.clientY-this.drag.y;Math.hypot(Y,j)>5&&(this.drag.moved=!0),this.angle=this.drag.angle-Y*.006,this.dirty=!0}),t.addEventListener("pointerleave",()=>{this.pointer=null,this.mouseActive=!1}),t.addEventListener("pointerup",d=>{let v=this.drag;if(this.drag=null,!v||v.moved)return;let E=t.getBoundingClientRect(),Y=this.overlay.width/E.width,j=this.overlay.height/E.height,J=(d.clientX-E.left)*Y,Z=(d.clientY-E.top)*j,H=this.hits.find(V=>Math.abs(V.x-J)<V.w*.6&&Math.abs(V.y-Z)<V.h*.6);if(H){this.onPhoto(H.index);return}let o=this.wishHits.find(V=>Math.hypot(V.x-J,V.y-Z)<V.r);if(o&&this.onWish){this._spawnBurst(o.x,o.y,14,["#ffffff",o.wish.color||"#ffe49c"]),this.onWish(o.wish);return}let G=this.giftHits.find(V=>Math.abs(V.x-J)<V.r&&Math.abs(V.y-Z)<V.r);if(G&&this.onGift){this._spawnBurst(G.x,G.y,26,["#ffffff","#ffe48f","#ff94a8","#9ad8ff"]),this.shockwaves.push({x:G.x,y:G.y,maxR:Math.min(this.overlay.width,this.overlay.height)*.12,life:.65,maxLife:.65,color:"#ffe48f"}),this.onGift(G.index);return}this.started&&this.elapsed>=1.5&&this.launchFirework(J,Z)}),t.addEventListener("pointercancel",()=>{this.drag=null,this.mouseActive=!1}),t.addEventListener("keydown",d=>{["ArrowLeft","ArrowRight"].includes(d.key)&&(d.preventDefault(),this.angle+=d.key==="ArrowLeft"?-.15:.15,this.dirty=!0),d.key==="Enter"&&this.images.length&&this.onPhoto(0)}),t.addEventListener("webglcontextlost",d=>{d.preventDefault(),this.contextLost=!0}),t.addEventListener("webglcontextrestored",()=>{this.engine=yt(t,this.readState()),this.contextLost=!1,this.dirty=!0}),this.update(),this.resize(),requestAnimationFrame(d=>this.frame(d))}_initStageData(){let t=_i(20261208);this.buildParticles=[];for(let a=0;a<1900;a++){let u=Math.pow(t(),.8),v=3.68*Math.pow(1-u*.96,.88)*(.76+.24*Math.abs(Math.sin(u*Math.PI*8.5)))*(.32+.68*Math.sqrt(t())),E=t()*Math.PI*2,Y=E+(2.2+t()*3)*(t()>.2?1:-1),j=6.2+t()*8.4,J=2.9+u*1.75+t()*.48;this.buildParticles.push({tx:Math.cos(E)*v,ty:Math.sin(E)*v,tz:.88+8.62*u,sx:Math.cos(Y)*j,sy:Math.sin(Y)*j,sz:.5+u*7.2+(t()-.35)*4.2,startT:J,dur:.8+t()*.42,size:1+t()*2.1,phase:t()*Math.PI*2,bright:t()>.82})}this.stageOrns=[];let e=["bauble","star","bauble","bell","bauble","diamond"],r=["#ffd97d","#ff7b89","#a8dcff","#f6b8de","#ffe8a8"];for(let a=0;a<14;a++){let u=.11+a/13*.74,d=3.55*Math.pow(1-u*.94,.89),v=a*2.39996+.4;this.stageOrns.push({idx:a,u,rad:d,a:v,popT:5.05+a*.135,kind:e[a%e.length],color:r[a%r.length],sway:t()*Math.PI*2})}this.interactiveSnow=Array.from({length:105},()=>({x:t(),y:t(),r:1.1+t()*2.9,vy:.024+t()*.048,vx:(t()-.5)*.012,phase:t()*Math.PI*2,alpha:.28+t()*.56,depth:.45+t()*.85}))}setOnExtras(t={}){this.onWish=t.onWish||null,this.onGift=t.onGift||null,this.onFirework=t.onFirework||null}launchFirework(t,e){let r=this.overlay.width||800,a=this.overlay.height||800,u=Number.isFinite(t)?t:r*(.25+Math.random()*.5),d=Number.isFinite(e)?e:a*(.18+Math.random()*.36),v=[["#ffffff","#ffe696","#ffd25c"],["#ffffff","#b8e4ff","#76c4ff"],["#ffffff","#ffc2dc","#ff8bb8"],["#ffffff","#92f8d8","#5ce4be"]],E=v[Math.floor(Math.random()*v.length)];this._spawnBurst(u,d,38,E),this.shockwaves.push({x:u,y:d,maxR:Math.min(r,a)*.13,life:.72,maxLife:.72,color:E[1]}),this.dirty=!0,this.onFirework&&this.onFirework()}addWishAnimated(t){let e=this.readState(),r=Array.isArray(e.wishes)?e.wishes:[],a=Math.max(0,r.length-1),u=.18+a*.21%.62,d=3.65*Math.pow(1-u*.94,.89),v=a*2.25+.65;this.flyingWishes.push({tx:Math.cos(v)*d,ty:Math.sin(v)*d,tz:.88+8.62*u,color:t?.color||"#ffe49c",t:0}),this.dirty=!0}_spawnBurst(t,e,r,a){for(let u=0;u<r;u++){let d=Math.random()*Math.PI*2,v=70+Math.random()*240;this.bursts.push({x:t,y:e,vx:Math.cos(d)*v,vy:Math.sin(d)*v-70,life:.55+Math.random()*.55,maxLife:1.1,size:2+Math.random()*3.6,color:a[u%a.length]})}}ease(t){return t=Math.max(0,Math.min(1,t)),t*t*(3-2*t)}update(){let t=this.readState(),e=JSON.stringify(WinterCore.treeStyle(t));e!==this.styleKey&&(this.styleKey=e,this.engine.update(t)),this.points={length:this.engine.stats().bodyPoints},this.dirty=!0}resize(){!this.canvas.clientWidth||!this.canvas.clientHeight||(this.engine.resize(),this.resizeOverlay(),this.dirty=!0)}resizeOverlay(){let{width:t,height:e}=this.engine.dimensions();(this.overlay.width!==t||this.overlay.height!==e)&&(this.overlay.width=t,this.overlay.height=e)}setImages(t){this.images=t,this.dirty=!0}start(t=!1){this.started=!0,this.elapsed=t?12:0,this.clock=this.particleClock=this.galaxyClock=this.windOffset=this.pointerWind=0,this.angle=0,this.firedStar=t,this.firedOrns=new Set(t?this.stageOrns.map(e=>e.idx):[]),this.bursts=[],this.embers=[],this.shockwaves=[],this.dirty=!0,this.onProgress(this.elapsed)}prepareIntro(){this.start(!1),this.started=!1,this.active=!0,this.resize(),this.render()}introPoint(t){let e=this.readState().treeScale/100,r=3.72*(1-t)**.9,a=t*Math.PI*2*2.9+.35;return this.engine.project(Math.cos(a)*r*e,Math.sin(a)*r*e,.88+8.62*t*e)}getIntroGuide(t=0){let e=this.introPoint(t),r=this.introPoint(Math.min(1,t+1e-4)),a=this.canvas.getBoundingClientRect(),u=this.engine.dimensions(),d=a.width/u.width,v=a.height/u.height,E=(r.x-e.x)*d,Y=(r.y-e.y)*v,j=Math.hypot(E,Y)||1;return{point:{x:a.left+e.x*d,y:a.top+e.y*v},tangent:{x:E/j,y:Y/j}}}getIntroTip(){return this.getIntroGuide(this.ease((this.elapsed-1.1)/2.3)).point}seek(t,e){if(this.started=!0,this.elapsed=Math.max(0,Math.min(12,t)),this.elapsed>=7.1&&(this.firedStar=!0),Number.isFinite(e)){let r=this.readState();this.clock=e,this.particleClock=e*r.particleSpeed/100,this.galaxyClock=e*r.galaxySpeed/100,this.windOffset=e*r.particleWind/100,this.pointerWind=0}this.dirty=!0,this.onProgress(this.elapsed)}_drawStarShape(t,e,r,a,u){t.beginPath();for(let d=0;d<10;d++){let v=d*Math.PI/5-Math.PI/2,E=d%2?u:a;d?t.lineTo(e+Math.cos(v)*E,r+Math.sin(v)*E):t.moveTo(e+Math.cos(v)*E,r+Math.sin(v)*E)}t.closePath()}_drawGiftBox(t,e,r,a,u,d,v){if(v<=0)return;let E=yi(v),Y=(1-E)*(-a*3.2),j=Math.min(1,v*2.4);t.save(),t.translate(e,r+Y),t.scale(j,j),t.fillStyle=u,t.strokeStyle="rgba(20,14,26,.45)",t.lineWidth=Math.max(1,a*.045),t.beginPath(),t.roundRect(-a*.5,-a*.44,a,a*.88,Math.max(2,a*.11)),t.fill(),t.stroke(),t.fillStyle=d,t.fillRect(-a*.11,-a*.44,a*.22,a*.88),t.fillRect(-a*.5,-a*.1,a,a*.2),t.strokeStyle=d,t.lineWidth=Math.max(1.5,a*.085),t.beginPath(),t.ellipse(-a*.16,-a*.53,a*.16,a*.09,.38,0,Math.PI*2),t.ellipse(a*.16,-a*.53,a*.16,a*.09,-.38,0,Math.PI*2),t.stroke(),t.restore()}drawOverlay(t=0){this.resizeOverlay();let e=this.ctx,r=this.overlay.width,a=this.overlay.height,u=this.readState(),d=this.started?this.elapsed:0,v=u.treeScale/100,E=this.clock*.065,Y=Math.cos(E),j=Math.sin(E),J=(s,l,x)=>this.engine.project((s*Y-l*j)*v,(s*j+l*Y)*v,.88+(x-.88)*v),Z=this.engine.project(0,0,.35),H=this.engine.project(0,0,.88+8.98*v),o=Math.max(1,a/900);if(e.clearRect(0,0,r,a),this.hits=[],this.wishHits=[],this.giftHits=[],u.aurora){e.save(),e.globalCompositeOperation="screen";for(let s=0;s<2;s++){let l=a*(s?.21:.14),x=e.createLinearGradient(0,l-a*.11,0,l+a*.14);x.addColorStop(0,"rgba(40,220,170,0)"),x.addColorStop(.45,s?"rgba(84,158,255,0.16)":"rgba(48,232,182,0.22)"),x.addColorStop(1,"rgba(40,220,170,0)"),e.fillStyle=x,e.beginPath(),e.moveTo(0,l+a*.14);for(let g=0;g<=28;g++){let y=g/28*r,k=Math.sin(g*.34+this.clock*(.32+s*.14)+s*2.1)*a*.048+Math.cos(g*.62-this.clock*.22)*a*.022;e.lineTo(y,l+k)}e.lineTo(r,l+a*.14),e.closePath(),e.fill()}e.restore()}if(this.started&&d<1.05){let l=-24+wt(d/.92)*(Z.y+24),x=e.createRadialGradient(Z.x,l,1,Z.x,l,24*o);x.addColorStop(0,"#ffffff"),x.addColorStop(.42,"#ffe480"),x.addColorStop(1,"rgba(255,215,90,0)"),e.fillStyle=x,e.beginPath(),e.arc(Z.x,l,24*o,0,Math.PI*2),e.fill(),e.strokeStyle="rgba(255,235,160,.72)",e.lineWidth=2.6*o,e.beginPath(),e.moveTo(Z.x,l),e.lineTo(Z.x,l-54*o),e.stroke()}if(this.started&&d>=.72&&d<2.85)for(let s=0;s<2;s++){let l=de((d-(.74+s*.26))/1.25);if(l>0&&l<1){let x=42+l*Math.min(r,a)*.28,g=x*.2;e.save(),e.strokeStyle=s?"#fff4cc":u.light||"#ffe28a",e.shadowColor=u.light||"#ffd966",e.shadowBlur=12*o,e.globalAlpha=(1-l)*(s?.58:.82),e.lineWidth=(3-l*2)*o,e.beginPath(),e.ellipse(Z.x,Z.y,x,g,0,0,Math.PI*2),e.stroke(),e.restore()}}if(this.started&&d>=1.1&&d<4.15){let s=wt((d-1.1)/2.3),l=1-de((d-3.35)/.8);if(s>0&&l>0){e.save(),e.strokeStyle="#ffe79e",e.shadowColor=u.ribbonColor||"#ffd86b",e.shadowBlur=14*o,e.lineWidth=Math.max(1.8,2.6*o),e.globalAlpha=l*.92,e.beginPath();let x=Math.floor(s*260);for(let y=0;y<=x;y++){let k=this.introPoint(y/260);y?e.lineTo(k.x,k.y):e.moveTo(k.x,k.y)}let g=this.introPoint(s);if(e.lineTo(g.x,g.y),e.stroke(),d<3.45){let y=e.createRadialGradient(g.x,g.y,1,g.x,g.y,20*o);y.addColorStop(0,"#ffffff"),y.addColorStop(.45,"#ffe68a"),y.addColorStop(1,"rgba(255,215,90,0)"),e.fillStyle=y,e.beginPath(),e.arc(g.x,g.y,20*o,0,Math.PI*2),e.fill(),t>0&&Math.random()<.85&&this.embers.push({x:g.x,y:g.y,vx:(Math.random()-.5)*60*o,vy:(16+Math.random()*38)*o,life:.48+Math.random()*.4,size:(1.5+Math.random()*2.3)*o})}e.restore()}}if(this.started&&d>=2.35&&d<6.75){let s=d>5.85?1-de((d-5.85)/.9):1;if(s>0){let l=u.bodyColor||"#e8f2ff",x=u.light||"#ffe48a",g=u.ribbonColor||"#d4ebff";e.save();for(let y=0;y<this.buildParticles.length;y++){let k=this.buildParticles[y],C=de((d-(k.startT-.45))/.45);if(C<=0)continue;let b=_t((d-k.startT)/k.dur),P=J(k.sx+(k.tx-k.sx)*b,k.sy+(k.ty-k.sy)*b,k.sz+(k.tz-k.sz)*b),U=.62+.38*Math.sin(this.clock*3.2+k.phase),q=k.size*o*(b<1?1.35-.35*b:.85);e.fillStyle=k.bright?x:y%3===0?g:l,e.globalAlpha=C*s*U*(b<1?.88:.42),k.bright?(e.beginPath(),e.arc(P.x,P.y,q*.72,0,Math.PI*2),e.fill()):e.fillRect(P.x-q*.5,P.y-q*.5,q,q)}e.restore()}}if(this.treeDecor(e,this.clock,qt(d)),this.started&&d>=5&&d<7.05){let s=wt((d-5)/2),l=this.introPoint(s),x=e.createRadialGradient(l.x,l.y,1,l.x,l.y,16*o);x.addColorStop(0,"#ffffff"),x.addColorStop(.5,u.ribbonColor||"#ffe49a"),x.addColorStop(1,"rgba(255,220,120,0)"),e.fillStyle=x,e.beginPath(),e.arc(l.x,l.y,16*o,0,Math.PI*2),e.fill()}if(this.started&&d>=5)for(let s of this.stageOrns){let l=de((d-s.popT)/.38);if(l<=0)continue;let x=J(Math.cos(s.a)*s.rad,Math.sin(s.a)*s.rad,.88+8.62*s.u);this.firedOrns.has(s.idx)||(this.firedOrns.add(s.idx),this._spawnBurst(x.x,x.y,8,["#fff6cc","#ffe07a",s.color]));let g=Math.max(0,xi(l)),y=Math.max(3.2,x.scale*.115*v)*g;e.save(),e.translate(x.x,x.y),e.rotate(Math.sin(this.clock*2.2+s.sway)*.12),e.globalAlpha=Math.min(.92,l*1.8),e.shadowColor=s.color,e.shadowBlur=8*o,e.fillStyle=s.color,s.kind==="star"?(this._drawStarShape(e,0,0,y*1.35,y*.58),e.fill()):s.kind==="bell"?(e.beginPath(),e.moveTo(-y*.75,y*.65),e.quadraticCurveTo(-y*.65,-y*.75,0,-y*.9),e.quadraticCurveTo(y*.65,-y*.75,y*.75,y*.65),e.closePath(),e.fill(),e.fillStyle="#fff6d6",e.beginPath(),e.arc(0,y*.75,y*.28,0,Math.PI*2),e.fill()):s.kind==="diamond"?(e.beginPath(),e.moveTo(0,-y*1.3),e.lineTo(y*.85,0),e.lineTo(0,y*1.3),e.lineTo(-y*.85,0),e.closePath(),e.fill()):(e.beginPath(),e.arc(0,0,y,0,Math.PI*2),e.fill(),e.fillStyle="rgba(255,255,255,.72)",e.beginPath(),e.arc(-y*.3,-y*.3,y*.28,0,Math.PI*2),e.fill()),e.restore()}if(this.started&&d>=7){this.firedStar||(this.firedStar=!0,this._spawnBurst(H.x,H.y,46,["#ffffff","#fff7c2","#ffe066",u.topperColor||"#ffd466"]),this.shockwaves.push({x:H.x,y:H.y,maxR:Math.min(r,a)*.24,life:.92,maxLife:.92,color:u.topperColor||"#ffe680"}));let s=de((d-7)/.65);if(s<1){let k=(1-s)*1.1,C=e.createRadialGradient(H.x,H.y,2,H.x,H.y,56*o*(.6+s*.8));C.addColorStop(0,`rgba(255,252,220,${k*.9})`),C.addColorStop(.45,`rgba(255,222,110,${k*.4})`),C.addColorStop(1,"rgba(255,222,110,0)"),e.fillStyle=C,e.beginPath(),e.arc(H.x,H.y,56*o*(.6+s*.8),0,Math.PI*2),e.fill()}let l=Math.max(16,Math.min(38,Math.min(r,a)*.042))*v,x=this.engine.project(-1.55*v,.4*v,.52),g=this.engine.project(-.75*v,1.15*v,.44),y=this.engine.project(1.38*v,.65*v,.48);this._drawGiftBox(e,x.x,x.y,l*1.08,"#d64545","#ffe48f",de((d-7.08)/.85)),this._drawGiftBox(e,g.x,g.y,l*.82,"#508fd4","#fff6e0",de((d-7.24)/.85)),this._drawGiftBox(e,y.x,y.y,l*.92,"#c9a050","#fff2cc",de((d-7.38)/.85)),d>=7.6&&this.giftHits.push({x:x.x,y:x.y,r:Math.max(24,l*.95),index:0},{x:g.x,y:g.y,r:Math.max(22,l*.85),index:1},{x:y.x,y:y.y,r:Math.max(24,l*.9),index:2})}if(this.started&&d>=6.5&&Array.isArray(u.wishes)&&u.wishes.length){let s=de((d-6.5)/.9);u.wishes.forEach((l,x)=>{let g=.18+x*.21%.62,y=3.65*Math.pow(1-g*.94,.89),k=x*2.25+.65,C=J(Math.cos(k)*y,Math.sin(k)*y,.88+8.62*g),b=.84+.22*Math.sin(this.clock*2.8+x*1.6),P=Math.max(5.5,C.scale*.11*v)*b,U=l.color||"#ffe49c";e.save(),e.globalAlpha=s*.92;let q=e.createRadialGradient(C.x,C.y,1,C.x,C.y,P*2.8);q.addColorStop(0,"#ffffff"),q.addColorStop(.32,U),q.addColorStop(1,"rgba(255,220,140,0)"),e.fillStyle=q,e.beginPath(),e.arc(C.x,C.y,P*2.8,0,Math.PI*2),e.fill(),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(C.x,C.y-P*1.35),e.lineTo(C.x+P*.32,C.y-P*.32),e.lineTo(C.x+P*1.35,C.y),e.lineTo(C.x+P*.32,C.y+P*.32),e.lineTo(C.x,C.y+P*1.35),e.lineTo(C.x-P*.32,C.y+P*.32),e.lineTo(C.x-P*1.35,C.y),e.lineTo(C.x-P*.32,C.y-P*.32),e.closePath(),e.fill(),e.restore(),this.wishHits.push({x:C.x,y:C.y,r:Math.max(22,P*3.2),wish:l})})}for(let s=this.flyingWishes.length-1;s>=0;s--){let l=this.flyingWishes[s];t>0&&(l.t+=t*1.35);let x=de(l.t),g=_t(x),y=J(l.tx,l.ty,l.tz),k=r*.5,C=a*.84,b=k+(y.x-k)*g,P=C+(y.y-C)*g-Math.sin(x*Math.PI)*a*.14;e.save();let U=e.createRadialGradient(b,P,1,b,P,18*o);U.addColorStop(0,"#ffffff"),U.addColorStop(.45,l.color),U.addColorStop(1,"rgba(255,220,120,0)"),e.fillStyle=U,e.beginPath(),e.arc(b,P,18*o,0,Math.PI*2),e.fill(),e.restore(),x>=1&&(this._spawnBurst(y.x,y.y,22,["#ffffff",l.color,"#ffe8a4"]),this.flyingWishes.splice(s,1))}let G=this.started?de((d-2.4)/1.6):.25;if(G>0&&u.snow!==0){e.save(),e.fillStyle="#ffffff";let s=this.mouseX*r,l=this.mouseY*a,x=Math.min(r,a)*.19;for(let g of this.interactiveSnow){if(t>0&&!this.paused){let y=(u.particleWind||0)*45e-5;if(g.y+=g.vy*t*g.depth*(u.particleSpeed?u.particleSpeed/100:1),g.x+=(g.vx+y+this.mouseVX*.026*g.depth+Math.sin(this.clock*.85+g.phase)*.008)*t,this.mouseActive){let k=g.x*r,C=g.y*a,b=k-s,P=C-l,U=Math.hypot(b,P);if(U>1&&U<x){let q=(1-U/x)*t*.22*g.depth;g.x+=b/U*q+this.mouseVX*.018*t,g.y+=P/U*q+this.mouseVY*.014*t}}g.y>1.03&&(g.y=-.03,g.x=Math.random()),g.y<-.04&&(g.y=1.02),g.x>1.03&&(g.x=-.03),g.x<-.03&&(g.x=1.03)}e.globalAlpha=g.alpha*G,e.beginPath(),e.arc(g.x*r,g.y*a,g.r*o*.75,0,Math.PI*2),e.fill()}e.restore()}for(let s=this.shockwaves.length-1;s>=0;s--){let l=this.shockwaves[s];if(t>0&&(l.life-=t),l.life<=0){this.shockwaves.splice(s,1);continue}let x=1-l.life/l.maxLife;e.save(),e.strokeStyle=l.color,e.globalAlpha=(1-x)*.42,e.lineWidth=(1.5*(1-x)+.4)*o,e.beginPath(),e.arc(l.x,l.y,l.maxR*_t(x),0,Math.PI*2),e.stroke(),e.restore()}for(let s=this.embers.length-1;s>=0;s--){let l=this.embers[s];if(t>0&&(l.life-=t,l.x+=l.vx*t,l.y+=l.vy*t),l.life<=0){this.embers.splice(s,1);continue}e.globalAlpha=de(l.life*1.8),e.fillStyle="#ffeaa0",e.beginPath(),e.arc(l.x,l.y,l.size,0,Math.PI*2),e.fill()}for(let s=this.bursts.length-1;s>=0;s--){let l=this.bursts[s];if(t>0&&(l.life-=t,l.x+=l.vx*t,l.y+=l.vy*t,l.vy+=260*t*o),l.life<=0){this.bursts.splice(s,1);continue}e.globalAlpha=de(l.life/.42),e.fillStyle=l.color,e.beginPath(),e.arc(l.x,l.y,l.size*(l.life/l.maxLife+.32),0,Math.PI*2),e.fill()}if(e.globalAlpha=1,d<7.4)return;let V=this.ease((d-7.4)/.95),ee=WinterCore.photoPositions(this.images.length);this.images.forEach((s,l)=>{if(!s)return;let x=ee[l],g=x.x*2.7*v,y=x.z*2.7*v,k=.88+(x.y*2.4-.88)*v,C=this.engine.project(g*Y+y*j,-g*j+y*Y,k),b=C.scale*.85*v,P=b*1.2;e.save(),e.globalAlpha=V,e.translate(C.x,C.y),e.rotate(Math.sin(l+1)*.07),e.fillStyle="#eeebe5",e.fillRect(-b/2,-P/2,b,P);let U=Math.min(s.naturalWidth,s.naturalHeight);e.drawImage(s,(s.naturalWidth-U)/2,(s.naturalHeight-U)/2,U,U,-b*.44,-P*.44,b*.88,b*.88),e.restore(),this.hits.push({x:C.x,y:C.y,w:b,h:P,index:l})})}render(t={},e=0){let r=this.started?this.elapsed:0;this.engine.render(this.clock,{stage:qt(r),angle:this.angle,particleTime:this.particleClock,galaxyTime:this.galaxyClock,windOffset:this.windOffset,...t}),this.drawOverlay(e),this.frames++}draw(t,e,r,{elapsed:a=this.elapsed,clock:u=this.clock}={}){let d={elapsed:this.elapsed,clock:this.clock};try{this.elapsed=a,this.clock=u,this.render({width:e,height:r},0),t.drawImage(this.canvas,0,0,e,r),t.drawImage(this.overlay,0,0,e,r)}finally{Object.assign(this,d),this.resize(),this.render({},0)}}getStats(){return{...this.engine.stats(),frames:this.frames,contextLost:!!this.contextLost}}frame(t){let e=Math.min((t-(this.last||t))/1e3,.06);if(this.last=t,!document.hidden&&this.active&&!this.contextLost){if(this.mouseVX*=Math.exp(-e*4.5),this.mouseVY*=Math.exp(-e*4.5),this.started&&!this.paused){let r=this.readState();this.clock+=e,this.particleClock+=e*r.particleSpeed/100,this.galaxyClock+=e*r.galaxySpeed/100,this.windOffset+=e*(r.particleWind/100+this.pointerWind*.75),this.pointerWind*=Math.exp(-e*2.4),this.elapsed<12&&(this.elapsed=Math.min(12,this.elapsed+e*r.speed/100),this.onProgress(this.elapsed)),this.dirty=!0}this.dirty&&(!this.drawTime||t-this.drawTime>15)&&(this.render({},e),this.drawTime=t,this.dirty=!1)}requestAnimationFrame(r=>this.frame(r))}};var ot=class{constructor(t){this.beforeEnter=t,this.active=!1,this.pending=!1,this.sequence=0,this.button=document.getElementById("clear-screen-btn"),this.button.addEventListener("click",()=>this.enter()),addEventListener("popstate",()=>{this.pending=!1,this.active&&this.restore(!1)}),addEventListener("keydown",r=>{r.key!=="Escape"||!this.active||(r.preventDefault(),r.stopImmediatePropagation(),this.exit())},{capture:!0});let e=()=>matchMedia("(pointer:coarse)").matches||matchMedia("(max-width:767px)").matches;document.addEventListener("pointerdown",r=>{this.ignoreClick=!1,this.tap=this.active&&e()?{id:r.pointerId,x:r.clientX,y:r.clientY,moved:!1}:null},{capture:!0}),document.addEventListener("pointermove",r=>{this.tap?.id===r.pointerId&&Math.hypot(r.clientX-this.tap.x,r.clientY-this.tap.y)>10&&(this.tap.moved=!0)},{capture:!0}),document.addEventListener("pointercancel",()=>{this.tap=null},{capture:!0}),document.addEventListener("pointerup",r=>{let a=this.tap;this.tap=null,!(!this.active||!a||a.id!==r.pointerId)&&(this.ignoreClick=!0,!a.moved&&(r.target.dispatchEvent(new PointerEvent("pointercancel",{bubbles:!0,pointerId:r.pointerId,pointerType:r.pointerType})),r.preventDefault(),r.stopImmediatePropagation(),this.exit()))},{capture:!0}),document.addEventListener("click",r=>{if(this.ignoreClick){this.ignoreClick=!1,r.preventDefault(),r.stopImmediatePropagation();return}this.active&&e()&&(r.preventDefault(),r.stopImmediatePropagation(),this.exit())},{capture:!0})}enter(){if(!(this.active||this.pending)){this.beforeEnter?.(),this.token=++this.sequence,this.ownsEntry=!1;try{let t=history.state;history.pushState({...t&&typeof t=="object"?t:{},__winterLetterClear:this.token},"",location.href),this.ownsEntry=!0}catch{}this.active=!0,document.body.classList.add("clear-screen-mode"),this.button.setAttribute("aria-pressed","true"),document.querySelector(document.body.dataset.scene==="card"?"#card-gl":"#tree-canvas")?.focus({preventScroll:!0})}}restore(t){this.active=!1,this.ownsEntry=!1,this.tap=null,document.body.classList.remove("clear-screen-mode"),this.button.setAttribute("aria-pressed","false"),t&&this.button.focus({preventScroll:!0})}exit(){if(!this.active)return;let t=this.ownsEntry&&history.state?.__winterLetterClear===this.token;if(this.restore(!0),t){this.pending=!0;try{history.back()}catch{this.pending=!1}setTimeout(()=>{this.pending=!1},350)}}getStats(){return{active:this.active,pending:this.pending}}};function wi(n,t){return new Promise((e,r)=>n.toBlob(a=>a?e(a):r(Error("\u56FE\u7247\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5")),t))}var rt=class{constructor(){this.last=null;let t=document.querySelector("#png-btn span");t&&(t.textContent="PNG")}imageLabel(){return"PNG"}download(t,e){let r=URL.createObjectURL(t),a=document.createElement("a");a.href=r,a.download=e,document.body.append(a);try{a.click()}finally{a.remove(),setTimeout(()=>URL.revokeObjectURL(r),6e4)}return this.last={kind:"file",channel:"browser-download",confirmed:!1,bytes:t.size},{message:"\u5DF2\u53D1\u8D77\u6587\u4EF6\u4E0B\u8F7D"}}async image(t,e){this.last={kind:"image",stage:"preparing"};let r=this.download(await wi(t,"image/png"),e);return this.last={...this.last,kind:"image",format:"png",stage:"requested",width:t.width,height:t.height},{message:r.message.replace("\u6587\u4EF6","\u56FE\u7247")}}errorMessage(t){return t?.name==="AbortError"?"\u5DF2\u53D6\u6D88\u4FDD\u5B58":t?.message||"\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"}getStats(){return this.last?{...this.last}:null}};var nt=n=>Math.max(0,Math.min(1,n));function Vt(n){let t=n.trim().replace(/^#/,"");return/^[\da-f]{6}$/i.test(t)?"#"+t.toLowerCase():/^[\da-f]{3}$/i.test(t)?"#"+[...t].map(e=>e+e).join("").toLowerCase():null}function Mt(n){let t=[1,3,5].map(Y=>parseInt(n.slice(Y,Y+2),16)/255),[e,r,a]=t,u=Math.max(...t),d=Math.min(...t),v=u-d,E=0;return v&&(E=u===e?((r-a)/v+6)%6:u===r?(a-e)/v+2:(e-r)/v+4),{h:E*60,s:u?v/u:0,v:u}}function Yt({h:n,s:t,v:e}){let r=n/60%6,a=e*t,u=a*(1-Math.abs(r%2-1)),d=e-a;return"#"+(r<1?[a,u,0]:r<2?[u,a,0]:r<3?[0,a,u]:r<4?[0,u,a]:r<5?[u,0,a]:[a,0,u]).map(E=>Math.round((E+d)*255).toString(16).padStart(2,"0")).join("")}var Mi=`
:root{--z-color-picker:35}
.color-trigger{display:inline-flex;align-items:center;justify-content:center;width:44px;min-width:44px;height:44px;padding:7px;border:1px solid var(--line);border-radius:4px;background:transparent;cursor:pointer;touch-action:manipulation}
.color-trigger>span{width:100%;height:100%;border-radius:2px;box-shadow:inset 0 0 0 1px #80808055;pointer-events:none}
.color-trigger:active{opacity:.7}.color-trigger:disabled{opacity:.4;cursor:default}
.color-field,.color-dialog{-webkit-tap-highlight-color:transparent}
.color-picker-backdrop{position:fixed;inset:0;z-index:var(--z-color-picker);background:#08080c66}
.color-dialog{box-sizing:border-box;position:fixed;inset:auto;top:calc(var(--ui-visible-top,0px) + var(--ui-visible-height,100vh) * .5);left:50%;transform:translate(-50%,-50%);margin:0;width:min(336px,calc(100vw - 32px));max-height:calc(var(--ui-visible-height,100vh) - 32px);overflow:auto;overscroll-behavior:contain;padding:16px;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:8px;z-index:var(--z-color-picker);font:14px/1.5 "Segoe UI","Microsoft YaHei",sans-serif}
.color-dialog::backdrop{background:#08080c66}
.color-dialog:focus{outline:1px solid var(--line);outline-offset:0}
.color-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.color-heading h2{font-size:16px;font-weight:500;margin:0}.color-heading button{min-width:44px;min-height:44px;padding:0;color:var(--muted);font-size:13px}
.color-plane{position:relative;height:160px;border-radius:4px;background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent),hsl(var(--color-hue),100%,50%);touch-action:none;cursor:crosshair;outline-offset:3px;user-select:none;-webkit-user-select:none}
.color-cursor{box-sizing:border-box;position:absolute;width:16px;height:16px;border:2px solid #fff;box-shadow:0 0 0 1px #222;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none}
.color-hue-label{display:flex;align-items:center;gap:14px;font-size:12px;margin:12px 0}
.color-hue-label input{flex:1;min-width:0;width:auto;height:44px;margin:0;appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer;touch-action:pan-y}
.color-hue-label input::-webkit-slider-runnable-track{height:12px;border:1px solid #80808055;border-radius:3px;background:linear-gradient(to right,red,#ff0,#0f0,#0ff,#00f,#f0f,red)}
.color-hue-label input::-moz-range-track{height:12px;border:1px solid #80808055;border-radius:3px;background:linear-gradient(to right,red,#ff0,#0f0,#0ff,#00f,#f0f,red)}
.color-hue-label input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:16px;height:24px;margin-top:-7px;border:2px solid var(--ink);border-radius:3px;background:var(--paper)}
.color-hue-label input::-moz-range-thumb{width:12px;height:20px;border:2px solid var(--ink);border-radius:3px;background:var(--paper)}
.color-hex-label{display:block;margin-bottom:12px;font-size:12px}
.color-hex-row{display:flex;align-items:center;gap:10px;margin-top:6px}.color-preview{flex:none;box-sizing:border-box;width:44px;height:44px;border:1px solid #80808066;border-radius:4px}
.color-hex-row input{box-sizing:border-box;width:100%;min-width:0;height:44px;border:1px solid var(--line);border-radius:4px;padding:0 10px;background:transparent;color:var(--ink);font:16px/1.4 Consolas,monospace}
.color-hex-row input[aria-invalid=true]{border-color:var(--ink)}.color-error{font-size:12px;color:var(--ink);margin:6px 0 0}
.color-presets{display:grid;grid-template-columns:repeat(5,minmax(44px,1fr));gap:8px;margin:0 0 16px}
.color-presets button{height:44px;min-width:44px;box-sizing:border-box;padding:7px;border:1px solid var(--line);border-radius:4px;background:transparent;touch-action:manipulation}
.color-presets span{display:block;width:100%;height:100%;border-radius:2px;box-shadow:inset 0 0 0 1px #80808055;pointer-events:none}
.color-presets button[aria-pressed=true]{border-color:var(--ink)}
.color-presets button:active{opacity:.7}
.color-apply{width:100%;min-height:44px;padding:10px;background:var(--ink);color:var(--paper);border-radius:4px;font-size:14px}
.color-apply:active{opacity:.8}.color-apply:disabled{opacity:.4;cursor:default}
.color-dialog :is(button,input,.color-plane):focus-visible{outline:2px solid var(--ink);outline-offset:3px}
@media(hover:hover){.color-heading button:hover{color:var(--ink)}.color-presets button:hover,.color-trigger:hover{border-color:var(--muted)}}
`,at=class{constructor(){if(this.entries=[],this.input=null,!document.getElementById("color-picker-style")){let e=document.createElement("style");e.id="color-picker-style",e.textContent=Mi,document.head.append(e)}this.dialog=document.createElement("dialog"),this.dialog.className="color-dialog",this.dialog.id="color-dialog",this.dialog.tabIndex=-1,this.dialog.setAttribute("aria-labelledby","color-dialog-title"),this.dialog.innerHTML=`<div class="color-heading"><h2 id="color-dialog-title">\u9009\u62E9\u989C\u8272</h2><button type="button" data-color-cancel>\u53D6\u6D88</button></div>
      <div class="color-plane" tabindex="0" role="group" aria-label="\u9009\u8272\u533A\u57DF\uFF0C\u5DE6\u53F3\u8C03\u6574\u9971\u548C\u5EA6\uFF0C\u4E0A\u4E0B\u8C03\u6574\u660E\u6697"><span class="color-cursor"></span></div>
      <label class="color-hue-label">\u8272\u76F8<input data-color-hue type="range" min="0" max="360" step="1" aria-label="\u8272\u76F8"></label>
      <label class="color-hex-label">\u8272\u53F7<span class="color-hex-row"><span class="color-preview" aria-hidden="true"></span><input data-color-hex type="text" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="7" aria-describedby="color-error"></span></label>
      <p id="color-error" class="color-error" role="status" hidden>\u8BF7\u8F93\u5165 3 \u4F4D\u6216 6 \u4F4D\u5341\u516D\u8FDB\u5236\u8272\u53F7</p>
      <div class="color-presets" role="group" aria-label="\u5E38\u7528\u989C\u8272"></div><button type="button" class="color-apply">\u5B8C\u6210</button>`,this.backdrop=document.createElement("div"),this.backdrop.className="color-picker-backdrop",this.backdrop.hidden=!0,document.body.append(this.backdrop,this.dialog);let t=e=>this.dialog.querySelector(e);this.plane=t(".color-plane"),this.cursor=t(".color-cursor"),this.hue=t("[data-color-hue]"),this.hex=t("[data-color-hex]"),this.preview=t(".color-preview"),this.apply=t(".color-apply"),this.error=t(".color-error"),this.cancel=t("[data-color-cancel]");for(let[e,r]of[["#08090d","\u591C\u8272"],["#faf9f7","\u7EB8\u767D"],["#d6edff","\u51B0\u84DD"],["#e5b8cf","\u6D45\u7C89"],["#dcb66b","\u6696\u91D1"]]){let a=document.createElement("button");a.type="button",a.dataset.colorPreset=e,a.setAttribute("aria-label",r+" "+e),a.setAttribute("aria-pressed","false");let u=document.createElement("span");u.style.backgroundColor=e,a.append(u),a.onclick=()=>{this.hsv=Mt(e),this.update()},t(".color-presets").append(a)}for(let e of document.querySelectorAll('input[type="color"][data-field]')){let r=e.closest("label"),a=r?.textContent.trim()||"\u989C\u8272",u=document.createElement("button"),d=document.createElement("span");u.type="button",u.className="color-trigger",u.dataset.colorFor=e.id,u.setAttribute("aria-haspopup","dialog"),u.setAttribute("aria-controls",this.dialog.id),u.append(d);let v={input:e,button:u,swatch:d,title:a};e.hidden=!0,e.after(u),this.entries.push(v),(r||u).addEventListener("click",E=>{e.disabled||(E.preventDefault(),this.open(v))}),e.addEventListener("input",()=>this.sync()),e.addEventListener("change",()=>this.sync())}this.hue.oninput=()=>{this.hsv.h=Number(this.hue.value),this.update()},this.hex.oninput=()=>{let e=Vt(this.hex.value);this.apply.disabled=!e,this.hex.setAttribute("aria-invalid",String(!e)),e&&(this.hsv=Mt(e),this.error.hidden=!0,this.update(!1))},this.hex.onblur=()=>{this.error.hidden=!!Vt(this.hex.value)},this.cancel.onclick=()=>this.close(!1),this.apply.onclick=()=>{this.apply.disabled||this.close(!0)},this.backdrop.onclick=()=>this.close(!1),this.dialog.addEventListener("cancel",e=>{e.preventDefault(),this.close(!1)}),this.dialog.addEventListener("click",e=>{if(e.target!==this.dialog)return;let r=this.dialog.getBoundingClientRect();(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)&&this.close(!1)}),this.dialog.addEventListener("keydown",e=>{if(e.stopPropagation(),e.key==="Escape"&&(e.preventDefault(),this.close(!1)),e.key==="Enter"&&e.target===this.hex&&!this.apply.disabled&&(e.preventDefault(),this.close(!0)),e.key==="Tab"){let r=[...this.dialog.querySelectorAll('button:not(:disabled),input,[tabindex="0"]')],a=r[0],u=r.at(-1);document.activeElement===this.dialog?(e.preventDefault(),(e.shiftKey?u:a).focus()):e.shiftKey&&document.activeElement===a?(e.preventDefault(),u.focus()):!e.shiftKey&&document.activeElement===u&&(e.preventDefault(),a.focus())}}),this.plane.addEventListener("pointerdown",e=>{e.button===0&&(e.preventDefault(),this.pointer=e.pointerId,this.plane.setPointerCapture(e.pointerId),this.move(e))}),this.plane.addEventListener("pointermove",e=>{e.pointerId===this.pointer&&this.move(e)});for(let e of["pointerup","pointercancel","lostpointercapture"])this.plane.addEventListener(e,()=>{this.pointer=null});this.plane.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();let r=e.shiftKey?.1:.01;this.hsv.s=nt(this.hsv.s+(e.key==="ArrowRight"?r:e.key==="ArrowLeft"?-r:0)),this.hsv.v=nt(this.hsv.v+(e.key==="ArrowUp"?r:e.key==="ArrowDown"?-r:0)),this.update()}),this.sync()}sync(){for(let t of this.entries)t.swatch.style.backgroundColor=t.input.value,t.button.disabled=t.input.disabled,t.button.setAttribute("aria-label",t.title+"\uFF0C"+t.input.value)}open(t){this.input||t.input.disabled||(this.input=t.input,this.trigger=t.button,this.original=this.input.value,this.hsv=Mt(this.original),this.dialog.querySelector("h2").textContent=t.title,this.render(),this.modal=typeof this.dialog.showModal=="function",this.modal?this.dialog.showModal():(this.dialog.setAttribute("open",""),this.dialog.setAttribute("aria-modal","true"),this.backdrop.hidden=!1),this.dialog.scrollTop=0,this.dialog.focus({preventScroll:!0}))}render(t=!0){let e=Yt(this.hsv);this.plane.style.setProperty("--color-hue",this.hsv.h),this.cursor.style.left=this.hsv.s*100+"%",this.cursor.style.top=(1-this.hsv.v)*100+"%",this.hue.value=this.hsv.h,this.preview.style.backgroundColor=e,t&&(this.hex.value=e),this.hex.setAttribute("aria-invalid","false"),this.apply.disabled=!1,this.error.hidden=!0;for(let r of this.dialog.querySelectorAll("[data-color-preset]"))r.setAttribute("aria-pressed",String(r.dataset.colorPreset===e))}update(t=!0){this.render(t),this.setValue(Yt(this.hsv))}setValue(t){!this.input||this.input.value===t||(this.input.value=t,this.input.dispatchEvent(new Event("input",{bubbles:!0})),this.sync())}move(t){let e=this.plane.getBoundingClientRect();this.hsv.s=nt((t.clientX-e.left)/e.width),this.hsv.v=1-nt((t.clientY-e.top)/e.height),this.update()}close(t){this.input&&(t?this.input.dispatchEvent(new Event("change",{bubbles:!0})):this.setValue(this.original),this.input=null,this.pointer=null,this.modal?this.dialog.close():this.dialog.removeAttribute("open"),this.backdrop.hidden=!0,this.trigger.focus({preventScroll:!0}))}};var st=class{constructor(){this.probe=document.createElement("div"),this.probe.setAttribute("aria-hidden","true"),this.probe.style.cssText="position:fixed;bottom:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)",document.body.append(this.probe),this.schedule=()=>{this.frame||(this.frame=requestAnimationFrame(()=>{this.frame=0,this.update()}))};for(let t of["resize","orientationchange","pageshow"])window.addEventListener(t,this.schedule,{passive:!0});for(let t of["resize","scroll"])window.visualViewport?.addEventListener(t,this.schedule,{passive:!0});document.fonts?.ready.then(this.schedule),this.update()}update(){let t=window.visualViewport,e=window.innerHeight,r=Number(t?.offsetTop)||0,a=Number(t?.height)||e,u=Math.min(e,r+a),d=matchMedia("(max-width:767px)").matches,v=getComputedStyle(this.probe),E=parseFloat(v.paddingBottom)||0,Y=parseFloat(v.paddingTop)||0,j=Math.max(d?18:24,E),J=this.probe.getBoundingClientRect().bottom,Z=j+Math.max(0,J-u),H=document.documentElement.style;H.setProperty("--ui-dock-bottom",Z+"px"),H.setProperty("--ui-visible-height",Math.max(1,Math.min(a,u-r))+"px"),H.setProperty("--ui-visible-top",r+"px"),H.setProperty("--ui-safe-top",Y+"px"),this.stats={height:e,visibleHeight:a,visibleBottom:u,dockBottom:Z,safeTop:Y,safeBottom:E}}getStats(){return{...this.stats}}};return ci(ki);})();
