const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
let count=0;
for(const root of ['app','components','contexts','hooks','lib']) {
 function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,item.name);if(item.isDirectory())walk(p);else if(/\.tsx?$/.test(p)){const source=ts.createSourceFile(p,fs.readFileSync(p,'utf8'),ts.ScriptTarget.Latest,true);assert.equal(source.parseDiagnostics.length,0,p+': '+source.parseDiagnostics.map(x=>x.messageText));count++;}}} walk(root);
}
const js=ts.transpileModule(fs.readFileSync('lib/return-to.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const m={exports:{}};new Function('exports',js)(m.exports);const s=m.exports.safeReturnTo;
for(const x of ['//evil.com','/\\evil.com','https://evil.com','/articles/../admin','/%2f%2fevil','/admin','/login','/articles/%2e%2e'])assert.equal(s(x,false),'/');
assert.equal(s('/articles/example?x=1',false),'/articles/example?x=1');assert.equal(s('/admin/posts',true),'/admin/posts');assert.equal(s('/profile',false),'/profile');console.log(`${count} TypeScript source files parsed; 11 redirect assertions passed`);
