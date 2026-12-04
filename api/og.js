import { ImageResponse } from '@vercel/og';
export const config = { runtime: 'edge' };
const labels=['カリスマ','直感','ロジック','かわいげ','演技力','ステルス'];
const h=(type,style,children)=>({type,props:{style,children}});
export default async function handler(req){
 let data;
 try {const d=new URL(req.url).searchParams.get('d');if(!d||d.length>3000||!/^[A-Za-z0-9_-]+$/.test(d))throw 0;data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(d.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(data.v!==1||!Array.isArray(data.s)||data.s.length!==6||!data.s.every(n=>Number.isFinite(n)&&n>=0&&n<=50))throw 0;}catch{return new Response('Invalid result',{status:400});}
 const accent=/^#[0-9a-f]{6}$/i.test(data.p?.color||'')?data.p.color:'#83BCB6';
 const name=typeof data.p?.name==='string'?data.p.name.slice(0,20):'';
 const font=await fetch(new URL('/style.css',req.url)).then(async r=>{if(!r.ok)return null;const m=(await r.text()).match(/data:font\/ttf;base64,([A-Za-z0-9+/=]+)/);return m?Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0)).buffer:null;}).catch(()=>null);
 const vals=data.s.map(Math.round);
 const rows=vals.map((v,i)=>h('div',{display:'flex',alignItems:'center',gap:16,fontSize:26,height:55},[h('div',{display:'flex',width:160},labels[i]),h('div',{display:'flex',width:300,height:18,background:'#dce9e9'},h('div',{display:'flex',width:v*6,height:18,background:accent},'')),h('div',{display:'flex',width:60},String(v))]));
 const pt=(v,i)=>{const a=-Math.PI/2+i*Math.PI/3;return [230+Math.cos(a)*v*3.4,220+Math.sin(a)*v*3.4].join(',')};
 const svg={type:'svg',props:{width:460,height:440,viewBox:'0 0 460 440',children:[...[10,20,30,40,50].map(v=>({type:'polygon',props:{points:vals.map((_,i)=>pt(v,i)).join(' '),fill:'none',stroke:'#b9d0d1',strokeWidth:2}})),...vals.map((_,i)=>{const [x,y]=pt(50,i).split(',');return {type:'line',props:{x1:230,y1:220,x2:Number(x),y2:Number(y),stroke:'#b9d0d1',strokeWidth:2}}}),{type:'polygon',props:{points:vals.map(pt).join(' '),fill:'#e8708f',fillOpacity:0.35,stroke:'#d95e7f',strokeWidth:4}}]}};
 return new ImageResponse(h('div',{display:'flex',width:'100%',height:'100%',padding:32,background:'#347f89',color:'#25454d',fontFamily:font?'Cine':'sans-serif'},h('div',{display:'flex',flexDirection:'column',width:'100%',height:'100%',padding:30,background:'#f4fafa',border:'4px solid white'},[h('div',{display:'flex',fontSize:34},'グノーシア ステータス診断'),h('div',{display:'flex',fontSize:30,marginTop:12},name||'診断結果'),h('div',{display:'flex',alignItems:'center',justifyContent:'space-between'},[h('div',{display:'flex',flexDirection:'column'},rows),svg])])),{width:1200,height:630,...(font?{fonts:[{name:'Cine',data:font,weight:400}]}:{})});
}
