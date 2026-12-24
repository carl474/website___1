(()=> {
const $=Lab.$;
let img=null, points=[], idx=0, playing=false, last=0, raf=null, animationStream=null;
const src=$("imageCanvas"), srcCtx=src.getContext("2d"), line=$("lineCanvas"), lineCtx=line.getContext("2d");
const W=src.width,H=src.height, dirs=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
function fitImage(image,canvas,context){const s=Math.min(canvas.width/image.width,canvas.height/image.height);const w=image.width*s,h=image.height*s;context.fillStyle="#fff";context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h)}
$("imageFile").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;img=new Image();img.onload=()=>{fitImage(img,src,srcCtx);lineCtx.fillStyle="#fff";lineCtx.fillRect(0,0,W,H);$("imageStatus").textContent=`Эх зураг ачааллаа (${img.width}×${img.height}). Одоо “Зураас боловсруулах” товч дар.`};img.src=URL.createObjectURL(f)});
$("threshold").addEventListener("input",e=>$("thresholdOut").textContent=e.target.value);
function makeBinary(){
 const im=srcCtx.getImageData(0,0,W,H),d=im.data,thr=Number($("threshold").value),mode=$("lineMode").value;
 const gray=new Uint8Array(W*H),bin=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++){const k=i*4;gray[i]=Math.round(.299*d[k]+.587*d[k+1]+.114*d[k+2])}
 if(mode==="dark"){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(gray[y*W+x]<thr)bin[y*W+x]=1;
 }else{
   // Sobel gradient magnitude: converts a normal portrait/photo into a line/edge map.
   for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const a=y*W+x;
    const gx=-gray[a-W-1]+gray[a-W+1]-2*gray[a-1]+2*gray[a+1]-gray[a+W-1]+gray[a+W+1];
    const gy=-gray[a-W-1]-2*gray[a-W]-gray[a-W+1]+gray[a+W-1]+2*gray[a+W]+gray[a+W+1];
    if(Math.hypot(gx,gy)>thr*4)bin[a]=1;
   }
 }
 return {bin};
}
function components(bin){
 const seen=new Uint8Array(W*H),out=[],queue=new Int32Array(W*H);
 for(let start=0;start<bin.length;start++){
  if(!bin[start]||seen[start])continue;
  let head=0,tail=0;queue[tail++]=start;seen[start]=1;const comp=[];
  while(head<tail){const p=queue[head++];comp.push(p);const x=p%W,y=(p/W)|0;
   for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H)continue;const q=ny*W+nx;if(bin[q]&&!seen[q]){seen[q]=1;queue[tail++]=q}}
  }
  if(comp.length>=3)out.push(comp);
 }
 return out.sort((a,b)=>b.length-a.length);
}
// Depth-first walk of each connected stroke. Every consecutive pair is adjacent
// (the walk backtracks at branches), unlike row-by-row pixel sorting.
function orderedWalk(comp,bin){
 const inComp=new Set(comp),visited=new Set(),start=comp.reduce((best,p)=>{const x=p%W,y=(p/W)|0,bx=best%W,by=(best/W)|0;return y<by||(y===by&&x<bx)?p:best},comp[0]);
 const path=[start],stack=[{p:start,next:0}];visited.add(start);
 while(stack.length){
  const top=stack[stack.length-1],p=top.p,x=p%W,y=(p/W)|0;let moved=false;
  while(top.next<8){const [dx,dy]=dirs[top.next++],nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H)continue;const q=ny*W+nx;if(inComp.has(q)&&!visited.has(q)){visited.add(q);path.push(q);stack.push({p:q,next:0});moved=true;break}}
  if(!moved){stack.pop();if(stack.length)path.push(stack[stack.length-1].p)}
 }
 return path;
}
function buildSignal(){
 if(!img){$("imageStatus").textContent="Эхлээд өөрийн зургаа оруулна уу.";return}
 const {bin}=makeBinary(),comps=components(bin);
 lineCtx.fillStyle="#fff";lineCtx.fillRect(0,0,W,H);
 const pix=[];for(let i=0;i<bin.length;i++)if(bin[i]){const x=i%W,y=(i/W)|0;lineCtx.fillStyle="#111";lineCtx.fillRect(x,y,1,1)}
 let ordered=[];const selected=comps.filter(c=>c.length>=4).slice(0,100);
 selected.forEach((comp,ci)=>{const walk=orderedWalk(comp,bin);if(walk.length){if(ordered.length){const a=ordered[ordered.length-1],b=walk[0],ax=a%W,ay=(a/W)|0,bx=b%W,by=(b/W)|0,dist=Math.hypot(bx-ax,by-ay),steps=Math.max(1,Math.ceil(dist/3));for(let s=1;s<steps;s++){const t=s/steps;ordered.push(Math.round(ay+(by-ay)*t)*W+Math.round(ax+(bx-ax)*t))}}ordered.push(...walk)}});
 if(ordered.length<3){$("imageStatus").textContent="Зураас хангалттай илэрсэнгүй. Threshold-ийг тохируулж эсвэл илүү тод line-art зураг оруулна уу.";return}
 // Fit coordinates to the complex plane while preserving aspect ratio.
 const xy=ordered.map(p=>({x:p%W,y:(p/W)|0})),minX=Math.min(...xy.map(p=>p.x)),maxX=Math.max(...xy.map(p=>p.x)),minY=Math.min(...xy.map(p=>p.y)),maxY=Math.max(...xy.map(p=>p.y));
 const scale=1/Math.max(1,maxX-minX,maxY-minY),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 points=xy.map(p=>({re:(p.x-cx)*scale,im:-(p.y-cy)*scale}));
 // Draw ordered polyline overlay on line-art preview.
 lineCtx.strokeStyle="#e28a32";lineCtx.lineWidth=1.2;lineCtx.beginPath();points.forEach((p,i)=>{const x=W/2+p.re/scale,y=H/2-p.im/scale;i?lineCtx.lineTo(x,y):lineCtx.moveTo(x,y)});lineCtx.stroke();
 Lab.complexData=points.map(p=>({re:p.re,im:p.im}));idx=0;drawComplex();draw3d();
 $("complexCount").textContent=points.length;
 $("imageStatus").textContent=`Боловсруулалт дууслаа: ${comps.length} холбоост хэсгээс ${selected.length} хэсгийг сонгож, хөрш пикселүүдээр дараалсан ${points.length} комплекс түүвэр үүсгэлээ.`;
}
function plotTransform(p,w,h){const s=Math.min(w,h)*.42;return [w/2+p.re*s,h/2-p.im*s]}
function drawComplex(){
 const c=$("complexCanvas"),x=Lab.clear(c),w=c.width,h=c.height;
 x.strokeStyle="#dce3eb";x.beginPath();x.moveTo(25,h/2);x.lineTo(w-20,h/2);x.moveTo(w/2,15);x.lineTo(w/2,h-20);x.stroke();
 x.fillStyle="#7b8794";x.font="12px Arial";x.fillText("Re{z}",w-58,h/2-8);x.fillText("Im{z}",w/2+8,20);
 if(!points.length)return;
 // Reveal only the samples reached so far: the plane starts empty and the
 // trajectory is drawn progressively by the moving complex point.
 const xy=points.map(p=>plotTransform(p,w,h));
 const k=Math.min(idx,points.length-1);
 if(k>0){x.strokeStyle="#e28a32";x.lineWidth=2.2;x.lineCap="round";x.lineJoin="round";x.beginPath();xy.slice(0,k+1).forEach((p,i)=>{i?x.lineTo(...p):x.moveTo(...p)});x.stroke();}
 const p=xy[k];x.fillStyle="#e28a32";x.beginPath();x.arc(p[0],p[1],5,0,Math.PI*2);x.fill();
 $("complexRe").textContent=points[k].re.toFixed(4);$("complexIm").textContent=points[k].im.toFixed(4);
}
function draw3d(){
 const c=$("signal3d"),x=Lab.clear(c),w=c.width,h=c.height;if(!points.length)return;
 // Oblique projection of (Re, Im, normalized time) into a 2-D canvas.
 const s=Math.min(w*.32,h*.55),N=points.length,project=(p,n)=>{const t=n/Math.max(1,N-1);return [w*.48+(p.re-p.im)*s*.78,h*.76-(p.re+p.im)*s*.34-t*h*.55]};
 x.strokeStyle="#dce3eb";x.lineWidth=1;x.beginPath();x.moveTo(w*.48,h*.76);x.lineTo(w*.88,h*.76);x.moveTo(w*.48,h*.76);x.lineTo(w*.17,h*.58);x.moveTo(w*.48,h*.76);x.lineTo(w*.48,h*.12);x.stroke();
 x.fillStyle="#6f7c89";x.font="13px Arial";x.fillText("Re{z[n]}",w*.87,h*.8);x.fillText("Im{z[n]}",w*.08,h*.56);x.fillText("n (time)",w*.49,h*.1);
 const k=Math.min(idx,points.length-1);
 if(k>0){x.strokeStyle="#2764d8";x.lineWidth=2;x.lineCap="round";x.lineJoin="round";x.beginPath();points.slice(0,k+1).forEach((p,i)=>{const q=project(p,i);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.stroke();}
 const end=project(points[k],k);x.fillStyle="#e28a32";x.beginPath();x.arc(end[0],end[1],5,0,Math.PI*2);x.fill();
}
function tick(t){if(!playing)return;if(t-last>Math.max(8,90-Number($("complexSpeed").value)*4)){idx=Math.min(idx+1,points.length-1);drawComplex();draw3d();last=t;if(idx>=points.length-1){playing=false;$("playComplex").textContent="▶ Эхнээс нь зурах";return}}raf=requestAnimationFrame(tick)}
$("extractContour").onclick=buildSignal;
$("playComplex").onclick=()=>{if(!points.length)return alert("Эхлээд зургаа боловсруулна уу.");if(idx>=points.length-1)idx=0;playing=!playing;$("playComplex").textContent=playing?"Ⅱ Түр зогсоох":"▶ Хоосноос зурах";if(playing){last=0;raf=requestAnimationFrame(tick)}else cancelAnimationFrame(raf)};
$("resetComplex").onclick=()=>{playing=false;cancelAnimationFrame(raf);idx=0;$("playComplex").textContent="▶ Хоосноос зурах";drawComplex();draw3d()};
$("downloadComplex").onclick=()=>{if(!Lab.complexData.length)return alert("Эхлээд зураас боловсруулна уу.");Lab.download("complex_signal_z_n.csv",Lab.csv([["n","real_x_n","imag_y_n"],...Lab.complexData.map((p,i)=>[i,p.re,p.im])]))};
// Capture the actual animated canvas frames. WebM is supported by current Chrome/Firefox;
// convert to MP4 or GIF before submission if the instructor requires those exact formats.
$("downloadAnimation").onclick=async()=>{
 if(!points.length)return alert("Эхлээд зураас боловсруулна уу.");
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return alert("Таны browser canvas бичлэгийг дэмжихгүй байна.");
 const c=document.createElement("canvas");c.width=720;c.height=480;const cx=c.getContext("2d"),stream=c.captureStream(24);
 let mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";
 const rec=new MediaRecorder(stream,{mimeType:mime}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const done=new Promise(resolve=>rec.onstop=resolve);rec.start();
 const total=points.length,step=Math.max(1,Math.ceil(total/240));
 for(let i=0;i<total;i+=step){cx.fillStyle="#fff";cx.fillRect(0,0,c.width,c.height);cx.fillStyle="#202a36";cx.font="bold 20px Arial";cx.fillText("Complex signal  z[n] = x[n] + j y[n]",24,34);cx.strokeStyle="#dce3eb";cx.beginPath();cx.moveTo(40,240);cx.lineTo(680,240);cx.moveTo(360,60);cx.lineTo(360,430);cx.stroke();const coords=points.slice(0,i+1).map(p=>plotTransform(p,c.width,c.height));cx.strokeStyle="#2764d8";cx.lineWidth=2;cx.beginPath();coords.forEach((p,j)=>{j?cx.lineTo(...p):cx.moveTo(...p)});cx.stroke();if(coords.length){const q=coords[coords.length-1];cx.fillStyle="#e28a32";cx.beginPath();cx.arc(q[0],q[1],6,0,Math.PI*2);cx.fill()}cx.fillStyle="#667";cx.font="14px Arial";cx.fillText(`n = ${i} / ${total-1}`,24,460);await new Promise(r=>setTimeout(r,1000/24))}
 rec.stop();await done;const blob=new Blob(chunks,{type:"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="complex_signal_animation.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);stream.getTracks().forEach(t=>t.stop());
};
drawComplex();draw3d();
})();