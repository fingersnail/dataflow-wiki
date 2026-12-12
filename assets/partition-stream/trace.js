flowPair(({tr,wire,text,box,travel},b,a)=>{
 const v=a?8:5;
 box(8,17,135,32,'[2, '+v+', S₁]','#ffedbf');
 box(166,17,120,32,b?'(1, 1)':'(1, 0)','#e0effb');
 wire('M75 49V69H127V87');wire('M226 49V69H167V87','control');
 box(83,88,128,33,'Partition');
 for(let i=0;i<2;i++){
   const x=74+i*146, go=!i||b;
   const p=wire('M'+(i?177:117)+' 121V142H'+x+'V190',go?'data':'guide');
   if(go)[2,v,'S₁'].forEach((s,j)=>travel(p,3.1+j*1.45,4.5+j*1.45,s,j===2));
   text(x+24,169,'AB'[i],'letter');
   box(x-61,191,122,32,t=>!go||t<4.5?'·':t<5.95?'2':t<7.4?'2, '+v:'2, '+v+', S₁');
 }
 return 237;
});
