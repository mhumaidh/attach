const $=id=>document.getElementById(id),app=$('app')
const valid=c=>/^[A-Z2-9]{10}$/.test(c)
let state,me=0,solo=false,peer,wire,timer,frame,shot,connected=false
$('help').onclick=()=>$('rules').showModal()
$('back').onclick=()=>{
 if(!state||state.phase==='over'||confirm('Leave and end this match?'))leave()
}
function leave(){
 location.hash=''
 location.reload()
}
function panel(content){
 app.className='lobby'
 app.innerHTML='<h1>Battle <i>for</i><span>Triton</span></h1><section class="panel">'+content+'</section>'
}
function menu(){
 panel('<div class="row"><button class="primary" id="host">Create room</button><button id="join">Join room</button></div><button class="link" id="solo">Practice against the computer</button>')
 $('host').onclick=()=>connect()
 $('join').onclick=()=>join('')
 $('solo').onclick=()=>{solo=true;start()}
}
function join(code){
 $('back').hidden=false
 panel('<form id="enter"><label for="code">Private room code</label><input id="code" required autocomplete="off" maxlength="12" placeholder="Enter code"><button class="primary">Join room</button></form><p id="message"></p>')
 $('code').value=code
 $('enter').onsubmit=e=>{
  e.preventDefault()
  const key=$('code').value.trim().toUpperCase()
  if(valid(key))connect(key)
  else $('message').textContent='Enter the 10 characters from your host.'
 }
}
function fail(message){
 if(connected===null)return
 connected=null
 clearTimeout(timer)
 cancelAnimationFrame(frame)
 shot=null
 peer?.destroy()
 state=null
 panel('<h2>Connection ended</h2><p>'+message+'</p><button id="return">Back to harbor</button>')
 $('return').onclick=leave
}
function connect(code){
 me=code?1:0
 $('back').hidden=false
 panel('<h2>Connecting…</h2><p>Opening a private channel</p>')
 timer=setTimeout(()=>fail('Check your connection and room code. Some networks block direct play.'),20000)
 const script=document.createElement('script')
 script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'
 script.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'
 script.crossOrigin='anonymous'
 script.onerror=()=>fail('The multiplayer library could not load. Check your network.')
 script.onload=()=>{
  if(connected===null)return
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const key=code||Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n%32]).join('')
  const id='triton-v1-'+key
  peer=me?new Peer():new Peer(id)
  peer.on('error',e=>{
   if(!connected)fail(e.type==='peer-unavailable'?'Room unavailable. Check the code and ask the host to keep the room open.':'Could not connect. Try creating a new room.')
  })
  peer.on('disconnected',()=>{if(!connected)fail('Room service disconnected. Please try again.')})
  peer.on('connection',c=>{
   if(me||wire){c.on('open',()=>c.close());return}
   listen(c)
  })
  peer.on('open',()=>{
   if(me){listen(peer.connect(id,{reliable:true}));return}
   clearTimeout(timer)
   panel('<h2>Waiting for a rival</h2><div class="code">'+key+'</div><button class="primary" id="copy">Copy invite link</button><p id="message">Share this code or link with one friend. Keep this tab open.</p>')
   $('copy').onclick=async()=>{
    const url=location.href.split('#')[0]+'#'+key
    try{await navigator.clipboard.writeText(url);if($('copy'))$('copy').textContent='Link copied'}
    catch{prompt('Copy your invite link',url)}
   }
  })
 }
 document.head.append(script)
}
function listen(c){
 wire=c
 c.on('close',()=>fail('The other player left or the room is full.'))
 c.on('error',()=>fail('The connection to your rival was lost.'))
 c.on('open',()=>{
  connected=true
  clearTimeout(timer)
  if(!me)start()
 })
 c.on('data',data=>{
  if(!connected)return
  if(me){
   if(!data||!Array.isArray(data.pos)||!Array.isArray(data.hp)||!['roll','choose','fire','over'].includes(data.phase))return fail('Incompatible match.')
   state=data
   render()
  }else if(state&&play(state,1,data))sync()
 })
}
function start(){
 $('back').hidden=false
 state=fresh()
 sync()
}
function sync(){
 if(!solo)wire.send(state)
 render()
}
function act(type,extra={}){
 if(!state||state.turn!==me)return
 const a={type,seq:state.seq,...extra}
 if(me)wire.send(a)
 else if(play(state,0,a))sync()
}
function render(){
 cancelAnimationFrame(frame)
 clearTimeout(timer)
 shot=null
 const s=state
 app.className=''
 app.innerHTML='<section class="arena"><div class="score"></div><div class="map"></div><div aria-live="polite" class="note"></div><div class="actions"></div></section>'
 const names=['Gold','Teal']
 for(let i=0;i<2;i++){
  let el=document.createElement('div')
  el.textContent=names[i]+(i===me?' (you)':'')+' · '+s.hp[i]+' HP · '+s.pos[i]+'/24'
  app.querySelector('.score').append(el)
 }
 for(let row=4;row>=0;row--)for(let col=0;col<5;col++){
  let n=row*5+(row%2?4-col:col)
  const tile=document.createElement('div')
  tile.className='tile'+(row>0&&col===(row%2?4:0)?' turn':'')+(n===24?' end':'')
  tile.textContent=n===24?'⚑ 24':n===0?'Start':n
  let pieces=document.createElement('div')
  pieces.className='pieces'
  for(let i=0;i<2;i++)if(s.pos[i]===n)pieces.append(boat(i))
  tile.append(pieces)
  app.querySelector('.map').append(tile)
 }
 app.querySelector('.note').textContent=s.note
 const actions=app.querySelector('.actions')
 if(s.phase==='over'){
  actions.innerHTML='<h2></h2><button class="link" id="again">Play again</button>'
  actions.querySelector('h2').textContent=(s.turn===me?'You win!':'Rival wins!')+(s.pos[s.turn]===24?' Lighthouse reached.':' Ship sunk.')
  if(me)actions.textContent=actions.querySelector('h2').textContent+' Waiting for host to restart.'
  else $('again').onclick=start
 }else if(s.turn!==me){
  actions.textContent=names[s.turn]+(s.phase==='roll'?' is sailing…':' is aiming…')
  if(solo)timer=setTimeout(()=>{
   const x=Math.random(),weapon=Math.floor(Math.random()*5)
   if(play(s,1,{type:s.phase,seq:s.seq,weapon,x}))sync()
  },850)
 }else if(s.phase==='roll'){
  actions.innerHTML='<button class="primary" id="roll">Roll to sail · 1–4</button>'
  $('roll').onclick=()=>act('roll')
 }else if(s.phase==='choose'){
  actions.innerHTML='<div class="note">Choose your attack</div><div class="row"></div>'
  weapons.forEach((w,weapon)=>{
   const btn=document.createElement('button')
   btn.textContent=w+' · '+(weapon===4?'Pull':weapon+2)
   btn.onclick=()=>act('choose',{weapon})
   actions.lastChild.append(btn)
  })
 }else{
  const w=s.weapon
  actions.innerHTML='<div id="aim"></div><div class="track"><div></div><i></i></div><button class="primary" id="fire">Fire!</button>'
  $('aim').textContent=weapons[w]+' · '+(w===4?'Aim for the center':w===3?'Avoid the red zone':'Hit the gold zone')
  const zone=actions.querySelector('.track div'),mark=actions.querySelector('i')
  zone.style.left=(s.center-s.width/2)*100+'%'
  zone.style.width=s.width*100+'%'
  if(w===3)zone.style.background='#e35650'
  if(w===4){
   zone.style.left='20%';zone.style.width='60%'
   zone.style.background='linear-gradient(90deg,#427887 25%,#d68242 25% 41.66%,#ffe679 41.66% 58.34%,#d68242 58.34% 75%,#427887 75%)'
  }
  let x=0
  const t=performance.now()
  function tick(){
   x=1-Math.abs(1-((performance.now()-t)/[1450,1070,800,640,640][w])%2)
   mark.style.left='calc('+x*100+'% - 2px)'
   frame=requestAnimationFrame(tick)
  }
  tick()
  shot=()=>{
   cancelAnimationFrame(frame)
   shot=null
   $('fire').disabled=true
   act('fire',{x})
  }
  $('fire').onclick=shot
 }
}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&shot&&!$('rules').open&&!e.repeat){e.preventDefault();shot()}
})
const invite=location.hash.slice(1)
if(valid(invite))join(invite)
else menu()
