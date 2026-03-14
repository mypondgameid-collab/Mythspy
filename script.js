let lang="th"

const text={
th:{
title:"☢ Nuclear Myth Spy",
start:"เริ่มเกม",
help:"วิธีเล่น",
reveal:"เปิดโรล",
player:"ผู้เล่น",
hint:"Hint",
voteMyth:"Myth นี้จริงหรือไม่",
alive:"ผู้เล่นที่ยังอยู่",
panic:"ระดับ Panic",
spyWin:"Spy ชนะ",
expertWin:"Experts ชนะ",
panicLose:"Panic เต็ม Spy ชนะ",
helpText:`Experts ใช้ Hint เพื่อหาความจริง

Spy ต้องทำให้ทุกคนเข้าใจผิด

โหวต Spy ทีละคน

ถ้าเหลือ 1 Expert กับ Spy → Spy ชนะ`
},
en:{
title:"☢ Nuclear Myth Spy",
start:"Start Game",
help:"How to play",
reveal:"Reveal Role",
player:"Player",
hint:"Hint",
voteMyth:"Is the Myth true?",
alive:"Alive Players",
panic:"Panic Level",
spyWin:"Spy Wins",
expertWin:"Experts Win",
panicLose:"Panic reached maximum. Spy wins.",
helpText:`Experts use hints to find truth

Spy tries to mislead everyone

Players vote spy one by one

If only 1 Expert remains with Spy → Spy wins`
}
}

function applyLang(){
document.getElementById("title").innerText=text[lang].title
document.getElementById("startBtn").innerText=text[lang].start
document.getElementById("helpBtn").innerText=text[lang].help
document.getElementById("revealBtn").innerText=text[lang].reveal
document.getElementById("voteTitle").innerText=text[lang].voteMyth
document.getElementById("aliveTitle").innerText=text[lang].alive
document.getElementById("panicTitle").innerText=text[lang].panic
document.getElementById("helpText").innerText=text[lang].helpText
}

function toggleLang(){
lang=lang==="th"?"en":"th"
applyLang()
}

function hideAll(){
document.querySelectorAll("body > div").forEach(d=>d.classList.add("hidden"))
}

function goHome(){
hideAll()
document.getElementById("home").classList.remove("hidden")
}

function showHelp(){
hideAll()
document.getElementById("help").classList.remove("hidden")
}

function startSetup(){
hideAll()
document.getElementById("setup").classList.remove("hidden")
}

/* GAME STATE */

let players=[]
let alive=[]
let spy
let playerTurn=0
let mythVotes=[]
let voteTurn=0
let spyVotes={}
let spyTurn=0
let eliminatedPlayer=null
let panic=0
const PANIC_LIMIT=3

/* MYTH DATA */

const myths=[

{
th:"กล้วยมีรังสี",
en:"Bananas are radioactive",
truth:true,
explain_th:"กล้วยมีโพแทสเซียม-40 ซึ่งเป็นไอโซโทปกัมมันตรังสีตามธรรมชาติ",
explain_en:"Bananas contain Potassium-40, a naturally radioactive isotope",
facts:[
{th:"กล้วยมีโพแทสเซียมสูง",en:"Bananas contain potassium"},
{th:"โพแทสเซียม-40 เป็นไอโซโทปกัมมันตรังสี",en:"Potassium-40 is radioactive"},
{th:"มนุษย์ก็มี K-40 ในร่างกาย",en:"Humans also contain K-40"},
{th:"มีหน่วย Banana Equivalent Dose",en:"Banana Equivalent Dose compares radiation"}
]
},

{
th:"ไมโครเวฟทำให้อาหารกัมมันตรังสี",
en:"Microwaves make food radioactive",
truth:false,
explain_th:"ไมโครเวฟเป็นรังสีไม่ก่อไอออไนซ์ จึงไม่ทำให้อาหารกัมมันตรังสี",
explain_en:"Microwaves are non-ionizing radiation and cannot make food radioactive",
facts:[
{th:"ไมโครเวฟเป็น non-ionizing",en:"Microwaves are non-ionizing"},
{th:"ไมโครเวฟทำให้น้ำสั่น",en:"Microwaves vibrate water molecules"},
{th:"รังสีไม่ก่อไอออไนซ์ไม่สร้างไอโซโทป",en:"Non-ionizing radiation cannot create isotopes"},
{th:"เตาไมโครเวฟใช้ 2.45GHz",en:"Microwave ovens use 2.45GHz"}
]
}

]

let currentMyth

/* FUNCTIONS */

function setPlayers(n){

players=[]
alive=[]
panic=0

for(let i=0;i<n;i++){
players.push({role:"Expert",hint:null})
alive.push(i)
}

spy=Math.floor(Math.random()*n)
players[spy].role="Spy"

updateAlive()
updatePanic()

startRound()

}

function updateAlive(){
document.getElementById("alivePanel").classList.remove("hidden")

let area=document.getElementById("aliveList")
area.innerHTML=""

alive.forEach(p=>{
let d=document.createElement("div")
d.innerText=text[lang].player+" "+(p+1)
area.appendChild(d)
})
}

function updatePanic(){

document.getElementById("panicPanel").classList.remove("hidden")

let meter=""

for(let i=0;i<PANIC_LIMIT;i++){
meter+= i<panic ? "☢ " : "○ "
}

document.getElementById("panicMeter").innerText=meter
}

function startRound(){

currentMyth=myths[Math.floor(Math.random()*myths.length)]

let hintPool=[...currentMyth.facts]

alive.forEach(p=>{
if(players[p].role==="Expert"){
players[p].hint=hintPool.pop()
}else{
players[p].hint=null
}
})

playerTurn=0
showRole()

}

function showRole(){

hideAll()
document.getElementById("alivePanel").classList.remove("hidden")
document.getElementById("panicPanel").classList.remove("hidden")
document.getElementById("roleScreen").classList.remove("hidden")

document.getElementById("roleInfo").classList.add("hidden")

let p=alive[playerTurn]

document.getElementById("playerTitle").innerText=text[lang].player+" "+(p+1)

document.getElementById("roleText").innerText=
players[p].role==="Spy"?"🕵 SPY":"🧑‍🔬 EXPERT"

if(players[p].hint){
document.getElementById("hintText").innerText=text[lang].hint+": "+players[p].hint[lang]
}else{
document.getElementById("hintText").innerText=""
}

}

function revealRole(){
document.getElementById("roleInfo").classList.remove("hidden")
}

function nextPlayer(){

playerTurn++

if(playerTurn>=alive.length){
startDiscussion()
return
}

showRole()

}

let timerInterval

function startDiscussion(){

hideAll()
document.getElementById("discussion").classList.remove("hidden")

document.getElementById("mythText").innerText=currentMyth[lang]

let t=60

document.getElementById("timer").innerText=t

timerInterval=setInterval(()=>{

t--
document.getElementById("timer").innerText=t

if(t<=0){
clearInterval(timerInterval)
startMythVote()
}

},1000)

}

function skipDiscussion(){
clearInterval(timerInterval)
startMythVote()
}

function startMythVote(){

hideAll()
document.getElementById("voteMyth").classList.remove("hidden")

mythVotes=[]
voteTurn=0

showVoteTurn()

}

function showVoteTurn(){
document.getElementById("votePlayer").innerText=text[lang].player+" "+(alive[voteTurn]+1)
}

function voteMyth(v){

mythVotes.push(v)
voteTurn++

if(voteTurn>=alive.length){
finishMythVote()
}else{
showVoteTurn()
}

}

function finishMythVote(){

hideAll()

document.getElementById("mythResult").classList.remove("hidden")

document.getElementById("mythAnswer").innerText=
currentMyth.truth?"TRUE":"FALSE"

document.getElementById("mythExplain").innerText=
currentMyth["explain_"+lang]

let trueVotes=mythVotes.filter(v=>v).length
let result=trueVotes>mythVotes.length/2

if(result!==currentMyth.truth){

panic++
updatePanic()

if(panic>=PANIC_LIMIT){
showResult(text[lang].panicLose)
}

}

}

function showFact(){

hideAll()

document.getElementById("factScreen").classList.remove("hidden")

let f=currentMyth.facts[Math.floor(Math.random()*currentMyth.facts.length)]

document.getElementById("factText").innerText=f[lang]

}

function startSpyVote(){

spyVotes={}
spyTurn=0
showSpyVote()

}

function showSpyVote(){

hideAll()
document.getElementById("spyVote").classList.remove("hidden")

let p=alive[spyTurn]

document.getElementById("spyVotePlayer").innerText=text[lang].player+" "+(p+1)

let area=document.getElementById("spyButtons")
area.innerHTML=""

alive.forEach(i=>{
let b=document.createElement("button")
b.innerText=text[lang].player+" "+(i+1)
b.onclick=()=>voteSpy(i)
area.appendChild(b)
})

}

function voteSpy(i){

if(!spyVotes[i]) spyVotes[i]=0
spyVotes[i]++

spyTurn++

if(spyTurn>=alive.length){
finishSpyVote()
}else{
showSpyVote()
}

}

function finishSpyVote(){

let max=0
let suspect=null

for(let p in spyVotes){
if(spyVotes[p]>max){
max=spyVotes[p]
suspect=parseInt(p)
}
}

showElimination(suspect)

}

function showElimination(p){

hideAll()

document.getElementById("elimination").classList.remove("hidden")

document.getElementById("elimText").innerText=
text[lang].player+" "+(p+1)+" eliminated"

eliminatedPlayer=p

}

function continueGame(){

alive=alive.filter(p=>p!==eliminatedPlayer)

updateAlive()

if(eliminatedPlayer===spy){
showResult(text[lang].expertWin)
return
}

if(alive.length===2 && alive.includes(spy)){
showResult(text[lang].spyWin)
return
}

startRound()

}

function showResult(t){

hideAll()
document.getElementById("result").classList.remove("hidden")

document.getElementById("resultText").innerText=t

}

function resetGame(){

players=[]
alive=[]
panic=0

goHome()

}

applyLang()
goHome()