"use client";

import { useEffect, useRef } from "react";

const LEVELS = Array.from({length:10},(_,i)=>({
  speed: 1 + i*0.19,
  spawn: Math.max(260, 900 - i*68),
  lives: Math.max(2, 5 - Math.floor(i/2)),
  gold: i >= 1,
  bombs: i >= 2,
  bombChance: i < 2 ? 0 : Math.min(0.31, 0.08 + i*0.026),
  bonusChance: i >= 4 ? 0.17 : 0.12
}));

export default function GameCanvas({ level, paused, onTick, onFinish, soundOn }) {
  const canvasRef = useRef(null);
  const pausedRef = useRef(paused);
  const callbacks = useRef({ onTick, onFinish, soundOn });
  pausedRef.current = paused;
  callbacks.current = { onTick, onFinish, soundOn };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const cfg = LEVELS[level - 1];
    const state = {
      balloons: [], particles: [], score: 0, popped: 0, bonus: 0, combo: 0,
      bestCombo: 0, lives: cfg.lives, time: 60, lastSpawn: 0, lastFrame: 0,
      lastReportedSecond: 60, running: true, raf: 0, width: 0, height: 0
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = rect.width; state.height = rect.height;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const publish = () => callbacks.current.onTick({
      score: state.score, lives: state.lives, time: Math.ceil(state.time),
      combo: state.combo, popped: state.popped, bonus: state.bonus, bestCombo: state.bestCombo
    });

    const sound = (frequency = 620, duration = .07, type = "sine") => {
      if (!callbacks.current.soundOn) return;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const ac = new Audio();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type; osc.frequency.value = frequency;
        gain.gain.setValueAtTime(.07, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, ac.currentTime + duration);
        osc.connect(gain); gain.connect(ac.destination);
        osc.start(); osc.stop(ac.currentTime + duration);
        osc.onended = () => ac.close();
      } catch {}
    };

    const spawn = () => {
      const bomb = cfg.bombs && Math.random() < cfg.bombChance;
      const gold = !bomb && cfg.gold && Math.random() < cfg.bonusChance;
      const radius = 23 + Math.random() * 13;
      state.balloons.push({
        x: radius + Math.random() * Math.max(1, state.width - radius * 2),
        y: state.height + radius + 8, r: radius,
        vx: (Math.random() - .5) * 42 * cfg.speed,
        vy: -(75 + Math.random() * 65) * cfg.speed,
        color: ["#ff5b79","#6c7cff","#ffb938","#35c9a2","#b477ff"][Math.floor(Math.random()*5)],
        type: bomb ? "bomb" : gold ? "gold" : "normal",
        phase: Math.random() * 6.28
      });
    };

    const burst = (x, y, color, count = 15) => {
      for (let i=0;i<count;i++) {
        const a = Math.random()*Math.PI*2, speed = 50+Math.random()*170;
        state.particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.55+Math.random()*.35,max:.9,color,size:2+Math.random()*4});
      }
    };

    const drawBalloon = (b) => {
      ctx.save(); ctx.translate(b.x,b.y);
      if (b.type === "bomb") {
        ctx.fillStyle = "#252b42"; ctx.beginPath(); ctx.arc(0,0,b.r*.82,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle="#ffb938"; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(b.r*.48,-b.r*.55); ctx.lineTo(b.r*.78,-b.r*.9); ctx.stroke();
        ctx.fillStyle="#ff765e"; ctx.beginPath(); ctx.arc(b.r*.8,-b.r*.92,4,0,Math.PI*2); ctx.fill();
        ctx.fillStyle="#fff"; ctx.font="bold 18px sans-serif"; ctx.textAlign="center"; ctx.fillText("!",0,6);
      } else {
        const grad=ctx.createRadialGradient(-b.r*.35,-b.r*.4,2,0,0,b.r*1.2);
        grad.addColorStop(0,"#ffffff"); grad.addColorStop(.12,b.type==="gold"?"#fff2a6":b.color);
        grad.addColorStop(1,b.type==="gold"?"#e89b12":b.color);
        ctx.fillStyle=grad; ctx.beginPath(); ctx.ellipse(0,0,b.r*.82,b.r,0,0,Math.PI*2); ctx.fill();
        ctx.fillStyle="rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(-b.r*.28,-b.r*.43,b.r*.13,b.r*.23,-.5,0,Math.PI*2); ctx.fill();
        ctx.fillStyle=b.type==="gold"?"#d68a08":b.color; ctx.beginPath(); ctx.moveTo(-5,b.r*.91); ctx.lineTo(5,b.r*.91); ctx.lineTo(0,b.r*1.08); ctx.closePath(); ctx.fill();
        if (b.type==="gold") { ctx.fillStyle="#7a4b00"; ctx.font="bold 13px sans-serif"; ctx.textAlign="center"; ctx.fillText("★",0,5); }
      }
      ctx.strokeStyle="rgba(70,80,110,.55)"; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(0,b.r*1.06); ctx.quadraticCurveTo(8,b.r*1.35,-2,b.r*1.7+Math.sin(b.phase)*5); ctx.stroke();
      ctx.restore();
    };

    const finish = () => {
      if (!state.running) return;
      state.running=false;
      callbacks.current.onFinish({
        score:state.score,lives:state.lives,popped:state.popped,
        bonus:state.bonus,bestCombo:state.bestCombo
      });
    };

    const pointer = (event) => {
      if (!state.running || pausedRef.current) return;
      const rect=canvas.getBoundingClientRect();
      const x=event.clientX-rect.left, y=event.clientY-rect.top;\n      const hitScale = window.matchMedia("(pointer: coarse)").matches ? 1.65 : 1.15;
      for (let i=state.balloons.length-1;i>=0;i--) {
        const b=state.balloons[i], dx=x-b.x, dy=y-b.y;
        if (dx*dx+dy*dy < b.r*b.r*hitScale) {
          state.balloons.splice(i,1);
          if (b.type==="bomb") {
            state.lives--; state.combo=0; burst(b.x,b.y,"#ff765e",22); sound(130,.18,"sawtooth");
          } else {
            state.popped++; state.combo++; state.bestCombo=Math.max(state.bestCombo,state.combo);
            const points=(b.type==="gold"?30:10)+Math.min(20,(state.combo-1)*2);
            state.score+=points; if(b.type==="gold") state.bonus+=30;
            burst(b.x,b.y,b.type==="gold"?"#ffd35c":b.color,b.type==="gold"?24:15);
            sound(b.type==="gold"?920:580,.06);
          }
          publish();
          if(state.lives<=0) finish();
          return;
        }
      }
    };
    canvas.addEventListener("pointerdown",pointer);

    const frame = (now) => {
      if (!state.running) return;
      const dt=Math.min((now-state.lastFrame)/1000||0,.04);
      state.lastFrame=now;
      if (!pausedRef.current) {
        state.time-=dt;
        if(now-state.lastSpawn>cfg.spawn){spawn();state.lastSpawn=now;}
        state.balloons.forEach(b=>{b.x+=b.vx*dt+Math.sin(now/500+b.phase)*.25;b.y+=b.vy*dt;b.phase+=dt*2;});
        state.balloons=state.balloons.filter(b=>b.y>-b.r*2);
        state.particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.life-=dt;});
        state.particles=state.particles.filter(p=>p.life>0);
        if(state.time<=0){state.time=0;publish();finish();}
        const second=Math.ceil(state.time);
        if(second!==state.lastReportedSecond){state.lastReportedSecond=second;publish();}
      }
      ctx.clearRect(0,0,state.width,state.height);
      state.balloons.forEach(drawBalloon);
      state.particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();});
      ctx.globalAlpha=1;
      if(state.running) state.raf=requestAnimationFrame(frame);
    };
    state.raf=requestAnimationFrame(frame);

    return ()=>{state.running=false;cancelAnimationFrame(state.raf);window.removeEventListener("resize",resize);canvas.removeEventListener("pointerdown",pointer);};
  }, [level]);

  return <canvas ref={canvasRef} className="game-canvas" aria-label="Balloon popping play area" />;
}
