'use strict';
/* Shervin v2 sprite pipeline: six cells from the approved 3x2 reference atlas. */
(() => {
  // Resolve the atlas relative to this script, not the hosting page URL.
  const ATLAS_TEXT=new URL('../assets/shervin-atlas.jpg.b64',document.currentScript.src).href;
  const RECTS=[
    {x:23,y:27,w:342,h:340},{x:369,y:27,w:342,h:340},{x:715,y:27,w:342,h:340},
    {x:23,y:373,w:342,h:340},{x:369,y:373,w:342,h:340},{x:715,y:373,w:342,h:340}
  ];
  const LABELS=['ایستادن','راه‌رفتن','دویدن','خم‌شدن','شتاب / حرکت سریع','ایستادن دوم'];
  const source=new Image(),frames=[];
  let ready=false,error=null;
  function trimFrame(rect,index){
    const raw=document.createElement('canvas');raw.width=rect.w;raw.height=rect.h;
    const rc=raw.getContext('2d',{willReadFrequently:true});
    rc.drawImage(source,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);
    const image=rc.getImageData(0,0,rect.w,rect.h),px=image.data;
    let minX=rect.w,minY=rect.h,maxX=-1,maxY=-1;
    for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++){
      const i=(y*rect.w+x)*4,r=px[i],g=px[i+1],b=px[i+2];
      const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
      if(hi<18&&hi-lo<14)px[i+3]=0;
      else if(px[i+3]>0){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    }
    rc.putImageData(image,0,0);
    if(maxX<minX||maxY<minY)throw new Error('Empty frame '+index);
    const pad=2,x0=Math.max(0,minX-pad),y0=Math.max(0,minY-pad);
    const w=Math.min(rect.w-x0,maxX-x0+pad+1),h=Math.min(rect.h-y0,maxY-y0+pad+1);
    const trimmed=document.createElement('canvas');trimmed.width=w;trimmed.height=h;
    trimmed.getContext('2d').drawImage(raw,x0,y0,w,h,0,0,w,h);
    return {canvas:trimmed,width:w,height:h,label:LABELS[index]};
  }
  function build(){
    try{RECTS.forEach((r,i)=>frames.push(trimFrame(r,i)));ready=true;window.dispatchEvent(new CustomEvent('shervin-sprite-ready'));}
    catch(e){error=e;console.error('Shervin sprite preparation failed:',e);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:e.message}));}
  }
  // Fetch the atlas as same-origin text, then decode it as a data URL.
  // This avoids cross-origin redirects tainting the canvas before getImageData().
  source.onload=build;
  source.onerror=()=>{error=new Error('مرجع تصویری شروین از دادهٔ داخلی بارگذاری نشد.');console.error(error);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:error.message}));};
  fetch(ATLAS_TEXT,{cache:'no-store'}).then(response=>{
    if(!response.ok)throw new Error('HTTP '+response.status+' while loading '+ATLAS_TEXT);
    return response.text();
  }).then(base64=>{
    const clean=base64.replace(/\\s/g,'');
    if(!clean.startsWith('/9j/'))throw new Error('Invalid JPEG base64 atlas data');
    source.src='data:image/jpeg;base64,'+clean;
  }).catch(e=>{
    error=e;console.error('Shervin atlas data fetch failed:',e);
    window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:e.message}));
  });
  function draw(ctx,index,cx,baseline,height,flip=1,alpha=1){
    if(!ready)return false;
    const f=frames[Math.max(0,Math.min(frames.length-1,index|0))],w=height*f.width/f.height;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(cx,baseline);ctx.scale(flip<0?-1:1,1);
    ctx.drawImage(f.canvas,-w/2,-height,w,height);ctx.restore();return true;
  }
  function makeSheet(){
    if(!ready)return null;
    const cell=342,sheet=document.createElement('canvas');sheet.width=cell*3;sheet.height=cell*2;
    const ctx=sheet.getContext('2d');
    frames.forEach((f,i)=>{const h=Math.min(cell-8,f.height),w=h*f.width/f.height;ctx.drawImage(f.canvas,i%3*cell+(cell-w)/2,Math.floor(i/3)*cell+cell-h-4,w,h);});
    return sheet;
  }
  window.ShervinSprite={get ready(){return ready;},get error(){return error;},get frames(){return frames;},labels:LABELS,draw,makeSheet};
  if(document.getElementById('c')){
    window.drawHero=function drawHeroSprite(){
      if(!ready)return drawHeroVector();
      const moving=Math.abs(P.vx);let frame=0;
      if(P.dying)frame=3;else if(P.dashT>0)frame=4;else if(P.squash>0)frame=3;
      else if(!P.onGround)frame=2;else if(moving>2.7)frame=(Math.floor(anim/7)%2)?4:2;
      else if(moving>0.45)frame=(Math.floor(anim/12)%2)?5:1;else frame=(Math.floor(anim/42)%2)?5:0;
      if(P.onGround&&!P.dying){X.fillStyle='rgba(0,0,0,0.42)';X.beginPath();X.ellipse(P.x+9,P.y+31,13,3,0,0,TAU);X.fill();}
      draw(X,frame,P.x+9,P.y+31,P.dying?49:54,P.f,P.hurtT>0&&P.hurtT%6<3?0.45:1);
      if(P.attackAnim>0){const p=1-P.attackAnim/10;X.save();X.translate(P.x+9,P.y-4);X.scale(P.f,1);X.strokeStyle='rgba(225,235,245,'+(0.65*(1-p))+')';X.lineWidth=2.2;X.beginPath();X.arc(7,0,31,-1.15+p*0.45,0.65+p*0.45);X.stroke();X.restore();}
    };
  }
})();