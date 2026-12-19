const weapons=['Water Pistol','Water Cannon','Laser Beam','Homing Crow','Tentacle']
function fresh(){
 return {pos:[0,0],hp:[12,12],turn:0,phase:'roll',note:'Both ships are ready.',seq:0}
}
function play(s,player,action,random=Math.random){
 if(!action || player!==s.turn || action.seq!==s.seq || action.type!==s.phase || s.phase==='over')return false
 const foe=1-player,name=player?'Teal':'Gold'
 if(s.phase==='roll'){
  const n=1+Math.floor(random()*4)
  s.pos[player]=Math.min(24,s.pos[player]+n)
  s.note=name+' sailed '+n+' spaces.'
  s.phase=s.pos[player]===24?'over':'choose'
 }else if(s.phase==='choose'){
  if(!Number.isInteger(action.weapon)||!weapons[action.weapon])return false
  s.weapon=action.weapon
  s.width=[.34,.29,.24,.78,.1][s.weapon]
  s.center=s.weapon===4?.5:s.width/2+random()*(1-s.width)
  s.phase='fire'
 }else{
  const x=action.x
  if(!Number.isFinite(x)||x<0||x>1)return false
  const d=Math.abs(x-s.center)
  const hit=s.weapon===3?d>s.width/2:d<=s.width/2
  s.note=name+' missed with '+weapons[s.weapon]+'.'
  if(s.weapon===4){
   const drag=Math.min(s.pos[foe],d<=.05?3:d<=.15?2:d<=.3?1:0)
   s.pos[foe]-=drag
   if(drag)s.note=name+' pulled the rival back '+drag+'.'
   else if(d<=.3)s.note='The rival was already at the start.'
  }else if(hit){
   const damage=s.weapon+2
   s.hp[foe]=Math.max(0,s.hp[foe]-damage)
   s.note=name+' hit with '+weapons[s.weapon]+' for '+damage+' damage.'
  }
  s.phase=s.hp[foe]?'roll':'over'
  if(s.phase==='roll')s.turn=foe
 }
 s.seq++
 return true
}
if(typeof module!=='undefined')module.exports={fresh,play}
