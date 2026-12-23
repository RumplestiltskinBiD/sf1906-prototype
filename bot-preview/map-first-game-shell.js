// Real-game map-first presentation. The canonical app owns all state and actions.
// Same rect-based scroll camera technique as the approved UX 3.1 lab.
export function createMapCamera(viewport, board, buttons) {
  const plane=document.createElement('div');plane.className='map-first-plane';
  viewport.insertBefore(plane,board);plane.append(board);
  let zoom=1,center={x:.5,y:.5},size={w:0,h:0},drag=null,pinch=null,suppress=false;
  const {width:W,height:H}=board.viewBox.baseVal;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function point(anchor){
    const v=viewport.getBoundingClientRect(),r=board.getBoundingClientRect();
    return r.width&&r.height?{x:clamp((v.left+(anchor?.x??viewport.clientWidth/2)-r.left)/r.width,0,1),y:clamp((v.top+(anchor?.y??viewport.clientHeight/2)-r.top)/r.height,0,1)}:center;
  }
  function remember(){center=point();size={w:viewport.clientWidth,h:viewport.clientHeight};}
  function resize({target=center,anchor=null}={}){
    const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
    const base=Math.min(w/W,h/H),bw=Math.round(W*base*zoom),bh=Math.round(H*base*zoom);
    board.style.setProperty('--map-first-width',bw+'px');board.style.setProperty('--map-first-height',bh+'px');
    // Fit keeps the full board visible; zoomed mode adds pan room so no edge
    // object remains trapped under the fixed tool buttons. Keep the same
    // normalized center/pinch anchor across both layouts.
    plane.style.width=(zoom>1?bw+w:Math.max(w,bw))+'px';
    plane.style.height=(zoom>1?bh+h:Math.max(h,bh))+'px';
    const r=board.getBoundingClientRect(),v=viewport.getBoundingClientRect();
    viewport.scrollLeft+=r.left-v.left+target.x*r.width-(anchor?.x??w/2);
    viewport.scrollTop+=r.top-v.top+target.y*r.height-(anchor?.y??h/2);
    remember();
    viewport.dataset.cameraZoom=String(zoom);
    buttons.minus.disabled=zoom<=1;buttons.plus.disabled=zoom>=5;
    buttons.fit.classList.toggle('active',zoom===1);
  }
  function setZoom(value,anchor=null,target=point(anchor)){
    zoom=clamp(value,1,5);resize({target,anchor});
  }
  function focus(element,{zoomIn=true}={}){
    if(!element)return false;
    const r=element.getBoundingClientRect(),b=board.getBoundingClientRect();
    if(!b.width||!b.height||!r.width||!r.height)return false;
    const target={x:clamp((r.left+r.width/2-b.left)/b.width,0,1),y:clamp((r.top+r.height/2-b.top)/b.height,0,1)};
    if(zoomIn)zoom=Math.max(zoom,matchMedia('(max-width:640px) and (orientation:portrait)').matches?1.8:1.5);
    resize({target});return true;
  }
  buttons.minus.onclick=()=>setZoom(zoom/1.5);buttons.plus.onclick=()=>setZoom(zoom*1.5);
  buttons.fit.onclick=()=>{zoom=1;resize({target:{x:.5,y:.5}});};
  viewport.addEventListener('scroll',()=>{if(size.w===viewport.clientWidth&&size.h===viewport.clientHeight&&size.w&&size.h)remember();},{passive:true});
  new ResizeObserver(()=>{if(size.w!==viewport.clientWidth||size.h!==viewport.clientHeight)resize();}).observe(viewport);
  viewport.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();const r=viewport.getBoundingClientRect();
    setZoom(zoom*Math.exp(-e.deltaY*.005),{x:e.clientX-r.left,y:e.clientY-r.top});
  },{passive:false});
  viewport.addEventListener('pointerdown',e=>{
    // Worker tokens have their own physical dragging and stop propagation.
    if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('[data-worker-token]'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};suppress=false;
  });
  window.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){suppress=true;viewport.classList.add('dragging');viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;}
  });
  const endDrag=e=>{if(drag?.id!==e.pointerId)return;drag=null;viewport.classList.remove('dragging');setTimeout(()=>suppress=false,0);};
  window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
  viewport.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();}},true);
  const anchor=e=>{const [a,b]=e.touches,r=viewport.getBoundingClientRect();return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top};};
  const dist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  viewport.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch={distance:dist(e),zoom,target:point(anchor(e))};},{passive:true});
  viewport.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();setZoom(pinch.zoom*dist(e)/Math.max(1,pinch.distance),anchor(e),pinch.target);}},{passive:false});
  for(const name of ['touchend','touchcancel'])viewport.addEventListener(name,()=>pinch=null);
  return {resize,focus};
}

export function setupMapFirstGameShell({onDetails=()=>{}}={}){
  const $=s=>document.querySelector(s),city=$('#cityView'),stage=$('.main-stage'),context=$('#contextPanel'),dock=$('#mobileActionDock'),workspace=$('.workspace');
  // Only when City is open: group the two existing HUD nodes, without changing
  // their handlers or making a second copy of player/round state.
  const topbar=$('.topbar'),players=$('#playersBar'),hud=document.createElement('div');
  hud.className='map-first-hud';
  const release=document.createElement('p');release.className='map-first-release';
  release.textContent='Эпицентр · '+$('.version-badge').textContent;
  $('#settingsDrawer .drawer-body').prepend(release);
  const sidebar=document.createElement('aside');sidebar.className='map-first-sidebar';sidebar.setAttribute('aria-label','Панель города');
  sidebar.innerHTML='<div class="map-first-tabs"><strong class="map-first-panel-caption">Действия</strong><button type="button" data-map-first-tab="actions" aria-pressed="true">← Действия</button><button type="button" data-map-first-tab="details" aria-pressed="false">Объект</button><div class="map-first-header-action" hidden></div><button type="button" id="mapFirstCollapse" aria-expanded="true" aria-label="Свернуть панель" title="Свернуть панель">⌄</button></div><div class="map-first-panel-scroll"><div class="map-first-actions"></div><div class="map-first-details" hidden></div></div><div class="map-first-footer" hidden></div><div class="map-first-turn-footer" hidden></div>';
  const actions=sidebar.querySelector('.map-first-actions'),details=sidebar.querySelector('.map-first-details'),scroll=sidebar.querySelector('.map-first-panel-scroll'),footer=sidebar.querySelector('.map-first-footer');
  const nodes=[city.querySelector('.view-head'),$('#cityActions'),$('#constructionMode'),$('#deliveryPanel')];
  for(const el of nodes)actions.append(el);
  const reference=document.createElement('details');reference.className='map-first-reference';
  const refLabel=document.createElement('summary');refLabel.textContent='Проекты и цены ресурсов';
  reference.append(refLabel,$('#standardProjects'),$('#resourceSupply'));actions.append(reference);
  const caption=sidebar.querySelector('.map-first-panel-caption'),headerAction=sidebar.querySelector('.map-first-header-action'),turnFooter=sidebar.querySelector('.map-first-turn-footer');
  city.append(sidebar);
  const boardWrap=$('.city-board-wrap'),toolbar=$('.city-board-toolbar'),workerDock=$('#workerDock');
  // Reuse the original controls in the board's overlay (no duplicate buttons
  // or handlers; the SVG scroll viewport remains underneath, independent).
  boardWrap.append(workerDock);
  const special=document.createElement('div');special.className='map-first-special-tools';
  for(const id of ['deliverySourceToolbarBtn','newsEmergencyCancelMobile','cityObjectsShortcut'])special.append($('#'+id));
  toolbar.append(special);
  const risk=$('#riskViewBtn');risk.setAttribute('aria-controls','districtCounterLegend');
  risk.setAttribute('aria-label','Риск: переключить режим и показать легенду');
  const zooms=$('.map-zoom-controls'),fit=$('#mapZoomFit'),detail=$('#mapZoomDetail');
  fit.textContent='Обзор';fit.setAttribute('aria-label','Показать всю карту');
  detail.textContent='+';detail.setAttribute('aria-label','Приблизить карту');
  const minus=document.createElement('button');minus.type='button';minus.id='mapZoomMinus';minus.textContent='−';minus.setAttribute('aria-label','Отдалить карту');zooms.insertBefore(minus,detail);
  const camera=createMapCamera($('#cityBoardScroll'),$('.city-board'),{fit,plus:detail,minus});
  let tab='actions',collapsed=false,cityActive=false,lastDelivery=null,lastDetail=null,operation=false;
  const syncFooter=()=>{
    footer.hidden=collapsed||!footer.firstElementChild||footer.dataset.tab!==tab;
    turnFooter.hidden=collapsed||operation||!!lastDelivery||!footer.hidden||!turnFooter.firstElementChild;
  };
  function syncHeader(){
    const step={source:'Источник',load:'Погрузка',route:'Маршрут',unload:'Разгрузка'}[lastDelivery];
    caption.textContent=step||(tab==='details'?'Объект':'Действия');
    sidebar.dataset.tab=tab;
    headerAction.hidden=collapsed||!lastDelivery||!headerAction.firstElementChild;
    const toggle=$('#mapFirstCollapse');
    toggle.textContent=collapsed?'▸':'⌄';
    toggle.setAttribute('aria-expanded',String(!collapsed));
    const label=collapsed?'Развернуть панель':'Свернуть панель';
    toggle.setAttribute('aria-label',label);toggle.title=label;
  }
  const clearFooter=type=>{if(footer.dataset.tab===type){footer.replaceChildren();syncFooter();}};
  const mountFooter=(el,type)=>{if(el){footer.replaceChildren(el);footer.dataset.tab=type;syncFooter();}};
  function show(next,{expand=true,reset=false}={}){
    if(next!==tab||reset)scroll.scrollTop=0;
    tab=next;if(expand)collapsed=false;
    actions.hidden=tab!=='actions';details.hidden=tab!=='details';
    for(const b of sidebar.querySelectorAll('[data-map-first-tab]'))b.setAttribute('aria-pressed',String(b.dataset.mapFirstTab===tab));
    sidebar.classList.toggle('collapsed',collapsed);
    city.classList.toggle('map-first-collapsed',collapsed);
    syncHeader();syncFooter();
  }
  sidebar.querySelectorAll('[data-map-first-tab]').forEach(b=>b.onclick=()=>{show(b.dataset.mapFirstTab);if(b.dataset.mapFirstTab==='details')onDetails();});
  $('#mapFirstCollapse').onclick=()=>{collapsed=!collapsed;show(tab,{expand:false});};
  function setCity(on){
    if(on===cityActive)return;
    cityActive=on;document.body.classList.toggle('map-first-city',on);
    if(on){topbar.before(hud);hud.append(topbar,players);details.append(context);actions.prepend(dock);show('actions',{reset:true});requestAnimationFrame(()=>camera.resize());}
    else{hud.before(topbar,players);hud.remove();stage.append(context);workspace.before(dock);}
  }
  function refresh(delivery,{busy=false}={}){
    if(!cityActive)return;
    const step=delivery?.step||null;
    const detail=delivery?[step,delivery.source?.id,delivery.focusTargetId,delivery.pickupOpen,delivery.pickupSource?.id,delivery.listOpen,delivery.routeListOpen,delivery.targetListOpen,delivery.routeDropOpen].join('|'):null;
    if(step&&(step!==lastDelivery||detail!==lastDetail))show('actions',{reset:true});
    else if(!step&&lastDelivery)show('actions',{reset:true});
    sidebar.classList.toggle('delivery-in-progress',!!step);
    const compact=!!delivery&&(step==='source'&&!delivery.listOpen||step==='route'&&!delivery.routeDropOpen&&!delivery.focusTargetId&&!delivery.pickupOpen&&!delivery.routeListOpen||step==='unload'&&!delivery.focusTargetId&&!delivery.targetListOpen);
    city.classList.toggle('map-first-route-compact',compact);
    city.classList.toggle('map-first-delivery-expanded',!!delivery&&!compact);
    sidebar.dataset.deliveryStep=step||'';
    lastDelivery=step;lastDetail=detail;operation=busy;syncHeader();syncFooter();
  }
  function focus(kind,id,{zoomIn=true}={}){
    const attrs={worker:'data-worker-token',building:'data-construction-token',district:'data-district',node:'data-delivery-node',supplier:'data-delivery-supplier',plot:'data-plot-slot'};
    const attr=attrs[kind];if(!attr)return;
    // Render recreates the SVG tokens; resolve them at the next paint.
    requestAnimationFrame(()=>camera.focus($('.city-board').querySelector('['+attr+'="'+CSS.escape(String(id))+'"]'),{zoomIn}));
  }
  return {setCity,refresh,show,focus,scroll,
    mountTurnFooter:el=>{turnFooter.replaceChildren();if(el)turnFooter.append(el);syncFooter();},
    clearDeliveryHeader:()=>{headerAction.replaceChildren();syncHeader();},
    mountDeliveryHeader:el=>{if(el)headerAction.replaceChildren(el);syncHeader();},
    clearDeliveryFooter:()=>clearFooter('actions'),mountDeliveryFooter:el=>mountFooter(el,'actions'),clearContextFooter:()=>clearFooter('details'),mountContextFooter:el=>mountFooter(el,'details')};
}
