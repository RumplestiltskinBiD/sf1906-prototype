import {partnershipCardById} from './partnership-cards.js?v=routes17';
import {ensurePartnershipMarket,PARTNER_ROUTES} from './partnership-market.mjs?v=59';
import {reliefFundBalance,settleReliefFund,recordReliefDonation,expeditionDonationPreview,settleExpeditionDonation,coldStorageActive,coldStorageRetainedAtYearEnd,renewColdStorage,partnerPortSlots,defaultPartnerWoodPlan,partnershipOfferCheck,registerPartnerContract,activatePartnerWood,partnerHauler,partnerHaulerOptions,consumePartnerHauler,partnerIncomeBonus,partnerIncomePenalty,isPartnerDrop,partnerDropDistrict,partnerDeliveryTargets as standardPartnerDeliveryTargets,validatePartnerDrop,settlePartnerDrop,settlePartnerLandCompletion,partnerLandCompletionPreview,ravenPortOptions,ravenArrivalPending,ravenCargo,ravenSource,activateRavenArrival,consumeRavenCargo,basinSwapOptions,currentBasinExchange,activateBasinExchange,queuePartnerCompletion,currentPartnerCompletion,resolvePartnerCompletion,permanentPartner,partnerOneOffs,partnerAnnualUsed,partnerMode,partnerOccupied} from './partnership-effects.mjs?v=arctic59';
export {reliefFundBalance,coldStorageActive,currentBasinExchange,ravenArrivalPending,ravenCargo,partnerLandCompletionPreview,partnerIncomeBonus,partnerIncomePenalty,permanentPartner,partnerOneOffs,partnerAnnualUsed,partnerMode,partnerOccupied,currentPartnerCompletion,isPartnerDrop,partnerDropDistrict};

import {grantOfficeCard,officeLeaderReady,spendOfficeLeader,COMMERCE_OVERFLOW,COMMERCE_EXPORT_LIMIT} from './office-state.mjs?v=arctic59';
import {NEWS_CARDS,newsCard,newsYear,SERVICE_OPERATION_OWNER_INFLUENCE} from './newspaper-cards.js?v=production50';
import {createResearchState,ensureResearchState,researchCardState,ensureResearchMarket,researchOpenIds,researchIsOpen,removeOpenResearch,refreshResearchMarket} from './research-state.js?v=botcrime43';
import {RESEARCH_CARDS,researchCardById} from './research-cards.js?v=botcrime43';
import {E614_LAYOUT_ID,initializeE614Layout,usesE614} from './physical-playtest-e614-state.js';
import {choosePlot,ensurePlotAssignments} from './physical-plot-state.js';
import {DISTRICT_RISK_MODEL,initializeDistrictRiskCounters,readDistrictRiskCounters,previewDistrictRiskChange,changeDistrictRiskCounters} from './district-risk-state.js';
export {createResearchState,ensureResearchState,researchCardState,listResearchStates,validateResearchState,RESEARCH_STATUSES,ensureResearchMarket,researchOpenIds,researchIsOpen,researchClosedCount,researchMarketLimit,refreshResearchMarket} from './research-state.js?v=botcrime43';

export const PLAYER_NAMES = ['Синий','Красный','Зелёный'];
export const PLAYER_KEYS = ['blue','red','green'];
export const MAX_ROUNDS = 6;
export const RESOURCE_PRICES = {Lumber:1,Masonry:1,Steel:2};
export const CONTRABAND_CARGO = 'Contraband';
export const BEER_CARGO = 'Beer';
export const BREAD_CARGO = 'Bread';
export const FARM_CARGO = 'FarmProduce';
export const FARM_PROJECT_ID='family_farm';
export const FISH_CARGO='FishProduce';
export const FISHERY_PROJECT_ID='fishery';
export const FISHERY_STOCK_CAPACITY=2;
export const SPIRITS_CARGO='SpiritsProduce';
export const DISTILLERY_PROJECT_ID='distillery';
export const DISTILLERY_STOCK_CAPACITY=2;
export const LIVERY_STABLE_ID='livery_stable';
export const LUMBER_YARD_ID='lumber_yard';
export const COASTAL_RESORT_ID='coastal_resort';
export const RESORT_FREE_LAND_DISTRICTS=Object.freeze(['marina','northbeach']);
export const RICHMOND_DISTRICTS=Object.freeze(['innerrichmond','outerrichmond']);
export const FARM_STOCK_CAPACITY=2;
export const FARM_DISTRICTS=Object.freeze(['innerrichmond','outerrichmond','innersunset','sunset']);
// Only registered legal trade goods are accepted by the shared-capacity buyers.
export const PINK_GOODS = Object.freeze([BEER_CARGO,BREAD_CARGO,FARM_CARGO,FISH_CARGO,SPIRITS_CARGO]);
export const BREAD_FACTORY_ID='steam_bakery';
export const BREAD_FACTORY_OUTPUTS=Object.freeze([2,4]);
// All completed copies have their own shared yearly sale capacity across pink goods.
export const GOODS_BUYER_CAPACITIES = Object.freeze({wholesale_market:3,shops:1,club:2,pub:2,[COASTAL_RESORT_ID]:2});
export const BREWERY_STOCK_CAPACITY = 2;
export const BEER_CARRIER_PAYMENT = 3;
// One common pink-goods payout, regardless of which factory made the cube.
export const PINK_CARRIER_PAYMENT = BEER_CARRIER_PAYMENT;
export const CONTRABAND_STOCK_CAPACITY = 2;
export const CONTRABAND_CARRIER_PAYMENT = 6;
export const START_CAPITAL = 20;
export const BASE_ROUND_INCOME = 5;
const LEGACY_BASE_ROUND_INCOME = 3;
// An existing game keeps the economy with which it started. In older saves
// the $3 base was implicit and +2 was sometimes a separate test adjustment.
export function baseRoundIncome(state){return Number.isSafeInteger(state?.baseRoundIncome)&&state.baseRoundIncome>=0?state.baseRoundIncome:LEGACY_BASE_ROUND_INCOME;}
export const CONSTRUCTION_UPKEEP_COST = 1;
export const INFLUENCE_START_POSITIONS = Object.freeze([2,3,4]);
export const ADVERTISING_CAMPAIGN_COST = 2;
export const ADVERTISING_CAMPAIGN_INCOME = 2;
export const BANK_LOAN_CASH = 5;
export const MAX_ACTIVE_LOANS = 2;
export const BUREAU_LAND_DISCOUNT = 2;
export const HAND_LIMIT = 5;
export const STARTER_DRAFT_SIZE = 5;
export const STARTER_KEEP = 2;
export const WORKERS_PER_PLAYER = 3;
export const MAX_SUSPICION = 3;
export const STARTING_WORKER_DISTRICT = 'civic';
export const PROJECT_COPIES = 2;
// Fixed fee for standard projects, payable once at construction start in addition to land.
export const STANDARD_PROJECT_FEE = 2;
// OFFICE 12: тяжёлая промышленность удешевляет район однократно при завершении.
// Новые доходы компенсируют дорогую стройку и равный доступ конкурентов к материалам.
// OFFICE 13: мастерские обслуживают пожарные части, но сами не повышают ценность земли.
export const LAND_VALUE_COMPLETION_CHANGE = {polytechnic_campus:1,grand_city_square:2,std_fire:1,std_police:1,std_clinic:1,factory:-1,brickworks:-1,foundry:-1,firehouse:1,clinic:1,police:1,publicworks:1,school:1,streetcar:1};
export const BUILDING_TYPES = Object.freeze(['Жилое','Бизнес','Промышленное','Общественное','Торговое']);
export const MARKET_STREET_DISTRICTS = Object.freeze(['noe','mission','civic','soma','financial']);
export const POOR_GROUND_DISTRICTS = Object.freeze(['marina','financial','soma','mission','missionbay']);
export const STABLE_GROUND_DISTRICTS = Object.freeze(['pacific','chinatown']);

export const LOGISTICS_RESOURCE_WEIGHTS = {Lumber:0.40,Masonry:0.35,Steel:0.25};
export const CONSTRUCTION_STAGING_CAPACITY = 3;
export const WAGON_UPGRADE_PRICE = 2;
export const WAGON_MAX_LEVEL = 3;
export const WAREHOUSE_STORAGE_CAPACITY = 5;
export const DELIVERY_EDGE_COST = 1;
export const DELIVERY_EXTRA_LOADING_COST = 1;
export const DELIVERY_HAULERS = [
  {id:'dray2a',name:'Малая подвода A',capacity:2,baseCost:0,limited:true},
  {id:'dray2b',name:'Малая подвода B',capacity:2,baseCost:0,limited:true},
  {id:'wagon3a',name:'Стандартная повозка A',capacity:3,baseCost:1,limited:true},
  {id:'wagon3b',name:'Стандартная повозка B',capacity:3,baseCost:1,limited:true},
  {id:'heavy4',name:'Тяжёлая повозка',capacity:4,baseCost:2,limited:true},
  {id:'freight5',name:'Грузовая повозка',capacity:5,baseCost:3,limited:true},
  {id:'standard',name:'Обычный перевозчик',capacity:3,baseCost:3,limited:false}
];

// E6.14 uses one unlimited carrier; the existing shared pool remains authoritative elsewhere.
export const E614_DELIVERY_HAULER=Object.freeze({id:'standard',name:'Универсальный перевозчик',capacity:3,baseCost:1,limited:false});
export function deliveryHaulerProfiles(state,playerId=currentDeveloper(state)){return usesE614(state)?[E614_DELIVERY_HAULER,...partnerHaulerOptions(state,playerId)]:DELIVERY_HAULERS;}
export function deliveryHauler(state,id,playerId=currentDeveloper(state)){
  const special=usesE614(state)?partnerHauler(state,playerId,id):null;if(special)return special;
  // Existing plan IDs can only refer to the same universal service in E6.14.
  // No legacy ID (including freight5) can restore its old capacity or price.
  if(usesE614(state))return id==null||DELIVERY_HAULERS.some(h=>h.id===id)?E614_DELIVERY_HAULER:null;
  return DELIVERY_HAULERS.find(h=>h.id===id)||null;
}

export const LOGISTICS_NODES = [
  {id:'broadway',name:'Broadway Wharf',shortName:'Broadway Wharf',districtId:'northbeach',kind:'port',throughput:3,x:1048,y:195,weights:{Lumber:0.60,Masonry:0.30,Steel:0.10},profile:'Дерево'},
  {id:'pacificmail',name:'Pacific Mail / Pier 40',shortName:'Pacific Mail',districtId:'soma',kind:'rail-port',throughput:4,x:1195,y:525,weights:{Lumber:0.40,Masonry:0.40,Steel:0.20},profile:'Смешанный импорт'},
  {id:'southernpacific',name:'Southern Pacific · Third & Townsend',shortName:'SP · 3rd & Townsend',districtId:'soma',kind:'rail',throughput:4,x:1052,y:560,weights:{Lumber:0.40,Masonry:0.35,Steel:0.25},profile:'Универсальный ж/д'},
  {id:'chinabasin',name:'China Basin / ATSF',shortName:'China Basin',districtId:'missionbay',kind:'rail-port',throughput:4,x:1225,y:625,weights:{Lumber:0.35,Masonry:0.40,Steel:0.25},profile:'Промышленный смешанный'},
  {id:'unioniron',name:'Union Iron Works / Potrero Point',shortName:'Union Iron Works',districtId:'potrero',kind:'industrial-rail-port',throughput:2,x:1222,y:850,weights:{Lumber:0.20,Masonry:0.25,Steel:0.55},profile:'Сталь'}
];

export const NEUTRAL_MATERIAL_SUPPLIERS = Object.freeze([
  {id:'gray-quarry',name:'Gray Brothers Quarry',shortName:'Gray Bros. Quarry',districtId:'noe',resource:'Masonry',unitPrice:3,x:668,y:807,code:'К',historical:'Каменоломня · Noe Valley'},
  {id:'engle-lumber',name:'Engle & Son Lumber Yard',shortName:'Engle & Son',districtId:'marina',resource:'Lumber',unitPrice:3,x:692,y:151,code:'Д',historical:'Lumber yard · Fillmore & Francisco'},
  {id:'axford-iron',name:'Axford Bros. Iron Foundry',shortName:'Axford Bros.',districtId:'mission',resource:'Steel',unitPrice:5,x:844,y:688,code:'С',historical:'Iron foundry · 2256 Harrison'}
]);

// OFFICE 31: one physical card per goal type; existing legacy saves retain their actual cards.
export const CITY_GOAL_COPIES = 1;
export const COASTAL_GOAL_ID='C06';
export const CAPITAL_GOAL_ID='C07';
export const CAPITAL_GOAL_MIN_MATERIALS=5;
export function isCapitalGoalProject(id){return (projectById(id)?.materials?.length??0)>=CAPITAL_GOAL_MIN_MATERIALS;}
export const COASTAL_GOAL_DISTRICTS=Object.freeze(['outerrichmond','sunset','marina','financial']);
// OFFICE 27: district commissions diversify the map without subsidies or new subsystems.
export const DISTRICT_GOAL_SPECS=Object.freeze([
  {id:'C08',name:'Развитие Western Addition',districtId:'western',districtName:'Western Addition',count:3,type:null,capital:8,prestige:7,failPrestige:4},
  {id:'C09',name:'Освоение Outer Richmond',districtId:'outerrichmond',districtName:'Outer Richmond',count:3,type:null,capital:12,prestige:9,failPrestige:4},
  {id:'C10',name:'Застройка Outer Sunset',districtId:'sunset',districtName:'Outer Sunset',count:3,type:null,capital:10,prestige:8,failPrestige:4},
  {id:'C11',name:'Промышленность Haight-Ashbury',districtId:'haight',districtName:'Haight-Ashbury',count:2,type:'Промышленное',capital:8,prestige:6,failPrestige:4},
  {id:'C12',name:'Торговый North Beach',districtId:'northbeach',districtName:'North Beach',count:2,type:'Торговое',capital:6,prestige:5,failPrestige:3},
  {id:'C13',name:'Промышленный Potrero',districtId:'potrero',districtName:'Potrero',count:2,type:'Промышленное',capital:6,prestige:5,failPrestige:3},
  // OFFICE 28: distribute like services across distinct approaches to one landmark.
  {id:'C14',name:'Освоение склонов Twin Peaks',landmarkId:'twinpeaks',districtName:'Twin Peaks',distinctDistricts:true,count:3,type:'Жилое',capital:12,prestige:9,failPrestige:4,flavor:'Жилая застройка расширяется на разных склонах, а не только в одном квартале.'},
  {id:'C15',name:'Торговля у Golden Gate Park',landmarkId:'park',districtName:'Golden Gate Park',distinctDistricts:true,count:3,type:'Торговое',capital:8,prestige:7,failPrestige:4,flavor:'Развитие торговли обслуживает посетителей, подходящих к парку с разных сторон.'},
  // OFFICE 29: two distinct buildings serve complementary functions in a district.
  {id:'C16',name:'Южный жилой квартал',districtId:'bernal',districtName:'Bernal Heights',count:2,requiredTypes:Object.freeze(['Жилое','Общественное']),capital:6,prestige:5,failPrestige:3,flavor:'Город развивает жильё и необходимые общественные службы для жителей нового южного квартала.'},
  {id:'C17',name:'Административно-деловой квартал',districtId:'civic',districtName:'Civic Center',count:2,requiredTypes:Object.freeze(['Бизнес','Общественное']),capital:6,prestige:5,failPrestige:3,flavor:'Муниципальные учреждения привлекают деловые услуги, создавая административно-деловой центр.'},
  // OFFICE 30: stimulate the northern chain without requiring a monopoly of scarce district slots.
  {id:'C18',name:'Освоение северных кварталов',districtIds:Object.freeze(['marina','northbeach','chinatown']),districtName:'Marina, North Beach, Chinatown',distinctDistricts:true,count:3,type:null,capital:10,prestige:8,failPrestige:4,flavor:'Город поощряет развитие трёх соседних северных кварталов, распределяя инвестиции между ними.'}
].map(Object.freeze));
export function districtGoalSpec(id){return DISTRICT_GOAL_SPECS.find(g=>g.id===id)||null;}
export function districtGoalEligibleDistricts(spec){
  return spec.districtIds??(spec.landmarkId?districtNeighbors(spec.landmarkId).filter(id=>districtById(id)?.buildable):[spec.districtId]);
}
export function districtGoalMatchesProject(spec,districtId,projectId){
  const types=projectTypes(projectId);
  return districtGoalEligibleDistricts(spec).includes(districtId)&&(!spec.type||types.includes(spec.type))&&(!spec.requiredTypes||spec.requiredTypes.some(type=>types.includes(type)));
}
// Each required category must be assigned to a distinct completed building.
// Small bounded backtracking (only goal requirements); dual categories are alternatives, not two buildings.
function districtGoalTypeMatches(buildings,requiredTypes){
  let best=0;
  const visit=(index,used,matched)=>{
    if(index>=requiredTypes.length){best=Math.max(best,matched);return;}
    visit(index+1,used,matched);
    for(const c of buildings){
      if(used.has(c.id)||!projectTypes(c.projectId).includes(requiredTypes[index]))continue;
      used.add(c.id);visit(index+1,used,matched+1);used.delete(c.id);
    }
  };
  visit(0,new Set(),0);return best;
}
function districtGoalRequirement(spec){
  if(spec.districtIds&&spec.distinctDistricts&&spec.count===spec.districtIds.length)return 'По одному своему завершённому зданию в каждом районе: '+spec.districtName;
  if(spec.requiredTypes)return 'Два своих завершённых здания в '+spec.districtName+': '+spec.requiredTypes.map(t=>t.toLowerCase()).join(' и ')+' (разные здания)';
  const typeText=spec.type==='Промышленное'?'промышленных ':spec.type==='Торговое'?'торговых ':spec.type==='Жилое'?'жилых ':'';
  if(spec.distinctDistricts)return spec.count+' собственных завершённых '+typeText+'здания в '+spec.count+' разных районах, прилегающих к '+spec.districtName;
  return spec.count+' собственных завершённых '+typeText+'здания в '+spec.districtName;
}
export const CITY_GOALS = Object.freeze([
  {id:'C01',name:'Западная жилая экспансия',sponsor:'Western Land & Improvement Syndicate',
    requirement:'2 Жилых здания в 2 разных западных районах',
    reward:{capital:4,prestige:4,influence:0},failPrestige:2,
    flavor:'Частный синдикат продвигает жилое расширение к западу от старого городского ядра.'},
  {id:'C02',name:'Новый деловой центр',sponsor:'Downtown Property Association',
    requirement:'2 Бизнес-здания в Financial / Civic Center / SoMa',
    reward:{capital:5,prestige:4,influence:0},failPrestige:3,
    flavor:'Землевладельцы и предприниматели добиваются концентрации новой деловой застройки.'},
  {id:'C03',name:'Промышленный узел',sponsor:'San Francisco Industrial & Freight Association',
    requirement:'Промышленное + Торговое в одном районе с Port или Rail',
    reward:{capital:6,prestige:5,influence:0},failPrestige:4,
    flavor:'Грузовые интересы связывают производство, хранение и доступ к региональным перевозкам.'},
  {id:'C04',name:'Расширение городских служб',sponsor:'Board of Public Works',
    requirement:'2 разных Общественных здания в 2 разных районах',
    reward:{capital:4,prestige:5,influence:1},failPrestige:4,
    flavor:'Город требует распределять муниципальные службы между растущими районами.'},
  {id:'C05',name:'Новый квартал Mission Bay',sponsor:'Mission Bay Development Syndicate',
    requirement:'3 здания в Mission Bay, минимум 2 разных типа',
    reward:{capital:8,prestige:7,influence:0},failPrestige:5,
    flavor:'Спекулятивный синдикат пытается превратить прибрежные земли Mission Bay в новый городской квартал.'},
  {id:COASTAL_GOAL_ID,name:'Развитие побережья',sponsor:'Coastal Improvement Association',
    requirement:'3 собственных завершённых здания в 3 разных районах из Outer Richmond, Outer Sunset, Marina, Financial District',
    reward:{capital:10,prestige:8,influence:0},failPrestige:4,
    flavor:'Городские инвесторы расширяют застройку на прибрежные территории вдали от основных грузовых узлов.'},
  // OFFICE 26: costly projects should be a viable alternative to small buildings.
  {id:CAPITAL_GOAL_ID,name:'Капитальная застройка',sponsor:'City Improvement Association',
    requirement:'2 собственных завершённых здания, каждое с рецептом от 5 материалов; любые районы',
    reward:{capital:10,prestige:8,influence:0},failPrestige:4,
    flavor:'Инвесторы поощряют крупные капитальные проекты вместо многочисленных мелких строек.'},
  ...DISTRICT_GOAL_SPECS.map(g=>({id:g.id,name:g.name,sponsor:g.districtName+' Development Association',
    requirement:districtGoalRequirement(g),reward:{capital:g.capital,prestige:g.prestige,influence:0},
    failPrestige:g.failPrestige,flavor:g.flavor??('Городские инвесторы продвигают развитие района '+g.districtName+'.')}))
]);
export function cityGoalById(id){return CITY_GOALS.find(g=>g.id===id)||null;}
export function createCityGoalPool({rng=Math.random}={}){
  // A unique goal deck; unclaimed cards may rotate, but held/completed/failed cards never return.
  // The City Hall market retains its five places, which may remain empty when the pool runs out.
  const initial=shuffle(CITY_GOALS.map((g,i)=>({uid:`G0-${i+1}-${g.id}`,id:g.id})),rng);
  const market=initial.slice(0,5);const deck=initial.slice(5);let serial=1;
  for(let copy=1;copy<CITY_GOAL_COPIES;copy++)for(const goal of CITY_GOALS)deck.push({uid:`GD${serial++}-${goal.id}`,id:goal.id});
  return {market,deck:shuffle(deck,rng),discard:[]};
}

export function randomLogisticsResource(rng=Math.random,weights=LOGISTICS_RESOURCE_WEIGHTS){
  const roll=rng();
  if(roll<weights.Lumber)return 'Lumber';
  if(roll<weights.Lumber+weights.Masonry)return 'Masonry';
  return 'Steel';
}

// H03 changes only the number of newly generated cubes at sea ports.
// Keep each node's normal material probability distribution.
export const H03_SEA_PORT_IDS=Object.freeze(['broadway','pacificmail','chinabasin','unioniron']);
export function generateLogisticsSupply({rng=Math.random,h03=false}={}){
  return Object.fromEntries(LOGISTICS_NODES.map(node=>[
    node.id,
    Array.from({length:Math.max(0,node.throughput-(h03&&H03_SEA_PORT_IDS.includes(node.id)?1:0))},
      ()=>randomLogisticsResource(rng,node.weights||LOGISTICS_RESOURCE_WEIGHTS))
  ]));
}

// R05 predicts the complete *ordinary* manifest, not a secret future
// newspaper. H03/F03/C02 modify this same physical cargo on reveal.
const FORECAST_MATERIALS=new Set(['Lumber','Masonry','Steel']);
function validLogisticsSupplyShape(supply){
  return !!supply&&typeof supply==='object'&&
    Object.keys(supply).length===LOGISTICS_NODES.length&&
    LOGISTICS_NODES.every(n=>Array.isArray(supply[n.id])&&
      supply[n.id].every(x=>FORECAST_MATERIALS.has(x)));
}
function validLogisticsManifest(supply){
  return validLogisticsSupplyShape(supply)&&
    LOGISTICS_NODES.every(n=>supply[n.id].length===n.throughput);
}
function copyLogisticsSupply(supply){
  return Object.fromEntries(LOGISTICS_NODES.map(n=>[n.id,[...supply[n.id]]]));
}
function fundedLogisticsForecastEffect(state){
  return RESEARCH_CARDS.find(c=>c.effect?.type==='reveal-next-year-logistics-supply'&&
    researchCardState(state,c.id)?.status==='funded')?.effect||null;
}
function createNextLogisticsForecast(state,rng){
  if(!fundedLogisticsForecastEffect(state)||state.round>=MAX_ROUNDS)return null;
  return {round:state.round+1,supply:generateLogisticsSupply({rng})};
}
/** Read-only shared R05 preview; never exposes the undisclosed newsDeck. */
export function researchLogisticsForecast(state){
  if(!fundedLogisticsForecastEffect(state)||state.round>=MAX_ROUNDS)return null;
  const forecast=state.researchLogisticsForecast;
  if(forecast?.round!==state.round+1||!validLogisticsManifest(forecast.supply))return null;
  return {round:forecast.round,year:1899+forecast.round,
    supply:copyLogisticsSupply(forecast.supply),
    scope:'ordinary-supply-before-newspaper',possibleAdjustments:['H03','F03','C02']};
}
/** A post-reveal receipt lets Stage 8 explain a changed forecast after purchases. */
export function researchLogisticsArrivalReport(state){
  const arrived=state?.researchLogisticsArrival;
  if(!fundedLogisticsForecastEffect(state)||!Number.isInteger(arrived?.round)
    ||arrived.round!==state.round||!validLogisticsManifest(arrived.planned)
    ||!validLogisticsSupplyShape(arrived.actual))return null;
  return {round:arrived.round,year:1899+arrived.round,
    planned:copyLogisticsSupply(arrived.planned),
    actual:copyLogisticsSupply(arrived.actual),
    adjustment:['H03','F03','C02'].includes(arrived.adjustment)?arrived.adjustment:null};
}

export function refreshLogisticsSupply(state,{rng=Math.random,consumeForecast=false}={}){
  // If the current F03 incident has already been drawn, the current year's
  // stocks (including player purchases) must never be regenerated.
  if(f03CurrentPortIncident(state))return state.logisticsSupply;
  // An explicit second refresh during H03 must not refill purchased cargo.
  if(activeNewspaper(state)?.id==='H03'&&state.newsH03SupplyRound===state.round)
    return state.logisticsSupply;
  const h03=activeNewspaper(state)?.id==='H03'&&state.newsLastResolvedRound!==state.round;
  const forecast=state.researchLogisticsForecast;
  const useForecast=consumeForecast&&!!fundedLogisticsForecastEffect(state)&&
    forecast?.round===state.round&&validLogisticsManifest(forecast.supply);
  const fresh=useForecast?copyLogisticsSupply(forecast.supply):generateLogisticsSupply({rng,h03});
  // A quarantine cancels the final planned delivery at each sea port.
  // Each draw was i.i.d. per port profile; all other planned cargo survives.
  if(useForecast&&h03)for(const id of H03_SEA_PORT_IDS)fresh[id].pop();
  state.logisticsSupply=fresh;
  if(consumeForecast)state.researchLogisticsForecast=null;
  state.newsH03SupplyRound=h03?state.round:null;
  if(activeNewspaper(state)?.id==='F03'&&state.newsLastResolvedRound!==state.round)
    applyF03PortFire(state,{rng});
  return state.logisticsSupply;
}


// C02 v2. Theft uses physical cubes from exactly one actual sea port.
// An unavailable port (<2 cubes) is quarantined as an unresolved design edge:
// no partial theft, replenishment, alternative port or new goods are invented.
export const C02_PORTS_BY_D6=Object.freeze([
  'broadway','pacificmail','pacificmail','chinabasin','chinabasin','unioniron'
]);
const C02_MATERIALS=Object.freeze(['Lumber','Masonry','Steel']);
const c02RollIndex=rng=>{
  const raw=Number(rng()),value=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
  return Math.floor(value*6);
};
export function applyC02Theft(state,{rng=Math.random}={}){
  if(activeNewspaper(state)?.id!=='C02'||state.newsLastResolvedRound===state.round)
    return {ok:false,reason:'not-current-c02'};
  if(state.newsC02Incident)return {ok:false,reason:'already-drawn'};
  if(!C02_PORTS_BY_D6.every(id=>Array.isArray(state.logisticsSupply?.[id])&&
      state.logisticsSupply[id].every(t=>C02_MATERIALS.includes(t))))
    return {ok:false,reason:'invalid-port-stock'};
  const idx=c02RollIndex(rng),portId=C02_PORTS_BY_D6[idx];
  const stock=[...state.logisticsSupply[portId]],initialStock=stock.length,materials=[];
  if(initialStock>=2){
    for(let i=0;i<2;i++){
      const raw=Number(rng()),safe=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
      materials.push(stock.splice(Math.floor(safe*stock.length),1)[0]);
    }
  }
  const item={round:state.round,roll:idx+1,portId,materials,status:materials.length===2?'available':'insufficient-stock',
    initialStock,claimedBy:null,claim:null};
  // All validation and rolls complete. Remove only existing physical cubes.
  if(materials.length===2)state.logisticsSupply[portId]=stock;
  state.newsC02Incident=item;
  logEvent(state,'THE SAN FRANCISCO CALL · '+(LOGISTICS_NODES.find(n=>n.id===portId)?.name||portId)+
    ': '+(materials.length===2?'похищены '+materials.map(materialNameRu).join(' + '):
      'не хватает двух материалов для партии; случай требует решения дизайнера')+'.','accent');
  return {ok:true,incident:item};
}
export function c02ActiveLot(state){
  const c=state?.newsC02Incident;
  return activeNewspaper(state)?.id==='C02'&&state.newsLastResolvedRound!==state.round&&
    c?.round===state.round&&c.status==='available'&&Array.isArray(c.materials)&&c.materials.length===2&&
    C02_PORTS_BY_D6.includes(c.portId)?c:null;
}
export function c02Preview(state){
  const c=state?.newsC02Incident;
  if(!c||!C02_PORTS_BY_D6.includes(c.portId))return null;
  const port=LOGISTICS_NODES.find(n=>n.id===c.portId);
  return {...c,materials:[...(c.materials||[])],claim:c.claim?{...c.claim}:null,
    districtId:port?.districtId,active:!!c02ActiveLot(state)};
}
export function c02ReturnOptions(state,playerId){
  const c=c02ActiveLot(state);
  if(!c)return {ok:false,reason:state.newsC02Incident?.status==='insufficient-stock'?'insufficient-stock':
      state.newsC02Incident?.status==='returned'||state.newsC02Incident?.status==='kept'?'already-claimed':'not-current-c02'};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return {ok:false,reason:'player'};
  const districtId=LOGISTICS_NODES.find(n=>n.id===c.portId)?.districtId;
  const actionAvailable=canTakeMainAction(state,playerId)&&!state.pendingConstruction&&!state.pendingWorkerAction;
  const reachable=actionAvailable&&workerCanReachDistrict(state,playerId,districtId);
  const affordable=state.players[playerId].capital>=1;
  return {ok:true,portId:c.portId,districtId,cost:1,materials:[...c.materials],
    actionAvailable,reachable,affordable,available:actionAvailable&&reachable&&affordable};
}
export function returnC02Lot(state,playerId){
  const opt=c02ReturnOptions(state,playerId);
  if(!opt.ok)return {ok:false,reason:opt.reason};
  if(state.pendingConstruction||state.pendingWorkerAction)return {ok:false,reason:'pending-action'};
  if(!opt.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  if(!opt.reachable)return {ok:false,reason:'worker-range'};
  if(!opt.affordable)return {ok:false,reason:'capital'};
  const action=consumeMainAction(state,playerId,opt.districtId);
  if(!action.ok)return action;
  const player=state.players[playerId],incident=state.newsC02Incident;
  player.capital-=1;player.prestige=(Number(player.prestige)||0)+1;
  const influence=moveInfluence(state,playerId,1);
  state.logisticsSupply[opt.portId].push(...incident.materials);
  incident.status='returned';incident.claimedBy=playerId;
  incident.claim={mode:'returned',playerId,round:state.round,cost:1,
    materials:[...incident.materials],prestige:1,influenceSteps:influence.steps};
  logEvent(state,player.name+' выкупает похищенную партию за $1 и возвращает '+
    incident.materials.map(materialNameRu).join(' + ')+' в '+
    (LOGISTICS_NODES.find(n=>n.id===opt.portId)?.name||opt.portId)+
    ': +1 VP, +'+influence.steps+' Influence.','good');
  return {ok:true,claim:incident.claim,worker:action.worker};
}
function resolveC02Newspaper(state,card){
  const incident=state.newsC02Incident;
  if(!incident||incident.round!==state.round)return {ok:false,reason:'no-incident'};
  const report={year:newsYear(state.round),round:state.round,cardId:card.id,
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    c02:{roll:incident.roll,portId:incident.portId,materials:[...incident.materials],
      initialStock:incident.initialStock,status:incident.status,
      claimedBy:incident.claimedBy,claim:incident.claim?{...incident.claim}:null,
      unresolved:incident.status==='available'||incident.status==='insufficient-stock'}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  logEvent(state,'The San Francisco Call · '+report.year+': похищенная партия '+
    (incident.status==='returned'?'возвращена городу':
      incident.status==='kept'?'присвоена перевозчиком':'остаётся нерешённой (неутверждённый крайний случай)')+
    '. Дополнительных автоматических штрафов нет.','accent');
  return {ok:true,report};
}

// F03: one port is closed for the current year; its *generated* materials
// are redistributed, without changing their type/count or the rail station.
export const F03_PORTS_BY_D6=Object.freeze([
  'broadway','pacificmail','pacificmail','chinabasin','chinabasin','unioniron'
]);
export const F03_PRIORITY=Object.freeze(['pacificmail','chinabasin','broadway','unioniron']);
export function f03CurrentPortIncident(state){
  if(activeNewspaper(state)?.id!=='F03'||state.newsLastResolvedRound===state.round)return null;
  const item=state.newsF03Incident;
  return item?.round===state.round&&F03_PRIORITY.includes(item.portId)?item:null;
}
export function applyF03PortFire(state,{rng=Math.random}={}){
  if(activeNewspaper(state)?.id!=='F03')return {ok:false,reason:'not-f03'};
  if(state.newsLastResolvedRound===state.round)return {ok:false,reason:'already-resolved'};
  if(f03CurrentPortIncident(state))return {ok:false,reason:'already-applied'};
  // Validate the entire supply before drawing, so an invalid legacy save
  // cannot end up partly redistributed or consume a random draw.
  if(!LOGISTICS_NODES.every(n=>Array.isArray(state.logisticsSupply?.[n.id])&&
     state.logisticsSupply[n.id].every(r=>['Lumber','Masonry','Steel'].includes(r))))
    return {ok:false,reason:'invalid-supply'};
  const raw=Number(rng());
  const draw=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
  const roll=Math.floor(draw*6)+1;
  const portId=F03_PORTS_BY_D6[roll-1];
  const recipients=F03_PRIORITY.filter(id=>id!==portId);
  const supply=Object.fromEntries(Object.entries(state.logisticsSupply).map(([id,stock])=>[id,[...stock]]));
  const originStock=[...supply[portId]];
  const shuffled=shuffle(originStock,rng);
  supply[portId]=[];
  const allocations=[];
  for(let i=0;i<shuffled.length;i++){
    const toPortId=recipients[i%recipients.length];
    supply[toPortId].push(shuffled[i]);
    allocations.push({toPortId,resource:shuffled[i]});
  }
  const incident={round:state.round,roll,portId,originStock,allocations,
    redistributed:originStock.length};
  state.logisticsSupply=supply;
  state.newsF03Incident=incident;
  if(Array.isArray(state.log))logEvent(state,'THE SAN FRANCISCO CALL · '+newsYear(state.round)+
    ': пожар остановил '+LOGISTICS_NODES.find(n=>n.id===portId).name+
    '; '+incident.redistributed+' материалов перенаправлено в работающие порты.','accent');
  return {ok:true,incident};
}

export const PROJECTS = [
  // OFFICE 18: approved northern producer, same public trade rules as the other pink goods.
  {prestige:1,income:1,id:FISHERY_PROJECT_ID,contrabandStockCapacity:1,types:['Промышленное','Торговое'],risk:{earthquake:0,fire:1},name:'Рыбные промыслы',type:'Промышленность / Торговля',open:5,materials:['Lumber','Lumber','Steel'],freeLandDistricts:RESORT_FREE_LAND_DISTRICTS,requires:'Земля $0 в Marina и North Beach · в остальных районах обычная цена',effect:'Доход +$1/год · выпуск 2 розовых + 1 бирюзовый товар/год · земля $0 в Marina и North Beach',benefit:'Рыбная продукция и контрабанда · обычные выплаты $3/$1/$1 и $6/$1/$1',actionName:'Рыбная торговля',actionText:'Сразу после завершения и в начале года запас до 2 розовых и 1 бирюзового товара. Сбыт по обычным правилам каждого товара; подозрение получает только перевозчик контрабанды.',limits:'Не ограничен районом. Земля бесплатно в Marina и North Beach; сохранённый контракт Строительного бюро не тратится. В остальных районах обычная цена. Запасы ежегодно обновляются до 2 розовых и 1 бирюзового, не накапливаются и не хранятся на строительных складах.'},
  // OFFICE 25: a fourth material reflects a larger resort and balances the northern free-land concession.
  {prestige:2,income:2,id:COASTAL_RESORT_ID,types:['Бизнес','Общественное'],risk:{earthquake:0,fire:1},name:'Курортный комплекс',type:'Бизнес / Общественное',open:4,materials:['Lumber','Masonry','Masonry','Steel'],freeLandDistricts:RESORT_FREE_LAND_DISTRICTS,requires:'Земля $0 в Marina и North Beach · в остальных районах обычная цена',effect:'Доход +$2/год · приём 2 розовых товаров/год · земля $0 в Marina и North Beach',benefit:'Купальни, отдых и ресторан · обычный приём 2 розовых товаров в год',actionName:'—',actionText:'Принимает любые розовые товары по общему лимиту 2 в год. Обычные выплаты $3/$1/$1. Отдельная ячейка рабочего не требуется.',limits:'Не ограничен районом. Земля бесплатно в Marina и North Beach; сохранённый контракт Строительного бюро не тратится. В остальных районах обычные правила.'},
  {prestige:2,income:2,id:LUMBER_YARD_ID,types:['Торговое'],risk:{earthquake:0,fire:1},name:'Лесоторговая компания',type:'Коммерция',open:3,materials:['Lumber','Masonry','Steel'],allowedDistricts:RICHMOND_DISTRICTS,requires:'Только Inner/Outer Richmond',supply:Object.freeze({resource:'Lumber',unitPrice:3,unlimited:true}),effect:'Доход +$2/год · древесина без ограничения по $3 за единицу для всех',benefit:'Неограниченная закупка Lumber по $3/шт. (обычные ценовые модификаторы). Без комиссий владельцу.',actionName:'—',actionText:'Любой игрок покупает древесину здесь по обычным правилам доставки. Не требуется представитель. Владелец получает только годовой доход.',limits:'Только Inner/Outer Richmond. Цена базовая $3, в том числе для владельца; запас не исчерпывается. Обычная Procurement и глобальные цены действуют.'},
  {prestige:1,income:2,id:LIVERY_STABLE_ID,types:['Промышленное','Торговое'],risk:{earthquake:0,fire:1},name:'Конный двор',type:'Промышленность / Торговля',open:4,materials:['Lumber','Lumber','Steel'],allowedDistricts:FARM_DISTRICTS,requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',effect:'Доход +$2/год · П+1 · бесплатное пересечение границ района',benefit:'Любой перевозчик бесплатно въезжает в район и выезжает из него.',actionName:'—',actionText:'При любой грузовой доставке любое пересечение границы района с завершённым конным двором стоит $0. Не требуется представитель. Нет выплат за рейсы.',limits:'Только четыре района Richmond/Sunset. Эффект не суммируется и не отменяет найм, материалы, допогрузки, выкуп, забастовки или выезды городских служб.'},
  {prestige:1,income:2,id:FARM_PROJECT_ID,types:['Жилое','Промышленное'],risk:{earthquake:0,fire:1},name:'Семейное фермерское хозяйство',type:'Жильё / Промышленность',open:3,materials:['Lumber','Lumber','Steel'],allowedDistricts:FARM_DISTRICTS,requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',effect:'Доход +$2/год · 2 розовых товара/год · П+1',benefit:'Молоко, яйца, мясо и другая сельскохозяйственная продукция · обычные выплаты розовых товаров $3/$1/$1',actionName:'Фермерская торговля',actionText:'Сразу после завершения и в начале года запас до 2 розовых товаров. Сбыт по общим правилам розовых товаров.',limits:'Только четыре района Richmond/Sunset. Запасы ежегодно обновляются до 2 розовых, не накапливаются и не хранятся на строительных складах. Нет штрафа за остаток.'},
  {prestige:2,income:1,id:'polytechnic_campus',researchAcquisitionSource:true,researchVisitorOwnerReward:1,types:['Жилое','Общественное'],risk:{earthquake:1,fire:0},name:'Политехнический кампус',type:'Жильё / Городская служба',open:3,materials:['Lumber','Lumber','Masonry','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +$1/год · при завершении стоимость земли +1 · научная программа: получение R01–R09 через основное действие',benefit:'Доход +$1/год · +1 к стоимости земли района при завершении',actionName:'Научная программа',actionText:'Завершённый кампус: 1 основное действие представителя, чтобы взять одну открытую карту R01–R09. Использование 1 раз на здание в год; чужой визит приносит владельцу +$1 из банка. Финансирование взятой карты — отдельное быстрое действие в собственную активацию.',limits:'У +1 / П 0. Земля +1 только при завершении (максимум 6). 4-й материал можно доставить отдельным завершающим рейсом без склада. Не заменяет полицейские, пожарные или медицинские службы.'},
  {prestige:2,income:3,id:'residential_quarter',types:['Жилое'],risk:{earthquake:0,fire:1},name:'Жилой квартал',type:'Жилое',open:4,materials:['Lumber','Lumber','Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +$3/год · малоэтажная квартальная застройка',benefit:'Доход +$3/год',actionName:'—',actionText:'Отдельного действия нет.',limits:'Последний материал можно доставить на стройку отдельным рейсом. При полном комплекте материалов строительство завершается без склада.'},
  {prestige:2,income:0,id:'grand_city_square',types:['Общественное'],risk:{earthquake:0,fire:0},name:'Большой городской сквер',type:'Городская служба',open:3,materials:['Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'При завершении: +2 к стоимости земли района (макс. 6). Доход 0.',benefit:'Стоимость земли района +2 при завершении',actionName:'—',actionText:'Отдельного действия нет.',limits:'Изменение стоимости земли применяется однократно при завершении, к своему району; максимум 6.'},
  {prestige:3,income:1,id:'hall_of_justice',types:['Бизнес','Общественное'],risk:{earthquake:1,fire:0},name:'Дворец правосудия',type:'Бизнес / Городская служба',open:5,materials:['Lumber','Masonry','Masonry','Steel'],landMin:3,requires:'Стоимость земли 3+',effect:'Доход +$1/год · регистрация собственности или реорганизация',benefit:'Доход +$1/год',actionName:'Судебные услуги (выберите одно)',actionText:'Право собственности ($1): отметьте своё готовое здание с П≤0; 1 VP после катастрофы даже при уничтожении. Реорганизация ($2): замените свой недострой, сбросив его карту, другим своим ещё не начатым проектом. Участок и нужные материалы остаются.',limits:'Земля 3+. При реорганизации лишние материалы теряются, требования нового проекта обязательны. '},
  {prestige:1,income:1,id:'brewery',types:['Промышленное','Торговое'],risk:{earthquake:0,fire:2},name:'Пивоварня',type:'Промышленность / Торговля',open:5,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +$1/год · Пиво ×2/год · Доставка +$3/кубик',benefit:'2 розовых кубика пива/год · +$1 производителю и получателю · +$3 перевозчику',actionName:'Пивная торговля',actionText:'Производит до 2 кубиков Пива. Продажа в любом завершённом здании с местом для розового товара: перевозчик +$3, производитель и получатель по +$1 за кубик.',limits:'Пиво не складируется; нужен завершённый получатель со свободным местом из общего годового лимита. Обычные повозки, маршрут и тарифы.'},
  {prestige:1,income:1,id:'steam_bakery',types:['Промышленное'],risk:{earthquake:0,fire:2},name:'Паровая пекарня',type:'Промышленность',open:5,materials:['Lumber','Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +$1/год · Выпуск 2 или 4/год · П+2 · риск потери Income',benefit:'2 или 4 розовых товара/год · +$1 производителю и получателю · +$3 перевозчику',actionName:'Производство продукции',actionText:'При завершении и в начале каждого следующего года обязательно выберите выпуск: 2 или 4 розовых товара. Любой игрок может отвезти кубики любому покупателю розовых товаров в пределах общего лимита. Выплаты $3/$1/$1.',limits:'Непроданная продукция на пекарне списывается в конце года: −1 к постоянному Income владельца за каждый остаток, до годовой выплаты. Штраф не восстанавливается; в 1905 также применяется. Перед катастрофой 1906 новый выпуск 2/4 без последующего списания; сохранившаяся продукция даёт VP. Хранение на складах возможно с Chicago Ice. Никакого добровольного пропуска производства.'},
  {contrabandStockCapacity:CONTRABAND_STOCK_CAPACITY,prestige:2,income:2,id:'customs_warehouse',types:['Общественное','Торговое'],risk:{earthquake:1,fire:1},name:'Таможенный пакгауз',type:'Коммерция',open:5,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Порт в районе',accessAny:['port'],effect:'Доход +$2 навсегда · 2 контрабандных товара/год · владелец +$1 за сбыт',benefit:'2 контрабандных кубика/год · +$1 владельцу за успешную продажу',actionName:'Контрабандный импорт',actionText:'Любой игрок может перевезти 1 бирюзовый кубик за Доставку в любое завершённое здание, принимающее Контрабанду: +$6 перевозчику, +1 ★, по $1 владельцам обоих зданий.',limits:'Только портовый район. В начале года запас до 2; после завершения сразу 2. Только один контрабандный кубик за Доставку, с настоящим маршрутом, обычной вместимостью и стоимостью.'},
  {prestige:1,income:1,id:'chinese_herbal_pharmacy',types:['Бизнес','Торговое'],risk:{earthquake:0,fire:2},name:'Китайская аптекарская лавка',type:'Коммерция / Аптека',open:4,materials:['Lumber','Lumber','Lumber'],freeLandDistrict:'chinatown',acceptsContraband:true,requires:'Нет дополнительных требований',effect:'Доход +$1/год (+$1 навсегда, если при завершении рядом есть готовая клиника/амбулатория) · принимает Контрабанду · бесплатная земля в Chinatown',benefit:'Доход +$1/год · +$1/год навсегда при наличии готовой медицины рядом в момент завершения',actionName:'Тайный сбыт',actionText:'Принимает Контрабанду из любого допустимого источника. Владелец +$1 за успешную продажу, перевозчик +$6 и +1 ★.',limits:'Связи в Chinatown: при начале строительства земля $0 независимо от Land Value, контракт Строительного бюро не расходуется. Частная практика: единожды при завершении зафиксируйте +1 Income навсегда, если в своём/соседнем районе уже завершена хотя бы одна клиника или амбулатория (любой владелец). Поздние постройки и закрытия не меняют бонус. Аптека не является медицинской службой.'},
  {acceptsContraband:true,completionIncomeByCategory:Object.freeze({category:'Торговое',radius:1,includeSelf:false}),prestige:1,income:0,id:'rare_goods_shop',types:['Торговое'],risk:{earthquake:0,fire:1},name:'Лавка редких товаров',type:'Коммерция',open:4,materials:['Lumber','Masonry','Masonry'],requires:'Нет дополнительных требований',effect:'При завершении: Income +$1 за каждое другое готовое торговое здание в своём и соседних районах, без максимума · принимает контрабанду',benefit:'Фиксированный доход от $0 при завершении, без потолка · +$1 за принятую контрабанду',actionName:'Нелегальный сбыт',actionText:'Принимает: Контрабанда. За каждый успешный рейс владелец получает +$1; подозрение получает только перевозчик.',limits:'Доход фиксируется единожды при завершении: учитываются все другие готовые торговые здания всех владельцев в своём и соседних районах, включая стандартные склады и смешанные торговые здания. Сама завершаемая лавка не учитывается; базовый доход $0, верхнего предела нет. Позже не меняется. Подозрение за чужой рейс не начисляется.'},
  {prestige:1,income:0,id:'bakery',types:['Жилое','Торговое'],risk:{earthquake:0,fire:2},name:'Семейная пекарная артель',type:'Жильё / Торговля',open:4,materials:['Lumber','Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'Доход $0 · Пекарный сезон: 1 Дерево → $7 или +1 VP (быстрое действие, раз в год)',benefit:'раз в год 1 Lumber → $7 либо +1 VP',actionName:'Пекарный сезон',actionText:'Быстрое действие: израсходуйте 1 Lumber в пекарне или собственном складе этого района, выберите $7 либо +1 VP. Один раз в год.',limits:'Работает только после завершения; свой ресурс, обычная доставка и доступ к своему ходу; пекарня хранит максимум 1 Lumber.'},
  {prestige:3,income:0,id:'orphanage',types:['Жилое','Общественное'],risk:{earthquake:1,fire:0},name:'Сиротский приют',type:'Жильё / Городская служба',open:4,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Политическое влияние +1 при завершении · +4 VP после катастрофы 1906, если не уничтожен',benefit:'+1 Влияние при завершении · ещё 4 VP при выживании после землетрясения и пожаров',actionName:'Уцелевший приют',actionText:'После всех землетрясений и пожаров 1906 получите +4 VP, если приют цел или повреждён. Разрушенный или сгоревший не получает бонус.',limits:'Не является пожарным, полицейским или медицинским учреждением; бонус 1906 учитывается однократно после Фазы II.'},
  {prestige:1,income:2,id:'tenement',types:["Жилое"],risk:{earthquake:0,fire:1},name:'Арендные резиденции',type:'Жильё',open:2,materials:['Lumber','Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +2 · много жителей',benefit:'Доход +2 / раунд · много жителей',actionName:'—',actionText:'Отдельного действия нет.',limits:'Нет дополнительных ограничений.'},
  {prestige:0,income:3,id:'speculative',types:["Жилое"],risk:{earthquake:1,fire:1},name:'Каркасная застройка',type:'Жильё',open:3,materials:['Lumber','Lumber','Lumber'],requires:'Стоимость земли ≤2',effect:'Доход +3 · очень много жителей · высокий риск',landMax:2,benefit:'Доход +3 / раунд · очень много жителей',actionName:'—',actionText:'Отдельного действия нет.',limits:'Только Стоимость земли ≤2. Высокий риск в будущей катастрофе.'},
  {prestige:5,income:3,id:'luxury',types:["Жилое"],risk:{earthquake:0,fire:0},name:'Роскошные апартаменты',type:'Жильё',open:5,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Стоимость земли 3+ · Пожарная защита',accessAll:['fire'],effect:'Доход +3',landMin:3,benefit:'Доход +3 / раунд',actionName:'—',actionText:'Отдельного действия нет.',limits:'Стоимость земли 3+ и Пожарная защита.'},
  {prestige:1,income:1,id:'cottages',firstDistrictBonus:2,types:["Жилое"],risk:{earthquake:0,fire:1},name:'Викторианские коттеджи',type:'Жильё',open:3,materials:['Lumber','Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +$1 / год · при завершении первым в районе +$2',benefit:'Доход +$1 / год · освоение нового района +$2',actionName:'Освоение территории',actionText:'При завершении в районе без других завершённых зданий любых игроков получите +$2 один раз.',limits:'Бонус проверяется в момент завершения; незавершённые стройки не учитываются, премия не повторяется.'},
  {prestige:3,income:5,id:'brickapartments',types:["Жилое"],risk:{earthquake:2,fire:0},name:'Кирпичный комплекс',type:'Жильё',open:4,materials:['Lumber','Masonry','Masonry','Steel','Steel'],requires:'Стоимость земли 2+',landMin:2,effect:'Доход +$5 / год · уязвимость района У +2',benefit:'Доход +$5 / год · капитальная застройка с высоким риском У',actionName:'—',actionText:'Отдельного действия нет. Материалы (5) требуют склада в том же районе для завершения.',limits:'Стоимость земли 2+. У +2 и П 0 изменяют риск всего района. 5 материалов: стандартное ограничение стройплощадки 3.'},
  {prestige:1,income:2,id:'shops',types:["Торговое"],risk:{earthquake:0,fire:1},name:'Торговый ряд',type:'Коммерция',open:3,materials:['Lumber','Masonry','Masonry'],requires:'Стоимость земли 1+',effect:'Доход +2 · Действие «Закупка» · Принимает розовый товар: 1/год',landMin:1,benefit:'Доход +2 / раунд · Принимает розовый товар: 1/год',actionName:'Закупка',actionText:'1 представитель + $1 → до 2 платных стройматериалов из любых источников по $0 при доставке в этой активации; транспорт оплачивается. Принимает 1 любой розовый кубик в год: +$1 владельцу.',limits:'Для «Закупки» нужна незавершённая стройка; 1 раз за год; чужой платёж $1 владельцу. Приём любого розового товара без рабочего: 1 кубик за год.'},
  {prestige:6,income:4,id:'hotel',types:["Бизнес"],risk:{earthquake:0,fire:0},name:'Гранд-отель',type:'Коммерция',open:6,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Стоимость земли 3+ · Пожарная защита · Доступ к клинике',accessAll:['fire','clinic'],effect:'Доход +4',landMin:3,benefit:'Доход +4 / раунд',actionName:'—',actionText:'Отдельного действия нет.',limits:'Стоимость земли 3+ · Пожарная защита · Доступ к клинике.'},
  {prestige:2,income:3,id:'bank',types:["Бизнес"],risk:{earthquake:0,fire:0},name:'Частный банк',type:'Коммерция',open:6,materials:['Masonry','Masonry','Steel','Steel'],requires:'Стоимость земли 2+',effect:'Доход +3 · Действие «Банковский кредит»',landMin:2,benefit:'Доход +3 / раунд',actionName:'Банковский кредит',actionText:'1 представитель → +$5 и постоянный −$1 к Доходу за каждый кредит. Погашения нет.',limits:'Макс. 2 кредита за игру · 1 использование / банк / раунд · чужое использование даёт владельцу $1 из банка.'},
  {prestige:1,income:2,id:'club',types:["Бизнес","Торговое"],risk:{earthquake:0,fire:1},name:'Клуб и ресторан',type:'Коммерция',open:4,materials:['Lumber','Masonry','Masonry'],requires:'Стоимость земли 2+',effect:'Доход +2 · Действие «Ужин и связи» · Принимает розовый товар: 2/год',landMin:2,benefit:'Доход +2 / раунд · Принимает розовые товары: 2/год',actionName:'Ужин и связи',actionText:'1 представитель + $1 → +1 Влияние. Принимает любые розовые товары, до 2 кубиков за год суммарно: +$1 владельцу за доставленный кубик.',limits:'«Ужин и связи» 1 раз за год; $1 соперника получает владелец. Приём любых розовых товаров без рабочего: общий лимит 2 кубика за год.'},
  {prestige:1,income:2,id:'warehouse',types:["Торговое"],risk:{earthquake:0,fire:1},name:'Большой склад',warehouseCapacity:WAREHOUSE_STORAGE_CAPACITY,type:'Логистика',open:4,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +2 · Хранение 5',benefit:'Доход +2 / раунд · хранит до 5 ресурсов и снабжает стройки в этом районе',actionName:'—',actionText:'Может быть источником и точкой разгрузки Доставка.',limits:'Хранение 5 ресурсов.'},
  {prestige:2,income:5,id:'factory',types:["Промышленное"],risk:{earthquake:1,fire:2},name:'Крупная фабрика',type:'Промышленность',open:5,materials:['Lumber','Masonry','Masonry','Steel','Steel'],requires:'Доступ к ж/д или порту',accessAny:['rail','port'],effect:'Доход +5 · Стоимость земли −1',benefit:'Доход +5 / раунд · после завершения Стоимость земли района −1',actionName:'—',actionText:'Отдельного действия нет.',limits:'Только Доступ к ж/д или порту. Стоимость земли не падает ниже 0.'},

  {prestige:1,income:3,materialPricing:"public",id:'brickworks',types:["Промышленное"],risk:{earthquake:1,fire:1},name:'Кирпичный завод',type:'Промышленность',open:4,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +3 · земля −1 при завершении · запас до 2 Masonry в год; цена $1/шт.',benefit:'Доход +$3 / год · земля −1 при завершении · запас до 2 Masonry',actionName:'Продажа кирпича',actionText:'Любой игрок покупает Masonry за $1/шт. по единой цене. Владелец получает только ежегодный доход, без отдельной выплаты за продажу.',limits:'Запас максимум 2 Masonry; доступны все игроки. Обычная перевозка обязательна.'},
  {prestige:1,income:2,id:'woodworks',types:["Промышленное"],risk:{earthquake:0,fire:2},name:'Деревообрабатывающая фабрика',type:'Промышленность',open:4,materials:['Lumber','Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +2 · +$2 за каждое завершение жилого здания любого игрока в этом или соседнем районе',benefit:'Доход +$2 / год · строительная премия +$2 за каждое завершение жилья',actionName:'—',actionText:'Владелец фабрики автоматически получает +$2 при завершении жилого здания любого игрока в районе фабрики или соседнем; за каждое завершение, без годового лимита.',limits:'Только новое завершённое Жилое здание любого игрока; бонус не начисляется задним числом.'},
  {prestige:2,income:4,materialPricing:"public",id:'foundry',types:["Промышленное"],risk:{earthquake:1,fire:2},name:'Литейно-механический завод',type:'Промышленность',open:6,materials:['Lumber','Masonry','Steel','Steel'],requires:'Нет дополнительных требований',effect:'Доход +4 · земля −1 при завершении · запас до 1 Steel в год; цена $2/шт.',benefit:'Доход +$4 / год · земля −1 при завершении · запас до 1 Steel',actionName:'Продажа стали',actionText:'Любой игрок покупает Steel за $2/шт. по единой цене. Владелец получает только ежегодный доход, без отдельной выплаты за продажу.',limits:'Запас максимум 1 Steel; доступны все игроки. Обычная перевозка обязательна.'},
  {prestige:2,income:1,id:'cannery',types:["Промышленное"],risk:{earthquake:0,fire:1},name:'Консервный завод',type:'Промышленность',open:4,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +1; ещё +$1 за каждое завершённое Жилое здание в своём районе',benefit:'Доход +$1 / год и +$1 за каждое завершённое Жилое здание в районе',actionName:'—',actionText:'Дополнительный доход пересчитывается ежегодно; учитываются завершённые жилые здания любых игроков в том же районе.',limits:'Без искусственного лимита; соседние районы не учитываются.'},
  {prestige:1,income:0,id:'bureau',types:["Бизнес"],risk:{earthquake:0,fire:0},name:'Строительное бюро',type:'Коммерция',open:4,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Строительный контракт · −$2 к Стоимость земли',benefit:'Доход 0',actionName:'Строительный контракт',actionText:'1 представитель → следующая платная земля дешевле до $2.',limits:'Макс. 1 сохранённый контракт · 1 использование / здание / раунд · чужое использование приносит владельцу $1.'},
  {prestige:1,income:3,id:'ad_agency',types:['Бизнес'],risk:{earthquake:0,fire:1},name:'Рекламное агентство',type:'Коммерция',open:6,materials:['Lumber','Masonry','Steel'],requires:'Стоимость земли 2+',landMin:2,effect:'Рекламная кампания',benefit:'Доход +3 / год',actionName:'Рекламная кампания',actionText:'1 представитель + $2 → +2 к постоянному Income.'},
  {prestige:1,income:3,id:'insurance',types:["Бизнес"],risk:{earthquake:0,fire:0},name:'Страховая компания',type:'Коммерция',open:5,materials:['Masonry','Masonry','Steel'],requires:'Стоимость земли 2+',effect:'Доход +3 · страховые действия позже',landMin:2,benefit:'Доход +3 / раунд',actionName:'Страхование',actionText:'Страховое действие ещё не активно в текущем прототипе.',limits:'Стоимость земли 2+. Механика страхования будет добавлена позже.'},
  {prestige:2,income:0,id:'firehouse',types:["Общественное"],risk:{earthquake:0,fire:-1},name:'Муниципальная пожарная часть',type:'Городская служба',open:3,materials:['Lumber','Masonry','Steel'],requires:'Муниципальный участок',effect:'Пожарная служба: радиус 1 · П −1 только в своём районе · Стоимость земли +1',benefit:'Стоимость земли района +1 · Пожарная служба радиус 1',actionName:'Модернизация / инспекция',actionText:'Основное действие: модернизация одного своего здания за $2 ($1 с мастерскими) или инспекция одного района. Обе способности доступны в своём и соседних районах.',limits:'Одна общая ячейка действия за год. П −1 только в районе постройки; муниципальный участок пока не проверяется.'},
  {prestige:2,income:0,id:'police',types:["Общественное"],risk:{earthquake:0,fire:0},name:'Городской полицейский участок',type:'Городская служба',open:3,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Обеспечивает общественный порядок в районе и соседних районах · Стоимость земли +1',benefit:'Стоимость земли района +1 · предотвращает события преступности в своём и соседних районах',actionName:'—',actionText:'Автоматическая защита от криминальных событий, без дополнительного действия.',limits:'Не суммируется с защитой другого участка, не защищает от землетрясения.'},
  {prestige:2,income:0,id:'clinic',types:["Общественное"],risk:{earthquake:0,fire:0},name:'Районная клиника',type:'Городская служба',open:3,materials:['Lumber','Masonry','Masonry'],requires:'Нет дополнительных требований',effect:'Доступ к клинике (район + соседний район) · Стоимость земли +1',benefit:'Стоимость земли района +1 · Доступ к клинике',actionName:'—',actionText:'Отдельного действия пока нет.',limits:'Доступ к клинике действует в своём и соседнем районе.'},
  {prestige:1,income:0,id:'school',types:["Общественное"],risk:{earthquake:0,fire:0},name:'Муниципальная начальная школа',type:'Городская служба',open:4,materials:['Lumber','Masonry','Masonry'],requires:'Нет дополнительных требований',effect:'Стоимость земли района +1 · до +2 дополнительных VP за завершённое жильё в этом и соседних районах',benefit:'До +2 дополнительных VP за жильё · Стоимость земли района +1',actionName:'Развитый жилой квартал',actionText:'При завершении школы получите +1 VP за каждое завершённое жилое здание в этом или соседних районах (любого владельца), максимум +2 VP.',limits:'Бонус школы единовременный, только при завершении; будущие жилые здания не дают VP задним числом.'},
  {prestige:3,income:0,id:'publicworks',types:["Общественное"],risk:{earthquake:0,fire:0},name:'Депо городских работ',type:'Городская служба',open:4,materials:['Lumber','Masonry','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Инфраструктура воды / газа / ремонта · Стоимость земли +1',benefit:'Стоимость земли района +1 · Инфраструктура воды / газа / ремонта',actionName:'—',actionText:'Отдельное действие ещё не активно.',limits:'Полные воды / газа / ремонта правила будут добавлены позже.'},
  {prestige:1,income:1,id:'wholesale_market',types:['Торговое'],risk:{earthquake:0,fire:2},name:'Оптовый рынок',type:'Коммерция',open:3,materials:['Lumber','Lumber','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +$1/год · +$3 за новую категорию здания в районе · Принимает розовый товар: 3/год',benefit:'Доход +$1/год · +$3 за новую категорию · Принимает розовый товар: 3/год',actionName:'Новые отрасли',actionText:'После завершения другого здания при появлении новой категории в районе получите $3 (макс. $3 за смешанное). Принимает любые розовые товары: всего 3 кубика за год, +$1 владельцу за кубик.',limits:'Учитываются здания всех игроков; бонус только за новые категории после открытия рынка. Приём без рабочего: общая вместимость 3 розовых кубика за год.'},
  {prestige:1,income:2,id:'commission_house',types:['Торговое'],risk:{earthquake:0,fire:1},name:'Дом брокеров',type:'Коммерция',open:4,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +$2/год · продажа неначатого проекта за $4',benefit:'Доход +$2/год · продажа проекта',actionName:'Перепродажа проекта',actionText:'1 представитель → сбросьте одну карту неначатого проекта из своей руки и получите $4.',limits:'Любая карта руки, включая стартовую и купленную на аукционе. Требуется доступ представителя к району здания. Одна активация ячейки здания за год.'},
  {prestige:1,income:2,id:'pub',types:['Торговое'],risk:{earthquake:0,fire:1},name:'Пивная',type:'Коммерция',open:3,materials:['Lumber','Masonry','Masonry'],requires:'Нет дополнительных требований',effect:'Доход +$2/год · принимает розовый товар: 2 кубика/год',benefit:'Доход +$2/год · принимает розовые товары: 2/год',actionName:'Приём пива',actionText:'Принимает любые розовые товары, всего до 2 кубиков за год. +$1 владельцу за каждый успешно доставленный кубик без действия рабочего.',limits:'Общий лимит 2 розовых кубика за год для всех товаров. Запас не хранится: товар продаётся при доставке, места освобождаются в новом году. Доход +$2 сохраняется.'},
  {prestige:6,income:7,id:'skyscraper',requiresLocalWarehouse:true,types:['Бизнес'],largeBuilding:true,risk:{earthquake:0,fire:1},name:'Стальной деловой небоскрёб',type:'Коммерция',open:7,materials:['Lumber','Masonry','Masonry','Steel','Steel','Steel'],requires:'Стоимость земли 3+ · собственный готовый склад в том же районе для завершения',landMin:3,effect:'Крупное здание · Доход +$7/год · занимает 1 место',benefit:'Крупное здание · Доход +$7/год',actionName:'—',actionText:'Отдельного действия нет. Для завершения обязателен свой готовый склад в этом районе, даже при точной завершающей доставке.',limits:'Стоимость земли 3+ · одно место в районе. Для завершения нужен собственный склад в том же районе.'},
  {prestige:0,income:1,id:'wagonboarding',types:['Жилое','Бизнес'],risk:{earthquake:0,fire:1},name:'Вагонный пансион «Виста-дель-Мар»',type:'Жильё',open:3,materials:['Lumber','Lumber'],requires:'Только западные районы: Outer/Inner Sunset, Outer/Inner Richmond',wagonDistricts:['sunset','innersunset','outerrichmond','innerrichmond'],effect:'Доход $1/$2/$3 · быстрое расширение за $2 · перестройка возвращает 1/2/3 Lumber',benefit:'Стартовый доход +$1/год · уровень II/III: +$2/+$3 дохода, П+2/П+3',actionName:'Пристройка / перестройка',actionText:'Быстрое действие без рабочего: $2, +1 уровень (раз в год). Основное действие рабочего: заменить пансион другим проектом на том же участке без повторной покупки земли, засчитав Lumber по уровню.',limits:'Максимум уровень III; один апгрейд в год на здание; максимум 3 Lumber при перестройке, без излишка, staging=3; нельзя перестроить в такой же пансион.'},
  {prestige:0,income:1,id:'sailorlodging',types:['Жилое','Бизнес'],risk:{earthquake:1,fire:2},name:'Матросская ночлежка',type:'Жильё',open:3,materials:['Lumber','Lumber','Lumber'],requires:'Только район с действующим снабженческим портом',effect:'Доход +$1/год · вербовка после портовой погрузки: законно +$2 или незаконно +$6 и +1 ★ подозрения',benefit:'После погрузки любого игрока в портовом узле района — комиссия за вербовку раз в год, выбор немедленно',actionName:'Вербовка экипажа',actionText:'Обычная +$2; незаконная +$6 и +1 ★. При ★★★ после выплаты — арест выбранного незаключённого сотрудника, подозрение → 0 и санкции C1.2.',limits:'Одна вербовка на ночлежку за год независимо от числа погрузок, не действует от Gas House Cove; незаконный вариант требует хотя бы одного неарестованного сотрудника.'},
  {prestige:3,income:4,id:'press_tower',types:['Бизнес','Промышленное'],risk:{earthquake:0,fire:1},name:'Газетный небоскрёб',type:'Коммерция',open:6,materials:['Lumber','Masonry','Masonry','Steel','Steel'],requires:'Стоимость земли 3+; крупное здание, 5 материалов',landMin:3,effect:'Доход +$4/год · после годового газетного выпуска: +$2 ИЛИ −$2 и +1 Влияние',benefit:'Газетная кампания после каждого ежегодного выпуска · выбор без рабочего',actionName:'Газетная кампания',actionText:'После подведения итогов газеты автоматически выберите +$2 или уплатите $2, чтобы повысить Влияние на 1 шаг. Один раз за год на небоскрёб, включая 1905.',limits:'Выбор после газетных последствий, до годового дохода; платёж — из имеющихся денег, никаких авансов; без действия рабочего.'},
  {prestige:0,income:0,id:'workers_complex',types:['Жилое','Промышленное'],risk:{earthquake:1,fire:2},name:'Фабричный рабочий корпус с ночной сменой',type:'Промышленность',open:3,materials:['Lumber','Lumber','Masonry'],requires:'В районе есть собственная завершённая фабрика или завод, не привязанные к другому корпусу',effect:'Нет собственного дохода · удваивает ежегодный доход выбранной фабрики/завода и её выпуск строительных материалов',benefit:'Ночная смена ×2: доход одной фабрики/завода; Brickworks 2→4 Masonry/год, Foundry 1→2 Steel/год',actionName:'Ночная смена',actionText:'При завершении выбрать одну собственную завершённую фабрику или завод в том же районе. Удваиваются ежегодный доход предприятия и производственная мощность (если производит материалы). Привязка постоянна и не суммируется.',limits:'Подходят Крупная фабрика, Кирпичный завод, Деревообрабатывающая фабрика, Литейно-механический и Консервный завод. Две ночные смены на одно предприятие запрещены; премия деревообработки за завершение жилья не удваивается. Комплекс сам не приносит дохода.'},
  {prestige:2,income:1,id:'fireworkshop',types:['Промышленное','Общественное'],risk:{earthquake:0,fire:-1},name:'Пожарно-технические мастерские',type:'Городская служба',open:5,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',effect:'Доход +1 · П −1 · улучшает Пожарные части в своём и соседних районах',benefit:'Доход +1/год · пожарная часть рядом: модернизация $1',actionName:'Обслуживание пожарных частей',actionText:'Пассивно: части в своём или соседнем районе проводят добровольную модернизацию за $1 вместо $2. Радиус обслуживания не расширяется.',limits:'Действия проводятся представителем через Пожарную часть, один раз за год на станцию. Мастерские сами действий не дают.'},
  // OFFICE 36: approved trade/business receiver; no new crime rules or stock slots.
  {prestige:1,income:3,id:'gambling_club',types:['Бизнес','Торговое'],risk:{earthquake:0,fire:1},name:'Игорный клуб',type:'Бизнес / Торговля',open:5,materials:['Lumber','Masonry','Masonry','Steel'],acceptsContraband:true,requires:'Нет дополнительных требований',effect:'Доход +$3/год · приём контрабанды',benefit:'Доход +$3/год · +$1 за каждую принятую контрабанду',actionName:'Нелегальный сбыт',actionText:'Принимает контрабанду из любого допустимого источника. Владелец получает +$1 за успешную продажу, перевозчик +$6 и +1 ★.',limits:'У здания нет лимита приёма за год, отдельных ячеек запаса или рабочего. Действуют общие ограничения рейса и активации. Подозрение за чужой рейс не начисляется.'},
  // OFFICE 37: approved inland mixed-output industrial project; ordinary trade.
  {prestige:2,income:3,id:DISTILLERY_PROJECT_ID,types:['Промышленное'],risk:{earthquake:0,fire:2},name:'Винно-спиртовой завод',type:'Промышленность',open:5,materials:['Lumber','Lumber','Masonry','Steel','Steel'],contrabandStockCapacity:1,requires:'Нет дополнительных требований',effect:'Доход +$3/год · 2 розовых и 1 бирюзовый товар/год',benefit:'Легальная продукция и нелегальный оборот · обычные выплаты $3/$1/$1 и $6/$1/$1',actionName:'Торговля спиртным',actionText:'Сразу после завершения и в начале года запас до 2 розовых и 1 бирюзового товара. Сбыт по общим правилам; подозрение получает только перевозчик контрабанды.',limits:'Без территориальных льгот или ограничений. Запасы не накапливаются, не хранятся на строительных складах. Отдельная ячейка рабочего не требуется.'},
]

// Existing v0.44-L1 saves may contain a started/completed streetcar project.
// Keep its historical definition only for rendering and completing those saves;
// RETIRED_PROJECTS never enters the market, starter draft or new construction.
/** Unlimited municipal basics, not in the auction/draft pool. */
export const STANDARD_PROJECTS=Object.freeze([
 {id:'std_warehouse',standard:true,types:['Торговое'],prestige:1,income:0,risk:{earthquake:0,fire:1},name:'Строительный склад',type:'Логистика',open:0,materials:['Lumber','Masonry','Steel'],warehouseCapacity:3,requires:'Без тендера. Любое число складов в районе.',effect:'Хранение 3 материалов, доступ владельца для доставок и строительства.',benefit:'доход $0 · вместимость 3',actionName:'—',actionText:'Обычная строительная площадка.',limits:'Доступен всем игрокам в любое время; один рабочий для начала строительства.'},
 {id:'std_fire',standard:true,service:'firehouse',types:['Общественное'],prestige:1,income:0,risk:{earthquake:0,fire:-1},name:'Пожарный пост',type:'Городская служба',open:0,materials:['Lumber','Masonry','Steel'],requires:'Нет другого пожарного учреждения любого уровня в районе.',effect:'П −1 и пожарная защита своего района для всех · земля +1',benefit:'$0/год · общая пожарная защита',actionName:'—',actionText:'Пожарная защита своего района, без действия рыночной части.',limits:'В районе только один пожарный объект любого уровня.'},
 {id:'std_police',standard:true,service:'police',types:['Общественное'],prestige:1,income:0,risk:{earthquake:0,fire:0},name:'Полицейский пост',type:'Городская служба',open:0,materials:['Lumber','Masonry','Steel'],requires:'Нет другого полицейского учреждения любого уровня в районе.',effect:'Полицейское присутствие своего района для всех · земля +1',benefit:'$0/год · общая полиция',actionName:'—',actionText:'Полицейское присутствие своего района; газетные механики отдельно.',limits:'В районе только один полицейский объект любого уровня.'},
 {id:'std_clinic',standard:true,service:'clinic',types:['Общественное'],prestige:1,income:0,risk:{earthquake:0,fire:0},name:'Районная амбулатория',type:'Городская служба',open:0,materials:['Lumber','Masonry','Steel'],requires:'Нет другого медицинского учреждения любого уровня в районе.',effect:'Медицинская помощь своего района для всех · земля +1',benefit:'$0/год · общая медицина',actionName:'—',actionText:'Доступ к медицине своего района; газетные механики отдельно.',limits:'В районе только один медицинский объект любого уровня.'}
]);
export const STANDARD_SERVICE_FAMILIES=Object.freeze({firehouse:Object.freeze(['firehouse','std_fire']),police:Object.freeze(['police','std_police']),clinic:Object.freeze(['clinic','std_clinic'])});
export function isStandardProject(id){return STANDARD_PROJECTS.some(p=>p.id===id);}
export function warehouseStorageCapacity(c){return projectById(c?.projectId)?.warehouseCapacity??0;}
export function isWarehouseConstruction(c){return warehouseStorageCapacity(c)>0;}
export function serviceFamilyForProject(id){return Object.keys(STANDARD_SERVICE_FAMILIES).find(k=>STANDARD_SERVICE_FAMILIES[k].includes(id))||null;}
export function completedCitywideServices(state,service){return (state.constructions||[]).filter(c=>c.status==='complete'&&STANDARD_SERVICE_FAMILIES[service]?.includes(c.projectId));}
export const RETIRED_PROJECTS = Object.freeze([{...{prestige:3,income:0,id:'streetcar',types:["Общественное"],risk:{earthquake:0,fire:0},name:'Трамвайное расширение и депо',type:'Инфраструктура',open:4,materials:['Lumber','Masonry','Steel'],requires:'Нет дополнительных требований',streetcarExtension:true,effect:'Трамвайное расширение · Стоимость земли +1',benefit:'Стоимость земли района +1 · трамвайная инфраструктура',actionName:'—',actionText:'Связь с Market Street будет доступна через исследование электрификации.',limits:'Нет дополнительных ограничений.'},retired:true}]);

export const DISTRICTS = [
  {id:'presidio',earthquakeBase:0,fireBase:0,name:'Presidio',hint:'Федеральная территория · закрыто для строительства и передвижения',landValue:0,sites:0,road:false,rail:false,port:false,buildable:false,passable:false},
  {id:'marina',earthquakeBase:2,fireBase:0,soilClass:'poor',name:'Marina',hint:'Северная набережная · дорогая земля · Порт · неблагоприятный насыпной грунт',landValue:3,sites:5,road:true,rail:false,port:true,buildable:true,passable:true},
  {id:'northbeach',earthquakeBase:0,fireBase:1,name:'North Beach',hint:'Плотная северо-восточная застройка · Порт',landValue:3,sites:5,road:true,rail:false,port:true,buildable:true,passable:true},
  {id:'chinatown',earthquakeBase:0,fireBase:1,soilClass:'stable',name:'Chinatown',hint:'Плотный центральный район',landValue:3,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'pacific',earthquakeBase:0,fireBase:0,soilClass:'stable',name:'Pacific Heights',hint:'Самая дорогая жилая земля',landValue:4,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'financial',earthquakeBase:1,fireBase:1,soilClass:'poor',name:'Financial District',hint:'Дорогой финансовый и портовый узел',landValue:4,sites:5,road:true,rail:false,port:true,buildable:true,passable:true},
  {id:'soma',earthquakeBase:1,fireBase:1,soilClass:'poor',name:'SoMa',hint:'Промышленный район · Ж/д + порт',landValue:2,sites:5,road:true,rail:true,port:true,buildable:true,passable:true},
  {id:'civic',earthquakeBase:0,fireBase:0,name:'Civic Center',hint:'Административный центр и городские службы',landValue:3,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'western',earthquakeBase:0,fireBase:0,name:'Western Addition',hint:'Средняя стоимость · развитая уличная сеть',landValue:2,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'innerrichmond',earthquakeBase:0,fireBase:0,name:'Inner Richmond',hint:'Западный жилой район рядом с Golden Gate Park',landValue:2,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'outerrichmond',earthquakeBase:0,fireBase:0,name:'Outer Richmond',hint:'Доступная западная земля',landValue:1,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'haight',earthquakeBase:0,fireBase:0,name:'Haight-Ashbury',hint:'Средняя стоимость · центрально-западный узел',landValue:2,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'innersunset',earthquakeBase:0,fireBase:0,name:'Inner Sunset',hint:'Доступная земля к югу от Golden Gate Park',landValue:1,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'sunset',earthquakeBase:0,fireBase:0,name:'Outer Sunset',hint:'Самая дешёвая западная периферия',landValue:0,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'mission',earthquakeBase:1,fireBase:1,soilClass:'poor',name:'Mission',hint:'Доступная плотная застройка · доступ к ж/д',landValue:1,sites:5,road:true,rail:true,port:false,buildable:true,passable:true},
  {id:'missionbay',earthquakeBase:2,fireBase:0,soilClass:'poor',name:'Mission Bay',hint:'Дешёвая земля · Ж/д + порт · насыпной грунт',landValue:1,sites:5,road:true,rail:true,port:true,buildable:true,passable:true},
  {id:'potrero',earthquakeBase:1,fireBase:0,name:'Potrero',hint:'Доступная промышленная земля · Ж/д + порт',landValue:1,sites:5,road:true,rail:true,port:true,buildable:true,passable:true},
  {id:'noe',earthquakeBase:0,fireBase:0,name:'Noe Valley',hint:'Средняя стоимость · южный жилой район',landValue:2,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'bernal',earthquakeBase:0,fireBase:0,name:'Bernal Heights',hint:'Доступная южная земля',landValue:1,sites:5,road:true,rail:false,port:false,buildable:true,passable:true},
  {id:'park',earthquakeBase:0,fireBase:0,name:'Golden Gate Park',hint:'Строительство запрещено · рабочие могут проходить через парк',landValue:0,sites:0,road:false,rail:false,port:false,buildable:false,passable:true},
  {id:'twinpeaks',earthquakeBase:0,fireBase:0,name:'Twin Peaks',hint:'Закрыто для строительства и передвижения',landValue:0,sites:0,road:false,rail:false,port:false,buildable:false,passable:false}
];

export const DISTRICT_ADJACENCY = {
  presidio:['outerrichmond','innerrichmond','western','pacific','marina'],
  marina:['presidio','pacific','northbeach'],
  northbeach:['marina','pacific','chinatown','financial'],
  chinatown:['northbeach','financial','pacific'],
  pacific:['presidio','marina','northbeach','chinatown','financial','civic','western'],
  financial:['northbeach','chinatown','pacific','civic','soma'],
  soma:['financial','civic','mission','missionbay'],
  civic:['pacific','western','financial','soma','haight','mission'],
  western:['presidio','innerrichmond','pacific','civic','haight','park'],
  innerrichmond:['presidio','outerrichmond','western','park'],
  outerrichmond:['presidio','innerrichmond','park'],
  haight:['park','western','civic','innersunset','mission'],
  innersunset:['park','sunset','haight','mission','noe','twinpeaks'],
  sunset:['park','innersunset','twinpeaks'],
  mission:['soma','civic','haight','innersunset','noe','bernal','missionbay','potrero'],
  missionbay:['soma','mission','potrero'],
  potrero:['missionbay','mission','bernal'],
  noe:['innersunset','mission','bernal','twinpeaks'],
  bernal:['mission','noe','potrero'],
  park:['outerrichmond','innerrichmond','western','haight','innersunset','sunset'],
  twinpeaks:['innersunset','sunset','noe']
}

export function shuffle(items, rng=Math.random){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}

// E6.14 display copy only. Canonical project data remains the rules engine;
// all other layouts and the print lab keep their original definitions.
// b = unique passive/triggered benefit, a = usable action, r = special requirement.
// General costs, yearly action-space occupancy, suspicion/sanctions and delivery
// are in the common rules, not repeated in each project description.
const E614_CARD_COPY=Object.freeze({
 [DISTILLERY_PROJECT_ID]:{b:'Выпуск: до 2 розовых и 1 бирюзового товара в год. +$1 за проданный кубик.'},
 gambling_club:{b:'Принимает контрабанду без годового лимита. Доход $3; +$1 за успешную продажу.'},
 [COASTAL_RESORT_ID]:{r:'Земля $0 · Marina / North Beach',b:'Принимает 2 розовых товара/год. Доход $2.'},
 [LUMBER_YARD_ID]:{r:'Inner / Outer Richmond',b:'Древесина без ограничения, базовая цена $3 за кубик для всех. Доход $2.'},
 [LIVERY_STABLE_ID]:{r:'Outer/Inner Sunset · Outer/Inner Richmond',b:'Въезд и выезд для всех перевозчиков $0. Доход $2.'},
 [FISHERY_PROJECT_ID]:{r:'Земля $0: Marina / North Beach',b:'Выпуск: до 2 розовых и 1 бирюзового товара в год. +$1 за проданный кубик.'},
 [FARM_PROJECT_ID]:{r:'Outer/Inner Sunset · Outer/Inner Richmond',b:'Выпуск: до 2 розовых товаров в год. +$1 за проданный кубик.'},
 polytechnic_campus:{b:'При завершении: земля +1.',a:'Основное: взять 1 открытую карту исследования (R01–R09).'},
 residential_quarter:{},
 grand_city_square:{b:'При завершении: земля района +2.'},
 hall_of_justice:{a:'Основное: $1 — зарегистрировать своё готовое здание с П ≤ 0 (1 VP даже при уничтожении в 1906); $2 — заменить свой недострой неначатым проектом, сохранив участок и подходящие материалы.'},
 brewery:{b:'Выпуск: до 2 кубиков пива в год. +$1 за проданный кубик.'},
 steam_bakery:{b:'При завершении и в начале года: выпуск 2 или 4 розовых товаров. +$1 за сбыт; непроданная продукция на пекарне портится.'},
 customs_warehouse:{r:'Портовый район',b:'Запас: до 2 кубиков контрабанды в год. +$1 за проданный кубик.'},
 chinese_herbal_pharmacy:{b:'Земля в Chinatown $0. При завершении: постоянный +1 доход, если в своём или соседнем районе есть готовая клиника/амбулатория. Принимает контрабанду: +$1 за кубик.'},
 rare_goods_shop:{b:'При завершении: фиксированный доход +$1 за каждое другое готовое торговое здание в своём и соседних районах (все игроки). Принимает контрабанду: +$1 за кубик.'},
 bakery:{a:'Раз в год: доставьте 1 дерево и сразу выберите $7 или +1 VP. Кубик остаётся до конца года. Можно также взять дерево со своего местного склада без рабочего.'},
 orphanage:{b:'При завершении: +1 Влияние. После катастрофы: +4 VP, если приют не уничтожен.'},
 tenement:{},
 speculative:{r:'Земля ≤ 2'},
 luxury:{r:'Земля 3+ · Пожарная защита'},
 cottages:{b:'При завершении первым готовым зданием в районе: +$2.'},
 brickapartments:{r:'Земля 2+'},
 shops:{r:'Земля 1+',a:'Основное: $1 → до 2 платных стройматериалов по $0 в эту активацию; нужна стройка.\nПриём 1 розового товара/год: +$1 владельцу за кубик.'},
 hotel:{r:'Земля 3+ · Пожарная защита · Доступ к клинике'},
 bank:{r:'Земля 2+',a:'Основное: +$5, постоянный −$1 к годовому доходу. До 2 кредитов за игру, без погашения.'},
 club:{r:'Земля 2+',a:'Основное: $1 → +1 Влияние.\nПриём 2 розовых товаров/год: +$1 владельцу за кубик.'},
 warehouse:{b:'Хранение 5 стройматериалов.'},
 factory:{r:'Доступ к ж/д или порту',b:'При завершении: земля района −1.'},
 brickworks:{b:'Запас 2 кирпича/год. $1 за кубик для всех; доход $3/год, земля −1 при завершении.'},
 woodworks:{b:'+$2 за каждое новое завершённое жилое здание любого игрока в своём или соседнем районе.'},
 foundry:{b:'Запас 1 стали/год. $2 за кубик для всех; доход $4/год, земля −1 при завершении.'},
 cannery:{b:'Ежегодно +$1 дохода за каждое готовое жилое здание любого игрока в своём районе.'},
 bureau:{a:'Основное: получите контракт — один платный участок на ваш выбор за $0 при начале стройки. Макс. 1 контракт на игрока; не сгорает и не тратится на бесплатную землю.'},
 ad_agency:{r:'Земля 2+',a:'Основное: $2 → +2 к постоянному годовому доходу.'},
 insurance:{r:'Земля 2+'},
 firehouse:{r:'Нет другой пожарной службы в районе',b:'При завершении: земля +1. Пожарная защита: свой и соседние районы.',a:'Основное: модернизация своего здания за $2 ($1 с мастерскими) или инспекция района. Радиус 1.'},
 police:{r:'Нет другой полиции в районе',b:'При завершении: земля +1. Полиция: свой и соседние районы.'},
 clinic:{r:'Нет другой медицинской службы в районе',b:'При завершении: земля +1. Медицина: свой и соседние районы.'},
 school:{b:'При завершении: земля +1; +1 VP за каждое готовое жилое здание любого игрока в своём или соседнем районе (макс. +2 VP).'},
 publicworks:{b:'При завершении: земля района +1.'},
 wholesale_market:{b:'+$3 за новое готовое здание, впервые добавившее категорию в район (макс. $3 за здание). Приём 3 розовых товаров/год: +$1 за кубик.'},
 commission_house:{a:'Основное: сбросьте 1 неначатый проект из руки → $4.'},
 pub:{b:'Приём 2 розовых товаров/год: +$1 за кубик.'},
 skyscraper:{r:'Земля 3+ · свой готовый склад в районе для завершения'},
 wagonboarding:{r:'Outer/Inner Sunset · Outer/Inner Richmond',a:'Быстрое, раз в год: $2 → +1 уровень (до III; доход и П растут). Перестройка основным действием: земля $0, дерево по уровню.'},
 sailorlodging:{r:'Действующий снабженческий порт в районе',b:'После портовой погрузки любого игрока: законно +$2 или незаконно +$6. Раз в год, без представителя.'},
 press_tower:{r:'Земля 3+',b:'После годового выпуска газеты: +$2 или −$2 → +1 Влияние.'},
 workers_complex:{r:'Своя готовая фабрика/завод без корпуса в районе',b:'При завершении привязать к своему предприятию в районе: ×2 его годовой доход и выпуск материалов. Не суммируется.'},
 fireworkshop:{b:'Пожарные части в своём и соседних районах: модернизация $1 вместо $2.'},
 std_warehouse:{b:'Хранение 3 стройматериалов.'},
 std_fire:{r:'Нет другой пожарной службы в районе',b:'При завершении: земля +1. Пожарная защита своего района.'},
 std_police:{r:'Нет другой полиции в районе',b:'При завершении: земля +1. Полиция своего района.'},
 std_clinic:{r:'Нет другой медицинской службы в районе',b:'При завершении: земля +1. Медицина своего района.'},
 streetcar:{b:'При завершении: земля района +1. Архивный объект.'}
});
export function projectById(id,state=null){
  const project=PROJECTS.find(p=>p.id===id) || STANDARD_PROJECTS.find(p=>p.id===id) || RETIRED_PROJECTS.find(p=>p.id===id) || null;
  if(!project||!state||!usesE614(state))return project;
  const copy=E614_CARD_COPY[id];
  if(!copy)return project;
  const benefit=copy.b||'',actionText=copy.a||'';
  return {...project,...(id==='bureau'?{bureauFreeLand:true}:{}),
    requires:copy.r||'',benefit,actionName:actionText?project.actionName:'—',actionText,
    effect:[benefit,actionText].filter(Boolean).join(' · '),limits:''};
}
export function projectTypes(projectOrId){
  const project=typeof projectOrId==='string'?projectById(projectOrId):projectOrId;
  return Array.isArray(project?.types)&&project.types.length?[...project.types]:[];
}
export function districtById(id){return DISTRICTS.find(d=>d.id===id) || null;}
export function districtNeighbors(id){return [...(DISTRICT_ADJACENCY[id]||[])];}
// Category-count completion rewards use the existing district graph, not physical tile distance.
// Count each completed construction once, regardless of owners or extra categories.
export function completionCategoryIncome(state,construction,rule){
 const districts=new Set([construction.districtId]);let frontier=[construction.districtId];
 for(let step=0;step<rule.radius;step++){
  const next=[];for(const id of frontier)for(const neighbor of districtNeighbors(id))if(!districts.has(neighbor)){districts.add(neighbor);next.push(neighbor);}frontier=next;
 }
 const count=(state.constructions||[]).filter(c=>c.status==='complete'&&districts.has(c.districtId)&&projectTypes(c.projectId).includes(rule.category)&&(rule.includeSelf!==false||(c!==construction&&c.id!==construction.id))).length;
 return Number.isFinite(rule.cap)?Math.min(rule.cap,count):count;
}
export function districtHasMarketStreet(id){return MARKET_STREET_DISTRICTS.includes(id);}
export function districtSoilClass(id){return districtById(id)?.soilClass||'normal';}

export function projectRisk(projectId){
  const project=projectById(projectId);
  return {
    earthquake:Number(project?.risk?.earthquake)||0,
    fire:Number(project?.risk?.fire)||0
  };
}
/**
 * Actual local P reduction of a completed fire-service building.
 * R03 upgrades existing and future standard posts and market firehouses.
 * Access-radius is an independent service mechanic and never modified here.
 * Future protection research uses the same effect.type + project family.
 */
export function fireServiceProtection(state,projectId){
  if(!STANDARD_SERVICE_FAMILIES.firehouse.includes(projectId))return 0;
  const base=Math.max(0,-projectRisk(projectId).fire);
  if(!base)return 0;
  const card=RESEARCH_CARDS.find(c=>c.effect?.type==='citywide-firehouse-upgrade'
    &&researchCardState(state,c.id)?.status==='funded');
  const effect=card?.effect;
  return effect&&effect.fireProtectionInOwnDistrictBefore===base
    &&Number.isInteger(effect.fireProtectionInOwnDistrictAfter)
    &&effect.fireProtectionInOwnDistrictAfter>=base
    ?effect.fireProtectionInOwnDistrictAfter:base;
}
// Effective pre-modernization fire risk can change as modular boarding houses grow.
export function constructionFireRisk(construction){
  const base=projectRisk(construction?.projectId).fire;
  const wagons=construction?.projectId==='wagonboarding'?Math.max(0,Math.min(WAGON_MAX_LEVEL,construction.wagonLevel||1)-1):0;
  return base+wagons;
}
export function riskLevel(value){
  const raw=Math.max(0,Math.floor(Number(value)||0));
  return raw===0?0:raw===1?1:raw===2?2:3;
}
// R02 is a funded, citywide, opt-in benefit. No per-player R02 ownership check:
 // every builder may reinforce a NEW completion. Future cards with this effect
 // type reuse the existing completion hook and metadata on the building.
function activeCompletionReinforcement(state){
  const card=RESEARCH_CARDS.find(c=>c.effect?.type==='optional-building-earthquake-reinforcement'
    &&researchCardState(state,c.id)?.status==='funded');
  const effect=card?.effect;
  return effect&&Number.isInteger(effect.extraCost)&&effect.extraCost>=0
    &&Number.isInteger(effect.earthquakeDeltaReduction)&&effect.earthquakeDeltaReduction>0
    &&effect.fireDeltaReduction===0?effect:null;
}
export function constructionReinforcementOption(state,constructionId){
  const construction=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!construction)return {ok:false,reason:'not-found'};
  if(construction.status!=='under-construction')return {ok:false,reason:'complete'};
  const effect=activeCompletionReinforcement(state);
  if(!effect)return {ok:false,reason:'research-unfunded'};
  const earthquake=projectRisk(construction.projectId).earthquake;
  if(earthquake<=0||construction.earthquakeReinforcement)
    return {ok:false,reason:'not-eligible'};
  const check=canCompleteConstruction(state,constructionId);
  if(!check.ok)return check;
  return {ok:true,constructionId,playerId:construction.playerId,projectId:construction.projectId,
    districtId:construction.districtId,cost:effect.extraCost,
    earthquakeReduction:Math.min(earthquake,effect.earthquakeDeltaReduction),
    affordable:(state.players?.[construction.playerId]?.capital??0)>=effect.extraCost};
}
export function currentReinforcementChoice(state){
  const id=(state.pendingReinforcements||[])[0];
  return id?constructionReinforcementOption(state,id):null;
}
export function resolveReinforcementChoice(state,constructionId,reinforce){
  const pending=state.pendingReinforcements||[];
  if(!pending.length||pending[0]!==constructionId)return {ok:false,reason:'not-pending'};
  if(typeof reinforce!=='boolean')return {ok:false,reason:'choice'};
  const construction=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!construction)return {ok:false,reason:'not-found'};
  if(state.phase!=='development'||state.developmentComplete
    ||state.developmentPlayer!==construction.playerId)return {ok:false,reason:'not-owner-turn'};
  const result=completeConstruction(state,construction,{reinforce});
  if(!result.ok)return result;
  pending.shift();
  return {...result,constructionId,reinforced:reinforce,remainingChoices:pending.length};
}

// The same nominal contribution is used at completion, removal and in diagnostics.
function constructionRiskDelta(state,construction){
  const base=projectRisk(construction.projectId);
  const protection=fireServiceProtection(state,construction.projectId);
  const fire=protection?-protection:constructionFireRisk(construction);
  const reinforcement=construction.earthquakeReinforcement>0&&base.earthquake>0
    ?Math.min(base.earthquake,construction.earthquakeReinforcement):0;
  return {earthquake:base.earthquake-reinforcement,fire:fire-(construction.fireSafetyModernized&&fire>0?1:0)};
}
function boundedRiskEnabled(state){return state?.districtRiskModel===DISTRICT_RISK_MODEL;}
function applyRiskEffect(state,districtId,delta){
  return boundedRiskEnabled(state)?changeDistrictRiskCounters(state,districtId,delta):null;
}
function modernizeFireRisk(state,construction){
  if(construction.fireSafetyModernized)return;
  construction.fireSafetyModernized=true;
  applyRiskEffect(state,construction.districtId,{fire:-1});
}
// Explicit opt-in; legacy saves and the existing UI are not switched until 2C.
// For a legacy snapshot this necessarily loses its old hidden reserve/overflow.
export function enableBoundedDistrictRisks(state){
  if(boundedRiskEnabled(state))return initializeDistrictRiskCounters(state);
  const initial=Object.fromEntries(DISTRICTS.map(d=>{
    const risk=districtRisk(state,d.id);
    return [d.id,{fire:risk.fire.raw,earthquake:risk.earthquake.raw}];
  }));
  return initializeDistrictRiskCounters(state,initial);
}
export function districtRisk(state,districtId){
  const district=districtById(districtId);
  if(!district)return null;
  const earthquakeBase=Math.max(0,Math.floor(Number(district.earthquakeBase)||0));
  const fireBase=Math.max(0,Math.floor(Number(district.fireBase)||0));
  const sources=[];
  if(earthquakeBase||fireBase)sources.push({kind:'base',label:'Базовая уязвимость района',earthquake:earthquakeBase,fire:fireBase});
  for(const construction of state?.constructions||[]){
    if(construction.districtId!==districtId||construction.status!=='complete')continue;
    const delta=constructionRiskDelta(state,construction);
    const reinforcement=construction.earthquakeReinforcement>0&&projectRisk(construction.projectId).earthquake>0;
    if(!delta.earthquake&&!delta.fire)continue;
    const project=projectById(construction.projectId);
    sources.push({kind:'project',constructionId:construction.id,projectId:construction.projectId,ownerId:construction.playerId,label:(project?.name||construction.projectId)+(construction.fireSafetyModernized?' · 🛡 Модернизировано':'')+(reinforcement?' · Сейсмоукрепление':''),earthquake:delta.earthquake,fire:delta.fire});
  }
  if(boundedRiskEnabled(state)){
    const actual=readDistrictRiskCounters(state,districtId);
    return {districtId,model:DISTRICT_RISK_MODEL,
      earthquake:{raw:actual.earthquake,net:actual.earthquake,level:riskLevel(actual.earthquake),base:earthquakeBase},
      fire:{raw:actual.fire,net:actual.fire,level:riskLevel(actual.fire),base:fireBase},
      sources};
  }
  const projectSources=sources.filter(x=>x.kind==='project');
  const earthquakeNet=earthquakeBase+projectSources.reduce((sum,x)=>sum+x.earthquake,0);
  const fireNet=fireBase+projectSources.reduce((sum,x)=>sum+x.fire,0);
  const earthquakeRaw=Math.max(0,earthquakeNet);
  const fireRaw=Math.max(0,fireNet);
  return {districtId,earthquake:{raw:earthquakeRaw,net:earthquakeNet,level:riskLevel(earthquakeRaw),base:earthquakeBase},fire:{raw:fireRaw,net:fireNet,level:riskLevel(fireRaw),base:fireBase},sources};
}
export function districtRiskPreview(state,districtId,projectId,{reinforce=false,redevelopId=null}={}){
  const before=districtRisk(state,districtId);
  if(!before)return null;
  const effect=reinforce?activeCompletionReinforcement(state):null;
  const delta=constructionRiskDelta(state,{projectId,earthquakeReinforcement:effect?.earthquakeDeltaReduction||0});
  let previewState=state,removal=null;
  if(boundedRiskEnabled(state)&&redevelopId!=null){
    const former=(state.constructions||[]).find(c=>c.id===redevelopId&&c.districtId===districtId
      &&c.status==='complete'&&c.projectId==='wagonboarding');
    if(!former)return null;
    const contribution=constructionRiskDelta(state,former);
    // Copy only the affected district; the same transition as beginConstruction.
    previewState={...state,districts:{...state.districts,[districtId]:{...state.districts[districtId]}}};
    removal=changeDistrictRiskCounters(previewState,districtId,{fire:-contribution.fire,earthquake:-contribution.earthquake});
  }
  const bounded=boundedRiskEnabled(state)?previewDistrictRiskChange(previewState,districtId,delta):null;
  const earthquakeRaw=bounded?bounded.after.earthquake:Math.max(0,(before.earthquake.net??before.earthquake.raw)+delta.earthquake);
  const fireRaw=bounded?bounded.after.fire:Math.max(0,(before.fire.net??before.fire.raw)+delta.fire);
  const clipped=step=>!!step&&['fire','earthquake'].some(axis=>step.requested[axis]!==step.applied[axis]);
  return {before,delta,after:{earthquake:{raw:earthquakeRaw,level:riskLevel(earthquakeRaw)},fire:{raw:fireRaw,level:riskLevel(fireRaw)}},
    ...(bounded?{clipped:clipped(bounded)||clipped(removal),afterRemoval:removal?.after??null}:{})};
}

export function createWorkers(playerId,{districtId=STARTING_WORKER_DISTRICT}={}){
  return Array.from({length:WORKERS_PER_PLAYER},(_,i)=>({
    id:`P${playerId+1}W${i+1}`,
    number:i+1,
    districtId,
    used:false,
    jailed:false,
    arrestedRound:null,
    replacementKind:null,
    replacementRound:null
  }));
}
export function playerWorkers(state,playerId){return state.players?.[playerId]?.workers||[];}
// B1: imprisonment is an independent status, not an alias for used.
export function availableWorkers(state,playerId){return playerWorkers(state,playerId).filter(w=>!w.used&&!w.jailed);}
// B1 low-level worker transition retained for fixtures; public C1.2 arrestWorkerWithSanctions applies game penalties.
export function jailWorker(state,playerId,workerId){
  const player=state.players?.[playerId];
  if(!player)return {ok:false,reason:'player'};
  const worker=playerWorkers(state,playerId).find(w=>w.id===workerId);
  if(!worker)return {ok:false,reason:'worker'};
  if(worker.jailed)return {ok:false,reason:'already-jailed'};
  if(!Number.isInteger(state.round)||state.round<1)return {ok:false,reason:'round'};
  worker.jailed=true;
  worker.arrestedRound=state.round;
  if(state.activeWorkerId===worker.id){
    state.activeWorkerId=null;
    state.pendingWorkerAction=null;
    state.pendingConstruction=null;
  }
  syncWorkersLeft(state,playerId);
  logEvent(state,`${player.name}: представитель #${worker.number} арестован (год ${1899+state.round}).`,'bad');
  return {ok:true,worker,arrestedRound:worker.arrestedRound};
}
// Free replacement after a full following year: arrested in Y, jailed in Y+1, replaced in Y+2.
// The worker ID denotes a *staff slot*; a replacement retains the slot ID but resets location.
export function restoreExpiredJailedWorkerSlots(state,playerId){
  const player=state.players?.[playerId];
  if(!player)return {ok:false,reason:'player'};
  const restored=[];
  for(const worker of playerWorkers(state,playerId)){
    if(!worker.jailed||!Number.isInteger(worker.arrestedRound)||state.round<worker.arrestedRound+2)continue;
    worker.jailed=false;
    worker.arrestedRound=null;
    worker.districtId=STARTING_WORKER_DISTRICT;
    worker.used=false;
    worker.replacementKind='free';
    worker.replacementRound=state.round;
    restored.push(worker.id);
    logEvent(state,`${player.name}: после полного срока заключения штат бесплатно пополнен представителем #${worker.number} в Civic Center.`,'good');
  }
  syncWorkersLeft(state,playerId);
  return {ok:true,restored};
}
// D2: a $7 free action replaces a jailed staff SLOT, never creates a fourth worker.
// Eligibility exists only during the city phase of the immediately following year.
export const PAID_REPLACEMENT_COST=7;
export function paidReplacementOptions(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const p=state.players[playerId],active=canUseFreeAction(state,playerId);
  const jailed=playerWorkers(state,playerId).filter(w=>w.jailed).map(w=>({
    id:w.id,number:w.number,arrestedRound:w.arrestedRound,
    eligible:Number.isInteger(w.arrestedRound)&&w.arrestedRound===state.round-1
  }));
  return {ok:true,playerId,cost:PAID_REPLACEMENT_COST,active,
    affordable:p.capital>=PAID_REPLACEMENT_COST,
    jailed,eligible:jailed.filter(w=>w.eligible).map(w=>w.id)};
}
export function hireReplacementWorker(state,playerId,workerId){
  const options=paidReplacementOptions(state,playerId);
  if(!options.ok)return options;
  if(!options.active)return {ok:false,reason:'not-active-turn'};
  const player=state.players[playerId];
  if(playerWorkers(state,playerId).length!==WORKERS_PER_PLAYER)return {ok:false,reason:'staff-slots'};
  const worker=playerWorkers(state,playerId).find(w=>w.id===workerId);
  if(!worker)return {ok:false,reason:'worker'};
  if(!worker.jailed)return {ok:false,reason:'not-jailed'};
  if(worker.arrestedRound===state.round)return {ok:false,reason:'same-year'};
  if(!options.eligible.includes(worker.id))return {ok:false,reason:'not-eligible-year'};
  if(!options.affordable)return {ok:false,reason:'capital'};
  const arrestedRound=worker.arrestedRound;
  player.capital-=PAID_REPLACEMENT_COST;
  // The ID/number represents the slot; the prisoner leaves the company's roster.
  worker.jailed=false;
  worker.arrestedRound=null;
  worker.used=false;
  worker.districtId=STARTING_WORKER_DISTRICT;
  worker.replacementKind='paid';
  worker.replacementRound=state.round;
  syncWorkersLeft(state,playerId);
  logEvent(state,`${player.name}: наём нового представителя #${worker.number} за $7 в Civic Center; осуждённый (арест ${1899+arrestedRound}) исключён из штата и финального штрафа.`,'good');
  return {ok:true,playerId,workerId:worker.id,arrestedRound,cost:PAID_REPLACEMENT_COST,
    districtId:worker.districtId,workersLeft:player.workersLeft,
    remainingActivations:developmentSlotsRemaining(state,playerId),
    mainActionAvailable:!state.activationMainActionUsed&&developmentSlotsRemaining(state,playerId)>0};
}

// D3.1: read-only staff overview for Office; never advance prison terms by rendering.
// Only current replacement metadata is retained; no register of former prisoners.
export function workerRosterPreview(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const round=Number.isInteger(state.round)?state.round:1;
  const options=paidReplacementOptions(state,playerId);
  const workers=playerWorkers(state,playerId).map(w=>{
    const jailed=!!w.jailed;
    const arrestRound=jailed&&Number.isInteger(w.arrestedRound)?w.arrestedRound:null;
    const paidRound=arrestRound!==null&&arrestRound+1<=MAX_ROUNDS?arrestRound+1:null;
    const freeRound=arrestRound!==null&&arrestRound+2<=MAX_ROUNDS?arrestRound+2:null;
    const kind=!jailed&&['paid','free'].includes(w.replacementKind)
      &&Number.isInteger(w.replacementRound)&&w.replacementRound>=1&&w.replacementRound<=round
      ?w.replacementKind:null;
    const replacementRound=kind?w.replacementRound:null;
    const status=jailed?'jailed':kind==='paid'?'replaced-paid':kind==='free'?'replaced-free':w.used?'used':'ready';
    return {id:w.id,number:w.number,status,jailed,used:!!w.used,districtId:w.districtId,
      arrestRound,arrestYear:arrestRound!==null?1899+arrestRound:null,
      paidRound,paidYear:paidRound!==null?1899+paidRound:null,
      freeRound,freeYear:freeRound!==null?1899+freeRound:null,
      eligibleNow:options.eligible.includes(w.id),hireEnabled:options.active&&options.affordable&&options.eligible.includes(w.id),
      replacementKind:kind,replacementRound,
      replacementYear:replacementRound!==null?1899+replacementRound:null};
  });
  return {ok:true,playerId,year:1899+round,workers,
    ready:workers.filter(w=>!w.jailed&&!w.used).length,
    jailed:workers.filter(w=>w.jailed).length,
    used:workers.filter(w=>!w.jailed&&w.used).length};
}

export function activeWorker(state,playerId){
  const id=state.activeWorkerId;
  if(!id)return null;
  const worker=playerWorkers(state,playerId).find(w=>w.id===id);
  return worker&&!worker.used&&!worker.jailed?worker:null;
}
export function workerCanReachDistrict(state,playerId,targetDistrictId,workerId=null){
  const worker=workerId?playerWorkers(state,playerId).find(w=>w.id===workerId):activeWorker(state,playerId);
  const target=districtById(targetDistrictId);
  if(!worker||worker.used||worker.jailed||!target||target.passable===false)return false;
  const local=worker.districtId===targetDistrictId||districtNeighbors(worker.districtId).includes(targetDistrictId);
  return local;
}
export function workerReachableDistricts(state,playerId,workerId=null){
  const worker=workerId?playerWorkers(state,playerId).find(w=>w.id===workerId):activeWorker(state,playerId);
  if(!worker||worker.used||worker.jailed)return [];
  const ids=[worker.districtId,...districtNeighbors(worker.districtId)];
  return [...new Set(ids)].filter(id=>districtById(id)?.passable!==false);
}
export function selectWorker(state,playerId,workerId){
  if(state.phase!=='development'||state.developmentComplete)return {ok:false,reason:'wrong-phase'};
  if(currentDeveloper(state)!==playerId)return {ok:false,reason:'turn'};
  if(state.activationMainActionUsed)return {ok:false,reason:'main-used'};
  const worker=playerWorkers(state,playerId).find(w=>w.id===workerId);
  if(!worker)return {ok:false,reason:'worker'};
  if(worker.jailed)return {ok:false,reason:'jailed'};
  if(worker.used)return {ok:false,reason:'used'};
  state.activeWorkerId=worker.id;
  return {ok:true,worker};
}
function syncWorkersLeft(state,playerId){
  const player=state.players[playerId];
  if(!player)return 0;
  player.workersLeft=availableWorkers(state,playerId).length;
  return player.workersLeft;
}
function workerMovementText(consumed){
  if(!consumed?.worker)return '';
  const from=districtById(consumed.from)?.name||consumed.from;
  const to=districtById(consumed.to)?.name||consumed.to;
  return consumed.moved
    ? ` Представитель #${consumed.worker.number}: ${from} → ${to}.`
    : ` Представитель #${consumed.worker.number} остаётся в ${to}.`;
}

export function districtRoadAccess(state,districtId){
  const d=districtById(districtId);
  return !!d&&d.buildable!==false;
}
// Shared service coverage: standard institutions cover their own district; market institutions also cover immediate neighbors. Numerical risk remains local.
export function serviceCoverageDistricts(projectId,districtId){
  if(!serviceFamilyForProject(projectId)||!districtById(districtId))return [];
  return projectId.startsWith('std_')?[districtId]:[districtId,...districtNeighbors(districtId)];
}
export function serviceSources(state,districtId,serviceProjectId){
  const family=serviceFamilyForProject(serviceProjectId)||serviceProjectId;
  const ids=STANDARD_SERVICE_FAMILIES[family]||[serviceProjectId];
  return (state.constructions||[]).filter(c=>c.status==='complete'&&ids.includes(c.projectId)
    &&serviceCoverageDistricts(c.projectId,c.districtId).includes(districtId));
}
export function districtAccess(state,districtId){
  const d=districtById(districtId);
  if(!d)return {road:false,rail:false,port:false,fire:false,clinic:false,police:false,fireSources:[],clinicSources:[],policeSources:[]};
  const fireSources=serviceSources(state,districtId,'firehouse');
  const clinicSources=serviceSources(state,districtId,'clinic');
  const policeSources=serviceSources(state,districtId,'police');
  return {
    road:districtRoadAccess(state,districtId),
    rail:!!d.rail,
    port:!!d.port,
    fire:fireSources.length>0,
    clinic:clinicSources.length>0,
    police:policeSources.length>0,
    fireSources,
    clinicSources,
    policeSources
  };
}
export function influenceOrder(state){
  const previous=Array.isArray(state?.yearTurnOrder)?state.yearTurnOrder:[];
  const fallbackIndex=id=>{const i=previous.indexOf(id);return i>=0?i:id;};
  return (state?.players||[]).map(p=>p.id).sort((a,b)=>
    (Number(state.players[b]?.influence)||0)-(Number(state.players[a]?.influence)||0)
    ||fallbackIndex(a)-fallbackIndex(b)
  );
}
export function setYearTurnOrderFromInfluence(state){
  const order=influenceOrder(state);
  state.yearTurnOrder=order;
  state.firstPlayer=order[0]??0;
  return [...order];
}
export function normalizeInfluenceTrack(state,{rng=Math.random,fresh=false}={}){
  if(!Array.isArray(state?.players)||!state.players.length)return [];
  if(fresh){
    const positions=shuffle(INFLUENCE_START_POSITIONS,rng);
    state.players.forEach((p,i)=>{p.influence=positions[i%positions.length];});
  }else{
    state.players.forEach(p=>{p.influence=Math.max(0,Math.floor(Number(p.influence)||0));});
    const values=state.players.map(p=>p.influence);
    if(new Set(values).size!==values.length){
      const prior=Array.isArray(state.yearTurnOrder)&&state.yearTurnOrder.length===state.players.length
        ?[...state.yearTurnOrder]
        :[0,1,2].map((_,i)=>((Number(state.firstPlayer)||0)+i)%state.players.length);
      const rank=[...state.players].sort((a,b)=>b.influence-a.influence||prior.indexOf(a.id)-prior.indexOf(b.id));
      let pos=Math.max(4,...rank.map(p=>p.influence));
      rank.forEach(p=>{p.influence=pos--;});
    }
  }
  return setYearTurnOrderFromInfluence(state);
}
export function moveInfluence(state,playerId,steps){
  const player=state?.players?.[playerId];
  let remaining=Math.abs(Math.trunc(Number(steps)||0));
  const sign=Math.sign(Number(steps)||0);
  const from=Number(player?.influence)||0;
  if(!player||!sign||!remaining)return {ok:!!player,from,to:from,steps:0,delta:0};
  const occupied=new Set(state.players.filter(p=>p.id!==playerId).map(p=>Math.max(0,Math.floor(Number(p.influence)||0))));
  let current=Math.max(0,Math.floor(from)),moved=0;
  while(remaining>0){
    let candidate=current+sign;
    while(candidate>=0&&occupied.has(candidate))candidate+=sign;
    if(candidate<0)break;
    current=candidate;moved+=sign;remaining--;
  }
  player.influence=current;
  return {ok:true,from,to:current,steps:moved,delta:current-from};
}
// C1.2: preview actual transitions rather than printed Influence coordinates.
// moveInfluence skips occupied positions: 3 on the track != 3 free steps.
export function arrestSanctionPreview(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const from=Math.max(0,Math.floor(Number(state.players[playerId].influence)||0));
  const simulated={...state,players:state.players.map(p=>({...p}))};
  const move=moveInfluence(simulated,playerId,-3);
  const availableSteps=Math.abs(move.steps);
  const fullyPaid=availableSteps===3;
  // Approved fallback forces Influence to zero, even if another player
  // occupies 0 (a temporary tie at the floor); VP can be negative.
  const influenceAfter=fullyPaid?move.to:0;
  return {ok:true,playerId,availableSteps,from,influenceAfter,
    influenceDelta:influenceAfter-from,vpPenalty:fullyPaid?0:3,suspicionAfter:0};
}

// Single public C1.2 entry point for future criminal actions and year fines.
// B1 jailWorker remains a low-level transition for old fixtures/migrations.
export function arrestWorkerWithSanctions(state,playerId,workerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const worker=playerWorkers(state,playerId).find(w=>w.id===workerId);
  if(!worker)return {ok:false,reason:'worker'};
  if(worker.jailed)return {ok:false,reason:'already-jailed'};
  if(!Number.isInteger(state.round)||state.round<1)return {ok:false,reason:'round'};
  const preview=arrestSanctionPreview(state,playerId);
  if(!preview.ok)return preview;
  const jail=jailWorker(state,playerId,workerId);
  if(!jail.ok)return jail;
  const player=state.players[playerId];
  const suspicionBefore=suspicionLevel(state,playerId);
  setSuspicion(state,playerId,0);
  if(preview.vpPenalty===0){
    moveInfluence(state,playerId,-3);
  }else{
    // 0, 1 or 2 available downward steps => Influence=0 and -3 VP.
    player.influence=0;
    player.prestige=(Number(player.prestige)||0)-3;
  }
  logEvent(state,`${player.name}: после ареста представителя #${worker.number} подозрение ${suspicionBefore}→0; влияние ${preview.from}→${player.influence} (${preview.availableSteps} доступных шагов вниз); ${preview.vpPenalty?'−3 VP':'без штрафа VP'}.`,'bad');
  return {ok:true,playerId,workerId:worker.id,worker,arrestedRound:jail.arrestedRound,
    suspicionBefore,suspicionAfter:0,availableInfluenceSteps:preview.availableSteps,
    influenceBefore:preview.from,influenceAfter:player.influence,
    influenceDelta:player.influence-preview.from,vpPenalty:preview.vpPenalty};
}

export function turnOrder(state){
  const stored=Array.isArray(state?.yearTurnOrder)?state.yearTurnOrder.filter(id=>state.players?.[id]):[];
  return stored.length===state.players?.length?[...stored]:setYearTurnOrderFromInfluence(state);
}
export function currentDeclarer(state){return c03CurrentOffer(state)&&!state.newsC03Offer.completed?null:
  state.declarationIndex<3?turnOrder(state)[state.declarationIndex]:null;}
// B2: a player's three annual activation opportunities exist even while staff is jailed.
// Kept independent of workersLeft: a service turn must not silently disappear.
export function ensureDevelopmentSlots(state){
  if(!Array.isArray(state.developmentSlotsUsed)||state.developmentSlotsUsed.length!==state.players.length){
    state.developmentSlotsUsed=state.players.map(p=>{
      const used=(p.workers||[]).filter(w=>w.used).length;
      return Math.min(WORKERS_PER_PLAYER,Math.max(0,used-(state.phase==='development'&&state.developmentPlayer===p.id&&state.activationMainActionUsed?1:0)));
    });
  }
  state.developmentSlotsUsed=state.developmentSlotsUsed.map(n=>Math.max(0,Math.min(WORKERS_PER_PLAYER,Number.isInteger(n)?n:0)));
  return state.developmentSlotsUsed;
}
export function developmentSlotsRemaining(state,playerId){
  const slots=ensureDevelopmentSlots(state);
  return Math.max(0,WORKERS_PER_PLAYER-(slots[playerId]||0));
}
export function currentDeveloper(state){return state.phase==='development'&&!state.developmentComplete?state.developmentPlayer:null;}
export function activeLoans(state,playerId){return state.players[playerId]?.loans||[];}
export function loanInterest(state,playerId){return activeLoans(state,playerId).length;}
export function completedActionSpaces(state,projectId){
  return (state.constructions||[]).filter(c=>c.projectId===projectId&&c.status==='complete');
}
export function canTakeMainAction(state,playerId){
  if(currentBasinExchange(state))return false;
  if(currentPartnerCompletion(state))return false;
  if(currentBakeryReward(state))return false;
  if(f04PendingSelections(state)||currentE01PendingContract(state))return false;
  if((state.pendingReinforcements||[]).length)return false;
  if((state.pendingBreadProduction||[]).length)return false;
  if((state.pendingSailorRecruitments||[]).length||(state.pendingWorkforceLinks||[]).length||(state.pendingPressCampaigns||[]).length)return false;
  const worker=activeWorker(state,playerId);
  return state.phase==='development'&&!state.developmentComplete&&currentDeveloper(state)===playerId
    &&developmentSlotsRemaining(state,playerId)>0&&(state.players[playerId]?.workersLeft??0)>0&&!state.activationMainActionUsed&&!!worker;
}
export function canUseFreeAction(state,playerId){
  if(currentBasinExchange(state))return false;
  if(currentPartnerCompletion(state))return false;
  if(currentBakeryReward(state))return false;
  if(f04PendingSelections(state)||currentE01PendingContract(state))return false;
  if((state.pendingReinforcements||[]).length)return false;
  if((state.pendingBreadProduction||[]).length)return false;
  if((state.pendingSailorRecruitments||[]).length||(state.pendingWorkforceLinks||[]).length||(state.pendingPressCampaigns||[]).length)return false;
  return state.phase==='development'&&!state.developmentComplete&&currentDeveloper(state)===playerId&&developmentSlotsRemaining(state,playerId)>0;
}

export function consumeMainAction(state,playerId,targetDistrictId=null){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
  const worker=activeWorker(state,playerId);
  if(targetDistrictId&&!workerCanReachDistrict(state,playerId,targetDistrictId,worker.id)){
    return {ok:false,reason:'worker-range',worker,targetDistrictId};
  }
  const from=worker.districtId;
  if(targetDistrictId)worker.districtId=targetDistrictId;
  worker.used=true;
  const workersLeft=syncWorkersLeft(state,playerId);
  state.activationMainActionUsed=true;
  return {ok:true,workersLeft,worker,from,to:worker.districtId,moved:from!==worker.districtId};
}

export function endActivation(state,playerId,{skipRemainingService=false}={}){
  if(currentBasinExchange(state))return {ok:false,reason:'basin-window'};
  if(currentPartnerCompletion(state))return {ok:false,reason:'partner-completion-choice'};
  if(currentBakeryReward(state))return {ok:false,reason:'pending-building-choice'};
  if((state.pendingReinforcements||[]).length)return {ok:false,reason:'reinforcement-choice'};
  // A completed building's mandatory choice must be resolved before handing
  // the activation to another player; otherwise no one owns its modal turn.
  if((state.pendingSailorRecruitments||[]).length||(state.pendingWorkforceLinks||[]).length
    ||(state.pendingPressCampaigns||[]).length)
    return {ok:false,reason:'pending-building-choice'};
  if(currentE01PendingContract(state))return {ok:false,reason:'e01-choice'};
  if(f04PendingSelections(state))return {ok:false,reason:'f04-choice'};
  if((state.pendingBreadProduction||[]).length)return {ok:false,reason:'bread-production-choice'};
  if(state.phase!=='development'||state.developmentComplete)return {ok:false,reason:'wrong-phase'};
  if(currentDeveloper(state)!==playerId)return {ok:false,reason:'turn'};
  const remaining=developmentSlotsRemaining(state,playerId);
  if(!remaining)return {ok:false,reason:'no-activation-slots'};
  const available=availableWorkers(state,playerId).length;
  const serviceOnly=!state.activationMainActionUsed&&available===0;
  if(!state.activationMainActionUsed&&!serviceOnly)return {ok:false,reason:'main-action-required'};
  if(skipRemainingService&&!serviceOnly)return {ok:false,reason:'service-only'};
  const player=state.players[playerId];
  if((state.procurementRemaining||0)>0){
    logEvent(state,`${player.name} завершает Procurement; неиспользовано материалов: ${state.procurementRemaining}.`);
  }
  state.procurementRemaining=0;
  state.procurementSource=null;
  state.activeWorkerId=null;
  state.pendingWorkerAction=null;
  const consumed=skipRemainingService?remaining:1;
  const slots=ensureDevelopmentSlots(state);
  slots[playerId]+=consumed;
  if(state.players.every(p=>developmentSlotsRemaining(state,p.id)===0)){
    state.developmentPlayer=null;
    state.activationMainActionUsed=false;
    state.developmentComplete=true;
    logEvent(state,'Все девять окон активации завершены. Можно закончить Development Phase.','accent');
    return {ok:true,complete:true,nextPlayer:null,serviceOnly,slotsConsumed:consumed};
  }
  const order=turnOrder(state),at=order.indexOf(playerId);
  if(at<0)return {ok:false,reason:'turn-order'};
  for(let step=1;step<=order.length;step++){
    const pid=order[(at+step)%order.length];
    if(developmentSlotsRemaining(state,pid)>0){
      state.developmentPlayer=pid;
      state.activationMainActionUsed=false;
      logEvent(state,`${player.name} ${serviceOnly?'завершает сервисное окно':'завершает активацию'}${skipRemainingService?' и пропускает оставшиеся окна года':''}. Следующий: ${state.players[pid].name}.`);
      return {ok:true,complete:false,nextPlayer:pid,serviceOnly,slotsConsumed:consumed};
    }
  }
  return {ok:false,reason:'no-next-player'};
}


// Partners use the same validated main-worker movement as research and buildings.
export function basinAvailableSwaps(state,swaps=[]){return basinSwapOptions(state,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,swaps);}
export function useBasinExchange(state,playerId,swaps=[]){
 ensurePartnershipMarket(state);
 return activateBasinExchange(state,playerId,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,swaps);
}
export function ravenAvailablePorts(state){return ravenPortOptions(state,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId);}
export function useRavenArrival(state,playerId,portId=null){
 if(!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
 ensurePartnershipMarket(state);
 return activateRavenArrival(state,playerId,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,portId);
}
export function partnershipPortOptions(state){return partnerPortSlots(state,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId);}
export function partnershipDefaultWood(state){return defaultPartnerWoodPlan(state,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId);}
export function partnerContractPreview(state,playerId,cardId,mode,allocation=null){
  ensurePartnershipMarket(state);
  const card=partnershipCardById(cardId),route=card&&PARTNER_ROUTES[card.route];
  const worker=activeWorker(state,playerId);
  return partnershipOfferCheck(state,playerId,cardId,mode,{projectById,projectTypes,pinkRefillOptions,nodes:LOGISTICS_NODES,closed:f03CurrentPortIncident(state)?.portId,canAct:canTakeMainAction(state,playerId),reachable:!!(route&&worker&&workerCanReachDistrict(state,playerId,route.districtId,worker.id)),allocation});
}
export function claimPartnerContract(state,playerId,cardId,mode,allocation=null){
  const check=partnerContractPreview(state,playerId,cardId,mode,allocation);
  if(!check.ok)return check;
  const consumed=consumeMainAction(state,playerId,PARTNER_ROUTES[check.card.route].districtId);
  if(!consumed.ok)return consumed;
  return registerPartnerContract(state,playerId,check,mode,consumed.worker,grantOfficeCard);
}
// Commerce II uses the same public offer/requirements and occupies the same
// terminal, but does not choose, move, or spend an ordinary representative.
export function officePartnerContractPreview(state,playerId,cardId,mode,allocation=null){
  if(!canUseFreeAction(state,playerId)||!officeLeaderReady(state,playerId,'commerce',2))return {ok:false,reason:'office-leader-unavailable'};
  ensurePartnershipMarket(state);
  return partnershipOfferCheck(state,playerId,cardId,mode,{projectById,projectTypes,pinkRefillOptions,nodes:LOGISTICS_NODES,closed:f03CurrentPortIncident(state)?.portId,canAct:true,reachable:true,allocation});
}
export function officePartnerContractOptions(state,playerId){
  if(!canUseFreeAction(state,playerId)||!officeLeaderReady(state,playerId,'commerce',2))return [];
  return Object.keys(PARTNER_ROUTES).flatMap(route=>(state.partnershipMarket?.rows?.[route]||[]).flatMap(id=>['oneOff','permanent'].map(mode=>({route,id,mode,check:officePartnerContractPreview(state,playerId,id,mode)})).filter(o=>o.check.ok)));
}
export function officeClaimPartnerContract(state,playerId,cardId,mode,allocation=null){
  const check=officePartnerContractPreview(state,playerId,cardId,mode,allocation);
  if(!check.ok)return check;
  if(!spendOfficeLeader(state,playerId,'commerce',2))return {ok:false,reason:'office-leader-unavailable'};
  logEvent(state,state.players[playerId].name+': коммерческий отдел заключает договор через руководителя; представитель свободен.','accent');
  return registerPartnerContract(state,playerId,check,mode,null,grantOfficeCard);
}
export function reliefDonationPreview(state,p,id,amount=1){
 const e=partnershipCardById('T12').permanent.effect;
 if(partnerMode(state,p,'T12')!=='permanent')return {ok:false,reason:'not-active'};
 const con=state.constructions.find(c=>c.id===id&&c.playerId===p&&c.status==='complete'&&['clinic','std_clinic'].includes(c.projectId));
 if(!con)return {ok:false,reason:'fund-clinic'};
 if(!Number.isInteger(amount)||amount<1||amount>e.maxDonation)return {ok:false,reason:'fund-amount'};
 if(state.players[p].capital<amount)return {ok:false,reason:'capital'};
 if(!canTakeMainAction(state,p))return {ok:false,reason:'main-action-unavailable'};
 if(!workerCanReachDistrict(state,p,con.districtId))return {ok:false,reason:'worker-range'};
 if(actionSpaceOccupant(state,id)!=null)return {ok:false,reason:'occupied'};
 return {ok:true,con,max:Math.min(e.maxDonation,state.players[p].capital),balance:reliefFundBalance(state,p)};
}
export function donateReliefFund(state,p,id,amount){
 const check=reliefDonationPreview(state,p,id,amount);if(!check.ok)return check;
 const action=consumeMainAction(state,p,check.con.districtId);if(!action.ok)return action;
 occupyActionSpace(state,id,p,action.worker);
 const result=recordReliefDonation(state,p,amount,id,moveInfluence);
 return {...result,worker:action.worker};
}
export function usePartnerWood(state,playerId,allocation=null){
  if(!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  ensurePartnershipMarket(state);
  return activatePartnerWood(state,playerId,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,allocation);
}
export function choosePartnerCompletion(state,playerId,constructionId,claim){
  if(state.phase!=='development'||currentDeveloper(state)!==playerId)return {ok:false,reason:'turn'};
  return resolvePartnerCompletion(state,playerId,constructionId,claim);
}

/** Stage 2: reusable main-worker acquisition, no funds/global research effects yet. */
export function researchAcquisitionSources(state,playerId){
  const worker=activeWorker(state,playerId),canAct=canTakeMainAction(state,playerId);
  const civic={kind:'civic',constructionId:null,districtId:'civic',ownerId:null,
    occupantId:null,available:canAct&&!!worker&&workerCanReachDistrict(state,playerId,'civic',worker.id)};
  const buildings=(state.constructions||[])
    .filter(c=>c.status==='complete'&&projectById(c.projectId)?.researchAcquisitionSource)
    .map(c=>{
      const occupant=actionSpaceOccupant(state,c.id);
      return {kind:'building',constructionId:c.id,districtId:c.districtId,ownerId:c.playerId,
        occupantId:occupant,available:canAct&&!!worker&&occupant==null
          &&workerCanReachDistrict(state,playerId,c.districtId,worker.id)};
    });
  return [civic,...buildings];
}
export function acquireResearch(state,playerId,researchId,source={kind:'civic'}){
  const card=researchCardById(researchId);
  if(!card)return {ok:false,reason:'research-not-found'};
  if(!researchIsOpen(state,researchId))
    return {ok:false,reason:'research-unavailable'};
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
  if(!source||!['civic','building'].includes(source.kind))
    return {ok:false,reason:'invalid-research-source'};
  let point;
  if(source.kind==='civic'){
    if(source.constructionId!=null)return {ok:false,reason:'invalid-research-source'};
    point={kind:'civic',districtId:'civic'};
  }else{
    const construction=(state.constructions||[]).find(c=>c.id===source.constructionId);
    const project=construction&&projectById(construction.projectId);
    if(!construction||construction.status!=='complete'||!project?.researchAcquisitionSource)
      return {ok:false,reason:'invalid-research-source'};
    if(actionSpaceOccupant(state,construction.id)!=null)return {ok:false,reason:'occupied'};
    point={kind:'building',constructionId:construction.id,districtId:construction.districtId,
      ownerId:construction.playerId,ownerReward:project.researchVisitorOwnerReward||0,name:project.name};
  }
  const worker=activeWorker(state,playerId);
  if(!worker)return {ok:false,reason:'worker'};
  if(!workerCanReachDistrict(state,playerId,point.districtId,worker.id))
    return {ok:false,reason:'worker-range'};
  // All failure checks precede the irreversible main action.
  const consumed=consumeMainAction(state,playerId,point.districtId);
  if(!consumed.ok)return consumed;
  removeOpenResearch(state,researchId);
  ensureResearchState(state);
  Object.assign(state.research[researchId],{status:'held',holderId:playerId,fundedRound:null});
  let ownerReward=0;
  if(point.kind==='building'){
    ownerReward=occupyActionSpace(state,point.constructionId,playerId,consumed.worker);
    if(!usesE614(state)&&point.ownerId!==playerId){
      ownerReward=point.ownerReward;
      if(ownerReward)state.players[point.ownerId].capital+=ownerReward;
    }
  }
  logEvent(state,state.players[playerId].name+' получает исследование «'+card.name+'» через '+
    (point.kind==='civic'?'Civic Center':point.name)+'. До финансирования эффект отсутствует.'+
    (ownerReward&&!usesE614(state)?' Владелец получает $'+ownerReward+' из банка.':''),'good');
  return {ok:true,researchId,source:point.kind,constructionId:point.constructionId||null,
    holderId:playerId,ownerReward,worker:consumed.worker};
}


/**
 * One-shot on-funding research effects. P22: new immediate types register a
 * preparer here; ongoing/conditional effects attach to their own core hooks.
 * A preparer must validate every change before any sponsor payment is made.
 */
const RESEARCH_INSTANT_FUNDING_PREPARERS=Object.freeze({
  'land-revaluation-once':(state,effect)=>{
    const min=effect.minLandValue,max=effect.maxLandValue;
    if(!Number.isInteger(min)||!Number.isInteger(max)||min<0||max>6||min>max)
      return {ok:false,reason:'research-effect-invalid'};
    const changes=[],seen=new Set();
    for(const [ids,delta] of [
      [effect.poorGroundDistricts,effect.poorGroundDelta],
      [effect.stableGroundDistricts,effect.stableGroundDelta]
    ]){
      if(!Array.isArray(ids)||!Number.isInteger(delta))
        return {ok:false,reason:'research-effect-invalid'};
      for(const districtId of ids){
        const land=state.districts?.[districtId]?.landValue;
        if(typeof districtId!=='string'||seen.has(districtId)||!districtById(districtId)
          ||!Number.isInteger(land)||land<0||land>6)
          return {ok:false,reason:'research-effect-invalid',districtId};
        seen.add(districtId);
        changes.push({districtId,from:land,to:Math.max(min,Math.min(max,land+delta))});
      }
    }
    return {ok:true,landValueChanges:changes};
  },
  // R09 funds the survey AND remediation, not a recurrent tax or new
  // protection marker. Evaluate the authoritative bounded counters once.
  'fire-risk-remediation-once':(state,effect)=>{
    if(!boundedRiskEnabled(state)||!Number.isInteger(effect.minimumCurrentFireRisk)||
      effect.minimumCurrentFireRisk<1||effect.minimumCurrentFireRisk>10||effect.fireRiskDelta!==-1)
      return {ok:false,reason:'research-effect-invalid'};
    const changes=[];
    try{
      for(const district of DISTRICTS){
        const {fire}=readDistrictRiskCounters(state,district.id);
        if(fire>=effect.minimumCurrentFireRisk)
          changes.push({districtId:district.id,from:fire,to:fire+effect.fireRiskDelta});
      }
    }catch{return {ok:false,reason:'research-effect-invalid'};}
    return {ok:true,landValueChanges:[],fireRiskChanges:changes};
  }
});
function previewResearchInstantFundingEffect(state,card){
  const prepare=RESEARCH_INSTANT_FUNDING_PREPARERS[card.effect?.type];
  return prepare?prepare(state,card.effect):{ok:true,landValueChanges:[]};
}

/**
 * Stage 3 funding is a separate free action, not another worker placement.
 * Global research effects are attached in later stages before the UI can
 * expose this transaction to real players.
 */
export function researchFundingPreview(state,playerId,researchId){
  return previewResearchFunding(state,playerId,researchId);
}
function previewResearchFunding(state,playerId,researchId,{office=false,sponsored=false,donate=false}={}){
  const card=researchCardById(researchId);
  if(!card)return {ok:false,reason:'research-not-found'};
  const player=state.players?.[playerId];
  if(!player)return {ok:false,reason:'invalid-player'};
  const entry=researchCardState(state,researchId);
  if(entry?.status==='funded')return {ok:false,reason:'already-funded'};
  if(office?!researchIsOpen(state,researchId):entry?.status!=='held'||entry.holderId!==playerId)
    return {ok:false,reason:office?'research-unavailable':'not-research-holder'};
  if(!canUseFreeAction(state,playerId))return {ok:false,reason:'free-action-unavailable'};
  const requirement=card.requirement?.completedCitywide;
  if(requirement){
    const projectIds=requirement.projectIds||
      STANDARD_SERVICE_FAMILIES[requirement.serviceFamily]||[];
    const count=(state.constructions||[]).filter(c=>c.status==='complete'
      &&projectIds.includes(c.projectId)).length;
    if(count<requirement.count)return {ok:false,reason:'research-prerequisite',
      serviceFamily:requirement.serviceFamily,required:requirement.count,completed:count};
  }
  const cost=sponsored?0:card.fundingCost;
  if(player.capital<cost)return {ok:false,reason:'capital',
    cost,available:player.capital};
  const expedition=expeditionDonationPreview(state,playerId,cost);
  if(donate&&!expedition?.affordable)return {ok:false,reason:expedition?'capital':'expedition-unavailable'};
  const instant=previewResearchInstantFundingEffect(state,card);
  if(!instant.ok)return instant;
  return {ok:true,cost,expedition,donate:!!donate,reward:{...card.sponsorReward},
    effectType:card.effect?.type||null,landValueChanges:instant.landValueChanges,fireRiskChanges:instant.fireRiskChanges||[]};
}

export function fundResearch(state,playerId,researchId,{rng=Math.random,donate=false}={}){
  const preview=previewResearchFunding(state,playerId,researchId,{donate});
  if(!preview.ok)return preview;
  return applyResearchFunding(state,playerId,researchId,preview,{rng});
}
function applyResearchFunding(state,playerId,researchId,preview,{rng=Math.random,office=false,sponsored=false}={}){
  // Prepare R05 before charging; other research never touches supply RNG.
  const player=state.players[playerId],card=researchCardById(researchId);
  const forecast=card.effect?.type==='reveal-next-year-logistics-supply'&&state.round<MAX_ROUNDS
    ?{round:state.round+1,supply:generateLogisticsSupply({rng})}:null;
  player.capital-=preview.cost;
  player.prestige+=(card.sponsorReward?.vp||0);
  const influence=moveInfluence(state,playerId,card.sponsorReward?.influence||0);
  ensureResearchState(state);
  const stations=boundedRiskEnabled(state)&&card.effect?.type==='citywide-firehouse-upgrade'
    ?(state.constructions||[]).filter(c=>c.status==='complete'&&fireServiceProtection(state,c.projectId)>0)
      .map(c=>({construction:c,protection:fireServiceProtection(state,c.projectId)})):[];
  Object.assign(state.research[researchId],
    {status:'funded',holderId:playerId,fundedRound:state.round});
  grantOfficeCard(state,playerId,{id:'research:'+researchId,types:['research'],name:card.name});
  for(const {construction,protection} of stations){
    const delta=protection-fireServiceProtection(state,construction.projectId);
    if(delta)applyRiskEffect(state,construction.districtId,{fire:delta});
  }
  if(card.effect?.type==='reveal-next-year-logistics-supply')
    state.researchLogisticsForecast=forecast;
  // Every affected district was checked before payment. The canonical land
  // setter preserves the same 0..6 bounds used by construction pricing.
  for(const change of preview.landValueChanges)setLandValue(state,change.districtId,change.to);
  for(const change of preview.fireRiskChanges)applyRiskEffect(state,change.districtId,{fire:change.to-change.from});
  logEvent(state,player.name+' финансирует исследование «'+card.name+'»'+(office?' через финансовый отдел':'')+(sponsored?' за счёт спонсора (стоимость $'+card.fundingCost+')':' за $'+preview.cost)+
    ': +'+(card.sponsorReward?.vp||0)+' VP, +'+(card.sponsorReward?.influence||0)+
    ' шаг(а) Influence.'+(preview.landValueChanges.length
      ?' Land Value изменён в '+preview.landValueChanges.length+' районах.':'') +
    (card.effect?.type==='fire-risk-remediation-once'?' П снижена на 1: '+(preview.fireRiskChanges.map(c=>districtById(c.districtId).name+' '+c.from+'→'+c.to).join(', ')||'нет районов с П ≥ '+card.effect.minimumCurrentFireRisk)+'.':'') ,'good');
  const expedition=settleExpeditionDonation(state,playerId,researchId,preview.expedition,preview.donate,moveInfluence);
  return {ok:true,researchId,playerId,cost:preview.cost,expedition,
    vp:card.sponsorReward?.vp||0,influence,
    fundedRound:state.round,effectType:card.effect?.type||null,
    landValueChanges:preview.landValueChanges,fireRiskChanges:preview.fireRiskChanges};
}

// Finance II/III: acquire and fund one currently open card atomically. No
// representative, no intermediary capital grant and no bypass of prerequisites.
function officeResearchPreview(state,playerId,researchId,level,donate=false){
  if(![2,3].includes(level)||!canUseFreeAction(state,playerId)||!officeLeaderReady(state,playerId,'finance',level))
    return {ok:false,reason:'office-leader-unavailable'};
  return previewResearchFunding(state,playerId,researchId,{office:true,sponsored:level===3,donate});
}
export function officeResearchOptions(state,playerId,level){
  return RESEARCH_CARDS.flatMap(card=>{
    const preview=officeResearchPreview(state,playerId,card.id,level);if(!preview.ok)return [];
    return [{id:card.id,name:card.name,cost:preview.cost,printedCost:card.fundingCost,reward:preview.reward,expedition:preview.expedition,effectText:card.effectText,fireRiskChanges:preview.fireRiskChanges}];
  });
}
export function officeFundResearch(state,playerId,researchId,level,{rng=Math.random,donate=false}={}){
  const preview=officeResearchPreview(state,playerId,researchId,level,donate);if(!preview.ok)return preview;
  if(!spendOfficeLeader(state,playerId,'finance',level))return {ok:false,reason:'office-leader-unavailable'};
  removeOpenResearch(state,researchId);
  return applyResearchFunding(state,playerId,researchId,preview,{rng,office:true,sponsored:level===3});
}

// Successful representative visit, not merely entering a district or
// consuming an action remotely. A visitor never pays this general bonus.
function rewardBuildingVisit(state,constructionId,playerId){
  if(!usesE614(state))return 0;
  const building=(state.constructions||[]).find(c=>c.id===constructionId&&c.status==='complete');
  if(!building||building.playerId===playerId||!state.players[building.playerId])return 0;
  const owner=state.players[building.playerId];
  owner.capital+=1;
  logEvent(state,owner.name+' получает $1 из банка за посещение «'+projectById(building.projectId).name+'» чужим представителем.','good');
  return 1;
}

// Ordinary visits occupy the shared space and trigger the same general rule.
// Annual occupancy prevents paying twice for one successful use, including
// after reload. E6.14 also records the actual representative for presentation.
function occupyActionSpace(state,constructionId,playerId,worker){
  const firstUse=actionSpaceOccupant(state,constructionId)==null;
  state.actionSpaceOccupancy=state.actionSpaceOccupancy||{};
  state.actionSpaceOccupancy[constructionId]=playerId;
  if(state.physicalLayout===E614_LAYOUT_ID){
    state.actionSpaceWorkerIds=state.actionSpaceWorkerIds||{};
    state.actionSpaceWorkerIds[constructionId]=worker.id;
  }
  return firstUse?rewardBuildingVisit(state,constructionId,playerId):0;
}
function clearActionSpaces(state){
  state.actionSpaceOccupancy={};
  if(state.physicalLayout===E614_LAYOUT_ID)state.actionSpaceWorkerIds={};
}
export function actionSpaceOccupant(state,constructionId){
  const value=state.actionSpaceOccupancy?.[constructionId];
  return value==null?null:value;
}
export function openingPrice(marketCard){const p=projectById(marketCard.id);return Math.max(1,p.open-(marketCard.discount||0));}
export function emptyMarketCard(card){
  const data=typeof card==='string'?{uid:`legacy-${card}`,id:card}:card;
  return {uid:data.uid,id:data.id,age:0,discount:0,claims:[],bids:{},result:null,sold:false};
}
export function createProjectCardPool({rng=Math.random}={}){
  const cards=[];let serial=1;
  // All new and existing market projects share the same shuffle. Keeping the
  // campus out of the opening market/draft would make it nearly impossible
  // to see in a six-year playtest; do not put it into fixed late-deck slots.
  for(let copy=0;copy<PROJECT_COPIES;copy++)for(const project of PROJECTS)
    cards.push({uid:`PC${serial++}`,id:project.id});
  return shuffle(cards,rng);
}
export function currentDraftPlayer(state){return state.phase==='draft'?state.starterDraftPlayer:null;}
export function toggleStarterDraftCard(state,uid){
  if(state.phase!=='draft'||!state.draftRevealed)return {ok:false,reason:'draft-hidden'};
  const pid=currentDraftPlayer(state),hand=state.starterDraftHands?.[pid]||[];
  if(!hand.some(card=>card.uid===uid))return {ok:false,reason:'not-in-hand'};
  state.draftSelection=state.draftSelection||[];
  if(state.draftSelection.includes(uid)){state.draftSelection=state.draftSelection.filter(x=>x!==uid);return {ok:true,selected:false,count:state.draftSelection.length};}
  if(state.draftSelection.length>=STARTER_KEEP)return {ok:false,reason:'keep-limit'};
  state.draftSelection.push(uid);return {ok:true,selected:true,count:state.draftSelection.length};
}
export function revealStarterDraft(state){if(state.phase!=='draft')return {ok:false,reason:'wrong-phase'};state.draftRevealed=true;return {ok:true,player:state.starterDraftPlayer};}
export function confirmStarterDraft(state){
  if(state.phase!=='draft'||!state.draftRevealed)return {ok:false,reason:'draft-hidden'};
  const pid=currentDraftPlayer(state),player=state.players[pid],hand=state.starterDraftHands?.[pid]||[],selected=state.draftSelection||[];
  if(selected.length!==STARTER_KEEP)return {ok:false,reason:'keep-count',required:STARTER_KEEP};
  const kept=hand.filter(card=>selected.includes(card.uid));
  if(kept.length!==STARTER_KEEP)return {ok:false,reason:'invalid-selection'};
  if(player.portfolio.length+kept.length>HAND_LIMIT)return {ok:false,reason:'hand-limit'};
  const discarded=hand.filter(card=>!selected.includes(card.uid));
  player.portfolio.push(...kept.map(card=>card.id));
  state.starterDiscards=state.starterDiscards||[];state.starterDiscards.push(...discarded);state.starterDraftHands[pid]=[];
  logEvent(state,`${player.name} завершает стартовый драфт: оставляет ${STARTER_KEEP} проекта, сбрасывает ${discarded.length}.`,'good');
  state.draftSelection=[];state.draftRevealed=false;
  if(pid>=state.players.length-1){state.phase='declare';state.starterDraftPlayer=null;state.declarationIndex=0;state.goalSessionClaims=[];logEvent(state,'Стартовый драфт завершён. Начинается City Hall Session: можно взять до 1 городской цели и заявить проект.','accent');return {ok:true,complete:true,nextPlayer:null};}
  state.starterDraftPlayer=pid+1;return {ok:true,complete:false,nextPlayer:state.starterDraftPlayer};
}


// C03 v2: corruption is a one-time, opt-in extra project from the EXISTING
// shuffled market deck. The entire offer window precedes ordinary City Hall
// declarations; neither bids nor regular project rights are changed.
export function createC03Offer(state){
  return {round:state.round,order:turnOrder(state),cursor:0,decisions:[],completed:false};
}
export function c03CurrentOffer(state){
  const c=state?.newsC03Offer;
  return activeNewspaper(state)?.id==='C03'&&state.newsLastResolvedRound!==state.round&&
    c?.round===state.round&&Array.isArray(c.order)&&c.order.length===state.players?.length?c:null;
}
export function c03OfferPlayer(state){
  const c=c03CurrentOffer(state);
  return c&&!c.completed&&state.phase==='declare'&&Number.isInteger(c.order[c.cursor])
    ?c.order[c.cursor]:null;
}
export function c03OfferOptions(state,playerId){
  const c=c03CurrentOffer(state),current=c03OfferPlayer(state);
  const p=state.players?.[playerId];
  if(!c)return {ok:false,reason:'not-current-c03'};
  if(!p)return {ok:false,reason:'player'};
  const waiting=state.phase==='draft'||state.phase==='bread-production';
  const inOrder=current===playerId,staff=playerWorkers(state,playerId).filter(w=>!w.jailed);
  const available=!!inOrder&&p.portfolio.length<HAND_LIMIT&&state.deck.length>0&&staff.length>0;
  return {ok:true,playerId,round:c.round,currentPlayerId:current,waiting,completed:c.completed,
    order:[...c.order],cursor:c.cursor,decisions:c.decisions.map(d=>({...d})),
    handSize:p.portfolio.length,handLimit:HAND_LIMIT,deckRemaining:state.deck.length,
    suspicion:suspicionLevel(state,playerId),availableWorkerIds:staff.map(w=>w.id),
    canAccept:available,canDecline:inOrder,
    blockReason:!inOrder?(waiting?'before-city-hall':c.completed?'completed':'not-your-turn'):
      p.portfolio.length>=HAND_LIMIT?'hand-limit':
      !state.deck.length?'empty-deck':!staff.length?'no-free-worker':null};
}
export function declineC03Offer(state,playerId){
  const c=c03CurrentOffer(state);
  if(!c||state.phase!=='declare')return {ok:false,reason:'not-current-c03'};
  if(c03OfferPlayer(state)!==playerId)return {ok:false,reason:'not-your-turn'};
  c.decisions.push({playerId,choice:'declined',round:state.round});
  c.cursor++;c.completed=c.cursor===c.order.length;
  logEvent(state,state.players[playerId].name+' отказывается от сомнительных разрешений C03. Подозрение и обычные права City Hall не изменились.','accent');
  return {ok:true,playerId,complete:c.completed};
}
export function acceptC03Offer(state,playerId,{arrestWorkerId=null}={}){
  const options=c03OfferOptions(state,playerId);
  if(!options.ok)return {ok:false,reason:options.reason};
  if(!options.canDecline)return {ok:false,reason:'not-your-turn'};
  if(!options.canAccept)return {ok:false,reason:options.blockReason};
  // resolveCriminalAction with the scoped c03 mode retains the same atomic
  // benefit → suspicion/possible arrest sequence, with no worker action spent.
  const r=resolveCriminalAction(state,playerId,{mode:'c03',arrestWorkerId,suspicionGain:1,
    perform:draft=>{
      const c=c03CurrentOffer(draft);
      if(!c||c03OfferPlayer(draft)!==playerId)return {ok:false,reason:'not-your-turn'};
      const p=draft.players[playerId];
      if(p.portfolio.length>=HAND_LIMIT)return {ok:false,reason:'hand-limit'};
      if(!draft.deck.length)return {ok:false,reason:'empty-deck'};
      const card=draft.deck.shift();
      if(!card||!PROJECTS.some(project=>project.id===card.id))return {ok:false,reason:'invalid-project-card'};
      p.portfolio.push(card.id);
      c.decisions.push({playerId,choice:'accepted',round:draft.round,uid:card.uid,projectId:card.id});
      c.cursor++;c.completed=c.cursor===c.order.length;
      logEvent(draft,p.name+' принимает сомнительное разрешение «'+projectById(card.id).name+
        '» (C03): карта из обычной колоды без денег и основного действия, +1 ★ или арест при ★★★.','bad');
      return {ok:true,projectId:card.id,uid:card.uid,complete:c.completed};
    }});
  return r.ok?{ok:true,playerId,projectId:r.effect.projectId,uid:r.effect.uid,
    complete:r.effect.complete,arrested:r.arrested,suspicionAfter:r.suspicionAfter,arrest:r.arrest}:r;
}
function resolveC03Newspaper(state,card){
  const c=state.newsC03Offer;
  const report={year:newsYear(state.round),round:state.round,cardId:'C03',title:card.title,
    category:card.category,entries:[],changes:{},serviceRecognition:[],emergency:{},
    c03:{order:Array.isArray(c?.order)?[...c.order]:[],decisions:Array.isArray(c?.decisions)?
      c.decisions.map(d=>({...d})):[],completed:!!c?.completed,
      legacyMissed:!c||c.round!==state.round}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  logEvent(state,'The San Francisco Call · '+report.year+' · C03: сомнительных разрешений принято '+
    report.c03.decisions.filter(d=>d.choice==='accepted').length+'. Дополнительных годовых штрафов нет.','accent');
  return {ok:true,report};
}

// Crime C1.1: company-wide suspicion, not a per-worker stat.
// State persists independently of annual fines and criminal reward cards.
export function normalizeSuspicion(value){
  if(!Number.isSafeInteger(value))return 0;
  return Math.max(0,Math.min(MAX_SUSPICION,value));
}
export function suspicionLevel(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return null;
  return normalizeSuspicion(state.players[playerId].suspicion);
}
export function setSuspicion(state,playerId,level){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  if(!Number.isSafeInteger(level))return {ok:false,reason:'suspicion-level'};
  const player=state.players[playerId],from=normalizeSuspicion(player.suspicion),to=normalizeSuspicion(level);
  player.suspicion=to;
  return {ok:true,playerId,from,to,change:to-from};
}
export function changeSuspicion(state,playerId,delta){
  if(!Number.isSafeInteger(delta))return {ok:false,reason:'suspicion-delta'};
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const from=suspicionLevel(state,playerId);
  // Clamp before adding to avoid unsafe numeric overflow for very large signed deltas.
  const to=delta>=0?Math.min(MAX_SUSPICION,from+Math.min(delta,MAX_SUSPICION)):Math.max(0,from+Math.max(delta,-MAX_SUSPICION));
  return setSuspicion(state,playerId,to);
}

// C1.3: a legal quick action resolved through the public police network.
// Used workers still retain their position and may make the contact; jailed workers cannot.
export function legalCaseOptions(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const p=state.players[playerId],level=suspicionLevel(state,playerId);
  const used=p.caseSettledRound===state.round;
  const active=canUseFreeAction(state,playerId);
  const policeWorkerIds=(p.workers||[])
    .filter(w=>!w.jailed&&districtAccess(state,w.districtId).police)
    .map(w=>w.id);
  const policeAccess=policeWorkerIds.length>0;
  const auditYear=!!state.newsCurrentIds?.includes('C04');
  const capitalCost=auditYear?7:4,influenceCost=auditYear?3:2;
  const influencePreview={...state,players:state.players.map(x=>({...x}))};
  const influenceMove=moveInfluence(influencePreview,playerId,-influenceCost);
  const influenceSteps=Math.abs(influenceMove.steps);
  const cash=active&&!used&&policeAccess&&level>0&&p.capital>=capitalCost;
  const influence=active&&!used&&policeAccess&&level>0&&influenceSteps===influenceCost;
  return {ok:true,playerId,level,used,active,policeAccess,policeWorkerIds,auditYear,
    cash,influence,influenceSteps,capitalCost,influenceCost};
}
export function settleLegalCase(state,playerId,payment){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  if(payment!=='cash'&&payment!=='influence')return {ok:false,reason:'payment'};
  const options=legalCaseOptions(state,playerId);
  if(!options.active)return {ok:false,reason:'not-active-player'};
  if(options.used)return {ok:false,reason:'already-used'};
  if(options.level===0)return {ok:false,reason:'no-suspicion'};
  if(!options.policeAccess)return {ok:false,reason:'no-police-access'};
  if(!options[payment])return {ok:false,reason:payment==='cash'?'capital':'influence'};
  const p=state.players[playerId],before=options.level;
  if(payment==='cash')p.capital-=options.capitalCost;
  else moveInfluence(state,playerId,-options.influenceCost);
  setSuspicion(state,playerId,before-1);
  p.caseSettledRound=state.round;
  logEvent(state,`${p.name} уладил дело через полицию: ${payment==='cash'?'−$'+options.capitalCost:'−'+options.influenceCost+' шага Influence'}, подозрение ${before}→${p.suspicion}.`,'accent');
  return {ok:true,playerId,payment,before,after:p.suspicion,
    cost:payment==='cash'?options.capitalCost:options.influenceCost,
    mainActionUsed:!!state.activationMainActionUsed};
}

// C1.3 integration contract for future APPROVED illegal actions.
// The callback resolves the already-designed benefit and costs on a *draft*
// state; only successful results commit. No criminal building is wired yet.
// This prevents failed actions from raising suspicion or arresting a worker.
export function resolveCriminalAction(state,playerId,{mode,workerId=null,arrestWorkerId=null,suspicionGain,perform}={}){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  if(mode!=='main'&&mode!=='free'&&mode!=='c03')return {ok:false,reason:'mode'};
  if(!Number.isSafeInteger(suspicionGain)||suspicionGain<1)return {ok:false,reason:'suspicion-gain'};
  if(typeof perform!=='function')return {ok:false,reason:'action'};
  if(mode==='main'&&!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
  if(mode==='free'&&!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  if(mode==='c03'&&c03OfferPlayer(state)!==playerId)return {ok:false,reason:'not-c03-offer-turn'};
  const staff=playerWorkers(state,playerId),uncaptured=staff.filter(w=>!w.jailed);
  if(!uncaptured.length)return {ok:false,reason:'no-free-worker'};
  const actor=mode==='main'?activeWorker(state,playerId):null;
  if(mode==='main'&&(!actor||!workerId||actor.id!==workerId))return {ok:false,reason:'acting-worker'};
  const prior=suspicionLevel(state,playerId),caught=prior===MAX_SUSPICION;
  const offenderId=caught?(mode==='main'?(arrestWorkerId||workerId):arrestWorkerId):null;
  if(caught&&!uncaptured.some(w=>w.id===offenderId))return {ok:false,reason:'arrest-worker'};
  const slotsBefore=JSON.stringify(state.developmentSlotsUsed);
  // State contains JSON-serializable game data only, as required by saves.
  const draft=structuredClone(state);
  let effect;
  try{effect=perform(draft);}catch{return {ok:false,reason:'action-error'};}
  if(!effect||effect.ok!==true)return {ok:false,reason:effect?.reason||'action-failed'};
  if(draft.round!==state.round||draft.phase!==state.phase||draft.developmentPlayer!==state.developmentPlayer
    ||suspicionLevel(draft,playerId)!==prior)return {ok:false,reason:'action-contract'};
  if(mode==='main'){
    const afterWorker=playerWorkers(draft,playerId).find(w=>w.id===workerId);
    if(!afterWorker?.used||!draft.activationMainActionUsed||state.activationMainActionUsed
      ||JSON.stringify(draft.developmentSlotsUsed)!==slotsBefore)return {ok:false,reason:'main-action-required'};
  }else if(draft.activationMainActionUsed!==state.activationMainActionUsed
    ||JSON.stringify(draft.developmentSlotsUsed)!==slotsBefore)return {ok:false,reason:'free-action-contract'};
  let arrest=null;
  if(caught){
    arrest=arrestWorkerWithSanctions(draft,playerId,offenderId);
    if(!arrest.ok)return {ok:false,reason:'arrest-failed'};
  }else changeSuspicion(draft,playerId,suspicionGain);
  // Apply only after benefit, suspicion and any resulting arrest all succeed.
  Object.assign(state,draft);
  return {ok:true,playerId,mode,suspicionBefore:prior,suspicionAfter:suspicionLevel(state,playerId),
    gainedSuspicion:!caught,arrested:caught,workerId:offenderId,effect,arrest};
}

export function createInitialState({rng=Math.random,boundedDistrictRisks=false,physicalLayout=null}={}){
  const pool=createProjectCardPool({rng});
  const market=pool.splice(0,5).map(emptyMarketCard);
  const starterDraftHands=[
    pool.splice(0,STARTER_DRAFT_SIZE),
    pool.splice(0,STARTER_DRAFT_SIZE),
    pool.splice(0,STARTER_DRAFT_SIZE)
  ];
  // Keep Phase I project market/draft seed stable for existing QA scenarios.
  const newsDeck=shuffle(NEWS_CARDS.map(c=>c.id),rng);
  const newsCurrentIds=[newsDeck.shift()];
  const influencePositions=shuffle(INFLUENCE_START_POSITIONS,rng);
  const players=PLAYER_NAMES.map((name,id)=>({id,name,key:PLAYER_KEYS[id],capital:START_CAPITAL,influence:influencePositions[id],prestige:0,suspicion:0,caseSettledRound:null,workers:createWorkers(id),workersLeft:WORKERS_PER_PLAYER,portfolio:[],loans:[],bureauContracts:0,goals:[],goalTakenRound:null,fireIncomePenalty:0,breadIncomePenalty:0,advertisingIncomeBonus:0}));
  const yearTurnOrder=players.map(p=>p.id).sort((a,b)=>players[b].influence-players[a].influence);
  const goalSetup=createCityGoalPool({rng});
  const initialF02Incident=newsCurrentIds[0]==='F02'?createF02Incident(1,rng):null;
  const initialH01Incident=newsCurrentIds[0]==='H01'?createH01Incident(1,rng):null;
  const initialH02Incident=newsCurrentIds[0]==='H02'?createH02Incident(1,rng):null;
  const initialC01Incident=newsCurrentIds[0]==='C01'?createC01Incident(1,rng):null;
  const state={
    version:'0.44',
    baseRoundIncome:BASE_ROUND_INCOME,
    industrialExpansionV1:true,
    housingSchoolExpansionV1:true,
    monoTradeExpansionV1:true,
    fireSafetyExpansionV1:true,
    boardingExpansionV1:true,
    pressAndWorkersExpansionV1:true,
    criminalTradeV1:true,
    // New games already include brewery cards in the original pool; do not
    // append them as a legacy expansion on save reload (critical for empty decks).
    breweryTradeV1:true,
    grandCitySquareExpansionV1:true,
    advertisingAgencyExpansionV1:true,
    residentialQuarterExpansionV1:true,
    polytechnicCampusExpansionV1:true,
    chineseHerbalPharmacyExpansionV1:true,
    herbalPrivatePracticeSnapshotV1:true,
    // Fresh pools already contain both Bakery and Orphanage; prevent legacy
    // mixed-project migration from refilling a legitimately exhausted deck.
    residentialMixedV1:true,
    steamBakeryExpansionV1:true,
    pendingBreadProduction:[],
    pendingBakeryRewards:[],
    breadSpoilageSettledRound:0,
    pendingWorkforceLinks:[],
    pendingPressCampaigns:[],
    pressCampaignQueuedRound:0,
    pendingSailorRecruitments:[],
    round:1,
    newsDeck,
    newsCurrentIds,
    marketExtendedForSixYears:true,
    newsArchive:[],
    newsEmergency:{},
    newsF01Notice:null,
    newsF02Incident:initialF02Incident,
    newsH01Incident:initialH01Incident,
    newsH02Incident:initialH02Incident,
    newsC01Incident:initialC01Incident,
    newsC02Incident:null,
    newsC03Offer:null,
    newsE01Contracts:newsCurrentIds[0]==='E01'?{round:1,claims:[]}:null,
    newsE02TradeWeek:newsCurrentIds[0]==='E02'?{round:1,events:[]}:null,
    newsE03Aid:newsCurrentIds[0]==='E03'?{round:1,claims:[]}:null,
    newsE04Strike:newsCurrentIds[0]==='E04'?{round:1,resolution:null,marineDeliveries:0,surchargePaid:0}:null,
    newsE06Relief:newsCurrentIds[0]==='E06'?{round:1,choices:[]}:null,
    newsF03Incident:null,
    newsH03SupplyRound:newsCurrentIds[0]==='H03'?1:null,
    newsH04Donations:newsCurrentIds[0]==='H04'?{round:1,donations:[]}:null,
    newsF04Notices:null,
    newsLastResolvedRound:0,
    firstPlayer:yearTurnOrder[0],
    yearTurnOrder,
    phase:'draft',
    view:'hall',
    declarationIndex:0,
    players,
    // Stage 1: canonical data-only research state. No acquisition or effects yet.
    research:createResearchState(),
    researchLogisticsForecast:null,
    researchLogisticsArrival:null,
    market,
    projectMarketRefreshedRound:0,
    lastProjectTenderResults:null,
    deck:pool,
    expired:[],
    goalMarket:goalSetup.market,
    goalDeck:goalSetup.deck,
    goalDiscard:goalSetup.discard,
    goalSessionClaims:[],
    lastGoalReports:[],
    starterDraftHands,
    starterDiscards:[],
    starterDraftPlayer:0,
    draftSelection:[],
    draftRevealed:false,
    bidQueue:[],
    bidCursor:0,
    selectedMarketUid:market[0]?.uid||null,
    selectedProjectId:market[0]?.id||null,
    selectedDistrictId:'civic',
    pendingConstruction:null,
    pendingReinforcements:[],
    constructions:[],
    nextConstructionId:1,
    nextLoanId:1,
    developmentPlayer:null,
    yearTransition:null,
    crimeAssessment:null,
    crimeAssessedRound:0,
    finalPrisonPenaltyApplied:false,
    developmentComplete:false,
    developmentSlotsUsed:players.map(()=>0),
    activationMainActionUsed:false,
    activeWorkerId:null,
    pendingWorkerAction:null,
    procurementRemaining:0,
    procurementSource:null,
    actionSpaceOccupancy:{},
    hallOfJusticeExpansionV1:true,
    bureauOwnerRewarded:{},
    districts:Object.fromEntries(DISTRICTS.map(d=>[d.id,{landValue:d.landValue,sites:d.sites,roadAccess:d.buildable!==false}])),
    logisticsSupply:generateLogisticsSupply({rng,h03:newsCurrentIds[0]==='H03'}),
    haulersUsed:[],
    log:[{msg:'Началась тестовая партия v0.44 City Hall Goals. В City Hall каждый игрок может взять до 1 городской цели; выполненные цели отчитываются в начале следующего года.','cls':'accent'}],
    finished:false
  };
  if(boundedDistrictRisks)enableBoundedDistrictRisks(state);
  if(physicalLayout!==null){
    if(physicalLayout!==E614_LAYOUT_ID)throw Error('Unknown physical layout');
    initializeE614Layout(state);
  }
  // Materials are generated at their original point in setup; only then
  // is the affected port determined and its real cargo redistributed.
  if(newsCurrentIds[0]==='F03')applyF03PortFire(state,{rng});
  if(newsCurrentIds[0]==='C02')applyC02Theft(state,{rng});
  if(newsCurrentIds[0]==='F04')state.newsF04Notices=createF04Notices(state);
  if(newsCurrentIds[0]==='C03')state.newsC03Offer=createC03Offer(state);
  // The yearly research row is dealt only after the original setup RNG.
  ensureResearchMarket(state,{rng});
  ensurePartnershipMarket(state);
  logEvent(state,'Исследования: открыто на год '+researchOpenIds(state).length+'.','accent');
  return state;
}

export function logEvent(state,msg,cls=''){state.log.push({msg,cls});}


function completedPlayerConstructions(state,playerId){
  return (state.constructions||[]).filter(c=>c.playerId===playerId&&c.status==='complete');
}
function combinations(items,count){
  const out=[];
  const walk=(start,pick)=>{
    if(pick.length===count){out.push([...pick]);return;}
    for(let i=start;i<=items.length-(count-pick.length);i++){pick.push(items[i]);walk(i+1,pick);pick.pop();}
  };
  walk(0,[]);return out;
}
function constructionHasType(c,type){return projectTypes(c.projectId).includes(type);}
function goalCandidateSets(state,playerId,goalId){
  const built=completedPlayerConstructions(state,playerId),sets=[];
  const local=districtGoalSpec(goalId);
  if(local)return combinations(built.filter(c=>districtGoalMatchesProject(local,c.districtId,c.projectId)),local.count).filter(set=>(!local.distinctDistricts||new Set(set.map(c=>c.districtId)).size===local.count)&&(!local.requiredTypes||districtGoalTypeMatches(set,local.requiredTypes)===local.requiredTypes.length));
  if(goalId==='C01'){
    const west=new Set(['outerrichmond','innerrichmond','sunset','innersunset']);
    for(const pair of combinations(built.filter(c=>west.has(c.districtId)&&constructionHasType(c,'Жилое')),2)){
      if(pair[0].districtId!==pair[1].districtId)sets.push(pair);
    }
  }else if(goalId==='C02'){
    const districts=new Set(['financial','civic','soma']);
    sets.push(...combinations(built.filter(c=>districts.has(c.districtId)&&constructionHasType(c,'Бизнес')),2));
  }else if(goalId==='C03'){
    for(const district of DISTRICTS.filter(d=>d.port||d.rail)){
      const here=built.filter(c=>c.districtId===district.id);
      for(const a of here.filter(c=>constructionHasType(c,'Промышленное'))){
        for(const b of here.filter(c=>c.id!==a.id&&constructionHasType(c,'Торговое')))sets.push([a,b]);
      }
    }
  }else if(goalId==='C04'){
    const civic=built.filter(c=>constructionHasType(c,'Общественное'));
    for(const pair of combinations(civic,2)){
      if(pair[0].districtId!==pair[1].districtId&&pair[0].projectId!==pair[1].projectId)sets.push(pair);
    }
  }else if(goalId===CAPITAL_GOAL_ID){
    sets.push(...combinations(built.filter(c=>isCapitalGoalProject(c.projectId)),2));
  }else if(goalId===COASTAL_GOAL_ID){
    for(const trio of combinations(built.filter(c=>COASTAL_GOAL_DISTRICTS.includes(c.districtId)),3)){
      if(new Set(trio.map(c=>c.districtId)).size===3)sets.push(trio);
    }
  }else if(goalId==='C05'){
    const here=built.filter(c=>c.districtId==='missionbay');
    for(const trio of combinations(here,3)){
      const types=new Set(trio.flatMap(c=>projectTypes(c.projectId)));
      if(types.size>=2)sets.push(trio);
    }
  }
  return sets;
}
export function cityGoalEvaluation(state,playerId,goalEntryOrId){
  const goalId=typeof goalEntryOrId==='string'?goalEntryOrId:goalEntryOrId?.id;
  // Buildings completed before taking a City Hall goal count normally.
  // No retroactive registration, additional payments or special markers.
  const candidates=goalCandidateSets(state,playerId,goalId);
  const best=candidates[0]||null;
  return {complete:!!best,constructionIds:best?best.map(c=>c.id):[],
    progress:cityGoalProgress(state,playerId,goalId)};
}
export function cityGoalProgress(state,playerId,goalId){
  const built=completedPlayerConstructions(state,playerId);
  const local=districtGoalSpec(goalId);
  if(local){const matched=built.filter(c=>districtGoalMatchesProject(local,c.districtId,c.projectId));return Math.min(local.count,local.requiredTypes?districtGoalTypeMatches(matched,local.requiredTypes):local.distinctDistricts?new Set(matched.map(c=>c.districtId)).size:matched.length);}
  if(goalId==='C01'){
    const west=new Set(['outerrichmond','innerrichmond','sunset','innersunset']);
    return Math.min(2,new Set(built.filter(c=>west.has(c.districtId)&&constructionHasType(c,'Жилое')).map(c=>c.districtId)).size);
  }
  if(goalId==='C02')return Math.min(2,built.filter(c=>['financial','civic','soma'].includes(c.districtId)&&constructionHasType(c,'Бизнес')).length);
  if(goalId==='C03')return goalCandidateSets(state,playerId,goalId).length?2:Math.min(1,built.filter(c=>constructionHasType(c,'Промышленное')||constructionHasType(c,'Торговое')).length);
  if(goalId==='C04'){
    const civic=built.filter(c=>constructionHasType(c,'Общественное'));
    return goalCandidateSets(state,playerId,goalId).length?2:Math.min(1,civic.length);
  }
  if(goalId===CAPITAL_GOAL_ID)return Math.min(2,built.filter(c=>isCapitalGoalProject(c.projectId)).length);
  if(goalId===COASTAL_GOAL_ID)return Math.min(3,new Set(built.filter(c=>COASTAL_GOAL_DISTRICTS.includes(c.districtId)).map(c=>c.districtId)).size);
  if(goalId==='C05')return Math.min(3,built.filter(c=>c.districtId==='missionbay').length);
  return 0;
}
export function cityGoalTarget(goalId){return districtGoalSpec(goalId)?.count??(['C05',COASTAL_GOAL_ID].includes(goalId)?3:2);}

/**
 * R06: city-goal advance is a property of the specific goal contract.
 * The research registry supplies the terms, and only active contracts count
 * against the player's limit. No global goal-debt ledger or extra worker step.
 */
function cityGoalAdvanceTerms(){
  const card=RESEARCH_CARDS.find(c=>c.effect?.type==='city-goal-advance-option');
  const e=card?.effect;
  if(!e||e.grantTiming!=='when-taking-new-city-goal'
    ||e.extraWorkerActionRequiredForAdvance!==false
    ||![e.advanceAmount,e.onSuccessMoneyRewardReduction,e.onFailureAdditionalVpPenalty,
      e.maxActiveAdvancedGoalsPerPlayer].every(n=>Number.isSafeInteger(n)&&n>0))
    return null;
  return {researchId:card.id,advanceAmount:e.advanceAmount,
    successReduction:e.onSuccessMoneyRewardReduction,
    failureVpPenalty:e.onFailureAdditionalVpPenalty,
    maxActive:e.maxActiveAdvancedGoalsPerPlayer};
}
// Settling an existing promise must not depend on research still being funded
// in a legacy or test save; only creating a NEW advance does.
function cityGoalAdvanceForEntry(entry){
  const terms=cityGoalAdvanceTerms();
  return terms&&entry?.advanceAmount===terms.advanceAmount?terms:null;
}
/** Pure preview for the future City Hall UI. */
export function cityGoalAdvanceOptions(state,playerId){
  if(!Number.isInteger(playerId)||!state.players?.[playerId])
    return {ok:false,reason:'invalid-player'};
  const terms=cityGoalAdvanceTerms();
  if(!terms)return {ok:false,reason:'advance-terms'};
  const player=state.players[playerId];
  const active=(player.goals||[]).filter(entry=>
    entry.status==='active'&&!!cityGoalAdvanceForEntry(entry)).length;
  const funded=researchCardState(state,terms.researchId)?.status==='funded';
  const turn=state.phase==='declare'&&currentDeclarer(state)===playerId;
  const available=funded&&active<terms.maxActive&&turn&&player.goalTakenRound!==state.round;
  const reason=!funded?'research-not-funded'
    :active>=terms.maxActive?'advance-limit'
    :!turn?'not-city-hall-turn'
    :player.goalTakenRound===state.round?'already-taken':null;
  return {ok:true,available,reason,researchId:terms.researchId,
    amount:terms.advanceAmount,successReduction:terms.successReduction,
    failureVpPenalty:terms.failureVpPenalty,active,maxActive:terms.maxActive};
}

export function claimCityGoal(state,slot,{takeAdvance=false}={}){
  if(state.phase!=='declare')return {ok:false,reason:'wrong-phase'};
  const pid=currentDeclarer(state);if(pid==null)return {ok:false,reason:'no-declarer'};
  return takeCityGoalForPlayer(state,pid,slot,{takeAdvance});
}
function takeCityGoalForPlayer(state,pid,slot,{takeAdvance=false,office=false}={}){
  const player=state.players[pid];
  if(player.goalTakenRound===state.round)return {ok:false,reason:'already-taken'};
  const card=state.goalMarket?.[slot];if(!card)return {ok:false,reason:'empty-slot'};
  const goal=cityGoalById(card.id);if(!goal)return {ok:false,reason:'goal'};
  let amount=0;
  if(takeAdvance){
    // Validate the optional cash advance BEFORE consuming the goal card.
    const option=cityGoalAdvanceOptions(state,pid);
    if(!option.ok||!option.available)return {ok:false,reason:option.reason||'advance-unavailable'};
    if((goal.reward?.capital||0)<option.successReduction)
      return {ok:false,reason:'advance-exceeds-reward'};
    amount=option.amount;
  }
  player.goals=player.goals||[];
  const entry={uid:card.uid,id:card.id,status:'active',acquiredRound:state.round};
  if(amount)entry.advanceAmount=amount;
  player.goals.push(entry);
  if(amount)player.capital+=amount;
  player.goalTakenRound=state.round;
  state.goalMarket[slot]=null;
  if(!office){
    state.goalSessionClaims=state.goalSessionClaims||[];
    state.goalSessionClaims.push({playerId:pid,uid:card.uid,id:card.id});
  }
  logEvent(state,`${player.name} принимает городскую цель «${goal.name}»`+
    (amount?` и получает аванс $${amount} по R06`:'')+
    (office?' через секретариат.':'. Отчёт возможен только в следующей City Hall Session.'),'accent');
  return {ok:true,playerId:pid,goalId:card.id,advanceAmount:amount};
}

function reportOneCityGoal(state,player,entry,{early=false}={}){
  if(entry?.status!=='active'||(!early&&entry.acquiredRound>=state.round))return null;
  const goal=cityGoalById(entry.id),evaluation=cityGoalEvaluation(state,player.id,entry);
  if(!goal||!evaluation.complete)return null;
  const advance=cityGoalAdvanceForEntry(entry);
  const withheld=advance?advance.successReduction:0;
  const paid=Math.max(0,(goal.reward.capital||0)-withheld);
  player.capital+=paid;
  player.prestige=(player.prestige||0)+(goal.reward.prestige||0);
  let influenceMove=null;
  if(goal.reward.influence)influenceMove=moveInfluence(state,player.id,goal.reward.influence);
  entry.status='completed';entry.reportedRound=state.round;entry.matchedConstructionIds=evaluation.constructionIds;
  // Duplicate prototype goals pay normally, but grant only one document per distinct goal.
  grantOfficeCard(state,player.id,{id:'goal:'+entry.id,types:['goal'],name:goal.name});
  // Clear legacy metadata after reporting; old buildings are ordinary valid matches.
  delete entry.retroactiveCount;
  delete entry.preExistingConstructionIds;
  logEvent(state,`${player.name} отчитывает цель «${goal.name}»${early?' досрочно через секретариат':''}: +$${paid}`+
    (advance?` (аванс $${entry.advanceAmount} получен ранее)`:'')+
    `, +${goal.reward.prestige} VP${goal.reward.influence?`, +${goal.reward.influence} Influence`:''}.`,'good');
  return {playerId:player.id,goalId:goal.id,capital:paid,prestige:goal.reward.prestige,
    influence:goal.reward.influence||0,influenceMove,
    advanceAmount:advance?entry.advanceAmount:0,withheld};
}
export function reportCompletedCityGoals(state){
  const reports=[];
  for(const player of state.players)for(const entry of player.goals||[]){
    const report=reportOneCityGoal(state,player,entry);if(report)reports.push(report);
  }
  state.lastGoalReports=reports;
  return reports;
}
// Secretariat II settles the exact selected active completed promise;
// ordinary reward, R06 withholding and unique office document are shared.
export function officeGoalReportOptions(state,playerId){
  if(!canUseFreeAction(state,playerId)||!officeLeaderReady(state,playerId,'secretariat',2))return [];
  return (state.players[playerId].goals||[]).flatMap(entry=>{
    if(entry.status!=='active'||!cityGoalEvaluation(state,playerId,entry).complete)return [];
    const goal=cityGoalById(entry.id),advance=cityGoalAdvanceForEntry(entry);
    return [{uid:entry.uid,id:entry.id,name:goal.name,capital:Math.max(0,goal.reward.capital-(advance?advance.successReduction:0)),prestige:goal.reward.prestige,influence:goal.reward.influence||0}];
  });
}
export function officeReportGoal(state,playerId,uid){
  if(!officeGoalReportOptions(state,playerId).some(x=>x.uid===uid))return {ok:false,reason:'office-goal-report'};
  const player=state.players[playerId],entry=player.goals.find(x=>x.uid===uid&&x.status==='active');
  if(!spendOfficeLeader(state,playerId,'secretariat',2))return {ok:false,reason:'office-leader-unavailable'};
  return {ok:true,report:reportOneCityGoal(state,player,entry,{early:true})};
}
export function officeGoalClaimOptions(state,playerId){
  if(!canUseFreeAction(state,playerId)||!officeLeaderReady(state,playerId,'secretariat',3)||state.players[playerId].goalTakenRound===state.round)return [];
  return (state.goalMarket||[]).flatMap((card,slot)=>{
    if(!card)return [];
    const goal=cityGoalById(card.id);if(!goal)return [];
    const ev=cityGoalEvaluation(state,playerId,card.id);
    return [{uid:card.uid,id:card.id,slot,name:goal.name,requirement:goal.requirement,reward:{...goal.reward},failPrestige:goal.failPrestige,complete:ev.complete,progress:ev.progress,target:cityGoalTarget(goal.id)}];
  });
}
export function officeClaimGoal(state,playerId,uid,{reportNow=true,rng=Math.random}={}){
  const option=officeGoalClaimOptions(state,playerId).find(x=>x.uid===uid);
  if(!option)return {ok:false,reason:'office-goal-claim'};
  // No R06 advance outside City Hall. The same annual limit still applies.
  if(!spendOfficeLeader(state,playerId,'secretariat',3))return {ok:false,reason:'office-leader-unavailable'};
  const r=takeCityGoalForPlayer(state,playerId,option.slot,{office:true});if(!r.ok)return r;
  const player=state.players[playerId],entry=player.goals.find(x=>x.uid===uid);
  const report=reportNow&&option.complete?reportOneCityGoal(state,player,entry,{early:true}):null;
  // Only replenish the taken slot, not the entire market or City Hall history.
  const present=new Set(state.goalMarket.filter(Boolean).map(card=>card.id));
  state.goalMarket[option.slot]=drawGoalCard(state,rng,present);
  return {...r,report};
}

function drawGoalCard(state,rng=Math.random,excludeIds=new Set()){
  state.goalDeck=state.goalDeck||[];state.goalDiscard=state.goalDiscard||[];
  const recycle=()=>{if(!state.goalDeck.length&&state.goalDiscard.length)state.goalDeck=shuffle(state.goalDiscard.splice(0),rng);};
  recycle();
  let index=state.goalDeck.findIndex(card=>!excludeIds.has(card.id));
  if(index<0&&state.goalDiscard.length){
    state.goalDeck.push(...shuffle(state.goalDiscard.splice(0),rng));
    index=state.goalDeck.findIndex(card=>!excludeIds.has(card.id));
  }
  if(index<0)index=state.goalDeck.length?0:-1;
  return index>=0?state.goalDeck.splice(index,1)[0]:null;
}
export function refreshCityGoalMarket(state,{rng=Math.random}={}){
  state.goalMarket=Array.isArray(state.goalMarket)?state.goalMarket:Array(5).fill(null);
  const claims=(state.goalSessionClaims||[]).length;
  if(claims<state.players.length){
    for(const card of state.goalMarket)if(card)state.goalDiscard.push(card);
    state.goalMarket=Array(5).fill(null);
  }
  const present=new Set(state.goalMarket.filter(Boolean).map(card=>card.id));
  for(let i=0;i<5;i++){
    if(state.goalMarket[i])continue;
    const card=drawGoalCard(state,rng,present);if(!card)break;
    state.goalMarket[i]=card;present.add(card.id);
  }
  state.goalSessionClaims=[];
  return {claims,market:state.goalMarket};
}
export function failIncompleteCityGoals(state){
  const failures=[];
  for(const player of state.players){
    for(const entry of player.goals||[]){
      if(entry.status!=='active')continue;
      const goal=cityGoalById(entry.id);if(!goal)continue;
      const advance=cityGoalAdvanceForEntry(entry);
      const extra=advance?advance.failureVpPenalty:0;
      const total=goal.failPrestige+extra;
      player.prestige=Math.max(0,(player.prestige||0)-total);
      entry.status='failed';entry.failedRound=state.round;
      logEvent(state,`${player.name} не выполнил цель «${goal.name}»: −${total} VP`+
        (extra?` (включая −${extra} VP за аванс R06)`:'')+'.','bad');
      failures.push({playerId:player.id,goalId:goal.id,prestige:-total,
        advancePenalty:extra});
    }
  }
  return failures;
}

export function claimProject(state,slot){
  if(state.phase!=='declare') return {ok:false,reason:'wrong-phase'};
  const pid=currentDeclarer(state); if(pid==null) return {ok:false,reason:'no-declarer'};
  const m=state.market[slot]; if(!m||m.sold) return {ok:false,reason:'empty-slot'};
  if(!PROJECTS.some(p=>p.id===m.id))return {ok:false,reason:'retired-project'};
  if(state.market.some(x=>x&&x.claims.some(c=>c.player===pid))) return {ok:false,reason:'already-declared'};
  if((state.players[pid].portfolio||[]).length>=HAND_LIMIT)return {ok:false,reason:'hand-limit'};
  const price=openingPrice(m);
  if(state.players[pid].capital<price) return {ok:false,reason:'capital'};
  m.claims.push({player:pid,order:state.declarationIndex});
  logEvent(state,`${state.players[pid].name} заявил проект «${projectById(m.id).name}» (opening $${price}).`);
  state.declarationIndex++;
  state.selectedMarketUid=m.uid;
  state.selectedProjectId=m.id;
  return {ok:true};
}

export function passDeclaration(state){
  if(state.phase!=='declare') return {ok:false};
  const pid=currentDeclarer(state); if(pid==null)return {ok:false};
  logEvent(state,`${state.players[pid].name} пасует на City Hall Session.`);
  state.declarationIndex++;
  return {ok:true};
}

export function beginBidding(state){
  if(state.phase!=='declare'||state.declarationIndex<3||
    (c03CurrentOffer(state)&&!state.newsC03Offer.completed))return {ok:false};
  state.bidQueue=[];
  state.market.forEach((m,slot)=>{
    if(m&&m.claims.length>1){
      [...m.claims].sort((a,b)=>a.order-b.order).forEach(c=>state.bidQueue.push({slot,player:c.player}));
    }
  });
  state.bidCursor=0;
  state.phase=state.bidQueue.length?'bids':'ready';
  return {ok:true};
}

export function currentBidTask(state){return state.phase==='bids'&&state.bidCursor<state.bidQueue.length?state.bidQueue[state.bidCursor]:null;}

export function submitBid(state,value){
  const q=currentBidTask(state); if(!q)return {ok:false,reason:'no-task'};
  const m=state.market[q.slot], pl=state.players[q.player], min=openingPrice(m);
  const v=Math.floor(Number(value));
  if(!Number.isFinite(v)||v<min||v>pl.capital)return {ok:false,reason:'range',min,max:pl.capital};
  m.bids[q.player]=v;
  logEvent(state,`${pl.name} сделал закрытую ставку на «${projectById(m.id).name}».`);
  state.bidCursor++;
  if(state.bidCursor>=state.bidQueue.length)state.phase='ready';
  return {ok:true};
}

export function resolveTenders(state,{rng=Math.random}={}){
  if(state.phase!=='ready')return {ok:false};
  state.market.forEach(m=>{
    if(!m||!m.claims.length)return;
    const price=openingPrice(m);
    if(m.claims.length===1){
      const pid=m.claims[0].player;
      award(state,m,pid,price,'единственный претендент');
      return;
    }
    const ranked=m.claims.map(c=>({
      player:c.player,
      bid:m.bids[c.player]??price,
      influence:state.players[c.player].influence,
      order:c.order
    })).sort((a,b)=>b.bid-a.bid||b.influence-a.influence||a.order-b.order);
    const w=ranked[0];
    let reason=`ставка $${w.bid}`;
    if(ranked[1]&&w.bid===ranked[1].bid){
      reason += w.influence!==ranked[1].influence?` · Influence ${w.influence}`:' · более ранняя заявка';
    }
    award(state,m,w.player,w.bid,reason);
  });
  const goalRefresh=refreshCityGoalMarket(state,{rng});
  state.phase='development';
  refreshProjectMarketAfterTenders(state);
  state.developmentSlotsUsed=state.players.map(()=>0);
  state.developmentPlayer=state.firstPlayer;
  state.developmentComplete=false;
  state.activationMainActionUsed=false;
  state.activeWorkerId=null;
  state.pendingWorkerAction=null;
  clearActionSpaces(state);
  state.bureauOwnerRewarded={};
  logEvent(state,`City Hall завершён. Целей взято: ${goalRefresh.claims}; рынки целей и проектов обновлены. Development Phase начинает ${state.players[state.developmentPlayer].name}.`,'accent');
  return {ok:true,goalRefresh};
}

function award(state,m,pid,price,reason){
  const pl=state.players[pid], p=projectById(m.id);
  if(pl.capital<price){m.result='Ошибка: недостаточно капитала';return;}
  if((pl.portfolio||[]).length>=HAND_LIMIT){m.result='Ошибка: рука заполнена';return;}
  pl.capital-=price;
  pl.portfolio.push(m.id);
  m.sold=true;
  m.result={player:pid,price,reason};
  logEvent(state,`${pl.name} получает «${p.name}» за $${price} (${reason}). Рука: ${pl.portfolio.length}/${HAND_LIMIT}.`,'good');
}

export function upgradeWagonBoarding(state,playerId,constructionId){
  if(!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  const con=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!con||con.playerId!==playerId||con.projectId!=='wagonboarding'||con.status!=='complete')return {ok:false,reason:'boarding'};
  const level=Math.max(1,Math.min(WAGON_MAX_LEVEL,con.wagonLevel||1));
  if(level>=WAGON_MAX_LEVEL)return {ok:false,reason:'max-level'};
  if(con.wagonUpgradedRound===state.round)return {ok:false,reason:'already-upgraded'};
  if(state.players[playerId].capital<WAGON_UPGRADE_PRICE)return {ok:false,reason:'capital'};
  state.players[playerId].capital-=WAGON_UPGRADE_PRICE;
  con.wagonLevel=level+1;
  applyRiskEffect(state,con.districtId,{fire:1});
  con.wagonUpgradedRound=state.round;
  logEvent(state,`${state.players[playerId].name} расширяет вагонный пансион в ${districtById(con.districtId).name} до уровня ${con.wagonLevel}: −$${WAGON_UPGRADE_PRICE}, доход +$1/год, П +1. Быстрое действие без рабочего.`,'accent');
  return {ok:true,level:con.wagonLevel,cost:WAGON_UPGRADE_PRICE};
}

export const WORKFORCE_ELIGIBLE_PROJECTS=Object.freeze(['factory','brickworks','woodworks','foundry','cannery']);
export function availableWorkforceTargets(state,playerId,districtId,exceptComplexId=null){
  const busy=new Set((state.constructions||[]).filter(c=>c.status==='complete'&&c.projectId==='workers_complex'&&c.id!==exceptComplexId&&c.linkedIndustryId).map(c=>c.linkedIndustryId));
  return (state.constructions||[]).filter(c=>c.status==='complete'&&c.playerId===playerId&&c.districtId===districtId
    &&WORKFORCE_ELIGIBLE_PROJECTS.includes(c.projectId)&&!busy.has(c.id));
}
export function currentWorkforceLink(state){
  return (state.pendingWorkforceLinks||[]).map(id=>(state.constructions||[]).find(c=>c.id===id))
    .find(c=>c&&c.projectId==='workers_complex'&&c.status==='complete'&&!c.linkedIndustryId)||null;
}
export function resolveWorkforceLink(state,complexId,targetId){
  const c=currentWorkforceLink(state);
  if(!c||c.id!==complexId)return {ok:false,reason:'no-pending'};
  const target=availableWorkforceTargets(state,c.playerId,c.districtId,c.id).find(x=>x.id===targetId);
  if(!target)return {ok:false,reason:'not-eligible'};
  c.linkedIndustryId=target.id;
  state.pendingWorkforceLinks.shift();
  logEvent(state,`${state.players[c.playerId].name} связывает рабочий корпус с «${projectById(target.projectId).name}» в ${districtById(c.districtId).name}; ежегодный доход и доступное производство материалов удваиваются.`,'good');
  return {ok:true,targetId};
}
export function hasWorkforceComplex(state,industry){
  if(!industry||industry.status!=='complete'||!WORKFORCE_ELIGIBLE_PROJECTS.includes(industry.projectId))return false;
  return (state.constructions||[]).some(c=>c.projectId==='workers_complex'&&c.status==='complete'
    &&c.playerId===industry.playerId&&c.districtId===industry.districtId&&c.linkedIndustryId===industry.id);
}
export function workforceIncomeBonus(state,industry){
  if(!industry||industry.status!=='complete'||!WORKFORCE_ELIGIBLE_PROJECTS.includes(industry.projectId))return 0;
  return hasWorkforceComplex(state,industry)?(projectById(industry.projectId)?.income||0)+canneryIncomeBonus(state,industry):0;
}
export function districtConstructionCount(state,districtId){
  return (state.constructions||[]).filter(c=>c.districtId===districtId&&!['abandoned','redeveloped'].includes(c.status)).length;
}
export function unfinishedConstructions(state,playerId=null){
  return (state.constructions||[]).filter(c=>c.status==='under-construction'&&(playerId==null||c.playerId===playerId));
}
export function constructionUpkeepDue(state,playerId){
  return unfinishedConstructions(state,playerId).length*CONSTRUCTION_UPKEEP_COST;
}

/**
 * Standard project fee at construction START. No retroactive changes to
 * already started buildings: all money is paid by beginConstruction.
 *
 * P22: all funded research modifiers share the canonical standard-fee
 * calculation. E05's existing city subsidy takes priority and waives the
 * whole fee. Phase II research effects deliberately do not belong here.
 */
export function standardProjectFee(state,projectId){
  if(!isStandardProject(projectId))return 0;
  if(isE05CivicSubsidy(state,projectId))return 0;
  const surcharge=RESEARCH_CARDS.reduce((total,card)=>{
    const effect=card.effect;
    const phase1=effect?.phase1;
    if(effect?.appliesToAllPlayers!==true
      ||phase1?.type!=='standard-project-fee-increase'
      ||phase1.projectId!==projectId
      ||phase1.feeTiming!=='on-construction-start-after-research'
      ||phase1.baseStandardProjectFee!==STANDARD_PROJECT_FEE
      ||phase1.affectsPreviouslyStartedConstruction!==false
      ||researchCardState(state,card.id)?.status!=='funded'
      ||!Number.isSafeInteger(phase1.extraFee)||phase1.extraFee<=0)return total;
    return total+phase1.extraFee;
  },0);
  return STANDARD_PROJECT_FEE+surcharge;
}

export function constructionEligibility(state,playerId,projectId,districtId,{redevelopId=null,plotSlot=null,useBureauContract=true}={}){
  const reasons=[];
  const former=redevelopId?(state.constructions||[]).find(c=>c.id===redevelopId):null;
  const replacing=!!(former&&former.status==='complete'&&former.projectId==='wagonboarding'&&former.playerId===playerId&&former.districtId===districtId);
  if(redevelopId&&!replacing)reasons.push('Перестройка возможна только из собственного готового вагонного пансиона в том же районе.');
  if(redevelopId&&projectId==='wagonboarding')reasons.push('Нельзя заменить пансион таким же пансионом.');
  const player=state.players[playerId];
  const project=projectById(projectId);
  const district=districtById(districtId);
  const ds=state.districts?.[districtId] || (district?{landValue:district.landValue,sites:district.sites,roadAccess:district.road}:null);
  const access=districtAccess(state,districtId);
  if(state.phase!=='development') reasons.push('Строительство доступно только после тендеров.');
  if(!player||!project||!district||!ds) reasons.push('Недоступный игрок, проект или район.');
  if(player&&project&&!project.standard&&!player.portfolio.includes(projectId)) reasons.push('Проекта нет в доступном портфеле игрока.');
  if(project?.retired)reasons.push('Проект снят с рынка и недоступен для нового строительства.');
  if(player){
    const worker=activeWorker(state,playerId);
    if(currentDeveloper(state)!==playerId)reasons.push('Сейчас ход другого игрока.');
    else if(state.activationMainActionUsed)reasons.push('Главное действие этой активации уже использовано.');
    else if((player.workersLeft??0)<=0)reasons.push('Нет свободных представителей.');
    else if(!worker)reasons.push('Выберите одного из 3 представителей для этой активации.');
    else if(district&&!workerCanReachDistrict(state,playerId,districtId,worker.id)){
      const here=districtById(worker.districtId)?.name||worker.districtId;
      reasons.push(`Представитель #${worker.number} находится в ${here}: можно действовать только здесь или в соседнем районе.`);
    }
  }
  const used=ds?districtConstructionCount(state,districtId):0;
  if(district?.buildable===false) reasons.push('В этой зоне строительство запрещено.');
  else if(ds&&used-(replacing?1:0)>=ds.sites) reasons.push('В районе нет свободных строительных площадок.');
  if(project?.allowedDistricts&&!project.allowedDistricts.includes(districtId))reasons.push(project.requires||'Проект не разрешён в этом районе.');
  if(project?.id==='wagonboarding'&&!project.wagonDistricts?.includes(districtId))reasons.push('Вагонный пансион строится только в западных районах.');
  if(project?.id==='sailorlodging'&&!LOGISTICS_NODES.some(n=>n.districtId===districtId&&n.kind.includes('port')))reasons.push('Для матросской ночлежки нужен действующий портовый узел погрузки.');
  if(project?.id==='customs_warehouse'&&!district?.port)reasons.push('Таможенный пакгауз строится только в портовом районе.');
  if(project?.id==='workers_complex'&&!availableWorkforceTargets(state,playerId,districtId).length)reasons.push('Нужна собственная завершённая фабрика или завод в этом районе без другого рабочего корпуса.');
  const serviceFamily=serviceFamilyForProject(projectId);
  if(serviceFamily&&(state.constructions||[]).some(c=>c.districtId===districtId
    &&!['abandoned','redeveloped'].includes(c.status)&&STANDARD_SERVICE_FAMILIES[serviceFamily].includes(c.projectId)))
    reasons.push('В районе уже строится или действует учреждение этой службы (стандартное либо рыночное).');
  if(project&&ds&&project.landMin!=null&&ds.landValue<project.landMin) reasons.push(`Требуется Land Value ${project.landMin}+.`);
  if(project&&ds&&project.landMax!=null&&ds.landValue>project.landMax) reasons.push(`Требуется Land Value ≤${project.landMax}.`);

  if(project?.accessAll){
    for(const need of project.accessAll){
      if(!access[need]){
        if(need==='road')reasons.push('Нет обычного уличного доступа.');
        else if(need==='fire')reasons.push('Нет Fire Protection: нужна завершённая Fire House в этом или соседнем районе.');
        else if(need==='clinic')reasons.push('Нет Clinic access: нужна завершённая Clinic в этом или соседнем районе.');
        else reasons.push(`Нет требуемого доступа: ${need}.`);
      }
    }
  }
  if(project?.accessAny?.length&&!project.accessAny.some(need=>access[need])){
    const names=project.accessAny.map(x=>x==='road'?'улица':x==='rail'?'Rail':x==='port'?'Port':x).join(' или ');
    reasons.push(`Требуется ${names} access.`);
  }
  // E05 pays BOTH the land and the standard project fee, but does not buy
  // building materials, move workers, or consume a saved Bureau contract.
  const e05Subsidy=isE05CivicSubsidy(state,projectId);
  // OFFICE 16: a concession may cover several named districts; the existing
  // single-district pharmacy exemption continues to use the same price path.
  const districtLandWaived=!!(ds&&(project?.freeLandDistrict===districtId||project?.freeLandDistricts?.includes(districtId)));
  const bureauDiscountAvailable=!districtLandWaived&&!e05Subsidy&&!replacing&&player&&ds&&(player.bureauContracts||0)>0&&ds.landValue>0?Math.min(usesE614(state)?ds.landValue:BUREAU_LAND_DISCOUNT,ds.landValue):0;
  const bureauDiscount=useBureauContract?bureauDiscountAvailable:0;
  const landCost=ds?(e05Subsidy||replacing||districtLandWaived?0:Math.max(0,ds.landValue-bureauDiscount)):0;
  const standardFee=standardProjectFee(state,projectId);
  const totalCost=landCost+standardFee;
  const chosenPlot=boundedRiskEnabled(state)&&ds&&district?.buildable!==false?choosePlot(state,districtId,{requested:plotSlot,redevelopId:replacing?redevelopId:null}):null;
  if(boundedRiskEnabled(state)&&ds&&district?.buildable!==false&&chosenPlot==null)reasons.push('Выбранный участок недоступен.');
  if(player&&ds&&player.capital<totalCost) reasons.push(`Не хватает капитала на землю и проект ($${totalCost}).`);
  return {
    ok:reasons.length===0,
    reasons,
    cost:totalCost,
    landCost,
    standardFee,
    e05Subsidy,
    districtLandWaived,
    baseCost:ds?.landValue??0,
    bureauDiscount,
    bureauDiscountAvailable,
    redevelopment:replacing,
    redeemedLumber:replacing?Math.min(former.wagonLevel||1,(project?.materials||[]).filter(x=>x==='Lumber').length,CONSTRUCTION_STAGING_CAPACITY):0,
    landValue:ds?.landValue??0,
    access,
    ...(boundedRiskEnabled(state)?{plotSlot:chosenPlot}:{}),
    usedSites:used,
    totalSites:ds?.sites??0,
    freeSites:Math.max(0,(ds?.sites??0)-used)
  };
}

export function beginConstruction(state,playerId,projectId,districtId,{redevelopId=null,plotSlot=null,useBureauContract=true}={}){
  const check=constructionEligibility(state,playerId,projectId,districtId,{redevelopId,plotSlot,useBureauContract});
  if(!check.ok)return {ok:false,...check};
  const player=state.players[playerId];
  const idx=player.portfolio.indexOf(projectId);
  if(idx<0&&!isStandardProject(projectId))return {ok:false,reasons:['Проект уже недоступен.']};
  const consumed=consumeMainAction(state,playerId,districtId);
  if(!consumed.ok)return consumed;
  if(boundedRiskEnabled(state))ensurePlotAssignments(state);
  const former=check.redevelopment?state.constructions.find(c=>c.id===redevelopId):null;
  if(former){
    const removed=constructionRiskDelta(state,former);
    former.status='redeveloped';former.redevelopedRound=state.round;former.redevelopedInto=state.nextConstructionId||1;
    applyRiskEffect(state,districtId,{fire:-removed.fire,earthquake:-removed.earthquake});
  }
  const construction={
    id:`C${state.nextConstructionId||1}`,
    playerId,projectId,districtId,
    ...(boundedRiskEnabled(state)?{plotSlot:check.plotSlot}:{}),
    startedRound:state.round,
    status:'under-construction',
    materialsDelivered:Array.from({length:check.redeemedLumber||0},()=> 'Lumber'),
    warehouseInventory:[],
    completedRound:null,
    ...(former?{redevelopedFrom:former.id,redeemedLumber:check.redeemedLumber}:{}),
    ...(projectId==='wagonboarding'?{wagonLevel:1,wagonUpgradedRound:null}:{})
  };
  state.nextConstructionId=(state.nextConstructionId||1)+1;
  if(!isStandardProject(projectId))player.portfolio.splice(idx,1);
  player.capital-=check.cost;
  state.constructions=state.constructions||[];
  state.constructions.push(construction);
  if(check.bureauDiscount>0)player.bureauContracts=Math.max(0,(player.bureauContracts||0)-1);
  state.pendingConstruction=null;
  state.selectedDistrictId=districtId;
  const discountText=check.e05Subsidy?' (E05: город оплачивает землю и оформление)':check.districtLandWaived?(projectId==='chinese_herbal_pharmacy'?' (связи в Chinatown: земля бесплатно)': ' (льгота: земля бесплатно)'):check.bureauDiscount>0?(usesE614(state)?' (контракт бюро)':` (Construction Contract −${check.bureauDiscount})`):'';
  logEvent(state,`${player.name} ${former?'перестраивает пансион в':'начал строительство'} «${projectById(projectId).name}» в ${districtById(districtId).name}: земля $${check.landCost}${discountText}${check.standardFee?' + стандартный проект $'+check.standardFee:''}${former?', повторно использовано Lumber ×'+check.redeemedLumber:''}.${workerMovementText(consumed)}`,'good');
  const completedImmediately=!!(former&&completeConstruction(state,construction).ok);
  return {ok:true,construction,cost:check.cost,landCost:check.landCost,standardFee:check.standardFee,bureauDiscount:check.bureauDiscount,e05Subsidy:check.e05Subsidy,worker:consumed.worker,redevelopment:!!former,redeemedLumber:check.redeemedLumber||0,completedImmediately};
}

export function resourcePrice(type){return RESOURCE_PRICES[type]??null;}

export function projectMaterialCounts(projectId){
  const project=projectById(projectId);
  if(!project)return {};
  return project.materials.reduce((acc,x)=>{acc[x]=(acc[x]||0)+1;return acc;},{});
}

export function deliveredMaterialCounts(construction){
  return (construction?.materialsDelivered||[]).reduce((acc,x)=>{acc[x]=(acc[x]||0)+1;return acc;},{});
}

export function completedWarehouseCount(state,playerId,districtId){
  return (state.constructions||[]).filter(c=>
    c.playerId===playerId&&c.districtId===districtId&&isWarehouseConstruction(c)&&c.status==='complete'
  ).length;
}

export function hasRequiredConstructionWarehouse(state,construction){
  return !projectById(construction.projectId)?.requiresLocalWarehouse||completedWarehouses(state,construction.playerId,construction.districtId).length>0;
}

export function completedWarehouses(state,playerId,districtId=null){
  return (state.constructions||[]).filter(c=>
    c.playerId===playerId&&isWarehouseConstruction(c)&&c.status==='complete'
    &&(districtId==null||c.districtId===districtId)
  );
}


/** Industrial output is private stock at the finished building, not free warehouse
 * storage and not a global-market supply node. A new year fills missing places
 * up to capacity; unused output cannot accumulate past the per-building limit.
 */
export const INDUSTRIAL_PRODUCTION = Object.freeze({
  brickworks: Object.freeze({resource:'Masonry',capacity:2}),
  foundry: Object.freeze({resource:'Steel',capacity:1})
});
// A staffed night-shift complex increases both yearly output and private stock
// capacity. Without the larger stock, doubling production would silently vanish.
export function industrialProductionCapacity(state,construction){
  const production=INDUSTRIAL_PRODUCTION[construction?.projectId];
  if(!production)return 0;
  return production.capacity*(hasWorkforceComplex(state,construction)?2:1);
}
export function industrialInventory(construction){
  if(!construction||construction.status!=='complete'||!INDUSTRIAL_PRODUCTION[construction.projectId])return [];
  if(!Array.isArray(construction.industrialInventory))construction.industrialInventory=[];
  return construction.industrialInventory;
}
export function completedIndustrialProducers(state,playerId=null){
  return (state.constructions||[]).filter(c=>c.status==='complete'
    &&INDUSTRIAL_PRODUCTION[c.projectId]&&(playerId==null||c.playerId===playerId));
}
export function replenishIndustrialProduction(state){
  const results=[];
  for(const construction of completedIndustrialProducers(state)){
    const output=INDUSTRIAL_PRODUCTION[construction.projectId];
    const inventory=industrialInventory(construction);
    const missing=Math.max(0,industrialProductionCapacity(state,construction)-inventory.length);
    for(let i=0;i<missing;i++)inventory.push(output.resource);
    if(missing)results.push({constructionId:construction.id,resource:output.resource,added:missing,stock:inventory.length});
  }
  return results;
}
export function canneryIncomeBonus(state,construction){
  if(!construction||construction.status!=='complete'||construction.projectId!=='cannery')return 0;
  return (state.constructions||[]).filter(c=>c.status==='complete'&&c.districtId===construction.districtId
    &&projectTypes(c.projectId).includes('Жилое')).length;
}

export function bakeryInventory(construction){
  if(!construction||construction.projectId!=='bakery'||construction.status!=='complete')return [];
  if(!Array.isArray(construction.bakeryInventory))construction.bakeryInventory=[];
  return construction.bakeryInventory;
}

// In the E6.14 experiment, the spent wood is a visual annual marker,
 // not usable stock. Derive it from bakeryUsedRound (also works on old saves).
export function bakeryDisplayInventory(state,construction){
  if(usesE614(state)&&!state.finished&&construction?.projectId==='bakery'&&construction.status==='complete'&&construction.bakeryUsedRound===state.round)return ['Lumber'];
  return [...bakeryInventory({...construction})];
}
export function currentBakeryReward(state){
  if(!usesE614(state))return null;
  return (state.pendingBakeryRewards||[]).map(id=>(state.constructions||[]).find(c=>c.id===id))
    .find(c=>c&&c.projectId==='bakery'&&c.status==='complete'&&c.bakeryUsedRound!==state.round&&bakeryInventory({...c}).includes('Lumber'))||null;
}
export function resolveBakeryReward(state,bakeryId,choice){
  const bakery=currentBakeryReward(state);
  if(!bakery||bakery.id!==bakeryId)return {ok:false,reason:'bakery-choice'};
  return activateBakery(state,bakery.playerId,bakeryId,choice,{kind:'bakery',id:bakeryId});
}
export function bakeryFuelSources(state,playerId,bakeryId){
  const bakery=(state.constructions||[]).find(c=>c.id===bakeryId&&c.projectId==='bakery'&&c.status==='complete'&&c.playerId===playerId);
  if(!bakery||(usesE614(state)&&bakery.bakeryUsedRound===state.round))return [];
  return [{kind:'bakery',id:bakery.id,inventory:bakeryInventory(bakery)},
    ...completedWarehouses(state,playerId,bakery.districtId).map(w=>({kind:'warehouse',id:w.id,inventory:warehouseInventory(w)}))]
    .filter(source=>source.inventory.includes('Lumber'))
    .map(({kind,id})=>({kind,id}));
}

export function activateBakery(state,playerId,bakeryId,choice,source=null){
  const pending=currentBakeryReward(state);
  const ownPending=pending?.id===bakeryId&&pending.playerId===playerId&&currentDeveloper(state)===playerId;
  if(ownPending)source={kind:'bakery',id:bakeryId};
  if(!ownPending&&!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  const bakery=(state.constructions||[]).find(c=>c.id===bakeryId&&c.projectId==='bakery'&&c.status==='complete'&&c.playerId===playerId);
  if(!bakery)return {ok:false,reason:'bakery'};
  if(bakery.bakeryUsedRound===state.round)return {ok:false,reason:'already-used'};
  if(!['cash','vp'].includes(choice))return {ok:false,reason:'choice'};
  const sources=bakeryFuelSources(state,playerId,bakeryId);
  const selected=source==null?sources[0]:sources.find(s=>s.kind===source.kind&&s.id===source.id);
  if(!selected)return {ok:false,reason:'lumber'};
  const construction=(state.constructions||[]).find(c=>c.id===selected.id);
  const inventory=selected.kind==='bakery'?bakeryInventory(construction):warehouseInventory(construction);
  const pos=inventory.indexOf('Lumber');
  if(pos<0)return {ok:false,reason:'lumber'};
  inventory.splice(pos,1);
  bakery.bakeryUsedRound=state.round;
  if(ownPending)state.pendingBakeryRewards=(state.pendingBakeryRewards||[]).filter(id=>id!==bakeryId);
  const player=state.players[playerId];
  if(choice==='cash')player.capital+=7;else player.prestige=(player.prestige||0)+1;
  logEvent(state,`${player.name}: Пекарный сезон («${districtById(bakery.districtId).name}»), 1 Lumber из ${selected.kind==='bakery'?'пекарни':'склада'} → ${choice==='cash'?'$7':'+1 VP'}.`,'good');
  return {ok:true,playerId,choice,capital:choice==='cash'?7:0,prestige:choice==='vp'?1:0,source:selected};
}

export function warehouseInventory(construction){
  if(!construction||!isWarehouseConstruction(construction)||construction.status!=='complete')return [];
  if(!Array.isArray(construction.warehouseInventory))construction.warehouseInventory=[];
  return construction.warehouseInventory;
}

// One-time save migration ONLY. The retired yard is not a source, destination,
// warehouse or worker action. Refund already-paid resources at the ordinary
// logistics-node price plus $2 paid rent per occupied player section.
// Removing the legacy field is the idempotency marker; no new game subsystem.
export function migrateRetiredFreightYard(state){
  if(!Object.prototype.hasOwnProperty.call(state,'freightYardInventories'))
    return {migrated:false,refunds:[]};
  const old=state.freightYardInventories,refunds=[];
  if(Array.isArray(old))for(let playerId=0;playerId<(state.players||[]).length;playerId++){
    const player=state.players[playerId],stock=old[playerId];
    if(!player||!Array.isArray(stock))continue;
    const materials=stock.filter(type=>Object.prototype.hasOwnProperty.call(RESOURCE_PRICES,type));
    if(!materials.length)continue;
    const resources=materials.reduce((sum,type)=>sum+RESOURCE_PRICES[type],0);
    const rent=2,amount=resources+rent;
    player.capital+=amount;
    refunds.push({playerId,materials:[...materials],resources,rent,amount});
    if(!Array.isArray(state.log))state.log=[];
    logEvent(state,`${player.name}: отменена аренда старого Грузового двора. Возврат ${materials.length} материалов по базовой цене (${resources}) и аренды (${rent}) = +${amount}. Используйте стандартные склады.`,'good');
  }
  delete state.freightYardInventories;
  return {migrated:true,refunds};
}

export function warehouseCapacityBonus(){return 0;}

export function constructionCapacity(){return CONSTRUCTION_STAGING_CAPACITY;}

export function constructionProgress(state,constructionId){
  const construction=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!construction)return null;
  const project=projectById(construction.projectId);
  const required=project?.materials?.length||0;
  const delivered=(construction.materialsDelivered||[]).length;
  const warehouses=completedWarehouses(state,construction.playerId,construction.districtId);
  const warehouseMaterials=warehouses.flatMap(warehouseInventory);
  return {
    construction,project,required,delivered,
    capacity:CONSTRUCTION_STAGING_CAPACITY,
    complete:construction.status==='complete',
    remaining:Math.max(0,required-delivered),
    warehouseCount:warehouses.length,
    warehouseStored:warehouseMaterials.length,
    warehouseCapacity:warehouses.reduce((sum,w)=>sum+warehouseStorageCapacity(w),0)
  };
}

function materialNameRu(type){return {Lumber:'Дерево',Masonry:'Камень',Steel:'Сталь'}[type]||type;}

function materialCounts(items=[]){
  return items.reduce((acc,type)=>{acc[type]=(acc[type]||0)+1;return acc;},{});
}

function missingProjectMaterials(project,staged=[]){
  const required=materialCounts(project?.materials||[]);
  const have=materialCounts(staged);
  const missing={};
  Object.keys(required).forEach(type=>missing[type]=Math.max(0,required[type]-(have[type]||0)));
  return missing;
}

export function canCompleteConstruction(state,constructionId){
  const construction=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!construction)return {ok:false,reason:'not-found'};
  if(construction.status!=='under-construction')return {ok:false,reason:'complete'};
  const project=projectById(construction.projectId);
  if(!project)return {ok:false,reason:'project'};
  const missing=missingProjectMaterials(project,construction.materialsDelivered||[]);
  const missingTotal=Object.values(missing).reduce((a,b)=>a+b,0);
  if(!hasRequiredConstructionWarehouse(state,construction))return {ok:false,reason:'local-warehouse-required',missing,warehouseUse:missingTotal};
  if(missingTotal===0)return {ok:true,missing:{},warehouseUse:0};
  const warehouses=completedWarehouses(state,construction.playerId,construction.districtId);
  if(!warehouses.length)return {ok:false,reason:'warehouse-required',missing,warehouseUse:missingTotal};
  const available=materialCounts(warehouses.flatMap(warehouseInventory));
  const lacking=Object.entries(missing).filter(([type,count])=>(available[type]||0)<count);
  if(lacking.length)return {ok:false,reason:'warehouse-materials',missing,warehouseUse:missingTotal};
  return {ok:true,missing,warehouseUse:missingTotal};
}

function consumeWarehouseMaterials(state,playerId,districtId,missing){
  const warehouses=completedWarehouses(state,playerId,districtId);
  for(const [type,count] of Object.entries(missing)){
    let left=count;
    for(const wh of warehouses){
      const inv=warehouseInventory(wh);
      while(left>0){
        const idx=inv.indexOf(type);
        if(idx<0)break;
        inv.splice(idx,1);
        left--;
      }
      if(left===0)break;
    }
    if(left>0)return false;
  }
  return true;
}

export function completeConstruction(state,construction,{reinforce=null}={}){
  if(!construction||construction.status!=='under-construction')return {ok:false};
  const project=projectById(construction.projectId);
  const check=canCompleteConstruction(state,construction.id);
  if(!check.ok)return check;
  const reinforcement=constructionReinforcementOption(state,construction.id);
  if(reinforcement.ok&&reinforce===null){
    state.pendingReinforcements=state.pendingReinforcements||[];
    if(!state.pendingReinforcements.includes(construction.id))
      state.pendingReinforcements.push(construction.id);
    return {ok:false,reason:'reinforcement-choice-required',constructionId:construction.id,
      cost:reinforcement.cost,affordable:reinforcement.affordable,pending:true};
  }
  if(reinforce===true&&!reinforcement.ok)return {ok:false,reason:'reinforcement-unavailable'};
  if(reinforce===true&&!reinforcement.affordable)return {ok:false,reason:'capital',cost:reinforcement.cost};
  if(check.warehouseUse>0&&!consumeWarehouseMaterials(state,construction.playerId,construction.districtId,check.missing)){
    return {ok:false,reason:'warehouse-materials'};
  }
  const riskBefore=districtRisk(state,construction.districtId);
  if(reinforce===true){
    state.players[construction.playerId].capital-=reinforcement.cost;
    construction.earthquakeReinforcement=reinforcement.earthquakeReduction;
    construction.reinforcementCostPaid=reinforcement.cost;
  }
  // Count completed buildings BEFORE this project flips to complete. Pending
  // projects do not block cottages' "first completed" district bonus.
  const completedBefore=(state.constructions||[]).filter(c=>
    c!==construction&&c.status==='complete'&&c.districtId===construction.districtId);
  const completedInDistrictBefore=completedBefore.length;
  const categoriesBefore=new Set(completedBefore.flatMap(c=>projectTypes(c.projectId)));
  // School receives one bonus VP per completed home in own/adjacent district,
  // from ANY player, up to two; resolve on school completion only.
  const schoolHousingVp=project.id==='school'
    ?Math.min(2,(state.constructions||[]).filter(c=>c.status==='complete'
        &&(c.districtId===construction.districtId||districtNeighbors(construction.districtId).includes(c.districtId))
        &&projectTypes(c.projectId).includes('Жилое')).length)
    :0;
  construction.materialsDelivered=[...(project.materials||[])];
  construction.status='complete';
  construction.completedRound=state.round;
  grantOfficeCard(state,construction.playerId,{id:'building:'+construction.id,types:projectTypes(project),name:project.name});
  applyRiskEffect(state,construction.districtId,constructionRiskDelta(state,construction));
  if(project.id==='chinese_herbal_pharmacy'){
    // One immutable bonus per completed building, frozen now rather than
    // recalculated when medical institutions appear or disappear later.
    construction.herbalPrivatePracticeBonus=hasMedicalNeighborAtPharmacyCompletion(state,construction)?1:0;
  }
  if(project.completionIncomeByCategory){
    // Status is already complete: self inclusion is controlled by the rule. Existing
    // saved fixedIncome snapshots are never recomputed by this completion hook.
    construction.fixedIncome=completionCategoryIncome(state,construction,project.completionIncomeByCategory);
  }
  if(contrabandSourceCapacity(project)>0)construction.contrabandStock=contrabandSourceCapacity(project);
  // All fixed-output pink producers fill their ordinary stock upon completion.
  const pinkProducer=pinkProducerInfo(project.id);
  if(pinkProducer&&project.id!==BREAD_FACTORY_ID)construction[pinkProducer.field]=pinkProducer.capacity;
  if(project.id===BREAD_FACTORY_ID){
    construction.breadStock=0;
    construction.breadProductionRound=null;
    state.pendingBreadProduction=state.pendingBreadProduction||[];
    state.pendingBreadProduction.push(construction.id);
  }
  if(project.id==='school')construction.schoolHousingVpAwarded=schoolHousingVp;
  if(project.id==='workers_complex'){
    state.pendingWorkforceLinks=state.pendingWorkforceLinks||[];
    const targets=availableWorkforceTargets(state,construction.playerId,construction.districtId,construction.id);
    if(targets.length===1){construction.linkedIndustryId=targets[0].id;
      logEvent(state,`Рабочий корпус сразу связан с «${projectById(targets[0].projectId).name}»: ×2 ежегодный доход и выпуск материалов.`,'accent');}
    else if(targets.length>1)state.pendingWorkforceLinks.push(construction.id);
  }
  if(isWarehouseConstruction(construction)&&!Array.isArray(construction.warehouseInventory))construction.warehouseInventory=[];
  if(project.id==='bakery'&&!Array.isArray(construction.bakeryInventory))construction.bakeryInventory=[];
  if(INDUSTRIAL_PRODUCTION[project.id]&&!Array.isArray(construction.industrialInventory))construction.industrialInventory=[];
  const player=state.players[construction.playerId];
  if(project.id==='rare_goods_shop')logEvent(state,`${player.name}: доход Лавки редких товаров зафиксирован на +${construction.fixedIncome}/год по другим готовым торговым зданиям в радиусе 1 в момент завершения.`,'good');
  if(project.id==='orphanage'&&!construction.orphanageInfluenceAwarded){
    const movement=moveInfluence(state,construction.playerId,1);
    construction.orphanageInfluenceAwarded=true;
    logEvent(state,`${player.name}: Сиротский приют завершён — +1 шаг Политического влияния${movement.steps===0?' (шкала не позволила продвижение)':''}.`,'good');
  }
  const vp=(project.prestige||0)+schoolHousingVp;
  if(vp){
    player.prestige=(player.prestige||0)+vp;
    logEvent(state,`${player.name} завершил «${project.name}» в ${districtById(construction.districtId).name} и получает +${vp} VP.`,'good');
  }else{
    logEvent(state,`${player.name} завершил «${project.name}» в ${districtById(construction.districtId).name}.`,'good');
  }

  // The first completed building in a district can be suburban cottages.
  // Award once, on THIS project's completion; a rival's existing building
  // prevents the bonus just as the owner's existing building does.
  let cottageBonus=0;
  if(project.id==='cottages'&&completedInDistrictBefore===0){
    cottageBonus=project.firstDistrictBonus;
    player.capital+=cottageBonus;
    construction.cottageBonusAwarded=cottageBonus;
    logEvent(state,`${player.name}: первые коттеджи в ${districtById(construction.districtId).name} — +$2 за освоение территории.`,'good');
  }
  // Each already completed wholesale market rewards a newly represented
  // district category once per completing building, including hybrid buildings.
  const newCategories=projectTypes(project).filter(type=>!categoriesBefore.has(type));
  if(newCategories.length){
    for(const market of completedBefore.filter(c=>c.projectId==='wholesale_market')){
      const marketOwner=state.players[market.playerId];
      marketOwner.capital+=3;
      logEvent(state,`${marketOwner.name}: оптовый рынок +$3 — новая категория «${newCategories.join(' / ')}» в районе ${districtById(construction.districtId).name}.`,'good');
    }
  }
  if(schoolHousingVp){
    logEvent(state,`${player.name}: школа получает +${schoolHousingVp} VP за завершённое жильё рядом.`,'good');
  }

  const roadOpened=false;

  const landChange=LAND_VALUE_COMPLETION_CHANGE[construction.projectId]||0;
  const landPartner=settlePartnerLandCompletion(state,construction,landChange);
  if(!landPartner&&landChange&&state.districts?.[construction.districtId]){
    const before=state.districts[construction.districtId].landValue;
    const after=Math.max(0,Math.min(6,before+landChange));
    state.districts[construction.districtId].landValue=after;
    if(after!==before){
      const verb=landChange>0?'повышает':'снижает';
      logEvent(state,`${project.name} ${verb} Land Value района ${districtById(construction.districtId).name}: $${before} → $${after}.`,'accent');
    }
  }
  // Every new housing completion by ANY player triggers each nearby completed woodworks.
  // Pay the factory owner, not the player completing the housing.
  if(projectTypes(construction.projectId).includes('Жилое')){
    for(const works of (state.constructions||[])){
      if(works.projectId!=='woodworks'||works.status!=='complete')continue;
      const nearby=works.districtId===construction.districtId||districtNeighbors(works.districtId).includes(construction.districtId);
      if(!nearby)continue;
      const owner=state.players[works.playerId];
      owner.capital+=2;
      logEvent(state,`${owner.name}: «${projectById(works.projectId).name}» выплатила +$2 за завершение жилья в ${districtById(construction.districtId).name}.`,'good');
    }
  }
  reserveE01ContractOnCompletion(state,construction,project);
  queuePartnerCompletion(state,construction,project);
  const riskAfter=districtRisk(state,construction.districtId);
  if(riskBefore&&riskAfter&&(riskBefore.earthquake.raw!==riskAfter.earthquake.raw||riskBefore.fire.raw!==riskAfter.fire.raw)){
    logEvent(state,`Риск ${districtById(construction.districtId).name}: У ${riskBefore.earthquake.raw}→${riskAfter.earthquake.raw} · П ${riskBefore.fire.raw}→${riskAfter.fire.raw}.`,'accent');
  }
  return {ok:true,prestige:vp,schoolHousingVp,cottageBonus,landChange:landPartner?.change??landChange,landPartner,roadOpened,warehouseUse:check.warehouseUse||0,
    reinforced:reinforce===true,reinforcementCost:reinforce===true?reinforcement.cost:0};
}

export function completeConstructionFromStorage(state,constructionId){
  const construction=(state.constructions||[]).find(c=>c.id===constructionId);
  if(!construction)return {ok:false,reason:'not-found'};
  if(!canUseFreeAction(state,construction.playerId))return {ok:false,reason:'not-active-player'};
  return completeConstruction(state,construction);
}

// Legacy direct-buy hooks are intentionally disabled in v0.28.
export function canRentOverflow(){return {ok:false,reason:'removed'};}
export function rentOverflowSlot(){return {ok:false,reason:'removed'};}
export function canDeliverMaterial(){return {ok:false,reason:'delivery-system'};}
export function deliverMaterial(){return {ok:false,reason:'delivery-system'};}

export function deliveryTraversableDistrict(districtId){
  const d=districtById(districtId);
  return !!d&&d.buildable!==false&&d.passable!==false;
}

export function deliveryNeighbors(districtId){
  if(!deliveryTraversableDistrict(districtId))return [];
  return districtNeighbors(districtId).filter(deliveryTraversableDistrict);
}

export function completedBreweries(state){return (state.constructions||[]).filter(c=>c.status==='complete'&&c.projectId==='brewery');}
export function completedBreadFactories(state){return (state.constructions||[]).filter(c=>c.status==='complete'&&c.projectId===BREAD_FACTORY_ID);}
export function breadInventory(c){return Array.from({length:Math.max(0,Math.min(4,Number.isInteger(c?.breadStock)?c.breadStock:0))},()=>BREAD_CARGO);}
export function currentBreadProductionChoice(state){
  const id=(state.pendingBreadProduction||[])[0];
  return (state.constructions||[]).find(c=>c.id===id&&c.status==='complete'&&c.projectId===BREAD_FACTORY_ID)||null;
}
export function chooseBreadProduction(state,constructionId,quantity){
  const con=currentBreadProductionChoice(state);
  if(!con||con.id!==constructionId||!BREAD_FACTORY_OUTPUTS.includes(quantity)||!['development','bread-production'].includes(state.phase))return {ok:false,reason:'production-choice'};
  const productionRound=state.finalProductionPrepared?MAX_ROUNDS+1:state.round;
  con.breadProductionRound=productionRound;
  con.breadProductionQuantity=quantity;
  con.breadStock=quantity;
  state.pendingBreadProduction.shift();
  logEvent(state,`${state.players[con.playerId].name}: «${projectById(con.projectId).name}» выпустила ${quantity} кубиков продукции в ${1899+productionRound} году.`,'good');
  if(state.phase==='bread-production'&&!state.pendingBreadProduction.length){
    if(state.finalProductionPrepared)finishPhaseOne(state);
    else {state.phase='declare';state.view='hall';}
  }
  return {ok:true,constructionId,quantity,remaining:state.pendingBreadProduction.length};
}
export function settleBreadSpoilage(state){
  if(state.breadSpoilageSettledRound===state.round)return {ok:true,alreadySettled:true,spoiled:0};
  let spoiled=0;
  for(const con of completedBreadFactories(state)){
    if(con.breadProductionRound!==state.round)continue;
    const unsold=breadInventory(con).length;
    if(unsold){
      const owner=state.players[con.playerId];
      owner.breadIncomePenalty=(owner.breadIncomePenalty||0)+unsold;
      spoiled+=unsold;
      logEvent(state,`${owner.name}: ${unsold} куб. продукции испорчено — постоянный Income −${unsold} (суммарный штраф −${owner.breadIncomePenalty}).`,'bad');
    }
    con.breadStock=0;
  }
  state.breadSpoilageSettledRound=state.round;
  return {ok:true,spoiled};
}
export function beerInventory(c){return Array.from({length:Math.max(0,Math.min(BREWERY_STOCK_CAPACITY,Number.isInteger(c?.beerStock)?c.beerStock:0))},()=>BEER_CARGO);}
// Shared registry for pink-goods source discovery, inventory and UI.
export const PINK_PRODUCERS=Object.freeze({brewery:Object.freeze({cargo:BEER_CARGO,field:'beerStock',capacity:BREWERY_STOCK_CAPACITY}),[BREAD_FACTORY_ID]:Object.freeze({cargo:BREAD_CARGO,field:'breadStock',capacity:4}),[FARM_PROJECT_ID]:Object.freeze({cargo:FARM_CARGO,field:'farmStock',capacity:FARM_STOCK_CAPACITY}),[FISHERY_PROJECT_ID]:Object.freeze({cargo:FISH_CARGO,field:'fishStock',capacity:FISHERY_STOCK_CAPACITY}),[DISTILLERY_PROJECT_ID]:Object.freeze({cargo:SPIRITS_CARGO,field:'spiritsStock',capacity:DISTILLERY_STOCK_CAPACITY})});
export const pinkProducerInfo=projectId=>PINK_PRODUCERS[projectId]??null;
export const completedPinkProducers=state=>(state.constructions||[]).filter(c=>c.status==='complete'&&pinkProducerInfo(c.projectId));
export function pinkInventory(c){const info=pinkProducerInfo(c?.projectId);if(!info)return [];return Array.from({length:Math.max(0,Math.min(info.capacity,Number.isInteger(c[info.field])?c[info.field]:0))},()=>info.cargo);}
export function pinkProducerCapacity(c){return c?.projectId===BREAD_FACTORY_ID?(c.breadProductionQuantity??0):(pinkProducerInfo(c?.projectId)?.capacity??0);}
// One-off supply tops up one actual ready producer, without changing bread
// production choice, stock capacity, contraband, or another owner's cargo.
export function pinkRefillOptions(state,playerId){
 return completedPinkProducers(state).filter(c=>c.playerId===playerId&&!(state.pendingBreadProduction||[]).includes(c.id)).map(c=>{
  const info=pinkProducerInfo(c.projectId),capacity=pinkProducerCapacity(c),stock=pinkInventory(c).length;
  return {id:c.id,name:projectById(c.projectId).name,districtId:c.districtId,field:info.field,capacity,stock,units:Math.max(0,capacity-stock)};
 }).filter(c=>c.units>0);
}
export function pinkCargoLabel(type){return type===BREAD_CARGO?'Хлеб':type===FARM_CARGO?'Фермерские товары':type===FISH_CARGO?'Рыбные товары':type===SPIRITS_CARGO?'Спиртные напитки':type===BEER_CARGO?'Пиво':type;}
export function goodsBuyerCapacity(projectId){return GOODS_BUYER_CAPACITIES[projectId]||0;}
export function goodsBuyerUsed(state,construction){
  const capacity=goodsBuyerCapacity(construction?.projectId);
  if(!capacity||construction?.status!=='complete'||construction.goodsIntakeRound!==state?.round)return 0;
  return Math.max(0,Math.min(capacity,Number.isInteger(construction.goodsIntakeCount)?construction.goodsIntakeCount:0));
}
export function goodsBuyerRemaining(state,construction){return Math.max(0,goodsBuyerCapacity(construction?.projectId)-goodsBuyerUsed(state,construction));}
// Commercial boosts modify a single real delivery, never its capacity or price.
export function commerceDeliveryReady(state,p,level){
  return [1,3].includes(level)&&canUseFreeAction(state,p)&&officeLeaderReady(state,p,'commerce',level)&&state.lastDeliveryKey!==currentDeliveryKey(state,p);
}
export function partnerDeliveryTargets(state,p){return standardPartnerDeliveryTargets(state,p,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,PINK_GOODS);}
export function commerceExportTargets(state,p){
  if(!commerceDeliveryReady(state,p,3))return [];
  const closed=f03CurrentPortIncident(state)?.portId;
  return LOGISTICS_NODES.filter(n=>n.kind.includes('port')&&n.id!==closed).map(n=>({id:'commerce-export:'+n.id,kind:'commerce-export',districtId:n.districtId,name:'Экспорт товаров · '+n.shortName,max:COMMERCE_EXPORT_LIMIT,money:PINK_CARRIER_PAYMENT}));
}
export function commerceExportDistrict(id){
  return LOGISTICS_NODES.find(n=>n.kind.includes('port')&&id==='commerce-export:'+n.id)?.districtId??null;
}
export function commerceBuyerRemaining(state,construction,level,drops=[]){
  const remaining=goodsBuyerRemaining(state,construction);
  const otherOverflow=drops.some(d=>d.kind==='goods-sale'&&d.id!==construction.id&&
    drops.filter(x=>x.kind==='goods-sale'&&x.id===d.id).reduce((n,x)=>n+x.materials.length,0)>goodsBuyerRemaining(state,state.constructions.find(c=>c.id===d.id)));
  return remaining+(level===1&&!otherOverflow?COMMERCE_OVERFLOW:0);
}
export function currentDeliveryKey(state,playerId){return `${state.round}:${playerId}:${(state.developmentSlotsUsed||[])[playerId]||0}`;}
// Contraband partners declare capabilities on their project cards, not in route code.
export function contrabandSourceCapacity(projectOrId){
  const project=typeof projectOrId==='string'?projectById(projectOrId):projectOrId;
  return Number.isInteger(project?.contrabandStockCapacity)&&project.contrabandStockCapacity>0?project.contrabandStockCapacity:0;
}
export function acceptsContraband(projectOrId){
  const project=typeof projectOrId==='string'?projectById(projectOrId):projectOrId;
  return project?.acceptsContraband===true;
}
export function completedContrabandSources(state){
  return (state.constructions||[]).filter(c=>c.status==='complete'&&contrabandSourceCapacity(c.projectId)>0);
}
// Backward compatible historical selector; generic delivery uses the capability selector.
export function completedCustomsWarehouses(state){
  return completedContrabandSources(state).filter(c=>c.projectId==='customs_warehouse');
}
export function contrabandInventory(c){
  const capacity=contrabandSourceCapacity(c?.projectId);
  return Array.from({length:Math.max(0,Math.min(capacity,Number.isInteger(c?.contrabandStock)?c.contrabandStock:0))},()=>CONTRABAND_CARGO);
}
export function currentContrabandDeliveryKey(state,playerId){return `${state.round}:${playerId}:${(state.developmentSlotsUsed||[])[playerId]||0}`;}
// OFFICE 14: a trading company arranges unlimited public material purchases, not
// a warehouse inventory. Share the existing paid-source rules, route and Procurement.
export function completedMaterialSuppliers(state){
  return (state.constructions||[]).filter(c=>c.status==='complete'&&projectById(c.projectId)?.supply?.unlimited===true)
    .map(c=>{const p=projectById(c.projectId);return {id:c.id,name:p.name,shortName:p.name,districtId:c.districtId,
      resource:p.supply.resource,unitPrice:p.supply.unitPrice,ownerId:c.playerId,building:true,historical:'Публичные поставки'};});
}
export function materialSuppliers(state){return [...NEUTRAL_MATERIAL_SUPPLIERS,...completedMaterialSuppliers(state)];}
export function materialSupplierById(state,id){return NEUTRAL_MATERIAL_SUPPLIERS.find(n=>n.id===id)||completedMaterialSuppliers(state).find(n=>n.id===id)||null;}
export function deliverySourceInfo(state,playerId,source){
  if(!source)return null;
  if(source.kind==='goods'){
    const producer=(state.constructions||[]).find(c=>c.id===source.id&&c.status==='complete'&&pinkProducerInfo(c.projectId));
    if(!producer)return null;
    return {kind:'goods',id:producer.id,name:projectById(producer.projectId).name+' · '+(districtById(producer.districtId)?.name||producer.districtId),
      districtId:producer.districtId,inventory:pinkInventory(producer),ownerId:producer.playerId,unitPrice:0};
  }
  if(source.kind==='contraband'){
    const raven=ravenSource(state,playerId,source.id);if(raven)return raven;
    const wh=completedContrabandSources(state).find(c=>c.id===source.id);
    if(!wh)return null;
    return {kind:'contraband',id:wh.id,name:projectById(wh.projectId).name+' · '+(districtById(wh.districtId)?.name||wh.districtId),districtId:wh.districtId,inventory:contrabandInventory(wh),ownerId:wh.playerId};
  }
  if(source.kind==='stolen'){
    const lot=c02ActiveLot(state),node=LOGISTICS_NODES.find(n=>n.id===lot?.portId);
    if(!lot||!node||source.id!==lot.portId)return null;
    return {kind:'stolen',id:lot.portId,name:'Похищенная партия · '+node.name,
      districtId:node.districtId,inventory:[...lot.materials],unitPrice:0};
  }
  if(source.kind==='node'){
    const node=LOGISTICS_NODES.find(n=>n.id===source.id);
    if(!node)return null;
    return {kind:'node',id:node.id,name:node.name,districtId:node.districtId,inventory:state.logisticsSupply?.[node.id]||[]};
  }
  if(source.kind==='supplier'){
    const supplier=materialSupplierById(state,source.id);
    if(!supplier)return null;
    const maxCapacity=Math.max(...deliveryHaulerProfiles(state).map(h=>h.capacity));
    return {kind:'supplier',id:supplier.id,name:supplier.name,districtId:supplier.districtId,
      inventory:Array.from({length:maxCapacity},()=>supplier.resource),
      resource:supplier.resource,unitPrice:purchaseMaterialUnitPrice(state,source,supplier.resource),unlimited:true,building:!!supplier.building,ownerId:supplier.ownerId};
  }
  if(source.kind==='industry'){
    const plant=(state.constructions||[]).find(c=>c.id===source.id
      &&c.status==='complete'&&INDUSTRIAL_PRODUCTION[c.projectId]);
    if(!plant)return null;
    const output=INDUSTRIAL_PRODUCTION[plant.projectId];
    return {kind:'industry',id:plant.id,name:projectById(plant.projectId).name+' · '+districtById(plant.districtId).name,
      districtId:plant.districtId,inventory:industrialInventory(plant),resource:output.resource,
      ownerId:plant.playerId,unitPrice:RESOURCE_PRICES[output.resource]};
  }
  if(source.kind==='warehouse'){
    const wh=(state.constructions||[]).find(c=>c.id===source.id&&c.playerId===playerId&&isWarehouseConstruction(c)&&c.status==='complete');
    if(!wh)return null;
    return {kind:'warehouse',id:wh.id,name:`Warehouse · ${districtById(wh.districtId)?.name||wh.districtId}`,districtId:wh.districtId,inventory:warehouseInventory(wh)};
  }
  return null;
}

export function availableDeliveryHaulers(state,playerId=currentDeveloper(state)){
  const used=new Set(state.haulersUsed||[]);
  return deliveryHaulerProfiles(state,playerId).map(h=>({...h,available:!h.limited||!used.has(h.id)}));
}

function hasMaterials(inventory,cargo){
  const have=materialCounts(inventory),need=materialCounts(cargo);
  return Object.entries(need).every(([type,count])=>(have[type]||0)>=count);
}

function removeMaterials(inventory,cargo){
  if(!hasMaterials(inventory,cargo))return false;
  for(const type of cargo){
    const idx=inventory.indexOf(type);
    inventory.splice(idx,1);
  }
  return true;
}

function multisetEquals(a,b){
  const ac=materialCounts(a),bc=materialCounts(b);
  const keys=new Set([...Object.keys(ac),...Object.keys(bc)]);
  return [...keys].every(k=>(ac[k]||0)===(bc[k]||0));
}

/**
 * Source-aware cash price for an ordinary purchased material.
 * Reuse this for single- and multi-source Delivery and UI estimates.
 * Research effects use the registry (P22), not hard-coded research IDs.
 * Industrial output and previously purchased inventories are not purchases
 * from a node/neutral supplier and therefore do not use this surcharge.
 */
export function purchaseMaterialUnitPrice(state,source,resource){
  const kind=source?.kind;
  let base=0;
  if(kind==='node')base=RESOURCE_PRICES[resource]??0;
  else if(kind==='supplier'){
    const supplier=materialSupplierById(state,source.id);
    base=supplier&&resource===supplier.resource?supplier.unitPrice:0;
  }else return 0;
  if(base<=0)return 0;
  // R07 describes all purchases from public suppliers, including company sources.
  const origin=kind==='node'?'logistics-node':'neutral-supplier';
  const extra=RESEARCH_CARDS.reduce((sum,card)=>{
    const e=card.effect;
    return sum+(e?.type==='citywide-lumber-purchase-price-increase'
      &&e.resource===resource
      &&e.appliesToAllPlayers===true
      &&e.appliesToSources?.includes(origin)
      &&researchCardState(state,card.id)?.status==='funded'
      &&Number.isSafeInteger(e.unitPriceIncrease)&&e.unitPriceIncrease>0
        ?e.unitPriceIncrease:0);
  },0);
  return base+extra;
}

function deliveryMaterialQuote(state,source,cargo,playerId=null){
  if(source?.kind==='industry'){
    const plant=(state.constructions||[]).find(c=>c.id===source.id&&c.status==='complete'
      &&INDUSTRIAL_PRODUCTION[c.projectId]);
    if(!plant)return {gross:0,discount:0,cost:0,procurementPrices:[]};
    const output=INDUSTRIAL_PRODUCTION[plant.projectId];
    const units=(cargo||[]).filter(type=>type===output.resource).length;
    const gross=units*RESOURCE_PRICES[output.resource];
    // OFFICE 11 (27.12): author removed owner-only bundles/discounts and sale
    // commissions to reduce rule/UI overhead. Annual income rises by $1 each.
    // Regular Procurement remains a shared rule and can pay for either source.
    const procurementPrices=Array(units).fill(RESOURCE_PRICES[output.resource]);
    return {gross,discount:0,cost:gross,procurementPrices};
  }
  if(!['node','supplier'].includes(source?.kind))return {gross:0,discount:0,cost:0,procurementPrices:[]};
  const procurementPrices=(cargo||[]).map(type=>purchaseMaterialUnitPrice(state,source,type));
  const gross=procurementPrices.reduce((a,b)=>a+b,0);
  return {gross,discount:0,cost:gross,procurementPrices};
}

// One allocation rule for single-source quotes and the full multi-source route.
function procurementAllocation(state,prices){
  const eligible=prices.filter(price=>price>0).sort((a,b)=>b-a);
  const procurementUsed=Math.min(Math.max(0,state.procurementRemaining||0),eligible.length);
  const procurementDiscount=eligible.slice(0,procurementUsed).reduce((sum,price)=>sum+price,0);
  return {procurementUsed,procurementDiscount};
}

export function deliveryMaterialCost(state,source,cargo,playerId=null){
  const {procurementPrices,...quote}=deliveryMaterialQuote(state,source,cargo,playerId);
  const {procurementUsed,procurementDiscount}=procurementAllocation(state,procurementPrices);
  return {...quote,discount:quote.discount+procurementDiscount,cost:quote.cost-procurementDiscount,procurementUsed};
}

// The original source remains the first visit at routeIndex 0. Additional
// records represent one new pickup from a source at a specific route stop.
export function deliveryPickups(plan){
  if(!plan)return [];
  return [{source:plan.source,routeIndex:0,cargo:plan.cargo||[]},...(Array.isArray(plan.pickups)?plan.pickups:[])];
}
export function deliveryAllCargo(plan){return deliveryPickups(plan).flatMap(p=>p.cargo||[]);}

// Freight-only, public passive benefit: one waived edge regardless of ownership or multiple yards.
export function completedLiveryDistricts(state){
 return new Set((state?.constructions||[]).filter(c=>c.projectId===LIVERY_STABLE_ID&&c.status==='complete').map(c=>c.districtId));
}
export function freightRoadEdgeCost(state,from,to,stableDistricts=completedLiveryDistricts(state)){
 return stableDistricts.has(from)||stableDistricts.has(to)?0:paidRoadEdgeCost(state);
}
export function freightRouteCost(state,route){
 const districts=completedLiveryDistricts(state);
 return (route||[]).slice(1).reduce((sum,to,i)=>sum+freightRoadEdgeCost(state,route[i],to,districts),0);
}
export function deliveryPlanCost(state,plan){
  if(!plan)return null;
  const hauler=deliveryHauler(state,plan.haulerId,plan.playerId);
  if(!hauler)return null;
  const route=plan.route||[];
  const pickups=deliveryPickups(plan).filter(p=>p?.cargo?.length);
  const costs=pickups.map(p=>deliveryMaterialQuote(state,p.source,p.cargo,plan.playerId));
  const materialGross=costs.reduce((n,c)=>n+c.gross,0);
  const {procurementUsed,procurementDiscount}=procurementAllocation(state,costs.flatMap(c=>c.procurementPrices));
  const materialCost=materialGross-procurementDiscount;
  const loadingCost=Math.max(0,pickups.length-1)*DELIVERY_EXTRA_LOADING_COST;
  const routeCost=freightRouteCost(state,route);
  const stolenLotCost=deliveryPickups(plan).some(p=>p?.source?.kind==='stolen')?1:0;
  const marineSurcharge=e04DeliverySurcharge(state,plan);
  return {materialGross,procurementDiscount,procurementUsed,materialCost,
    haulerCost:hauler.baseCost,routeCost,loadingCost,stolenLotCost,marineSurcharge,
    total:materialCost+hauler.baseCost+routeCost+loadingCost+stolenLotCost+marineSurcharge};
}

function validateRoute(route,sourceDistrictId){
  if(!Array.isArray(route)||!route.length||route[0]!==sourceDistrictId)return false;
  if(!route.every(deliveryTraversableDistrict))return false;
  for(let i=1;i<route.length;i++){
    if(!deliveryNeighbors(route[i-1]).includes(route[i]))return false;
  }
  return true;
}

function targetDistrictId(state,target){
  if(target.kind==='commerce-export')return commerceExportDistrict(target.id);
  if(isPartnerDrop(target.kind))return partnerDropDistrict(target.kind,target.id);
  if(target.kind==='e03-aid')return E03_AID_DISTRICTS.includes(target.id)?target.id:null;
  if(target.kind==='construction'){
    return (state.constructions||[]).find(c=>c.id===target.id)?.districtId||null;
  }
  if(target.kind==='goods-sale'){
    return (state.constructions||[]).find(c=>c.id===target.id)?.districtId||null;
  }
  if(target.kind==='contraband-sale'){
    return (state.constructions||[]).find(c=>c.id===target.id)?.districtId||null;
  }
  if(target.kind==='warehouse'||target.kind==='bakery'){
    return (state.constructions||[]).find(c=>c.id===target.id)?.districtId||null;
  }
  return null;
}

// A warehouse can receive storage cargo only once it is built, including a
// direct recipe completed by this delivery at/before the storage stop. No
// projected stock from another warehouse, or from a future stop, is counted.
export function deliveryWarehouseReady(state,warehouse,route,drops,stop){
  if(!warehouse||!isWarehouseConstruction(warehouse))return false;
  if(warehouse.status==='complete')return true;
  if(warehouse.status!=='under-construction'||!Number.isInteger(stop))return false;
  const direct=(drops||[]).filter(d=>d?.kind==='construction'&&d.id===warehouse.id
    &&(d.routeIndex??route.indexOf(warehouse.districtId))<=stop
    &&Array.isArray(d.materials)).flatMap(d=>d.materials);
  if(!direct.length||!multisetEquals([...(warehouse.materialsDelivered||[]),...direct],
      projectById(warehouse.projectId)?.materials||[]))return false;
  // Both current warehouse types have U=0. A future type with a pending
  // optional reinforcement choice is not yet a guaranteed completion.
  return !(activeCompletionReinforcement(state)&&projectRisk(warehouse.projectId).earthquake>0
    &&!warehouse.earthquakeReinforcement);
}

export function validateDeliveryPlan(state,plan){
  if(!plan||!Number.isInteger(plan.playerId))return {ok:false,reason:'plan'};
  const player=state.players[plan.playerId];
  if(!player)return {ok:false,reason:'player'};
  if(!canUseFreeAction(state,plan.playerId))return {ok:false,reason:'not-active-player'};
  if(plan.commerceLevel!=null&&plan.commerceLevel!==0&&(!commerceDeliveryReady(state,plan.playerId,plan.commerceLevel)||plan.officeDelivery===true))return {ok:false,reason:'office-leader-unavailable'};
  if(plan.officeDelivery===true){
    if(!officeLeaderReady(state,plan.playerId,'dispatch',3))return {ok:false,reason:'office-leader-unavailable'};
  }else if(state.lastDeliveryKey===currentDeliveryKey(state,plan.playerId))return {ok:false,reason:'delivery-once-per-activation'};
  const hauler=deliveryHauler(state,plan.haulerId,plan.playerId);
  if(!hauler)return {ok:false,reason:'hauler'};
  if(hauler.limited&&(state.haulersUsed||[]).includes(hauler.id))return {ok:false,reason:'hauler-used'};
  const pickups=deliveryPickups(plan);
  const stolen=pickups.filter(p=>p?.source?.kind==='stolen');
  if(stolen.length){
    const lot=c02ActiveLot(state);
    if(stolen.length!==1||stolen[0]!==pickups[0]||!lot||
       stolen[0].source.id!==lot.portId||!multisetEquals(stolen[0].cargo,lot.materials))
      return {ok:false,reason:'stolen-lot'};
    // Exactly one intact two-cube bundle. No illegal double-purchase with
    // contraband in the same Delivery (the multiple ★ outcome is unapproved).
    if(deliveryAllCargo(plan).includes(CONTRABAND_CARGO))return {ok:false,reason:'illegal-mix'};
  }
  if(!Array.isArray(plan.cargo)||!plan.cargo.length)return {ok:false,reason:'cargo'};
  if(plan.pickups!==undefined&&!Array.isArray(plan.pickups))return {ok:false,reason:'pickups'};
  if(pickups.some(p=>!Array.isArray(p.cargo)||!p.cargo.length||!p.cargo.every(t=>t in RESOURCE_PRICES||t===CONTRABAND_CARGO||PINK_GOODS.includes(t))))return {ok:false,reason:'pickup-cargo'};
  const illegalCount=deliveryAllCargo(plan).filter(t=>t===CONTRABAND_CARGO).length;
  if(illegalCount>1)return {ok:false,reason:'contraband-limit'};
  if(illegalCount&&state.lastContrabandDeliveryKey===currentContrabandDeliveryKey(state,plan.playerId))return {ok:false,reason:'contraband-once-per-activation'};
  if((illegalCount||stolen.length)&&!playerWorkers(state,plan.playerId).some(w=>!w.jailed))return {ok:false,reason:'no-free-worker'};
  if((illegalCount||stolen.length)&&suspicionLevel(state,plan.playerId)===MAX_SUSPICION&&!playerWorkers(state,plan.playerId).some(w=>!w.jailed&&w.id===plan.arrestWorkerId))return {ok:false,reason:'arrest-worker'};
  const firstSource=deliverySourceInfo(state,plan.playerId,plan.source);
  if(!firstSource)return {ok:false,reason:'source'};
  const route=Array.isArray(plan.route)?plan.route:[];
  if(!validateRoute(route,firstSource.districtId))return {ok:false,reason:'route'};
  const inventories=new Map(),sources=[],seenStops=new Set();
  for(const pickup of pickups){
    const src=deliverySourceInfo(state,plan.playerId,pickup.source);
    const idx=pickup.routeIndex;
    if(!src||!Number.isInteger(idx)||idx<0||idx>=route.length||route[idx]!==src.districtId)return {ok:false,reason:'pickup-route'};
    if(src.kind==='goods'&&!pickup.cargo.every(t=>src.inventory.includes(t)))return {ok:false,reason:'source-goods'};
    if(!['goods','warehouse'].includes(src.kind)&&pickup.cargo.some(t=>PINK_GOODS.includes(t)))return {ok:false,reason:'source-goods'};
    if(src.kind!=='contraband'&&pickup.cargo.includes(CONTRABAND_CARGO))return {ok:false,reason:'source-contraband'};
    const key=src.kind+':'+src.id;
    const visitKey=key+':'+idx;
    if(seenStops.has(visitKey))return {ok:false,reason:'duplicate-pickup'};
    seenStops.add(visitKey);
    const previous=inventories.get(key)||[];
    const together=[...previous,...pickup.cargo];
    if(!src.unlimited&&!hasMaterials(src.inventory,together))return {ok:false,reason:'source-stock'};
    if(src.unlimited&&!pickup.cargo.every(type=>type===src.resource))return {ok:false,reason:'source-stock'};
    inventories.set(key,together);
    sources.push(src);
  }
  if(plan.drops!==undefined&&!Array.isArray(plan.drops))return {ok:false,reason:'drops'};
  const drops=plan.drops||[];
  if(!multisetEquals(deliveryAllCargo(plan),drops.flatMap(d=>d.materials||[])))return {ok:false,reason:'unassigned'};
  const aidDrops=drops.filter(d=>d?.kind==='e03-aid');
  if(aidDrops.length>1)return {ok:false,reason:'aid-limit'};
  const dropsByStop=new Map(),constructionDraft=new Map(),warehouseDraft=new Map(),goodsBuyerDraft=new Map();
  let overflowBuyer=null,exportUnits=0;
  for(const drop of drops){
    if(!drop||!Array.isArray(drop.materials)||!drop.materials.length)continue;
    const districtId=targetDistrictId(state,drop);
    const idx=drop.routeIndex??route.indexOf(districtId);
    if(!districtId||!Number.isInteger(idx)||idx<0||idx>=route.length||route[idx]!==districtId)return {ok:false,reason:'target-route'};
    if(!dropsByStop.has(idx))dropsByStop.set(idx,[]);
    dropsByStop.get(idx).push(...drop.materials);
    if(isPartnerDrop(drop.kind)){
      const checked=validatePartnerDrop(state,plan.playerId,{...drop,routeIndex:idx},drops,pickups,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,PINK_GOODS);if(!checked.ok)return checked;
    }else if(drop.kind==='e03-aid'){
      if(drop.materials.length<1||drop.materials.length>2)
        return {ok:false,reason:'aid-materials'};
      const check=e03ValidateMaterials(state,plan.playerId,drop.id,drop.materials,
        drop.warehouseContributions||[],pickups);
      if(!check.ok)return check;
    }else if(drop.kind==='commerce-export'){
      const t=commerceExportTargets(state,plan.playerId).find(t=>t.id===drop.id);
      if(plan.commerceLevel!==3||!t||drops.filter(d=>d.kind==='commerce-export').length!==1||drop.materials.length>t.max||drop.materials.some(t=>!PINK_GOODS.includes(t))||!Array.isArray(drop.goodsSourceIds)||drop.goodsSourceIds.length!==drop.materials.length)return {ok:false,reason:'commerce-export'};
      exportUnits=drop.materials.length;
    }else if(drop.kind==='goods-sale'){
      const target=(state.constructions||[]).find(c=>c.id===drop.id);
      if(!target||target.status!=='complete'||!goodsBuyerCapacity(target.projectId)
        ||drop.materials.some(t=>!PINK_GOODS.includes(t))||!Array.isArray(drop.goodsSourceIds)
        ||drop.goodsSourceIds.length!==drop.materials.length)return {ok:false,reason:'goods-buyer'};
      const planned=goodsBuyerDraft.get(target.id)||0;
      const overflow=planned+drop.materials.length-goodsBuyerRemaining(state,target);
      if(overflow>0){
        if(plan.commerceLevel!==1||overflow>COMMERCE_OVERFLOW||(overflowBuyer!==null&&overflowBuyer!==target.id))return {ok:false,reason:'goods-buyer-capacity'};
        overflowBuyer=target.id;
      }
      goodsBuyerDraft.set(target.id,planned+drop.materials.length);
    }else if(drop.kind==='contraband-sale'){
      const shop=(state.constructions||[]).find(c=>c.id===drop.id);
      if(!shop||!acceptsContraband(shop.projectId)||shop.status!=='complete'||drop.materials.length!==1||drop.materials[0]!==CONTRABAND_CARGO)return {ok:false,reason:'contraband-buyer'};
    }else if(drop.kind==='construction'){
      const con=(state.constructions||[]).find(c=>c.id===drop.id);
      if(!con||con.playerId!==plan.playerId||con.status!=='under-construction')return {ok:false,reason:'target'};
      const staged=[...(constructionDraft.get(con.id)||con.materialsDelivered||[]),...drop.materials];
      const recipe=projectById(con.projectId)?.materials||[];
      const required=materialCounts(recipe),counts=materialCounts(staged);
      if(Object.entries(counts).some(([t,n])=>n>(required[t]||0)))return {ok:false,reason:'target-material'};
      const completesProject=multisetEquals(staged,recipe);
      if(completesProject&&!hasRequiredConstructionWarehouse(state,con))return {ok:false,reason:'local-warehouse-required'};
      if(staged.length>CONSTRUCTION_STAGING_CAPACITY&&!completesProject)return {ok:false,reason:'target-capacity'};
      constructionDraft.set(con.id,staged);
    }else if(drop.kind==='bakery'){
      const bakery=(state.constructions||[]).find(c=>c.id===drop.id);
      if(!bakery||bakery.playerId!==plan.playerId||bakery.projectId!=='bakery'||bakery.status!=='complete')return {ok:false,reason:'target'};
      if(usesE614(state)&&bakery.bakeryUsedRound===state.round)return {ok:false,reason:'bakery-used'};
      if(drop.materials.some(t=>t!=='Lumber'))return {ok:false,reason:'target-material'};
      const staged=[...(warehouseDraft.get('bakery:'+bakery.id)||bakeryInventory(bakery)),...drop.materials];
      if(staged.length>1)return {ok:false,reason:'target-capacity'};
      warehouseDraft.set('bakery:'+bakery.id,staged);
    }else if(drop.kind==='warehouse'){
      const wh=(state.constructions||[]).find(c=>c.id===drop.id);
      if(!wh||wh.playerId!==plan.playerId||!deliveryWarehouseReady(state,wh,route,drops,idx))return {ok:false,reason:'target'};
      if(pickups.some(p=>p.source.kind==='warehouse'&&p.source.id===wh.id))return {ok:false,reason:'same-warehouse'};
      const stored=[...(warehouseDraft.get(wh.id)||warehouseInventory(wh)),...drop.materials];
      if(drop.materials.some(t=>!(t in RESOURCE_PRICES)&&!PINK_GOODS.includes(t)))return {ok:false,reason:'target-material'};
      if(drop.materials.some(t=>PINK_GOODS.includes(t))){
        if(!coldStorageActive(state,plan.playerId))return {ok:false,reason:'cold-storage-inactive'};
        // Pink stock is private; never confiscate a rival's freely tradable goods.
        if(!Array.isArray(drop.goodsSourceIds)||drop.goodsSourceIds.length!==drop.materials.length||
          drop.materials.some((t,k)=>PINK_GOODS.includes(t)&&!state.constructions.some(c=>c.id===drop.goodsSourceIds[k]&&c.playerId===plan.playerId)))return {ok:false,reason:'cold-storage-owner'};
      }
      if(stored.length>warehouseStorageCapacity(wh))return {ok:false,reason:'target-capacity'};
      warehouseDraft.set(wh.id,stored);
    }else return {ok:false,reason:'target'};
  }
  if((plan.commerceLevel===1&&overflowBuyer===null)||(plan.commerceLevel===3&&!exportUnits))return {ok:false,reason:'commerce-unused'};
  // At each stop, unload existing cargo before loading more; this allows a full
  // wagon to replenish in the same district without exceeding its capacity.
  let onBoard=[],peakLoad=0;
  // Preserve producer identity on every pink cube, including multi-source
  // routes and unloading before additional pickups at the same stop.
  const pickupUnits=p=>p.cargo.map(t=>({type:t,sourceId:PINK_GOODS.includes(t)?p.source.id:null,exportable:t==='Steel'&&['node','warehouse'].includes(p.source.kind)}));
  for(let idx=0;idx<route.length;idx++){
    if(idx===0){
      onBoard.push(...pickupUnits(pickups[0]));peakLoad=Math.max(peakLoad,onBoard.length);
      if(onBoard.length>hauler.capacity)return {ok:false,reason:'capacity'};
    }
    const remaining=[];
    for(const drop of drops.filter(d=>(d.routeIndex??route.indexOf(targetDistrictId(state,d)))===idx)){
      for(let k=0;k<drop.materials.length;k++){
        const type=drop.materials[k],sourceId=PINK_GOODS.includes(type)?drop.goodsSourceIds?.[k]:null;
        if(PINK_GOODS.includes(type)&&!sourceId)return {ok:false,reason:'source-goods'};
        remaining.push({type,sourceId,exportOnly:drop.kind==='partner-export'});
      }
    }
    // A district can contain multiple separate loading points. Unload the
    // matching cargo before the next pickup, rather than bundling all of
    // the district's additional pickups into an impossible single load.
    const unloadAvailable=()=>{
      for(let k=0;k<remaining.length;){
        const {type,sourceId,exportOnly}=remaining[k];
        const matches=unit=>unit.type===type&&(!PINK_GOODS.includes(type)||unit.sourceId===sourceId)&&(!exportOnly||unit.exportable);
        let pos=type==='Steel'&&!exportOnly?onBoard.findIndex(unit=>matches(unit)&&!unit.exportable):-1;
        if(pos<0)pos=onBoard.findIndex(matches);
        if(pos<0){k++;continue;}
        onBoard.splice(pos,1);remaining.splice(k,1);
      }
    };
    unloadAvailable();
    for(const pickup of pickups.slice(1).filter(p=>p.routeIndex===idx)){
      onBoard.push(...pickupUnits(pickup));peakLoad=Math.max(peakLoad,onBoard.length);
      if(onBoard.length>hauler.capacity)return {ok:false,reason:'capacity'};
      unloadAvailable();
    }
    if(remaining.length)return {ok:false,reason:'unload-before-pickup'};
  }
  if(onBoard.length)return {ok:false,reason:'unassigned'};
  const cost=deliveryPlanCost(state,plan);
  if(!cost)return {ok:false,reason:'cost'};
  if(player.capital<cost.total)return {ok:false,reason:'capital',cost};
  if(illegalCount&&drops.filter(d=>d.kind==='contraband-sale').length!==1)return {ok:false,reason:'contraband-destination'};
  return {ok:true,cost,source:firstSource,sources,hauler,peakLoad,overflowBuyer,exportUnits};
}

export function executeDelivery(state,plan){
  const criminal=deliveryAllCargo(plan).includes(CONTRABAND_CARGO)||
    deliveryPickups(plan).some(p=>p?.source?.kind==='stolen');
  if(criminal){
    const result=resolveCriminalAction(state,plan.playerId,{mode:'free',arrestWorkerId:plan.arrestWorkerId,suspicionGain:1,
      perform:draft=>executeDeliveryCore(draft,plan)});
    return result.ok?{...result.effect,criminal:result,arrested:result.arrested}:result;
  }
  return executeDeliveryCore(state,plan);
}
function executeDeliveryCore(state,plan){
  const check=validateDeliveryPlan(state,plan);
  if(!check.ok)return check;
  const {source,hauler,cost}=check;
  const pickups=deliveryPickups(plan);
  for(const pickup of pickups){
    const src=deliverySourceInfo(state,plan.playerId,pickup.source);
    if(src.kind==='supplier'||src.kind==='stolen')continue;
    const inv=src.kind==='node'?state.logisticsSupply[src.id]:
      src.kind==='contraband'||src.kind==='goods'?null:
      src.kind==='warehouse'?warehouseInventory(state.constructions.find(c=>c.id===src.id)):
      src.kind==='industry'?industrialInventory(state.constructions.find(c=>c.id===src.id)):null;
    if(src.kind==='goods'){
      const producer=state.constructions.find(c=>c.id===src.id);
      const info=pinkProducerInfo(producer.projectId);
      producer[info.field]=Math.max(0,(producer[info.field]||0)-pickup.cargo.length);
    }else if(src.kind==='contraband'){
      if(src.raven)consumeRavenCargo(state,plan.playerId,pickup.cargo.length);
      else{const con=state.constructions.find(c=>c.id===src.id);con.contrabandStock=Math.max(0,(con.contrabandStock||0)-pickup.cargo.length);}
    }else removeMaterials(inv,pickup.cargo);
  }
  const player=state.players[plan.playerId];
  player.capital-=cost.total;
  // Statistics change only for actual, validated marine deliveries, never estimates.
  if(cost.marineSurcharge){
    const ledger=state.newsE04Strike?.round===state.round?state.newsE04Strike:
      {round:state.round,resolution:null,marineDeliveries:0,surchargePaid:0};
    ledger.marineDeliveries=(ledger.marineDeliveries||0)+1;
    ledger.surchargePaid=(ledger.surchargePaid||0)+cost.marineSurcharge;
    state.newsE04Strike=ledger;
  }
  const stolen=pickups.find(p=>p.source.kind==='stolen');
  if(stolen){
    const incident=state.newsC02Incident;
    incident.status='kept';incident.claimedBy=plan.playerId;
    incident.claim={mode:'kept',playerId:plan.playerId,round:state.round,cost:1,
      materials:[...incident.materials],haulerId:hauler.id,route:[...plan.route],
      deliveryTotal:cost.total};
    logEvent(state,player.name+' выкупает за $1 и присваивает всю похищенную партию '+
      incident.materials.map(materialNameRu).join(' + ')+'. Подозрение: +1 ★ (с возможным арестом).','bad');
  }
  consumePartnerHauler(state,plan.playerId,hauler,check.peakLoad,deliveryAllCargo(plan).length);
  if(hauler.limited){state.haulersUsed=state.haulersUsed||[];state.haulersUsed.push(hauler.id);}
  if(cost.procurementUsed)state.procurementRemaining=Math.max(0,(state.procurementRemaining||0)-cost.procurementUsed);
  const constructionIds=[],newWarehouseDrops=[];
  for(const drop of plan.drops||[]){
    if(isPartnerDrop(drop.kind)){settlePartnerDrop(state,plan.playerId,drop,LOGISTICS_NODES,f03CurrentPortIncident(state)?.portId,PINK_GOODS);}
    else if(drop.kind==='e03-aid'){
      for(const item of drop.warehouseContributions||[]){
        const wh=state.constructions.find(c=>c.id===item.warehouseId);
        removeMaterials(wh.warehouseInventory,[item.type]);
      }
      e03Award(state,plan.playerId,drop.id,
        [...drop.materials,...(drop.warehouseContributions||[]).map(x=>x.type)],
        (drop.warehouseContributions||[]).length?'delivery-and-warehouse':'delivery',
        drop.warehouseContributions||[]);
    }else if(drop.kind==='construction'){
      const con=state.constructions.find(c=>c.id===drop.id);
      con.materialsDelivered=con.materialsDelivered||[];
      con.materialsDelivered.push(...drop.materials);
      if(!constructionIds.includes(con.id))constructionIds.push(con.id);
    }else if(drop.kind==='commerce-export'){
      for(let i=0;i<drop.materials.length;i++){
        const producer=state.constructions.find(c=>c.id===drop.goodsSourceIds[i]);
        player.capital+=PINK_CARRIER_PAYMENT;state.players[producer.playerId].capital+=1;
      }
      if(drop.materials.length===COMMERCE_EXPORT_LIMIT)player.prestige+=1;
      logEvent(state,player.name+': экспорт розовых товаров ×'+drop.materials.length+' · +$'+(PINK_CARRIER_PAYMENT*drop.materials.length)+' перевозчику'+(drop.materials.length===COMMERCE_EXPORT_LIMIT?' · +1 VP':'')+'.','good');
    }else if(drop.kind==='goods-sale'){
      const receiving=state.constructions.find(c=>c.id===drop.id);
      receiving.goodsIntakeCount=Math.min(goodsBuyerCapacity(receiving.projectId),goodsBuyerUsed(state,receiving)+drop.materials.length);
      receiving.goodsIntakeRound=state.round;
      for(let i=0;i<drop.goodsSourceIds.length;i++){
        const sourceId=drop.goodsSourceIds[i],product=drop.materials[i];
        const producer=state.constructions.find(c=>c.id===sourceId);
        player.capital+=PINK_CARRIER_PAYMENT;
        state.players[producer.playerId].capital+=1;
        state.players[receiving.playerId].capital+=1;
        logEvent(state,`${player.name}: ${pinkCargoLabel(product)} от «${projectById(producer.projectId).name}» доставлено в «${projectById(receiving.projectId).name}»: перевозчик +$3, производитель +$1, получатель +$1.`,'good');
      }
    }else if(drop.kind==='contraband-sale'){
      const receiving=state.constructions.find(c=>c.id===drop.id);
      const origin=pickups.find(p=>p.cargo.includes(CONTRABAND_CARGO));
      const sourceOwner=deliverySourceInfo(state,plan.playerId,origin.source).ownerId;
      player.capital+=CONTRABAND_CARRIER_PAYMENT;
      state.players[sourceOwner].capital+=1;
      state.players[receiving.playerId].capital+=1;
      state.lastContrabandDeliveryKey=currentContrabandDeliveryKey(state,plan.playerId);
      logEvent(state,`${player.name}: контрабанда продана в «${projectById(receiving.projectId).name}» — перевозчик +${CONTRABAND_CARRIER_PAYMENT}, источник +$1, получатель +$1; +1 ★ организатору.`,'bad');
    }else if(drop.kind==='bakery'){
      bakeryInventory(state.constructions.find(c=>c.id===drop.id)).push(...drop.materials);
      if(usesE614(state)){
        state.pendingBakeryRewards=state.pendingBakeryRewards||[];
        if(!state.pendingBakeryRewards.includes(drop.id))state.pendingBakeryRewards.push(drop.id);
      }
    }else if(drop.kind==='warehouse'){
      const wh=state.constructions.find(c=>c.id===drop.id);
      if(wh.status==='complete')warehouseInventory(wh).push(...drop.materials);
      else newWarehouseDrops.push({wh,materials:drop.materials});
    }
  }
  if(plan.commerceLevel===1||plan.commerceLevel===3){
    spendOfficeLeader(state,plan.playerId,'commerce',plan.commerceLevel);
    logEvent(state,player.name+': коммерческий отдел · '+(plan.commerceLevel===1?'оптовый сбыт':'экспорт товаров')+'.','accent');
  }
  if(plan.officeDelivery===true){
    spendOfficeLeader(state,plan.playerId,'dispatch',3);
    logEvent(state,player.name+': руководитель организовал дополнительную доставку через диспетчерскую.','accent');
  }else state.lastDeliveryKey=currentDeliveryKey(state,plan.playerId);
  const routeText=(plan.route||[]).map(id=>districtById(id)?.name||id).join(' → ');
  const pickupText=pickups.map(p=>p.source.kind==='stolen'?('Похищенная партия · '+(LOGISTICS_NODES.find(n=>n.id===p.source.id)?.name||p.source.id)):(deliverySourceInfo(state,plan.playerId,p.source)?.name||p.source.id)).join(' + ');
  const dropText=(plan.drops||[]).map(d=>{
    const con=d.kind==='e03-aid'?null:state.constructions.find(c=>c.id===d.id);
    const districtName=d.kind==='commerce-export'?districtById(commerceExportDistrict(d.id))?.name:isPartnerDrop(d.kind)?districtById(partnerDropDistrict(d.kind,d.id))?.name:d.kind==='e03-aid'?districtById(d.id)?.name:districtById(con?.districtId)?.name;
    const dest=d.kind==='commerce-export'?'Экспорт товаров':d.kind==='partner-northern'?'Northern Supply':d.kind==='partner-export'?'Экспорт стали':d.kind==='partner-grid'?'Электрификация':d.kind==='e03-aid'?'Фонд помощи E03':
      d.kind==='warehouse'?'Warehouse':d.kind==='bakery'?'Пекарня':'«'+(projectById(con?.projectId)?.name||'стройка')+'»';
    const count=materialCounts(d.materials);
    return dest+' ('+districtName+'): '+Object.entries(count).map(([t,n])=>materialNameRu(t)+' ×'+n).join(', ');
  }).join('; ');
  logEvent(state,`${player.name} выполняет Delivery: ${pickupText}; ${hauler.name}; маршрут ${routeText}; разгрузка: ${dropText}; закупка $${cost.materialCost} + перевозчик $${cost.haulerCost} + дорога $${cost.routeCost} + доп. погрузки $${cost.loadingCost} + выкуп $${cost.stolenLotCost||0} + забастовка E04 $${cost.marineSurcharge||0} = $${cost.total}.`,'accent');
  // A real supply port loads freight; export-only Gas House Cove is not a trigger.
  const portDistricts=new Set(pickups.map(p=>['node','stolen'].includes(p.source.kind)?LOGISTICS_NODES.find(n=>n.id===p.source.id):null)
    .filter(n=>n?.kind.includes('port')).map(n=>n.districtId));
  state.pendingSailorRecruitments=state.pendingSailorRecruitments||[];
  for(const con of state.constructions||[]){
    if(con.projectId!=='sailorlodging'||con.status!=='complete'||!portDistricts.has(con.districtId)
      ||con.sailorRecruitmentRound===state.round||state.pendingSailorRecruitments.includes(con.id))continue;
    state.pendingSailorRecruitments.push(con.id);
    logEvent(state,`Матросская ночлежка ${districtById(con.districtId)?.name}: портовая погрузка завершена, владелец выбирает вид вербовки.`,'accent');
  }
  const completed=[];
  for(const id of constructionIds){
    const con=state.constructions.find(c=>c.id===id);
    if(completeConstruction(state,con).ok)completed.push(id);
  }
  // Direct recipe completion was validated above; store the remaining
  // cargo only after the normal completion hooks have created the warehouse.
  // It cannot be used to complete itself or other projects during this trip.
  for(const {wh,materials} of newWarehouseDrops)
    warehouseInventory(wh).push(...materials);
  return {ok:true,cost,completed,hauler,source,
    pendingReinforcements:[...(state.pendingReinforcements||[])]};
}

export function currentSailorRecruitment(state){
  return (state.pendingSailorRecruitments||[]).map(id=>(state.constructions||[]).find(c=>c.id===id))
    .find(con=>con&&con.status==='complete'&&con.projectId==='sailorlodging'&&con.sailorRecruitmentRound!==state.round)||null;
}
// Stage E / sailors: an automatic choice after ANY player's port pickup is not
// an ordinary own-turn free action. Reuse the common C1.2 arrest sanction, but
// retain the original off-turn, once-per-building port-trigger contract.
export function resolveSailorRecruitment(state,constructionId,mode,arrestWorkerId=null){
  const current=currentSailorRecruitment(state);
  if(!current||current.id!==constructionId||state.phase!=='development')return {ok:false,reason:'no-pending'};
  if(!['lawful','illegal'].includes(mode))return {ok:false,reason:'mode'};
  const owner=state.players[current.playerId];
  if(!owner)return {ok:false,reason:'owner'};
  const illegal=mode==='illegal';
  const unjailed=playerWorkers(state,owner.id).filter(w=>!w.jailed);
  if(illegal&&!unjailed.length)return {ok:false,reason:'no-free-worker'};
  const suspicionBefore=suspicionLevel(state,owner.id);
  const caught=illegal&&suspicionBefore===MAX_SUSPICION;
  if(caught&&!unjailed.some(w=>w.id===arrestWorkerId))return {ok:false,reason:'arrest-worker'};
  const gain=illegal?6:2;
  // Validate first so a rejected choice cannot consume a trigger or grant cash.
  // Criminal benefit resolves before the C1.2 arrest, even on 3 stars.
  owner.capital+=gain;
  let arrest=null;
  if(caught){
    arrest=arrestWorkerWithSanctions(state,owner.id,arrestWorkerId);
    if(!arrest.ok)throw new Error('Sailor arrest invariant violated after validation');
  }else if(illegal)changeSuspicion(state,owner.id,1);
  current.sailorRecruitmentRound=state.round;
  state.pendingSailorRecruitments.shift();
  logEvent(state,`${owner.name} — ${illegal?'незаконная вербовка':'законный найм'} в ${districtById(current.districtId).name}: +$${gain}${illegal?(caught?', арест представителя #'+arrest.worker.number+' (подозрение → 0)':' и подозрение '+suspicionBefore+'→'+owner.suspicion):''}.`,illegal?'bad':'accent');
  return {ok:true,playerId:owner.id,capital:gain,mode,
    suspicionBefore,suspicionAfter:suspicionLevel(state,owner.id),arrested:caught,arrest};
}

export function currentPressCampaign(state){
  return (state.pendingPressCampaigns||[]).map(id=>(state.constructions||[]).find(c=>c.id===id))
    .find(c=>c&&c.projectId==='press_tower'&&c.status==='complete'&&c.pressCampaignRound!==state.round)||null;
}
export function resolvePressCampaign(state,constructionId,choice){
  const c=currentPressCampaign(state);
  if(!c||c.id!==constructionId||state.phase!=='development'||!state.developmentComplete||state.newsLastResolvedRound!==state.round)return {ok:false,reason:'no-pending'};
  if(!['cash','influence'].includes(choice))return {ok:false,reason:'choice'};
  const player=state.players[c.playerId];
  if(choice==='influence'&&player.capital<2)return {ok:false,reason:'capital'};
  if(choice==='cash')player.capital+=2;
  else{player.capital-=2;moveInfluence(state,player.id,1);}
  c.pressCampaignRound=state.round;
  state.pendingPressCampaigns.shift();
  logEvent(state,`${player.name}: газетная кампания «${projectById(c.projectId).name}» — ${choice==='cash'?'+$2':'−$2, +1 Влияние'}.`,'accent');
  return {ok:true,choice,playerId:c.playerId};
}

// This card counts nearby standard outpatient posts as well as clinics,
// including other owners, regardless of their general service-access radius.
export function hasMedicalNeighborAtPharmacyCompletion(state,construction){
  if(construction?.projectId!=='chinese_herbal_pharmacy'||!districtById(construction.districtId))return false;
  const nearby=new Set([construction.districtId,...districtNeighbors(construction.districtId)]);
  return (state.constructions||[]).some(c=>c.status==='complete'
    &&nearby.has(c.districtId)&&serviceFamilyForProject(c.projectId)==='clinic');
}
// Historical saves from the dynamic-rule version had no completion snapshot.
// Freeze their currently observable income once. Past clinic positions cannot
// be reconstructed from an ordinary saved game.
export function migrateHerbalPrivatePracticeSnapshot(state){
  if(state.herbalPrivatePracticeSnapshotV1===true)return 0;
  let updated=0;
  for(const con of state.constructions||[]){
    if(con.projectId!=='chinese_herbal_pharmacy'||con.status!=='complete'
      ||con.herbalPrivatePracticeBonus===0||con.herbalPrivatePracticeBonus===1)continue;
    con.herbalPrivatePracticeBonus=hasMedicalNeighborAtPharmacyCompletion(state,con)?1:0;
    updated++;
  }
  state.herbalPrivatePracticeSnapshotV1=true;
  return updated;
}
export function herbalPharmacyIncomeBonus(state,construction){
  return construction?.projectId==='chinese_herbal_pharmacy'
    &&construction.status==='complete'
    &&construction.herbalPrivatePracticeBonus===1?1:0;
}
/**
 * R04 medical-network Income is a computed building bonus, not a saved grant.
 * Each completed clinic / standard outpatient earns at most one bonus while
 * at least one completed residential or mixed-residential building is nearby.
 * Adding more neighbors never multiplies the bonus. Annual settlement uses
 * existing buildingIncome -> grossRoundIncome -> roundIncome exactly once.
 * For future programs register a new effect.type, not another annual payout.
 */
export function researchClinicIncomeBonus(state,construction){
  if(!construction||construction.status!=='complete'
    ||!STANDARD_SERVICE_FAMILIES.clinic.includes(construction.projectId))return 0;
  const card=RESEARCH_CARDS.find(c=>c.effect?.type==='clinic-income-if-near-residential'
    &&researchCardState(state,c.id)?.status==='funded');
  const effect=card?.effect;
  if(!effect||effect.eligibleDistrictScope!=='own-or-adjacent'
    ||effect.eligibleResidentialStatus!=='complete'
    ||effect.residenceCanBelongToAnyPlayer!==true)return 0;
  const nearby=new Set([construction.districtId,...districtNeighbors(construction.districtId)]);
  const hasResidence=(state.constructions||[]).some(c=>
    c.status==='complete'&&nearby.has(c.districtId)&&projectTypes(c.projectId).includes('Жилое'));
  if(!hasResidence)return 0;
  const amount=effect.annualIncomePerEligibleClinic,cap=effect.maxIncomePerClinicPerYear;
  return Number.isInteger(amount)&&amount>0&&Number.isInteger(cap)&&cap>0
    ?Math.min(amount,cap):0;
}
export function buildingIncome(state,playerId){
  return (state.constructions||[]).filter(c=>c.playerId===playerId&&c.status==='complete')
    .reduce((sum,c)=>sum+(projectById(c.projectId)?.completionIncomeByCategory?(Number.isInteger(c.fixedIncome)?c.fixedIncome:1):(projectById(c.projectId)?.income||0))+canneryIncomeBonus(state,c)+herbalPharmacyIncomeBonus(state,c)+researchClinicIncomeBonus(state,c)+(c.projectId==='wagonboarding'?Math.max(0,Math.min(WAGON_MAX_LEVEL,c.wagonLevel||1)-1):0)+workforceIncomeBonus(state,c),0);
}

export function advertisingIncomeBonus(state,playerId){
  const bonus=state.players?.[playerId]?.advertisingIncomeBonus;
  return Number.isInteger(bonus)?Math.max(0,bonus):0;
}

// Only the isolated bot playtest can set this explicit balance adjustment.
export function debugIncomeAdjustment(state,playerId){
  const n=state.players?.[playerId]?.debugIncomeAdjustment;
  return Number.isSafeInteger(n)?n:0;
}
export function grossRoundIncome(state,playerId){
  return baseRoundIncome(state)+buildingIncome(state,playerId)+advertisingIncomeBonus(state,playerId)+debugIncomeAdjustment(state,playerId)+partnerIncomeBonus(state,playerId);
}

export function roundIncome(state,playerId){
  return Math.max(0,grossRoundIncome(state,playerId)-loanInterest(state,playerId)-partnerIncomePenalty(state,playerId)-Math.max(0,state.players[playerId]?.fireIncomePenalty||0)-Math.max(0,state.players[playerId]?.breadIncomePenalty||0));
}

/** Standalone main action: move exactly one adjacent district, with no income or reward. */
export function moveWorker(state,playerId,targetDistrictId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const worker=activeWorker(state,playerId);
  if(!targetDistrictId||targetDistrictId===worker.districtId)return {ok:false,reason:'no-movement'};
  if(!workerCanReachDistrict(state,playerId,targetDistrictId,worker.id))return {ok:false,reason:'worker-range',districtId:targetDistrictId};
  const player=state.players[playerId];
  const consumed=consumeMainAction(state,playerId,targetDistrictId);
  if(!consumed.ok)return consumed;
  logEvent(state,`${player.name} использует Перемещение.${workerMovementText(consumed)}`,'accent');
  return {ok:true,worker:consumed.worker,from:consumed.from,to:consumed.to};
}

export function takeBankLoan(state,playerId,bankConstructionId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const bank=(state.constructions||[]).find(c=>c.id===bankConstructionId&&c.projectId==='bank'&&c.status==='complete');
  if(!bank)return {ok:false,reason:'no-bank'};
  if(!workerCanReachDistrict(state,playerId,bank.districtId))return {ok:false,reason:'worker-range',districtId:bank.districtId};
  if(actionSpaceOccupant(state,bankConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  player.loans=player.loans||[];
  if(player.loans.length>=MAX_ACTIVE_LOANS)return {ok:false,reason:'max-loans'};
  const received=BANK_LOAN_CASH;
  const consumed=consumeMainAction(state,playerId,bank.districtId);
  if(!consumed.ok)return consumed;
  const loan={id:`L${state.nextLoanId||1}`,received,takenRound:state.round};
  state.nextLoanId=(state.nextLoanId||1)+1;
  player.loans.push(loan);
  player.capital+=received;
  occupyActionSpace(state,bankConstructionId,playerId,consumed.worker);
  const owner=state.players[bank.playerId];
  if(!usesE614(state)&&bank.playerId!==playerId){
    owner.capital+=1;
    logEvent(state,`${owner.name} получает $1 из банка: другой игрок использовал его Bank.`,'good');
  }
  logEvent(state,`${player.name} берёт Bank Loan: +$${received}, постоянный Income −$1.${workerMovementText(consumed)}`,'accent');
  return {ok:true,received,loan,worker:consumed.worker};
}

export function takeBureauContract(state,playerId,bureauConstructionId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const bureau=(state.constructions||[]).find(c=>c.id===bureauConstructionId&&c.projectId==='bureau'&&c.status==='complete');
  if(!bureau)return {ok:false,reason:'no-bureau'};
  if(!workerCanReachDistrict(state,playerId,bureau.districtId))return {ok:false,reason:'worker-range',districtId:bureau.districtId};
  if(actionSpaceOccupant(state,bureauConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  if((player.bureauContracts||0)>=1)return {ok:false,reason:'has-contract'};
  const consumed=consumeMainAction(state,playerId,bureau.districtId);
  if(!consumed.ok)return consumed;
  player.bureauContracts=1;
  occupyActionSpace(state,bureauConstructionId,playerId,consumed.worker);
  const owner=state.players[bureau.playerId];
  if(!usesE614(state)&&bureau.playerId!==playerId&&!state.bureauOwnerRewarded?.[bureau.playerId]){
    state.bureauOwnerRewarded=state.bureauOwnerRewarded||{};
    state.bureauOwnerRewarded[bureau.playerId]=true;
    owner.capital+=1;
    logEvent(state,`${owner.name} получает $1: другой игрок использовал его Construction Bureau.`,'good');
  }
  const freeLand=usesE614(state);
  logEvent(state,`${player.name} получает контракт бюро: ${freeLand?'один платный участок на выбор за $0, контракт сохраняется между годами':'следующая платная земля дешевле до $2'}.${workerMovementText(consumed)}`,'accent');
  return freeLand?{ok:true,freeLand:true,worker:consumed.worker}:{ok:true,discount:BUREAU_LAND_DISCOUNT,worker:consumed.worker};
}

// Procurement is temporary: spending a representative can only be useful
// while an ordinary or an unlocked leader delivery remains in this activation.
export function shoppingDeliveryAvailable(state,playerId){
  return canUseFreeAction(state,playerId)&&(
    state.lastDeliveryKey!==currentDeliveryKey(state,playerId)||
    officeLeaderReady(state,playerId,'dispatch',3));
}
export function useShoppingProcurement(state,playerId,shopsConstructionId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const shops=(state.constructions||[]).find(c=>c.id===shopsConstructionId&&c.projectId==='shops'&&c.status==='complete');
  if(!shops)return {ok:false,reason:'no-shops'};
  if(!workerCanReachDistrict(state,playerId,shops.districtId))return {ok:false,reason:'worker-range',districtId:shops.districtId};
  if(actionSpaceOccupant(state,shopsConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  if(player.capital<1)return {ok:false,reason:'capital'};
  const hasConstruction=(state.constructions||[]).some(c=>c.playerId===playerId&&c.status==='under-construction');
  if(!hasConstruction)return {ok:false,reason:'no-construction'};
  if(!shoppingDeliveryAvailable(state,playerId))return {ok:false,reason:'no-delivery-left'};
  const consumed=consumeMainAction(state,playerId,shops.districtId);
  if(!consumed.ok)return consumed;
  player.capital-=1;
  const owner=state.players[shops.playerId];
  if(!usesE614(state)&&shops.playerId!==playerId)owner.capital+=1;
  occupyActionSpace(state,shopsConstructionId,playerId,consumed.worker);
  state.procurementRemaining=2;
  state.procurementSource=shopsConstructionId;
  if(usesE614(state)){
    logEvent(state,`${player.name} тратит $1 в банк на Procurement через Торговый ряд: до 2 платных стройматериалов бесплатно из любых источников в этой активации; транспорт оплачивается.${workerMovementText(consumed)}`,'accent');
  }else if(shops.playerId!==playerId){
    logEvent(state,`${player.name} платит $1 Торговому ряду игрока ${owner.name} и получает Procurement: до 2 платных стройматериалов бесплатно из любых источников в этой активации; транспорт оплачивается.${workerMovementText(consumed)}`,'accent');
  }else{
    logEvent(state,`${player.name} тратит $1 на Procurement через собственный Торговый ряд: до 2 платных стройматериалов бесплатно из любых источников в этой активации; транспорт оплачивается.${workerMovementText(consumed)}`,'accent');
  }
  return {ok:true,materials:2,cost:1,worker:consumed.worker};
}

// Sell any unstarted hand project through a completed commission house.

export function firehouseHasWorkshop(state,firehouseId){
  const house=(state.constructions||[]).find(c=>c.id===firehouseId&&c.projectId==='firehouse'&&c.status==='complete');
  if(!house)return false;
  const eligible=new Set([house.districtId,...districtNeighbors(house.districtId)]);
  return (state.constructions||[]).some(c=>c.projectId==='fireworkshop'&&c.status==='complete'&&eligible.has(c.districtId));
}
export function firehouseInspectionDistricts(state,firehouseId){
  const house=(state.constructions||[]).find(c=>c.id===firehouseId&&c.projectId==='firehouse'&&c.status==='complete');
  if(!house)return [];
  return serviceCoverageDistricts(house.projectId,house.districtId).filter(id=>districtById(id)?.buildable!==false);
}
export function firehouseUpgradeCandidates(state,playerId,firehouseId){
  const house=(state.constructions||[]).find(c=>c.id===firehouseId&&c.projectId==='firehouse'&&c.status==='complete');
  if(!house)return [];
  const eligible=new Set(serviceCoverageDistricts(house.projectId,house.districtId).filter(id=>districtById(id)?.buildable!==false));
  return (state.constructions||[]).filter(c=>c.status==='complete'&&eligible.has(c.districtId)
    &&c.playerId===playerId&&!c.fireSafetyModernized&&constructionFireRisk(c)>0);
}
export function firehouseInspectionTargets(state,firehouseId,districtId){
  if(!firehouseInspectionDistricts(state,firehouseId).includes(districtId))return [];
  const candidates=(state.constructions||[]).filter(c=>c.status==='complete'&&c.districtId===districtId
    &&!c.fireSafetyModernized&&constructionFireRisk(c)>=2);
  const max=Math.max(0,...candidates.map(constructionFireRisk));
  return max>=2?candidates.filter(c=>constructionFireRisk(c)===max):[];
}
// Main worker action; firehouse is a public action space, one use per year.
// Every tied worst offender is upgraded, including the inspecting player's.
// For a shortfall, take all cash then apply one permanent −$1 annual income
// penalty per owner for this inspection, not per tied building.
export function useFirehouseAction(state,playerId,firehouseId,kind,targetId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const house=(state.constructions||[]).find(c=>c.id===firehouseId&&c.projectId==='firehouse'&&c.status==='complete');
  if(!house)return {ok:false,reason:'no-firehouse'};
  if(!workerCanReachDistrict(state,playerId,house.districtId))return {ok:false,reason:'worker-range'};
  if(actionSpaceOccupant(state,firehouseId)!=null)return {ok:false,reason:'occupied'};
  if(kind!=='upgrade'&&kind!=='inspect')return {ok:false,reason:'action'};
  let targets,fee=0,districtId=house.districtId;
  if(kind==='upgrade'){
    targets=firehouseUpgradeCandidates(state,playerId,firehouseId).filter(c=>c.id===targetId);
    if(targets.length!==1)return {ok:false,reason:'no-upgrade-target'};
    districtId=targets[0].districtId;
    fee=firehouseHasWorkshop(state,firehouseId)?1:2;
    if(state.players[playerId].capital<fee)return {ok:false,reason:'capital'};
  }else{
    districtId=targetId;
    if(!firehouseInspectionDistricts(state,firehouseId).includes(districtId))return {ok:false,reason:'district'};
    targets=firehouseInspectionTargets(state,firehouseId,districtId);
    if(!targets.length)return {ok:false,reason:'no-violations'};
  }
  const consumed=consumeMainAction(state,playerId,house.districtId);
  if(!consumed.ok)return consumed;
  const fireBefore=districtRisk(state,districtId)?.fire.raw;
  const impacts=[];
  if(kind==='upgrade'){
    const target=targets[0];
    state.players[playerId].capital-=fee;
    modernizeFireRisk(state,target);
    completeF04NoticeFromModernization(state,target.id);
    impacts.push({playerId,cost:fee,paid:fee,incomePenalty:0,influenceDelta:0,constructionIds:[target.id]});
  }else{
    const owners=[...new Set(targets.map(c=>c.playerId))];
    for(const pid of owners){
      const owner=state.players[pid],owned=targets.filter(c=>c.playerId===pid);
      const due=owned.length*3;
      const paid=Math.min(owner.capital,due);
      owner.capital-=paid;
      const shortfall=paid<due;
      if(shortfall)owner.fireIncomePenalty=Math.max(0,owner.fireIncomePenalty||0)+1;
      const influence=moveInfluence(state,pid,-1);
      impacts.push({playerId:pid,cost:due,paid,incomePenalty:shortfall?1:0,
        influenceDelta:influence.steps,constructionIds:owned.map(c=>c.id)});
    }
    for(const c of targets){modernizeFireRisk(state,c);completeF04NoticeFromModernization(state,c.id);}
  }
  occupyActionSpace(state,firehouseId,playerId,consumed.worker);
  const fireAfter=districtRisk(state,districtId)?.fire.raw;
  const label=districtById(districtId)?.name||districtId;
  logEvent(state,kind==='upgrade'
    ?`${state.players[playerId].name}: добровольная пожарная модернизация «${projectById(targets[0].projectId).name}» в ${label} за $${fee}; П ${fireBefore}→${fireAfter}.`
    :`${state.players[playerId].name}: пожарная инспекция в ${label}: модернизировано ${targets.length} зданий, П ${fireBefore}→${fireAfter}; штрафы и влияние владельцев пересчитаны.`,'accent');
  return {ok:true,kind,districtId,targets:targets.map(c=>c.id),impacts,fireBefore,fireAfter,worker:consumed.worker};
}


/** One common worker space for both courthouse actions. Registration secures
 * one final VP even if the registered building is destroyed in Phase II.
 * Reorganization replaces a site card without rebuying its land.
 */
export function hallOfJusticeOptions(state,playerId,hallId){
  const hall=(state.constructions||[]).find(c=>c.id===hallId&&c.projectId==='hall_of_justice'&&c.status==='complete');
  if(!hall)return {ok:false,reason:'no-hall'};
  const worker=activeWorker(state,playerId),occupied=actionSpaceOccupant(state,hallId)!=null;
  const reachable=!!worker&&workerCanReachDistrict(state,playerId,hall.districtId,worker.id);
  const active=canTakeMainAction(state,playerId);
  const buildings=(state.constructions||[]).filter(c=>c.playerId===playerId&&c.status==='complete'
    &&!c.propertyTitleRegistered&&constructionFireRisk(c)<=0).map(c=>c.id);
  const sites=(state.constructions||[]).filter(c=>c.playerId===playerId&&c.status==='under-construction'
    &&!c.justiceReorganized).map(c=>c.id);
  return {ok:true,hallId,occupied,reachable,active,
    registrationTargets:buildings,reorganizationTargets:sites,unstartedProjects:[...(state.players?.[playerId]?.portfolio||[])]};
}
export function useHallOfJustice(state,playerId,hallId,kind,targetId,replacementProjectId=null){
  const options=hallOfJusticeOptions(state,playerId,hallId);
  if(!options.ok)return options;
  if(!options.active)return {ok:false,reason:'main-action'};
  if(!options.reachable)return {ok:false,reason:'worker-range'};
  if(options.occupied)return {ok:false,reason:'occupied'};
  const fee=kind==='register'?1:kind==='reorganize'?2:null;
  if(fee==null)return {ok:false,reason:'mode'};
  const player=state.players[playerId];
  if(player.capital<fee)return {ok:false,reason:'capital'};
  const site=(state.constructions||[]).find(c=>c.id===targetId);
  if(kind==='register'){
    if(!options.registrationTargets.includes(targetId))return {ok:false,reason:'registration-target'};
  }else{
    if(!options.reorganizationTargets.includes(targetId))return {ok:false,reason:'construction-target'};
    if(!replacementProjectId||replacementProjectId===site.projectId||!(player.portfolio||[]).includes(replacementProjectId)
      ||!PROJECTS.some(p=>p.id===replacementProjectId))return {ok:false,reason:'replacement-card'};
    // Validate the replacement at the ORIGINAL construction site, not at the
    // courthouse. Removing the old site avoids false slot/service collisions.
    // Land is already owned, so the eligibility probe must not charge it twice.
    const probe=structuredClone(state);
    probe.constructions=probe.constructions.filter(c=>c.id!==targetId);
    probe.players[playerId].capital=Math.max(probe.players[playerId].capital,
      probe.districts[site.districtId]?.landValue||0);
    const w=activeWorker(probe,playerId);
    if(w)w.districtId=site.districtId;
    const eligible=constructionEligibility(probe,playerId,replacementProjectId,site.districtId);
    if(!eligible.ok)return {ok:false,reason:'replacement-requirements',reasons:eligible.reasons};
  }
  const hall=state.constructions.find(c=>c.id===hallId);
  const consumed=consumeMainAction(state,playerId,hall.districtId);
  if(!consumed.ok)return consumed;
  player.capital-=fee;
  occupyActionSpace(state,hallId,playerId,consumed.worker);
  if(kind==='register'){
    site.propertyTitleRegistered=true;
    logEvent(state,`${player.name} зарегистрировал право на «${projectById(site.projectId).name}» за $1: 1 итоговый VP даже при разрушении в 1906.${workerMovementText(consumed)}`,'good');
    return {ok:true,kind,cost:fee,constructionId:targetId,worker:consumed.worker};
  }
  const oldProjectId=site.projectId;
  const required=(projectById(replacementProjectId)?.materials||[]);
  const remaining={};for(const type of required)remaining[type]=(remaining[type]||0)+1;
  const kept=[],lost=[];
  for(const type of site.materialsDelivered||[]){
    if((remaining[type]||0)>0){kept.push(type);remaining[type]--;}else lost.push(type);
  }
  site.projectId=replacementProjectId;
  site.materialsDelivered=kept;
  site.justiceReorganized=true;
  site.lostMaterials=[...(site.lostMaterials||[]),...lost];
  player.portfolio.splice(player.portfolio.indexOf(replacementProjectId),1);
  state.expired=state.expired||[];
  state.expired.push({uid:`JUSTICE-${state.round}-${site.id}-${state.expired.length+1}`,id:oldProjectId});
  let completed=false;
  // Completion is free as usual once real staged/warehoused materials suffice.
  if(canCompleteConstruction(state,site.id).ok)completed=completeConstruction(state,site).ok;
  logEvent(state,`${player.name} реорганизовал стройку: «${projectById(oldProjectId).name}» → «${projectById(replacementProjectId).name}» за $2. Участок и ${kept.length} подходящих материалов сохранены; ${lost.length} излишних списано.${workerMovementText(consumed)}`,'good');
  return {ok:true,kind,cost:fee,constructionId:targetId,oldProjectId,newProjectId:replacementProjectId,
    kept,lost,completed,worker:consumed.worker};
}

export function useCommissionHouse(state,playerId,houseConstructionId,handIndex){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const house=(state.constructions||[]).find(c=>c.id===houseConstructionId&&c.projectId==='commission_house'&&c.status==='complete');
  if(!house)return {ok:false,reason:'no-house'};
  if(!workerCanReachDistrict(state,playerId,house.districtId))return {ok:false,reason:'worker-range',districtId:house.districtId};
  if(actionSpaceOccupant(state,houseConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  if(!Number.isInteger(handIndex)||handIndex<0||handIndex>=player.portfolio.length)return {ok:false,reason:'no-project'};
  const id=player.portfolio[handIndex];
  const consumed=consumeMainAction(state,playerId,house.districtId);
  if(!consumed.ok)return consumed;
  player.portfolio.splice(handIndex,1);
  player.capital+=4;
  occupyActionSpace(state,houseConstructionId,playerId,consumed.worker);
  state.expired=state.expired||[];
  state.expired.push({uid:`COMMISSION-${state.round}-${houseConstructionId}-${state.expired.length+1}`,id});
  logEvent(state,`${player.name} перепродал «${projectById(id)?.name||id}» через Дом брокеров за $4.${workerMovementText(consumed)}`,'good');
  return {ok:true,projectId:id,amount:4,worker:consumed.worker};
}

export function useSocialClub(state,playerId,clubConstructionId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const club=(state.constructions||[]).find(c=>c.id===clubConstructionId&&c.projectId==='club'&&c.status==='complete');
  if(!club)return {ok:false,reason:'no-club'};
  if(!workerCanReachDistrict(state,playerId,club.districtId))return {ok:false,reason:'worker-range',districtId:club.districtId};
  if(actionSpaceOccupant(state,clubConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  if(player.capital<1)return {ok:false,reason:'capital'};
  const consumed=consumeMainAction(state,playerId,club.districtId);
  if(!consumed.ok)return consumed;
  player.capital-=1;
  const owner=state.players[club.playerId];
  if(!usesE614(state)&&club.playerId!==playerId)owner.capital+=1;
  const influenceMove=moveInfluence(state,playerId,1);
  occupyActionSpace(state,clubConstructionId,playerId,consumed.worker);
  if(usesE614(state)){
    logEvent(state,`${player.name} тратит $1 в банк на ужин и связи в клубе: +1 Influence (${influenceMove.from}→${influenceMove.to}).${workerMovementText(consumed)}`,'accent');
  }else if(club.playerId!==playerId){
    logEvent(state,`${player.name} ужинает и заводит связи в клубе игрока ${owner.name}: −$1, +1 Influence (${influenceMove.from}→${influenceMove.to}); $1 получает владелец заведения.${workerMovementText(consumed)}`,'accent');
  }else{
    logEvent(state,`${player.name} тратит $1 на ужин и приём состоятельных горожан в своём клубе: +1 Influence (${influenceMove.from}→${influenceMove.to}).${workerMovementText(consumed)}`,'accent');
  }
  return {ok:true,cost:1,influence:1,worker:consumed.worker};
}

export function useAdvertisingAgency(state,playerId,agencyConstructionId){
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:activeWorker(state,playerId)?'turn':'worker'};
  const agency=(state.constructions||[]).find(c=>c.id===agencyConstructionId&&c.projectId==='ad_agency'&&c.status==='complete');
  if(!agency)return {ok:false,reason:'no-agency'};
  if(!workerCanReachDistrict(state,playerId,agency.districtId))return {ok:false,reason:'worker-range'};
  if(actionSpaceOccupant(state,agencyConstructionId)!=null)return {ok:false,reason:'occupied'};
  const player=state.players[playerId];
  if(player.capital<ADVERTISING_CAMPAIGN_COST)return {ok:false,reason:'capital'};
  const consumed=consumeMainAction(state,playerId,agency.districtId);
  if(!consumed.ok)return consumed;
  player.capital-=ADVERTISING_CAMPAIGN_COST;
  player.advertisingIncomeBonus=advertisingIncomeBonus(state,playerId)+ADVERTISING_CAMPAIGN_INCOME;
  occupyActionSpace(state,agencyConstructionId,playerId,consumed.worker);
  logEvent(state,player.name+' запускает рекламную кампанию за $'+ADVERTISING_CAMPAIGN_COST+': +'+ADVERTISING_CAMPAIGN_INCOME+' к постоянному Income игрока (всего рекламой +'+player.advertisingIncomeBonus+').'+workerMovementText(consumed),'good');
  return {ok:true,cost:ADVERTISING_CAMPAIGN_COST,incomeGain:ADVERTISING_CAMPAIGN_INCOME,totalAdvertisingIncome:player.advertisingIncomeBonus,worker:consumed.worker};
}

export function setLandValue(state,districtId,value){
  const district=districtById(districtId);
  if(!district||!state.districts?.[districtId])return {ok:false};
  const v=Math.max(0,Math.min(6,Math.floor(Number(value))));
  if(!Number.isFinite(v))return {ok:false};
  state.districts[districtId].landValue=v;
  return {ok:true,value:v};
}

// Once per completed City Hall session: age the cards that actually went to
// tender, then expose the next row. Office purchases only refill vacancies.
export function refreshProjectMarketAfterTenders(state){
  if(!['development','crime-assessment'].includes(state.phase)||state.finished||
     state.projectMarketRefreshedRound===state.round)return false;
  const previous=(state.market||[]).filter(Boolean);
  state.lastProjectTenderResults={round:state.round,results:tenderSummary(state)};
  const remaining=previous.filter(m=>!m.sold);
  state.expired=state.expired||[];
  const old=remaining.filter(m=>m.age===1);
  old.forEach(m=>{state.expired.push({uid:m.uid,id:m.id});logEvent(state,`«${projectById(m.id).name}» сгорел: последний шанс истёк.`,'bad');});
  const fresh=remaining.filter(m=>m.age!==1);
  const survivors=fresh.slice(0,2);
  fresh.slice(2).forEach(m=>{state.expired.push({uid:m.uid,id:m.id});logEvent(state,`«${projectById(m.id).name}» сброшен с правого края рынка.`,'bad');});
  survivors.forEach(m=>{m.age=1;m.discount=1;m.claims=[];m.bids={};m.result=null;m.sold=false;});
  const incoming=[];
  while(incoming.length<5-survivors.length&&state.deck.length)incoming.push(emptyMarketCard(state.deck.shift()));
  state.market=[...incoming,...Array(5-incoming.length-survivors.length).fill(null),...survivors];
  state.projectMarketRefreshedRound=state.round;
  const first=state.market.find(Boolean);
  state.selectedMarketUid=first?.uid||null;
  state.selectedProjectId=first?.id||null;
  logEvent(state,'Рынок проектов обновлён после мэрии: новые проекты открыты, до двух прежних со скидкой $1.','accent');
  return true;
}

// Refill only empty/sold slots, without ageing, reordering or resetting prices.
export function refillProjectMarketVacancies(state){
  let changed=false;
  state.market=Array.from({length:5},(_,i)=>{
    const m=state.market[i];
    if(m&&!m.sold)return m;
    const next=state.deck.length?emptyMarketCard(state.deck.shift()):null;
    if(m||next)changed=true;
    return next;
  });
  if(changed&&!state.market.some(m=>m?.uid===state.selectedMarketUid)){
    const first=state.market.find(Boolean);
    state.selectedMarketUid=first?.uid||null;
    state.selectedProjectId=first?.id||null;
  }
  return changed;
}
// Preserve an already exposed choice from an older save until it is resolved.
export function ensureProjectMarketPreview(state){
  if(state.phase!=='development')return false;
  if(state.players.some(p=>p.office?.projectChoice?.key===currentDeliveryKey(state,p.id)&&
       state.developmentPlayer===p.id&&!state.developmentComplete))return false;
  if(state.projectMarketRefreshedRound===state.round)return refillProjectMarketVacancies(state);
  return refreshProjectMarketAfterTenders(state);
}

function finishYearTransition(state,{rng=Math.random}={}){
  if(state.projectMarketRefreshedRound===state.round){
    // Normally the row is already full; compatibility with older saves.
    refillProjectMarketVacancies(state);
  }else{
    // Compatibility: a legacy save already in upkeep completed its old
    // year-end ageing before migration. Refill that old survivor row once.
    const survivors=(state.market||[]).filter(m=>m&&!m.sold);
    const incoming=[];
    while(incoming.length<5-survivors.length&&state.deck.length)incoming.push(emptyMarketCard(state.deck.shift()));
    state.market=[...incoming,...Array(Math.max(0,5-incoming.length-survivors.length)).fill(null),...survivors];
  }
  state.round++;
  renewColdStorage(state);
  ensurePartnershipMarket(state);
  const researchOpened=refreshResearchMarket(state);
  logEvent(state,'Исследования: открыто на новый год '+researchOpened.length+'.','accent');
  // H01 persists alongside subsequent newspaper editions. Its infection
  // radius grows once when the next calendar year actually starts.
  if(state.newsH01Incident&&state.newsH01Incident.resolvedRound==null)
    state.newsH01Incident.radius=Math.max(0,state.round-state.newsH01Incident.startRound);
  state.newsCurrentIds=[state.newsDeck.shift()].filter(Boolean);
  if(state.newsCurrentIds[0]==='H01'&&!state.newsH01Incident)
    state.newsH01Incident=createH01Incident(state.round,rng);
  if(state.newsCurrentIds[0]==='H02'&&!state.newsH02Incident)
    state.newsH02Incident=createH02Incident(state.round,rng);
  if(state.newsCurrentIds[0]==='C01'&&!state.newsC01Incident)
    state.newsC01Incident=createC01Incident(state.round,rng);
  state.newsC03Offer=null;
  state.newsE01Contracts=state.newsCurrentIds[0]==='E01'?{round:state.round,claims:[]}:null;
  state.newsE02TradeWeek=state.newsCurrentIds[0]==='E02'?{round:state.round,events:[]}:null;
  state.newsE03Aid=state.newsCurrentIds[0]==='E03'?{round:state.round,claims:[]}:null;
  state.newsE04Strike=state.newsCurrentIds[0]==='E04'?{round:state.round,resolution:null,marineDeliveries:0,surchargePaid:0}:null;
  state.newsE06Relief=state.newsCurrentIds[0]==='E06'?{round:state.round,choices:[]}:null;
  state.newsEmergency={};
  state.newsF01Notice=null;
  state.newsF02Incident=state.newsCurrentIds[0]==='F02'?createF02Incident(state.round,rng):null;
  state.newsF03Incident=null;
  state.newsH03SupplyRound=null;
  state.newsH04Donations=state.newsCurrentIds[0]==='H04'?{round:state.round,donations:[]}:null;
  state.newsF04Notices=state.newsCurrentIds[0]==='F04'?createF04Notices(state):null;
  const forthcoming=newsCard(state.newsCurrentIds[0]);
  if(forthcoming)logEvent(state,'THE SAN FRANCISCO CALL · '+newsYear(state.round)+': '+forthcoming.title+'. '+
    (['F03','H03'].includes(forthcoming.id)?'Портовые поставки меняются сразу при выходе газеты.':
      forthcoming.id==='H02'?'Тариф $2 за переход действует немедленно до санитарной операции.':
      forthcoming.id==='C03'?'До обычных заявок City Hall каждый игрок по очереди решает, принимать ли сомнительное разрешение.':'Событие произойдёт в конце года.'),'accent');
  const plannedArrival=state.researchLogisticsForecast?.round===state.round
    &&fundedLogisticsForecastEffect(state)
    &&validLogisticsManifest(state.researchLogisticsForecast.supply)
    ?copyLogisticsSupply(state.researchLogisticsForecast.supply):null;
  refreshLogisticsSupply(state,{rng,consumeForecast:true});
  // A new C02 newspaper removes exactly two REAL cubes after annual refill.
  if(state.newsCurrentIds[0]==='C02')applyC02Theft(state,{rng});
  // Keep a public receipt of the actual arrival before any player purchases it.
  const adjustment=['H03','F03','C02'].includes(state.newsCurrentIds[0])?state.newsCurrentIds[0]:null;
  state.researchLogisticsArrival=plannedArrival?{
    round:state.round,planned:plannedArrival,actual:copyLogisticsSupply(state.logisticsSupply),adjustment}:null;
  // Draw only AFTER actual newspaper incidents so future news is not leaked;
  // store the next ordinary manifest once, independent of save/reload.
  state.researchLogisticsForecast=createNextLogisticsForecast(state,rng);
  replenishCityProduction(state);
  state.haulersUsed=[];
  reportCompletedCityGoals(state);
  setYearTurnOrderFromInfluence(state);
  state.players.forEach(p=>{
    p.workers=p.workers?.length?p.workers:createWorkers(p.id);
    // A jailed worker must stay jailed on Y+1; restore only at the start of Y+2.
    p.workers.forEach(w=>{w.used=false;});
    restoreExpiredJailedWorkerSlots(state,p.id);
  });
  state.developmentPlayer=null;state.developmentComplete=false;state.developmentSlotsUsed=state.players.map(()=>0);state.activationMainActionUsed=false;state.activeWorkerId=null;state.pendingWorkerAction=null;
  state.procurementRemaining=0;state.procurementSource=null;
  clearActionSpaces(state);
  state.bureauOwnerRewarded={};
  state.phase=state.pendingBreadProduction.length?'bread-production':'declare';state.view='hall';state.declarationIndex=0;state.bidQueue=[];state.bidCursor=0;state.goalSessionClaims=[];
  if(state.newsCurrentIds[0]==='C03')state.newsC03Offer=createC03Offer(state);
  state.market.forEach(m=>{if(m){m.claims=[];m.bids={};m.result=null;m.sold=false;}});
  state.yearTransition=null;
  const first=state.market.find(Boolean);
  state.selectedMarketUid=first?.uid||null;
  state.selectedProjectId=first?.id||null;
  const order=turnOrder(state).map(pid=>state.players[pid].name).join(' → ');
  logEvent(state,`Раунд ${state.round}. Порядок по Influence: ${order}. Рынок проектов сохранён; пополнены только свободные места.`,'accent');
  logEvent(state,'Поставки в портах и на станциях полностью обновлены: Lumber 40% · Masonry 35% · Steel 25%.','accent');
  return {ok:true,finished:false};
}

function advanceConstructionUpkeep(state,{rng=Math.random}={}){
  const transition=state.yearTransition;
  if(!transition)return {ok:false,reason:'no-transition'};
  const order=transition.playerOrder||state.players.map(p=>p.id);
  for(let i=transition.cursor||0;i<order.length;i++){
    const pid=order[i],player=state.players[pid];
    const due=constructionUpkeepDue(state,pid);
    transition.cursor=i;
    transition.playerId=pid;
    transition.due=due;
    if(due<=0){transition.cursor=i+1;continue;}
    if(player.capital>=due){
      player.capital-=due;
      logEvent(state,`${player.name} платит $${due} за простой ${unfinishedConstructions(state,pid).length} незавершённых строек.`,'bad');
      transition.cursor=i+1;continue;
    }
    state.phase='upkeep';
    return {ok:false,reason:'upkeep-choice',playerId:pid,due,capital:player.capital,
      constructionIds:unfinishedConstructions(state,pid).map(c=>c.id)};
  }
  return finishYearTransition(state,{rng});
}

export function closeConstructionForUpkeep(state,playerId,constructionId,{rng=Math.random}={}){
  if(state.phase!=='upkeep'||!state.yearTransition)return {ok:false,reason:'wrong-phase'};
  if(state.yearTransition.playerId!==playerId)return {ok:false,reason:'wrong-player'};
  const construction=(state.constructions||[]).find(c=>c.id===constructionId&&c.playerId===playerId&&c.status==='under-construction');
  if(!construction)return {ok:false,reason:'invalid-construction'};
  const lost=[...(construction.materialsDelivered||[])];
  construction.status='abandoned';
  construction.closedRound=state.round+1;
  construction.closedReason='upkeep';
  construction.lostMaterials=lost;
  construction.materialsDelivered=[];
  construction.warehouseInventory=[];
  const player=state.players[playerId],project=projectById(construction.projectId),district=districtById(construction.districtId);
  logEvent(state,`${player.name} закрывает незавершённый объект «${project?.name||construction.projectId}» в ${district?.name||construction.districtId}: не хватает денег на простой; потеряно материалов ${lost.length}.`,'bad');
  return advanceConstructionUpkeep(state,{rng});
}

// The ordinary annual production and the last pre-earthquake production use
// exactly the same capacity and ownership rules. Neutral supply/warehouses
// are deliberately outside this operation.
export function settleColdStorageSpoilage(state){
 for(const p of state.players){
  if(coldStorageRetainedAtYearEnd(state,p.id))continue;
  let spoiled=0;
  for(const w of completedWarehouses(state,p.id)){
   const inventory=warehouseInventory(w),kept=inventory.filter(t=>!PINK_GOODS.includes(t));
   spoiled+=inventory.length-kept.length;w.warehouseInventory=kept;
  }
  if(spoiled)logEvent(state,p.name+': Chicago Ice · без поставок льда испорчено '+spoiled+' товаров на складах.','bad');
 }
}
export function replenishCityProduction(state){
  for(const producer of completedContrabandSources(state))producer.contrabandStock=contrabandSourceCapacity(producer.projectId);
  for(const producer of completedPinkProducers(state)){const info=pinkProducerInfo(producer.projectId);if(producer.projectId!==BREAD_FACTORY_ID)producer[info.field]=info.capacity;}
  state.pendingBreadProduction=completedBreadFactories(state).map(c=>c.id);
  for(const con of completedBreadFactories(state)){con.breadStock=0;con.breadProductionRound=null;}

  const produced=replenishIndustrialProduction(state);
  for(const item of produced){
    const plant=state.constructions.find(c=>c.id===item.constructionId);
    logEvent(state,`${projectById(plant.projectId).name} (${districtById(plant.districtId).name}): произведено ${item.resource} ×${item.added}, запас ${item.stock}/${industrialProductionCapacity(state,plant)}.`,'good');
  }
}
function finishPhaseOne(state){
  if(state.partnershipMarket){for(const d of state.partnershipMarket.pendingDeals)state.partnershipMarket.history.push({kind:'expired',playerId:d.playerId,cardId:d.cardId,round:state.round});state.partnershipMarket.pendingDeals=[];}
  for(const p of state.players)settleReliefFund(state,p.id,'end');
  state.finished=true;state.phase='finished';state.view='city';
  state.procurementRemaining=0;state.procurementSource=null;
  const score=state.players.map(p=>`${p.name}: ${p.prestige||0} VP`).join(' · ');
  logEvent(state,`VP после Phase I — ${score}.`,'accent');
  logEvent(state,'Phase I завершена после '+MAX_ROUNDS+' лет (1900–1905).','accent');
}

export function cleanupMarket(state,{rng=Math.random}={}){
  if(currentPartnerCompletion(state))return {ok:false,reason:'partner-completion-choice'};
  if(currentBakeryReward(state))return {ok:false,reason:'pending-building-choice'};
  if((state.pendingReinforcements||[]).length)return {ok:false,reason:'reinforcement-choice'};
  if(currentE01PendingContract(state))return {ok:false,reason:'e01-choice'};
  if(state.phase==='crime-assessment')return {ok:false,reason:'crime-choice',options:currentAnnualCrimeAssessment(state)};
  if((state.pendingBreadProduction||[]).length)return {ok:false,reason:'bread-production-choice'};
  if(state.phase==='upkeep'&&state.yearTransition){
    return {ok:false,reason:'upkeep-choice',playerId:state.yearTransition.playerId,
      due:constructionUpkeepDue(state,state.yearTransition.playerId),
      capital:state.players[state.yearTransition.playerId]?.capital||0,
      constructionIds:unfinishedConstructions(state,state.yearTransition.playerId).map(c=>c.id)};
  }
  if(state.phase!=='development')return {ok:false,reason:'wrong-phase'};
  if((state.pendingSailorRecruitments||[]).length||(state.pendingWorkforceLinks||[]).length)return {ok:false,reason:'pending-building-choice'};
  if((state.pendingPressCampaigns||[]).length)return {ok:false,reason:'pending-press-campaign'};
  if(!state.developmentComplete)return {ok:false,reason:'development-not-complete'};
  ensureNewspaper(state,{rng});
  if(f04PendingSelections(state))return {ok:false,reason:'f04-choice'};
  const newspaperResult=resolveNewspaper(state);
  if(!newspaperResult.ok&&newspaperResult.reason!=='already-resolved')return newspaperResult;
  // The original H01 token survives other newspaper editions. Assess it
  // exactly once each year before crime assessment and annual income.
  if(state.newsH01Incident&&state.newsH01Incident.lastAssessedRound!==state.round&&
     (state.newsH01Incident.resolvedRound==null||state.newsH01Incident.resolvedRound===state.round))
    settleH01Year(state);
  if(state.newsH02Incident&&state.newsH02Incident.lastAssessedRound!==state.round&&
      (state.newsH02Incident.resolvedRound==null||state.newsH02Incident.resolvedRound===state.round))
    settleH02Year(state);
  if(state.newsC01Incident&&state.newsC01Incident.lastAssessedRound!==state.round&&
      (state.newsC01Incident.resolvedRound==null||state.newsC01Incident.resolvedRound===state.round))
    settleC01Year(state);
  if(state.pressCampaignQueuedRound!==state.round){
    state.pressCampaignQueuedRound=state.round;
    state.pendingPressCampaigns=(state.constructions||[]).filter(c=>c.status==='complete'&&c.projectId==='press_tower'
      &&c.pressCampaignRound!==state.round).map(c=>c.id);
  }
  if(state.pendingPressCampaigns.length)return {ok:false,reason:'pending-press-campaign'};
  const crime=beginAnnualCrimeAssessment(state);
  if(!crime.ok)return crime;
  // The new market was already prepared after City Hall. Old saves that
  // reached annual settlement before migration receive that transition once.
  refreshProjectMarketAfterTenders(state);

  // Spoilage is assessed before annual income (including the final 1905 year).
  // It cannot be reversed by cleanup/upkeep re-entry.
  settleBreadSpoilage(state);
  settleColdStorageSpoilage(state);
  if(state.round>=MAX_ROUNDS){
    applyFinalPrisonPenalty(state);
    // Final City Hall report: 1905 completions still count before incomplete contracts are penalized.
    state.round=MAX_ROUNDS+1;
    reportCompletedCityGoals(state);
    failIncompleteCityGoals(state);
    state.round=MAX_ROUNDS;
    state.finalProductionPrepared=true;
    logEvent(state,'1906 · Последнее производство перед катастрофой: готовые предприятия пополняют запас до вместимости.','accent');
    replenishCityProduction(state);
    if(state.pendingBreadProduction.length){
      state.phase='bread-production';state.view='city';
      return {ok:true,finished:false,finalProduction:true};
    }
    finishPhaseOne(state);
    return {ok:true,finished:true};
  }

  state.players.forEach(p=>{
    const gross=grossRoundIncome(state,p.id);
    const interest=loanInterest(state,p.id);
    const penalty=Math.max(0,p.fireIncomePenalty||0);
    const amount=roundIncome(state,p.id);
    p.capital+=amount;
    const interestText=interest?` − ${interest} кредиты`:'';
    const breadPenalty=Math.max(0,p.breadIncomePenalty||0);
    const fireText=penalty?` − ${penalty} постоянные пожарные санкции`:'';
    const breadText=breadPenalty?` − ${breadPenalty} потери Income от порчи продукции пекарни`:'';
    const advertising=advertisingIncomeBonus(state,p.id);
    const adText=advertising?(' + $'+advertising+' реклама'):'';
    const partnerText=(partnerIncomeBonus(state,p.id)?' + $'+partnerIncomeBonus(state,p.id)+' партнёр':'')+(partnerIncomePenalty(state,p.id)?' − '+partnerIncomePenalty(state,p.id)+' партнёрский кредит':'');
    const adjustment=debugIncomeAdjustment(state,p.id);
    const adjustmentText=adjustment?(adjustment>0?' + $':' − $')+Math.abs(adjustment)+' тестовая поправка':'';
    logEvent(state,p.name+' получает доход $'+amount+' ($'+baseRoundIncome(state)+' базовый + $'+buildingIncome(state,p.id)+' здания'+adText+partnerText+adjustmentText+interestText+fireText+breadText+').','good');
  });

  state.yearTransition={stage:'upkeep',fromRound:state.round,cursor:0,playerId:null,due:0,playerOrder:turnOrder(state)};
  return advanceConstructionUpkeep(state,{rng});
}
// C2: one mandatory annual assessment after newspaper/press, before income.
// Payment options are all-or-nothing. Influence uses actual leap-over steps.
export function annualCrimeOptions(state,playerId){
  if(!Number.isInteger(playerId)||!state?.players?.[playerId])return {ok:false,reason:'player'};
  const p=state.players[playerId],level=suspicionLevel(state,playerId);
  const cost=level===2?3:level===3?6:0,steps=level===2?1:level===3?2:0;
  const probe={...state,players:state.players.map(x=>({...x}))};
  const availableSteps=Math.abs(moveInfluence(probe,playerId,-steps).steps);
  const cash=cost>0&&p.capital>=cost;
  const influence=steps>0&&availableSteps>=steps;
  const mixed=level===3&&p.capital>=3&&availableSteps>=1;
  const canPay=cash||influence||mixed;
  return {ok:true,playerId,level,cost,steps,availableSteps,cash,influence,mixed,
    canPay,unjailed:playerWorkers(state,playerId).filter(w=>!w.jailed).map(w=>w.id)};
}
export function currentAnnualCrimeAssessment(state){
  const check=state?.crimeAssessment;
  if(state?.phase!=='crime-assessment'||!check||check.round!==state.round)return null;
  const playerId=check.order?.[check.cursor];
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return null;
  return {...annualCrimeOptions(state,playerId),round:check.round};
}
function continueAnnualCrimeAssessment(state){
  if(!state.crimeAssessment||state.crimeAssessment.round!==state.round)return {ok:false,reason:'no-crime-assessment'};
  const assessment=state.crimeAssessment;
  for(;assessment.cursor<assessment.order.length;assessment.cursor++){
    const pid=assessment.order[assessment.cursor],options=annualCrimeOptions(state,pid);
    if(options.level<2)continue;
    if(options.canPay||options.unjailed.length){
      state.phase='crime-assessment';
      return {ok:false,reason:'crime-choice',playerId:pid,options:currentAnnualCrimeAssessment(state)};
    }
    // Fourth arrest impossible: -3 VP, no clearing of suspicion.
    state.players[pid].prestige=(state.players[pid].prestige||0)-3;
    logEvent(state,`${state.players[pid].name}: все представители заключены и нечем оплатить годовой штраф; −3 VP, подозрение остаётся ${options.level}.`,'bad');
  }
  state.crimeAssessedRound=state.round;
  state.crimeAssessment=null;
  state.phase='development';
  return {ok:true,complete:true};
}
function beginAnnualCrimeAssessment(state){
  if(state.crimeAssessedRound===state.round)return {ok:true,complete:true};
  if(!state.crimeAssessment||state.crimeAssessment.round!==state.round){
    state.crimeAssessment={round:state.round,order:turnOrder(state),cursor:0};
  }
  return continueAnnualCrimeAssessment(state);
}
export function resolveAnnualCrimeAssessment(state,playerId,choice,workerId=null,{rng=Math.random}={}){
  const active=currentAnnualCrimeAssessment(state);
  if(!active||active.playerId!==playerId)return {ok:false,reason:'not-current-player'};
  const p=state.players[playerId];
  if(active.canPay){
    if(!['cash','influence','mixed'].includes(choice)||!active[choice])return {ok:false,reason:'payment'};
    if(choice==='cash')p.capital-=active.cost;
    else if(choice==='influence')moveInfluence(state,playerId,-active.steps);
    else{p.capital-=3;moveInfluence(state,playerId,-1);}
    logEvent(state,`${p.name} оплачивает годовой штраф за ${active.level} ★: ${choice==='cash'?'−$'+active.cost:choice==='influence'?'−'+active.steps+' шага Influence':'−$3 и −1 шаг Influence'}. Подозрение сохраняется.`,'bad');
  }else{
    if(choice!=='arrest'||!active.unjailed.includes(workerId))return {ok:false,reason:'arrest-worker'};
    const r=arrestWorkerWithSanctions(state,playerId,workerId);
    if(!r.ok)return {ok:false,reason:'arrest-failed'};
  }
  state.crimeAssessment.cursor++;
  const step=continueAnnualCrimeAssessment(state);
  if(!step.ok)return step;
  // Exactly once: the completed round is marked before entering income/upkeep.
  return cleanupMarket(state,{rng});
}
export function applyFinalPrisonPenalty(state){
  if(state.finalPrisonPenaltyApplied)return {ok:true,applied:false,total:0};
  if(state.round!==MAX_ROUNDS||!state.developmentComplete)return {ok:false,reason:'not-final'};
  let total=0;
  for(const p of state.players){
    const count=playerWorkers(state,p.id).filter(w=>w.jailed).length;
    if(!count)continue;
    p.prestige=(p.prestige||0)-5*count;
    total+=5*count;
    logEvent(state,`${p.name}: финальная ответственность за ${count} заключённых штатных работников — −${5*count} VP.`,'bad');
  }
  state.finalPrisonPenaltyApplied=true;
  return {ok:true,applied:true,total};
}

export function tenderSummary(state){
  if(state.projectMarketRefreshedRound===state.round&&state.lastProjectTenderResults?.round===state.round)
    return state.lastProjectTenderResults.results;
  return state.market.filter(Boolean).map(m=>({
    uid:m.uid,
    id:m.id,
    price:openingPrice(m),
    age:m.age,
    claims:m.claims.map(c=>c.player),
    sold:m.sold,
    result:m.result
  }));
}



// The newspaper is public information: no hidden end-of-year random draws.
// News decks have unique ids per party and preserve their sequence in saves.
// The array-valued active slot allows a later optional 2 articles/year.
export function ensureNewspaper(state,{rng=Math.random}={}){
  if(!Array.isArray(state.newsDeck)||!Array.isArray(state.newsCurrentIds)||!Array.isArray(state.newsArchive)){
    const previous=new Set((state.newsArchive||[]).flatMap(x=>x.ids||[x.cardId]));
    const deck=shuffle(NEWS_CARDS.map(c=>c.id).filter(id=>!previous.has(id)),rng);
    state.newsCurrentIds=[deck.shift()].filter(Boolean);
    state.newsDeck=deck;
    state.newsArchive=state.newsArchive||[];
    state.newsEmergency={};
    state.newsF01Notice=null;
    state.newsF02Incident=null;
    state.newsH01Incident=null;
    state.newsH02Incident=null;
    state.newsC01Incident=null;
    state.newsC02Incident=null;
    state.newsC03Offer=null;
    state.newsE01Contracts=null;
    state.newsE02TradeWeek=null;
    state.newsE03Aid=null;
    state.newsE04Strike=null;
    state.newsE06Relief=null;
    state.newsF03Incident=null;
    state.newsH03SupplyRound=null;
    state.newsH04Donations=null;
    state.newsF04Notices=null;
    state.newsLastResolvedRound=0;
    logEvent(state,'Газета The San Francisco Call добавлена к текущей партии; прогноз до конца года открыт.','accent');
  }
  if(!state.newsEmergency||typeof state.newsEmergency!=='object')state.newsEmergency={};
  if(!Object.hasOwn(state,'newsF01Notice'))state.newsF01Notice=null;
  // For old in-progress H01 saves, roll exactly one new persistent focus.
  // Earlier historical H01 archives remain historical; no retroactive loss
  // or hypothetical outbreak is introduced by loading those old games.
  if(!state.newsH01Incident&&activeNewspaper(state)?.id==='H01'&&
     state.newsLastResolvedRound!==state.round)
    state.newsH01Incident=createH01Incident(state.round,rng);
  if(!Object.hasOwn(state,'newsH01Incident'))state.newsH01Incident=null;
  // Old H02 current saves get a single focus; historical archives remain immutable.
  if(!state.newsH02Incident&&activeNewspaper(state)?.id==='H02'&&
     state.newsLastResolvedRound!==state.round)
    state.newsH02Incident=createH02Incident(state.round,rng);
  if(!Object.hasOwn(state,'newsH02Incident'))state.newsH02Incident=null;
  // Migrate only a still-open old C01 newspaper. Do not change earlier
  // C01 settlements or draw a new token after the year has resolved.
  if(!state.newsC01Incident&&activeNewspaper(state)?.id==='C01'&&
     state.newsLastResolvedRound!==state.round)
    state.newsC01Incident=createC01Incident(state.round,rng);
  if(!Object.hasOwn(state,'newsC01Incident'))state.newsC01Incident=null;
  // Do not rewrite legacy completed C02 newspaper history. Active saves draw
  // once from whatever REAL port materials still exist, without duplicating cubes.
  if(!state.newsC02Incident&&activeNewspaper(state)?.id==='C02'&&
     state.newsLastResolvedRound!==state.round)
    applyC02Theft(state,{rng});
  if(!Object.hasOwn(state,'newsC02Incident'))state.newsC02Incident=null;
  // Old active C03 saves enter the offer ONLY when they have not yet begun City Hall.
  // Never reopen bids/claims or old resolved newspaper archives.
  if(!state.newsC03Offer&&activeNewspaper(state)?.id==='C03'&&
     state.newsLastResolvedRound!==state.round&&
     (state.phase==='draft'||state.phase==='bread-production'||
      (state.phase==='declare'&&state.declarationIndex===0&&
       !(state.market||[]).some(m=>m?.claims?.length)&&!(state.goalSessionClaims||[]).length)))
    state.newsC03Offer=createC03Offer(state);
  if(!Object.hasOwn(state,'newsC03Offer'))state.newsC03Offer=null;
  // Migrate old ACTIVE E01 saves without retroactive rent or old bonuses.
  // Resolved historical issues remain untouched in newsArchive.
  if(activeNewspaper(state)?.id==='E01'&&state.newsLastResolvedRound!==state.round){
    if(!state.newsE01Contracts||state.newsE01Contracts.round!==state.round||
       !Array.isArray(state.newsE01Contracts.claims))
      state.newsE01Contracts={round:state.round,claims:[]};
  }else if(!Object.hasOwn(state,'newsE01Contracts'))state.newsE01Contracts=null;
  // Lazy E02 upgrade: active older saves can have no/current-year stale ledger.
  // Read-only previews treat them as unused; the first real organizer action
  // creates the ledger. Never mutate unrelated saves during ensureNewspaper.
  if(!Object.hasOwn(state,'newsE02TradeWeek'))state.newsE02TradeWeek=null;
  // Older active E04 saves start with no ledger; history and existing money remain intact.
  if(!Object.hasOwn(state,'newsE04Strike'))state.newsE04Strike=null;
  // An active pre-E06-v2 save gets an empty ledger only on first participation;
  // never replay old insurance penalties or rewrite archived historical issues.
  if(!Object.hasOwn(state,'newsE06Relief'))state.newsE06Relief=null;
  if(!Number.isInteger(state.newsLastResolvedRound))state.newsLastResolvedRound=0;
  // An old in-progress H03 save retains its already generated/used cargo.
  // Only a fresh annual supply generation records H03's reduced volumes.
  if(!Object.hasOwn(state,'newsH03SupplyRound'))state.newsH03SupplyRound=null;
  // Old in-progress H04 saves start with no donations; existing buildings,
  // Influence and capital stay untouched. Never reset same-year claims on load.
  if(activeNewspaper(state)?.id==='H04'&&state.newsLastResolvedRound!==state.round){
    if(!state.newsH04Donations||state.newsH04Donations.round!==state.round||
       !Array.isArray(state.newsH04Donations.donations))
      state.newsH04Donations={round:state.round,donations:[]};
  }else if(!Object.hasOwn(state,'newsH04Donations'))state.newsH04Donations=null;
  // Legacy in-progress F02: draw exactly once on load, without touching
  // existing capital, buildings, newspaper history or next years' deck.
  if(activeNewspaper(state)?.id==='F02'&&state.newsLastResolvedRound!==state.round){
    if(!state.newsF02Incident||state.newsF02Incident.round!==state.round)
      state.newsF02Incident=createF02Incident(state.round,rng);
  }else if(!Object.hasOwn(state,'newsF02Incident'))state.newsF02Incident=null;
  // Legacy in-progress F03 save: move only *remaining* city stock. Already
  // purchased or carried materials cannot be pulled back retroactively.
  if(activeNewspaper(state)?.id==='F03'&&state.newsLastResolvedRound!==state.round){
    if(!f03CurrentPortIncident(state))applyF03PortFire(state,{rng});
  }else if(!Object.hasOwn(state,'newsF03Incident'))state.newsF03Incident=null;
  // Capture F04 targets exactly once on reveal; never recompute on every preview.
  // Older in-progress saves get a one-time migration of the remaining sites.
  if(activeNewspaper(state)?.id==='F04'&&state.newsLastResolvedRound!==state.round){
    if(!state.newsF04Notices||state.newsF04Notices.round!==state.round)
      state.newsF04Notices=createF04Notices(state);
  }else if(!Object.hasOwn(state,'newsF04Notices'))state.newsF04Notices=null;
  return state;
}
export function activeNewspaper(state){
  return newsCard(state.newsCurrentIds?.[0])||null;
}
function newspaperTargets(state,card,construction){
  const project=projectById(construction.projectId);
  if(!project||construction.status!=='complete')return false;
  const id=project.id,type=project.type;
  switch(card.target){
    case 'housing':return type==='Жильё';
    case 'commerce':return type==='Коммерция';
    case 'industry-logistics':return type==='Промышленность'||type==='Логистика';
    case 'factory':return id==='factory';
    case 'shops-club':return ['shops','club'].includes(id);
    case 'warehouse-factory':return ['warehouse','factory'].includes(id);
    case 'bank-insurance-hotel':return ['bank','insurance','hotel'].includes(id);
    case 'tenement-speculative':return ['tenement','speculative'].includes(id);
    case 'hotel-club-shops':return ['hotel','club','shops'].includes(id);
    case 'shops-club-hotel':return ['shops','club','hotel'].includes(id);
    case 'port-freight':{
      const district=districtById(construction.districtId);
      return ['warehouse','factory'].includes(id)&&!!(district?.port||district?.rail);
    }
    case 'high-fire':return (districtRisk(state,construction.districtId)?.fire.raw||0)>=2;
    case 'service':return ['firehouse','clinic','police'].includes(id);
    default:return false;
  }
}
function newsServiceSources(state,districtId,kind){
  if(!kind||kind==='emergency')return [];
  // Unlike access requirements for Phase I projects, real fire protection
  // was agreed to apply only to the station's own district.
  if(kind==='firehouse')return completedActionSpaces(state,'firehouse').filter(c=>c.districtId===districtId);
  if(kind==='clinic'||kind==='police')return completedActionSpaces(state,kind).filter(c=>c.districtId===districtId||districtNeighbors(districtId).includes(c.districtId));
  return [];
}
// F01 v2 is an active, once-a-year citywide levy. The maximum is the current
// *net* district fire risk, including site effects and built municipal services.
// Personal contribution is computed independently: station protection or a
// different building's upgrade cannot clear a notice against the accused site.
export function f01NoticePreview(state){
  if(activeNewspaper(state)?.id!=='F01')return null;
  const districtRisks=DISTRICTS.map(d=>({
    districtId:d.id,fireRisk:districtRisk(state,d.id)?.fire.raw??0
  }));
  const maxFireRisk=Math.max(0,...districtRisks.map(d=>d.fireRisk));
  const highestDistrictIds=districtRisks.filter(d=>d.fireRisk===maxFireRisk).map(d=>d.districtId);
  const filed=state.newsF01Notice?.round===state.round?state.newsF01Notice:null;
  const building=filed?(state.constructions||[]).find(c=>c.id===filed.constructionId):null;
  const personalFire=building&&building.status==='complete'
    ?Math.max(0,constructionFireRisk(building)-(building.fireSafetyModernized&&constructionFireRisk(building)>0?1:0))
    :0;
  const active=!!(filed&&building&&building.status==='complete'&&
    building.playerId===filed.accusedPlayerId&&personalFire>0);
  return {maxFireRisk,highestDistrictIds,filed,active,personalFire,
    accusedPlayerId:filed?.accusedPlayerId??null,
    districtId:filed?.districtId??null,constructionId:filed?.constructionId??null};
}
export function f01NoticeOptions(state,playerId){
  const preview=f01NoticePreview(state);
  if(!preview)return {ok:false,reason:'not-f01',targets:[],canFile:false};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])
    return {ok:false,reason:'player',targets:[],canFile:false};
  const eligibleDistricts=new Set(preview.highestDistrictIds);
  const targets=(state.constructions||[]).filter(c=>
    c.status==='complete'&&c.playerId!==playerId&&eligibleDistricts.has(c.districtId)
    &&constructionFireRisk(c)-(c.fireSafetyModernized&&constructionFireRisk(c)>0?1:0)>0
  ).map(c=>({
    constructionId:c.id,ownerId:c.playerId,districtId:c.districtId,
    personalFire:constructionFireRisk(c)-(c.fireSafetyModernized&&constructionFireRisk(c)>0?1:0)
  }));
  const canFile=!preview.filed&&state.newsLastResolvedRound!==state.round&&
    canTakeMainAction(state,playerId)&&targets.length>0;
  return {ok:true,canFile,targets,...preview};
}
export function fileF01Notice(state,playerId,constructionId){
  const preview=f01NoticePreview(state);
  if(!preview)return {ok:false,reason:'not-f01'};
  if(state.newsLastResolvedRound===state.round)return {ok:false,reason:'already-resolved'};
  if(preview.filed)return {ok:false,reason:'already-filed'};
  const options=f01NoticeOptions(state,playerId);
  if(!options.ok)return {ok:false,reason:options.reason};
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
  const target=options.targets.find(t=>t.constructionId===constructionId);
  if(!target)return {ok:false,reason:'invalid-target'};
  // No movement to the accused district: that requirement was NOT approved.
  const consumed=consumeMainAction(state,playerId);
  if(!consumed.ok)return consumed;
  state.newsF01Notice={round:state.round,constructionId:target.constructionId,
    accusedPlayerId:target.ownerId,districtId:target.districtId,filerId:playerId};
  logEvent(state,state.players[playerId].name+' предъявляет пожарной инспекции акт против '+
    state.players[target.ownerId].name+' в '+districtById(target.districtId).name+
    ' (здание '+(projectById(state.constructions.find(c=>c.id===target.constructionId)?.projectId)?.name||target.constructionId)+').','accent');
  return {ok:true,notice:{...state.newsF01Notice},action:consumed};
}
function resolveF01Newspaper(state,card){
  const notice=f01NoticePreview(state);
  const personal=!!notice?.active;
  const payers=personal?[notice.accusedPlayerId]:state.players.map(p=>p.id);
  const cashDue=personal?6:2;
  const entries=[],changes={};
  for(const pid of payers){
    const p=state.players[pid];
    const paid=Math.min(Math.max(0,p.capital||0),cashDue);
    p.capital-=paid;
    const influence=moveInfluence(state,pid,-1).steps;
    entries.push({playerId:pid,districtIds:personal?[notice.districtId]:[],
      kind:personal?'personal-notice':'collective-levy',
      capitalDue:cashDue,actual:paid? -paid:0,influenceActual:influence});
    changes[pid]={capital:paid? -paid:0,influence,prestige:0};
  }
  const report={
    year:newsYear(state.round),round:state.round,cardId:card.id,title:card.title,
    category:card.category,entries,changes,serviceRecognition:[],emergency:{},
    f01:{mode:personal?'personal':'collective',filed:notice?.filed?{...notice.filed}:null,
      validAtYearEnd:personal,personalFire:notice?.personalFire??0,
      maxFireRisk:notice?.maxFireRisk??0}
  };
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  logEvent(state,'The San Francisco Call, '+report.year+' · '+card.title+': '+
    (personal?'штраф за нарушение получил '+state.players[notice.accusedPlayerId].name:
      'все инвесторы оплачивают общегородской противопожарный сбор')+'.','accent');
  return {ok:true,report};
}

// F04 targets are captured at the moment the issue appears. The owner must
// explicitly choose among tied worst buildings; nothing is silently selected.
// A frozen candidate list prevents newly completed buildings joining midyear.
function createF04Notices(state){
  const notices=[];
  for(const p of state.players||[]){
    const candidates=(state.constructions||[]).filter(c=>c.playerId===p.id&&
      c.status==='complete'&&!c.fireSafetyModernized&&constructionFireRisk(c)>0);
    const highest=Math.max(0,...candidates.map(constructionFireRisk));
    if(!highest)continue;
    const candidateIds=candidates.filter(c=>constructionFireRisk(c)===highest).map(c=>c.id);
    notices.push({playerId:p.id,candidateIds,constructionId:candidateIds.length===1?candidateIds[0]:null,
      personalFire:highest,status:candidateIds.length===1?'open':'choose',method:null});
  }
  return {round:state.round,notices};
}
function f04PendingSelections(state){
  return activeNewspaper(state)?.id==='F04'&&state.newsLastResolvedRound!==state.round&&
    state.newsF04Notices?.round===state.round&&
    state.newsF04Notices.notices?.some(n=>n.status==='choose')===true;
}
function f04Notice(state,playerId){
  return state.newsF04Notices?.round===state.round
    ?state.newsF04Notices.notices.find(n=>n.playerId===playerId):null;
}
export function f04NoticePreview(state){
  if(activeNewspaper(state)?.id!=='F04'||state.newsLastResolvedRound===state.round)return null;
  const data=state.newsF04Notices?.round===state.round?state.newsF04Notices:null;
  return {round:state.round,pendingSelections:f04PendingSelections(state),
    notices:(data?.notices||[]).map(n=>({...n,candidateIds:[...n.candidateIds]}))};
}
export function chooseF04Notice(state,playerId,constructionId){
  if(activeNewspaper(state)?.id!=='F04')return {ok:false,reason:'not-f04'};
  if(state.newsLastResolvedRound===state.round)return {ok:false,reason:'already-resolved'};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return {ok:false,reason:'player'};
  const n=f04Notice(state,playerId);
  if(!n)return {ok:false,reason:'no-notice'};
  if(n.status!=='choose')return {ok:false,reason:'already-chosen'};
  if(!n.candidateIds.includes(constructionId))return {ok:false,reason:'invalid-target'};
  // One choice per owner, including before City Hall. The newspaper UI presents
  // each tied group under its owner, rather than requiring the active turn.
  n.constructionId=constructionId;
  const target=(state.constructions||[]).find(c=>c.id===constructionId);
  n.status=target?.fireSafetyModernized?'closed':'open';
  n.method=target?.fireSafetyModernized?'firehouse':null;
  logEvent(state,state.players[playerId].name+' выбирает для пожарного предписания «'+
    (projectById(target?.projectId)?.name||constructionId)+'» в '+(districtById(target?.districtId)?.name||'городе')+'.','accent');
  return {ok:true,notice:{...n,candidateIds:[...n.candidateIds]}};
}
function completeF04NoticeFromModernization(state,constructionId){
  if(activeNewspaper(state)?.id!=='F04'||state.newsLastResolvedRound===state.round)return false;
  const n=state.newsF04Notices?.round===state.round
    ?state.newsF04Notices.notices.find(x=>x.constructionId===constructionId&&x.status==='open'):null;
  if(!n)return false;
  n.status='closed';n.method='firehouse';return true;
}
export function f04NoticeOptions(state,playerId){
  if(activeNewspaper(state)?.id!=='F04')return {ok:false,reason:'not-f04'};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return {ok:false,reason:'player'};
  const n=f04Notice(state,playerId);
  if(!n)return {ok:true,notice:null,urgent:false,bribe:false,arrestWorkerIds:[]};
  const target=(state.constructions||[]).find(c=>c.id===n.constructionId);
  const valid=n.status==='open'&&target?.playerId===playerId&&
    target.status==='complete'&&!target.fireSafetyModernized&&constructionFireRisk(target)>0;
  const unjailed=playerWorkers(state,playerId).filter(w=>!w.jailed).map(w=>w.id);
  const pending=state.pendingConstruction||state.pendingWorkerAction;
  return {ok:true,notice:{...n,candidateIds:[...n.candidateIds]},
    urgent:valid&&!pending&&canTakeMainAction(state,playerId)&&state.players[playerId].capital>=4,
    bribe:valid&&!pending&&canUseFreeAction(state,playerId)&&state.players[playerId].capital>=2&&unjailed.length>0,
    suspicion:suspicionLevel(state,playerId),
    arrestWorkerIds:unjailed,
    pendingSelections:f04PendingSelections(state)};
}
export function resolveF04Notice(state,playerId,method,arrestWorkerId=null){
  if(activeNewspaper(state)?.id!=='F04')return {ok:false,reason:'not-f04'};
  if(state.newsLastResolvedRound===state.round)return {ok:false,reason:'already-resolved'};
  if(!['urgent','bribe'].includes(method))return {ok:false,reason:'method'};
  const options=f04NoticeOptions(state,playerId);
  if(!options.ok)return {ok:false,reason:options.reason};
  const n=f04Notice(state,playerId);
  if(!n)return {ok:false,reason:'no-notice'};
  if(n.status==='choose')return {ok:false,reason:'target-choice'};
  if(n.status==='closed')return {ok:false,reason:'already-closed'};
  if(f04PendingSelections(state))return {ok:false,reason:'f04-choice'};
  if(state.pendingConstruction||state.pendingWorkerAction)return {ok:false,reason:'pending-action'};
  const target=(state.constructions||[]).find(c=>c.id===n.constructionId);
  if(!target||target.status!=='complete'||target.playerId!==playerId||target.fireSafetyModernized)
    return {ok:false,reason:'invalid-target'};
  if(method==='urgent'){
    if(state.players[playerId].capital<4)return {ok:false,reason:'capital'};
    if(!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
    // No special trip to the site is invented: like F01, the selected worker
    // spends the action at their current position, without teleportation.
    const action=consumeMainAction(state,playerId);
    if(!action.ok)return action;
    state.players[playerId].capital-=4;
    modernizeFireRisk(state,target);
    n.status='closed';n.method='urgent';
    logEvent(state,state.players[playerId].name+' устраняет нарушение по F04 за $4: «'+
      (projectById(target.projectId)?.name||target.projectId)+'», личный П −1.','accent');
    return {ok:true,method,worker:action.worker,notice:{...n}};
  }
  if(state.players[playerId].capital<2)return {ok:false,reason:'capital'};
  if(!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  const result=resolveCriminalAction(state,playerId,{
    mode:'free',arrestWorkerId,suspicionGain:1,
    perform(draft){
      const notice=f04Notice(draft,playerId),site=draft.constructions.find(c=>c.id===notice?.constructionId);
      if(!notice||notice.status!=='open'||!site||site.status!=='complete'||site.fireSafetyModernized)
        return {ok:false,reason:'invalid-target'};
      if(draft.players[playerId].capital<2)return {ok:false,reason:'capital'};
      draft.players[playerId].capital-=2;
      notice.status='closed';notice.method='bribe';
      logEvent(draft,draft.players[playerId].name+' подкупает инспектора F04 за $2; пожарный риск здания не меняется.','bad');
      return {ok:true,cost:2,constructionId:site.id};
    }
  });
  return result.ok?{...result,method,notice:{...f04Notice(state,playerId)}}:result;
}
function resolveF04Newspaper(state,card){
  if(f04PendingSelections(state))return {ok:false,reason:'f04-choice'};
  const notices=state.newsF04Notices?.round===state.round?state.newsF04Notices.notices:[];
  const entries=[],changes={},results=[];
  for(const notice of notices){
    const site=(state.constructions||[]).find(c=>c.id===notice.constructionId);
    // Regular firehouse inspection is a real modernization even when it was
    // performed by a competing investor. No additional F04 fee may be taken.
    const improved=!!site?.fireSafetyModernized;
    const closed=notice.status==='closed'||improved;
    const status=closed?'closed':'open';
    const method=notice.method||(improved?'firehouse':null);
    const pid=notice.playerId,player=state.players[pid];
    let paid=0,influence=0;
    if(!closed){
      paid=Math.min(4,Math.max(0,player.capital||0));
      player.capital-=paid;
      influence=moveInfluence(state,pid,-1).steps;
      entries.push({playerId:pid,districtIds:site?[site.districtId]:[],
        constructionId:notice.constructionId,kind:'f04-unresolved',capitalDue:4,
        actual:-paid,influenceActual:influence});
      changes[pid]={capital:-paid,influence,prestige:0};
    }
    results.push({playerId:pid,constructionId:notice.constructionId,
      districtId:site?.districtId||null,status,method,capitalPaid:paid,influenceSteps:influence});
  }
  const report={year:newsYear(state.round),round:state.round,cardId:card.id,
    title:card.title,category:card.category,entries,changes,
    serviceRecognition:[],emergency:{},f04:{notices:results}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsF04Notices=null;
  logEvent(state,'The San Francisco Call, '+report.year+' · '+card.title+
    ': закрыто '+results.filter(x=>x.status==='closed').length+
    ' предписаний, не урегулировано '+results.filter(x=>x.status==='open').length+'.','accent');
  return {ok:true,report};
}

// F02 D6 is drawn when the newspaper first appears, never on a preview.
export const F02_ARSON_DISTRICTS=Object.freeze(['northbeach','chinatown','financial','soma','mission','marina']);
function createF02Incident(round,rng=Math.random){
  const raw=Number(rng()),value=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
  const index=Math.floor(value*F02_ARSON_DISTRICTS.length);
  return {round,roll:index+1,districtId:F02_ARSON_DISTRICTS[index],
    firePending:true,manhuntPending:true,actions:[]};
}
export function f02ActiveIncident(state){
  if(activeNewspaper(state)?.id!=='F02'||state.newsLastResolvedRound===state.round)return null;
  const incident=state.newsF02Incident;
  return incident?.round===state.round&&F02_ARSON_DISTRICTS.includes(incident.districtId)?incident:null;
}
// Uses exactly the same traversable road graph as freight. Closed federal and
// hill territories cannot be used as shortcuts; the park has no road access.
export function f02ServiceRoute(sourceDistrictId,targetDistrictId){
  if(!deliveryTraversableDistrict(sourceDistrictId)||!deliveryTraversableDistrict(targetDistrictId))return null;
  const queue=[[sourceDistrictId]],seen=new Set([sourceDistrictId]);
  for(let i=0;i<queue.length;i++){
    const route=queue[i],at=route[route.length-1];
    if(at===targetDistrictId)return route;
    for(const next of deliveryNeighbors(at)){
      if(seen.has(next))continue;
      seen.add(next);queue.push([...route,next]);
    }
  }
  return null;
}
const F02_OPERATION_SERVICES=Object.freeze({
  fire:['std_fire','firehouse'],
  manhunt:['std_police','police']
});
// OFFICE 50: a real, successful newspaper operation recognizes the rival
// investor who provided the completed service. Ordinary actions, own
// services and passive protection are separate rules. Persist the actual
// award in the operation record; old saves are never paid retroactively.
function rewardNewspaperServiceOwner(state,playerId,source){
  if(source.ownerId===playerId||!state.players[source.ownerId])return 0;
  const owner=state.players[source.ownerId];
  const result=moveInfluence(state,source.ownerId,SERVICE_OPERATION_OWNER_INFLUENCE);
  if(result.steps)logEvent(state,owner.name+' получает +'+result.steps+
    ' Influence за использование «'+(projectById(source.projectId)?.name||source.projectId)+
    '» в газетной операции другого игрока.','good');
  return result.steps;
}
export function f02OperationOptions(state,playerId,operation){
  if(activeNewspaper(state)?.id!=='F02')return {ok:false,reason:'not-f02',services:[]};
  const incident=f02ActiveIncident(state);
  if(!incident)return {ok:false,reason:'no-active-incident',services:[]};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])
    return {ok:false,reason:'player',services:[]};
  if(!Object.hasOwn(F02_OPERATION_SERVICES,operation))
    return {ok:false,reason:'operation',services:[]};
  const pending=operation==='fire'?incident.firePending:incident.manhuntPending;
  const tariff=paidRoadEdgeCost(state);
  const actionAvailable=canTakeMainAction(state,playerId)&&!state.pendingConstruction&&!state.pendingWorkerAction;
  const services=(state.constructions||[]).filter(c=>c.status==='complete'&&
    F02_OPERATION_SERVICES[operation].includes(c.projectId)).map(c=>{
      const route=f02ServiceRoute(c.districtId,incident.districtId);
      const cost=route?(route.length-1)*tariff:null;
      const reachable=actionAvailable&&workerCanReachDistrict(state,playerId,c.districtId);
      return {constructionId:c.id,ownerId:c.playerId,projectId:c.projectId,
        districtId:c.districtId,route,cost,reachable,
        affordable:cost!==null&&state.players[playerId].capital>=cost,
        available:pending&&reachable&&cost!==null&&state.players[playerId].capital>=cost};
    });
  return {ok:true,incident,operation,pending,tariff,actionAvailable,services,
    canComplete:pending&&services.some(x=>x.available)};
}
export function completeF02Operation(state,playerId,operation,constructionId){
  const options=f02OperationOptions(state,playerId,operation);
  if(!options.ok)return {ok:false,reason:options.reason};
  if(!options.pending)return {ok:false,reason:'already-completed'};
  if(state.pendingConstruction||state.pendingWorkerAction)return {ok:false,reason:'pending-action'};
  if(!options.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  const source=options.services.find(x=>x.constructionId===constructionId);
  if(!source)return {ok:false,reason:'invalid-service'};
  if(!source.route)return {ok:false,reason:'route'};
  if(!source.reachable)return {ok:false,reason:'worker-range'};
  if(!source.affordable)return {ok:false,reason:'capital'};
  // Representative moves at most one edge to the chosen source institution;
  // the emergency team route is separate from representative movement.
  const action=consumeMainAction(state,playerId,source.districtId);
  if(!action.ok)return action;
  const p=state.players[playerId];p.capital-=source.cost;p.prestige+=2;
  const influence=moveInfluence(state,playerId,1);
  const ownerInfluenceSteps=rewardNewspaperServiceOwner(state,playerId,source);
  if(operation==='fire')options.incident.firePending=false;
  else options.incident.manhuntPending=false;
  const operationRecord={operation,playerId,serviceId:source.constructionId,
    ownerId:source.ownerId,districtId:source.districtId,route:[...source.route],
    cost:source.cost,prestige:2,influenceSteps:influence.steps,ownerInfluenceSteps,round:state.round};
  options.incident.actions.push(operationRecord);
  // This newspaper action physically visits the source institution but does
  // not occupy its ordinary action space.
  rewardBuildingVisit(state,source.constructionId,playerId);
  logEvent(state,p.name+(operation==='fire'?' организует тушение пожара':' организует поимку поджигателя')+
    ' в '+districtById(options.incident.districtId).name+' через '+
    (projectById(source.projectId)?.name||source.projectId)+' за $'+source.cost+
    '; +2 VP и +'+influence.steps+' шаг Influence.','accent');
  return {ok:true,operationRecord,worker:action.worker,route:[...source.route]};
}
function resolveF02Newspaper(state,card){
  const incident=f02ActiveIncident(state);
  if(!incident)return {ok:false,reason:'no-active-incident'};
  const fireUnresolved=!!incident.firePending,manhuntUnresolved=!!incident.manhuntPending;
  const entries=[],changes={};
  if(fireUnresolved||manhuntUnresolved)for(const player of state.players){
    const paid=fireUnresolved?Math.min(3,Math.max(0,player.capital||0)):0;
    if(fireUnresolved)player.capital-=paid;
    const influence=manhuntUnresolved?moveInfluence(state,player.id,-1).steps:0;
    const capital=paid?-paid:0;
    entries.push({playerId:player.id,districtIds:[incident.districtId],
      kind:'citywide-arson-response',capitalDue:fireUnresolved?3:0,actual:capital,
      influenceActual:influence});
    changes[player.id]={capital,influence,prestige:0};
  }
  const report={year:newsYear(state.round),round:state.round,
    cardId:card.id,title:card.title,category:card.category,entries,changes,
    serviceRecognition:[],emergency:{},
    f02:{roll:incident.roll,districtId:incident.districtId,
      fireUnresolved,manhuntUnresolved,
      actions:incident.actions.map(x=>({...x,route:[...x.route]}))}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsF02Incident=null;
  logEvent(state,'The San Francisco Call, '+report.year+' · '+card.title+
    ': '+(fireUnresolved?'пожар не потушен':'пожар потушен')+', '+
    (manhuntUnresolved?'поджигатель не пойман':'поджигатель пойман')+'.','accent');
  return {ok:true,report};
}




export const E03_AID_DISTRICTS=Object.freeze(['outerrichmond','sunset']);
export const E03_AID_MATERIALS=Object.freeze(['Lumber','Masonry','Steel']);
export const E03_AID_REWARD=Object.freeze({capital:13,prestige:2,influence:1});
// E03 is a finite local aid contract, NOT a passive year-end district subsidy.
// Legacy saves with no ledger are read without mutation and start with both offers.
export function e03AidPreview(state){
  const active=activeNewspaper(state)?.id==='E03'&&!state.finished&&
    state.newsLastResolvedRound!==state.round;
  const claims=state.newsE03Aid?.round===state.round&&Array.isArray(state.newsE03Aid.claims)
    ?state.newsE03Aid.claims:[];
  return {active,round:state.round,claims:claims.map(c=>({...c,materials:[...c.materials]})),
    tokens:E03_AID_DISTRICTS.map(districtId=>({districtId,
      claimed:claims.some(c=>c.districtId===districtId),
      claimantId:claims.find(c=>c.districtId===districtId)?.playerId??null}))};
}
function e03AidEligibility(state,playerId,districtId){
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return {ok:false,reason:'player'};
  if(!E03_AID_DISTRICTS.includes(districtId))return {ok:false,reason:'district'};
  const preview=e03AidPreview(state);
  if(!preview.active)return {ok:false,reason:'not-e03'};
  if(preview.claims.some(c=>c.playerId===playerId))return {ok:false,reason:'player-claimed'};
  if(preview.claims.some(c=>c.districtId===districtId))return {ok:false,reason:'token-claimed'};
  return {ok:true};
}
function e03ValidateMaterials(state,playerId,districtId,fresh,contributions=[],pickups=[]){
  const eligibility=e03AidEligibility(state,playerId,districtId);
  if(!eligibility.ok)return eligibility;
  if(!Array.isArray(fresh)||!Array.isArray(contributions)||!Array.isArray(pickups))
    return {ok:false,reason:'materials'};
  if(contributions.some(x=>!x||typeof x.warehouseId!=='string'||typeof x.type!=='string'))
    return {ok:false,reason:'warehouse-contribution'};
  const materials=[...fresh,...contributions.map(c=>c.type)];
  if(materials.length!==2||new Set(materials).size!==2||
     !materials.every(type=>E03_AID_MATERIALS.includes(type)))
    return {ok:false,reason:'aid-materials'};
  const withdrawals=new Map();
  for(const c of contributions){
    const wh=(state.constructions||[]).find(w=>w.id===c.warehouseId);
    if(!wh||wh.playerId!==playerId||wh.districtId!==districtId||
       wh.status!=='complete'||!isWarehouseConstruction(wh))
      return {ok:false,reason:'aid-warehouse'};
    const arr=withdrawals.get(wh.id)||[];
    arr.push(c.type);withdrawals.set(wh.id,arr);
  }
  for(const [whId,materials] of withdrawals){
    const wh=state.constructions.find(c=>c.id===whId);
    const outgoing=pickups.filter(p=>p.source?.kind==='warehouse'&&p.source.id===whId)
      .flatMap(p=>p.cargo||[]);
    if(!hasMaterials(wh.warehouseInventory||[],[...materials,...outgoing]))
      return {ok:false,reason:'aid-warehouse-stock'};
  }
  return {ok:true,materials,contributions:contributions.map(c=>({...c}))};
}
function e03Award(state,playerId,districtId,materials,via,warehouseContributions=[]){
  // Call only AFTER the complete Delivery/warehouse transfer was validated.
  const p=state.players[playerId],influence=moveInfluence(state,playerId,E03_AID_REWARD.influence);
  p.capital+=E03_AID_REWARD.capital;
  p.prestige=(p.prestige||0)+E03_AID_REWARD.prestige;
  if(!state.newsE03Aid||state.newsE03Aid.round!==state.round||
     !Array.isArray(state.newsE03Aid.claims))state.newsE03Aid={round:state.round,claims:[]};
  const claim={round:state.round,playerId,districtId,materials:[...materials],
    via,warehouseContributions:warehouseContributions.map(c=>({...c})),
    capital:E03_AID_REWARD.capital,prestige:E03_AID_REWARD.prestige,
    influenceSteps:influence.steps,influenceFrom:influence.from,influenceTo:influence.to};
  state.newsE03Aid.claims.push(claim);
  logEvent(state,p.name+' передал два разных стройматериала для помощи жителям '+
    districtById(districtId).name+' ('+materials.map(materialNameRu).join(' + ')+
    '): +$13, +2 VP, +'+influence.steps+' Influence. Жетон убран.','good');
  return claim;
}
export function e03WarehouseAidOptions(state,playerId){
  const preview=e03AidPreview(state);
  const actionAvailable=preview.active&&canUseFreeAction(state,playerId);
  const tokens=preview.tokens.map(t=>{
    const pairs=[];
    if(!t.claimed&&preview.active&&state.players?.[playerId]){
      const whs=completedWarehouses(state,playerId,t.districtId);
      const inventory=whs.flatMap(w=>(w.warehouseInventory||[])
        .filter(x=>E03_AID_MATERIALS.includes(x)).map(type=>({warehouseId:w.id,type})));
      for(let i=0;i<inventory.length;i++)for(let j=i+1;j<inventory.length;j++){
        const pair=[inventory[i],inventory[j]];
        if(pair[0].type===pair[1].type)continue;
        if(e03ValidateMaterials(state,playerId,t.districtId,[],pair).ok)
          pairs.push({contributions:pair.map(c=>({...c})),materials:pair.map(x=>x.type)});
      }
    }
    return {...t,pairs,available:actionAvailable&&!preview.claims.some(x=>x.playerId===playerId)&&pairs.length>0};
  });
  return {active:preview.active,playerId,actionAvailable,
    alreadyClaimed:preview.claims.some(x=>x.playerId===playerId),tokens,claims:preview.claims};
}
export function claimE03WarehouseAid(state,playerId,districtId,contributions){
  if(!canUseFreeAction(state,playerId))return {ok:false,reason:'not-active-player'};
  const v=e03ValidateMaterials(state,playerId,districtId,[],contributions);
  if(!v.ok)return v;
  for(const c of contributions){
    const warehouse=state.constructions.find(w=>w.id===c.warehouseId);
    removeMaterials(warehouse.warehouseInventory,[c.type]);
  }
  const claim=e03Award(state,playerId,districtId,v.materials,'warehouse',contributions);
  return {ok:true,claim};
}
function resolveE03Newspaper(state,card){
  const claims=state.newsE03Aid?.round===state.round?state.newsE03Aid.claims||[]:[];
  const report={year:newsYear(state.round),round:state.round,cardId:'E03',
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    e03:{claims:claims.map(c=>({...c,materials:[...c.materials],
      warehouseContributions:c.warehouseContributions.map(w=>({...w}))})),
      unused:Math.max(0,E03_AID_DISTRICTS.length-claims.length)}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsE03Aid=null;
  logEvent(state,'The San Francisco Call, '+report.year+
    ': фонд получил '+claims.length+' из двух партий помощи; неиспользованные жетоны сняты.','accent');
  return {ok:true,report};
}




export const E06_RELIEF_HONEST_COST=6;
export const E06_RELIEF_HONEST_VP=3;
export const E06_RELIEF_HONEST_INFLUENCE=2;
export const E06_RELIEF_STOLEN_CASH=8;
export function e06ReliefPreview(state){
  const active=activeNewspaper(state)?.id==='E06'&&!state.finished&&
    state.newsLastResolvedRound!==state.round;
  const choices=state.newsE06Relief?.round===state.round&&
    Array.isArray(state.newsE06Relief.choices)?state.newsE06Relief.choices:[];
  return {active,round:state.round,choices:choices.map(c=>({...c})),
    remainingPlayers:active?(state.players||[]).filter(p=>!choices.some(c=>c.playerId===p.id)).map(p=>p.id):[]};
}
export function e06ReliefOptions(state,playerId){
  if(!Number.isInteger(playerId)||state.players?.[playerId]?.id!==playerId)
    return {ok:false,reason:'player',honest:false,misappropriate:false,arrestWorkerIds:[]};
  const preview=e06ReliefPreview(state);
  const used=preview.choices.some(c=>c.playerId===playerId);
  const pending=!!(state.pendingConstruction||state.pendingWorkerAction);
  const actionAvailable=preview.active&&!used&&!pending&&canTakeMainAction(state,playerId);
  const player=state.players[playerId],suspicion=suspicionLevel(state,playerId);
  const arrestWorkerIds=playerWorkers(state,playerId).filter(w=>!w.jailed).map(w=>w.id);
  return {ok:true,active:preview.active,used,actionAvailable,pending,
    playerId,workerId:activeWorker(state,playerId)?.id||null,
    capital:player.capital,suspicion,arrestRequired:suspicion===MAX_SUSPICION,
    arrestWorkerIds,honest:actionAvailable&&player.capital>=E06_RELIEF_HONEST_COST,
    misappropriate:actionAvailable&&arrestWorkerIds.length>0,choices:preview.choices};
}
export function chooseE06Relief(state,playerId,choice,arrestWorkerId=null){
  if(!['honest','misappropriate'].includes(choice))return {ok:false,reason:'choice'};
  const options=e06ReliefOptions(state,playerId);
  if(!options.ok)return {ok:false,reason:options.reason};
  if(!options.active)return {ok:false,reason:'not-active'};
  if(options.used)return {ok:false,reason:'already-participated'};
  if(options.pending)return {ok:false,reason:'pending-action'};
  if(!options.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  if(choice==='honest'&&!options.honest)return {ok:false,reason:'capital'};
  if(choice==='misappropriate'&&!options.misappropriate)return {ok:false,reason:'no-free-worker'};
  if(choice==='misappropriate'&&options.arrestRequired&&!options.arrestWorkerIds.includes(arrestWorkerId))
    return {ok:false,reason:'arrest-worker'};
  const ensureLedger=draft=>{
    if(!draft.newsE06Relief||draft.newsE06Relief.round!==draft.round||
       !Array.isArray(draft.newsE06Relief.choices))
      draft.newsE06Relief={round:draft.round,choices:[]};
    if(draft.newsE06Relief.choices.some(c=>c.playerId===playerId))
      return null;
    return draft.newsE06Relief.choices;
  };
  if(choice==='honest'){
    const entries=ensureLedger(state);
    if(!entries)return {ok:false,reason:'already-participated'};
    const consumed=consumeMainAction(state,playerId);
    if(!consumed.ok)return consumed;
    const player=state.players[playerId],before=player.influence;
    player.capital-=E06_RELIEF_HONEST_COST;
    player.prestige=(player.prestige||0)+E06_RELIEF_HONEST_VP;
    const influence=moveInfluence(state,playerId,E06_RELIEF_HONEST_INFLUENCE);
    const record={round:state.round,playerId,choice,capitalDelta:-E06_RELIEF_HONEST_COST,
      vp:E06_RELIEF_HONEST_VP,influenceSteps:influence.steps,
      influenceFrom:before,influenceTo:influence.to,
      suspicionBefore:options.suspicion,suspicionAfter:options.suspicion,
      arrestedWorkerId:null};
    entries.push(record);
    logEvent(state,player.name+' организовал оплаченные общественные работы: −$6, +3 VP, +'+
      influence.steps+' Influence.','good');
    return {ok:true,record,action:consumed};
  }
  // Illegal route: the existing transactional criminal mechanism guarantees
  // that cash, action, suspicion and arrest all commit together or not at all.
  const result=resolveCriminalAction(state,playerId,{
    mode:'main',workerId:options.workerId,arrestWorkerId,suspicionGain:1,
    perform(draft){
      const entries=ensureLedger(draft);
      if(!entries)return {ok:false,reason:'already-participated'};
      const consumed=consumeMainAction(draft,playerId);
      if(!consumed.ok)return consumed;
      const player=draft.players[playerId],before=player.influence;
      player.capital+=E06_RELIEF_STOLEN_CASH;
      const influence=moveInfluence(draft,playerId,-1);
      const record={round:draft.round,playerId,choice,capitalDelta:E06_RELIEF_STOLEN_CASH,
        vp:0,influenceSteps:influence.steps,influenceFrom:before,influenceTo:influence.to,
        suspicionBefore:options.suspicion,suspicionAfter:null,arrestedWorkerId:null};
      entries.push(record);
      logEvent(draft,player.name+' присвоил $8 фонда: '+influence.steps+
        ' Influence, подозрение +1 ★ либо арест при ★★★.','bad');
      return {ok:true,record};
    }
  });
  if(!result.ok)return result;
  const record=state.newsE06Relief.choices.find(x=>x.playerId===playerId);
  record.suspicionAfter=suspicionLevel(state,playerId);
  record.arrestedWorkerId=result.arrest?.workerId||null;
  record.arrestVpPenalty=result.arrest?.vpPenalty||0;
  record.influenceAfterArrest=state.players[playerId].influence;
  return {ok:true,record,arrest:result.arrest,arrested:result.arrested,action:result.effect};
}
function resolveE06Newspaper(state,card){
  const preview=e06ReliefPreview(state);
  const report={year:newsYear(state.round),round:state.round,cardId:'E06',
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    e06:{choices:preview.choices,unused:Math.max(0,state.players.length-preview.choices.length)}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  state.newsE06Relief=null;
  logEvent(state,'The San Francisco Call, '+report.year+': фонд помощи — '+
    report.e06.choices.length+' участников, '+report.e06.unused+
    ' отказались. Все выплаты сделаны при выборе; годовых штрафов нет.','accent');
  return {ok:true,report};
}

export const E05_SUBSIDIZED_STANDARD_IDS=Object.freeze(['std_clinic','std_fire','std_police']);
export const E05_RECOGNIZED_SERVICE_IDS=Object.freeze([
  'std_clinic','clinic','std_fire','firehouse','std_police','police'
]);
function e05IsActive(state){
  return activeNewspaper(state)?.id==='E05'&&!state.finished&&
    state.newsLastResolvedRound!==state.round;
}
export function isE05CivicSubsidy(state,projectId){
  return e05IsActive(state)&&E05_SUBSIDIZED_STANDARD_IDS.includes(projectId);
}
export function e05RecognitionPreview(state){
  const active=e05IsActive(state),eligible=new Set(E05_RECOGNIZED_SERVICE_IDS);
  const perPlayer=(state.players||[]).map(p=>{
    const sites=(state.constructions||[])
      .filter(c=>c.playerId===p.id&&c.status==='complete'&&eligible.has(c.projectId))
      .map(c=>({constructionId:c.id,projectId:c.projectId,districtId:c.districtId,
        completedRound:c.completedRound??null}));
    return {playerId:p.id,count:sites.length,sites};
  });
  const prior=(state.newsArchive||[]).find(a=>a.cardId==='E05'&&a.round===state.round);
  return {active,round:state.round,subsidizedProjectIds:[...E05_SUBSIDIZED_STANDARD_IDS],
    recognizedProjectIds:[...E05_RECOGNIZED_SERVICE_IDS],perPlayer,
    settled:state.newsLastResolvedRound===state.round,
    alreadyAwarded:!!prior?.e05};
}
function resolveE05Newspaper(state,card){
  const projection=e05RecognitionPreview(state);
  // Keep the current year's fixed turn order while awarding steps. A change
  // of influence must affect the NEXT year only; moveInfluence skips occupied spaces.
  const order=Array.isArray(state.yearTurnOrder)&&state.yearTurnOrder.length===state.players.length&&
    new Set(state.yearTurnOrder).size===state.players.length&&
    state.yearTurnOrder.every(pid=>state.players.some(p=>p.id===pid))
    ?[...state.yearTurnOrder]:state.players.map(p=>p.id);
  const changes={},awards=[];
  for(const pid of order){
    const player=state.players.find(p=>p.id===pid);
    const entry=projection.perPlayer.find(p=>p.playerId===pid);
    const move=entry.count?moveInfluence(state,pid,entry.count):
      {from:player.influence,to:player.influence,steps:0,delta:0};
    const awarded={playerId:pid,count:entry.count,
      siteIds:entry.sites.map(c=>c.constructionId),
      projects:entry.sites.map(c=>c.projectId),
      influenceSteps:move.steps,influenceFrom:move.from,influenceTo:move.to};
    awards.push(awarded);
    if(move.steps)changes[pid]={capital:0,influence:move.steps,prestige:0};
  }
  const report={year:newsYear(state.round),round:state.round,cardId:'E05',
    title:card.title,category:card.category,entries:[],changes,
    serviceRecognition:[],emergency:{},
    e05:{awards,order,totalSites:awards.reduce((n,a)=>n+a.count,0)}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  logEvent(state,'The San Francisco Call, '+report.year+
    ' · E05: благодарность городским службам, '+
    awards.map(a=>state.players.find(p=>p.id===a.playerId).name+
      ' '+a.count+' завершённых служб → +'+a.influenceSteps+' Influence').join('; ')+
    '. Никаких дополнительных VP или денежных выплат.','accent');
  return {ok:true,report};
}

export const E04_MARINE_NODE_IDS=Object.freeze(['broadway','pacificmail','chinabasin','unioniron']);
export const E04_MARINE_SURCHARGE=2;
export const E04_SETTLEMENT_COST=5;
export const E04_SETTLEMENT_VP=3;
export function e04StrikePreview(state){
  const issueOpen=activeNewspaper(state)?.id==='E04'&&!state.finished&&
    state.newsLastResolvedRound!==state.round;
  const ledger=state.newsE04Strike?.round===state.round?state.newsE04Strike:null;
  const resolution=ledger?.resolution||null;
  return {issueOpen,active:!!issueOpen&&!resolution,settled:!!resolution,round:state.round,
    resolution:resolution?{...resolution}:null,marineDeliveries:ledger?.marineDeliveries||0,
    surchargePaid:ledger?.surchargePaid||0,
    portDistrictIds:DISTRICTS.filter(d=>d.port===true).map(d=>d.id)};
}
export function e04SettlementOptions(state,playerId){
  const preview=e04StrikePreview(state);
  const player=Number.isInteger(playerId)?state.players?.[playerId]:null;
  const actionAvailable=!!player&&preview.active&&canTakeMainAction(state,playerId)&&
    !state.pendingConstruction&&!state.pendingWorkerAction;
  const funded=!!player&&player.capital>=E04_SETTLEMENT_COST;
  const districts=preview.portDistrictIds.map(districtId=>{
    const reachable=!!player&&workerCanReachDistrict(state,playerId,districtId);
    return {districtId,reachable,available:actionAvailable&&funded&&reachable};
  });
  return {...preview,playerId,actionAvailable,funded,districts};
}
export function settleE04Strike(state,playerId,districtId){
  const preview=e04StrikePreview(state);
  if(!preview.issueOpen)return {ok:false,reason:'not-active'};
  if(preview.settled)return {ok:false,reason:'already-settled'};
  if(!Number.isInteger(playerId)||!state.players?.[playerId])return {ok:false,reason:'player'};
  if(!preview.portDistrictIds.includes(districtId))return {ok:false,reason:'not-port'};
  if(state.pendingConstruction||state.pendingWorkerAction)return {ok:false,reason:'pending-action'};
  if(!canTakeMainAction(state,playerId))return {ok:false,reason:'main-action-unavailable'};
  if(state.players[playerId].capital<E04_SETTLEMENT_COST)return {ok:false,reason:'capital'};
  if(!workerCanReachDistrict(state,playerId,districtId))return {ok:false,reason:'worker-range'};
  const action=consumeMainAction(state,playerId,districtId);
  if(!action.ok)return action;
  const player=state.players[playerId];
  player.capital-=E04_SETTLEMENT_COST;
  player.prestige=(player.prestige||0)+E04_SETTLEMENT_VP;
  const influence=moveInfluence(state,playerId,1);
  const ledger=state.newsE04Strike?.round===state.round?state.newsE04Strike:
    {round:state.round,resolution:null,marineDeliveries:0,surchargePaid:0};
  const resolution={round:state.round,playerId,districtId,cost:E04_SETTLEMENT_COST,
    prestige:E04_SETTLEMENT_VP,influenceSteps:influence.steps,
    influenceFrom:influence.from,influenceTo:influence.to};
  ledger.resolution=resolution;state.newsE04Strike=ledger;
  logEvent(state,player.name+' помог семьям докеров и урегулировал забастовку в '+
    districtById(districtId).name+': −$5, +3 VP, +'+influence.steps+
    ' Influence. Портовая надбавка $2 отменена для всех.','good');
  return {ok:true,resolution:{...resolution},action};
}
function e04DeliverySurcharge(state,plan){
  return e04StrikePreview(state).active&&((plan.drops||[]).some(d=>d.kind==='partner-northern')||deliveryPickups(plan).some(p=>
    (p?.source?.kind==='node'&&E04_MARINE_NODE_IDS.includes(p.source.id)||p?.source?.kind==='contraband'&&p.source.id==='raven:'+plan.playerId&&E04_MARINE_NODE_IDS.includes(ravenCargo(state,plan.playerId)?.portId))&&
    Array.isArray(p.cargo)&&p.cargo.length>0))?E04_MARINE_SURCHARGE:0;
}
function resolveE04Newspaper(state,card){
  const preview=e04StrikePreview(state);
  const report={year:newsYear(state.round),round:state.round,cardId:'E04',
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    e04:{resolution:preview.resolution?{...preview.resolution}:null,
      marineDeliveries:preview.marineDeliveries,surchargePaid:preview.surchargePaid}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  state.newsE04Strike=null;
  logEvent(state,'The San Francisco Call, '+report.year+
    ': забастовка '+(report.e04.resolution?'урегулирована':'закончилась без урегулирования')+
    '; рейсов с надбавкой '+report.e04.marineDeliveries+
    ', всего $'+report.e04.surchargePaid+'. Дополнительных годовых выплат нет.','accent');
  return {ok:true,report};
}

export const E02_MAX_EVENTS_PER_PLAYER=1;
export const E02_ORGANIZER_VP=1;
export function e02TradeWeekPreview(state){
  const active=activeNewspaper(state)?.id==='E02'&&!state.finished&&state.newsLastResolvedRound!==state.round;
  const events=state.newsE02TradeWeek?.round===state.round&&Array.isArray(state.newsE02TradeWeek.events)
    ?state.newsE02TradeWeek.events:[];
  return {active,round:state.round,events:events.map(e=>({...e})),
    remainingPlayers:active?state.players.filter(p=>!events.some(e=>e.playerId===p.id)).map(p=>p.id):[]};
}
export function e02TradeOptions(state,playerId){
  if(!Number.isInteger(playerId)||state.players?.[playerId]?.id!==playerId)
    return {ok:false,reason:'player',venues:[]};
  const preview=e02TradeWeekPreview(state);
  const used=preview.events.some(e=>e.playerId===playerId);
  const actionAvailable=preview.active&&!used&&canTakeMainAction(state,playerId);
  const eligible=(state.constructions||[]).filter(c=>c.status==='complete'&&
    projectTypes(c.projectId).includes('Торговое')&&state.players?.[c.playerId]?.id===c.playerId);
  const counts=new Map();
  for(const c of eligible)counts.set(c.districtId,(counts.get(c.districtId)||0)+1);
  const venues=eligible.map(c=>{
    const tradeCount=counts.get(c.districtId);
    const reachable=workerCanReachDistrict(state,playerId,c.districtId);
    return {constructionId:c.id,projectId:c.projectId,ownerId:c.playerId,
      districtId:c.districtId,tradeCount,cash:Math.min(6,3+tradeCount),
      vp:E02_ORGANIZER_VP,reachable,available:actionAvailable&&reachable};
  });
  return {ok:true,active:preview.active,used,actionAvailable,playerId,venues,events:preview.events};
}
export function organizeE02TradeEvent(state,playerId,venueConstructionId){
  const opts=e02TradeOptions(state,playerId);
  if(!opts.ok)return {ok:false,reason:opts.reason};
  if(!opts.active)return {ok:false,reason:'not-active'};
  if(opts.used)return {ok:false,reason:'already-organized'};
  const venue=opts.venues.find(v=>v.constructionId===venueConstructionId);
  if(!venue)return {ok:false,reason:'invalid-venue'};
  if(!opts.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  if(!venue.reachable)return {ok:false,reason:'worker-range'};
  const action=consumeMainAction(state,playerId,venue.districtId);
  if(!action.ok)return action;
  const organizer=state.players[playerId],owner=state.players[venue.ownerId];
  organizer.capital+=venue.cash;organizer.prestige=(organizer.prestige||0)+E02_ORGANIZER_VP;
  const influence=moveInfluence(state,venue.ownerId,1);
  if(!state.newsE02TradeWeek||state.newsE02TradeWeek.round!==state.round||
     !Array.isArray(state.newsE02TradeWeek.events))
    state.newsE02TradeWeek={round:state.round,events:[]};
  const event={round:state.round,playerId,venueConstructionId:venue.constructionId,
    venueOwnerId:venue.ownerId,districtId:venue.districtId,tradeCount:venue.tradeCount,
    cash:venue.cash,vp:E02_ORGANIZER_VP,
    influenceSteps:influence.steps,influenceFrom:influence.from,influenceTo:influence.to};
  state.newsE02TradeWeek.events.push(event);
  // Visiting a chosen venue is an actual main action; its unique Influence
  // reward and nonexclusive venue rules remain unchanged.
  rewardBuildingVisit(state,venue.constructionId,playerId);
  logEvent(state,organizer.name+' провёл торговое мероприятие в '+
    districtById(venue.districtId).name+' на площадке «'+projectById(venue.projectId).name+
    '»: +$'+venue.cash+' и +1 VP; '+owner.name+' получил +'+influence.steps+
    ' Influence.'+workerMovementText(action),'good');
  return {ok:true,event:{...event},action};
}
function resolveE02Newspaper(state,card){
  const events=state.newsE02TradeWeek?.round===state.round?state.newsE02TradeWeek.events||[]:[];
  const report={year:newsYear(state.round),round:state.round,cardId:'E02',
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    e02:{events:events.map(e=>({...e})),unused:Math.max(0,state.players.length-events.length)}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;state.newsE02TradeWeek=null;
  logEvent(state,'The San Francisco Call, '+report.year+
    ' · E02: '+events.length+' мероприятий; без пассивных выплат по торговым районам.','accent');
  return {ok:true,report};
}

export const E01_CONTRACT_POOL=2;
export const E01_CASH_REWARD=6;
// Contract tokens are RESERVED on construction completion, not on reward
// selection. This keeps first-come, first-served ordering stable when one
// delivery completes more than one building or the page is reloaded.
export function e01ContractPreview(state){
  const active=activeNewspaper(state)?.id==='E01'&&!state.finished&&
    state.newsLastResolvedRound!==state.round;
  const ledger=state.newsE01Contracts?.round===state.round?state.newsE01Contracts:null;
  const claims=Array.isArray(ledger?.claims)?ledger.claims:[];
  return {active,round:state.round,limit:E01_CONTRACT_POOL,
    remaining:active?Math.max(0,E01_CONTRACT_POOL-claims.length):0,
    claims:claims.map(x=>({...x})),
    pending:active?claims.filter(x=>x.choice==null).map(x=>({...x})):[]};
}
export function currentE01PendingContract(state){
  const preview=e01ContractPreview(state);
  return preview.active?preview.pending[0]||null:null;
}
function reserveE01ContractOnCompletion(state,construction,project){
  if(activeNewspaper(state)?.id!=='E01'||state.finished||
     state.newsLastResolvedRound===state.round||!projectTypes(project).includes('Жилое'))return null;
  if(!state.newsE01Contracts||state.newsE01Contracts.round!==state.round||
     !Array.isArray(state.newsE01Contracts.claims))
    state.newsE01Contracts={round:state.round,claims:[]};
  const ledger=state.newsE01Contracts;
  if(ledger.claims.length>=E01_CONTRACT_POOL||
     ledger.claims.some(x=>x.playerId===construction.playerId))return null;
  const claim={round:state.round,playerId:construction.playerId,
    constructionId:construction.id,projectId:construction.projectId,choice:null};
  ledger.claims.push(claim);
  logEvent(state,state.players[construction.playerId].name+
    ' получил арендный контракт E01 за завершение «'+project.name+
    '»; выберите +$6 либо +1 VP и +1 Influence.','good');
  return claim;
}
export function chooseE01Contract(state,playerId,choice){
  if(!Number.isInteger(playerId)||!state.players?.[playerId])
    return {ok:false,reason:'player'};
  if(!['cash','civic'].includes(choice))return {ok:false,reason:'choice'};
  if(state.phase!=='development'||state.finished||activeNewspaper(state)?.id!=='E01'||
     state.newsLastResolvedRound===state.round)return {ok:false,reason:'not-active'};
  const pending=currentE01PendingContract(state);
  if(!pending)return {ok:false,reason:'no-pending'};
  if(pending.playerId!==playerId)return {ok:false,reason:'not-owner-turn'};
  const record=state.newsE01Contracts.claims.find(x=>x.playerId===playerId&&x.choice==null);
  if(!record)return {ok:false,reason:'no-pending'};
  const player=state.players[playerId];
  record.choice=choice;
  if(choice==='cash'){
    player.capital+=E01_CASH_REWARD;
    record.capital=E01_CASH_REWARD;record.vp=0;record.influenceSteps=0;
  }else{
    const moved=moveInfluence(state,playerId,1);
    player.prestige=(player.prestige||0)+1;
    record.capital=0;record.vp=1;record.influenceSteps=moved.steps;
    record.influenceFrom=moved.from;record.influenceTo=moved.to;
  }
  logEvent(state,player.name+' завершил контракт E01: '+
    (choice==='cash'?'+$6 аванса аренды':'+1 VP и +'+record.influenceSteps+
    ' шаг Influence')+'. Дополнительный рабочий не использован.','good');
  return {ok:true,record:{...record}};
}
function resolveE01Newspaper(state,card){
  if(currentE01PendingContract(state))return {ok:false,reason:'e01-choice'};
  const claims=state.newsE01Contracts?.round===state.round?
    state.newsE01Contracts.claims||[]:[];
  const report={year:newsYear(state.round),round:state.round,cardId:'E01',
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{},
    e01:{limit:E01_CONTRACT_POOL,claims:claims.map(x=>({...x})),
      unused:E01_CONTRACT_POOL-claims.length}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsE01Contracts=null;
  logEvent(state,'The San Francisco Call, '+report.year+
    ' · E01: '+claims.length+' из 2 арендных контрактов заключено. Остальные истекли; старых выплат по районам нет.','accent');
  return {ok:true,report};
}

export const H04_DONATION_COST=10;
export const H04_DONATION_VP=4;
export const H04_DONATION_INFLUENCE=2;
// This is a voluntary contribution during the active newspaper year, not
// a worker action (main or free). Any player may contribute, even during
// City Hall or while their representatives are already used or arrested.
export function h04DonationOptions(state,playerId){
  if(!Number.isInteger(playerId)||state?.players?.[playerId]?.id!==playerId)
    return {ok:false,reason:'player',available:false};
  const active=activeNewspaper(state)?.id==='H04'&&!state.finished&&
    state.newsLastResolvedRound!==state.round&&
    ['draft','declare','bids','ready','development'].includes(state.phase);
  const record=state.newsH04Donations?.round===state.round?state.newsH04Donations:null;
  const donated=!!record?.donations?.some(x=>x.playerId===playerId);
  const affordable=state.players[playerId].capital>=H04_DONATION_COST;
  return {ok:true,playerId,active,donated,affordable,
    available:active&&!donated&&affordable,cost:H04_DONATION_COST,
    vp:H04_DONATION_VP,influenceSteps:H04_DONATION_INFLUENCE};
}
export function donateH04(state,playerId){
  const opt=h04DonationOptions(state,playerId);
  if(!opt.ok)return {ok:false,reason:opt.reason};
  if(!opt.active)return {ok:false,reason:'not-active'};
  if(opt.donated)return {ok:false,reason:'already-donated'};
  if(!opt.affordable)return {ok:false,reason:'capital'};
  // A valid active issue from an old save has its claims initialized exactly
  // once. No main-action, free-action or worker movement state is touched.
  if(!state.newsH04Donations||state.newsH04Donations.round!==state.round||
     !Array.isArray(state.newsH04Donations.donations))
    state.newsH04Donations={round:state.round,donations:[]};
  const player=state.players[playerId];
  const influence=moveInfluence(state,playerId,H04_DONATION_INFLUENCE);
  player.capital-=H04_DONATION_COST;
  player.prestige=(Number(player.prestige)||0)+H04_DONATION_VP;
  const record={playerId,round:state.round,cost:H04_DONATION_COST,
    vp:H04_DONATION_VP,influenceSteps:influence.steps,
    influenceFrom:influence.from,influenceTo:influence.to};
  state.newsH04Donations.donations.push(record);
  if(Array.isArray(state.log))logEvent(state,player.name+
    ' пожертвовал $10 на детские санитарные пункты: +4 VP и +'+influence.steps+
    ' шага Influence. Рабочее действие не требовалось.','good');
  return {ok:true,record};
}
function resolveH04Newspaper(state,card){
  const donations=state.newsH04Donations?.round===state.round
    ?state.newsH04Donations.donations||[]:[];
  const report={year:newsYear(state.round),round:state.round,
    cardId:card.id,title:card.title,category:card.category,
    entries:[],changes:{},serviceRecognition:[],emergency:{},
    h04:{donations:donations.map(d=>({...d}))}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsH04Donations=null;
  logEvent(state,'The San Francisco Call, '+report.year+' · Итоги: «'+card.title+
    '». Пожертвований: '+donations.length+'. Дополнительных штрафов нет.','accent');
  return {ok:true,report};
}


 // H02 v2: a persistent citywide horse illness. The token is the expedition
 // destination; it never limits the area affected by the $2/road-edge tariff.
 export const H02_ORIGIN_DISTRICTS=Object.freeze([
   'northbeach','financial','civic','soma','mission','missionbay'
 ]);
 export function createH02Incident(round,rng=Math.random){
   const raw=Number(rng()),safe=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
   const index=Math.floor(safe*H02_ORIGIN_DISTRICTS.length);
   return {startRound:round,roll:index+1,districtId:H02_ORIGIN_DISTRICTS[index],
     resolvedRound:null,operation:null,lastAssessedRound:null,yearReports:[]};
 }
 export function h02ActiveIncident(state){
   const h=state?.newsH02Incident;
   return h&&h.resolvedRound==null&&H02_ORIGIN_DISTRICTS.includes(h.districtId)&&
     Number.isInteger(h.startRound)&&h.startRound<=state.round?h:null;
 }
 // One tariff authority for ordinary deliveries and all paid road-based
 // institutional operations, including simultaneous H01 and F02 incidents.
 export function paidRoadEdgeCost(state){
   return h02ActiveIncident(state)?2:DELIVERY_EDGE_COST;
 }
 export function h02Preview(state){
   const h=state?.newsH02Incident;
   if(!h||!H02_ORIGIN_DISTRICTS.includes(h.districtId))return null;
   return {startRound:h.startRound,roll:h.roll,districtId:h.districtId,
     active:!!h02ActiveIncident(state),resolvedRound:h.resolvedRound,
     tariff:paidRoadEdgeCost(state),
     operation:h.operation?{...h.operation,route:[...h.operation.route]}:null};
 }
 export function h02ExpeditionOptions(state,playerId){
   const h=h02ActiveIncident(state);
   if(!h)return {ok:false,
     reason:state.newsH02Incident?.resolvedRound!=null?'already-completed':'no-active-illness',
     services:[]};
   if(!Number.isInteger(playerId)||state.players?.[playerId]?.id!==playerId)
     return {ok:false,reason:'player',services:[]};
   const actionAvailable=canTakeMainAction(state,playerId)&&
     !state.pendingConstruction&&!state.pendingWorkerAction;
   const tariff=paidRoadEdgeCost(state);
   const services=(state.constructions||[]).filter(c=>c.status==='complete'&&
     H01_MEDICAL_IDS.includes(c.projectId)).map(c=>{
       const route=f02ServiceRoute(c.districtId,h.districtId);
       const cost=route?(route.length-1)*tariff:null;
       const reachable=actionAvailable&&workerCanReachDistrict(state,playerId,c.districtId);
       const affordable=cost!==null&&state.players[playerId].capital>=cost;
       return {constructionId:c.id,ownerId:c.playerId,projectId:c.projectId,
         districtId:c.districtId,route,cost,reachable,affordable,
         available:actionAvailable&&!!route&&reachable&&affordable};
     });
   return {ok:true,active:true,incident:h,tariff,actionAvailable,services,
     canComplete:services.some(x=>x.available)};
 }
 export function completeH02Expedition(state,playerId,constructionId){
   const opts=h02ExpeditionOptions(state,playerId);
   if(!opts.ok)return {ok:false,reason:opts.reason};
   if(state.pendingConstruction||state.pendingWorkerAction)
     return {ok:false,reason:'pending-action'};
   if(!opts.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
   const service=opts.services.find(c=>c.constructionId===constructionId);
   if(!service)return {ok:false,reason:'invalid-service'};
   if(!service.route)return {ok:false,reason:'route'};
   if(!service.reachable)return {ok:false,reason:'worker-range'};
   if(!service.affordable)return {ok:false,reason:'capital'};
   // The worker stays in place: the medical team travels over real roads.
   // No cargo is moved; the foreign clinic owner earns recognition, not cash.
   const action=consumeMainAction(state,playerId);
   if(!action.ok)return action;
   const p=state.players[playerId];
   p.capital-=service.cost;p.prestige=(Number(p.prestige)||0)+3;
   const influence=moveInfluence(state,playerId,1);
   const ownerInfluenceSteps=rewardNewspaperServiceOwner(state,playerId,service);
   const operation={playerId,serviceId:service.constructionId,ownerId:service.ownerId,
     sourceDistrictId:service.districtId,route:[...service.route],cost:service.cost,
     tariff:opts.tariff,prestige:3,influenceSteps:influence.steps,ownerInfluenceSteps,round:state.round};
   opts.incident.resolvedRound=state.round;
   opts.incident.operation=operation;
   logEvent(state,p.name+' организует санитарную операцию против болезни лошадей через '+
     (projectById(service.projectId)?.name||service.projectId)+' ('+
     (districtById(service.districtId)?.name||service.districtId)+') в '+
     (districtById(opts.incident.districtId)?.name||opts.incident.districtId)+
     ' за $'+service.cost+': +3 VP, +'+influence.steps+
     ' Influence; городской дорожный тариф восстановлен до $1.','good');
   return {ok:true,operation,worker:action.worker,route:[...service.route]};
 }
 export function settleH02Year(state){
   const h=state?.newsH02Incident;
   if(!h||h.startRound>state.round||h.lastAssessedRound===state.round||
      (h.resolvedRound!=null&&h.resolvedRound<state.round))
     return {ok:false,reason:h?.lastAssessedRound===state.round?'already-settled':'no-incident'};
   if(state.newsLastResolvedRound!==state.round)
     return {ok:false,reason:'not-year-end'};
   const outcome={round:state.round,year:newsYear(state.round),
     startRound:h.startRound,roll:h.roll,districtId:h.districtId,
     resolved:h.resolvedRound!=null,tariff:h.resolvedRound==null?2:1,
     operation:h.resolvedRound===state.round?h.operation:null,entries:[],changes:{}};
   h.yearReports??=[];h.yearReports.push(outcome);h.lastAssessedRound=state.round;
   const archived=(state.newsArchive||[]).findLast(r=>r.round===state.round);
   if(archived){
     if(archived.cardId==='H02')archived.h02=outcome;
     else archived.ongoingH02=outcome;
   }
   logEvent(state,'The San Francisco Call, '+outcome.year+' · Болезнь городских лошадей: '+
     (outcome.resolved?'кризис устранён, стандартный тариф восстановлен':
       'тариф $2 за переход сохраняется')+'. Годовых штрафов нет.','accent');
   return {ok:true,outcome};
 }
 function resolveH02Newspaper(state,card){
   if(!state.newsH02Incident)return {ok:false,reason:'no-incident'};
   const report={year:newsYear(state.round),round:state.round,cardId:card.id,
     title:card.title,category:card.category,entries:[],changes:{},
     serviceRecognition:[],emergency:{}};
   state.newsArchive.push(report);
   state.newsLastResolvedRound=state.round;
   return {ok:true,report};
 }


// C01 v2: a single D6 crime token, permanently threatening the focus and its
// neighbors until a paid raid from a finished police institution removes it.
export const C01_CRIME_DISTRICTS=Object.freeze([
  'northbeach','northbeach','chinatown','chinatown','soma','soma'
]);
const C01_POLICE_IDS=Object.freeze(['std_police','police']);
export function createC01Incident(round,rng=Math.random){
  const raw=Number(rng()),safe=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
  const index=Math.floor(safe*C01_CRIME_DISTRICTS.length);
  return {startRound:round,roll:index+1,districtId:C01_CRIME_DISTRICTS[index],
    resolvedRound:null,operation:null,lastAssessedRound:null,yearReports:[]};
}
export function c01ActiveIncident(state){
  const c=state?.newsC01Incident;
  return c&&c.resolvedRound==null&&C01_CRIME_DISTRICTS.includes(c.districtId)&&
    Number.isInteger(c.startRound)&&c.startRound<=state.round?c:null;
}
export function c01ThreatDistrictIds(state){
  const h=c01ActiveIncident(state);
  if(!h)return [];
  // The existing adjacency graph defines the radius, including its closed
  // nodes as borders; only buildable districts may contain eligible buildings.
  return [h.districtId,...districtNeighbors(h.districtId)]
    .filter((id,index,all)=>all.indexOf(id)===index&&districtById(id)?.buildable);
}
function c01PoliceDefender(state,districtId){
  const sources=(state.constructions||[]).filter(c=>c.status==='complete'&&
    C01_POLICE_IDS.includes(c.projectId)&&
    (c.districtId===districtId||
      (c.projectId==='police'&&districtNeighbors(districtId).includes(c.districtId))));
  if(!sources.length)return null;
  const order=turnOrder(state);
  // Approved rule: local police takes precedence over overlapping market
  // coverage. Two neighboring market police owned by different players is
  // UNDECIDED design; deterministic technical fallback, not a new rule:
  // frozen year turn order, then construction ID. No duplicate rewards.
  sources.sort((a,b)=>
    Number(b.districtId===districtId)-Number(a.districtId===districtId)||
    order.indexOf(a.playerId)-order.indexOf(b.playerId)||
    String(a.id).localeCompare(String(b.id)));
  return sources[0];
}
export function c01Preview(state){
  const h=state?.newsC01Incident;
  if(!h||!C01_CRIME_DISTRICTS.includes(h.districtId))return null;
  const active=!!c01ActiveIncident(state),threatenedDistrictIds=c01ThreatDistrictIds(state);
  const entries=[],protectedDistrictIds=[],exposedDistrictIds=[],protectedByDistrict={};
  for(const districtId of threatenedDistrictIds){
    // One penalty per owner/district. Police buildings themselves are
    // excluded, but non-police municipal facilities are still eligible.
    const owners=[...new Set((state.constructions||[]).filter(c=>
      c.status==='complete'&&c.districtId===districtId&&
      !C01_POLICE_IDS.includes(c.projectId)).map(c=>c.playerId))]
      .filter(pid=>!!state.players?.[pid]).sort((a,b)=>a-b);
    if(!owners.length)continue;
    const defender=c01PoliceDefender(state,districtId);
    if(defender){
      protectedDistrictIds.push(districtId);
      protectedByDistrict[districtId]={ownerId:defender.playerId,policeId:defender.id,
        policeDistrictId:defender.districtId};
    }else exposedDistrictIds.push(districtId);
    for(const playerId of owners)entries.push({
      playerId,districtIds:[districtId],kind:'c01-crime',
      defended:!!defender,capitalDue:defender?0:2,
      protectedBy:defender?.playerId??null,policeId:defender?.id??null
    });
  }
  return {startRound:h.startRound,roll:h.roll,districtId:h.districtId,
    active,resolvedRound:h.resolvedRound,
    operation:h.operation?{...h.operation,route:[...h.operation.route]}:null,
    threatenedDistrictIds,protectedDistrictIds,exposedDistrictIds,protectedByDistrict,entries};
}
export function c01RaidOptions(state,playerId){
  const h=c01ActiveIncident(state);
  if(!h)return {ok:false,
    reason:state.newsC01Incident?.resolvedRound!=null?'already-completed':'no-active-crime',
    services:[]};
  if(!Number.isInteger(playerId)||state.players?.[playerId]?.id!==playerId)
    return {ok:false,reason:'player',services:[]};
  const actionAvailable=canTakeMainAction(state,playerId)&&
    !state.pendingConstruction&&!state.pendingWorkerAction;
  const tariff=paidRoadEdgeCost(state);
  const services=(state.constructions||[]).filter(c=>c.status==='complete'&&
    C01_POLICE_IDS.includes(c.projectId)).map(c=>{
      const route=f02ServiceRoute(c.districtId,h.districtId);
      const cost=route?(route.length-1)*tariff:null;
      const reachable=actionAvailable&&workerCanReachDistrict(state,playerId,c.districtId);
      const affordable=cost!==null&&state.players[playerId].capital>=cost;
      return {constructionId:c.id,ownerId:c.playerId,projectId:c.projectId,
        districtId:c.districtId,route,cost,reachable,affordable,
        available:actionAvailable&&!!route&&reachable&&affordable};
    });
  return {ok:true,incident:h,tariff,actionAvailable,services,
    canComplete:services.some(x=>x.available)};
}
export function completeC01Raid(state,playerId,constructionId){
  const opts=c01RaidOptions(state,playerId);
  if(!opts.ok)return {ok:false,reason:opts.reason};
  if(state.pendingConstruction||state.pendingWorkerAction)
    return {ok:false,reason:'pending-action'};
  if(!opts.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  const source=opts.services.find(c=>c.constructionId===constructionId);
  if(!source)return {ok:false,reason:'invalid-service'};
  if(!source.route)return {ok:false,reason:'route'};
  if(!source.reachable)return {ok:false,reason:'worker-range'};
  if(!source.affordable)return {ok:false,reason:'capital'};
  // One real main action. Representative remains at their physical position;
  // a separate police team drives along the existing delivery road graph.
  const action=consumeMainAction(state,playerId);
  if(!action.ok)return action;
  const p=state.players[playerId];
  p.capital-=source.cost;p.prestige=(Number(p.prestige)||0)+2;
  const influence=moveInfluence(state,playerId,1);
  const ownerInfluenceSteps=rewardNewspaperServiceOwner(state,playerId,source);
  const operation={playerId,serviceId:source.constructionId,ownerId:source.ownerId,
    sourceDistrictId:source.districtId,route:[...source.route],cost:source.cost,
    tariff:opts.tariff,prestige:2,influenceSteps:influence.steps,ownerInfluenceSteps,round:state.round};
  opts.incident.resolvedRound=state.round;
  opts.incident.operation=operation;
  logEvent(state,p.name+' проводит полицейский рейд из '+
    (districtById(source.districtId)?.name||source.districtId)+' в '+
    (districtById(opts.incident.districtId)?.name||opts.incident.districtId)+
    ' за $'+source.cost+': +2 VP и +'+influence.steps+
    ' Influence. Банда ликвидирована во всей зоне угрозы.','good');
  return {ok:true,operation,worker:action.worker,route:[...source.route]};
}
export function settleC01Year(state){
  const h=state?.newsC01Incident;
  if(!h||h.startRound>state.round||h.lastAssessedRound===state.round||
     (h.resolvedRound!=null&&h.resolvedRound<state.round))
    return {ok:false,reason:h?.lastAssessedRound===state.round?'already-settled':'no-incident'};
  if(state.newsLastResolvedRound!==state.round)
    return {ok:false,reason:'not-year-end'};
  const alive=h.resolvedRound==null,preview=c01Preview(state);
  const entries=[],changes={},influenceRewards=[];
  if(alive&&preview){
    for(const e of preview.entries){
      const player=state.players[e.playerId];if(!player)continue;
      const paid=e.defended?0:Math.min(2,Math.max(0,player.capital||0));
      if(paid)player.capital-=paid;
      entries.push({...e,actual:-paid});
      if(paid){
        changes[e.playerId]??={capital:0,influence:0,prestige:0};
        changes[e.playerId].capital-=paid;
      }
    }
    // Exactly one police owner credited per eligible protected district, not
    // once per building and not once per affected owner.
    for(const [districtId,defender] of Object.entries(preview.protectedByDistrict)){
      const owner=defender.ownerId;if(!state.players[owner])continue;
      const steps=moveInfluence(state,owner,1).steps;
      influenceRewards.push({districtId,playerId:owner,policeId:defender.policeId,steps});
      if(steps){
        changes[owner]??={capital:0,influence:0,prestige:0};
        changes[owner].influence+=steps;
      }
    }
  }
  const outcome={round:state.round,year:newsYear(state.round),
    startRound:h.startRound,roll:h.roll,districtId:h.districtId,
    resolved:!alive,operation:h.resolvedRound===state.round?h.operation:null,
    threatenedDistrictIds:preview?.threatenedDistrictIds||[],
    entries,influenceRewards,changes};
  h.yearReports??=[];h.yearReports.push(outcome);h.lastAssessedRound=state.round;
  const archived=(state.newsArchive||[]).findLast(r=>r.round===state.round);
  if(archived){
    if(archived.cardId==='C01'){
      archived.c01=outcome;archived.entries=entries;archived.changes=changes;
    }else archived.ongoingC01=outcome;
  }
  logEvent(state,'The San Francisco Call, '+outcome.year+' · Уличные банды: '+
    (alive?'опасны '+outcome.threatenedDistrictIds.length+' районов':'ликвидированы')+
    ', потери $'+entries.reduce((n,e)=>n-Math.min(0,e.actual),0)+
    ', полицейских благодарностей '+influenceRewards.length+'.','accent');
  return {ok:true,outcome};
}
function resolveC01Newspaper(state,card){
  if(!state.newsC01Incident)return {ok:false,reason:'no-incident'};
  const report={year:newsYear(state.round),round:state.round,cardId:card.id,
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{}};
  state.newsArchive.push(report);state.newsLastResolvedRound=state.round;
  const result=settleC01Year(state);
  if(!result.ok)return result;
  return {ok:true,report};
}

// H01 v2: one epidemic token with an expanding area on the existing graph.
// The initial location is drawn on reveal, never on a preview or at year end.
export const H01_ORIGIN_DISTRICTS=Object.freeze([
  'chinatown','northbeach','missionbay','potrero','bernal','innerrichmond'
]);
export function createH01Incident(round,rng=Math.random){
  const raw=Number(rng()),safe=Number.isFinite(raw)?Math.max(0,Math.min(1-Number.EPSILON,raw)):0;
  const index=Math.floor(safe*H01_ORIGIN_DISTRICTS.length);
  return {startRound:round,roll:index+1,districtId:H01_ORIGIN_DISTRICTS[index],
    radius:0,resolvedRound:null,operation:null,lastAssessedRound:null,yearReports:[]};
}
export function h01ActiveIncident(state){
  const h=state?.newsH01Incident;
  return h&&h.resolvedRound==null&&H01_ORIGIN_DISTRICTS.includes(h.districtId)
    &&Number.isInteger(h.startRound)&&h.startRound<=state.round?h:null;
}
export function h01InfectedDistrictIds(state){
  const h=h01ActiveIncident(state);if(!h)return [];
  // Golden Gate Park may connect neighborhoods as a pass-through, but it is
  // not an eligible penalty district; Presidio/Twin Peaks are not traversable.
  const radius=Math.max(0,Math.floor(Number(h.radius)||0));
  const seen=new Set([h.districtId]),queue=[[h.districtId,0]],infected=[];
  for(let k=0;k<queue.length;k++){
    const [id,distance]=queue[k],district=districtById(id);
    if(district?.buildable)infected.push(id);
    if(distance>=radius)continue;
    for(const next of districtNeighbors(id)){
      if(seen.has(next)||!districtById(next)?.passable)continue;
      seen.add(next);queue.push([next,distance+1]);
    }
  }
  return infected;
}
const H01_MEDICAL_IDS=Object.freeze(['std_clinic','clinic']);
function h01MedicalProtection(state,districtId){
  const clinics=(state.constructions||[]).filter(c=>c.status==='complete'&&
    H01_MEDICAL_IDS.includes(c.projectId)&&
    (c.districtId===districtId||
     (c.projectId==='clinic'&&districtNeighbors(districtId).includes(c.districtId))));
  if(!clinics.length)return null;
  const order=turnOrder(state);
  // The two adjacent market clinics tie is a NOT-YET-APPROVED design edge.
  // Deterministic technical fallback: local institution first, then the fixed
  // year's turn order, then construction id. Never double-score one district.
  clinics.sort((a,b)=>
    Number(b.districtId===districtId)-Number(a.districtId===districtId)||
    order.indexOf(a.playerId)-order.indexOf(b.playerId)||
    String(a.id).localeCompare(String(b.id)));
  return clinics[0];
}
export function h01Preview(state){
  const h=state?.newsH01Incident;
  if(!h||!H01_ORIGIN_DISTRICTS.includes(h.districtId))return null;
  const active=!!h01ActiveIncident(state);
  const districts=active?h01InfectedDistrictIds(state):[];
  const entries=[],protectedDistrictIds=[],exposedDistrictIds=[],protectedByDistrict={};
  for(const districtId of districts){
    const owners=[...new Set((state.constructions||[]).filter(c=>
      c.status==='complete'&&c.districtId===districtId&&
      !H01_MEDICAL_IDS.includes(c.projectId)).map(c=>c.playerId))].sort((a,b)=>a-b);
    if(!owners.length)continue;
    const clinic=h01MedicalProtection(state,districtId);
    if(clinic){
      protectedDistrictIds.push(districtId);
      protectedByDistrict[districtId]={ownerId:clinic.playerId,
        clinicId:clinic.id,clinicDistrictId:clinic.districtId};
    }else exposedDistrictIds.push(districtId);
    for(const playerId of owners)
      entries.push({playerId,districtIds:[districtId],kind:'h01-epidemic',
        defended:!!clinic,capitalDue:clinic?0:2,
        protectedBy:clinic?.playerId??null,clinicId:clinic?.id??null});
  }
  return {startRound:h.startRound,roll:h.roll,districtId:h.districtId,
    radius:h.radius,active,resolvedRound:h.resolvedRound,
    operation:h.operation?{...h.operation,route:[...h.operation.route]}:null,
    infectedDistrictIds:districts,protectedDistrictIds,exposedDistrictIds,
    protectedByDistrict,entries};
}
export function h01ExpeditionOptions(state,playerId){
  const h=h01ActiveIncident(state);
  if(!h)return {ok:false,reason:state.newsH01Incident?.resolvedRound!=null?'already-completed':'no-active-epidemic',services:[]};
  if(!Number.isInteger(playerId)||state.players?.[playerId]?.id!==playerId)
    return {ok:false,reason:'player',services:[]};
  const actionAvailable=canTakeMainAction(state,playerId)&&
    !state.pendingConstruction&&!state.pendingWorkerAction;
  const tariff=paidRoadEdgeCost(state);
  const services=(state.constructions||[]).filter(c=>c.status==='complete'&&
    H01_MEDICAL_IDS.includes(c.projectId)).map(c=>{
      const route=f02ServiceRoute(c.districtId,h.districtId);
      const cost=route?(route.length-1)*tariff:null;
      const reachable=actionAvailable&&workerCanReachDistrict(state,playerId,c.districtId);
      const affordable=cost!==null&&state.players[playerId].capital>=cost;
      return {constructionId:c.id,ownerId:c.playerId,projectId:c.projectId,
        districtId:c.districtId,route,cost,reachable,affordable,
        available:actionAvailable&&!!route&&reachable&&affordable};
    });
  return {ok:true,active:true,incident:h,tariff,actionAvailable,services,
    canComplete:services.some(x=>x.available)};
}
export function completeH01Expedition(state,playerId,constructionId){
  const opts=h01ExpeditionOptions(state,playerId);
  if(!opts.ok)return {ok:false,reason:opts.reason};
  if(!opts.actionAvailable)return {ok:false,reason:'main-action-unavailable'};
  if(state.pendingConstruction||state.pendingWorkerAction)
    return {ok:false,reason:'pending-action'};
  const service=opts.services.find(c=>c.constructionId===constructionId);
  if(!service)return {ok:false,reason:'invalid-service'};
  if(!service.route)return {ok:false,reason:'route'};
  if(!service.reachable)return {ok:false,reason:'worker-range'};
  if(!service.affordable)return {ok:false,reason:'capital'};
  // The representative stays in their own district. Only the medical team
  // follows the paid route; the operation still spends one real main action.
  const action=consumeMainAction(state,playerId);
  if(!action.ok)return action;
  const p=state.players[playerId];
  p.capital-=service.cost;p.prestige=(Number(p.prestige)||0)+2;
  const influence=moveInfluence(state,playerId,1);
  const ownerInfluenceSteps=rewardNewspaperServiceOwner(state,playerId,service);
  const op={playerId,serviceId:service.constructionId,ownerId:service.ownerId,
    sourceDistrictId:service.districtId,route:[...service.route],cost:service.cost,
    tariff:opts.tariff,prestige:2,influenceSteps:influence.steps,ownerInfluenceSteps,round:state.round};
  opts.incident.resolvedRound=state.round;
  opts.incident.operation=op;
  logEvent(state,p.name+' организует санитарную экспедицию через '+
    (projectById(service.projectId)?.name||service.projectId)+' ('+
    (districtById(service.districtId)?.name||service.districtId)+') в '+
    (districtById(opts.incident.districtId)?.name||opts.incident.districtId)+
    ' за $'+service.cost+': +2 VP и +'+influence.steps+' Influence.','good');
  return {ok:true,operation:op,worker:action.worker,route:[...service.route]};
}
export function settleH01Year(state){
  const h=state?.newsH01Incident;
  if(!h||h.startRound>state.round||h.lastAssessedRound===state.round)
    return {ok:false,reason:h?.lastAssessedRound===state.round?'already-settled':'no-incident'};
  // This exported settlement is intentionally callable only after the
  // current newspaper has been resolved. Previewing an unfinished year
  // must never debit a player or award clinic Influence ahead of schedule.
  if(state.newsLastResolvedRound!==state.round)
    return {ok:false,reason:'not-year-end'};
  const alive=h.resolvedRound==null;
  const preview=h01Preview(state);
  const entries=[],changes={},influenceRewards=[];
  // Only active districts with at least one non-medical finished building
  // may trigger a penalty or any protective Influence.
  if(alive&&preview){
    for(const e of preview.entries){
      const player=state.players[e.playerId];
      if(!player)continue;
      const paid=e.defended?0:Math.min(2,Math.max(0,player.capital||0));
      if(paid)player.capital-=paid;
      entries.push({...e,actual:-paid});
      if(paid){
        changes[e.playerId]??={capital:0,influence:0,prestige:0};
        changes[e.playerId].capital-=paid;
      }
    }
    // One credited owner per protected *district*, not per building/owner.
    for(const [districtId,defender] of Object.entries(preview.protectedByDistrict)){
      const owner=defender.ownerId;
      if(!state.players[owner])continue;
      const steps=moveInfluence(state,owner,1).steps;
      influenceRewards.push({districtId,playerId:owner,clinicId:defender.clinicId,steps});
      if(steps){
        changes[owner]??={capital:0,influence:0,prestige:0};
        changes[owner].influence+=steps;
      }
    }
  }
  const outcome={round:state.round,year:newsYear(state.round),
    startRound:h.startRound,roll:h.roll,districtId:h.districtId,
    radius:h.radius,resolved:!alive,operation:h.resolvedRound===state.round?h.operation:null,
    infectedDistrictIds:preview?.infectedDistrictIds||[],
    entries,influenceRewards,changes};
  h.yearReports??=[];h.yearReports.push(outcome);h.lastAssessedRound=state.round;
  const archived=(state.newsArchive||[]).findLast(r=>r.round===state.round);
  if(archived){
    if(archived.cardId==='H01'){
      archived.h01=outcome;
      archived.entries=entries;
      archived.changes=changes;
    }else archived.ongoingH01=outcome;
  }
  logEvent(state,'The San Francisco Call, '+outcome.year+' · Эпидемия: '+
    (alive?'радиус '+outcome.radius+', незащищённых районов '+
      (preview?.exposedDistrictIds.length||0):'ликвидирована')+
    ', потерь $'+entries.reduce((a,e)=>a-Math.min(0,e.actual),0)+
    ', медицинских благодарностей '+influenceRewards.length+'.','accent');
  return {ok:true,outcome};
}
function resolveH01Newspaper(state,card){
  const h=state.newsH01Incident;
  if(!h)return {ok:false,reason:'no-incident'};
  const report={year:newsYear(state.round),round:state.round,cardId:card.id,
    title:card.title,category:card.category,entries:[],changes:{},
    serviceRecognition:[],emergency:{}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  const result=settleH01Year(state);
  if(!result.ok)return result;
  return {ok:true,report};
}

function resolveH03Newspaper(state,card){
  const applied=state.newsH03SupplyRound===state.round;
  const report={year:newsYear(state.round),round:state.round,
    cardId:card.id,title:card.title,category:card.category,
    entries:[],changes:{},serviceRecognition:[],emergency:{},
    h03:{applied,removedSlots:applied?H03_SEA_PORT_IDS.length:0,
      portIds:applied?[...H03_SEA_PORT_IDS]:[]}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  state.newsH03SupplyRound=null;
  logEvent(state,'The San Francisco Call, '+report.year+' · Итоги: «'+card.title+
    '». '+(applied?'Портовое снабжение сокращено на 4 материала.':'Запасы прежней партии сохранены без повторного сокращения.')+
    ' Дополнительных штрафов нет.','accent');
  return {ok:true,report};
}

function resolveF03Newspaper(state,card){
  const incident=f03CurrentPortIncident(state);
  if(!incident)return {ok:false,reason:'no-active-port-fire'};
  // F03 merely redistributes existing city supply; the remaining stock
  // must still be available for ordinary freight pickups during this year.
  const report={year:newsYear(state.round),round:state.round,
    cardId:card.id,title:card.title,category:card.category,
    entries:[],changes:{},serviceRecognition:[],emergency:{},
    f03:{roll:incident.roll,portId:incident.portId,
      originStock:[...incident.originStock],
      redistributed:incident.redistributed,
      allocations:incident.allocations.map(a=>({...a}))}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  // Expire active port closure metadata. The consumed stocks from this year
  // remain unchanged; only the NEXT normal refresh opens every port again.
  state.newsF03Incident=null;
  logEvent(state,'The San Francisco Call, '+report.year+' · Итоги: «'+card.title+
    '». Портовые грузы перераспределены без дополнительных штрафов.','accent');
  return {ok:true,report};
}

export function newsPreview(state){
  const card=activeNewspaper(state);
  if(card?.id==='E06')return {card,entries:[],threatened:[],protected:[],
    summary:{districts:0,exposed:0,safe:0},e06:e06ReliefPreview(state)};
  if(card?.id==='E05')return {card,entries:[],threatened:[],protected:[],
    summary:{districts:0,exposed:0,safe:0},e05:e05RecognitionPreview(state)};
  if(card?.id==='E04')return {card,entries:[],threatened:[],protected:[],
    summary:{districts:0,exposed:0,safe:0},e04:e04StrikePreview(state)};
  if(card?.id==='E03')return {card,entries:[],threatened:E03_AID_DISTRICTS,protected:[],
    summary:{districts:2,exposed:0,safe:0},e03:e03AidPreview(state)};
  if(card?.id==='E02')return {card,entries:[],threatened:[],protected:[],
    summary:{districts:0,exposed:0,safe:0},e02:e02TradeWeekPreview(state)};
  if(card?.id==='E01')return {card,entries:[],threatened:[],protected:[],
    summary:{districts:0,exposed:0,safe:0},e01:e01ContractPreview(state)};
  if(card?.id==='C03'){
    const offer=c03CurrentOffer(state);
    return {card,entries:[],threatened:[],protected:[],summary:{districts:0,exposed:0,safe:0},
      c03:offer?{round:offer.round,order:[...offer.order],cursor:offer.cursor,
        completed:offer.completed,decisions:offer.decisions.map(d=>({...d})),
        currentPlayerId:c03OfferPlayer(state),deckRemaining:state.deck.length}:null};
  }
  if(card?.id==='C02'){
    const lot=c02Preview(state);
    return {card,entries:[],threatened:lot?.active?[lot.districtId]:[],protected:[],
      summary:{districts:lot?.active?1:0,exposed:0,safe:0},c02:lot};
  }
  if(card?.id==='C01'){
    const raid=c01Preview(state);
    return {card,entries:raid?.entries||[],
      threatened:raid?.threatenedDistrictIds||[],protected:raid?.protectedDistrictIds||[],
      summary:{districts:raid?.threatenedDistrictIds.length||0,
        exposed:raid?.exposedDistrictIds.length||0,safe:raid?.protectedDistrictIds.length||0},
      c01:raid};
  }
  if(card?.id==='H02'){
    const illness=h02Preview(state);
    return {card,entries:[],threatened:illness?.active?[illness.districtId]:[],protected:[],
      summary:{districts:illness?.active?1:0,exposed:0,safe:0},h02:illness};
  }
  if(card?.id==='H01'){
    const epidemic=h01Preview(state);
    return {card,entries:epidemic?.entries||[],
      threatened:epidemic?.infectedDistrictIds||[],
      protected:epidemic?.protectedDistrictIds||[],
      summary:{districts:epidemic?.infectedDistrictIds.length||0,
        exposed:epidemic?.exposedDistrictIds.length||0,safe:epidemic?.protectedDistrictIds.length||0},
      h01:epidemic};
  }
  if(!card)return {card:null,entries:[],threatened:[],protected:[],summary:{}};
  if(card.id==='H04'){
    const donations=state.newsH04Donations?.round===state.round
      ?state.newsH04Donations.donations||[]:[];
    return {card,entries:[],threatened:[],protected:[],
      summary:{districts:0,exposed:0,safe:0},
      h04:{donations:donations.map(d=>({...d})),
        options:(state.players||[]).map(p=>h04DonationOptions(state,p.id))}};
  }
  if(card.id==='H03'){
    const applied=state.newsH03SupplyRound===state.round;
    return {card,entries:[],threatened:[],protected:[],
      summary:{districts:0,exposed:0,safe:0},
      h03:{applied,removedSlots:applied?H03_SEA_PORT_IDS.length:0,
        portIds:applied?[...H03_SEA_PORT_IDS]:[]}};
  }
  if(card.id==='F03'){
    const f03=f03CurrentPortIncident(state);
    const node=LOGISTICS_NODES.find(n=>n.id===f03?.portId);
    return {card,entries:[],threatened:node?[node.districtId]:[],protected:[],
      summary:{districts:node?1:0,exposed:0,safe:0},
      f03:f03?{...f03,originStock:[...f03.originStock],
        allocations:f03.allocations.map(a=>({...a}))}:null};
  }
  if(card.id==='F02'){
    const incident=f02ActiveIncident(state);
    return {card,entries:[],threatened:incident&&(incident.firePending||incident.manhuntPending)?[incident.districtId]:[],
      protected:[],summary:{districts:incident?1:0,exposed:incident?Number(incident.firePending)+Number(incident.manhuntPending):0,safe:0},
      f02:incident?{...incident,actions:incident.actions.map(x=>({...x,route:[...x.route]}))}:null};
  }
  if(card.id==='F04'){
    const f04=f04NoticePreview(state);
    const threatened=[...new Set((f04?.notices||[]).filter(n=>n.status!=='closed')
      .flatMap(n=>(n.status==='choose'?n.candidateIds:[n.constructionId])
        .map(id=>(state.constructions||[]).find(c=>c.id===id)?.districtId).filter(Boolean)))];
    return {card,entries:[],threatened,protected:[],
      summary:{districts:threatened.length,exposed:(f04?.notices||[]).filter(n=>n.status==='open').length,safe:0},f04};
  }
  if(card.id==='F01'){
    const f01=f01NoticePreview(state);
    return {card,entries:[],threatened:[],protected:[],
      summary:{districts:0,exposed:0,safe:0},f01};
  }
  const candidates=(state.constructions||[]).filter(c=>newspaperTargets(state,card,c));
  // Multiple properties from one owner in one district count once.
  const groups=new Map();
  for(const c of candidates){
    const key=card.frequency==='oncePerPlayer'||card.target==='service'
      ? String(c.playerId)
      : c.playerId+'|'+c.districtId;
    if(!groups.has(key))groups.set(key,{playerId:c.playerId,districtIds:[],projectIds:[],kind:card.target});
    const g=groups.get(key);
    if(!g.districtIds.includes(c.districtId))g.districtIds.push(c.districtId);
    if(!g.projectIds.includes(c.projectId))g.projectIds.push(c.projectId);
  }
  const entries=[];
  for(const g of groups.values()){
    if(card.target==='service'){
      entries.push({...g,districtId:g.districtIds[0],defended:false,stationOwners:[],temporary:false,delta:card.delta});
      continue;
    }
    // A once-per-player consequence is prevented only if ALL matching
    // completed properties of that owner are defended.
    const coverage=g.districtIds.map(id=>({
      id,sources:newsServiceSources(state,id,card.defense),
      temporary:!!state.newsEmergency?.[id]
    }));
    const exposed=coverage.filter(x=>!x.sources.length&&!x.temporary);
    const prevented=coverage.filter(x=>x.sources.length||x.temporary);
    const protectedGroup=exposed.length===0;
    const stationOwners=[...new Set(prevented.flatMap(x=>x.sources.map(c=>c.playerId)))];
    entries.push({...g,districtId:g.districtIds[0],defended:card.delta<0&&protectedGroup,
      exposedDistrictIds:exposed.map(x=>x.id),preventedDistrictIds:prevented.map(x=>x.id),
      stationOwners,temporary:coverage.some(x=>x.temporary),
      delta:card.delta});
  }
  const threatened=[...new Set(entries.flatMap(e=>e.exposedDistrictIds||[]))];
  const protectedIds=[...new Set(entries.flatMap(e=>e.preventedDistrictIds||[]))];
  return {card,entries,threatened,protected:protectedIds,
    summary:{districts:[...new Set(candidates.map(c=>c.districtId))].length,
      exposed:threatened.length,safe:protectedIds.length}};
}
export function takeNewspaperEmergency(state,playerId,districtId){
  const card=activeNewspaper(state),player=state.players?.[playerId];
  if(!card||['F01','F02','F03','F04','H01','H02','H03','H04','C01','C02','C03'].includes(card.id)||card.delta>=0)return {ok:false,reason:'not-negative-event'};
  if(!districtById(districtId)?.buildable)return {ok:false,reason:'district-not-buildable'};
  if(state.newsEmergency?.[districtId])return {ok:false,reason:'already-protected'};
  if(!player||player.capital<1)return {ok:false,reason:'need-$1'};
  const can=canTakeMainAction(state,playerId);
  if(!can)return {ok:false,reason:'select-active-worker'};
  // The ordinary worker's range and main action restrictions also apply.
  const action=consumeMainAction(state,playerId,districtId);
  if(!action.ok)return action;
  player.capital-=1;
  state.newsEmergency[districtId]={playerId,round:state.round,cardId:card.id};
  logEvent(state,player.name+' тратит $1 и действие представителя на экстренные меры в '+districtById(districtId).name+
    ' против «'+card.title+'».','good');
  return {ok:true,action};
}
export function resolveNewspaper(state){
  ensureNewspaper(state);
  if(state.newsLastResolvedRound===state.round)return {ok:false,reason:'already-resolved'};
  const forecast=newsPreview(state);
  const {card,entries}=forecast;
  if(!card)return {ok:false,reason:'no-card'};
  if(card.id==='F01')return resolveF01Newspaper(state,card);
  if(card.id==='F02')return resolveF02Newspaper(state,card);
  if(card.id==='F03')return resolveF03Newspaper(state,card);
  if(card.id==='H01')return resolveH01Newspaper(state,card);
  if(card.id==='H02')return resolveH02Newspaper(state,card);
  if(card.id==='C01')return resolveC01Newspaper(state,card);
  if(card.id==='C02')return resolveC02Newspaper(state,card);
  if(card.id==='C03')return resolveC03Newspaper(state,card);
  if(card.id==='H03')return resolveH03Newspaper(state,card);
  if(card.id==='H04')return resolveH04Newspaper(state,card);
  if(card.id==='F04')return resolveF04Newspaper(state,card);
  if(card.id==='E01')return resolveE01Newspaper(state,card);
  if(card.id==='E02')return resolveE02Newspaper(state,card);
  if(card.id==='E03')return resolveE03Newspaper(state,card);
  if(card.id==='E04')return resolveE04Newspaper(state,card);
  if(card.id==='E05')return resolveE05Newspaper(state,card);
  if(card.id==='E06')return resolveE06Newspaper(state,card);
  const changes=new Map();
  const write=(pid,key,amount)=>{
    const p=state.players?.[pid];if(!p)return 0;
    let actual=0;
    if(key==='influence'){
      actual=moveInfluence(state,pid,amount).steps;
    }else{
      actual=amount<0?Math.max(-Math.max(0,p[key]||0),amount):amount;
      p[key]=Math.max(0,(p[key]||0)+actual);
    }
    const result=changes.get(pid)||{capital:0,influence:0,prestige:0};
    result[key]+=actual;
    changes.set(pid,result);
    return actual;
  };
  const protectedByService=new Set();
  const results=[];
  for(const e of entries){
    if(card.delta<0&&e.stationOwners?.length){
      for(const pid of e.stationOwners)protectedByService.add(pid);
    }
    if(card.delta<0&&e.defended){
      results.push({...e,actual:0});
      continue;
    }
    const actual=write(e.playerId,card.resource,card.delta);
    results.push({...e,actual});
  }
  // Once per issue, not per protected building/region. Any service owner
  // that prevented actual eligibility for a penalty receives recognition.
  if(card.delta<0)for(const pid of protectedByService)write(pid,'influence',1);
  const report={year:newsYear(state.round),round:state.round,
    cardId:card.id,title:card.title,category:card.category,
    entries:results,changes:Object.fromEntries(changes),
    serviceRecognition:[...protectedByService],emergency:{...state.newsEmergency}};
  state.newsArchive.push(report);
  state.newsLastResolvedRound=state.round;
  const message=[...changes].map(([pid,d])=>{
    const player=state.players[pid];
    return player.name+' ('+Object.entries(d).filter(([,n])=>n!==0).map(([k,n])=>
      (k==='capital'?'$':k==='influence'?'Влияние ':'ПО ')+(n>0?'+':'')+n).join(', ')+')';
  }).join('; ')||'изменений нет';
  logEvent(state,'The San Francisco Call, '+report.year+' · Итоги: «'+card.title+'». '+message+'.','accent');
  return {ok:true,report};
}
