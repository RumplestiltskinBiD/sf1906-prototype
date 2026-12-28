import test from 'node:test';
import assert from 'node:assert/strict';
import {GOAL_CARD_PRESENTATION as faces} from './goal-card-view.js';
import {CITY_GOALS,DISTRICTS,COASTAL_GOAL_DISTRICTS,cityGoalTarget,cityGoalEvaluation} from './game-core.js?v=activation33';
test('approved presentation covers all goals and highlights canonical eligible districts',()=>{
 assert.deepEqual(Object.keys(faces).sort(),CITY_GOALS.map(g=>g.id).sort());
 assert.deepEqual(faces.C06.ids,COASTAL_GOAL_DISTRICTS);
 assert.deepEqual(faces.C03.ids,DISTRICTS.filter(d=>d.port||d.rail).map(d=>d.id));
 assert.deepEqual(faces.C01.ids,['outerrichmond','innerrichmond','sunset','innersunset']);
 assert.deepEqual(faces.C02.ids,['financial','civic','soma']);
 assert.deepEqual(faces.C05.ids,['missionbay']);
 assert.equal(faces.C04.ids,null);assert.equal(faces.C07.ids,null);assert.equal(faces.C07.diagram,'capital');
 for(const g of CITY_GOALS)assert.equal(Number(faces[g.id].stat.split('/')[0]),cityGoalTarget(g.id));
 assert.deepEqual(faces.C03.types,['Промышленное','Торговое']);
});
test('C04 requires distinct public project IDs in distinct districts (no rule change)',()=>{
 const site=(id,projectId,districtId)=>({id,playerId:0,projectId,districtId,status:'complete'});
 const state={constructions:[site('A','std_fire','mission'),site('B','std_fire','soma')]};
 assert.equal(cityGoalEvaluation(state,0,'C04').complete,false);
 state.constructions[1]=site('B','std_clinic','mission');
 assert.equal(cityGoalEvaluation(state,0,'C04').complete,false);
 state.constructions[1]=site('B','std_clinic','soma');
 assert.equal(cityGoalEvaluation(state,0,'C04').complete,true);
});
