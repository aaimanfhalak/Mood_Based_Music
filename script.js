let player;
let playerReady = false;
let queue = [];
let index = 0;

// 🎵 SONG DB
const songs = {
  sad: [
    {title:"Sad Hindi",id:"hoNb6HuNmU0",lang:"hindi"},
    {title:"Sad English",id:"hLQl3WQQoQ0",lang:"english"},
    {title:"Sad Telugu",id:"e-ORhEE9VVg",lang:"telugu"},
    {title:"Sad Tamil",id:"JGwWNGJdvx8",lang:"tamil"},
    {title:"Sad Instrumental",id:"2OEL4P1Rz04",lang:"instrumental"}
  ],
  calm: [
    {title:"Lofi Chill",id:"jfKfPfyJRdk",lang:"instrumental"},
    {title:"Relax Piano",id:"DWcJFNfaw9c",lang:"instrumental"}
  ],
  happy: [
    {title:"Happy Hindi",id:"ZbZSe6N_BXs",lang:"hindi"},
    {title:"Happy English",id:"OPf0YbXqDm0",lang:"english"},
    {title:"Happy Telugu",id:"kJQP7kiw5Fk",lang:"telugu"},
    {title:"Happy Tamil",id:"YQHsXMglC9A",lang:"tamil"}
  ],
  energetic: [
    {title:"Workout",id:"60ItHLz5WEA",lang:"english"},
    {title:"Hindi Party",id:"RgKAFK5djSk",lang:"hindi"},
    {title:"Telugu Mass",id:"9bZkp7q19f0",lang:"telugu"}
  ]
};

// 🎯 journey
const journey = {
  sad:["sad","calm","happy"],
  stress:["energetic","calm","happy"],
  happy:["happy","energetic"],
  chill:["calm","happy"]
};

// 🧠 mood detection
function detectMood(text){
  text = text.toLowerCase();

  if(text.includes("sad") || text.includes("low")) return "sad";
  if(text.includes("stress") || text.includes("tired")) return "stress";
  if(text.includes("happy") || text.includes("good")) return "happy";

  return "chill";
}

// ⏳ loader
function showLoader(){ document.getElementById("loader").style.display="block"; }
function hideLoader(){ document.getElementById("loader").style.display="none"; }

// 🎧 main
function chatDJ(){
  showLoader();

  const mood = detectMood(document.getElementById("chatInput").value);

  setBackground(mood);
  saveMood(mood);

  queue = [];

  journey[mood].forEach(stage=>{
    queue = queue.concat(filterLang(songs[stage]));
  });

  index = 0;
  showVisualizer(mood);

  setTimeout(playSong, 500);
}

// 🌍 mix languages
function filterLang(arr){
  const selected = document.getElementById("lang").value;

  if(selected==="all") return shuffle(arr);

  let primary = arr.filter(s=>s.lang===selected);
  let others = arr.filter(s=>s.lang!==selected);

  const mixCount = Math.floor(primary.length*0.6);

  const mixed = [
    ...primary.slice(0,mixCount),
    ...others.slice(0,primary.length-mixCount)
  ];

  return shuffle(mixed);
}

// 🔀 shuffle
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

// 🎬 YouTube API
function onYouTubeIframeAPIReady(){
  player = new YT.Player('player', {
    height:'300',
    width:'80%',
    videoId:'',
    events:{
      'onReady': ()=>{
        playerReady = true;
        hideLoader();
      },
      'onStateChange': onPlayerStateChange
    }
  });
}

// 🎵 play
function playSong(){
  const song = queue[index];
  if(!song) return;

  if(!playerReady){
    showLoader();
    setTimeout(playSong,1000);
    return;
  }

  hideLoader();

  player.loadVideoById(song.id);

  document.getElementById("nowCard").innerHTML =
    `🎧 Now Playing: <b>${song.title}</b>`;

  document.getElementById("why").innerHTML =
    `💡 This song helps improve your mood`;

  showCards();
}

// 🔁 autoplay
function onPlayerStateChange(e){
  if(e.data===YT.PlayerState.ENDED) nextSong();
}

// 🎮 controls
function nextSong(){ index=(index+1)%queue.length; playSong(); }
function prevSong(){ index=(index-1+queue.length)%queue.length; playSong(); }
function togglePlay(){
  const s=player.getPlayerState();
  if(s===1) player.pauseVideo(); else player.playVideo();
}

// 🎵 cards
function showCards(){
  const c=document.getElementById("songCards");
  c.innerHTML="";

  queue.forEach((song,i)=>{
    const d=document.createElement("div");
    d.className="card";
    if(i===index) d.classList.add("active");

    d.innerHTML=`
      <img src="https://img.youtube.com/vi/${song.id}/0.jpg">
      <p>${song.title}</p>
    `;

    d.onclick=()=>{ index=i; playSong(); };

    c.appendChild(d);
  });
}

// 🚀 boost
function boostMood(){
  queue=songs["happy"];
  index=0;
  setBackground("happy");
  showVisualizer("happy");
  playSong();
}

// 🌈 background
function setBackground(m){
  const bg={
    sad:"linear-gradient(to right,#2c3e50,#4ca1af)",
    calm:"linear-gradient(to right,#1e3c72,#2a5298)",
    happy:"linear-gradient(to right,#f7971e,#ffd200)",
    energetic:"linear-gradient(to right,#ff416c,#ff4b2b)"
  };
  document.body.style.background=bg[m]||bg.calm;
}

// 📊 stats
function saveMood(m){
  let d=JSON.parse(localStorage.getItem("moods")||"[]");
  d.push(m);
  localStorage.setItem("moods",JSON.stringify(d));
  showStats();
}

function showStats(){
  let d=JSON.parse(localStorage.getItem("moods")||"[]");
  let c={};
  d.forEach(m=>c[m]=(c[m]||0)+1);

  document.getElementById("stats").innerHTML =
    "<h3>📊 Mood Stats</h3>" +
    Object.entries(c).map(([k,v])=>`${k}: ${v}`).join("<br>");
}

// 🎭 visualizer
function showVisualizer(m){
  const map={
    sad:"😢 → 😌 → 😄",
    stress:"😵 → 😌 → 😄",
    happy:"😄 → ⚡",
    chill:"😌 → 😄"
  };

  document.getElementById("visual").innerHTML =
    "Mood Journey: " + map[m];
}

// 🌟 default
window.onload=function(){
  setBackground("calm");
  showStats();
};