/**
 * SF1906 research state foundation (registry-backed).
 *
 * One canonical record per research ID. This module owns migration and
 * selectors; acquisition, financing and global effects are implemented by
 * the shared game-core research transactions, not duplicated here.
 *
 * New cards are registered in research-cards.js, not hard-coded in this module.
 */
import {RESEARCH_CARDS,researchCardById} from './research-cards.js?v=activation33';

export const RESEARCH_STATUSES=Object.freeze(['available','held','funded']);

function newEntry(){
  return {status:'available',holderId:null,fundedRound:null};
}

export function createResearchState(){
  return Object.fromEntries(RESEARCH_CARDS.map(card=>[card.id,newEntry()]));
}

/**
 * Idempotent, additive migration for old saves with no research field.
 * Never reassign existing card records, so held/funded research survives reload.
 * Unknown entries are retained for forward-compatible saves; validation reports
 * them without destructively rewriting a saved game.
 */
export function ensureResearchState(state){
  if(!state||typeof state!=='object')throw new TypeError('game-state-required');
  if(!state.research||typeof state.research!=='object'||Array.isArray(state.research))
    state.research={};
  for(const card of RESEARCH_CARDS){
    if(!Object.hasOwn(state.research,card.id))
      state.research[card.id]=newEntry();
  }
  return state.research;
}

/** Non-mutating per-card snapshot; missing entries in legacy saves are available. */
export function researchCardState(state,id){
  if(!researchCardById(id))return null;
  const entry=state?.research?.[id];
  return entry?{...entry}:newEntry();
}

/** Canonical registry-backed listing, never an independent research deck. */
export function listResearchStates(state,{status=null,holderId=null}={}){
  return RESEARCH_CARDS.map(card=>({id:card.id,...researchCardState(state,card.id)}))
    .filter(entry=>(status===null||entry.status===status)
      &&(holderId===null||entry.holderId===holderId));
}

/** Non-destructive integrity diagnostics for future acquire/fund transactions. */
export function validateResearchState(state){
  const errors=[];
  const entries=state?.research;
  if(!entries||typeof entries!=='object'||Array.isArray(entries))return ['missing-research-state'];
  const registered=new Set(RESEARCH_CARDS.map(c=>c.id));
  for(const id of Object.keys(entries))if(!registered.has(id))errors.push(id+':unknown-id');
  const players=new Set((state.players||[]).map(p=>p.id));
  for(const card of RESEARCH_CARDS){
    const id=card.id,entry=entries[id];
    if(!entry||typeof entry!=='object'||Array.isArray(entry)){
      errors.push(id+':missing-entry');continue;
    }
    if(!RESEARCH_STATUSES.includes(entry.status)){
      errors.push(id+':invalid-status');continue;
    }
    if(entry.status==='available'&&(entry.holderId!==null||entry.fundedRound!==null))
      errors.push(id+':available-has-owner-or-round');
    if(entry.status==='held'&&(!players.has(entry.holderId)||entry.fundedRound!==null))
      errors.push(id+':invalid-held');
    if(entry.status==='funded'&&(!players.has(entry.holderId)
      ||!Number.isInteger(entry.fundedRound)||entry.fundedRound<1
      ||entry.fundedRound>state.round))
      errors.push(id+':invalid-funded');
  }
  return errors;
}

/** OFFICE 22: one physical research deck, a public yearly row and the
 * original ownership/funding registry. "available" remains the unowned
 * status; openness is a separate market predicate. No duplicate research. */
export function researchMarketLimit(playerCount){
  return Number(playerCount)>=4?3:2;
}
const unownedIds=state=>RESEARCH_CARDS.filter(c=>researchCardState(state,c.id)?.status==='available').map(c=>c.id);
function shuffledIds(ids,rng){
  const out=[...ids];
  if(typeof rng==='function')for(let i=out.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}
/** Migration is deterministic unless a fresh game explicitly supplies RNG.
 * The existing row is never filled mid-year. Newly registered cards go
 * into the closed queue, not into a space already taken this year. */
export function ensureResearchMarket(state,{rng=null}={}){
  ensureResearchState(state);
  const available=unownedIds(state),valid=new Set(available),limit=researchMarketLimit(state.players?.length);
  if(!Array.isArray(state.researchMarket)||!Array.isArray(state.researchDeck)||!Number.isInteger(state.researchMarketRound)){
    const order=shuffledIds(available,rng);
    state.researchMarket=order.slice(0,limit);state.researchDeck=order.slice(limit);
    state.researchMarketRound=state.round;
    return state.researchMarket;
  }
  const seen=new Set(),row=[];
  for(const id of state.researchMarket){
    if(!valid.has(id)||seen.has(id)||row.length>=limit)continue;
    row.push(id);seen.add(id);
  }
  const deck=[];
  // Preserve any valid closed cards and recover untracked available cards.
  for(const id of [...state.researchDeck,...available]){
    if(!valid.has(id)||seen.has(id))continue;
    deck.push(id);seen.add(id);
  }
  state.researchMarket=row;state.researchDeck=deck;
  return row;
}
/** Pure selectors never reveal closed card IDs to the interface or bots. */
export function researchOpenIds(state){
  const row=Array.isArray(state.researchMarket)?state.researchMarket:unownedIds(state).slice(0,researchMarketLimit(state.players?.length));
  return [...new Set(row)].filter(id=>researchCardState(state,id)?.status==='available').slice(0,researchMarketLimit(state.players?.length));
}
export function researchIsOpen(state,id){return researchOpenIds(state).includes(id);}
export function researchClosedCount(state){return Math.max(0,unownedIds(state).length-researchOpenIds(state).length);}
/** Called only after an actual acquisition (or direct office funding). */
export function removeOpenResearch(state,id){
  ensureResearchMarket(state);
  state.researchMarket=state.researchMarket.filter(x=>x!==id);
  state.researchDeck=state.researchDeck.filter(x=>x!==id);
}
/** One actual new year: unused proposals go to the end of the closed
 * queue; deal at most the scaled number of distinct unowned cards. */
export function refreshResearchMarket(state){
  ensureResearchMarket(state);
  if(state.finished||state.researchMarketRound>=state.round)return researchOpenIds(state);
  state.researchDeck.push(...state.researchMarket);
  state.researchMarket=state.researchDeck.splice(0,researchMarketLimit(state.players?.length));
  state.researchMarketRound=state.round;
  return researchOpenIds(state);
}
