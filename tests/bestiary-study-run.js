import {bestiaryStudy} from './bestiary-study.js';
const results=bestiaryStudy();console.log(JSON.stringify(results,null,2));if(results.some(r=>r.unfinished))process.exitCode=1;
