// Adapter from the canonical game state to the shared, immutable tile view.
// No new rule engine, no independent inventory and no guessed art.
import {projectById,LAND_VALUE_COMPLETION_CHANGE,actionSpaceOccupant,warehouseStorageCapacity,warehouseInventory,
 industrialInventory,industrialProductionCapacity,INDUSTRIAL_PRODUCTION,bakeryDisplayInventory,breadInventory,beerInventory,pinkInventory,pinkProducerInfo,pinkProducerCapacity,
 goodsBuyerCapacity,goodsBuyerUsed,contrabandSourceCapacity,contrabandInventory,canneryIncomeBonus,
 herbalPharmacyIncomeBonus,researchClinicIncomeBonus,workforceIncomeBonus} from './game-core.js?v=production50';
import {createTileView} from './physical-tile-view.js?v=botcrime43';
import {REVIEWED_TILE_LAYOUTS} from './physical-tile-layouts.js?v=botcrime43';
import {plotByOrdinal,DIGITAL_TILE_DIAMETER} from './physical-playtest-map.js';
import {usesE614,E614_ORDINALS} from './physical-playtest-e614-state.js';
import {renderPhysicalTile} from './physical-tile-renderer.js?v=botcrime43';
import {shapeVertices,OWNERS} from './physical-map-geometry.js';
const MAIN_ACTIONS=new Set(['bank','bureau','ad_agency','shops','club','commission_house','firehouse','hall_of_justice']);
const OWNER_BY_KEY=Object.freeze({blue:0,red:1,green:2,purple:3,yellow:4});
function ownerIndex(state,id){
 const key=state.players?.[id]?.key;
 const owner=OWNER_BY_KEY[key];
 if(!Number.isInteger(owner))throw Error('Unknown tile owner: '+id+'/'+key);
 return owner;
}
export function tileLayoutKind(projectId){
 return REVIEWED_TILE_LAYOUTS[projectId]&&!REVIEWED_TILE_LAYOUTS[projectId].draft?'reviewed':'provisional';
}
export function liveTileFacts(state,construction,project){
 const c=construction,complete=c.status==='complete';
 const facts={playtest:true,landChange:LAND_VALUE_COMPLETION_CHANGE[c.projectId]??0,
   requirements:project.requires||''};
 if(!complete)return facts;
 // Accessors may initialize missing arrays on the provided object. Give them
 // a shallow copy so rendering never modifies the save.
 const copy={...c};
 const warehouse=warehouseStorageCapacity(c),buyer=goodsBuyerCapacity(c.projectId),contraband=contrabandSourceCapacity(project);
 let stock,capacity,stockKind='';
 if(warehouse){stock=warehouseInventory(copy);capacity=warehouse;stockKind='storage';}
 else if(INDUSTRIAL_PRODUCTION[c.projectId]){stock=industrialInventory(copy);capacity=industrialProductionCapacity(state,c);stockKind='stock';}
 else if(c.projectId==='bakery'){stock=bakeryDisplayInventory(state,copy);capacity=1;stockKind='stock';}
 else if(pinkProducerInfo(c.projectId)){stock=[...pinkInventory(copy),...contrabandInventory(copy)];capacity=pinkProducerCapacity(c)+contraband;stockKind='stock';}
 else if(contraband){stock=contrabandInventory(copy);capacity=contraband;stockKind='stock';}
 else if(buyer){capacity=buyer;stockKind='goods';}
 const hasAction=MAIN_ACTIONS.has(c.projectId)||project.researchAcquisitionSource===true;
 const occupied=hasAction?actionSpaceOccupant(state,c.id):null;
 return {...facts,
  income:(project.completionIncomeByCategory?(Number.isInteger(c.fixedIncome)?c.fixedIncome:1):(project.income||0))
    +canneryIncomeBonus(state,c)+herbalPharmacyIncomeBonus(state,c)+researchClinicIncomeBonus(state,c)
    +(c.projectId==='wagonboarding'?Math.max(0,Math.min(3,c.wagonLevel||1)-1):0)+workforceIncomeBonus(state,c),
  vp:(project.prestige||0)+(c.schoolHousingVpAwarded||0),
  hasAction,actionKind:hasAction?'main':'',
  occupantId:occupied==null?null:ownerIndex(state,occupied),
  capacity,stockKind,stock,goodsUsed:buyer?goodsBuyerUsed(state,c):null};
}
export function gameTileView(state,construction){
 const c=construction,project=projectById(c.projectId,state);
 if(!project||!['under-construction','complete'].includes(c.status))throw Error('Unknown/live tile project: '+c.projectId);
 const slot=usesE614(state)?(E614_ORDINALS[c.districtId]?.includes(c.plotSlot)?{id:c.districtId+'-'+c.plotSlot,districtId:c.districtId,ordinal:c.plotSlot}:null):plotByOrdinal(c.districtId,c.plotSlot);
 if(!slot)throw Error('Missing assigned tile plot: '+c.id);
 return createTileView({slot:{id:slot.id,n:slot.ordinal,districtId:slot.districtId},
  building:{status:c.status==='complete'?'complete':'under',owner:ownerIndex(state,c.playerId),
   projectId:c.projectId,constructionId:c.id,delivered:c.materialsDelivered||[]},
  project,facts:liveTileFacts(state,c,project)});
}
export const NOMINAL_TILE_MM=50;
export function renderGameTile(doc,view,{diameter=DIGITAL_TILE_DIAMETER,namespace='playtest-map',clip=false,inspection=false}={}){
 // Always render the approved physical design at its nominal dimensions;
 // a single uniform transform fits the smaller screen-only footprint.
 const center={x:NOMINAL_TILE_MM/2,y:NOMINAL_TILE_MM/2};
 const geometry={center,hole:shapeVertices('hex',NOMINAL_TILE_MM,center)};
 // An enlarged digital inspector is read from one side, regardless of
 // the owner's physical seating orientation. Rotate the guide back with
 // the tile, preserving the actual owner mark in its notch. Show the
 // printed action formula without an overlaid worker; the UI reports the
 // real occupant separately. Never mutate the immutable live view.
 const renderView=inspection?{...view,live:{...view.live,occupantId:null}}:view;
 const g=renderPhysicalTile(doc,{view:renderView,geometry,shape:'hex',sizeMm:NOMINAL_TILE_MM,
   unitsPerMm:1,rotation:inspection?-view.owner*60:0,cut:'corner',cutMm:8,clearanceMm:.5,namespace,reviewed:true});
 const outer=doc.createElementNS('http://www.w3.org/2000/svg','g');
 outer.setAttribute('class','game-tile-face');
 outer.setAttribute('data-game-tile-layout',tileLayoutKind(view.projectId));
 outer.setAttribute('data-game-tile-side',view.side);
 outer.setAttribute('data-game-tile-owner',String(view.owner));
 outer.setAttribute('data-game-tile-project',view.projectId);
 if(inspection)outer.setAttribute('data-game-tile-orientation','reader');
 outer.setAttribute('transform','scale('+(diameter/NOMINAL_TILE_MM)+') translate(-25 -25)');
 // At board scale, clip the entire visual surface to its exact hex
 // footprint. Browser getBBox of nested rotated groups is conservative
 // and includes clipped artwork; it is not the painted footprint.
 if(clip||diameter<NOMINAL_TILE_MM){
  const ns='http://www.w3.org/2000/svg',defs=doc.createElementNS(ns,'defs'),clip=doc.createElementNS(ns,'clipPath'),poly=doc.createElementNS(ns,'polygon');
  const id=namespace+'-'+view.slotId+'-footprint';
  clip.setAttribute('id',id);clip.setAttribute('clipPathUnits','userSpaceOnUse');
  poly.setAttribute('points',geometry.hole.map(p=>p.x+','+p.y).join(' '));
  poly.setAttribute('data-game-tile-footprint','true');
  clip.append(poly);defs.append(clip);outer.append(defs);
  outer.setAttribute('clip-path','url(#'+id+')');
 }
 outer.append(g);return outer;
}
export function tileDetailText(view){
 const stock=view.live.stock;
 const owner=OWNERS[view.owner]?.name||'';
 const info=[owner,view.status==='under'?'Строительство '+view.delivered.length+'/'+view.required.length:'Готово'];
 if(view.status==='complete'){
  info.push('VP '+(view.live.vp??view.catalog.baseVP??'—'));
  if(view.live.stockKind==='goods')info.push('Приём товаров '+view.live.goodsUsed+'/'+view.live.capacity);
  else if(stock)info.push('Запас '+stock.length+'/'+view.live.capacity+(stock.length?' · '+stock.join(', '):''));
  if(view.catalog.bureauFreeLand)info.push('Контракт бюро: один платный участок на выбор за $0');
  if(view.live.hasAction)info.push(view.live.occupantId==null?'Ячейка действия не занята':'Действие использовано: '+OWNERS[view.live.occupantId]?.name);
 }
 return info.join(' · ');
}
