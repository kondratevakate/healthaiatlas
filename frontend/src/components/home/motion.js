export function animateCards(grid) {
  if (!grid || !window.matchMedia) return
  const cleanups=[]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const TAU = Math.PI * 2
  const {sin,cos} = Math
  function prepare(svg,kind) {
    const paths = [...svg.querySelectorAll('path,polyline,polygon')]
    const dots = [...svg.querySelectorAll('circle')]
    const initial = [...svg.children].map(node=>node.cloneNode(true))
    const add = (name,attrs) => {
      const n = document.createElementNS(svg.namespaceURI,name)
      for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v)
      svg.appendChild(n)
      return n
    }
    const pulse=add('g',{'aria-hidden':'true'})
    for(const [r,fill,opacity] of [[15,'currentColor',.13],[6,'currentColor',1]]){
      pulse.appendChild(add('circle',{r,fill,opacity,stroke:'none'}))
    }
    const move=(x,y,amount)=>{
      pulse.setAttribute('transform','translate('+x+' '+y+')')
      pulse.setAttribute('opacity',amount)
    }
    const trace=(line,t,a)=>{
      const point=line.getPointAtLength(t*line.getTotalLength())
      move(point.x,point.y,a)
    }
    const ring=(el,deg)=>el.setAttribute('transform','rotate('+deg+' 260 175)')
    const draw=t=>{
      const u=(1-cos(Math.PI*t))/2
      const a=sin(Math.PI*t)**2
      if(kind==='scan'){
        const y=174-100*sin(TAU*u)
        paths.at(-1).setAttribute('d','M60 '+y+'H460M260 10V338')
        dots[0].setAttribute('cy',y)
        move(260,y,a)
        paths.slice(0,-1).forEach((p,i)=>ring(p,12*a*(1-i/32)))
      }else if(kind==='network'){
        const stage=Math.min(2,Math.floor(3*u))
        const edge=paths[[1,22,43][stage]]
        paths.forEach(p=>p.setAttribute('stroke-width',p===edge?1.3+2*a:1.3))
        trace(edge,3*u-stage,a)
      }else if(kind==='waves'){
        paths.forEach((p,i)=>{
          const dy=52*a*sin(TAU*u+i*.11)
          p.setAttribute('d','M38 '+(220+i*2)+' C150 '+(220+i*3)+' 148 '+(10+i*5+dy)+' 250 '+(125+i*4+dy*.4)+' S370 '+(300-i*7-dy)+' 482 '+(80+i*3))
        })
        trace(paths[18],u,a)
      }else if(kind==='steps'){
        paths.forEach((p,i)=>{
          const lift=30*a*Math.exp(-(((i-31*u)/4)**2))
          p.setAttribute('transform','translate(0 '+(-lift)+')')
        })
        move(125+266.6*u,227-173.6*u-30*a,a)
      }else if(kind==='dial'){
        const angle=120*u
        for(const n of [...paths,...dots])ring(n,angle)
        ring(dots.at(-2),-angle*.5)
        move(260+150*cos(angle*TAU/360),175+150*sin(angle*TAU/360),a)
      }else if(kind==='surface'){
        const project=(i,j)=>{
          const x=(i-12)/12,y=(j-12)/12
          return [260+109*(x-y),179+57*(x+y)-61*cos(x*3.4+.8+TAU*u)*sin(y*3.2+.6)]
        }
        paths.forEach((p,i)=>{
          const pts=Array.from({length:25},(_,j)=>i<25?project(i,j):project(j,i-25))
          p.setAttribute('points',pts.join(' '))
        })
        move(...project(24*u,5),a)
      }
    }
    return {draw,reset:()=>svg.replaceChildren(...initial)}
  }
  for(const card of grid.querySelectorAll('article')){
    const svg=card.querySelector('svg')
    let frame,reset,active=false
    function stop(){
      cancelAnimationFrame(frame)
      reset?.()
      reset=undefined
    }
    function sync(){
      const on=Boolean(card.querySelector(':focus-visible'))||(matchMedia('(hover:hover)').matches&&card.matches(':hover'))
      if(on===active)return
      active=on
      stop()
      if(!on||reduced.matches)return
      const motion=prepare(svg,card.dataset.art)
      reset=motion.reset
      const start=performance.now()
      function tick(now){
        const t=Math.max(0,(now-start)/2600)
        if(t>=1 || reduced.matches)return stop()
        motion.draw(t)
        frame=requestAnimationFrame(tick)
      }
      tick(start)
    }
    for(const event of ['pointerenter','pointerleave','focusin','focusout']){card.addEventListener(event,sync);cleanups.push(()=>card.removeEventListener(event,sync))}
    reduced.addEventListener('change',stop);cleanups.push(()=>{stop();reduced.removeEventListener('change',stop)})
  }
  return ()=>cleanups.forEach(cleanup=>cleanup())
}
