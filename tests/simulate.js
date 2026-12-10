import {simulate} from './simulation.js';
const result=simulate();console.log(JSON.stringify(result,null,2));if(result.unfinished)process.exitCode=1;
