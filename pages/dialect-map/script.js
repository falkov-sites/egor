/* ==================== ДАННЫЕ ==================== */
const districts = window.DISTRICTS_DATA;

const DISTRICT_KEYS = Object.keys(districts);
const CITY = {name:"Новосибирск", lat:55.0084, lng:82.9357};

/* Начальный зум карты: null — подобрать автоматически (вся область).
   Поставьте 7, 7.5 или 8, чтобы открывать карту ближе. */
const INITIAL_ZOOM = null;

/* Где показывать Новосибирск при открытии: доли видимой области (без панели).
   {x:0.5, y:0.5} — центр; x=0 — левый край, x=1 — правый; y=0 — верх, y=1 — низ.
   Например, {x:0.35, y:0.5} — левее центра. */
const INITIAL_CITY_POSITION = {x: 0.7, y: 0.5};

const PINK = ["#FBCFE8", "#F9A8D4", "#F472B6"];
const BLUE = ["#BFDBFE", "#93C5FD", "#60A5FA"];

function districtFill(name){
  const d = districts[name];
  if(!d) return "#D1D5DB"; // Плотный серый
  const family = d.color === "pink" ? PINK : BLUE;
  const words = d.words.length;
  const idx = Math.min(2, Math.max(0, Math.floor((words - 8) / 1.5)));
  return family[idx];
}

/* ==================== КАРТА ==================== */
const map = L.map("map",{zoomControl:false, zoomSnap:0.25}).setView([55.2,82.5],7);
L.control.zoom({position:"bottomleft"}).addTo(map);
// добавляем после zoom: Leaflet вставляет нижние контролы первыми, так копирайт окажется выше кнопок
map.attributionControl.setPosition("bottomleft");
map.attributionControl.setPrefix(false);
map.attributionControl.addAttribution('Границы: &copy; OpenStreetMap contributors');

// Esri World Street Map: тайлы OSM-волонтёров отдают 403, CARTO требует API key
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
  maxZoom: 19,
  attribution: 'Tiles &copy; Esri'
}).addTo(map);

const loading = document.getElementById("loading");
const sidebar = document.getElementById("sidebar");
const panelContent = document.getElementById("panelContent");

let currentMode = "map";
let currentDistrict = null;
let oblastLayer = null;

function findDistrictKey(name){
  // «Коченёвский» и «Коченевский» — один и тот же район
  const norm = s => (s||"").replace(/ё/g,"е").replace(/Ё/g,"Е");
  const strip = s => norm(s).replace("городской округ","").replace("муниципальный округ","").replace(" район","").trim();
  const clean = strip(name);
  if(!clean) return null;
  for(const key of DISTRICT_KEYS){
    // точное сравнение: иначе «Новосибирск» совпадает с «Новосибирский»
    if(clean === strip(key)) return key;
  }
  return null;
}

function buildLayer(geojson){
  return L.geoJSON(geojson,{
    style: f => {
      const key = findDistrictKey(f.properties.name);
      if (!key) {
        // СЕРЫЕ районы: плотная заливка + ЖИРНАЯ БЕЛАЯ ОБВОДКА
        return { color: "#FFFFFF", weight: 2.5, opacity: 1, fillColor: "#D1D5DB", fillOpacity: 0.9 };
      }
      // ЦВЕТНЫЕ районы: ЖИРНАЯ БЕЛАЯ ОБВОДКА
      return { color: "#FFFFFF", weight: 2.5, opacity: 1, fillColor: districtFill(key), fillOpacity: 0.95 };
    },
    onEachFeature:(f,layer)=>{
      const key = findDistrictKey(f.properties.name);
      if(!key){
        // Серые районы: название показываем только при наведении
        layer.bindTooltip(f.properties.name,{sticky:true,direction:"top",className:"district-label"});
        return;
      }
      
      // Маркер (капля) только для цветных
      const center = layer.getBounds().getCenter();
      L.marker(center, {
        icon: L.divIcon({
          className: "district-marker",
          html: `<div style="width:18px;height:18px;background:#2563EB;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        })
      }).addTo(map);

      layer.bindTooltip(key,{permanent:true,direction:"center",className:"district-label district-label--district",opacity:0.95});
      
      layer.on("click",()=>{
        if(currentMode!=="map") return;
        if(oblastLayer) oblastLayer.eachLayer(l => {
            if(findDistrictKey(l.feature.properties.name)) oblastLayer.resetStyle(l);
        });
        // При клике меняем обводку на синюю
        layer.setStyle({color:"#2563EB", weight:4, opacity:1, fillOpacity:1});
        currentDistrict=key;
        renderDistrict(key);
        if(sidebar.classList.contains("collapsed")) expandSidebar();
        try{map.flyToBounds(layer.getBounds(),{padding:[50,50],maxZoom:9,duration:0.6});}catch(e){}
      });
    }
  });
}

/* ==================== ПАНЕЛЬ СЛОВ ==================== */
function renderDistrict(name){
  const base=districts[name]||{words:[]};
  const words=[...base.words];

  panelContent.innerHTML=`
    <h2 class="district-name">${name}</h2>
    <div class="tabs">
      <button class="tab-button active" data-tab="meanings">📖 Слова</button>
      <button class="tab-button" data-tab="examples">💬 Примеры</button>
    </div>
    <div class="tab-panel active" id="meanings">
      ${words.map(w=>`<article class="word-card"><div class="word">${w.word}</div><div class="meaning">${w.meaning}</div></article>`).join("")}
    </div>
    <div class="tab-panel" id="examples">
      ${words.map(w=>`<article class="word-card"><div class="example-text">«${w.example}»</div><div class="example-context">${w.word}</div></article>`).join("")}
    </div>
  `;

  panelContent.querySelectorAll(".tab-button").forEach(btn=>{
    btn.addEventListener("click",()=>{
      panelContent.querySelectorAll(".tab-button").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      panelContent.querySelectorAll(".tab-panel").forEach(p=>p.classList.remove("active"));
      panelContent.querySelector("#"+btn.dataset.tab).classList.add("active");
    });
  });
  sidebar.scrollTop=0;
}

/* ==================== ИГРЫ ==================== */
let quizState=null;
function allWords(){ const list=[]; Object.entries(districts).forEach(([dn,d])=>d.words.forEach(w=>list.push({...w,district:dn}))); return list; }
function districtsForWord(word){ return DISTRICT_KEYS.filter(n=>districts[n].words.some(w=>w.word===word)); }
function shuffle(a){return a.slice().sort(()=>Math.random()-.5)}

function startGame(type){
  const pool=allWords();
  quizState={type,items:shuffle(pool),index:0,score:0,total:pool.length,answered:false};
  renderQuizQuestion();
}

function renderQuizQuestion(){
  if(quizState.index>=quizState.items.length){renderQuizResult();return;}
  const cur=quizState.items[quizState.index];
  quizState.answered=false;
  const progress=(quizState.index/quizState.items.length)*100;

  if(quizState.type==="guess-district"){
    // Одно слово может встречаться в нескольких районах — все они верные ответы
    const correctDistricts=districtsForWord(cur.word);
    const wrong=shuffle(DISTRICT_KEYS.filter(n=>!correctDistricts.includes(n))).slice(0,Math.max(1,4-correctDistricts.length));
    const options=shuffle([...correctDistricts,...wrong]);
    panelContent.innerHTML=`
      <div class="quiz-wrap">
        <div class="quiz-header"><div class="quiz-title">🎯 Угадай район</div><div class="quiz-score">${quizState.score}/${quizState.index}</div></div>
        <div class="quiz-progress"><div class="quiz-progress-bar" style="width:${progress}%"></div></div>
        <div class="quiz-word-block"><div class="quiz-question">В каком районе так говорят?</div><div class="quiz-word">${cur.word}</div></div>
        <div class="quiz-options">${options.map(n=>`<button class="quiz-option" data-name="${n}">${n}</button>`).join("")}</div>
      </div>`;
    wireOptions(cur,()=>districtsForWord(cur.word),()=>`Значение: ${cur.meaning}`);
  } else if(quizState.type==="guess-word"){
    const wrong=shuffle(allWords().filter(w=>w.word!==cur.word)).slice(0,4);
    const options=shuffle([cur,...wrong]);
    panelContent.innerHTML=`
      <div class="quiz-wrap">
        <div class="quiz-header"><div class="quiz-title">🔤 Угадай слово</div><div class="quiz-score">${quizState.score}/${quizState.index}</div></div>
        <div class="quiz-progress"><div class="quiz-progress-bar" style="width:${progress}%"></div></div>
        <div class="quiz-word-block"><div class="quiz-question">Что означает:</div><div class="quiz-word" style="font-size:22px">${cur.meaning}</div></div>
        <div class="quiz-options">${options.map(w=>`<button class="quiz-option" data-word="${w.word}">${w.word}</button>`).join("")}</div>
      </div>`;
    wireOptions(cur,()=>cur.word,()=>`Район: ${cur.district}`);
  } else {
    const wrong=shuffle(allWords().filter(w=>w.meaning!==cur.meaning)).slice(0,4);
    const options=shuffle([cur,...wrong]);
    panelContent.innerHTML=`
      <div class="quiz-wrap">
        <div class="quiz-header"><div class="quiz-title">💡 Раскрой значение</div><div class="quiz-score">${quizState.score}/${quizState.index}</div></div>
        <div class="quiz-progress"><div class="quiz-progress-bar" style="width:${progress}%"></div></div>
        <div class="quiz-word-block"><div class="quiz-question">Выбери значение слова:</div><div class="quiz-word">${cur.word}</div></div>
        <div class="quiz-options">${options.map(w=>`<button class="quiz-option" data-meaning="${w.meaning}">${w.meaning}</button>`).join("")}</div>
      </div>`;
    wireOptions(cur,()=>cur.meaning,()=>`Пример: «${cur.example}»`);
  }
  sidebar.scrollTop=0;
}

function wireOptions(cur,getCorrect,getExtra){
  const attr = quizState.type==="guess-district" ? "data-name" : quizState.type==="guess-word" ? "data-word" : "data-meaning";
  const correct=[].concat(getCorrect());
  panelContent.querySelectorAll(".quiz-option").forEach(btn=>{
    btn.addEventListener("click",()=>{
      if(quizState.answered) return;
      quizState.answered=true;
      const val=btn.getAttribute(attr);
      if(correct.includes(val)){quizState.score++;btn.classList.add("correct");}
      else{
        btn.classList.add("wrong");
        panelContent.querySelectorAll(".quiz-option").forEach(b=>{
          if(correct.includes(b.getAttribute(attr))) b.classList.add("correct");
        });
      }
      panelContent.querySelectorAll(".quiz-option").forEach(b=>b.classList.add("disabled"));
      
      const block=panelContent.querySelector(".quiz-word-block");
      const extra=document.createElement("div");
      extra.style.cssText="margin-top:16px;font-size:14px;color:#64748B;font-style:italic";
      extra.textContent=getExtra();
      block.appendChild(extra);
      
      const next=document.createElement("button");
      next.className="quiz-next";
      next.textContent=quizState.index+1>=quizState.items.length?"Показать результат →":"Следующий вопрос →";
      next.onclick=()=>{quizState.index++;renderQuizQuestion();};
      panelContent.querySelector(".quiz-wrap").appendChild(next);
    });
  });
}

function renderQuizResult(){
  const percent=Math.round((quizState.score/quizState.total)*100);
  let emoji="🎉",title="Отлично!";
  if(percent<50){emoji="📚";title="Стоит повторить";}
  else if(percent<75){emoji="👍";title="Хороший результат!";}
  else if(percent<95){emoji="🌟";title="Отличный результат!";}
  panelContent.innerHTML=`
    <div class="quiz-result">
      <div class="quiz-result-emoji">${emoji}</div>
      <div class="quiz-result-title">${title}</div>
      <div class="quiz-result-text">Правильных: <strong>${quizState.score} из ${quizState.total}</strong><br>Это ${percent}% точности.</div>
      <button class="quiz-restart">Пройти заново</button>
    </div>`;
  panelContent.querySelector(".quiz-restart").onclick=()=>startGame(quizState.type);
}

/* ==================== УПРАВЛЕНИЕ UI ==================== */
const sidebarCloseBtn=document.getElementById("sidebarCloseBtn");
const sidebarReopenBtn=document.getElementById("sidebarReopenBtn");
function collapseSidebar(){sidebar.classList.add("collapsed");document.body.classList.add("sidebar-collapsed");setTimeout(()=>sidebarReopenBtn.classList.add("visible"),180);}
function expandSidebar(){sidebarReopenBtn.classList.remove("visible");setTimeout(()=>{sidebar.classList.remove("collapsed");document.body.classList.remove("sidebar-collapsed");},120);}
sidebarCloseBtn.onclick=collapseSidebar;
sidebarReopenBtn.onclick=expandSidebar;

document.querySelectorAll(".mode-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    const mode=btn.dataset.mode;
    if(mode===currentMode) return;
    currentMode=mode;
    document.querySelectorAll(".mode-btn").forEach(b=>b.classList.toggle("active",b===btn));
    if(mode==="map"){
      if(currentDistrict) renderDistrict(currentDistrict);
      else panelContent.innerHTML=`<div class="empty-state"><div><div class="empty-state-icon">🗺️</div><h2>Выберите район</h2><p>Нажмите на цветную область карты.</p></div></div>`;
    } else {
      startGame(mode);
    }
  });
});

/* Модалка правил */
const rulesOverlay=document.getElementById("rulesOverlay");
document.getElementById("openRulesBtn").onclick=()=>rulesOverlay.classList.add("open");
document.getElementById("closeRulesBtn").onclick=()=>rulesOverlay.classList.remove("open");
document.getElementById("rulesOkBtn").onclick=()=>rulesOverlay.classList.remove("open");
rulesOverlay.onclick=e=>{if(e.target===rulesOverlay)rulesOverlay.classList.remove("open");};

/* ==================== СТАРТ ==================== */
/* Вписываем все районы в видимую часть карты (справа панель, на мобильных — снизу)
   и ставим Новосибирск в точку из INITIAL_CITY_POSITION. */
function fitToDistricts(){
  if(!oblastLayer) return;
  const bounds = L.latLngBounds([]);
  oblastLayer.eachLayer(l => { if(l.feature) bounds.extend(l.getBounds()); });
  if(!bounds.isValid()) return;

  const size = map.getSize();
  const mobile = window.matchMedia("(max-width: 1000px)").matches;
  const r = document.getElementById("sidebar").getBoundingClientRect();
  const padLeft = 50, padTop = 50;
  const padRight = mobile ? 50 : Math.max(50, Math.round(window.innerWidth - r.left) + 50);
  const padBottom = mobile ? Math.max(50, Math.round(window.innerHeight - r.top) + 50) : 50;

  // границы видимой области (без панели)
  const left = padLeft;
  const right = size.x - padRight;
  const top = padTop;
  const bottom = size.y - padBottom;

  // куда именно должна попасть точка Новосибирска (доли видимой области)
  const cx = left + (right - left) * INITIAL_CITY_POSITION.x;
  const cy = top + (bottom - top) * INITIAL_CITY_POSITION.y;

  // максимальный зум, при котором все районы влезают в видимую область
  const city = L.latLng(CITY.lat, CITY.lng);
  let zoom;
  if(INITIAL_ZOOM != null){
    zoom = INITIAL_ZOOM;
  } else {
    zoom = map.getBoundsZoom(bounds, false, L.point(padLeft + padRight, padTop + padBottom));
    while(zoom > 0){
      const c = map.project(city, zoom);
      const nw = map.project(bounds.getNorthWest(), zoom);
      const se = map.project(bounds.getSouthEast(), zoom);
      const fits = nw.x >= c.x - (cx - left) &&
                   se.x <= c.x + (right - cx) &&
                   nw.y >= c.y - (cy - top) &&
                   se.y <= c.y + (bottom - cy);
      if(fits) break;
      zoom -= 0.25;
    }
  }

  // ставим Новосибирск в заданную точку видимой области
  const center = map.unproject(map.project(city, zoom).add([size.x/2 - cx, size.y/2 - cy]), zoom);
  map.setView(center, zoom, {animate:false});
}

try{
  const geo=window.DISTRICTS_GEOJSON;
  if(!geo||!geo.features||!geo.features.length) throw new Error("Не загружены границы районов");

  // Подсказка при расширении: слова есть, а границ для района нет
  const missing = DISTRICT_KEYS.filter(k => !geo.features.some(f => findDistrictKey(f.properties.name) === k));
  if(missing.length) console.warn("Нет границ для районов из data.js:", missing.join(", "));

  oblastLayer=buildLayer(geo);
  oblastLayer.addTo(map);
  
  fitToDistricts();

  // На обзорном зуме подписи и маркеры районов перекрывают друг друга — показываем их при приближении
  function updateMapDetails(){
    const detailed = map.getZoom() >= 8;
    map.getContainer().classList.toggle("labels-hidden", !detailed);
    map.getContainer().classList.toggle("markers-hidden", !detailed);
  }
  map.on("zoomend", updateMapDetails);
  updateMapDetails();

  // Маркер города Новосибирск
  L.marker([CITY.lat,CITY.lng],{
    icon:L.divIcon({className:"",html:`<div style="width:14px;height:14px;background:#2563EB;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 4px rgba(37,99,235,0.2)"></div>`,iconSize:[14,14],iconAnchor:[7,7]})
  }).addTo(map).bindTooltip(CITY.name,{permanent:true,direction:"right",className:"district-label"});

  loading.remove();
  setTimeout(()=>map.invalidateSize(),250);
}catch(e){
  loading.textContent="⚠️ "+e.message;
  console.error(e);
}

window.addEventListener("resize",()=>{clearTimeout(window._rt);window._rt=setTimeout(()=>map.invalidateSize(),200);});
