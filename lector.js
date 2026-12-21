// Lee frases sencillas en español y prepara movimientos. Lo que no reconoce queda vacío para completarlo.
{
const nor=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const CAT=[['Comida y mercado','mercado|comida|almuerzo|cena|desayuno|supermercado|panaderia'],['Transporte','gasolina|taxi|pasaje|transporte|uber|yummy'],['Salud','medicina|medico|farmacia|doctor|salud'],['Teléfono e internet','internet|telefono|recarga|saldo del'],['Educación','curso|colegio|universidad|educacion'],['Vivienda y servicios','luz|agua|condominio|casa|alquiler'],['Salidas y ocio','cine|salida|fiesta|restaurante'],['Ropa y cuidado personal','ropa|zapatos|peluqueria|barberia'],['Familia','familia|mama|papa|hijo|hija']];
const CNE=[['Publicidad','publicidad|anuncio|instagram'],['Envíos y delivery','envio|delivery|flete|encomienda'],['Comisiones bancarias','comision'],['Pagos a ayudantes','ayudante|empleado'],['Alquiler y servicios del local','alquiler|local|luz|internet'],['Impuestos y trámites','impuesto|tramite']];
const V='inverti|reparti|gaste|pague|vendi|compre|cambie|recibi|movi|pase|transferi|retire|saque|preste|abone|me pag[oó]|me pagaron|me abono|me entro|me entraron|me encargaron|me encargo|me debe|cobre|debo|conte';
function montos(t){const L=[],re=/(\$|bs\.?|usdt)?\s*(\d[\d.,]*\d|\d)(?:\s*(mil(?:lon(?:es)?)?))?\s*(\$|dolar(?:es)?|usdt?|bolivar(?:es)?|bs|tether)?(?![\w])/g;let m;
  while(m=re.exec(t)){let s=m[2],n;if(/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(,\d{3})+\.\d+$/.test(s))s=s.replace(/,/g,'');else s=s.replace(',','.');n=+s*(m[3]?(m[3]=='mil'?1e3:1e6):1);const u=m[1]||m[4]||'';
    if(isFinite(n))L.push({n,mon:/^b/.test(u)?'Bs':/^(usdt|tether)/.test(u)?'USDT':u?'USD':null,i:m.index})}return L}
window.leerLocal=(txt,{cuentas,prods,pend,encs,cats})=>{
  const plano=txt.replace(/\s+/g,' ').trim(),q=nor(plano),cortes=[0],re=new RegExp('(?:[.;]\\s+|,?\\s+(?:y|luego|despues|tambien)\\s+)(?=(?:'+V+')\\b)','g');let m;while(m=re.exec(q))cortes.push(m.index);
  // nor() conserva la longitud solo con acentos precompuestos
  const base=plano.normalize('NFC').length==q.length?plano.normalize('NFC'):q,out=[];
  cortes.forEach((a,k)=>{const o=base.slice(a,cortes[k+1]),t=nor(o),M=montos(t),h=r=>new RegExp('\\b(?:'+r+')').test(t);
    const un=h('boltro')?1:h('only|monaco|negocio|tienda')?0:null;
    const cta=(u,mon,z=t)=>{if((u==0||u==3)&&!cuentas.some(c=>c.u==u))u=2;const L=cuentas.filter(c=>(u==null||c.u==u)&&(!mon||c.mon==mon)).map(c=>{const n=nor(c.n);let p=0;for(const w of ['paypal','zelle','zinli','wally','binance','bnc','venezuela','banesco','mercantil','bancamiga'])if(z.includes(w)&&n.includes(w))p+=4;if(/efectivo/.test(z)&&/efectivo/.test(n))p+=3;if(/banco|transferencia|zelle|pago movil/.test(z)&&/banco|zelle/.test(n))p+=3;if(/binance|usdt/.test(z)&&c.mon=='USDT')p+=3;for(const w of n.split(/[^a-z]+/))if(w.length>3&&!/efectivo|banco/.test(w)&&z.includes(w))p+=2;return{c,p}}).sort((x,y)=>y.p-x.p);return L.length&&(L.length==1||L[0].p>L[1].p)?L[0].c.id:undefined};
    const pr=prods.map(p=>[p,nor(p.n)]).sort((x,y)=>y[1].length-x[1].length).find(([,n])=>t.includes(n)||n.length>4&&t.includes(n.replace(/s$/,'')))?.[0];
    const quien=[...o.matchAll(/(?:^|\s)(?:a|de|para|con|por)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+(?:\s[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)?)/g)].map(x=>x[1]).find(x=>!/^(only|monaco|boltro|personal|binance|banco|bs|usdt|usd|zelle)/i.test(x));
    const pers=d=>{const L=pend.filter(p=>p.dir==d&&p.r>0&&p.o.t!='cambio'),f=L.filter(p=>nor(p.quien).split(' ').some(w=>w.length>2&&new RegExp('\\b'+w.replace(/[^a-z0-9]/g,'')+'\\b').test(t)));return f.length==1?f[0]:null};
    const con=M.filter(x=>x.mon),sin=M.filter(x=>!x.mon),p=con[0]||sin.at(-1),add=(tipo,campos)=>out.push({tipo,campos});
    const est=h('fiad|a credito|no me ha pagado|me debe|sin pagar')?'no':undefined,ay=h('ayer')?(d=>{d.setDate(d.getDate()-1);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)})(new Date):undefined;
    if(h('inverti'))add('inversion',{desc:(o.match(/\ben\s+([^\d$.,]*)$/i)?.[1]||'').trim()||undefined,total:p&&p.mon!='Bs'?p.n:undefined,cuenta:cta(2,p?.mon),f:ay});
    else if(h('reparti'))add('reparto',{de:cta(1,p?.mon),monto:p?.n,f:ay});
    else if(h('cambie|entregue')||h('recibi')&&con.length>1){const x=M[0],y=M[1];let R,E;const iR=t.search(/\brecibi/),iE=t.search(/\b(entregue|di)\b/);if(iR>=0||iE>=0){const pR=iR>=0&&(iE<0||iR<iE);[R,E]=pR?[x,y]:[y,x]}else[E,R]=[x,y];
      const tr=z=>z?t.slice(z.i,Math.max(z.i+1,...M.filter(w=>w.i>z.i).slice(0,1).map(w=>w.i),M.at(-1)==z?t.length:0)):t;
      add('cambio',{cr:R&&cta(1,R.mon||'-',tr(R)),recibo:R?.n,ce:E&&cta(1,E.mon||'-',tr(E)),entrego:E?.n,quien,f:ay,pend:h('falta (que me |recibir)|me falta')?'recibir':h('falta entregar')?'entregar':undefined})}
    else if(h('encarg')&&!h('compre'))add('encargo',{desc:o.replace(/^.*?encarg\S*\s*/i,'').replace(/\s+(por|a|en)\s+[\d$].*$/i,'').replace(/^[A-ZÁÉÍÓÚÑ]\w+\s+/,'').trim()||undefined,quien:quien||o.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)\s+me/)?.[1],precio:con[0]?.n,f:ay});
    else if(h('vendi'))add('venta',{prod:pr?.id,cant:sin[0]?.n??1,precio:h('cada un|c/u')||(sin[0]?.n??1)==1?con[0]?.mon=='USD'?con[0].n:undefined:undefined,quien,est,cuenta:cta(0,h('bolivar|bs')?'Bs':h('usdt|binance')?'USDT':h('efectivo|zelle|transferencia')?'USD':null),f:ay});
    else if(h('preste|me debe|prestamo a'))add('deuda',{dir:'c',u:String(un??2),quien:quien||o.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)\s+me/)?.[1],total:p&&p.mon!='Bs'?p.n:undefined,cuenta:h('preste')?cta(un??2,p?.mon):undefined,f:ay});
    else if(h('debo|me prest'))add('deuda',{dir:'p',u:String(un??2),quien:quien||o.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)\s+me/)?.[1],total:p&&p.mon!='Bs'?p.n:undefined,f:ay});
    else if(h('me pag|me abon')||h('cobre')&&pers('c')){const x=pers('c');add('cobro',{ref:x?.id,cuenta:x&&cta(x.u,p?.mon),monto:p?.n,f:ay})}
    else if(h('pague|abone')&&pers('p')){const x=pers('p');add('pago',{ref:x.id,cuenta:cta(x.u,p?.mon),monto:p?.n,f:ay})}
    else if(h('movi|pase|transferi|retire|saque')){const z=t.match(/\bde(?:l)?\s+(.*?)\s+(?:a|para|hacia)\s+(.*)$/),uu=s=>/boltro/.test(s)?1:/only|monaco/.test(s)?0:/personal|mi\b/.test(s)?2:null;add('traspaso',{de:z?cta(uu(z[1]),p?.mon,z[1]):un!=null?cta(un,p?.mon):undefined,monto:p?.n,a:z?cta(uu(z[2]),null,z[2]):undefined,f:ay})}
    else if(h('me entr|sueldo|cobre|gane'))add('ingreso',{cuenta:cta(un??2,p?.mon),monto:p?.n,cat:h('sueldo|honorario|quincena')?'Sueldo u honorarios':h('comision')?'Comisión cobrada':'Otros ingresos',f:ay});
    else if(h('conte'))add('ajuste',{cuenta:cta(un,p?.mon),contado:p?.n});
    else if(h('compre')&&(pr||h('mercancia|inventario|proveedor|para vender')))add('compra',{prod:pr?.id||(h('mercancia')?undefined:'nuevo'),cant:sin[0]?.n,costo:h('cada un|c/u')?con[0]?.n:undefined,quien,est,f:ay});
    else if(h('compre')&&h('encargo'))add('compraenc',{ref:encs.find(e=>nor(e.desc+' '+e.quien).split(/\W+/).some(w=>w.length>3&&t.includes(w)))?.id,costo:con[0]?.mon=='USD'?con[0].n:undefined,f:ay});
    else if(h('gaste|pague|compre')&&p){const u=h('hertz')?3:un??2,C=(u==2?CAT:CNE).find(([,r])=>h(r))?.[0];add('gasto',{cuenta:cta(u,p.mon),uu:u==0||u==3?String(u):undefined,monto:p.n,cat:C||(cats(u).find(c=>t.includes(nor(c)))),desc:(t.match(/\b(?:en|por|de)\s+([a-zñ][^\d$.,]*)/)?.[1]||'').trim()||undefined,f:ay})}
  });return out}
}
