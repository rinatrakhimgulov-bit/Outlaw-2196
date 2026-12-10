import {campaignStudy} from './campaign-study.js';
console.log(JSON.stringify({fast:campaignStudy(20),slower:campaignStudy(20,{actionMs:5000,transitionMs:20000,smartTraining:true})},null,2));
