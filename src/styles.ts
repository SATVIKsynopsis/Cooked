export default `
@font-face{font-family:Anton;src:url(/fonts/anton.woff2) format("woff2");font-display:swap}
@font-face{font-family:Inter;src:url(/fonts/inter.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"JetBrains Mono";src:url(/fonts/jetbrains-mono.woff2) format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Anton Fallback";src:local("Impact"),local("Arial Narrow Bold"),local("Roboto Condensed Bold");size-adjust:92%}

:root{
  --bg:#0E0B0A;--card:#171210;--line:#2A2220;
  --text:#F5EFE8;--dim:#A39A92;--faint:#8A817A;--green:#4ADE80;
  --display:Anton,"Anton Fallback",Impact,sans-serif;
  --body:Inter,system-ui,sans-serif;
  --mono:"JetBrains Mono",ui-monospace,monospace;
}
*{box-sizing:border-box;margin:0}
[hidden]{display:none!important}
html{background:var(--bg);color:var(--text);font:16px/1.5 var(--body);-webkit-text-size-adjust:100%;color-scheme:dark}
body{min-height:100svh;display:flex;flex-direction:column;overflow-x:clip;position:relative}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.04;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.6 -.3'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")}
a{color:inherit}
h1,h2{font-family:var(--display);font-weight:400;line-height:1.08;text-wrap:balance}
:focus-visible{outline:3px solid var(--heat);outline-offset:3px;border-radius:6px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

.col,.top,.foot{width:100%;max-width:560px;margin-inline:auto;padding-inline:20px}
.col{flex:1}
.top{padding-top:8px}
.wordmark{display:inline-flex;align-items:center;gap:8px;min-height:44px;font:400 19px/1 var(--display);letter-spacing:.01em;text-decoration:none}
.foot{padding-block:40px 28px;color:var(--dim);font-size:14px}
.foot a{display:inline-block;padding-block:12px;margin-block:-12px}
.landing .foot,.message .foot{padding-top:56px}

.landing .col,.message .col{padding-top:clamp(36px,9svh,96px)}
.hero{font-size:clamp(50px,14.5vw,72px);line-height:1.14;letter-spacing:-.005em}
.sub{margin-top:18px;color:var(--dim);font-size:17px;max-width:40ch}
.hot{position:relative;display:inline-block;color:var(--heat)}
.hot::after{content:"";position:absolute;left:0;right:0;bottom:-.035em;height:.12em;
  background:linear-gradient(90deg,#FF6B81,#FF8A5B,#FF6A1A,#E5341C,#FF6A1A,#FF8A5B,#FF6B81) 0 0/200% 100%;
  -webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='10' viewBox='0 0 40 10'%3E%3Cpath d='M0 5q10-7 20 0t20 0' fill='none' stroke='%23000' stroke-width='3.4'/%3E%3C/svg%3E") 0 0/auto 100% repeat-x;
  mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='10' viewBox='0 0 40 10'%3E%3Cpath d='M0 5q10-7 20 0t20 0' fill='none' stroke='%23000' stroke-width='3.4'/%3E%3C/svg%3E") 0 0/auto 100% repeat-x}
form{margin-top:32px}
label{display:block;margin:14px 0 6px;font-size:15px;color:var(--dim)}
.field{display:flex;align-items:center;height:56px;padding-inline:16px;background:var(--card);border:1px solid #5F544E;border-radius:16px;cursor:text;transition:border-color .15s,box-shadow .15s}
.field:focus-within{border-color:var(--heat);box-shadow:0 0 0 3px color-mix(in srgb,var(--heat) 35%,transparent)}
.prefix{display:flex;align-items:center;gap:10px;color:var(--dim);font:500 16px/1 var(--mono)}
.prefix svg{flex:none;color:var(--text)}
.field input{flex:1;min-width:0;height:100%;padding:0;border:0;background:none;color:var(--text);font:500 16px/1 var(--mono);outline:0}
.quick .field input{padding-left:10px}
.field input::placeholder{color:var(--faint);opacity:1}
.field input:-webkit-autofill{-webkit-text-fill-color:var(--text);box-shadow:0 0 0 99px var(--card) inset}
.field-error{margin-top:8px;font-size:15px;color:#FF8A5B}
.toggle{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:8px 0;padding:0;border:0;background:none;color:var(--dim);font:500 15px var(--body);cursor:pointer}
.toggle svg{transition:transform .25s}
.toggle:hover{color:var(--text)}
.toggle[aria-expanded=true] svg{transform:rotate(45deg)}
.extra{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease}
.extra>div{overflow:hidden;visibility:hidden;margin-inline:-4px;padding-inline:4px;transition:visibility .28s}
.extra label:first-child{margin-top:0}
.extra .field:last-child{margin-bottom:22px}
.soon{margin:12px 0 22px;color:var(--dim);font-size:14px}
.extra.open{grid-template-rows:1fr}
.extra.open>div{visibility:visible}
.proof{margin-top:22px;color:var(--dim);font-size:15px;text-align:center}
.proof b{color:var(--text);font-weight:600;font-variant-numeric:tabular-nums}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:0 20px;border:1px solid transparent;border-radius:16px;font:650 16px/1.2 var(--body);text-decoration:none;cursor:pointer;transition:transform .15s,opacity .15s,background .15s}
.btn:active{transform:scale(.98)}
.btn svg{flex:none}
.primary{background:var(--heat);color:#0E0B0A}
.outline{background:none;border-color:#5F544E;color:var(--text)}
.outline:hover{background:var(--card)}
.plain{background:none;color:var(--dim)}
.plain:hover{color:var(--text)}
.wide{width:100%;font-size:17px}

.result .col{padding-top:6px}
.who{display:flex;align-items:center;gap:14px}
.who img{flex:none;border-radius:50%;background:var(--card);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--heat)}
.who>div{min-width:0}
.name{font:500 16px/1.3 var(--mono);overflow-wrap:anywhere}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px;padding:0;list-style:none}
.chips li{padding:2px 8px;border:1px solid var(--line);border-radius:99px;color:var(--dim);font:500 12px/1.4 var(--mono)}
.notes{margin-top:10px;color:var(--dim);font-size:14px}
.score,.fresh{position:relative;text-align:center}
.score{padding-top:14px}
.glow{position:absolute;z-index:-1;left:50%;top:clamp(80px,17vw,130px);width:100vw;height:min(150vw,900px);translate:-50% -50%;pointer-events:none;
  background:radial-gradient(circle min(75vw,450px),color-mix(in srgb,var(--heat) 36%,transparent),color-mix(in srgb,var(--heat) 13%,transparent) 45%,transparent)}
.number,.word{display:block;font-family:var(--display)}
.number{height:1.12em;font-size:clamp(96px,28vw,220px);line-height:1.12;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--heat)}
.word{margin-top:-.04em;font-size:clamp(38px,11vw,80px);line-height:1.1}
.tier{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:14px}
.pill{padding:7px 16px;border-radius:99px;background:var(--heat);color:#0E0B0A;font-weight:700;font-size:16px;line-height:1.3}
.tagline{color:var(--dim);font-size:16px;text-wrap:balance}
.thermo{margin-top:20px}
.thermo-bar{position:relative;height:12px;border-radius:99px;background:linear-gradient(90deg,#FF6B81,#FF8A5B 35%,#FF6A1A 65%,#E5341C 90%)}
.thermo-bar i{position:absolute;top:50%;width:8px;height:26px;translate:-50% -50%;border-radius:99px;background:var(--text);box-shadow:0 0 0 3px var(--bg)}
.thermo-labels{display:grid;grid-template-columns:20fr 30fr 30fr 20fr;margin-top:12px;color:var(--dim);font-size:12px;white-space:nowrap}
.thermo-labels .on{color:var(--text);font-weight:650}
.roasts{display:grid;gap:10px;margin-top:22px}
.roast,.fix{padding:16px 18px;border-radius:16px;font-size:18px;line-height:1.4;text-wrap:pretty;overflow-wrap:anywhere}
.roast{display:flex;gap:14px;background:var(--card);border:1px solid var(--line);font-weight:550}
.roast svg{flex:none;margin-top:3px;color:var(--heat)}
.fix{border:1px solid color-mix(in srgb,var(--green) 45%,transparent);font-size:17px}
.fix b{color:var(--green);font:500 16px var(--mono)}
.fresh{padding:56px 0 34px}
.fresh h1{font-size:clamp(50px,14.5vw,80px)}
.fresh .tagline{margin-top:14px;font-size:18px}
.looked{margin-top:44px}
.looked h2{font-size:26px}
.hint{margin-top:8px;color:var(--dim);font-size:14px}
.bar{margin-top:18px}
.bar p{display:flex;justify-content:space-between;gap:12px;align-items:baseline;font-size:15px}
.stat{color:var(--dim);font:500 13px var(--mono);text-align:right}
.track{height:8px;margin-top:7px;border-radius:99px;background:var(--line);overflow:hidden}
.track i{display:block;height:100%;border-radius:99px;background:var(--heat);transform-origin:left}
.off p{color:var(--faint)}.off .stat{color:var(--faint)}
.off .track{background:none;border-top:2px dashed var(--line);border-radius:0;height:2px;margin-block:10px 5px}
.share{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:40px}
.share .plain{grid-column:1/-1;min-height:48px}
.quick{margin-top:28px}
.quick label{margin:0 0 10px;color:var(--text);font:400 26px/1.1 var(--display)}
.quick-row{display:flex;gap:10px}
.quick .field{flex:1;min-width:0}
.quick .btn{flex:none;width:56px;padding:0}
.again{margin-top:10px}
.again a{display:inline-flex;align-items:center;min-height:44px;color:var(--dim)}
.dock{position:fixed;z-index:5;inset:auto 0 0;padding:10px 20px calc(10px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line);transform:translateY(105%);visibility:hidden;transition:transform .25s,visibility .25s}
.dock.up{transform:none;visibility:visible}
.dock>div{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:520px;margin:auto}
.dock .btn{min-height:50px;padding-inline:12px}
@media (min-width:700px){.dock{display:none}.result .top{padding-top:20px}}

.loader{position:fixed;z-index:10;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:var(--bg);animation:fade .2s}
.loader p{color:var(--dim);font:500 16px var(--mono)}

@media (prefers-reduced-motion:no-preference){
  .hot::after{animation:shimmer 3.5s linear infinite}
  .roast,.fix{animation:serve .35s cubic-bezier(.2,.8,.3,1) calc(var(--i)*120ms + 200ms) backwards}
  .track i{transition:transform .4s cubic-bezier(.2,.8,.3,1)}
  .track.wait i{transform:scaleX(0)}
  .pan-body{animation:shake .5s ease-in-out infinite alternate;transform-origin:40% 60%}
  .pan-egg{animation:toss 1.6s cubic-bezier(.3,0,.3,1) infinite;transform-origin:82px 64px}
  .fl{animation:lick .45s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
  .fl2{animation-delay:-.2s;animation-duration:.55s}.fl3{animation-delay:-.35s}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@keyframes shimmer{to{background-position:200% 0}}
@keyframes serve{from{opacity:0;transform:translateY(14px)}}
@keyframes fade{from{opacity:0}}
@keyframes shake{from{transform:rotate(-1deg)}to{transform:rotate(1.5deg)}}
@keyframes toss{0%,100%{transform:none}45%{transform:translateY(-42px) rotate(180deg)}75%,90%{transform:rotate(360deg)}}
@keyframes lick{from{transform:scaleY(.8)}to{transform:scale(.94,1.12)}}
`;
