
(function(){
  var toggle=document.querySelector('.nav-toggle');
  var nav=document.getElementById('site-nav');
  if(toggle&&nav){toggle.addEventListener('click',function(){var open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',open?'true':'false');});}
  var items=Array.prototype.slice.call(document.querySelectorAll('.nav-item'));
  function closeAll(except){
    items.forEach(function(it){
      if(it!==except){
        it.classList.remove('open');
        var b=it.querySelector('.nav-menu-btn');
        if(b) b.setAttribute('aria-expanded','false');
      }
    });
  }
  items.forEach(function(it){
    var btn=it.querySelector('.nav-menu-btn');
    if(!btn) return;
    btn.addEventListener('click',function(){
      var open=it.classList.toggle('open');
      btn.setAttribute('aria-expanded',open?'true':'false');
      closeAll(it);
    });
  });
  document.addEventListener('click',function(e){
    if(!e.target.closest('.nav-item')) closeAll(null);
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape') closeAll(null);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.nav-menu a'),function(a){
    a.addEventListener('click',function(){
      if(window.innerWidth<=980 && nav && toggle){
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded','false');
      }
    });
  });
})();

(function(){
  var ids=['cups','days','milk','dose','coffee','milkPrice','serve','wage','realisation','wasteCoffeeT','wasteCoffeeC','wasteMilkT','wasteMilkC','capT','capC','lease','maintT','maintC'];
  var el={}; ids.forEach(function(id){el[id]=document.getElementById(id);});
  if(!el.cups) return;
  var q=new URLSearchParams(window.location.search);
  ids.forEach(function(id){ if(q.has(id)&&el[id]) el[id].value=q.get(id); });
  function num(id,def){var v=parseFloat(el[id].value);return isNaN(v)?def:v;}
  function has(id){return el[id] && el[id].value!=='' && !isNaN(parseFloat(el[id].value));}
  function money(n){return '$'+Math.round(n).toLocaleString('en-NZ');}
  function set(id,text,neg,cls){var e=document.getElementById(id); if(!e) return; e.textContent=text; e.className=(neg?'negative ':'')+(cls||'');}
  function calc(){
    var cups=num('cups',150), days=num('days',350), milkShare=num('milk',.75), dose=num('dose',20);
    var coffee=num('coffee',36), milkPrice=num('milkPrice',2.3), serve=num('serve',180);
    var wage=num('wage',33.88), real=num('realisation',.5);
    var wct=num('wasteCoffeeT',.08), wcc=num('wasteCoffeeC',.03), wmt=num('wasteMilkT',.15), wmc=num('wasteMilkC',.03);
    var maintT=num('maintT',1200), maintC=num('maintC',0);
    var black=cups*(1-milkShare), milk=cups*milkShare;
    var kgT=cups*days*(dose/1000)/(1-wct), kgC=cups*days*(dose/1000)/(1-wcc);
    var coffeeT=kgT*coffee, coffeeC=kgC*coffee;
    var lT=milk*days*(serve/1000)/(1-wmt), lC=milk*days*(serve/1000)/(1-wmc);
    var milkT=lT*milkPrice, milkC=lC*milkPrice;
    var hoursT=(black*1.0+milk*1.5+35+30)*days/60;
    var hoursC=(black*0.5+milk*1.0+5+5)*days/60;
    var labourT=hoursT*wage, labourC=hoursC*wage;
    var potential=labourT-labourC, realised=potential*real;
    var consT=(600/350)*days, consC=(926/350)*days;
    var energyT=cups*days*0.085*0.2554, energyC=cups*days*0.055*0.2554;
    var hires=Math.max(0.5,3*0.4);
    var trainT=1200*hires, trainC=200*hires;
    var opT=coffeeT+milkT+labourT+consT+energyT+maintT+trainT;
    var opC=coffeeC+milkC+(labourT-realised)+consC+energyC+maintC+trainC;
    var opSaving=opT-opC;
    var hoursSaved=hoursT-hoursC;
    var capacity=hoursSaved*wage;
    set('opT',money(opT));
    set('opC',money(opC));
    set('opSaving',money(opSaving),opSaving<0);
    set('hours',Math.round(hoursSaved).toLocaleString('en-NZ'));
    set('capacity',money(capacity));
    if(has('capC')){
      var capC=num('capC',0), capT=num('capT',46000);
      var annualCapT=(capT*0.8)/5, annualCapC=(capC*0.85)/5;
      var netBuy=opSaving+(annualCapT-annualCapC);
      set('netBuy',money(netBuy),netBuy<0);
      var incCap=capC-capT;
      set('payback',incCap<=0?'Immediate':(opSaving>0?(incCap/opSaving).toFixed(1)+' years':'n/a'));
    } else {
      set('netBuy','On application',false,'text-value'); set('payback','On application',false,'text-value');
    }
    if(has('lease')){
      var lease=num('lease',0), leaseYear=lease*12, opL=opC-maintC;
      var netLease=opT-(opL+leaseYear);
      set('netLease',money(netLease),netLease<0);
    } else { set('netLease','On application',false,'text-value'); }
    var note=document.getElementById('calc-note');
    if(note){
      var msg=[];
      if(!has('capC')||!has('lease')) msg.push('Price and lease are on application; enter your quote to see net saving and payback.');
      if(!has('maintC')) msg.push('Caye service is not included until you enter your quoted figure.');
      note.textContent=msg.length?msg.join(' '):'Adjust the inputs. Positive savings mean Caye is cheaper on an annual cash basis.';
    }
    try{
      var p=new URLSearchParams();
      ids.forEach(function(id){ if(el[id]&&el[id].value!=='') p.set(id,el[id].value); });
      history.replaceState(null,'','?'+p.toString());
    }catch(e){}
    var mail=document.getElementById('email-scenario');
    if(mail){
      mail.href='mailto:?subject='+encodeURIComponent('Caye Smart X scenario for review')+'&body='+encodeURIComponent('Modelled scenario, not a quote. Pricing is POA.\n\nOperating saving: '+money(opSaving)+' per year\nHours released: '+Math.round(hoursSaved)+' per year\n\nOpen the same scenario:\n'+location.href);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.range'),function(r){
    var n=document.getElementById(r.getAttribute('data-sync'));
    if(!n) return;
    r.value=n.value;
    r.addEventListener('input',function(){ n.value=r.value; n.dispatchEvent(new Event('input',{bubbles:true})); });
    n.addEventListener('input',function(){ r.value=n.value; });
  });
  var mktEl=document.getElementById('market');
  if(mktEl){
    var MK=[
      {name:'Malaysia',price:22030,note:'Forest Cloud, B3CS, quote-led, likely before SST'},
      {name:'Singapore',price:25632,note:'Cowpresso, Smart X, authorised agent, likely before GST'},
      {name:'Australia',price:31880,note:'Di Pacci / Cirelli, B2CM2SY, inc GST'},
      {name:'United States, online',price:34084,note:'iDrinkCoffee, B2CM2SY, before sales tax and shipping'},
      {name:'UAE',price:34668,note:'Retail listing, 1 MSF, inc VAT'},
      {name:'United States, authorised',price:53176,note:'Di Pacci USA, B2CM2SY, tax and tariffs included'}
    ];
    var gauge=function(){
      var m=MK[Math.max(0,Math.min(MK.length-1,parseInt(mktEl.value,10)||0))];
      set('marketName',m.name);
      set('marketPrice',money(m.price));
      var note=document.getElementById('marketNote');
      if(note){note.textContent=m.note;}
      var trad=parseFloat(el.capT.value); trad=isNaN(trad)?46000:trad;
      var vs=trad-m.price;
      set('marketVsTrad',(vs>=0?'cheaper by ':'more by ')+money(Math.abs(vs)),vs<0?'negative':'');
    };
    mktEl.addEventListener('input',gauge);
    if(el.capT) el.capT.addEventListener('input',gauge);
    gauge();
  }
  ids.forEach(function(id){if(el[id])el[id].addEventListener('input',calc);});
  var copy=document.getElementById('copy-link');
  if(copy){
    copy.addEventListener('click',function(){
      var done=function(){copy.textContent='Link copied';setTimeout(function(){copy.textContent='Copy scenario link';},1600);};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(location.href).then(done).catch(done);}else{done();}
    });
  }
  calc();
})();
