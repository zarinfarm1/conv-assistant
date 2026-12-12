'use strict';
/* Shervin v2 sprite: approved poses, plus separate weapon frames. No painted-sword overlay. */
(() => {
  const ATLAS_TEXT=new URL('../assets/shervin-atlas-v5.png.b64',document.currentScript.src).href;
  // 6 columns x 6 rows, 512px cells.
  // 0-5  locomotion with empty hand
  // 6-11 same poses with the approved sword
  // 12 sword windup, 13 sword slash
  // 14 gun, 15 sedative, 16 stone, 17 molotov (held)
  // 18-23 same poses as 6-11 with the sword sheathed (hilt), 24 hilt windup, 25 hilt strike
  // 26 gun fire, 27 sedative fire, 28 stone throw, 29 molotov throw
  // 30 spare: sword sheathed at the hip (not used yet)
  const COLS=6, CELL=512;
  const LABELS=[
    'بدون سلاح · ایستادن','بدون سلاح · آماده‌باش','بدون سلاح · دویدن','بدون سلاح · حرکت سریع','بدون سلاح · خم‌شدن','بدون سلاح · ایستادن دوم',
    'شمشیر · ایستادن','شمشیر · آماده‌باش','شمشیر · دویدن','شمشیر · حرکت سریع','شمشیر · خم‌شدن','شمشیر · ایستادن دوم',
    'شمشیر · آماده‌سازی ضربه','شمشیر · ضربه',
    'تفنگ','داروی بیهوشی','سنگ','مولوتوف',
    'قبضه · ایستادن','قبضه · آماده‌باش','قبضه · دویدن','قبضه · حرکت سریع','قبضه · خم‌شدن','قبضه · ایستادن دوم',
    'قبضه · آماده‌سازی ضربه','قبضه · ضربه',
    'شلیک تفنگ','شلیک بیهوشی','پرتاب سنگ','پرتاب مولوتوف','شمشیر در غلاف روی کمر (ذخیره)'
  ];
  const WEAPON_FRAME={gun:14,sed:15,stone:16,mol:17};
  const ATTACK_FRAME={gun:26,sed:27,stone:28,mol:29};
  // Poses whose arm sticks out: anchor to the cell, not the trimmed box, so the body does not jump.
  const ANCHORED=new Set([14,15,16,17,26,27,28,29,30]);
  const source=new Image(),frames=[];
  let ready=false,error=null;
  function trimFrame(rect,index){
    const raw=document.createElement('canvas');raw.width=rect.w;raw.height=rect.h;
    const rc=raw.getContext('2d',{willReadFrequently:true});
    rc.drawImage(source,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);
    const image=rc.getImageData(0,0,rect.w,rect.h),px=image.data;
    // v4 atlas carries real transparency: never remove pixels by colour (the armour is dark).
    let minX=rect.w,minY=rect.h,maxX=-1,maxY=-1;
    for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++){
      const i=(y*rect.w+x)*4;
      if(px[i+3]>8){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
    }
    if(maxX<minX||maxY<minY)throw new Error('Empty frame '+index);
    const pad=5,x0=Math.max(0,minX-pad),y0=Math.max(0,minY-pad);
    const w=Math.min(rect.w-x0,maxX-x0+pad+1),h=Math.min(rect.h-y0,maxY-y0+pad+1);
    const trimmed=document.createElement('canvas');trimmed.width=w;trimmed.height=h;
    trimmed.getContext('2d').drawImage(raw,x0,y0,w,h,0,0,w,h);
    return {canvas:trimmed,width:w,height:h,offsetX:x0,offsetY:y0,label:LABELS[index]};
  }
  function build(){
    try{
      const rects=[];
      for(let i=0;i<LABELS.length;i++){
        const c=i%COLS,r=(i/COLS)|0;
        rects.push({x:c*CELL,y:r*CELL,w:CELL,h:CELL});
      }
      rects.forEach((r,i)=>frames.push(trimFrame(r,i)));
      ready=true;window.dispatchEvent(new CustomEvent('shervin-sprite-ready'));
    }catch(e){error=e;console.error('Shervin sprite preparation failed:',e);window.dispatchEvent(new CustomEvent('shervin-sprite-error',{detail:e.message}));}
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
  function resolveFrame(index,weaponKey){
    const frame=Math.max(0,Math.min(frames.length-1,index|0));
    if(weaponKey==null||weaponKey==='none'||weaponKey==='')return frame;
    const weapon=['sword','hilt','gun','sed','stone','mol'].includes(weaponKey)?weaponKey:'sword';
    if(frame>=6)return frame;
    if(weapon==='sword')return frame+6;
    if(weapon==='hilt')return frame+18;
    if(frame>=2)return frame;
    return WEAPON_FRAME[weapon]||frame;
  }
  function draw(ctx,index,cx,baseline,height,flip=1,alpha=1,weaponKey=null){
    if(!ready)return false;
    const id=resolveFrame(index,weaponKey),f=frames[id];
    // One common scale for every pose (standing frame 0 = `height`), so crouched poses are not stretched.
    const scale=height/frames[0].height,w=f.width*scale,h=f.height*scale;
    ctx.save();ctx.globalAlpha*=alpha;ctx.translate(cx,baseline);ctx.scale(flip<0?-1:1,1);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const dx=ANCHORED.has(id)?(f.offsetX-frames[0].offsetX-frames[0].width/2)*scale:-w/2;
    ctx.drawImage(f.canvas,dx,-h,w,h);
    ctx.restore();return true;
  }
  function makeSheet(){
    if(!ready)return null;
    const cell=180,cols=6,sheet=document.createElement('canvas');
    sheet.width=cell*cols;sheet.height=cell*Math.ceil(frames.length/cols);
    const ctx=sheet.getContext('2d');
    frames.forEach((f,i)=>{const h=cell-24;draw(ctx,i,(i%cols)*cell+cell/2,((i/cols)|0)*cell+cell-4,h,1,1,'none');});
    return sheet;
  }
  window.ShervinSprite={get ready(){return ready;},get error(){return error;},get frames(){return frames;},labels:LABELS,draw,makeSheet};
  if(document.getElementById('c')){
    const drawHeroFallback=window.drawHero;
    window.drawHero=function drawHeroSprite(){
      if(!ready){if(typeof drawHeroFallback==='function')return drawHeroFallback();return;}
      const moving=Math.abs(P.vx);
      const loco=()=>{
        if(P.dying)return 4;
        if(P.dashT>0)return 3;
        if(!P.onGround)return 2;
        if(moving>2.7)return (Math.floor(anim/7)%2)?2:3;
        if(moving>0.45)return (Math.floor(anim/12)%2)?1:0;
        return (Math.floor(anim/90)%2)?5:0;
      };
      let frame;
      const attacking=P.attackAnim>0;
      const weapon=(attacking&&P.attackWeapon)||P.weapon||'sword';
      if(weapon==='sword'||weapon==='hilt'){
        const hilt=weapon==='hilt';
        if(attacking){
          // Same timing on hit and miss: 8 ticks windup, then 10 ticks strike.
          // (A hit used to look right only because hit-stop froze the windup.)
          frame=P.attackAnim>10?(hilt?24:12):(hilt?25:13);
        }else frame=(hilt?18:6)+loco();
      }else if(attacking){
        frame=ATTACK_FRAME[weapon];
      }else frame=moving<0.45?WEAPON_FRAME[weapon]:loco();
      if(P.onGround&&!P.dying){X.fillStyle='rgba(0,0,0,0.42)';X.beginPath();X.ellipse(P.x+9,P.y+31,14,3,0,0,TAU);X.fill();}
      draw(X,frame,P.x+9,P.y+31,P.dying?54:60,P.f,P.hurtT>0&&P.hurtT%6<3?0.45:1,'none');
    };
  }
})();
