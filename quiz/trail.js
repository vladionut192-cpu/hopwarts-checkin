window.mountBarMap=(pane,key)=>{
 pane.innerHTML=`
 <div id="mapViewport" tabindex="0" role="region" aria-label="Harta Ștrengarilor · Hops Gallery">
 <div id="mapSheet">
 <img src="/quiz/bar.svg?v=2" width="2070" height="1940" alt="De la intrare traversezi terasa, cu tribuna în stânga și mesele 1 și 2 în dreapta. În sală, DJ-ul este la stânga. La dreapta sunt Open Bar, Camera Secretelor, Seiful cu beri, Biroul Directorului și toaletele.">
 <img class="tavern" src="/quiz/taverna.webp" alt="">
 <a class="spot dj" href="/muzica/" aria-label="DJ · Propune o piesă"></a>
 <a class="spot bar" href="/meniu/" aria-label="Open Bar · Poțiuni"></a>
 <a class="spot safe" href="/jocuri/gringotts/" aria-label="Seiful cu beri · Gringotts"></a>
 <button class="spot secret" aria-label="Camera Secretelor"></button>
 <button id="oath">Jur solemn că sunt pus pe șotii</button>
 </div></div>
 <dialog id="chamberNote"><form method="dialog"><strong>Camera Secretelor</strong><p role="status"></p><button>Închide</button></form></dialog>
 <div class="lens"><button id="zoomOut" aria-label="Micșorează harta">−</button>
 <button id="fitMap">Harta întreagă</button>
 <button id="zoomIn" aria-label="Mărește harta">+</button></div>
 <section class="guide" aria-labelledby="guideTitle">
  <h2 id="guideTitle">Regulamentul serii</h2>
  <h3>Programul de Revelion</h3>
  <ol>
   <li><time>19:00–21:00</time><div><b>Sosirea invitaților</b>Scanează codul QR de pe bilet, alege-ți numele și descoperă probele în Cupă.</div></li>
   <li><time>21:00</time><div><b>Ceremonia Pălăriei</b>Când îți auzi numele, pune-ți pălăria. Vei găsi casa ta în Pașaport. După ceremonie încep jocurile!</div></li>
   <li><time>00:00</time><div><b>La mulți ani!</b>Numărăm împreună ultimele secunde din 2026. După miezul nopții poți scrie în Capsula timpului. Jocurile continuă până la 01:00.</div></li>
   <li><time>01:00</time><div><b>Decernarea Cupei</b>Casa cu cele mai multe puncte câștigă. Urmează premiile, diplomele și scrisorile.</div></li>
  </ol>
  <div class="notice">Orele sunt orientative. Anunțăm probele și quizul la microfon.</div>
  <details><summary>Puncte pe telefon</summary>
   <div class="notice">Punctele tale se adună în <a href="/clasament/">Cupa Caselor</a>. Limitele de mai jos sunt pentru întreaga casă.</div>
   <dl>
    <dt>Quizul Caselor <span>max. 100 p.</span></dt>
    <dd>Deschide Pașaportul. Fiecare casă răspunde de 4 ori. În 10 secunde, celelalte trei case aleg domeniul, fiecare cu un vot decis de membrii ei. La egalitate sau fără vot decide ordinea trasă la sorți. După numărătoare, doar casa la rând are 8 secunde să răspundă. Prima alegere a fiecăruia e definitivă. Varianta cu cele mai multe voturi aduce +25 p. dacă e corectă sau −15 p. dacă e greșită. Dacă nimeni din casă nu răspunde, casa pierde 15 p. La egalitate între răspunsuri se acordă 0 p. La egalitate pe primul loc la premiere, casele aflate la egalitate răspund simultan în 8 secunde. Cele care nimeresc merg mai departe. Dacă toate ratează, repetă. Câștigătoarea primește 1 punct.</dd>
    <dt><a href="/jocuri/gringotts/">Gringotts</a> <span>max. 100 p.</span></dt>
    <dd>Căutați patru cifre în bar și în aplicație. Folosiți fiecare cifră o dată, inclusiv zero la început dacă e cazul. O greșeală blochează casa 5 secunde. Un coleg deschide seiful pentru toți. În ordinea reușitei, casele câștigă 100, 80, 65 și 50 de puncte.</dd>
    <dt><a href="/album/">Albumul vrăjitorilor</a> <span>max. 60 p.</span></dt>
    <dd>Scanează codul unui invitat sau introdu cele 8 cifre. Apăreți în ambele albume și primiți câte 1 punct fiecare la prima întâlnire. Dacă sunteți colegi, casa primește 2 puncte. Puteți continua colecția și după atingerea limitei.</dd>
    <dt><a href="/jocuri/vraji/">Atelierul de vrăji</a> <span>max. 60 p.</span></dt>
    <dd>Pornește din punctul auriu și trasează simbolul fără să ridici degetul. Fiecare dintre cele 12 vrăji îți aduce 1 punct la prima reușită. Poți exersa oricât.</dd>
    <dt><a href="/jocuri/duel/">Duelul vrăjitorilor</a> <span>max. 50 p.</span></dt>
    <dd>Provoacă un invitat din altă casă. Deschideți amândoi duelul. După acceptare, primul care trasează corect vraja câștigă 5 puncte.</dd>
    <dt><a href="/meniu/laborator/">Laboratorul de poțiuni</a> <span>max. 60 p.</span></dt>
    <dd>Descoperă cele 9 rețete secrete și 6 băuturi din meniu. Cartea completă aduce 10 puncte casei tale, o singură dată de persoană. Prinde zona verde de 2 ori din 3 la rețetele avansate și de 3 ori din 3 la Elixirul de la miezul nopții.</dd>
    <dt>Fotografia oficială <span>30 p.</span></dt><dd>Adunați casa pentru o poză. Oricare coleg o poate trimite din Album. Se punctează o singură dată pe casă.</dd>
    <dt>Bila aurie <span>max. 45 p.</span></dt>
    <dd>Când vezi bila înaripată pe ecran, atinge-o în 8 secunde. Primești 5 puncte pe captură, până la 3 capturi de persoană.</dd>
   </dl>
  </details>
  <details><summary>Probele din sală</summary>
   <div class="notice">Organizatorii trec scorurile în Cupă. Scorurile brute de mai jos se transformă proporțional în puncte de Cupă. 150 brut înseamnă 100 în Cupă, iar 75 înseamnă 50.</div>
   <dl>
    <dt>Free Dobby</dt><dd>3 jucători au câte 3 aruncări de la 2 metri. Fiecare șosetă trecută prin țintă aduce 10 puncte. Cine reușește toate cele 3 aruncări mai aduce 20.</dd>
    <dt>Pin the Nose on Voldemort</dt><dd>3 jucători legați la ochi au câte o încercare, ghidați de colegi prin voce. Până la 2 cm de țintă primiți 50 de puncte, peste 2 până la 5 cm primiți 30, iar peste 5 până la 10 cm primiți 10. Mai departe, zero.</dd>
    <dt>Polyjuice Potion</dt><dd>Fiecare casă joacă o dată. 4 adulți voluntari care cunosc conținutul paharelor primesc 3 pahare cu apă și unul cu votcă sau apă cu lămâie. Celelalte case votează în secret cine a primit paharul diferit. Câștigați 25 de puncte pentru un vot corect și câte 25 pentru fiecare casă păcălită când jucați voi.</dd>
    <dt>Wingardium Leviosa</dt><dd>Stai pe loc, cu mâinile la spate, și ține pana în aer suflând. Ultima pană care atinge podeaua câștigă. Schimbați jucătorul în fiecare dintre cele 3 runde. Locurile 1–4 primesc, în ordine, 50, 30, 20 și 10 puncte pe rundă.</dd>
    <dt>Dobby’s Laundry</dt><dd>Cu mănuși de cuptor, potrivește șosetele în 45 de secunde. Fiecare pereche corectă aduce 10 puncte, până la 15 perechi.</dd>
    <dt><a href="/jocuri/boggart/">Boggart</a></dt><dd>Doar mimul privește telefonul. Aveți 60 de secunde să ghiciți fără cuvinte până la 5 bilete. Fiecare răspuns corect aduce 30 de puncte. Puteți spune „Pas”.</dd>
   </dl>
  </details>
  <details><summary>Ce mai poți face în aplicație</summary>
   <dl>
    <dt>Pașaport</dt><dd>Vezi în ce casă ai intrat, fă un selfie sau alege o poză, potrivește-o în ramă și descarcă portretul. La confirmare, cardul ajunge și la Hops Gallery.</dd>
    <dt>Hartă</dt><dd>Rostește jurământul apăsând pe el, apoi atinge harta ca să o mărești. Explorează barul, DJ-ul și seiful. Unele locuri ascund surprize.</dd>
    <dt>Poștă</dt><dd>Trimite o urare semnată sau anonimă. Atinge sigiliul ca să citești o scrisoare. O poți salva, șterge sau, dacă e semnată, îi poți răspunde.</dd>
    <dt><a href="/muzica/">Gramofonul fermecat</a></dt><dd>Propune o piesă prin titlu sau link și votează propunerile celorlalți.</dd>
    <dt><a href="/meniu/">Poțiuni</a></dt><dd>Explorează desenele cocktailurilor. În <a href="/meniu/laborator/">Laborator</a>, combină 3 ingrediente, reglează focul și botează poțiunea. Descoperă rețete ca să deblochezi ingrediente. Jocul e virtual și nu trimite comenzi la bar.</dd>
    <dt>Surprize pe ecran</dt><dd>Dacă ecranul îngheață, unește stelele. Dacă se stinge lumina, desenează Lumos.</dd>
    <dt>Capsula timpului</dt><dd>După miezul nopții, intră din Pașaport, confirmă adresa de e-mail și scrie-ți un mesaj pentru 31 decembrie 2027.</dd>
   </dl>
  </details>
 </section>
`
 const view=pane.querySelector('#mapViewport'),sheet=pane.querySelector('#mapSheet')
 const out=pane.querySelector('#zoomOut'),zoom=pane.querySelector('#zoomIn')
 const oath=pane.querySelector('#oath'),seal=key+'oath'
 function reveal(){
  sheet.classList.remove('sealed');oath.hidden=true;view.inert=false
  pane.querySelector('.lens').hidden=false
 }
 if(localStorage[seal])reveal()
 else{
  sheet.classList.add('sealed');pane.querySelector('.lens').hidden=true
  oath.onclick=()=>{localStorage[seal]='yes';reveal();window.charm?.('page')}
 }
 const dialog=pane.querySelector('dialog'),message=dialog.querySelector('p')
 pane.querySelector('.secret').onclick=async()=>{
  message.textContent='Se deschide…';dialog.showModal()
  try{
   const {digit}=await api('mapSecret')
   message.textContent='Sub piatră, o singură cifră…'
   const rune=document.createElement('b');rune.textContent=digit;message.append(rune)
   window.charm?.('win')
  }catch{message.textContent='Încearcă din nou când jocurile sunt active și ai conexiune.'}
 }
 // Follow a different aisle each time the map is visited.
 const trails=[[16,35,0],[32,35,0],[44,28,-90],[23,68,-85],[50,14,55]]
 function wander(){
  if(pane.hidden||document.hidden||sheet.classList.contains('sealed')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
  const [x,y,angle]=trails[Math.floor(Math.random()*trails.length)]
  const path=document.createElement('div')
  path.className='footpath'
  path.style.cssText='left:'+x+'%;top:'+y+'%;transform:rotate('+angle+'deg)'
  for(let i=0;i<6;i++){
   const step=document.createElement('i')
   step.style.animationDelay=i*.35+'s'
   path.append(step)
  }
  sheet.append(path);setTimeout(()=>path.remove(),5500)
 }
 const walking=setInterval(()=>{if(!sheet.isConnected)clearInterval(walking);else wander()},6500)
 let level=1
 function set(next,x=view.clientWidth/2,y=view.clientHeight/2){
  const ratio=next/level,left=(view.scrollLeft+x)*ratio,top=(view.scrollTop+y)*ratio
  level=next
  sheet.style.width=level*100+'%'
  sheet.style.cursor=level===1?'zoom-in':'auto'
  view.scrollLeft=level===1?0:left-x
  view.scrollTop=level===1?0:top-y
  out.disabled=level===1;zoom.disabled=level===4
 }
 out.onclick=()=>set(level-1)
 zoom.onclick=()=>set(level+1)
 pane.querySelector('#fitMap').onclick=()=>set(1)
 sheet.onclick=e=>{
  if(level!==1||e.target.closest('button,a'))return
  const box=view.getBoundingClientRect()
  set(3,e.clientX-box.left,e.clientY-box.top)
 }
 set(1)
}
