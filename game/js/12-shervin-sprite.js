'use strict';
/* Shervin v2 sprite pipeline: six poses from the exact approved 3x2 reference sheet. */
(() => {
  const ATLAS_TEXT=new URL('../assets/shervin-atlas.jpg.b64',document.currentScript.src).href;
  // Source: game/Screenshot_20261201_235923_ChatGPT.jpg (1536x1024), 3 columns x 2 rows.
  const RECTS=[
    {x:0,y:0,w:512,h:512},{x:512,y:0,w:512,h:512},{x:1024,y:0,w:512,h:512},
    {x:0,y:512,w:512,h:512},{x:512,y:512,w:512,h:512},{x:1024,y:512,w:512,h:512}
  ];
  const LABELS=['ایستادن','آماده‌باش','دویدن','حرکت سریع','خم‌شدن / حمله','ایستادن دوم'];
  const source=new Image(),frames=[];
  let ready=false,error=null;
  function trimFrame(rect,index){
    const raw=document.createElement('canvas');raw.width=rect.w;raw.height=rect.h;
    const rc=raw.getContext('2d',{willReadFrequently:true});
    rc.drawImage(source,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);
    const image=rc.getImageData(0,0,rect.w,rect.h),px=image.data;
    const seen=new Uint8Array(rect.w*rect.h),queue=new Int32Array(rect.w*rect.h);
    let head=0,tail=0;
    function isBackground(i){
      const r=px[i],g=px[i+1],b=px[i+2];
      const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
      return hi<62 && hi-lo<42;
    }
    function add(x,y){
      if(x<0||y<0||x>=rect.w||y>=rect.h)return;
      const p=y*rect.w+x,i=p*4;
      if(seen[p]||!isBackground(i))return;
      seen[p]=1;queue[tail++]=p;
    }
    for(let x=0;x<rect.w;x++){add(x,0);add(x,rect.h-1);}
    for(let y=1;y<rect.h-1;y++){add(0,y);add(rect.w-1,y);}
    while(head<tail){
      const p=queue[head++],x=p%rect.w,y=(p/rect.w)|0;
      const i=p*4;px[i+3]=0;
      add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);
    }
    let minX=rect.w,minY=rect.h,maxX=-1,maxY=-1;
    for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++){
      const i=(y*rect.w+x)*4;
      if(px[i+3]>0){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    }
    rc.putImageData(image,0,0);
    if(maxX<minX||maxY<minY)throw new Error('Empty frame '+index);
    const pad=5,x0=Math.max(0,minX-pad),y0=Math.max(0,minY-pad);
    const w=Math.min(rect.w-x0,maxX-x0+pad+1),h=Math.min(rect.h-y0,maxY-y0+pad+1);
    const trimmed=document.createElement('canvas');trimmed.width=w;trimmed.height=h;
    trimmed.getContext('2d').drawImage(raw,x0,y0,w,h,0,0,w,h);
    return {canvas:trimmed,width:w,height:h,label:LABELS[index]};
  }
  function build(){
    try{RECTS.forEach((r,i)=>frames.push(trimFrame(r,i)));ready=true;window.dispatchEvent(new CustomEvent('shervin-sprite-ready'));}
    catch(e){error=e;console.error('Shervin sprite preparation failed:',e);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:e.message}));}
  }
  source.onload=build;
  source.onerror=()=>{error=new Error('مرجع تصویری شروین از دادهٔ داخلی بارگذاری نشد.');console.error(error);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:error.message}));};
  fetch(ATLAS_TEXT,{cache:'no-store'}).then(response=>{
    if(!response.ok)throw new Error('HTTP '+response.status+' while loading '+ATLAS_TEXT);
    return response.text();
  }).then(base64=>{
    const clean=base64.replace(/\s/g,'');
    const mime=clean.startsWith('iVBORw0KGgo')?'image/png':clean.startsWith('/9j/')?'image/jpeg':null;
    if(!mime)throw new Error('Invalid PNG/JPEG base64 atlas data');
    source.src='data:'+mime+';base64,'+clean;
  }).catch(e=>{error=e;console.error('Shervin atlas data fetch failed:',e);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:e.message}));});
  function draw(ctx,index,cx,baseline,height,flip=1,alpha=1){
    if(!ready)return false;
    const f=frames[Math.max(0,Math.min(frames.length-1,index|0))],w=height*f.width/f.height;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(cx,baseline);ctx.scale(flip<0?-1:1,1);
    ctx.drawImage(f.canvas,-w/2,-height,w,height);ctx.restore();return true;
  }
  function makeSheet(){
    if(!ready)return null;
    const cell=248,sheet=document.createElement('canvas');sheet.width=cell*6;sheet.height=cell;
    const ctx=sheet.getContext('2d');
    frames.forEach((f,i)=>{const h=Math.min(cell-8,f.height),w=h*f.width/f.height;ctx.drawImage(f.canvas,i*cell+(cell-w)/2,cell-h-4,w,h);});
    return sheet;
  }
  window.ShervinSprite={get ready(){return ready;},get error(){return error;},get frames(){return frames;},labels:LABELS,draw,makeSheet};
  if(document.getElementById('c')){
    // Preserve the original vector renderer as a safe fallback while the atlas loads or if it fails.
    const drawHeroFallback=window.drawHero;
    window.drawHero=function drawHeroSprite(){
      if(!ready){if(typeof drawHeroFallback==='function')return drawHeroFallback();return;}
      const moving=Math.abs(P.vx);let frame=0;
      if(P.dying)frame=4;else if(P.dashT>0)frame=3;else if(P.squash>0||P.attackAnim>0)frame=4;
      else if(!P.onGround)frame=2;else if(moving>2.7)frame=(Math.floor(anim/7)%2)?2:3;
      else if(moving>0.45)frame=(Math.floor(anim/12)%2)?1:0;else frame=(Math.floor(anim/90)%2)?5:0;
      if(P.onGround&&!P.dying){X.fillStyle='rgba(0,0,0,0.42)';X.beginPath();X.ellipse(P.x+9,P.y+31,14,3,0,0,TAU);X.fill();}
      draw(X,frame,P.x+9,P.y+31,P.dying?54:60,P.f,P.hurtT>0&&P.hurtT%6<3?0.45:1);
      if(P.attackAnim>0){const p=1-P.attackAnim/10;X.save();X.translate(P.x+9,P.y-4);X.scale(P.f,1);X.strokeStyle='rgba(225,235,245,'+(0.65*(1-p))+')';X.lineWidth=2.2;X.beginPath();X.arc(7,0,31,-1.15+p*0.45,0.65+p*0.45);X.stroke();X.restore();}
    };
  }
})();