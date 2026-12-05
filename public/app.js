const $ = (s) => document.querySelector(s);
const types = ["cache","point","signal"];
let objects = [], boxScale = 1, boxOpacity = 18, paused = false;
function generate(){
  objects = Array.from({length:15},(_,i)=>({id:i+1,type:types[i%3],x:8+Math.random()*84,y:8+Math.random()*84,distance:Math.round(25+Math.random()*475)}));
  render(); log("GENERATED","15 neue simulierte Demo-Marker erstellt.");
}
function enabled(type){return document.querySelector('[data-layer="'+type+'"]').checked}
function render(){
  const max=Number($("#range").value), visible=objects.filter(o=>o.distance<=max);
  const host=$("#markers"); host.replaceChildren();
  visible.forEach((o,index)=>{
    const marker=document.createElement("i"); marker.className="marker "+o.type;
    marker.style.left=o.x+"%"; marker.style.top=o.y+"%"; marker.style.animationDelay=(index*.09)+"s";
    marker.title=(o.type==="cache"?"Chest demo":o.type==="point"?"Demo point":"Demo signal")+" · "+o.distance+" m";
    if(o.type==="cache"){
      const box=document.createElement("span"); box.className="chest-box";
      box.style.width=(92*boxScale)+"px"; box.style.height=(62*boxScale)+"px";
      box.style.background="rgba(22,137,232,"+(boxOpacity/100)+")";
      const label=document.createElement("span"); label.className="chest-label"; label.textContent="✦ CHEST · DEMO";
      const distance=document.createElement("span"); distance.className="chest-distance"; distance.textContent=o.distance+"m";
      box.append(label,distance); marker.append(box);
    }
    marker.hidden=!enabled(o.type); host.append(marker);
  });
  const counts=Object.fromEntries(types.map(t=>[t,visible.filter(o=>o.type===t&&enabled(t)).length]));
  const total=Object.values(counts).reduce((a,b)=>a+b,0);
  $("#count").textContent=String(total).padStart(2,"0");
  $("#layers").textContent=String(types.filter(enabled).length).padStart(2,"0");
  $("#chestCount").textContent=String(counts.cache).padStart(2,"0");
  $("#rangeStat").textContent=max+" m"; $("#rangeCaption").textContent=max+" M"; $("#rangeValue").textContent=max+" m";
  $("#rangeRing").style.width=(max/500*88)+"%";
  [["cache","Chest"],["point","Point"],["signal","Signal"]].forEach(([type,label])=>{
    $("#bar"+label).style.width=(counts[type]/5*100)+"%"; $("#bar"+label+"Count").textContent=counts[type];
  });
}
function log(tag,message){
  const row=document.createElement("p"), b=document.createElement("b"), span=document.createElement("span"), time=document.createElement("time");
  b.textContent=tag; span.textContent=message; time.textContent=new Date().toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"});
  row.append(b,span,time); $("#events").prepend(row);
  while($("#events").children.length>6) $("#events").lastElementChild.remove();
}
document.querySelectorAll("[data-layer]").forEach(input=>input.addEventListener("change",()=>{render();log("LAYER",input.dataset.layer+(input.checked?" enabled":" hidden"));}));
$("#range").addEventListener("input",render); $("#range").addEventListener("change",()=>log("RANGE","Demo radius: "+$("#range").value+" m"));
$("#scale").addEventListener("input",e=>{boxScale=Number(e.target.value)/100;$("#scaleValue").textContent=e.target.value+"%";document.querySelectorAll(".chest-box").forEach(b=>{b.style.width=92*boxScale+"px";b.style.height=62*boxScale+"px";});});
$("#opacity").addEventListener("input",e=>{boxOpacity=Number(e.target.value);$("#opacityValue").textContent=boxOpacity+"%";document.querySelectorAll(".chest-box").forEach(b=>b.style.background="rgba(22,137,232,"+(boxOpacity/100)+")");});
$("#motionToggle").addEventListener("change",e=>{paused=!e.target.checked;$("#radar").classList.toggle("paused",paused);$("#pauseBtn").textContent=paused?"▶ Resume animation":"Ⅱ Pause animation";log("MOTION",paused?"Animations paused":"Animations resumed");});
$("#pauseBtn").addEventListener("click",()=>{$("#motionToggle").checked=paused;$("#motionToggle").dispatchEvent(new Event("change"));});
$("#refresh").addEventListener("click",generate);
$("#applyReset").addEventListener("click",()=>{
  document.querySelectorAll("[data-layer]").forEach(x=>x.checked=true);
  $("#range").value=250;$("#scale").value=100;$("#opacity").value=18;$("#motionToggle").checked=true;
  boxScale=1;boxOpacity=18;paused=false;$("#radar").classList.remove("paused");
  $("#scaleValue").textContent="100%";$("#opacityValue").textContent="18%";$("#pauseBtn").textContent="Ⅱ Pause animation";
  render();log("RESET","Alle visuellen Einstellungen zurückgesetzt.");
});
$("#clearLog").addEventListener("click",()=>{$("#events").replaceChildren();log("LOG","Aktivitätsprotokoll geleert.");});
document.querySelectorAll(".nav").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));button.classList.add("active");
  const target=document.getElementById(button.dataset.target);if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
}));
generate();log("READY","TOKEN sandbox bereit. Alle Markerpositionen sind simuliert.");
