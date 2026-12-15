const assert = require("node:assert/strict");
eval(
  require("fs").readFileSync("rules.js", "utf8") +
    `
function perft(g,n){return n?moves(g).reduce((s,m)=>s+perft(apply(g,m),n-1),0):1}
assert.equal(perft(base(),3),8902)
for(let [pair,p] of Object.entries(recipes)){
assert.equal(fuse(+pair[0],+pair[1]),p)
let g=base();g.b.fill(0);g.b[27]=p;assert(targets(g,27).length)
}
let g=base()
function play(a,b){let m=moves(g).find(([i,j])=>sq(i)==a&&sq(j)==b);assert(m);g=apply(g,m)}
play('f2','f3');play('e7','e5');play('g2','g4');play('d8','h4');assert(check(g,1)&&!moves(g).length)
g=base();play('e2','e4');play('a7','a6');play('e4','e5');play('d7','d5');play('e5','d6');assert(!g.b[27])
g=base();g.b[61]=g.b[62]=0;play('e1','g1');assert.equal(g.b[61],4)
assert.equal(elo(100,100,1,0),132)
assert.equal(elo(100,100,0,0),100)
assert.deepEqual(randomArmy(4),randomArmy(4))
assert(moves(base()).some(m=>String(m)==String(search(base(),80,moves(base())))))
console.log('Rules passed')
`,
);
eval(
  require("fs").readFileSync("rules.js", "utf8") +
    `
for(let seed=0;seed<100;seed++){
 const a=randomArmy(seed)
 assert(!check(a,1)&&!check(a,-1))
 for(let i=0;i<16;i++)assert(a.b[i]===-a.b[i^56])
}
let a=base()
a.b.fill(0);a.b[0]=-6;a.b[18]=6;a.b[9]=17
assert(check(a,-1)&&!moves(a,-1).length)
a.b[9]=0;a.b[17]=5
assert(!check(a,-1)&&!moves(a,-1).length)
a.b[17]=0;assert(dead(a));a.b[12]=1
assert.equal(moves(a).filter(m=>m[0]===12).length,4)
a=base();a.dynamic=true
let m=moves(a).find(m=>m[2]===-1)
let b=apply(a,m);assert(b.t===-1&&b.f[0]===2&&b.b[m[0]]===0)
a=base();a.b.fill(0);a.b[60]=6;a.b[4]=-4;a.b[0]=-6;a.b[52]=3;a.b[51]=2;a.dynamic=true
assert(!moves(a).some(m=>m[0]===52&&m[1]===51))
assert.notEqual(key(a),key({...a,t:-1}))
console.log('Variant checks, promotion, stalemate, pins, seeds passed')
`,
);
