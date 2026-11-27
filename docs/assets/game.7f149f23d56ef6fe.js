const L=["table","ingredients","recipe","parchment","keys"],D=["window_closed","lock","lock_open","frame"],M=[[132,49],[377,191],[377,433],[132,309],[140,518],[100,231],[489,53],[628,278],[263,555],[468,399],[818,504],[818,195]],F=[["FIND",5],["CODE",3],["THIS",9],["LOCK",2],["BREAK",8],["READ",1],["THE",6],["DOOR",7],["THAT",4]],O={correct:[[0,523,.16,.1],[.09,659,.19,.08],[.18,784,.25,.08]],wrong:[[0,330,.14,.09],[.1,247,.19,.07]],tick:[[0,700,.041,.047,"triangle"],[.006,310,.033,.045]],unlock:[[0,245,.09,.11,"triangle"],[.1,950,.15,.075,"triangle"],[.122,1430,.24,.05],[.155,620,.25,.08]]};let T;function x(i){try{const r=window.AudioContext||window.webkitAudioContext;if(!r)return;T??=new r,T.state==="suspended"&&T.resume().catch(()=>{});const s=T.currentTime;for(const[f,e,u,y,m="sine"]of O[i]){const d=s+f,a=T.createOscillator(),p=T.createGain();a.type=m,a.frequency.value=e,p.gain.setValueAtTime(.001,d),p.gain.exponentialRampToValueAtTime(y,d+.008),p.gain.exponentialRampToValueAtTime(.001,d+u),a.connect(p).connect(T.destination),a.start(d),a.stop(d+u)}}catch{}}function P(i){let r;return(s,f=1800)=>{clearTimeout(r),i.textContent=s,f&&(r=setTimeout(()=>{i.textContent=""},f))}}function H(i){const r=i.getContext("2d");if(!r)return;const s=[[382,562],[596,775],[897,1081],[1117,1289]],f=[[139,321],[350,535],[564,754]],e=new Path2D,u=[],y=378,m=135,d=1920/1671;i.style.left=`${y*d}px`,i.style.top=`${m*d-(941*d-1080)/2}px`,i.style.width=`${i.width*d}px`,i.style.height=`${i.height*d}px`,r.translate(-y,-m);for(const[g,[c,n]]of f.entries())for(const[$,[h,b]]of s.entries()){g===2&&$===0?(e.moveTo(h,c),e.lineTo(b,c),e.lineTo(b,n),e.lineTo(460,n),e.lineTo(460,744),e.lineTo(440,744),e.lineTo(440,n),e.lineTo(424,n),e.lineTo(424,660),e.lineTo(402,644),e.lineTo(h,627),e.closePath()):g===2&&$===3?(e.moveTo(h,c),e.lineTo(b,c),e.lineTo(b,629),e.lineTo(1258,629),e.lineTo(1256,654),e.lineTo(1223,661),e.lineTo(1207,680),e.lineTo(1199,709),e.lineTo(1195,734),e.lineTo(1193,n),e.lineTo(h,n),e.closePath()):e.rect(h,c,b-h,n-c);const S=20+2*((g+$)%2);for(let v=0;v<S;v++)u.push({x:h+Math.random()*(b-h),y:c+Math.random()*(n-c),top:c-5,bottom:n+5,radius:.8+Math.random()**1.6*1.5,speed:1.5*(13+Math.random()*26),opacity:.28+Math.random()*.39})}r.clip(e),r.fillStyle="#f4f9ff";let a=0,p;function w(g){a=requestAnimationFrame(w);const c=p===void 0?0:g-p;if(!(p!==void 0&&c<31)){p=g,r.clearRect(y,m,i.width,i.height);for(const n of u)n.y+=n.speed*Math.min(c,70)/1e3,n.y>n.bottom&&(n.y=n.top+n.y-n.bottom),r.globalAlpha=n.opacity,r.beginPath(),r.arc(n.x,n.y,n.radius,0,Math.PI*2),r.fill()}}function q(){document.hidden?(cancelAnimationFrame(a),a=0,p=void 0):a||(a=requestAnimationFrame(w))}document.addEventListener("visibilitychange",q),q()}async function R(i){const r=document.querySelector("#game"),s=(t,o,l="")=>`<img class="art ${o}" alt="${l}" data-asset="${t}">`,f=(t,o="")=>`
    <button class="check ${o} ${i.check?"check-image":"check-text"}"
      type="${t}" aria-label="Check">${i.check?'<img alt="" data-asset="check">':"CHECK"}</button>`;r.innerHTML=`
    <section id="study" class="scene" aria-label="Decipher the secret phrase">
      ${s("table","backdrop")}
      ${s("recipe","recipe","Mince pies recipe. Underlined ingredients: butter, flour, golden sugar, mincemeat, egg and icing sugar.")}
      ${s("ingredients","ingredients","Six ingredients labelled with cipher symbols.")}
      <div class="parchment" role="group" aria-label="Parchment working notes">
        ${s("parchment","","Three connected paths of cipher symbols. Two letters, H and K, are provided.")}
        ${M.map(([t,o],l)=>`
          <input class="note" aria-label="Working letter ${l+1}"
            style="--x:${t/8.5}%;--y:${o/6.16}%"
            autocomplete="off" autocapitalize="characters" spellcheck="false">
        `).join("")}
      </div>
      ${s("keys","keys","Three geometric keys. A double circle marks the start of each path.")}
      <form class="phrase-form">
        <input class="phrase" aria-label="Enter the secret phrase" placeholder="Enter the secret phrase"
          autocomplete="off" spellcheck="false">
        ${f("submit")}
      </form>
      <div class="status" role="status"></div>
    </section>
    <section id="window" class="scene" aria-label="Unlock the window" hidden>
      ${s("window_closed","backdrop")}
      <canvas class="snow" width="918" height="625" aria-hidden="true"></canvas>
      <div class="lock" role="group" aria-label="Combination lock">
        ${s("lock","lock-art")}
        ${s("lock_open","lock-art open-art")}
        ${[[22.12,21.54],[49.88,49.48],[78,77.42]].map(([t,o],l)=>`
          <button class="dial" type="button" aria-label="Digit ${l+1}, 0"
            style="--closed-x:${t}%;--open-x:${o}%">
            <span class="digit" aria-hidden="true">0</span>
          </button>
        `).join("")}
      </div>
      ${f("button","lock-check")}
      <div class="status lock-status" role="status"></div>
      <ul class="cards" aria-label="Word and number clues">
        ${F.map(([t,o])=>`<li><span>${t}</span> <b>${o}</b></li>`).join("")}
      </ul>
      <div class="ending" role="status" tabindex="-1" hidden>
        ${s("frame","ending-frame")}
        <p>You manage to unlock the window, grab the recipe, climb out and run back to your cottage.</p>
      </div>
    </section>`;const e=r.querySelector("#study"),u=r.querySelector("#window"),y=e.querySelector("form"),m=y.querySelector("input"),d=y.querySelector("button"),a=u.querySelector(".lock"),p=u.querySelector(".lock-check"),w=[...a.querySelectorAll(".dial")],q=a.querySelector('[data-asset="lock"]'),g=a.querySelector('[data-asset="lock_open"]'),c=u.querySelector(".ending"),n=P(e.querySelector(".status")),$=P(u.querySelector(".status"));let h=!1,b=!1,S;g.hidden=!0;function v(){r.style.setProperty("--scale",Math.min(innerWidth/1920,innerHeight/1080))}addEventListener("resize",v),v();async function A(t,o){const l=[...r.querySelectorAll(`[data-asset="${t}"]`)];await Promise.all(l.map(k=>(k.fetchPriority=o,k.src=i[t],k.decode())))}for(const t of e.querySelectorAll(".note")){const o=l=>{if(l.isComposing)return;const k=t.value.replace(/[^a-z]/gi,""),E=l.data?.match(/[a-z]/i)?.[0];t.value=(k.length>1&&E?E:k[0]??"").toUpperCase()};t.addEventListener("focus",()=>t.select()),t.addEventListener("input",o),t.addEventListener("compositionend",o)}function C(){return S??=Promise.all(D.map(t=>A(t,"low"))).then(()=>!0,t=>(console.error(t),S=void 0,!1)),S}y.addEventListener("submit",async t=>{if(t.preventDefault(),h)return;if(m.value.trim().replace(/\s+/g," ").toUpperCase()!=="BREAK THE CODE"){x("wrong"),n("Try again!"),m.focus();return}h=!0,x("correct"),n("Well done!",0),d.disabled=!0,m.readOnly=!0;const[o]=await Promise.all([C(),new Promise(l=>setTimeout(l,680))]);if(!o){h=!1,d.disabled=!1,m.readOnly=!1,n("The window could not load. Try again.");return}document.body.style.backgroundImage=`url("${i.window_closed}")`,u.hidden=!1,e.hidden=!0,H(u.querySelector(".snow")),w[0].focus({preventScroll:!0})}),w.forEach((t,o)=>{const l=t.querySelector(".digit");t.addEventListener("click",()=>{const k=String((Number(l.textContent)+1)%10);l.textContent=k,t.setAttribute("aria-label",`Digit ${o+1}, ${k}`),x("tick")})}),p.addEventListener("click",()=>{if(b)return;if(w.map(o=>o.textContent.trim()).join("")!=="863"){x("wrong"),$("Try again!");return}b=!0,x("unlock"),$(""),a.setAttribute("aria-label","Opened combination lock"),a.classList.add("unlocked"),g.hidden=!1,q.hidden=!0;for(const o of w)o.disabled=!0;p.hidden=!0,setTimeout(()=>{u.querySelector(".cards").hidden=!0,c.hidden=!1,c.focus({preventScroll:!0})},525)}),e.style.visibility="hidden",await Promise.all([...L,...i.check?["check"]:[]].map(t=>A(t,"high"))),document.body.style.backgroundImage=`url("${i.table}")`,e.style.visibility="",requestAnimationFrame(()=>requestAnimationFrame(()=>{C(),document.fonts.load("400 44px Fraunces").catch(()=>{})}))}export{R as start};
