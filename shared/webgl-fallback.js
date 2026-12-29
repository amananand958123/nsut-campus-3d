// Friendly messages for when the browser can't draw the 3D campus.
// Without this, a device with WebGL turned off sees a black or empty page
// with buttons that do nothing.
(function(){
 'use strict';
 const css=`
#webgl-help{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:#0e2523;color:#143632;font:15px/1.5 system-ui,sans-serif}
#webgl-help .card{max-width:440px;background:#fff;border-radius:16px;padding:22px 24px;box-shadow:0 8px 30px #0006}
#webgl-help h2{margin:0 0 8px;font-size:20px;line-height:1.25}
#webgl-help p{margin:0 0 10px}
#webgl-help ul{margin:0 0 16px;padding-left:20px}
#webgl-help li{margin:4px 0}
#webgl-help button,#webgl-pause button{font:600 15px system-ui,sans-serif;border:0;border-radius:22px;padding:10px 18px;background:#103c39;color:#fff;cursor:pointer;min-height:44px}
#webgl-help button:focus-visible,#webgl-pause button:focus-visible{outline:3px solid #7cc4b8;outline-offset:2px}
#webgl-pause{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:12px;align-items:center;max-width:calc(100vw - 32px);box-sizing:border-box;background:#103c39f2;color:#fff;padding:10px 12px 10px 16px;border-radius:14px;box-shadow:0 4px 18px #0006;font:14px/1.4 system-ui,sans-serif}
#webgl-pause[hidden]{display:none}
#webgl-pause button{background:#fff;color:#103c39;padding:8px 14px;min-height:40px;flex:none}
`;
 function addStyle(){
  if(document.getElementById('webgl-help-style'))return;
  const style=document.createElement('style');
  style.id='webgl-help-style';style.textContent=css;
  (document.head||document.documentElement).appendChild(style);
 }
 function supported(){
  try{
   const canvas=document.createElement('canvas');
   return Boolean(window.WebGLRenderingContext&&(canvas.getContext('webgl2')||canvas.getContext('webgl')));
  }catch(e){return false}
 }
 // Full-screen notice when the 3D view can't start at all.
 function unavailable(){
  if(!document.body){addEventListener('DOMContentLoaded',unavailable,{once:true});return}
  if(document.getElementById('webgl-help'))return;
  addStyle();
  const box=document.createElement('div');
  box.id='webgl-help';
  box.setAttribute('role','alertdialog');
  box.setAttribute('aria-modal','true');
  box.setAttribute('aria-labelledby','webgl-help-title');
  box.setAttribute('aria-describedby','webgl-help-text');
  box.innerHTML=`<div class="card">
<h2 id="webgl-help-title">The campus view can’t start on this device</h2>
<p id="webgl-help-text">This page draws the campus with WebGL, and your browser has it turned off or doesn’t support it.</p>
<ul>
<li>Turn on hardware or graphics acceleration in your browser’s settings, then try again.</li>
<li>Use an up-to-date Chrome, Edge, Firefox or Safari.</li>
<li>On a computer, updating the graphics driver can help.</li>
</ul>
<button type="button" id="webgl-help-retry">Try again</button>
</div>`;
  document.body.appendChild(box);
  document.body.classList.add('no-webgl');
  const retry=box.querySelector('#webgl-help-retry');
  retry.addEventListener('click',()=>location.reload());
  try{retry.focus()}catch(e){}
 }
 // Small banner when the browser takes the graphics context away (common on
 // phones after switching apps or when memory runs low).
 function watch(canvas){
  if(!canvas||canvas.dataset.webglWatched)return;
  canvas.dataset.webglWatched='1';
  let banner=null;
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();
   addStyle();
   if(!banner){
    banner=document.createElement('div');
    banner.id='webgl-pause';
    banner.setAttribute('role','alert');
    banner.innerHTML='<span>The 3D view paused because the browser reset its graphics.</span><button type="button">Reload</button>';
    banner.querySelector('button').addEventListener('click',()=>location.reload());
    document.body.appendChild(banner);
   }
   banner.hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{if(banner)banner.hidden=true});
 }
 // For pages whose map library throws instead of returning an error.
 function catchStartupErrors(){
  addEventListener('error',e=>{
   if(/WebGL/i.test(String(e.message||(e.error&&e.error.message)||'')))unavailable();
  });
 }
 window.NSUTWebGL={supported,unavailable,watch,catchStartupErrors};
})();
