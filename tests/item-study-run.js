import {itemStudy} from './item-study.js';
const results=[...itemStudy(2196,3000),...itemStudy(12021996,5000),...itemStudy(874321,5000)];
console.log(JSON.stringify(results,null,2));if(results.some(r=>r.unfinished))process.exitCode=1;
