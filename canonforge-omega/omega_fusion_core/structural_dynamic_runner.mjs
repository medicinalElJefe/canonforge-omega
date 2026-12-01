// Fixed local bridge to the exact upstream shared kernel. No arbitrary command execution.
import {executeStructuralDynamic,verifyStructuralDynamic,cartesianAt,independentIndexFor,algebraIdentity,partitionAddress,cycleProof,coupledCoverage} from './structural_dynamic_kernel.mjs';
const chunks=[];let total=0;
try{
 for await(const chunk of process.stdin){total+=chunk.length;if(total>1048576)throw Error('INPUT_BOUND');chunks.push(chunk)}
 const r=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 let value;
 switch(r.operation){
  case 'execute':value=await executeStructuralDynamic(r.commands,r.config);break;
  case 'verify':value=await verifyStructuralDynamic(r.receipt);break;
  case 'nested':{const pair=cartesianAt(r.index,r.depth??4,r.outerOrigin??0,r.innerOrigin??0);value={pair,index:independentIndexFor(pair.outer,pair.inner,r.depth??4,r.outerOrigin??0,r.innerOrigin??0),coverage:coupledCoverage(37,73,4,r.depth??4)};break}
  case 'inspect':value={partition:partitionAddress(r.address,r.depth,r.factors),identity:algebraIdentity(r.address,r.depth),cycle37:cycleProof(37,r.depth),cycle73:cycleProof(73,r.depth)};break;
  default:throw Error('OPERATION_NOT_REGISTERED');
 }
 const out=JSON.stringify({ok:true,value,canonicalMutation:false});
 if(Buffer.byteLength(out)>2097152)throw Error('OUTPUT_BOUND');process.stdout.write(out+'\n');
}catch(e){process.stdout.write(JSON.stringify({ok:false,error:String(e?.message||e),canonicalMutation:false})+'\n');process.exitCode=1}
