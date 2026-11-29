#!/usr/bin/env node
/* Crownfall playtest (v240): the game's own AI plays your side against the real enemy AI in real fight setups, headless,
   and reports win rates. It uses the game's own code (index.html), so it always tests the current build.

   Simplified on purpose: your side plays good chess but doesn't use Tactics, swaps, cards, relics or the Hunger, and
   doesn't play for points. Real players do better; compare results between builds, difficulties and fight types,
   not as absolute win rates. Each fight starts from a fresh army of the given level (real late-game armies are bigger).

   Usage:  node tools/playtest.cjs [options]
     --lands=street,medieval      Lands (street, medieval, greek, fantasy, throne)
     --diffs=easy,normal,hard     difficulties
     --me=900,1400                your side's playing strength(s) (900 casual, 1400 solid)
     --seeds=4                    games per fight
     --level=auto                 army level (auto: 1 Crown City, 2 Iron Kingdom, 3 Olympian Court, 4 later)
     --circuits=downtown,rooftop,harbor,midnight,ruler
     --stages=1,4                 Circuit stages to test (fight 0 = first fight, fight 2 = Stage Battle)
     --ng=0,1,2,3                 New Game+ cycles to test (0 = first campaign)
     --boss=clock                 force this boss rule at the tested stages (e.g. clock = Speedy Rico in Crown City)
     --roster=RBNPPPP             your starting army besides the King (default: the Classic draft)
     --blinds=0,2                 which fights of each stage (2 = the Stage Battle)
     --armor=0                    give the enemy's N strongest pieces one layer of Armor (like the Hunger's Fury bargain)
     --out=results.json           also save every fight
   Example: node tools/playtest.cjs --lands=greek --diffs=normal --seeds=2   (about a minute) */
const path=require('path'),fs=require('fs');
const ROOT=path.join(__dirname,'..');
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.slice(k.length+3):d;};
const list=(k,d)=>arg(k,d).split(',').map(s=>s.trim()).filter(Boolean);
const LANDS=list('lands','street,medieval'),DIFFS=list('diffs','easy,normal,hard'),MES=list('me','900,1400').map(Number);
const BOSS=arg('boss',''),ROSTER=arg('roster','')?['K',...arg('roster','').toUpperCase().split('')]:null,BLINDS=list('blinds','0,2').map(Number),NGS=list('ng','0').map(Number),ARMOR=+arg('armor','0'),SEEDS=+arg('seeds','4'),LEVEL=arg('level','auto'),CIRCS=list('circuits','downtown,rooftop,harbor,midnight,ruler'),STAGES=list('stages','1,4').map(Number),OUT=arg('out','');
const AUTO_LV={street:1,medieval:2,greek:3,fantasy:4,throne:4};
// v288 --grown=1: a realistic army for where the fight is, instead of the fresh starting army: the Land's army size
// (BETA_LAND_ARMY, low end at its first circuit, high end at the Ruler), filled the way recruits usually arrive
// (Knight, Bishop, Rook, Queen, then Pawns, then the second minor pieces), within the type limits.
const GROWN=arg('grown','0')==='1';
const CIRC_I={downtown:0,rooftop:1,harbor:2,midnight:3,ruler:4};

process.chdir(ROOT);
const c=require(path.join(ROOT,'test-support/game-runtime.cjs')),E=c.testEval;
c.CrownfallCharacter={get:()=>({name:'Runner'}),art:()=>'',save:()=>true,palette:()=>({})};
c.fetch=()=>new Promise(()=>{});c.Image=function(){this.decode=()=>Promise.resolve();};
E('musicOn=false;soundOn=false');
E(`globalThis.__ptFight=(cfg)=>{window.__noRoll=true;MATCH=null;ACH.cdiff=cfg.d==='normal'?undefined:cfg.d;ACH.ngplus=cfg.ng||0;ACH.edicts=[];
  setPack(cfg.land);newRun(cfg.c);if(cfg.boss)RUN.bosses[cfg.ante-1]=cfg.boss;if(cfg.roster)RUN.roster=cfg.roster.slice();if(cfg.grown){const L=BETA_LAND_ARMY[cfg.land]||[8,9],ci=${'{'}downtown:0,rooftop:1,harbor:2,midnight:3,ruler:4${'}'}[cfg.c]||0,want=Math.round(L[0]+(L[1]-L[0])*ci/4);const order='NBRQPPPPNBRPPPP'.split('');const cnt=t=>RUN.roster.filter(x=>x&&x[0]===t).length;for(const t of order){if(RUN.roster.length>=want)break;if(cnt(t)<BETA_CAP[t])RUN.roster.push(t);}}RUN.ante=cfg.c==='ruler'?nStages():cfg.ante;RUN.blind=cfg.blind;RUN.introRuleFree=true;RUN.pactKey='x';RUN.fightTarget=null;
  for(const t of 'PNBRQ')RUN.lv[t]=cfg.lv;normLv(RUN);
  startBlind();
  if(cfg.armor)B.board.map((q,i)=>({q,i})).filter(x=>x.q&&x.q.side==='en'&&x.q.t!=='K').sort((a,b)=>TYPE[b.q.t].val-TYPE[a.q.t].val).slice(0,cfg.armor).forEach(x=>{x.q.sh=(x.q.sh||0)+1;});
  const tgt=B.target,lim=B.moveLimit?B.moves:null,rating=B.ai&&B.ai.rating,armyN=B.board.filter(q=>q&&q.side==='me').length,enN=B.board.filter(q=>q&&q.side==='en').length;let res='timeout',myMoves=0,armorHits=0,thralls=0;B.enTurns=0;B.thrall=null;B.thralls=null;
  for(let i=0;i<140;i++){
    const m=CFAI.choose(B.board,{side:'me',rating:cfg.me,ref:CFAI.material(B.board),rng:Math.random,budgetMs:60});
    if(!m){res=inCheck(B.board,'me')?'mated':'stalemate';break;}
    const asq=typeof armorBlockSq==='function'?armorBlockSq(m.from,m.to):-1;
    if(asq>=0){const nb=B.board.slice();nb[asq]={...nb[asq],sh:nb[asq].sh-1};B.board=nb;armorHits++;}   // v258: your attack bounces off enemy Armor
    else{const vic=B.board[m.to];const sc=vic&&vic.thrall?null:scoreCapture(m.from,m.to,m.promo||m.pt);if(sc&&sc.total)B.score+=sc.total;if(typeof thrallMark==='function'&&vic)thrallMark(vic,m.to);B.board=applyMove(B.board,m.from,m.to,m.promo||m.pt);}   // v282: Hunger's Thralls (New Game+ 5+)
    myMoves++;if(B.moveLimit)B.moves--;
    if(scoreGoalReady()){res='target';break;}
    if(!anyLegal(B.board,'en')){res=inCheck(B.board,'en')?'mate':'stalemate';break;}
    if(B.moveLimit&&B.moves<=0){res='outofmoves';break;}
    let p=null;try{p=enemyPlan(0)}catch(e){}
    if(!p){res=inCheck(B.board,'en')?'mate':'stalemate';break;}
    B.board=applyMove(B.board,p.from,p.to,p.promo||p.pt);B.enTurns=(B.enTurns||0)+1;if(typeof thrallRise==='function'){thrallRise();thralls=(B.thralls||[]).filter(t=>t.done&&t.sq!=null).length;}
    if(!anyLegal(B.board,'me')){res=inCheck(B.board,'me')?'mated':'stalemate';break;}
  }
  return JSON.stringify({res,myMoves,score:B.score,target:tgt,lim,rating,armorHits,thralls,armyN,enN});}`);

const rows=[];let n=0;
const plan=[];for(const d of DIFFS)for(const land of LANDS)for(const ci of CIRCS)for(const ante of (ci==='ruler'?[1]:STAGES))for(const blind of (ci==='ruler'?[2]:BLINDS))for(const ng of NGS)for(const me of MES)for(let s=0;s<SEEDS;s++)plan.push({d,ng,grown:GROWN,land,c:ci,ante,blind,me,lv:LEVEL==='auto'?AUTO_LV[land]:+LEVEL,armor:ARMOR,boss:BOSS||null,roster:ROSTER});
for(const f of plan){let r;try{r=JSON.parse(E(`__ptFight(${JSON.stringify(f)})`));}catch(e){r={res:'error',err:String(e).slice(0,160)};}
  rows.push({...f,...r});if(++n%20===0)process.stderr.write(`\r${n}/${plan.length} fights`);}
process.stderr.write(`\r${n}/${plan.length} fights\n`);
if(OUT)fs.writeFileSync(OUT,JSON.stringify(rows,null,1));

const win=r=>r.res==='target'||r.res==='mate',pct=L=>L.length?`${Math.round(100*L.filter(win).length/L.length)}%`.padStart(4):'   -';
const kind=r=>r.c==='ruler'?'ruler':r.lim?'blitz':r.blind===2&&r.ante===4?'boss':'other';
const who=me=>me<=1000?`casual (${me})`:`solid (${me})`;
console.log(`\nCrownfall playtest · ${rows.length} fights${ARMOR?` · enemy Armor on ${ARMOR} pieces (avg ${(rows.reduce((a,r)=>a+(r.armorHits||0),0)/rows.length).toFixed(1)} bounces a fight)`:''} · errors ${rows.filter(r=>r.res==='error').length}`);
console.log('\nWin rate per fight            '+DIFFS.map(d=>d.padEnd(8)).join(''));
for(const land of LANDS)for(const me of MES)console.log(`${land.padEnd(9)} ${who(me).padEnd(18)} `+DIFFS.map(d=>pct(rows.filter(r=>r.land===land&&r.me===me&&r.d===d)).padEnd(8)).join(''));
for(const d of DIFFS){console.log(`\n${d}: by fight type          other   boss    blitz   ruler`);
  for(const land of LANDS)for(const me of MES)console.log(`${land.padEnd(9)} ${who(me).padEnd(18)} `+['other','boss','blitz','ruler'].map(k=>pct(rows.filter(r=>r.land===land&&r.me===me&&r.d===d&&kind(r)===k)).padEnd(8)).join(''));}
if(NGS.length>1){console.log('\nWin rate by New Game+ cycle   '+NGS.map(g=>(g?'NG'+'+'.repeat(Math.min(g,3)):'base').padEnd(8)).join(''));
  for(const d of DIFFS)for(const me of MES)console.log(`${d.padEnd(9)} ${who(me).padEnd(18)} `+NGS.map(g=>pct(rows.filter(r=>r.d===d&&r.me===me&&r.ng===g)).padEnd(8)).join(''));
  console.log('\nRulers only, by cycle          '+NGS.map(g=>(g?'NG'+'+'.repeat(Math.min(g,3)):'base').padEnd(8)).join(''));
  for(const d of DIFFS)for(const me of MES)console.log(`${d.padEnd(9)} ${who(me).padEnd(18)} `+NGS.map(g=>pct(rows.filter(r=>r.d===d&&r.me===me&&r.ng===g&&r.c==='ruler')).padEnd(8)).join(''));}
const errs=rows.filter(r=>r.res==='error');if(errs.length)console.log('\nFirst error:',errs[0].err);
