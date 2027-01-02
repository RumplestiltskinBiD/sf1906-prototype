// Canonical physical partnership market, one queue per departure route.
import {PARTNERSHIP_CARDS,partnershipCardById} from './partnership-cards.js?v=routes17';
export const PARTNER_MARKET_LIMIT=2;
export const PARTNER_ROUTES=Object.freeze({
 ferry:Object.freeze({label:'Морские',terminal:'Ferry Building',districtId:'financial',icon:'port'}),
 rail:Object.freeze({label:'Железнодорожные',terminal:'Third & Townsend',districtId:'soma',icon:'rail'})
});
const idsFor=route=>PARTNERSHIP_CARDS.filter(c=>c.route===route).map(c=>c.id);
const distinct=ids=>[...new Set(ids)];
const activeIds=m=>new Set([...Object.values(m.permanentByPlayer||{}),...(m.pendingDeals||[]).map(d=>d.cardId)].filter(Boolean));
function shuffled(ids,rng){
 const copy=[...ids];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
// A separate deterministic seed preserves the established project/newspaper/
// supply RNG and lets an old saved game receive its initial partner market.
function marketRng(state){
 let hash=2166136261;
 const seed=JSON.stringify([state.newsDeck||[],state.market?.map(x=>x?.uid)||[],state.round]);
 for(const character of seed){hash^=character.charCodeAt(0);hash=Math.imul(hash,16777619);}
 return ()=>{hash=(Math.imul(hash,1664525)+1013904223)|0;return (hash>>>0)/4294967296;};
}
export function ensurePartnershipMarket(state,{rng=marketRng(state)}={}){
 let m=state.partnershipMarket;
 if(!m){
  m=state.partnershipMarket={round:state.round,rows:{},queues:{},permanentByPlayer:{},pendingDeals:[],usedTerminals:{},newPermanentRound:{}};
  for(const route of Object.keys(PARTNER_ROUTES)){
   const deck=shuffled(idsFor(route),rng);
   m.rows[route]=deck.splice(0,PARTNER_MARKET_LIMIT);m.queues[route]=deck;
  }
 }
 m.annualUses??={};m.financeUsed??={};m.creditPenalty??={};m.electrifiedDistricts??={};m.gasHouseCove??=false;m.completionOffers??=[];m.history??=[];m.ravenCargo??={};m.reliefFund??={};
 if(state.finished||m.round>=state.round)return m;
 // Logistics one-offs can be fulfilled during the current year; a signed
 // construction contract remains in force until its selected completion.
 const activeDeal=d=>['T05','T07','T13'].includes(d.cardId)||d.round>=state.round;
 for(const d of m.pendingDeals)if(!activeDeal(d))m.history.push({kind:'expired',playerId:d.playerId,cardId:d.cardId,round:d.round});
 m.pendingDeals=m.pendingDeals.filter(activeDeal);
 m.completionOffers=[];m.ravenCargo={};
 const blocked=activeIds(m);
 // New year only. Returned cards and previously held cards that were released
 // may join the back of their own queue, never a different terminal.
 for(const route of Object.keys(PARTNER_ROUTES)){
  const valid=new Set(idsFor(route));
  const queue=distinct([...(m.queues[route]||[]),...(m.rows[route]||[]),...valid])
   .filter(id=>valid.has(id)&&!blocked.has(id));
  m.rows[route]=queue.splice(0,PARTNER_MARKET_LIMIT);m.queues[route]=queue;
 }
 m.round=state.round;m.usedTerminals={};
 return m;
}
export function openPartnerIds(state,route){
 const m=state.partnershipMarket;if(!m||!Object.hasOwn(PARTNER_ROUTES,route))return [];
 const blocked=activeIds(m);
 return distinct(m.rows[route]||[]).filter(id=>partnershipCardById(id)?.route===route&&!blocked.has(id)).slice(0,PARTNER_MARKET_LIMIT);
}
export function partnerMarketCards(state,route){return openPartnerIds(state,route).map(partnershipCardById);}
