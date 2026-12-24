(()=>{const $=Lab.$;function f(type,x){return type==="sin"?Math.sin(x):type==="cos"?Math.cos(x):type==="square"?x*x:type==="abs"?Math.abs(x):Math.sin(x)+.3*Math.sin(3*x)}
function draw(){const type=$("h1func").value,tr=$("h1transform").value,p=Number($("h1param").value)||0,rangeValue=$("h1range").value,custom=rangeValue==="custom",xmin=custom?Number($("h1xmin").value):-Number(rangeValue),xmax=custom?Number($("h1xmax").value):Number(rangeValue),N=500,base=[],out=[];if(!Number.isFinite(xmin)||!Number.isFinite(xmax)||xmax<=xmin){$("h1formula").textContent="x мужийн утга буруу байна: xmax нь xmin-ээс их байх ёстой.";Lab.drawSeries($("h1plot"),[]);return}for(let i=0;i<N;i++){const x=xmin+(xmax-xmin)*i/(N-1);let y=f(type,x),z=y,xx=x;switch(tr){case"mirrorx":z=f(type,-x);break;case"mirrorY":z=-y;break;case"scale":z=p*y;break;case"shiftY":z=y+p;break;case"shiftX":z=f(type,x-p);break;case"compress":z=f(type,p*x);break}base.push([x,y]);out.push([xx,z])}Lab.drawSeries($("h1plot"),[{points:base,color:"#2764d8"},{points:out,color:"#e28a32"}]);const names={identity:"g(x) = f(x)",mirrorx:"g(x) = f(−x)",mirrorY:"g(x) = −f(x)",scale:`g(x) = ${p}f(x)`,shiftY:`g(x) = f(x) + ${p}`,shiftX:`g(x) = f(x − ${p})`,compress:`g(x) = f(${p}x)`};$("h1formula").textContent=names[tr];const explain={mirrorx:"y-тэнхлэгээр тольдоно: оролтын x-ийн тэмдэг солигдоно.",mirrorY:"x-тэнхлэгээр тольдоно: функцийн гаралтын тэмдэг солигдоно.",scale:"Босоо чиглэлд |k| дахин сунгах/шахах; k сөрөг бол x-тэнхлэгээр давхар тольдоно.",shiftY:"Графикийг босоо чиглэлд C хэмжээгээр шилжүүлнэ.",shiftX:"Графикийг баруун тийш x₀ хэмжээгээр шилжүүлнэ (x₀ сөрөг бол зүүн тийш).",compress:"Хэвтээ масштабыг өөрчилнө; |a| ихсэхэд график шахагдана."};$("h1explain").textContent=explain[tr]||"Суурь функц өөрчлөгдөөгүй."}
["h1func","h1transform","h1param","h1range","h1xmin","h1xmax"].forEach(id=>$(id).addEventListener("input",draw));
$("h1range").addEventListener("change",()=>{$("h1customRange").hidden=$("h1range").value!=="custom";draw()});

// Онолын хариултын урьдчилсан үнэлгээ: түлхүүр ойлголтуудыг шалгаж, 0–10 оноо өгнө.
function normalizeAnswer(value){return (value||"").toLowerCase().replace(/[өү]/g,m=>m==="ө"?"ө":"ү").replace(/[^\p{L}\p{N}]+/gu," ").trim()}
function hasAny(text,terms){return terms.some(term=>text.includes(normalizeAnswer(term)))}
function scoreGroups(answer,groups,maxPoints){
  const text=normalizeAnswer(answer);let earned=0;const details=[];
  for(const group of groups){const hit=hasAny(text,group.terms);if(hit)earned+=group.points;details.push({label:group.label,hit,points:group.points})}
  return {score:Math.min(maxPoints,earned),details};
}
function evaluateHw1(){
  const a=$("hw1a").value,b=$("hw1b").value,c=$("hw1c").value;
  const q1=scoreGroups(a,[
    {label:"Хэмжигдэхүүн эсвэл физик үзэгдлийн өөрчлөлтийг илэрхийлдэг",terms:["хэмжигдэхүүн","физик үзэгдэл","өөрчлөлт","үзэгдлийн төлөв","мэдээлэл агуул"],points:.8},
    {label:"Хугацаа эсвэл орон зайн хувьсагчаас хамаардаг",terms:["хугацаа","цаг хугацаа","орон зай","байрлал","хамаар"],points:.7},
    {label:"Математик функцээр загварчилж болдгийг дурдсан",terms:["функц","s(t)","x(t)","y(t)"],points:.5},
    {label:"Бодит дохионы жишээ өгсөн",terms:["дуу","яриа","температур","зүрхний","экг","хүчдэл","гэрэл","даралт","мэдрэгч"],points:.6},
    {label:"Дохиотой төстэй ойлголтыг ялгаж тайлбарласан",terms:["дохио биш","дохио гэж үзэхгүй","ялгаа","тээгч","эх үүсвэр","дохионы эх үүсвэр"],points:.4}
  ],3);
  const q2=scoreGroups(b,[
    {label:"Функц нь оролт ба гаралтын хамаарал гэдгийг тодорхойлсон",terms:["оролт","гаралт","хамаарал","харгалзуул","утга оноодог"],points:.9},
    {label:"Оролт бүрт ганц гаралт харгалзах нөхцөлийг дурдсан",terms:["нэг утга","ганц утга","цорын ганц","зөвхөн нэг","тус бүрт нэг"],points:.7},
    {label:"Функц ба тэгшитгэлийн ялгааг тайлбарласан",terms:["тэгшитгэл","ялгаатай","шийд","үл мэдэгдэх","тэнцэтгэл"],points:.7},
    {label:"Функцийг томьёо, график, хүснэгтээр дүрсэлж болдгийг дурдсан",terms:["томьёо","график","хүснэгт","диаграм","алгоритм"],points:.5},
    {label:"Ойлгомжтой жишээ эсвэл тайлбар өгсөн",terms:["жишээ","оролтод","гаралтад","температур","хурд","зай"],points:.2}
  ],3);
  const q3=scoreGroups(c,[
    {label:"f(−x): y тэнхлэгээр тольдох",terms:["f(-x)","y тэнхлэг","босоо тэнхлэг","хэвтээ толь"],points:.7},
    {label:"−f(x): x тэнхлэгээр тольдох",terms:["-f(x)","x тэнхлэг","хэвтээ тэнхлэг","босоо толь"],points:.7},
    {label:"k f(x): босоо масштаб өөрчлөх",terms:["kf(x)","k f(x)","босоо сунгах","босоо шахах","далайц"],points:.7},
    {label:"f(x)+C: босоо шилжилт",terms:["f(x)+c","f(x) + c","дээш","доош","босоо шилж"],points:.6},
    {label:"f(x−x₀): хэвтээ шилжилт",terms:["f(x-x0)","f(x-x₀)","хэвтээ шилж","баруун","зүүн"],points:.7},
    {label:"f(ax): хэвтээ масштаб өөрчлөх",terms:["f(ax)","хэвтээ шах","хэвтээ сун","a их","a>1","a<1"],points:.6}
  ],4);
  const total=Math.max(0,Math.min(10,q1.score+q2.score+q3.score));
  const box=$("hw1Feedback");
  const section=(title,result,max,answer,why)=>`<section class="feedback-part"><h3>${title} — ${result.score.toFixed(1)} / ${max} оноо</h3><ul>${result.details.map(d=>`<li class="${d.hit?"hit":"miss"}">${d.hit?"✓":"○"} ${d.label} (${d.points} оноо)</li>`).join("")}</ul><div class="model-answer"><b>Жишиг зөв хариулт</b><p>${answer}</p><b>Яагаад?</b><p>${why}</p></div></section>`;
  box.innerHTML=`<div class="score-banner"><div><small>Таны урьдчилсан үнэлгээ</small><strong>${total.toFixed(1)} / 10</strong></div><p>Оноо нь хариултад илэрсэн түлхүүр ойлголтод тулгуурласан автомат үнэлгээ. Багшийн эцсийн үнэлгээг орлохгүй.</p></div>`+
    section("1-р асуулт: Дохио",q1,3,"Дохио гэдэг нь мэдээлэл агуулж, хугацаа эсвэл орон зайн дагуу өөрчлөгдөх хэмжигдэхүүн буюу физик үзэгдлийн математик дүрслэл юм. Жишээ нь микрофоноор хэмжсэн дууны даралт, мэдрэгчийн температурын гаралт, зүрхний цахилгаан бичлэг.","Дохио нь дан ганц аналог/тоон гэсэн ангилал биш. Энэ нь мэдээлэл дамжуулж буй өөрчлөгдөх хэмжигдэхүүн юм. Дохионы эх үүсвэр эсвэл хэмжиж буй объект өөрөө дохио биш байж болно; тухайн объектын хэмжигдэх өөрчлөлт л дохио болно.")+
    section("2-р асуулт: Функц",q2,3,"Функц нь нэг олонлогийн элемент бүрт нөгөө олонлогийн яг нэг утгыг харгалзуулсан хамаарал юм. Функцийг томьёо, хүснэгт, график, дүрэм эсвэл алгоритмаар илэрхийлж болно.","Функц бол оролт-гаралтын хамаарлын дүрэм. Харин тэгшитгэл нь хоёр илэрхийлэл тэнцүү байх нөхцөл бөгөөд ихэвчлэн үл мэдэгдэхийн шийдийг олоход хэрэглэнэ. Тэгшитгэл функцийн графикийг тодорхойлж болох ч хоёр ойлголт ижил биш.")+
    section("3-р асуулт: Функцийн хувиргалт",q3,4,"f(−x) нь графикийг y тэнхлэгээр тольдоно; −f(x) нь x тэнхлэгээр тольдоно. kf(x) нь босоо масштабыг k дахин өөрчилнө. f(x)+C нь C хэмжээгээр дээш/доош шилжүүлнэ. f(x−x₀) нь x₀ хэмжээгээр баруун тийш (x₀ сөрөг бол зүүн тийш) шилжүүлнэ. f(ax) нь хэвтээ масштабыг өөрчилнө.","Хувиргалт бүр нь функцийн оролт эсвэл гаралтад үйлчилж графикийн байрлал, чиглэл, масштабыг өөрчилдөг. Оролтод үйлчлэх өөрчлөлтүүд хэвтээ чиглэлд, гаралтад үйлчлэх өөрчлөлтүүд босоо чиглэлд нөлөөлнө.");
  box.hidden=false;box.scrollIntoView({behavior:"smooth",block:"nearest"});
}
$("checkHw1Answers").addEventListener("click",evaluateHw1);
$("clearHw1Feedback").addEventListener("click",()=>{const box=$("hw1Feedback");box.hidden=true;box.innerHTML=""});

draw();})();