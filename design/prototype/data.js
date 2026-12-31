// Sample figures for the prototype. The yearly prices are rough and not a source of real rates.
let RATE = 12356;
const YEARS = {1980:133,1985:213,1990:320,1995:468,2000:440,2002:499,2004:585,2006:840,2008:1250,2010:1850,2011:2640,2012:3105,2013:2960,2014:2800,2015:2634,2016:2862,2017:2967,2018:3144,2019:3522,2020:4865,2021:4872,2022:5267,2023:6533,2024:7791,2025:10050,2026:11900};
let LAST30 = [11840,11865,11910,11890,11930,11985,12010,11970,11950,12020,12075,12060,12110,12140,12095,12070,12130,12180,12165,12210,12240,12205,12190,12235,12270,12250,12290,12310,12260,12356];
let PEOPLE = [{id:"asha",name:"Asha",c:"#2b6a72",t:"#cfe3e1"},{id:"ravi",name:"Ravi",c:"#b4694f",t:"#f3d9cb"},{id:"meera",name:"Meera",c:"#cfa950",t:"#f6e4b4"}];
const WHAT = [["necklace","Necklace","Necklaces"],["bangle","Bangle","Bangles"],["chain","Chain","Chains"],["earrings","Earrings","Earrings"],["ring","Ring","Rings"],["jewellery","Other jewellery","Other jewellery"],["coin","Coin","Coins"],["bar","Bar","Bars"],["digital","Digital gold","Digital gold"],["sgb","Gold bond","Gold bonds"],["manual","Something else","Other"]];
const KARAT = {999:"24K",995:"24K",916:"22K",875:"21K",750:"18K",585:"14K",375:"9K"};
const KC = {"24K":"#e0bd5c","22K":"#c9973f","21K":"#bd8a42","18K":"#a97748","14K":"#8c5f45","9K":"#6f4c3e"};
const SAMPLE = [
 {id:1,what:"necklace",name:"Wedding necklace",g:24,f:916,who:"asha",how:"bought",when:{p:"month",y:2012,m:2},paid:78500},
 {id:2,what:"bangle",name:"Grandmother's bangles",g:16.5,f:916,who:"asha",how:"inherited",when:{p:"year",y:1995},paid:null},
 {id:5,what:"chain",name:"Birthday chain",g:10,f:916,who:"meera",how:"bought",when:{p:"day",y:2021,m:6,d:12},paid:51532,making:5360,tax:1501},
 {id:7,what:"sgb",name:"Gold bond",g:10,f:999,who:"ravi",how:"bought",when:{p:"day",y:2020,m:1,d:8},paid:41800},
 {id:6,what:"earrings",name:"Jhumkas",g:6,f:916,who:"asha",how:"bought",when:{p:"year",y:2010},paid:null},
 {id:3,what:"coin",name:"Diwali coin",g:5,f:999,who:"ravi",how:"bought",when:{p:"day",y:2020,m:11,d:14},paid:26200},
 {id:4,what:"ring",name:"Engagement ring",g:4,f:750,who:"meera",how:"gift",when:{p:"year",y:2018},paid:null}];
// Asked first when adding: [id, plural, name, hint]. Jewellery then asks which kind.
const KINDS = [["jewellery","Jewellery","Jewellery","Necklace, bangle, chain, ring..."],["coin","Coins","Coin","From a bank, jeweller or temple"],["bar","Bars","Bar","Also called a biscuit"],["digital","Digital gold","Digital gold","Bought in an app"],["sgb","Gold bonds","Gold bond","Sovereign gold bond, or SGB"],["manual","Other","Something else","Gold ETF, fund or anything else"]];

// The mockup's situations. Only "sample" is a normal day.
const FAMILY = [...PEOPLE,{id:"kabir",name:"Kabir",c:"#6f8f86",t:"#dae6e1"},{id:"leela",name:"Leela",c:"#3a4279",t:"#dcdff0"},{id:"dev",name:"Dev",c:"#8d8574",t:"#e9e5dc"}];
const STATES = [["sample","A normal day"],["empty","Nothing added yet"],["one","One piece only"],["gifts","Only gifts, dates not known"],["big","Six people, 41 pieces, long names"],["fall","The price has fallen"],["old","No internet, five-day-old price"],["none","Never been online"]];
const BIG = Object.entries({
 asha:"Wedding necklace,necklace,916,84|Amma's temple haar with the ruby lakshmi pendant and two side chains,necklace,916,64|Bangles,bangle,916,40|Long chain,chain,916,24|Jhumkas 💛,earrings,916,16|Kada,bangle,916,28|Bank coin,coin,999,10|Choker,necklace,916,34|Ring,ring,750,4.5|Studs,earrings,750,3.2|SGB 2019,sgb,999,20|SGB 2021,sgb,999,15|Digital gold,digital,999,6.437|Mangalsutra,necklace,916,18",
 meera:"Bridal set,necklace,916,98|నానమ్మ గాజులు,bangle,916,64|Kada,bangle,916,30|Haar,necklace,916,52|Jhumkas,earrings,916,14|Nose pin,ring,750,0.35|Coins,coin,999,20",
 ravi:"Chain,chain,916,20|دادا کی انگوٹھی,ring,916,32|Bar,bar,999,100|Bar,bar,995,20|Coin,coin,999,8|Ring,ring,916,8|Signet ring,ring,750,9|SGB 2020,sgb,999,30",
 kabir:"Bar,bar,999,100|Chain,chain,916,16|Coin,coin,999,10|Ring,ring,916,6|SGB 2022,sgb,999,20", leela:"Necklace,necklace,916,44|Bangles,bangle,916,36|Earrings,earrings,750,6|Chain,chain,916,12", dev:"Coin,coin,999,20|Bar,bar,999,30|Chain,chain,585,14"
}).flatMap(([who,t])=>t.split("|").map((x,i)=>{const [name,what,f,g]=x.split(",");return{id:who+i,name,what,f:+f,g:+g,who,how:["bought","gift","bought","inherited","bought"][i%5],when:i%7===6?{p:"none"}:{p:"year",y:1994+(i*7+who.length*3)%31},paid:null}}));
function situation(k){const base=structuredClone(SAMPLE),o={list:base,people:3,net:"ok",rate:12356,last:LAST_UP};
  if(k==="empty")o.list=[];if(k==="one")o.list=[base[2]];if(k==="gifts")o.list=[{...base[1],when:{p:"none"}},{...base[6],when:{p:"none"}}];
  if(k==="big"){o.list=structuredClone(BIG);o.people=6}
  if(k==="fall"){o.rate=10640;o.last=LAST_UP.map((r,i)=>i===29?10640:Math.round(12356-i*57+(i%4)*38));o.list=[{id:8,what:"bangle",name:"Akshaya Tritiya bangle",g:12,f:916,who:"asha",how:"bought",when:{p:"month",y:2026,m:4},paid:149800,making:12900,tax:4363},{id:9,what:"coin",name:"Dhanteras coin",g:10,f:999,who:"ravi",how:"bought",when:{p:"day",y:2025,m:10,d:18},paid:118000}]}
  if(k==="old")o.net="old";if(k==="none")o.net="none";return o}
const LAST_UP=[...LAST30];
