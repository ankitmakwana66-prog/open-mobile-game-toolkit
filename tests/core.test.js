import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, seededRandom, shuffle, overlaps, createCountdown, createHighScore, createTapGame } from '../src/index.js';

test('clamp bounds and invalid inputs', () => {
  assert.equal(clamp(-3,0,8),0); assert.equal(clamp(20,0,8),8);
  assert.equal(clamp(2,0,8),2); assert.throws(() => clamp(1,4,2));
});
test('seeded random is repeatable and bounded', () => {
  const a=seededRandom(42), b=seededRandom(42);
  for(let i=0;i<100;i++){const x=a();assert.equal(x,b());assert.ok(x>=0&&x<1);}
});
test('shuffle preserves values and input; empty array works', () => {
  const input=[1,2,3,4,5], out=shuffle(input,seededRandom(5));
  assert.deepEqual(input,[1,2,3,4,5]); assert.deepEqual(out.sort(),input);
  assert.deepEqual(shuffle([]),[]); assert.throws(()=>shuffle([1,2],()=>1));
});
test('rectangle intersection excludes edges and empty shapes', () => {
  const rect={x:0,y:0,width:5,height:5};
  assert.equal(overlaps(rect,{x:4,y:4,width:2,height:2}),true);
  assert.equal(overlaps(rect,{x:5,y:0,width:2,height:2}),false);
  assert.equal(overlaps(rect,{x:2,y:2,width:0,height:2}),false);
  assert.throws(()=>overlaps(rect,{x:0,y:0,width:-1,height:3}));
});
test('countdown starts, pauses, resumes, expires and resets', () => {
  let now=0;const t=createCountdown(1000,()=>now);
  now=200;assert.equal(t.remaining(),1000);t.start();now=400;assert.equal(t.remaining(),800);
  t.pause();now=900;assert.equal(t.remaining(),800);t.start();now=1700;
  assert.equal(t.remaining(),0);assert.equal(t.running(),false);t.reset();assert.equal(t.remaining(),1000);
  t.start();now=1800;assert.equal(t.remaining(),900);
});
test('high score persists and never decreases',()=>{
  const map=new Map(); const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  const best=createHighScore(storage);assert.equal(best.record(8),8);assert.equal(best.record(3),8);
  assert.equal(createHighScore(storage).get(),8);assert.throws(()=>best.record(-1));
});
test('corrupt or blocked storage falls back to in-memory score',()=>{
  const a=createHighScore({getItem:()=>'{bad',setItem:()=>{throw Error('Full')}});
  assert.equal(a.get(),0);assert.equal(a.record(3),3);
  const b=createHighScore({getItem:()=>{throw Error('Denied')}});
  assert.equal(b.record(4),4);
});
test('tap game only awards active target, changes target, and resets',()=>{
  const game=createTapGame({cells:3,random:()=>0});
  assert.equal(game.tap(0).score,0);assert.equal(game.start().target,0);
  assert.equal(game.tap(2).score,0);assert.deepEqual(game.tap(0),{score:1,target:1,active:true});
  assert.equal(game.tap(0).score,1);assert.equal(game.tap(1).score,2);
  assert.equal(game.end().active,false);assert.equal(game.tap(0).score,2);
  assert.equal(game.start().score,0);
});
