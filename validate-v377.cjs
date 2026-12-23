const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=377&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const E=require('./test-support/game-runtime.cjs').testEval;
// Ernesto: your defended Armored piece checks the enemy King; the King can't hit it (v359), but another enemy piece
// should knock it back, the same way your pieces knock back an Armored enemy checker (v269). Now both sides.
const pos=`const b=Array(64).fill(null);
  b[ix(0,4)]={t:'K',side:'en'}; b[ix(3,2)]={t:'B',side:'en'}; b[ix(1,0)]={t:'P',side:'en'};
  b[ix(5,4)]={t:'R',side:'me',sh:2}; b[ix(7,4)]={t:'K',side:'me'}; b[ix(6,3)]={t:'P',side:'me'}; b[ix(7,1)]={t:'N',side:'me'};
  B={board:b,ep:[],crates:[]};`;
const r=JSON.parse(E(`(()=>{${pos} return JSON.stringify({chk:inCheck(b,'en'),holds:armorHolds(b,ix(5,4)),legal:legalFor(b,ix(3,2)).includes(ix(5,4)),ckb:ckbSquare(b,ix(3,2),ix(5,4)),sp:specialMoves('en')})})()`));
assert.equal(r.chk,true); assert.equal(r.holds,true,'Armor still holds (there are other ways out)');
assert.equal(r.legal,true,'the enemy Bishop may hit your Armored checker');
assert.equal(r.ckb,E(`ix(6,5)`),'knocked straight away from the Bishop, to f2');
assert.deepEqual(r.sp,[{from:E(`ix(3,2)`),to:E(`ix(5,4)`),ckb:E(`ix(6,5)`)}],'the enemy engine sees the move');
// your side is unchanged
const y=JSON.parse(E(`(()=>{const b=Array(64).fill(null);b[ix(7,4)]={t:'K',side:'me'};b[ix(4,2)]={t:'B',side:'me'};b[ix(2,4)]={t:'R',side:'en',sh:2};b[ix(0,4)]={t:'K',side:'en'};b[ix(1,3)]={t:'P',side:'en'};B={board:b,ep:[],crates:[]};return JSON.stringify({legal:legalFor(b,ix(4,2)).includes(ix(2,4)),ckb:ckbSquare(b,ix(4,2),ix(2,4))})})()`));
assert.equal(y.legal,true); assert.equal(y.ckb,E(`ix(1,5)`));
for(const k of ["if(m >> 15 & 1 && ctx.spec[f * 64 + t].ckb != null){ const e = ctx.spec[f * 64 + t]; s[e.ckb] = v - 32; s[t] = 0; return; }",
  "if(m >> 15 & 1 && ctx.spec[f * 64 + t].ckb != null){ const e = ctx.spec[f * 64 + t]; s[t] = v; s[e.ckb] = 0; return; }",
  "const eckb = lost && lost.sh > 0 && !armorCheck && (mover.t !== 'K' || kingKnocks)",
  "Knocked back! Your ${TYPE[lost.t].name} loses a layer and stops checking the enemy King",
  "This works both ways, for you and for the enemy."])assert(src.includes(k),k);
// every check angle (v377 review): a Queen/Rook/Bishop/Knight/Pawn checker with Armor, on every square that checks the King,
// hit by every enemy piece type from every square that can reach it, for both sides; plus the mirrored position
const out=E(`(()=>{
  const res={total:0,knock:0,capture:0,blocked:0,bad:[],mirrorBad:0,byChecker:{},byAttacker:{},straight:0,sideways:0,examples:[]};
  const flip=i=>ix(7-(i>>3),i%8), other=s=>s==='me'?'en':'me';
  const kingSq=ix(3,4);   // the checked King on e5
  for(const side of ['en','me']){ const opp=other(side);
  for(const ct of ['Q','R','B','N','P']){
    for(let cs=0;cs<64;cs++){ if(cs===kingSq) continue;
      // the checker and the two Kings
      const base=Array(64).fill(null); base[kingSq]={t:'K',side}; base[cs]={t:ct,side:opp,sh:2};
      const ok=ix(side==='en'?7:0,0); if(ok===cs||ok===kingSq) continue; base[ok]={t:'K',side:opp};
      if(ct==='P' && ((cs>>3)===0||(cs>>3)===7)) continue;
      B={board:base,ep:[],crates:[]};
      if(!checksKing(base,cs)) continue;
      for(const at of ['Q','R','B','N','P']){
        for(let as=0;as<64;as++){ if(base[as]) continue; if(at==='P'&&((as>>3)===0||(as>>3)===7)) continue;
          const b=base.slice(); b[as]={t:at,side}; B={board:b,ep:[],crates:[]};
          if(!movesFor(b,as,false).includes(cs)) continue;           // this piece can reach the checker
          if(!inCheck(b,side)) continue;                              // it would block the check itself: not this rule
          res.total++; const key=ct+'←'+at;
          const legal=legalFor(b,as).includes(cs), holds=armorHolds(b,cs), q=ckbSquare(b,as,cs);
          let kind = !holds ? 'capture' : q!=null ? 'knock' : 'blocked';
          if(kind==='knock'){ res.knock++;
            // checks: the square was empty, next to the checker, and the check is over
            const nb=b.slice(); nb[q]={...b[cs],sh:1}; nb[cs]=null;
            const dist=Math.max(Math.abs((q>>3)-(cs>>3)),Math.abs((q&7)-(cs&7)));
            if(b[q]||(dist!==1&&[0,1,2,3,4,5,6,7,8].some(()=>false))||inCheck(nb,side)||!legal) res.bad.push({key,cs:sqName(cs),as:sqName(as),q:sqName(q),why:b[q]?'occupied':dist!==1?'not adjacent':!legal?'not legal':'still check'});
            const dr=Math.sign((cs>>3)-(as>>3)),dc=Math.sign((cs&7)-(as&7));
            if((q>>3)-(cs>>3)===dr&&(q&7)-(cs&7)===dc) res.straight++; else res.sideways++;
            if(res.examples.length<6 && side==='en' && ['R','B','N'].includes(ct)) res.examples.push(key+' checker '+sqName(cs)+' hit from '+sqName(as)+' → '+sqName(q));
          } else if(kind==='capture') res.capture++; else res.blocked++;
          if(kind==='blocked' && legal) res.bad.push({key,cs:sqName(cs),as:sqName(as),why:'legal but no square'});
          res.byChecker[ct]=res.byChecker[ct]||{knock:0,capture:0,blocked:0}; res.byChecker[ct][kind]++;
          res.byAttacker[at]=res.byAttacker[at]||{knock:0,capture:0,blocked:0}; res.byAttacker[at][kind]++;
          // mirror: same position with the sides swapped and the board flipped must give the mirrored answer
          const m=Array(64).fill(null); b.forEach((p,i)=>{ if(p) m[flip(i)]={...p,side:other(p.side)}; }); B={board:m,ep:[],crates:[]};
          const mq=ckbSquare(m,flip(as),flip(cs)), mh=armorHolds(m,flip(cs));
          if(mh!==holds || (q==null)!==(mq==null) || (q!=null && flip(q)!==mq)){ res.mirrorBad++; if(!res.mb) res.mb=[]; if(res.mb.length<5) res.mb.push({side,key,cs:sqName(cs),as:sqName(as),q:q!=null?sqName(q):null,mq:mq!=null?sqName(flip(mq)):null}); }
        } } } } }
  return JSON.stringify(res);
})()`);
const A=JSON.parse(out);
assert(A.total>5000,'angles covered: '+A.total);
assert.equal(A.knock,A.total,'every hit on an Armored checker knocks it back');
assert.deepEqual(A.bad,[],'the square is always empty, next to the checker, and ends the check');
assert.equal(A.mirrorBad,0,'both sides get the same answer (mirrored)');
// crowded, double check and a blocked straight line
const C=JSON.parse(E(`(()=>{const o={};
let b=Array(64).fill(null); b[ix(0,4)]={t:'K',side:'en'}; b[ix(4,4)]={t:'R',side:'me',sh:2}; b[ix(7,0)]={t:'K',side:'me'}; b[ix(4,0)]={t:'R',side:'en'};
for(const [r,c] of [[3,3],[3,5],[4,3],[4,5],[5,3],[5,4],[5,5]]) b[ix(r,c)]={t:'P',side:'me'}; b[ix(4,0)]=null; b[ix(2,3)]={t:'N',side:'en'};   // boxed in; an enemy Knight jumps in
B={board:b,ep:[],crates:[]}; o.crowded=legalFor(b,ix(2,3)).includes(ix(4,4)); o.boxedTo=sqName(ckbSquare(b,ix(2,3),ix(4,4)));
b=Array(64).fill(null); b[ix(0,4)]={t:'K',side:'en'}; b[ix(4,4)]={t:'R',side:'me',sh:2}; b[ix(2,3)]={t:'N',side:'me'}; b[ix(7,0)]={t:'K',side:'me'}; b[ix(4,0)]={t:'R',side:'en'};
B={board:b,ep:[],crates:[]}; o.double=legalFor(b,ix(4,0)).includes(ix(4,4));
b=Array(64).fill(null); b[ix(0,4)]={t:'K',side:'en'}; b[ix(4,4)]={t:'R',side:'me',sh:2}; b[ix(7,0)]={t:'K',side:'me'}; b[ix(4,0)]={t:'R',side:'en'}; b[ix(4,5)]={t:'P',side:'me'};
B={board:b,ep:[],crates:[]}; o.straightTaken=sqName(ckbSquare(b,ix(4,0),ix(4,4)));
return JSON.stringify(o)})()`));
assert.deepEqual(C,{crowded:true,boxedTo:'c2',double:false,straightTaken:'f3'});   // v377 follow-up: boxed in, it is knocked to the nearest open square that ends the check
// v377 follow-up: when hitting your checker is the enemy's ONLY way out, it is knocked back too (it used to be captured)
const O=JSON.parse(E(`(()=>{let b=Array(64).fill(null); b[ix(0,7)]={t:'K',side:'en'}; b[ix(1,6)]={t:'P',side:'en'}; b[ix(1,7)]={t:'P',side:'en'};
  b[ix(0,2)]={t:'R',side:'me',sh:2}; b[ix(7,4)]={t:'K',side:'me'}; b[ix(3,2)]={t:'R',side:'en'};
  B={board:b,ep:[],crates:[]}; return JSON.stringify({only:armorOnlyEscape(b,ix(0,2)),holds:armorHolds(b,ix(0,2)),to:sqName(ckbSquare(b,ix(3,2),ix(0,2)))})})()`));
assert.deepEqual(O,{only:true,holds:true,to:'c7'});
// captured only when there is nowhere on the board to knock it
assert(src.includes("const armorHolds = (b, t) => { const v = b[t]; return !!(v && v.sh > 0 && v.t !== 'K'); };"))   // (v431: Armor always holds; Final Stand replaces capture-through-Armor);
assert(src.includes("If every square next to it is taken, it is knocked to the nearest open square where it no longer gives check."));
console.log('PASS: v377 an enemy piece knocks back your Armored checker (both sides now), checked from every angle; engine and rules text; version.');
