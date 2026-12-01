// Structural–Dynamic Relativity: exact modular operators, no physical-law claim.
// Zero-based structural addresses. Decimal strings are the portable BigInt wire format.
// The fixed canonical entity space is 12^4. Inner resolution is independent.
export const SDR_SCHEMA='OMEGA_STRUCTURAL_DYNAMIC_RELATIVITY_V1';
export const SDR_SIZE=20736, SDR_SCALE=1000000;
const MAX_HISTORY=256,MAX_ENTITIES=512,MAX_VISITS=4096;
const int=(v,min,max,label)=>{if(!Number.isSafeInteger(v)||v<min||v>max)throw RangeError(label);return v};
const dec=(v,label='INTEGER')=>{if(typeof v==='bigint')v=v.toString();if(typeof v==='number'&&Number.isSafeInteger(v))v=String(v);if(typeof v!=='string'||v.length>160||! /^(?:0|-?[1-9]\d*)$/.test(v))throw Error(label+'_INVALID');return BigInt(v)};
const mod=(a,n)=>((a%n)+n)%n;
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a};
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const admittedStates=new WeakSet();
const sealState=x=>{const p=freeze(x);admittedStates.add(p);return p};
const sha=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value))))).map(n=>n.toString(16).padStart(2,'0')).join('');
export function addressCount(depth){return 12n**BigInt(int(depth,1,64,'RESOLUTION_INVALID'))}
function address(v,n){const x=dec(v,'ADDRESS');if(x<0n||x>=n)throw RangeError('ADDRESS_OUT_OF_RANGE');return x}
export function encode12(digits){if(!Array.isArray(digits)||digits.length<1||digits.length>64)throw Error('DIGITS_INVALID');return digits.reduce((s,d)=>s*12n+BigInt(int(d,0,11,'DIGIT_INVALID')),0n).toString()}
export function decode12(value,depth){let x=address(value,addressCount(depth));const digits=Array(depth);for(let i=depth-1;i>=0;i--){digits[i]=Number(x%12n);x/=12n}return digits}
export function partitionAddress(value,depth,factors=[2,2,3]){
 if(!Array.isArray(factors)||factors.length!==3||factors.some(x=>x!==2&&x!==3)||factors.reduce((a,b)=>a*b,1)!==12)throw Error('PARTITION_FACTORS_MUST_MULTIPLY_TO_12');
 const digits=decode12(value,depth),subdigits=digits.flatMap(d=>{let n=d;const out=[];for(let i=factors.length-1;i>=0;i--){out.unshift(n%factors[i]);n=Math.floor(n/factors[i])}return out});
 const radices=digits.flatMap(()=>factors),prefixes=[];let prefix=0n,size=addressCount(depth);
 for(let i=0;i<radices.length;i++){prefix=prefix*BigInt(radices[i])+BigInt(subdigits[i]);size/=BigInt(radices[i]);prefixes.push({level:i+1,index:prefix.toString(),start:(prefix*size).toString(),size:size.toString()})}
 return freeze({address:encode12(digits),depth,digits,factors:[...factors],subdigits,prefixes});
}
export function translate(value,step,index,depth){const n=addressCount(depth);return mod(address(value,n)+dec(step,'STEP')*dec(index,'INDEX'),n).toString()}
export function cycleProof(step,depth){const n=addressCount(depth),g=gcd(dec(step),n);return freeze({modulus:String(n),gcd:String(g),period:String(n/g),fullCycle:g===1n})}
export function coupledCoverage(outerStep=37,innerStep=73,outerDepth=4,innerDepth=4){
 const a=dec(cycleProof(outerStep,outerDepth).period),b=dec(cycleProof(innerStep,innerDepth).period),total=addressCount(outerDepth)*addressCount(innerDepth),sync=a/gcd(a,b)*b,ind=a*b;
 return freeze({total:String(total),synchronous:String(sync),independent:String(ind),synchronousFull:sync===total,independentFull:ind===total});
}
export function nestedAt({outerOrigin=0,innerOrigin=0,outerStep=37,innerStep=73,outerIndex=0,innerIndex=0,innerDepth=4}={}){
 const outer=translate(outerOrigin,outerStep,outerIndex,4),inner=translate(innerOrigin,innerStep,innerIndex,innerDepth);
 return freeze({outer,inner,outerIndex:dec(outerIndex).toString(),innerIndex:dec(innerIndex).toString(),linear:(BigInt(outer)*addressCount(innerDepth)+BigInt(inner)).toString()});
}
export function cartesianAt(index,innerDepth=4,outerOrigin=0,innerOrigin=0){
 const n=addressCount(innerDepth),q=address(index,20736n*n);
 return nestedAt({outerOrigin,innerOrigin,outerIndex:q/n,innerIndex:q%n,innerDepth});
}
export function signedResidual(actual,expected,depth){const n=addressCount(depth),d=mod(address(actual,n)-address(expected,n),n);return (d*2n>=n?d-n:d).toString()}
export function algebraIdentity(value,depth){
 const a=address(value,addressCount(depth)).toString();
 const forward=translate(translate(a,37,2,depth),73,-1,depth),inverse=translate(translate(a,73,1,depth),37,-2,depth);
 return freeze({forward,inverse,unit:translate(a,1,1,depth),negativeUnit:translate(a,-1,1,depth),verified:forward===translate(a,1,1,depth)&&inverse===translate(a,-1,1,depth)});
}
const unit=v=>int(v,0,SDR_SCALE,'FIXED_POINT_WEIGHT_INVALID');
const multiply=(a,b)=>Math.floor(unit(a)*unit(b)/SDR_SCALE); // product <= 10^12, exact integer
export function initialState({entity=0,innerDepth=4,origin=0,factors=[2,2,3]}={}){
 int(entity,0,SDR_SIZE-1,'ENTITY_INVALID');const structure=partitionAddress(origin,innerDepth,factors);
 return sealState({schema:SDR_SCHEMA,entity,structure:{innerDepth,origin:structure.address,factors:[...factors]},traversal:{index37:'0',index73:'0',address37:structure.address,address73:structure.address,position:structure.address},phase:{slip:'0',residual:'0',denominator:String(addressCount(innerDepth))},attenuation:{factor:SDR_SCALE,value:SDR_SCALE},memory:{carry:0,visits:[]},evidence:{contradictions:0,observations:0,lastObserved:null},sequence:0,canonicalMutation:false,authority:'FORMAL_MODEL_NOT_EMPIRICAL'});
}
export const COMMANDS=freeze(['ADVANCE','U37','U73','U37_INVERSE','U73_INVERSE','UNIT','UNIT_INVERSE']);
export function pressurePacket({command='ADVANCE',delta37=0,delta73=0,weight=SDR_SCALE,attenuation=SDR_SCALE,carry=900000,observed=null}={}){
 if(!COMMANDS.includes(command))throw Error('COMMAND_INVALID');
 const pair={U37:[1,0],U73:[0,1],U37_INVERSE:[-1,0],U73_INVERSE:[0,-1],UNIT:[2,-1],UNIT_INVERSE:[-2,1]}[command];
 if(pair&&(dec(delta37)!==0n||dec(delta73)!==0n))throw Error('COMMAND_DELTA_AMBIGUOUS');
 const [a,b]=pair??[delta37,delta73];
 return freeze({schema:'OMEGA_SDR_PRESSURE_PACKET_V1',command,delta37:dec(a).toString(),delta73:dec(b).toString(),weight:unit(weight),attenuation:unit(attenuation),carry:unit(carry),observed:observed===null?null:dec(observed).toString()});
}
export function applyPressure(state,raw){
 if(state?.schema!==SDR_SCHEMA||state.canonicalMutation!==false||!admittedStates.has(state))throw Error('IMMUTABLE_STATE_REQUIRED');
 const p=raw?.schema==='OMEGA_SDR_PRESSURE_PACKET_V1'?raw:pressurePacket(raw);
 const checked=pressurePacket({command:p.command,...(p.command==='ADVANCE'?{delta37:p.delta37,delta73:p.delta73}:{}),weight:p.weight,attenuation:p.attenuation,carry:p.carry,observed:p.observed});
 if(!same(p,checked))throw Error('PRESSURE_PACKET_DRIFT');
 const {innerDepth:depth,origin,factors}=state.structure, n=addressCount(depth);
 const a=dec(state.traversal.index37)+dec(p.delta37),b=dec(state.traversal.index73)+dec(p.delta73);
 // Two independent indices, plus a composite translation from their sum.
 const x=translate(origin,37,a,depth),y=translate(origin,73,b,depth),position=translate(origin,1,37n*a+73n*b,depth);
 const slip=signedResidual(x,y,depth),observed=p.observed===null?null:address(p.observed,n).toString();
 const residual=observed===null?'0':signedResidual(observed,position,depth);
 const value=multiply(state.attenuation.value,p.attenuation),effective=multiply(p.weight,value);
 const visits=state.memory.visits.map(v=>({...v})),at=visits.findIndex(v=>v.address===position);
 if(at<0&&visits.length>=MAX_VISITS)throw Error('SPARSE_VISIT_BUDGET');
 const prior=at<0?{address:position,count:0,weight:0}:visits[at];
 const count=int(prior.count+1,1,Number.MAX_SAFE_INTEGER,'VISIT_COUNT_OVERFLOW'),sum=int(prior.weight+effective,0,Number.MAX_SAFE_INTEGER,'VISIT_WEIGHT_OVERFLOW');
 const next={address:position,count,weight:sum};if(at<0)visits.push(next);else visits[at]=next;
 const historical=Math.min(SDR_SCALE,multiply(state.memory.carry,p.carry)+effective);
 return sealState({schema:SDR_SCHEMA,entity:state.entity,structure:state.structure,traversal:{index37:a.toString(),index73:b.toString(),address37:x,address73:y,position},phase:{slip,residual,denominator:String(n)},attenuation:{factor:p.attenuation,value},memory:{carry:historical,visits},evidence:{contradictions:state.evidence.contradictions+(observed!==null&&residual!=='0'?1:0),observations:state.evidence.observations+(observed===null?0:1),lastObserved:observed},sequence:int(state.sequence+1,1,Number.MAX_SAFE_INTEGER,'SEQUENCE_OVERFLOW'),canonicalMutation:false,authority:state.authority});
}
// Sparse execution across every canonical entity; no dense 12^8 allocation.
// Replay from an explicit journal gives immutable state and a portable digest.
export async function executeStructuralDynamic(commands,config={}){
 if(!Array.isArray(commands)||commands.length>MAX_HISTORY)throw Error('COMMAND_HISTORY_BOUND');
 const initial=initialState(config),states=new Map(),journal=[],order=[];
 const base={innerDepth:initial.structure.innerDepth,origin:initial.structure.origin,factors:initial.structure.factors};
 let prior='0'.repeat(64);
 for(const entry of commands){
  const entity=int(entry.entity??initial.entity,0,SDR_SIZE-1,'ENTITY_INVALID');
  if(!states.has(entity)&&states.size>=MAX_ENTITIES)throw Error('ENTITY_BUDGET');
  const p=pressurePacket(entry.pressure),state=applyPressure(states.get(entity)??initialState({...base,entity}),p);
  states.set(entity,state);
  const event={entity,pressure:{command:p.command,...(p.command==='ADVANCE'?{delta37:p.delta37,delta73:p.delta73}:{}),weight:p.weight,attenuation:p.attenuation,carry:p.carry,observed:p.observed},stateSha256:await sha(state),prior};
  prior=await sha(event);journal.push({...event,sha256:prior});order.push(entity);
 }
 const body={schema:'OMEGA_SDR_EVIDENCE_LEDGER_V1',config:{entity:initial.entity,...base},journal,states:[...states.values()].sort((a,b)=>a.entity-b.entity),headSha256:prior,logicalCapacity:String(20736n*addressCount(base.innerDepth)),materializedEntities:states.size,canonicalMutation:false};
 return freeze({...body,sha256:await sha(body)});
}
export async function verifyStructuralDynamic(receipt){
 if(receipt?.schema!=='OMEGA_SDR_EVIDENCE_LEDGER_V1'||!Array.isArray(receipt.journal)||receipt.journal.length>MAX_HISTORY)throw Error('LEDGER_SCHEMA_INVALID');
 const replay=await executeStructuralDynamic(receipt.journal.map(e=>({entity:e.entity,pressure:e.pressure})),receipt.config);
 if(!same(receipt,replay))throw Error('LEDGER_REPLAY_MISMATCH');return replay;
}
// Scheduling/retrieval prioritization: explicit candidate-local fixed-point
// additive weight, no automatic admission, no universal intelligence claim.
export function rankVisitation(candidates,visits,{gain=0}={}){
 unit(gain);if(!Array.isArray(candidates)||candidates.length>20736||!Array.isArray(visits)||visits.length>MAX_VISITS)throw Error('PRIORITY_BOUND');
 const map=new Map();for(const v of visits){const a=Number(address(v.address,20736n));if(map.has(a))throw Error('DUPLICATE_VISIT_ADDRESS');map.set(a,int(v.weight,0,Number.MAX_SAFE_INTEGER,'VISIT_WEIGHT_INVALID'))}
 return candidates.map((c,i)=>{const address=int(c.address,0,20735,'CANDIDATE_ADDRESS_INVALID'),score=c.score;if(typeof score!=='number'||!Number.isFinite(score)||score<0)throw Error('CANDIDATE_SCORE_INVALID');const weight=Math.min(SDR_SCALE,map.get(address)??0),bonus=multiply(weight,gain)/SDR_SCALE;return {...c,baselineScore:score,visitationBonus:bonus,priority:score+bonus,stableOrder:i}}).sort((a,b)=>b.priority-a.priority||a.stableOrder-b.stableOrder);
}
export function sphereEntityOperators(entity,innerIndex=0){
 const pair=nestedAt({outerOrigin:entity,outerIndex:0,innerIndex,innerOrigin:entity});
 return freeze({schema:'OMEGA_SDR_SPHERE_ENTITY_V1',entity,innerIndex:dec(innerIndex).toString(),pair,partition:partitionAddress(pair.inner,4).digits,identity:algebraIdentity(pair.inner,4),coverage:coupledCoverage(),canonicalMutation:false});
}
export function replaySphereEntityOperators(packet,entity,expectedIndex=packet?.innerIndex){const expected=sphereEntityOperators(entity,expectedIndex);if(!same(packet,expected))throw Error('SDR_SPHERE_REPLAY_MISMATCH');return expected}

export function inverseStep(step,depth){
 const n=addressCount(depth);let a=mod(dec(step),n),b=n,u=1n,v=0n;
 while(b){const q=a/b;[a,b]=[b,a-q*b];[u,v]=[v,u-q*v]}
 if(a!==1n)throw Error('NON_COPRIME_TRAVERSAL');return mod(u,n).toString();
}
export function independentIndexFor(outer,inner,innerDepth=4,outerOrigin=0,innerOrigin=0){
 const n=addressCount(innerDepth),o=mod((address(outer,20736n)-address(outerOrigin,20736n))*BigInt(inverseStep(37,4)),20736n);
 const i=mod((address(inner,n)-address(innerOrigin,n))*BigInt(inverseStep(73,innerDepth)),n);
 return (o*n+i).toString();
}
// Reorder ONLY pre-admitted branches. Candidate scope, lane identities, cell
// ordering inside each branch and provider allocations are never changed.
export async function prioritizeAdmittedBranches(branches,policy){
 if(!policy)return {branches,priority:null};
 if(!Array.isArray(branches)||branches.length>144||JSON.stringify(policy).length>1048576)throw Error('SDR_SCHEDULING_BOUND');
 const gain=unit(policy.gain),receipt=await verifyStructuralDynamic(policy.ledger);
 const weights=receipt.states.map(s=>({address:String(s.entity),weight:s.memory.visits.reduce((n,v)=>Math.min(SDR_SCALE,n+v.weight),0)}));
 const baseline=branches.map((b,i)=>({branch:b,index:i,key:b.key}));
 const ranked=baseline.map(b=>({...b,score:Math.max(...rankVisitation(b.branch.cells.map(c=>({address:c.lane,score:0})),weights,{gain}).map(c=>c.priority))})).sort((x,y)=>y.score-x.score||x.index-y.index);
 return {branches:ranked.map(b=>b.branch),priority:freeze({schema:'OMEGA_SDR_SCHEDULING_EXPERIMENT_V1',ledgerSha256:receipt.sha256,gain,baseline:baseline.map(b=>b.key),weighted:ranked.map(b=>b.key),weights:ranked.map(b=>({key:b.key,score:b.score})),authority:'VERIFIED_FORMAL_VISITATION_PRIORITY_NOT_EMPIRICAL',canonicalMutation:false})};
}
