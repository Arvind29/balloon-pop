"use client";

import { useEffect, useState } from "react";
import GameCanvas from "@/components/GameCanvas";
import { clearProgress, loadProgress, saveProgress } from "@/lib/storage";

const levelNames = ["Rookie","Easy Street","Quick Hands","Hot Streak","Sky Rush","Bomb Alley","Lightning","Chaos","Nightmare","Legend"];
const levelInfo = Object.fromEntries(levelNames.map((name,i)=>[i+1,{
  name, desc:["Warm up and find your rhythm.","A little faster, a little sharper.","Keep your eyes moving.","Build combos under pressure.","The sky gets crowded.","Bombs enter the mix.","Speed tests your reflexes.","Almost no room for mistakes.","Only precise taps survive.","The ultimate balloon-popping test."][i],
  detail:`${i<2?"Relaxed pace":i<5?"Rising speed":i<8?"High intensity":"Extreme speed"} · ${Math.max(2,5-Math.floor(i/2))} lives · 60 sec`,
  color:["mint","mint","amber","amber","amber","rose","rose","rose","violet","violet"][i]
}])) ;

export default function Home() {
  const [progress,setProgress]=useState({name:"",highScore:0,unlocked:1,scores:{},gamesPlayed:0,personalBest:0});
  const [screen,setScreen]=useState("home");
  const [name,setName]=useState("");
  const [level,setLevel]=useState(1);
  const [stats,setStats]=useState({score:0,lives:5,time:60,combo:0,popped:0,bonus:0,bestCombo:0});
  const [result,setResult]=useState(null);
  const [paused,setPaused]=useState(false);
  const [soundOn,setSoundOn]=useState(true);
  const [showReset,setShowReset]=useState(false);

  useEffect(()=>{const p=loadProgress();setProgress(p);setName(p.name||"");},[]);
  const update=(p)=>{setProgress(p);saveProgress(p);};
  const start=(n)=>{const p={...progress,name:n.trim()||"Player"};update(p);setName(p.name);setScreen("welcome");};
  const begin=(n)=>{setLevel(n);setStats({score:0,lives:n===1?5:n===2?4:3,time:60,combo:0,popped:0,bonus:0,bestCombo:0});setPaused(false);setScreen("game");};
  const finish=(finalStats)=>{
    const score=finalStats.score;
    const nextUnlocked=Math.max(progress.unlocked,Math.min(10,level+1));
    const p={...progress,unlocked:nextUnlocked,highScore:Math.max(progress.highScore,score),personalBest:Math.max(progress.personalBest,score),gamesPlayed:progress.gamesPlayed+1,scores:{...progress.scores,[level]:Math.max(progress.scores[level]||0,score)}};
    update(p);setResult({...finalStats,level,isRecord:score>=(progress.highScore||0)});setScreen("result");
  };
  const home=()=>{setPaused(false);setScreen("home");};
  const reset=()=>{const p=clearProgress();setProgress(p);setName("");setShowReset(false);setScreen("home");};

  return <main className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar"><a className="brand" onClick={home}><span className="brand-mark">✦</span> BALLOON POP</a><div className="top-actions"><span className="player-chip">◉ {progress.name||"Guest"}</span><button className="icon-button" onClick={()=>setSoundOn(!soundOn)} aria-label="Toggle sound">{soundOn?"♫":"♪̸"}</button></div></header>
    {screen==="home"&&<section className="hero-screen">
      <div className="hero-copy"><div className="eyebrow"><span/> THE ARCADE CLASSIC, REIMAGINED</div><h1>Pop More.<br/><span>Score Higher.</span></h1><p className="hero-sub">A little focus. A lot of balloons. One shot at the high score.</p>
        <div className="name-entry"><label htmlFor="playerName">YOUR PLAYER NAME</label><input id="playerName" maxLength="18" value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name" onKeyDown={e=>e.key==="Enter"&&start(name)}/><button className="primary-button" onClick={()=>start(name)}>LET'S PLAY <span>→</span></button></div>
        <div className="mini-stats"><div><strong>{progress.highScore.toLocaleString()}</strong><small>HIGH SCORE</small></div><div><strong>{progress.gamesPlayed}</strong><small>GAMES PLAYED</small></div><div><strong>{progress.unlocked}/10</strong><small>LEVELS UNLOCKED</small></div></div>
      </div>
      <div className="hero-art"><div className="sun-glow"/><div className="floating-label">✦ POP! POP! POP!</div><div className="art-balloon b1"/><div className="art-balloon b2"/><div className="art-balloon b3"/><div className="art-balloon b4"/><div className="art-balloon b5"/><div className="art-balloon b6"/><div className="art-cloud cloud1"/><div className="art-cloud cloud2"/><div className="art-spark s1">✦</div><div className="art-spark s2">✧</div></div>
      <div className="hero-bottom"><span>✧ BUILT FOR QUICK BREAKS & BIG COMBOS</span><span>PERSONAL BEST: {progress.personalBest.toLocaleString()}</span></div>
    </section>}
    {screen==="welcome"&&<section className="center-screen"><div className="step-tag">01 / GET READY</div><div className="welcome-icon">🎈</div><h1>Welcome, <span>{progress.name}!</span></h1><p>Three simple rules. Then it's all about your aim.</p><div className="rules-grid"><div><b>01</b><strong>POP THE BALLOONS</strong><small>Tap or click balloons to score points.</small></div><div><b>02</b><strong>WATCH THE BOMBS</strong><small>Avoid dark bombs. They cost you a life.</small></div><div><b>03</b><strong>BUILD YOUR COMBO</strong><small>Pop in a streak to boost your score.</small></div></div><button className="primary-button wide" onClick={()=>setScreen("levels")}>CHOOSE YOUR LEVEL <span>→</span></button></section>}
    {screen==="levels"&&<section className="center-screen level-screen"><div className="step-tag">02 / SELECT DIFFICULTY</div><h1>Pick your <span>challenge.</span></h1><p>Complete each level to unlock the next.</p><div className="level-grid">{Array.from({length:10},(_,i)=>i+1).map(n=>{const info=levelInfo[n],locked=n>progress.unlocked;return <button key={n} disabled={locked} onClick={()=>begin(n)} className={`level-card ${info.color} ${locked?"locked":""}`}><div className="level-card-top"><span>LEVEL {String(n).padStart(2,"0")}</span><span>{locked?"🔒":"✦"}</span></div><div className="level-orb">{locked?"🔒":n===1?"🎈":n<4?"⚡":n<7?"🚀":n<10?"💥":"👑"}</div><h2>{info.name}</h2><p>{info.desc}</p><small>{info.detail}</small><div className="level-best">BEST SCORE <b>{(progress.scores[n]||0).toLocaleString()}</b></div></button>})}</div><button className="text-button" onClick={home}>← BACK TO HOME</button></section>}
    {screen==="game"&&<section className="play-screen"><div className="game-heading"><div><div className="step-tag">LEVEL {String(level).padStart(2,"0")} / {levelInfo[level].name.toUpperCase()}</div><h1>Eyes on the <span>sky.</span></h1></div><button className="pause-button" onClick={()=>setPaused(!paused)}>{paused?"▶ RESUME":"Ⅱ PAUSE"}</button></div>
      <div className="hud"><div><small>SCORE</small><strong>{stats.score.toLocaleString()}</strong></div><div><small>TIME LEFT</small><strong className={stats.time<=10?"urgent":""}>{stats.time}s</strong></div><div><small>LIVES</small><strong className="lives">{Array.from({length:Math.max(2,5-Math.floor((level-1)/2))},(_,i)=><span key={i} className={i<stats.lives?"":"lost"}>♥</span>)}</strong></div><div><small>COMBO</small><strong>×{stats.combo}</strong></div></div>
      <div className="canvas-wrap"><div className="sky-hint">TAP THE BALLOONS · AVOID THE BOMBS</div><GameCanvas key={level} level={level} paused={paused} soundOn={soundOn} onTick={setStats} onFinish={finish}/>{paused&&<div className="pause-overlay"><div>Ⅱ</div><h2>GAME PAUSED</h2><p>Take a breath. Your balloons can wait.</p><button className="primary-button" onClick={()=>setPaused(false)}>RESUME GAME</button></div>}</div>
      <div className="game-foot"><span>✦ {stats.popped} BALLOONS POPPED</span><span>GOLD BALLOON = BONUS POINTS</span></div>
    </section>}
    {screen==="result"&&result&&<section className="center-screen result-screen"><div className="step-tag">03 / ROUND COMPLETE</div><div className="result-medal">{level===3&&result.score>0?"🏆":result.isRecord?"🌟":"🎈"}</div><div className="result-kicker">{level===3?"CHAMPION RUN":result.isRecord?"NEW PERSONAL BEST":"NICE RUN"}</div><h1>{level===3?"Champion.": "Well played,"} <span>{progress.name}.</span></h1><div className="score-panel"><small>YOUR SCORE</small><strong>{result.score.toLocaleString()}</strong><div className="stars">{[1,2,3].map(i=><span key={i}>{result.score>=(i*100)?"★":"☆"}</span>)}</div></div><div className="result-stats"><div><small>BALLOONS POPPED</small><b>{result.popped}</b></div><div><small>BEST COMBO</small><b>×{result.bestCombo}</b></div><div><small>BONUS POINTS</small><b>+{result.bonus}</b></div><div><small>HIGH SCORE</small><b>{progress.highScore.toLocaleString()}</b></div></div><div className="result-actions">{level<10&&level<progress.unlocked?<button className="primary-button" onClick={()=>begin(level+1)}>NEXT LEVEL <span>→</span></button>:<button className="primary-button" onClick={()=>begin(level)}>PLAY AGAIN <span>↻</span></button>}<button className="secondary-button" onClick={()=>begin(level)}>REPLAY LEVEL</button><button className="text-button" onClick={home}>BACK TO HOME</button></div></section>}
    <footer className="footer"><span>© BALLOON POP ARCADE</span><span>POP MORE. SCORE HIGHER. BECOME THE CHAMPION!</span><button onClick={()=>setShowReset(true)}>RESET PROGRESS</button></footer>
    {showReset&&<div className="modal-backdrop"><div className="confirm-modal"><div className="modal-symbol">↻</div><h2>Reset your progress?</h2><p>This clears your player name, scores, and unlocked levels from this device.</p><div><button className="secondary-button" onClick={()=>setShowReset(false)}>CANCEL</button><button className="danger-button" onClick={reset}>RESET EVERYTHING</button></div></div></div>}
  </main>;
}
