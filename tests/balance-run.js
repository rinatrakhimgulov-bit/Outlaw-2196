import {compareBalance} from './balance.js';
const result=compareBalance();console.log(JSON.stringify(result,null,2));if(result.some(x=>x.unfinished))process.exitCode=1;
