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
  // Painted blade, measured on the approved sheet (cell space). hx/hy is the fist; tx/ty is the tip.
  const BLADES=[
    {hx:248,hy:238,tx:448,ty:418},
    {hx:256,hy:234,tx:456,ty:406},
    {hx:276,hy:260,tx:450,ty:436},
    {hx:260,hy:246,tx:466,ty:418},
    {hx:238,hy:238,tx:460,ty:386},
    {hx:298,hy:238,tx:486,ty:412}
  ];
  const source=new Image(),frames=[];
  let ready=false,error=null;
  function erasePaintedBlade(rc,index){
    const b=BLADES[index];
    const dx=b.tx-b.hx,dy=b.ty-b.hy,len=Math.hypot(dx,dy)||1;
    const nx=-dy/len,ny=dx/len,half=28;
    const sx=b.hx-dx/len*36,sy=b.hy-dy/len*36;
    const ex=b.tx+dx/len*18,ey=b.ty+dy/len*18;
    rc.save();
    rc.globalCompositeOperation='destination-out';
    rc.beginPath();
    rc.moveTo(sx+nx*half,sy+ny*half);
    rc.lineTo(ex+nx*half,ey+ny*half);
    rc.lineTo(ex-nx*half,ey-ny*half);
    rc.lineTo(sx-nx*half,sy-ny*half);
    rc.closePath();
    rc.fill();
    rc.beginPath();
    rc.arc(b.hx+dx/len*8,b.hy+dy/len*8,22,0,Math.PI*2);
    rc.fill();
    rc.restore();
  }
  function trimFrame(rect,index){
    const raw=document.createElement('canvas');raw.width=rect.w;raw.height=rect.h;
    const rc=raw.getContext('2d',{willReadFrequently:true});
    rc.drawImage(source,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);
    // Remove only the fixed blade from the derived runtime frame; the approved source artwork stays untouched.
    erasePaintedBlade(rc,index);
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
    const b=BLADES[index];
    const rest=Math.atan2(b.ty-b.hy,b.tx-b.hx);
    return {canvas:trimmed,width:w,height:h,offsetX:x0,offsetY:y0,label:LABELS[index],handX:b.hx,handY:b.hy,rest};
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
  function drawWeaponLayer(ctx,f,width,height,weaponKey,attackAnim){
    const activeKey=['sword','gun','sed','stone','mol'].includes(weaponKey)?weaponKey:'sword';
    const scale=height/f.height;
    const hx=(f.handX-f.offsetX)*scale-width/2;
    const hy=(f.handY-f.offsetY)*scale-height;
    const rest=f.rest||0.9;
    const p=attackAnim>0?Math.max(0,Math.min(1,1-attackAnim/14)):-1;
    let angle=rest;
    if(activeKey==='sword'&&p>=0){
      if(p<0.38)angle=rest-1.15+(p/0.38)*1.15;
      else if(p<0.68)angle=rest+((p-0.38)/0.30)*0.42;
      else angle=rest+0.42-((p-0.68)/0.32)*0.42;
    }else if(activeKey!=='sword'){
      angle=rest*0.22+0.18;
    }
    ctx.save();ctx.translate(hx,hy);ctx.rotate(angle);ctx.scale(scale,scale);
    if(activeKey==='sword'){
      ctx.fillStyle='#8a5a28';ctx.fillRect(-36,-5,40,10);
      ctx.fillStyle='#c69a62';ctx.fillRect(-32,-3,30,3);
      ctx.strokeStyle='#8a5a28';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(2,-14);ctx.lineTo(2,14);ctx.stroke();
      ctx.fillStyle='#d5dde7';ctx.beginPath();ctx.moveTo(4,-5);ctx.lineTo(188,-5);ctx.lineTo(214,0);ctx.lineTo(188,5);ctx.lineTo(4,5);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(16,-1.4,168,2);
    }else if(activeKey==='gun'){
      ctx.fillStyle='#24242b';ctx.fillRect(-4,-9,78,16);ctx.fillRect(16,5,16,22);
      ctx.fillStyle='#686873';ctx.fillRect(2,-7,64,4);ctx.fillStyle='#111116';ctx.fillRect(68,-5,16,5);
    }else if(activeKey==='sed'){
      ctx.fillStyle='#cfe6f0';ctx.beginPath();ctx.roundRect(-2,-9,58,18,5);ctx.fill();
      ctx.fillStyle='#e86fb5';ctx.fillRect(10,-6,32,12);ctx.strokeStyle='#9ab';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(56,0);ctx.lineTo(68,0);ctx.stroke();
    }else if(activeKey==='stone'){
      ctx.fillStyle='#8a8a92';ctx.strokeStyle='#4a4a52';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-4,2);ctx.lineTo(8,-12);ctx.lineTo(28,-8);ctx.lineTo(34,8);ctx.lineTo(16,18);ctx.lineTo(0,12);ctx.closePath();ctx.fill();ctx.stroke();
    }else if(activeKey==='mol'){
      ctx.fillStyle='rgba(70,150,90,0.95)';ctx.beginPath();ctx.roundRect(0,-14,22,40,6);ctx.fill();
      ctx.fillStyle='#d8c8a0';ctx.fillRect(5,-20,12,8);ctx.fillStyle='#ff9a2a';ctx.beginPath();ctx.arc(11,-24,7,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function draw(ctx,index,cx,baseline,height,flip=1,alpha=1,weaponKey=null,attackAnim=null){
    if(!ready)return false;
    const f=frames[Math.max(0,Math.min(frames.length-1,index|0))],w=height*f.width/f.height;
    const activeWeapon=weaponKey||(typeof P!=='undefined'?P.weapon:'sword');
    const activeAttack=attackAnim===null?(typeof P!=='undefined'?P.attackAnim:0):attackAnim;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(cx,baseline);ctx.scale(flip<0?-1:1,1);
    ctx.drawImage(f.canvas,-w/2,-height,w,height);
    drawWeaponLayer(ctx,f,w,height,activeWeapon,activeAttack||0);
    ctx.restore();return true;
  }
  function makeSheet(){
    if(!ready)return null;
    const cell=248,sheet=document.createElement('canvas');sheet.width=cell*6;sheet.height=cell;
    const ctx=sheet.getContext('2d');
    frames.forEach((f,i)=>{const h=Math.min(cell-8,f.height);draw(ctx,i,i*cell+cell/2,cell-4,h,1,1,'sword',0);});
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
      const attackProgress=P.attackAnim>0?1-P.attackAnim/14:-1;
      const bodyLean=attackProgress>=0?Math.sin(attackProgress*Math.PI)*0.055*P.f:0;
      X.save();X.translate(P.x+9,P.y+31);X.rotate(bodyLean);X.translate(-(P.x+9),-(P.y+31));
      draw(X,frame,P.x+9,P.y+31,P.dying?54:60,P.f,P.hurtT>0&&P.hurtT%6<3?0.45:1,P.weapon,P.attackAnim);
      X.restore();
      if(P.attackAnim>0){const p=1-P.attackAnim/10;X.save();X.translate(P.x+9,P.y-4);X.scale(P.f,1);X.strokeStyle='rgba(225,235,245,'+(0.65*(1-p))+')';X.lineWidth=2.2;X.beginPath();X.arc(7,0,31,-1.15+p*0.45,0.65+p*0.45);X.stroke();X.restore();}
    };
  }
})();
