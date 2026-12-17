(function () {
  'use strict';

  // Local drawings use the scale of the plan (a metre is about 50 units).
  const ink = '#563e31', metal = '#324852', tin = '#9db5b5', clay = '#cd6330',
    cream = '#fffbef', sand = '#f0d7ad', thread = '#ae8662', wood = '#a56336',
    sage = '#629188', pine = '#34584e', straw = '#e6a442', white = '#fffef8',
    oak = 'url(#po-oak)', linen = 'url(#po-linen)', glaze = 'url(#po-glaze)',
    leaf = 'url(#po-leaf)', stone = 'url(#po-stone)', none = 'none';
  const grad = (name, a, b, c) => '<linearGradient id="po-' + name + '" x2="26%" y2="100%">' +
    '<stop stop-color="' + a + '"/><stop offset=".72" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>';
  const defs = grad('denim', '#6a90a2', '#41647e', '#294852') +
    grad('oak', '#ffda92', '#edb772', '#c28048') +
    grad('linen', '#fff9e7', '#ffe8c2', '#dfbf8b') + grad('leaf', '#a9c374', '#61915c', '#305c48') +
    grad('glaze', '#d6edee', '#f6fcf4', '#b0cfce') + grad('stone', '#f4eddf', '#eae2d5', '#d6cdbc');
  const n = v => Math.round(v * 1000) / 1000;
  const paint = (f, s, t) => ' fill="' + f + '" stroke="' + s + '" stroke-width="' + n(t) + '"/>';
  const r = (x,y,w,h,rad,f,s=ink,t=.95) => '<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+n(rad)+'"'+paint(f,s,t);
  const e = (x,y,a,b,f,s=none,t=.8) => '<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(a)+'" ry="'+n(b)+'"'+paint(f,s,t);
  const c = (x,y,a,f,s,t) => e(x,y,a,a,f,s,t);
  const p = (d,f=none,s=ink,t=.95) => '<path d="'+d+'"'+paint(f,s,t);
  const l = (x,y,X,Y,s=ink,t=.8) => p('M'+n(x)+' '+n(y)+'L'+n(X)+' '+n(Y),none,s,t);
  const many = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const g = (x,y,angle,body,z=1) => '<g transform="translate('+n(x)+' '+n(y)+') rotate('+n(angle)+') scale('+n(z)+')">'+body+'</g>';
  const dim = (body,opacity=.17) => '<g opacity="'+opacity+'">'+body+'</g>';
  const shade = (x,y,w,h,a=2) => dim(r(x+.6,y+1.1,w,h,a,'#5e4732',none));
  const panel = (w,h,f,a=1.8,s=ink) => shade(1,1,w-3,h-3,a)+r(1,1,w-3,h-3,a,f,s);
  const grain = (x,y,w,h) => dim(many(4,i=>l(x+w*[.13,.38,.06,.61][i],y+h*(i+.6)/4,x+w*[.55,.97,.42,.89][i],y+h*(i+.6)/4,wood,.65)),.4);
  const cushion = (x,y,w,h,a,f=linen,edge=thread) => g(x,y,a,
    shade(-w/2,-h/2,w,h,2.8)+r(-w/2,-h/2,w,h,2.8,f,edge,.78)+
    dim(r(1.5-w/2,1.5-h/2,w-3,h-3,2,none,white,.75),.76));
  const cup = (x,y) => g(x,y,-35,c(4,0,1.45,none,wood,1)+c(0,0,3.8,cream,wood,.7)+c(0,0,2.6,'#8e5b3b')+p('M-1.6 0Q-1.5-1.6 0-1.7',none,straw,.7));
  const book = (x,y,a,f) => g(x,y,a,shade(-4,-5,8,10,.5)+r(-4,-5,8,10,.5,f,ink,.55)+l(-2.5,-4,-2.5,4,cream,.6)+l(-1,-2,2,-2,cream,1));
  const pot = (x,y,z=1) => g(x,y,0,
    dim(c(.7,1.8,10,ink))+c(0,0,9,clay,wood)+c(0,0,7,ink)+
    many(10,i=>g(0,0,137*i,p('M0 0Q-8-8 0-16Q8-8 0 0Z',i%3?leaf:pine,pine,.45)+l(0,-1,0,-11,'#d4dcaa',.53),1-i*.048))+c(0,0,1.9,'#dfe4ac'),z);
  const stool = (x,y) => dim(c(x+.8,y+1,10,ink))+c(x,y,10,oak,wood,1)+c(x,y,8,none,cream,.65)+grain(x-7,y-5,14,10);
  const tap = (x,y) => g(x,y,0,c(0,0,2.25,tin,metal,.75)+r(-.98,-.5,1.96,6.8,.9,white,metal,.75)+l(2.8,0,4.3,0,metal,1.35));
  const drain = (x,y) => c(x,y,1.55,tin,metal,.65)+c(x,y,.45,metal);
  const cabinet = (w,h,count) => panel(w,h,oak)+grain(3,3,w-6,h-10)+
    many(count,i=>{const d=(w-3)/count, x=1+i*d;
      return (i?l(x,1,x,h-2,wood,1):'')+l(x+d*.37,h-5,x+d*.63,h-5,ink,1.35);
    })+l(2,h-3,w-3,h-3,cream,.65);

  // Headboards and backs face the top of each drawing.
  function bed(w,single) {
    const a = single?clay:sage;
    return panel(w,105,oak,2,wood)+r(2.8,5,w-6.6,96,3.5,sand,thread)+
      l(4,3,w-5,3,cream)+many(single?1:2,i=>cushion(single?w/2-1:21+38*i,17,single?32:33,18,i?3:-2))+
      shade(2.2,29,w-5.3,72,4)+r(2.2,28,w-5.3,73,4,linen,thread,.9)+
      r(2.2,27,w-5.3,11,3,cream,thread,.85)+l(5,35.7,w-6,35.7,thread,.6)+
      p('M6 42Q4 56 8 66M'+(w-7)+' 42q1 7-1 13',none,'#ddceb6',.75)+
      r(2.1,70,w-5.2,21,1.1,a,ink,.72)+
      many(2,i=>l(3,73+i*15,w-4,73+i*15,sand,.85))+
      many(Math.floor((w-8)/2.6),i=>l(5+i*2.6,91,5+i*2.6,93+i%2,a,.9))+
      (single?book(w-15,52,14,sage):cushion(40,26,24,11,-3,clay,wood));
  }

  function seat(w,sofa) {
    const k = sofa?3:1, padding = sofa?10:9;
    return panel(w,47,sofa?sand:sage,6,sofa?metal:pine)+
      many(k,i=>{const d=(w-padding*2)/k;return cushion(padding+(i+.5)*d-.45,26,d-.7,32,0,sofa?'url(#po-denim)':'#63919c',sofa?metal:pine)})+
      many(2,i=>cushion(i?w-6:5,24,7.6,39,0,sofa?'url(#po-denim)':leaf,sofa?metal:pine))+
      many(k,i=>{const d=(w-15)/k;return cushion(7+(i+.5)*d,8,d-1,11,0,sofa?'url(#po-denim)':leaf,sofa?metal:pine)})+
      (sofa?cushion(19,17,16,15,-18,sage,pine)+cushion(31,19,13,13,11,clay,wood)+cushion(w-22,18,18,15,17,'#e5943e',wood):
        cushion(w/2,15,19,10,5,linen));
  }
  const objects = Object.create(null);
  const add = (kind,w,h,body) => { objects[kind]={w,h,body}; };
  add('double',82,105,bed(82,false));
  add('single',47,105,bed(47,true));
  add('baby',35,65,panel(35,65,oak,3,wood)+r(4,4,26,56,3,linen,thread)+
    r(5,26,24,31,2,'#88a6a2',sage)+r(5,24,24,7,2,cream,thread)+
    many(8,i=>l(6+i*3.1,2,6+i*3.1,4,wood))+
    many(2,i=>many(15,j=>l(1.6+i*29,6+j*3.7,3.6+i*29,6+j*3.7,wood,.8)))+
    g(21,18,19,c(-3,-3,2,oak,wood)+c(3,-3,2,oak,wood)+e(0,5,3.6,4.6,oak,wood)+c(0,0,4,oak,wood)+c(0,1,1.5,cream)+c(0,.6,.7,ink)));
  add('wardrobe',100,32,cabinet(100,32,4));
  add('sofa',106,47,seat(106,true));
  add('chair',43,47,seat(43,false));
  add('rug',110,77,
    many(2,i=>many(23,j=>l(2+i*101,5+3*j,7+i*101,5+3*j,thread,.85)))+
    r(5,1.5,100,74,1,'#afd0be','#668c7b',.7)+r(9,5,92,67,1,none,'#f8f0dc',1.2)+
    dim(many(4,i=>many(3,j=>g(22+i*22,18+j*20,0,p('M-9 0 0-8 9 0 0 8Z M-4 0 0-3 4 0 0 3Z',none,wood,.9)))),.37));
  add('coffee',51,32,dim(e(26,17.2,24,14,ink))+e(25,15.5,24,14,oak,wood,1)+
    e(25,15.5,22.2,12.3,none,cream,.65)+grain(10,5,30,19)+book(19,15,-7,sage)+book(20,14,9,linen)+cup(35,17));
  add('plant',33,33,pot(16.5,16.5));
  add('desk',72,53,
    g(35,39,0,r(-11,-10,22,20,5,leaf,pine)+cushion(0,8,24,6,0,sage,pine))+
    panel(72,33,oak,1.6,wood)+grain(1,3,68,26)+
    r(22,7,27,18,1.3,'#d9dcd5',metal,.85)+r(23,5,25,3,1,metal)+
    r(24,10,23,8,.6,metal,none)+many(3,j=>l(25,12+j*2,46,12+j*2,tin,.6))+
    r(31,19,9,5,.6,none,tin,.6)+book(12,18,-10,cream)+l(16,10,20,23,clay,1.2)+cup(59,19)+pot(63,8,.36));
  add('bench',62,22,panel(62,22,oak,2,wood)+many(3,i=>l(2,6+i*4,59,6+i*4,wood,.7))+
    cushion(20,10,33,16,0,linen)+many(2,i=>g(46+7*i,10,i?6:-6,r(-2.7,-6,5.4,12,2.5,clay,ink,.7)+l(-2,0,2,0,sand,.9))));
  add('workbench',101,54,stool(24,42)+stool(77,42)+panel(101,36,oak,2,wood)+grain(2,3,96,30)+
    many(2,i=>many(10,j=>c(6+9.6*j,5+i*24,.87,wood)))+
    g(22,18,-17,r(-1.7,-7,3.4,18,.8,'#a46541',ink)+r(-6,-9,12,5,.7,metal,ink)+l(-4,-8,4,-8,tin,.75))+
    g(47,18,6,r(-11,-8,22,16,.7,cream,thread)+p('M-8 5V-2L-3-6 2-2V5ZM-3-6H3L8-2V5H2M2-2H8',none,sage,.68))+
    l(62,10,66,25,clay,1.6)+p('M75 23V9H91V12H78V23Z',metal,ink,.65)+r(5,25,8,8,1,sage,metal));

  // Bathroom fittings, stone tops, appliances.
  const basin = (x,y,w,h) => g(x,y,0,r(0,0,w,h,3,white,tin,.9)+
    r(1.8,1.8,w-3.6,h-3.6,2.4,glaze,tin,.7)+drain(w/2,h*.58)+tap(w/2,-1.5));
  add('tub',87,39,panel(87,39,white,9,tin)+
    r(5,4,77,30,11,glaze,'#879992',1.1)+r(7,6,73,26,10,none,white,.95)+
    drain(18,19)+g(4,19,-90,tap(0,0))+
    r(58,2.4,9,33,1,oak,wood,.7)+l(60,3,60,34,wood,.6)+c(63,10,2.4,cream,wood,.5)+c(63,10,.8,straw));
  add('shower',45,45,panel(45,45,white,2,tin)+r(3,3,38,38,1,glaze,tin)+
    p('M4 4L40 40M4 40L40 4',none,'#becfc9',.64)+drain(22,22)+
    l(22,2,22,11,metal,2)+c(22,11,5,tin,metal)+
    many(6,i=>g(22,11,i*60,c(0,-3,.48,white)))+
    p('M4 41H24M41 25V4',none,'#6e9696',1.65)+c(23.3,41,1.18,metal));
  add('toilet',22,35,
    dim(e(11.6,22.4,9,12,ink))+r(1.5,1.2,19,8.5,1.8,linen,tin)+
    c(11,5,1.8,tin,metal,.58)+r(2,9,18,24,8.6,white,'#86938e',1.05)+
    e(11,21,6.4,8.8,glaze,tin)+p('M6 11H16',none,tin,1.1));
  add('sink',37,27,panel(37,27,oak,1,wood)+basin(5,5,26,18)+c(4.2,4,1.4,sage,pine,.55));
  add('bootwash',41,35,panel(41,35,stone,1.4)+
    r(3,5,34,26,2,glaze,tin)+many(8,i=>l(6+4*i,9,6+4*i,28,'#91a49f',.75))+
    l(5,12,35,12,white,.85)+l(5,26,35,26,white,.85)+drain(20,20)+tap(20,3.8)+
    p('M29 5C41 9 29 29 30 17',none,ink,.88)+g(30,16,20,r(-.8,-5,1.6,6,.7,tin,metal,.7)+c(0,-5,1.8,metal)));
  add('kitchen',150,32,panel(150,32,stone,1.3)+
    many(4,i=>l(30+i*30,2,30+i*30,29,'#cec3b1',.85))+
    l(2,28.2,147,28.2,wood,1)+many(5,i=>l(10+30*i,29,19+30*i,29,ink,1.3))+
    basin(32,5.8,25,19.5)+many(6,i=>l(14+2.3*i,9,14+2.3*i,23,tin,.8))+
    pot(7,8,.32)+g(77,15,-6,r(-10,-7,20,14,1.7,oak,wood,.8)+grain(-10,-6,19,11)+
      c(-4,-1,2.4,clay,wood,.55)+c(2,2,2.8,'#eeb759',wood,.55)+c(2,-3,2.4,sage,pine,.55))+
    r(95,3,28,23.5,1.3,metal,'#303e3d')+
    many(4,i=>g(i%2?115.5:102.5,i<2?9.5:20,0,c(0,0,i===1||i===2?4.8:3.75,none,tin,.78)+c(0,0,1,'#738381')))+
    g(138,10,0,c(0,0,5,linen,thread)+c(0,0,3.6,none,thread,.65))+cup(135,21));
  add('fridge',32,33,panel(32,33,'#bec6c1',2,metal)+r(3,3,25,22,1.4,glaze,tin,.8)+
    p('M2 26H29M15.5 26V30',none,metal,.8)+l(8,28,13,28,metal,1.4)+l(18,28,23,28,metal,1.4));
  add('island',83,57,stool(22,45)+stool(60,45)+panel(83,37,stone,3,wood)+
    r(3,3,76,30,2,none,white,.8)+g(17,17,0,c(0,0,9,linen,wood)+
      c(-3,-2,3.4,clay,wood,.6)+c(3.2,-2,3.1,straw,wood,.65)+c(0,3,3.5,sage,pine,.7)+p('M0 2Q2-2 5 1Z',pine,none))+
    l(59,10,71,10,thread,1)+r(58,12,15,12,1.5,oak,wood)+grain(59,12,13,10)+cup(66,17));
  add('stove',37,34,panel(37,34,metal,4,'#344241')+r(3,3,28,22,2,none,tin,.85)+
    c(17,14,8,tin,'#303e3d',1)+c(17,14,6.2,metal,ink)+
    p('M9 28H26',none,'#dd8654',2.2)+p('M13 28H19M22 28H24',none,'#f7c583',1)+l(29,27,29,29,tin,1.45));
  add('dryer',33,33,panel(33,33,stone,1.8,metal)+r(4,4,24,18,1.4,'#d8dfda',tin)+
    many(4,i=>l(8,8+3.1*i,24,8+3.1*i,metal,.9))+
    r(3.5,24,25,4.5,1,metal,metal)+l(6,26,13,26,tin,.9)+c(25,26,1.25,sage)+c(21,26,.8,straw));

  // Personal details give an overhead view landmarks at small scales.
  add('shelf',77,17,panel(77,17,oak,1,wood)+grain(2,2,72,10)+
    many(12,i=>{const x=4+i*2.85,y=3+i%3;return r(x,y,2.75,10-i%3,.35,[sage,clay,cream,metal,straw][i%5],ink,.42)})+
    g(41,3,-20,r(0,0,3,10,.3,pine,ink,.5))+l(48,2,48,14,wood)+book(55,8,0,linen)+pot(67,8,.44));
  add('bike',91,34,
    many(2,i=>g(18+i*54,17,0,r(-16,-1.6,32,3.2,1.5,metal,ink,.65)+l(-14,0,14,0,tin,.72)))+
    p('M18 15L37 13L62 16L72 14M18 19L37 21L62 18L72 20',none,clay,1.8)+
    p('M33 17H64',none,clay,2.2)+p('M44 11V23M54 17H64M66 5L62 17 66 29',none,metal,1.75)+
    many(2,i=>r(40,9+i*13,7,2.4,.7,metal,ink,.55))+
    p('M30 17Q29 11 34 11L44 15Q48 17 44 19L34 23Q29 23 30 17Z',metal,ink,.8)+
    many(2,i=>g(66,5+i*24,i?-14:14,r(-1.5,-3.7,3,7.4,1.3,wood,ink,.7)))+c(62,17,1.6,tin,metal));
  add('box',44,25,panel(44,25,oak,2,wood)+r(3,3,37,18,1.5,'#b5926a',wood,.75)+
    g(10,10,14,r(-4,-4,8,8,.8,clay,ink,.6)+l(-3,-2,3,-2,cream,.75))+
    g(19,14,-22,r(-4,-4,8,8,.8,straw,ink,.6)+c(0,0,2,cream))+
    g(23,8,13,p('M-4 3L1-4 5 3Z',sage,pine,.65))+
    c(33,12,5.8,cream,wood)+p('M28 10Q34 10 33 17M31 7Q37 8 37 14',none,clay,1.7));
  add('tree',130,130,g(65,65,0,
    dim(c(3,5,54,pine),.14)+c(0,0,48,'#759653',pine,.75)+
    many(14,i=>g(0,0,i*360/14,c(0,-43,16+i%4,i%2?'#8b9f79':'#9eb589',pine,.65)))+
    many(22,i=>g(0,0,i*137.5,g(0,-Math.sqrt(i)*9.8,0,
      p('M0 6Q-15 1-10-10Q2-9 0 6Q0-7 11-8Q13 3 0 6',i%3===0?'#c6ca8c':i%3===1?'#78966f':'#9fb67b',pine,.5)+
      p('M-7-6L0 6 8-5',none,'#e3deb0',.8))))+
    many(10,i=>g(0,0,i*137.5+52,g(0,-(13+4*i),0,
      dim(c(1,1.6,4.1,pine),.38)+c(0,0,3.8,i%3?clay:straw,'#905236',.63)+c(-1,-1,1,cream)+l(0,-2,1,-5,pine,1))))));
  add('play',58,55,panel(58,55,linen,5,thread)+
    p('M29 24 3 3L3 50 29 24 54 50V3Z','#e6ccb0',thread,.9)+
    p('M29 24 3 3H54ZM29 24 3 50H54Z',cream,thread,.9)+
    p('M29 26 16 52H42Z','#937052',wood,.8)+cushion(29,46,13,7,4,sage,pine)+
    p('M25 20L33 28M25 28L33 20',none,wood,2)+c(29,24,2.3,clay)+
    many(3,i=>g(11+i*8,13+i*1.5,12,p('M-3 0H3L0 5Z',[sage,clay,straw][i],none))));
  add('piano',76,48,cushion(38,40,30,11,0,clay,ink)+panel(76,31,metal,2,metal)+
    r(4,14,66,13,1,cream,ink)+many(26,i=>l(4+(i+1)*66/27,15,4+(i+1)*66/27,26,thread,.45))+
    many(26,i=>[2,6].includes(i%7)?'':r(3.26+(i+1)*66/27,14,1.48,7,.2,metal,none))+
    l(5,11,69,11,straw,1)+book(36,7,90,linen));

  // Coordinate transforms use the displayed bounds, including quarter turns.
  function item(kind,x,y,w,h,turn=0) {
    const obj = objects[kind];
    if (!obj || ![x,y,w,h,turn].every(Number.isFinite) || w<=0 || h<=0) return '';
    const angle = ((Math.round(turn/90)%4)+4)%4*90;
    const quarter = angle===90 || angle===270;
    const left = x + (angle===90 || angle===180 ? w : 0);
    const top = y + (angle===180 || angle===270 ? h : 0);
    const sx = (quarter?h:w)/obj.w, sy = (quarter?w:h)/obj.h;
    return '<g stroke-linejoin="round" stroke-linecap="round" transform="translate('+left+' '+top+') rotate('+angle+') scale('+sx+' '+sy+')">'+obj.body+'</g>';
  }
  window.PlanObjects = {defs, item};
})();
