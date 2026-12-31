// 標本參數是顯示用相對值，不是分類學量測。只改新建的 Geo，不污染各型態共用的 MODEL。
function specimenFor(id, sex) {
  const [key, variant] = id.split('~');
  const values = SPECIMEN_DATA[key]?.[sex === 'f' ? 'f' : 'm'];
  if (!values || !Object.keys(values).length) return {};
  const tags={taxon:key,female:sex==='f',variant,pileColor:values.hairColor?hex(values.hairColor):BLK};
  if (!variant) return {...values,...tags};
  // 選育色型保留原配色，齒型與粗角血統保留各自的形狀。
  const {tint, jawWidth, jawLen, hornLen, ...surface} = values;
  return {...surface,...tags};
}

function coatElytron(g, cfg, side) {
  const d=g.d, uv=g.detail, density=cfg.hair, tone=cfg.tint;
  for(let i=0; i<g.n; i++) {
    const k=i*13, t=i*4;
    if(!uv || !(uv[t+2] >= 1 && uv[t+2] < 1.6)) continue;
    const edge=sstep(.02,.1,uv[t+1])*sstep(1,.83,uv[t+1]);
    if(cfg.gloss != null) d[k+9]=mix(d[k+9],cfg.gloss,.72+.18*edge);
    if(cfg.pit != null) {
      d[k+10]=mix(d[k+10],.055+.48*cfg.pit,.42);
      uv[t+3]=cfg.pit;
    }
    if(tone) for(let c=0;c<3;c++) d[k+6+c]*=mix(1,tone[c],edge);
    const cover=density>0?coatMask(cfg,uv[t],uv[t+1]):0;
    if(cover>0) {
      d[k+12]=-Math.max(density*cover*.94,-d[k+12]*cover);
      d[k+9]=Math.min(d[k+9],.86-.55*density);
    } else if(cfg.metal!=null && (d[k+12]>=0 || density===0 || density>0)) {
      if(d[k+12]<0)d[k+12]=0;
      // 保留條紋或黑斑與底色的材質差。
      d[k+12]=mix(d[k+12],cfg.metal,.72);
    }
  }
  diagnosticPattern(g,cfg);
  if(!(density>0) || !uv) return;
  // 按三角形面積選取根部，在實際曲面上作重心插值，避免細毛懸空。
  const R=rng(14567+side*691), color=cfg.hairColor ? hex(cfg.hairColor) : null;
  const ix=g.i, end=ix.length;
  let budget=Math.ceil(630*density), acc=R();
  for(let j=0;j<end && budget>0;j+=3){
    const a=ix[j],b=ix[j+1],c=ix[j+2];
    if(!uv[a*4+2] || uv[a*4+1]<.045 || uv[a*4+1]>.84 || uv[a*4]<.02) continue;
    const A=a*13,B=b*13,C=c*13;
    const x=d[B]-d[A],y=d[B+1]-d[A+1],z=d[B+2]-d[A+2];
    const u=d[C]-d[A],v=d[C+1]-d[A+1],w=d[C+2]-d[A+2];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    acc+=Math.hypot(nx,ny,nz)*density*43*coatMask(cfg,uv[a*4],uv[a*4+1]);
    while(acc>=1 && budget>0){
      acc--;budget--;
      const r=Math.sqrt(R()),s=R(), at=i=>(1-r)*d[A+i]+r*((1-s)*d[B+i]+s*d[C+i]);
      const sign=at(3)*side+at(4)<0?-1:1;
      const n=[at(3)*sign,at(4)*sign,at(5)*sign];
      const root=[at(0),at(1),at(2)], dir=[n[0]*.75+side*.16,n[1]*.65+.07,n[2]*.6-.68-R()*.35];
      g.hair(root,dir,.023+.047*R(),.003+.003*R(),V.mul(color||[at(6),at(7),at(8)],.74+.45*R()));
    }
  }
}

function refineSpecimen(G, cfg) {
  if(!cfg || !Object.keys(cfg).length) return;
  for(const side of [-1,1]) {
    const wing=side<0?G.elyL:G.elyR;
    if(wing) coatElytron(wing,cfg,side);
  }
  if(G.pron && cfg.pron!=null){
    const d=G.pron.d;
    for(let i=0;i<d.length;i+=13) if(d[i+11]>1.01 && d[i+2]<2.25){
      d[i+9]=mix(d[i+9],cfg.pron,.84*sstep(2.25,1.55,d[i+2]));
    }
  }
  regionalShell(G,cfg);
  // 大顎與所有顎齒一起變形。使用反轉置縮放重新正規化法線。
  const width=cfg.jawWidth??1, length=cfg.jawLen??1;
  if(length!==1 || width!==1) for(const g of [G.mandL,G.mandR]) if(g){
    const d=g.d, p=g.piv;
    for(let k=0;k<d.length;k+=13){
      d[k]=p[0]+width*(d[k]-p[0]);d[k+2]=p[2]+length*(d[k+2]-p[2]);
      const n=V.norm([d[k+3]/width,d[k+4],d[k+5]/length]);
      d[k+3]=n[0]; d[k+4]=n[1]; d[k+5]=n[2];
    }
  }
  const ratio=cfg.hornLen??1;
  if(ratio!==1 && !G.mandL) for(const g of [G.head,G.pron]) if(g){
    const d=g.d;
    for(let k=0;k<d.length;k+=13){
      const dz=d[k+2]-2.13;
      if(dz<=0) continue;
      const f=1-Math.exp(-dz*3);
      d[k+2]+=dz*(ratio-1)*f;
      const scale=1+(ratio-1)*(f+3*dz*(1-f));
      const n=V.norm([d[k+3],d[k+4],d[k+5]/scale]);
      d[k+3]=n[0];d[k+4]=n[1];d[k+5]=n[2];
    }
  }
  if(G.info && (length!==1 || ratio!==1)){
    const a=G.info.len[1], base=G.mandL?.piv[2]??2.13;
    G.info.len=[G.info.len[0],a+Math.max(0,a-base)*((G.mandL?length:ratio)-1)];
  }
}

// 所有翅面座標：u 由肩至尾，v 由縫線至外緣。斑紋不是凹洞。
const specimenColors = Object.fromEntries(['100e0c','201514','45241a','54301a','873f1d','ad5c1a','db9b4d','b88742','a68542','744025','d2caba','ede7d4','182016','0c4e26','672112','805220','2e1914','151412','3a1912','6f2a13','d9b363','1a130f','ae7234','b48138','5a271c','6d4520','36231a','eee4cd'].map(k=>[k,hex('#'+k)]));
const fieldColor=k=>specimenColors[k];
function diagnosticPattern(g,cfg) {
  const {taxon:id,female:f}=cfg, d=g.d, uv=g.detail;
  if(!uv) return;
  const C=fieldColor, black=C('100e0c');
  const dark=['nmax','noki','acen','dsat','dbuc','ccbe','ccja','hsan'].includes(id);
  const chestnut=['lcer','lher','lfor','ljud','pwal'].includes(id);
  const net=['offe','ocas','olac'].includes(id);
  const pile=f && ['manu','mele','mgya','mtyp','mocc'].includes(id);
  const rare=cfg.variant && !['tm','ts','tl'].includes(cfg.variant);
  if(rare) return;
  for(let j=0;j<uv.length;j+=4){
    if(!(uv[j+2]>=1 && uv[j+2]<1.6))continue;
    const k=j/4*13, u=uv[j], v=uv[j+1], x=Math.abs(d[k]), z=d[k+2];
    const field=sstep(.012,.072,v)*sstep(.94,.8,v)*sstep(.01,.053,u);
    const paint=(c,t=1)=>{const a=clamp(t);for(let l=0;l<3;l++) d[k+6+l]=mix(d[k+6+l],c[l],a);};
    if(dark && !f)paint(black,.77);
    if(chestnut && (!f||id==='ljud'))paint(C('45241a'),.64*field);
    if(id==='pmul'){
      // 用不規則銅綠底色取代等距條帶；薄膜反光由觀察角度決定。
      const t=noise(x*1.12,z*.61,2)*.56+.18;
      paint(c3(C('672112'),C('0c4e26'),t),.96);
      paint(black,1-sstep(.003,.045,v));
      uv[j+2]+=2; d[k+11]=42;
    }
    if(id==='cala'&&f)paint(C('b88742'),field*.83);
    if(id==='cimp'&&!f)paint(C('672112'),.52*field);
    if(id==='cmet'&&f)paint(C('54301a'),field*.65);
    if(id==='dmor'&&!f && d[k+6]>.035)paint(C('a68542'),.68*field);
    if(id==='rneb'&&f)paint(C('2e1914'),.93);
    if(id==='xpub'&&f)paint(C('2e1914'),.95);
    if(id==='tdic'&&f)paint(C('201514'),.73);
    if(id==='bbec'&&f)paint(C('5a271c'),field*.72);
    if(id==='hpar'&&!f){
      const a=sstep(.21,.26,u+.074*Math.cos((v-.45)*6))*sstep(.062,.105,v)*sstep(.86,.79,v)*sstep(1,.93,u);
      paint(c3(black,C('ad5c1a'),a));
    }
    if(id==='hmel'&&f)paint(black,.98*sstep(.69,.54,v)*sstep(.94,.77,u));
    if(id==='rcre'&&!f)paint(c3(black,C('ad5c1a'),field),.93);
    if(id==='pwal'){
      const band=sstep(.71,.76,v)*sstep(.85,.8,v)*sstep(.035,.15,u);
      paint(C('d9b363'),Math.max(band,sstep(.9,.96,u)*sstep(.065,.24,v)*sstep(.88,.78,v))*.84);
    }
    if(id==='gcac'&&f){
      const mark=noise(x*5.5,3,z*4.9)*.65+noise(x*2,3,z*2.2)*.35;
      paint(c3(C('ede7d4'),black,sstep(.6,.69,mark)),.97*field);
    }
    if(id==='obur')paint(black,sstep(.045,-.02,v-.046-.46*Math.pow(1-u,3.1)));
    if(f && (id==='offe'||id==='ofem'))paint(black,sstep(.025,-.015,v-.032-Math.max(0,.48-.7*u)));
    if(net && d[k+6]>.05){
      const line=Math.abs(noise(x*22,z*21,4)-.48);
      paint(C('36231a'),.49*sstep(.09,.01,line)*field);
    }
    if(id==='ocyp')paint(black,1-field);
    if(id==='dmet'){
      const rib=Math.pow(.5+.5*Math.cos(TAU*(Math.pow(v,1.35)*10.7+.08*u)),2);
      d[k+9]=clamp(d[k+9]+field*(.06-.19*rib)); uv[j+3]*=.48+.52*rib;
    }
    if(id==='dsch'&&f)uv[j+3]*=.13+.87*sstep(.46,.8,v);
    if(id==='trot' && !f && u>.72){d[k+10]+=.42*sstep(.72,.88,u);d[k+11]=32;}
    if(pile){
      const cover=coatMask(cfg,u,v);
      paint(black,1-cover);
      paint(cfg.pileColor,.42*cover);
      d[k+10]=mix(.78,d[k+10],cover);
    }
    if(id==='mpol' && d[k+7]>d[k+6]*1.15)d[k+12]=f?-.42:-.82;
  }
}
function coatMask(cfg,u,v){
  if(cfg.female && ['manu','mele','mgya','mtyp','mocc'].includes(cfg.taxon)){
    const limit=cfg.taxon==='manu'?.43:.24;
    return sstep(limit-.08,limit+.09,u+.07*Math.sin(9*v)+.09*v);
  }
  if(cfg.taxon==='plum'||(cfg.taxon==='xpub'&&cfg.female))return sstep(.63,.78,v);
  if(cfg.taxon==='dnro')return .08+.92*sstep(.25,.05,v);
  return 1;
}
// 胸背板與頭部的點刻和斑紋分區。排除複眼、細毛和附屬器官。
function regionalShell(G,cfg){
  const {taxon:id,female:f}=cfg, C=fieldColor;
  const coarse=f ? ['apla','apfe','bbec','epan','egra','mgya','manu','mele','mtyp','mocc','mmar','tdic','xpub','pdis','cmet','tsim','cala','dnpl','rdid','dmay','cfor'].includes(id) : ['dtca','dtim','dtmi','dtno','dtip','dtis','dtty','dtiy','hrhi','hpar','hman','hsan','hbuq','hbow','pgir','pcon','pdis','cfor','cjan','cjam','cmet','dmet','tsim','plum','sfei'].includes(id);
  for(const key of ['pron','head']){
    const g=G[key];if(!g)continue;
    const body=key==='pron',d=g.d;
    const R=rng(body?824:287), limit=g.n;
    for(let j=0;j<limit;j++){
      const k=j*13, x=Math.abs(d[k]),y=d[k+1],z=d[k+2];
      if(d[k+11]<=1 || y<.06 || (body && z>1.8) || (!body && (g.detail?.[j*4+2]===2 || x>1.55)))continue;
      const paint=(c,t)=>{for(let h=0;h<3;h++)d[k+6+h]=mix(d[k+6+h],c[h],clamp(t));};
      if(coarse){
        const focus=id==='plum'||id==='epan'?sstep(.28,.85,x):1;
        d[k+10]=Math.max(d[k+10],focus*(f?.67:.48));d[k+11]=f?26:43;
        if(!body)d[k+9]=Math.min(d[k+9],.55);
      }
      if(body && id==='dmay')paint(C(f?'151412':'3a1912'),.995);
      if(body && id==='gcac' && f){const band=Math.abs(x-(.28+.22*z));paint(c3(C('100e0c'),C('d2caba'),sstep(.14,.065,band)),.98);}
      if(body&&id==='hmel'&&f)paint(C('100e0c'),sstep(.43,.27,Math.hypot(x-.54,(z-.6)*.8)));
      if(body&&id==='rcre'&&!f)paint(c3(C('100e0c'),C('ad5c1a'),sstep(.63,.76,x)),.95);
      if(body&&id==='pfab'&&!f)paint(c3(C('201514'),C('b88742'),sstep(.68,.91,x)),.8);
      if(body&&id==='rneb'&&f)paint(C('201514'),.87);
      if(body&&id==='tdic'&&f)paint(C('201514'),.83);
      if(!body&&!f && id==='ofem')paint(C('6f2a13'),sstep(.53,.28,x)*sstep(.14,.3,y)*.86);
      if(!body&&!f && id==='olac')paint(C('d9b363'),sstep(.055,-.03,x-.29+.23*(z-g.piv[2]))*sstep(.17,.34,y));
      if(body&&f&&id==='olac')paint(C('873f1d'),sstep(.78,1.04,x)*sstep(.86,.45,z));
      if(!body&&!f&&id==='cela')paint(C('672112'),.36);
      if((id==='lmac'&&!f)||(id==='sfei'&&!f)||(body&&f&&id==='tdic')||(body&&id==='cfor'&&x>.91)){
        if(Math.abs(d[k+4])<.4||R()>.23)continue;
        const sign=d[k+4]<0?-1:1;
        const direction=[sign*d[k+3]*.65,Math.abs(d[k+4]),sign*d[k+5]*.4-.72];
        g.hair(d.slice(k,k+3),direction,.033+R()*.066,.005,id==='tdic'?C('6d4520'):C('b48138'));
      }
    }
  }
}

// 先調整控制點再造管，避免平移牙齒後脫離顎幹。
function jawProfile(sp,id,sex){
  if(sex==='f'||!sp.mand||id.includes('~'))return sp;
  const out={...sp};
  if(['hfor','hpar','hrhi','hman','hbuq','hsan'].includes(id))out.antN=6;
  if(id==='dcba')out.teeth=[[.2,34,-.18,9]];
  if(id==='dnpl')out.teeth=[[.1,6,.2,5],[.6,21,.49,5.1],[.92,6,.35,2.7]];
  if(id==='drub')out.teeth=[[.7,17,.15,6],[.8,8,.2,4],[.89,7,.3,3.5]];
  if(id==='hpar')out.teeth=sp.teeth.map(q=>q[1]>30?[.675,46,.13,10,-.53]:q);
  if(id==='dtmi')out.teeth=sp.teeth.map(q=>q[1]>25?[.275,33,.22,14]:q);
  if(id==='dalc')out.teeth=sp.teeth.map(q=>q[1]>28?[.37,37,.14,18]:q);
  if(id==='dhch')out.hd=sp.hd.map(([z,w,...rest])=>[z,w*1.035,...rest]);
  if(['dalc','dhch','dbuc','mtar','hrhi','dcba'].includes(id))out.mand=sp.mand.map(([x,z,w],i,arr)=>{
    const t=i/(arr.length-1),bell=Math.sin(Math.PI*t);
    if(id==='dalc')w*=1+.2*(1-t);
    if(id==='dhch')w*=1+.095*bell;
    if(id==='dcba')w*=1-.08*bell;
    if(id==='dbuc')w*=1+.19*bell*t;
    if(id==='mtar')w*=1+.13*Math.exp(-((t-.14)**2)/.016);
    if(id==='hrhi')x=mix(x,arr[0][0]*(1-t)+arr.at(-1)[0]*t+arr[0][0]*.52*bell,.46);
    return [x,z,w];
  });
  return out;
}
function headPlate(g,id,front,mat){
  if(!['hrhi','pdis','hsan'].includes(id))return;
  const w=id==='hrhi'?.27:.18, fork=id!=='hsan';
  g.grid(9,14,(u,v)=>{
    const q=2*v-1,span=1-.33*u;
    const reach=fork?.24-.113*Math.exp(-q*q*18):.23-.105*Math.abs(q);
    return [q*w*span,.056+.066*u-.032*q*q,front-.097+u*(reach+.097)];
  },BLK,mat);
}
