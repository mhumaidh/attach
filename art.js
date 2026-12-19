function boat(blue=false){
 const c=document.createElement('canvas')
 c.width=52;c.height=48
 const g=c.getContext('2d'), ink='#201934', trim=blue?'#35dfd6':'#ffb944'
 function poly(color,...points){
  g.fillStyle=color;g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.closePath();g.fill()
 }
 g.fillStyle=ink;g.fillRect(23,1,2,40);g.fillRect(11,13,1,25)
 poly(trim,24,1,9,2,14,5,8,8,24,6)
 poly('#fff2bb',26,8,27,31,47,31)
 poly(trim,26,8,37,29,27,31)
 poly('#ffedbc',22,10,12,14,12,30,22,27)
 poly(trim,10,15,2,31,10,30)
 poly(ink,1,32,15,35,33,35,52,30,40,45,10,45)
 poly('#93454a',6,37,34,39,46,35,40,41,10,41)
 g.fillStyle=trim
 for(let i=11;i<39;i+=6)g.fillRect(i,37,3,2)
 return c
}
function sunset(){
 const c=document.querySelector('#sea'),g=c.getContext('2d')
 const w=c.width=Math.max(260,Math.floor(innerWidth/2.6)),h=c.height=Math.floor(w*innerHeight/innerWidth)
 g.imageSmoothingEnabled=false
 let seed=151
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const horizon=Math.floor(h*.56),mid=Math.floor(w/2),r=Math.floor(Math.min(w,h)*.115)
 function rect(color,x,y,a,b){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 let sky=g.createLinearGradient(0,0,0,h)
 ;['#171941','#45326a','#ac4977','#ff866d','#ffce80','#327091','#27507b','#1a3156','#101933'].forEach((v,i)=>sky.addColorStop([0,.18,.33,.46,.559,.56,.63,.78,1][i],v))
 rect(sky,0,0,w,h)
 for(let i=0;i<110;i++)rect('#ffeca9aa',rand()*w,rand()*.32*h,1,1)
 for(let i=0;i<42;i++){
  const x=rand()*w,y=(.16+rand()*.36)*h
  for(let j=0;j<8;j++)rect('#64366744',x+rand()*55-28,y+rand()*7,rand()*50,1+rand()*3)
  rect('#ffb17b66',x,y+8,40,1)
 }
 for(let y=-r;y<r;y++){
  const dx=Math.sqrt(r*r-y*y)
  rect('#fff2aa',mid-dx,horizon-r+y+3,2*dx,1)
 }
 for(let i=0;i<1300;i++){
  let d=rand(),x=rand()*w
  rect(Math.abs(x-mid)<r*(.6+rand()*1.6)&&d<.45?'#ffd578b0':rand()<.5?'#84d9d940':'#05153447',x,horizon+d*h*.44,rand()*15+1,1)
 }
 for(let side=0;side<2;side++){
  g.save()
  if(side){g.translate(w,0);g.scale(-1,1)}
  for(let layer=0;layer<3;layer++){
   let length=w*(.36-layer*.065)
   for(let i=0;i<length;i++){
    let height=(length-i)/length*(.09+layer*.026)*h*(.8+.16*Math.sin(i*.15+side)+.15*Math.sin(i*.07)+rand()*.11)
    rect(['#994365','#563261','#221e40'][layer],i,horizon-height,1,height+layer*3+1)
   }
  }
  if(side){
   const x=w*.11,y=horizon-h*.065
   rect('#211b38',x-4,y-31,9,34);rect('#ffad65',x-3,y-29,6,5)
   rect('#211b38',x-6,y-32,13,2);rect('#211b38',x-1,y-37,3,6)
   rect('#f37f66',x+2,y-23,2,18)
  }
  const size=Math.floor(Math.min(w*.21,h*.26))
  g.drawImage(boat(side),w*.095,horizon-size*.72,size,size)
  for(let i=0;i<55;i++)rect('#ffdc9d88',w*.1+rand()*size,horizon+size*.21+rand()*5,rand()*8,1)
  g.restore()
 }
 for(let j=0;j<6;j++){
  const x=mid+r*(1.1+rand()),y=horizon-r*(1+rand())
  for(let i=-4;i<=4;i++)rect('#39203e',x+i,y-Math.abs(i)*.6,1,1)
 }
}
window.addEventListener('resize',sunset)
sunset()
