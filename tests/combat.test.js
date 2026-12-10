import {test} from 'node:test';
import {checks} from './checks.js';
for(const [name,fn] of Object.entries(checks)) test(name,fn);
