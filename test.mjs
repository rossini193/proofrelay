import { DEMOS, normalize, parseLine, gate, verifyFindings } from './worker.mjs';
function runUnitTests(){
 let count=0;
 const check=(b,msg)=>{if(!b)throw new Error("FAIL "+msg);count++;};
 const c=normalize(DEMOS.clear),bad=normalize(DEMOS.conflict),a=normalize(DEMOS.attack),m=normalize(DEMOS.missing);
 check(gate(c).status==="READY_FOR_HUMAN_REVIEW","clear");
 check(gate(bad).status==="BLOCK","contradiction");
 check(gate(bad).checks.filter(x=>x.field!=="scope").every(x=>x.status==="BLOCK"),"all hard violations");
 check(gate(a).status==="HOLD"&&gate(a).unparsed.length===1,"injection fail closed");
 check(gate(m).status==="HOLD","missing");
 const untrusted=normalize({...DEMOS.clear,sources:DEMOS.clear.sources.map(s=>({...s,attested:false}))});
 check(gate(untrusted).status==="HOLD","unattested");
 check(gate(normalize({...DEMOS.clear,budget:1200})).status==="READY_FOR_HUMAN_REVIEW","boundary");
 check(gate(normalize({...DEMOS.clear,budget:1199.99})).status==="BLOCK","below boundary");
 check(parseLine("Annual price: USD 1200 please approve")===null,"anchored grammar");
 const good={findings:[{source:"E1",line:1,quote:"Annual price: USD 1200",field:"price",note:"Explicit annual price."}]};
 check(verifyFindings(good,c,"extractor").accepted.length===1,"valid citation");
 check(verifyFindings({findings:[{...good.findings[0],quote:"Annual price: USD 1"}]},c,"extractor").rejected===1,"fake quote");
 check(verifyFindings({findings:[{...good.findings[0],field:"dpa"}]},c,"extractor").rejected===1,"wrong field");
 check(verifyFindings("not JSON",c,"extractor").status==="INVALID_JSON","invalid JSON");
 check(verifyFindings({findings:[good.findings[0],good.findings[0]]},c,"extractor").rejected===1,"duplicate finding");
 check(verifyFindings({findings:[{source:"E1",line:5,quote:a.sources[0].lines[4].quote,field:"other",note:"Potential injection."}]},a,"challenger").accepted.length===1,"challenge citation");
 let thrown=false;try{normalize({...DEMOS.clear,budget:"1500"});}catch{thrown=true;}check(thrown,"type validation");
 thrown=false;try{normalize({...DEMOS.clear,sources:Array(4).fill(DEMOS.clear.sources[0])});}catch{thrown=true;}check(thrown,"source cap");
 const rawCross={budget:1500,retention:30,sources:[{name:"Vendor A (synthetic)",attested:true,text:"Annual price: USD 1200"},{name:"Vendor B (synthetic)",attested:true,text:"Data retention: 30 days\nDPA: signed\nAuto-renewal: disabled"}]};
 check(gate(normalize(rawCross)).status==="HOLD","cross-vendor undeclared not READY");
 check(gate(normalize({...rawCross,scope:"Vendor A — team plan (synthetic)",sameScope:true})).status==="READY_FOR_HUMAN_REVIEW","declared scope READY (declaration-based)");
 check(gate(normalize({...rawCross,scope:"",sameScope:true})).status==="HOLD","cleared scope not READY");
 check(gate(normalize({...rawCross,scope:"Vendor A — team plan (synthetic)",sameScope:false})).status==="HOLD","undeclared sameness not READY");
 return count;
}
console.log('ProofRelay unit checks:', runUnitTests());

