const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const PORT=Number(process.env.PORT||4173),ROOT=__dirname,PUBLIC=path.join(ROOT,"public"),DATA_DIR=path.join(ROOT,"data"),DB_PATH=path.join(DATA_DIR,"db.json"),SECRET_PATH=path.join(DATA_DIR,".secret");
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon"};
const ROLES={headquarters:{level:4,zh:"总部管理员",en:"HQ Admin"},regional:{level:3,zh:"区域经理",en:"Area Manager"},inspector:{level:2,zh:"巡店督导",en:"Inspector"},store_manager:{level:1,zh:"店长",en:"Store Manager"}};

// SSE
let sseClients=[];
function broadcast(evt,data){const m=`event:${evt}\ndata:${JSON.stringify(data)}\n\n`;sseClients=sseClients.filter(c=>{try{c.res.write(m);return true}catch{return false}})}

// DB helpers
function ensureData(){
  fs.mkdirSync(DATA_DIR,{recursive:true});
  if(!fs.existsSync(SECRET_PATH))fs.writeFileSync(SECRET_PATH,crypto.randomBytes(32).toString("hex"));
  if(!fs.existsSync(DB_PATH)){
    const now=new Date().toISOString();
    const db={
      users:[
        makeUser("admin","miniso123","HQ Admin","headquarters",{regions:[],storeIds:[]}),
        makeUser("rm_d3","region123","D3 Manager","regional",{regions:["D3"],storeIds:[]}),
        makeUser("inspector1","inspect123","John","inspector",{regions:["D3","D2","AD","OMAN"],storeIds:[]}),
        makeUser("store_tdm","store123","TDM Manager","store_manager",{regions:[],storeIds:["006128"]})
      ],
      stores:SD,records:[],fixes:[],notices:[],
      audit:[{id:uid("a"),at:now,userId:"system",username:"system",role:"system",action:"system.init",target:"app",detail:"Database initialized",ip:"",device:""}]
    };
    writeDb(db);
  }
}
function secret(){return fs.readFileSync(SECRET_PATH,"utf8").trim()}
function readDb(){ensureData();return JSON.parse(fs.readFileSync(DB_PATH,"utf8"))}
function writeDb(db){const t=DB_PATH+".tmp";fs.writeFileSync(t,JSON.stringify(db,null,2));fs.renameSync(t,DB_PATH)}
function uid(p){return`${p}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`}
function hashPw(pw,salt=crypto.randomBytes(16).toString("hex")){return`${salt}:${crypto.pbkdf2Sync(pw,salt,100000,32,"sha256").toString("hex")}`}
function makeUser(username,pw,name,role,extra={}){return{id:uid("u"),username,name,role,regions:extra.regions||[],storeIds:extra.storeIds||[],passwordHash:hashPw(pw),active:true,createdAt:new Date().toISOString()}}
function verifyPw(pw,stored){const[salt,hash]=stored.split(":");return crypto.timingSafeEqual(Buffer.from(hashPw(pw,salt).split(":")[1],"hex"),Buffer.from(hash,"hex"))}
function sign(payload){const b=Buffer.from(JSON.stringify(payload)).toString("base64url");return`${b}.${crypto.createHmac("sha256",secret()).update(b).digest("base64url")}`}
function verify(token){if(!token||!token.includes("."))return null;const[b,s]=token.split(".");const ex=crypto.createHmac("sha256",secret()).update(b).digest("base64url");if(!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(ex)))return null;const p=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if(p.exp&&p.exp<Date.now())return null;return p}
function cookie(req,n){return(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(n+"="))?.split("=").slice(1).join("")||""}
function safeUser(u){const{passwordHash,...r}=u;return r}
function send(res,status,payload,headers={}){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8",...headers});res.end(JSON.stringify(payload))}
function parseBody(req){return new Promise((res,rej)=>{let d="";req.on("data",c=>{d+=c;if(d.length>5e6)rej(new Error("Too large"))});req.on("end",()=>{if(!d)return res({});try{res(JSON.parse(d))}catch(e){rej(e)}})})}
function clientIp(req){return(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"").toString().split(",")[0].trim()}
function audit(db,req,user,action,target,detail){db.audit.unshift({id:uid("a"),at:new Date().toISOString(),userId:user?.id||"anon",username:user?.username||"anon",role:user?.role||"anon",action,target,detail,ip:clientIp(req),device:req.headers["user-agent"]||""});db.audit=db.audit.slice(0,3000)}

function filterData(db,user){
  const r=user.role;
  if(r==="headquarters")return{stores:db.stores,records:db.records,fixes:db.fixes,notices:db.notices,audit:db.audit,users:db.users.map(safeUser)};
  if(r==="regional"){
    const rg=new Set(user.regions||[]);const st=db.stores.filter(s=>rg.has(s.area));const si=new Set(st.map(s=>s.id));
    return{stores:st,records:db.records.filter(i=>si.has(i.storeId)),fixes:db.fixes.filter(f=>si.has(f.storeId)),notices:db.notices.filter(n=>!n.area||rg.has(n.area)),audit:db.audit.filter(a=>a.userId===user.id).slice(0,500),users:[]};
  }
  if(r==="inspector"){
    const rg=new Set(user.regions||[]);const st=db.stores.filter(s=>rg.has(s.area));const si=new Set(st.map(s=>s.id));
    return{stores:st,records:db.records.filter(i=>i.inspectorId===user.id||si.has(i.storeId)),fixes:db.fixes.filter(f=>si.has(f.storeId)),notices:db.notices,audit:db.audit.filter(a=>a.userId===user.id).slice(0,200),users:[]};
  }
  if(r==="store_manager"){
    const si=new Set(user.storeIds||[]);const st=db.stores.filter(s=>si.has(s.id));
    return{stores:st,records:db.records.filter(i=>si.has(i.storeId)),fixes:db.fixes.filter(f=>si.has(f.storeId)),notices:db.notices,audit:db.audit.filter(a=>a.userId===user.id).slice(0,100),users:[]};
  }
  return{stores:[],records:[],fixes:[],notices:[],audit:[],users:[]};
}

function requireAuth(req,res){const db=readDb();const p=verify(cookie(req,"mt"));const u=p?db.users.find(x=>x.id===p.id&&x.active):null;if(!u){send(res,401,{error:"Please log in"});return null}return{db,user:u}}
function requireRole(u,res,min){if((ROLES[u.role]?.level||0)<min){send(res,403,{error:"Insufficient permissions"});return false}return true}

function staticFile(req,res){const rp=decodeURIComponent(new URL(req.url,`http://${req.headers.host}`).pathname);const rq=rp==="/"?"/index.html":rp;const f=path.normalize(path.join(PUBLIC,rq));if(!f.startsWith(PUBLIC)){res.writeHead(403);res.end("Forbidden");return}fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);res.end("Not found");return}res.writeHead(200,{"Content-Type":MIME[path.extname(f)]||"application/octet-stream"});res.end(data)})}

async function api(req,res){
  const url=new URL(req.url,`http://${req.headers.host}`),m=req.method;
  try{
    // SSE
    if(m==="GET"&&url.pathname==="/api/events"){const a=requireAuth(req,res);if(!a)return;res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-cache","Connection":"keep-alive","X-Accel-Buffering":"no"});res.write(":ok\n\n");const c={res,uid:a.user.id};sseClients.push(c);req.on("close",()=>{sseClients=sseClients.filter(x=>x!==c)});return}
    // Login
    if(m==="POST"&&url.pathname==="/api/login"){const b=await parseBody(req);const db=readDb();const u=db.users.find(x=>x.username===String(b.username||"").trim()&&x.active);if(!u||!verifyPw(String(b.password||""),u.passwordHash)){audit(db,req,null,"auth.failed","login",b.username||"");writeDb(db);return send(res,401,{error:"Invalid credentials"})}audit(db,req,u,"auth.login","session","Logged in");writeDb(db);broadcast("refresh",{t:"login"});const tk=sign({id:u.id,exp:Date.now()+432e5});return send(res,200,{user:safeUser(u),roles:ROLES},{"Set-Cookie":`mt=${tk}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`})}
    // Logout
    if(m==="POST"&&url.pathname==="/api/logout"){const a=requireAuth(req,res);if(!a)return;audit(a.db,req,a.user,"auth.logout","session","Logged out");writeDb(a.db);broadcast("refresh",{t:"logout"});return send(res,200,{ok:true},{"Set-Cookie":"mt=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"})}
    // Auth required from here
    const auth=requireAuth(req,res);if(!auth)return;const{db,user}=auth;
    // Me
    if(m==="GET"&&url.pathname==="/api/me")return send(res,200,{user:safeUser(user),roles:ROLES});
    // Data
    if(m==="GET"&&url.pathname==="/api/data"){const f=filterData(db,user);return send(res,200,{user:safeUser(user),...f,roles:ROLES})}
    // Stores CRUD
    if(m==="POST"&&url.pathname==="/api/stores"){if(!requireRole(user,res,4))return;const b=await parseBody(req);const s={id:b.id||uid("s"),name:String(b.name||"").trim().toUpperCase(),nick:String(b.nick||""),area:String(b.area||""),dist:String(b.dist||""),lv:String(b.lv||"C")};if(!s.name)return send(res,400,{error:"Name required"});const i=db.stores.findIndex(x=>x.id===s.id);if(i>=0)db.stores[i]={...db.stores[i],...s};else db.stores.push(s);audit(db,req,user,i>=0?"store.update":"store.create",s.id,s.name);writeDb(db);broadcast("refresh",{t:"store"});return send(res,200,{store:s})}
    if(m==="DELETE"&&url.pathname.startsWith("/api/stores/")){if(!requireRole(user,res,4))return;const id=url.pathname.split("/").pop();db.stores=db.stores.filter(s=>s.id!==id);audit(db,req,user,"store.delete",id,"");writeDb(db);broadcast("refresh",{t:"store"});return send(res,200,{ok:true})}
    // Records CRUD
    if(m==="POST"&&url.pathname==="/api/records"){if(!requireRole(user,res,2))return;const b=await parseBody(req);const r={id:uid("r"),...b,inspectorId:user.id,createdAt:new Date().toISOString()};db.records.unshift(r);audit(db,req,user,"inspection.create",r.id,`${r.storeName} score ${r.score}`);writeDb(db);broadcast("refresh",{t:"record"});return send(res,200,{record:r})}
    if(m==="PUT"&&url.pathname.startsWith("/api/records/")){if(!requireRole(user,res,3))return;const id=url.pathname.split("/").pop();const b=await parseBody(req);const i=db.records.findIndex(x=>x.id===id);if(i<0)return send(res,404,{error:"Not found"});db.records[i]={...db.records[i],...b,updatedAt:new Date().toISOString()};audit(db,req,user,"inspection.update",id,db.records[i].storeName);writeDb(db);broadcast("refresh",{t:"record"});return send(res,200,{record:db.records[i]})}
    if(m==="DELETE"&&url.pathname.startsWith("/api/records/")){if(!requireRole(user,res,3))return;const id=url.pathname.split("/").pop();db.records=db.records.filter(x=>x.id!==id);audit(db,req,user,"inspection.delete",id,"");writeDb(db);broadcast("refresh",{t:"record"});return send(res,200,{ok:true})}
    // Fixes CRUD
    if(m==="POST"&&url.pathname==="/api/fixes"){const b=await parseBody(req);const f={id:uid("f"),...b,createdAt:new Date().toISOString().substring(0,10)};db.fixes.unshift(f);audit(db,req,user,"fix.create",f.id,f.storeName||"");writeDb(db);broadcast("refresh",{t:"fix"});return send(res,200,{fix:f})}
    if(m==="PUT"&&url.pathname.startsWith("/api/fixes/")){const id=url.pathname.split("/").pop();const b=await parseBody(req);const i=db.fixes.findIndex(x=>x.id===id);if(i<0)return send(res,404,{error:"Not found"});db.fixes[i]={...db.fixes[i],...b};audit(db,req,user,"fix.update",id,`${db.fixes[i].storeName} -> ${db.fixes[i].status}`);writeDb(db);broadcast("refresh",{t:"fix"});return send(res,200,{fix:db.fixes[i]})}
    if(m==="DELETE"&&url.pathname.startsWith("/api/fixes/")){const id=url.pathname.split("/").pop();db.fixes=db.fixes.filter(x=>x.id!==id);audit(db,req,user,"fix.delete",id,"");writeDb(db);broadcast("refresh",{t:"fix"});return send(res,200,{ok:true})}
    // Notices CRUD
    if(m==="POST"&&url.pathname==="/api/notices"){if(!requireRole(user,res,3))return;const b=await parseBody(req);const n={id:uid("n"),...b,createdAt:new Date().toISOString().substring(0,10),author:user.name};db.notices.unshift(n);audit(db,req,user,"notice.create",n.id,n.title||"");writeDb(db);broadcast("refresh",{t:"notice"});return send(res,200,{notice:n})}
    if(m==="PUT"&&url.pathname.startsWith("/api/notices/")){if(!requireRole(user,res,3))return;const id=url.pathname.split("/").pop();const b=await parseBody(req);const i=db.notices.findIndex(x=>x.id===id);if(i<0)return send(res,404,{error:"Not found"});db.notices[i]={...db.notices[i],...b};audit(db,req,user,"notice.update",id,db.notices[i].title);writeDb(db);broadcast("refresh",{t:"notice"});return send(res,200,{notice:db.notices[i]})}
    if(m==="DELETE"&&url.pathname.startsWith("/api/notices/")){if(!requireRole(user,res,3))return;const id=url.pathname.split("/").pop();db.notices=db.notices.filter(x=>x.id!==id);audit(db,req,user,"notice.delete",id,"");writeDb(db);broadcast("refresh",{t:"notice"});return send(res,200,{ok:true})}
    // Users
    if(m==="POST"&&url.pathname==="/api/users"){if(!requireRole(user,res,4))return;const b=await parseBody(req);const un=String(b.username||"").trim();if(!un||!b.password)return send(res,400,{error:"Username & password required"});if(db.users.some(u=>u.username===un))return send(res,400,{error:"Username exists"});const role=Object.keys(ROLES).includes(b.role)?b.role:"inspector";const nu=makeUser(un,String(b.password),String(b.name||un),role,{regions:Array.isArray(b.regions)?b.regions:[],storeIds:Array.isArray(b.storeIds)?b.storeIds:[]});db.users.push(nu);audit(db,req,user,"user.create",nu.id,nu.username);writeDb(db);broadcast("refresh",{t:"user"});return send(res,200,{user:safeUser(nu)})}
    send(res,404,{error:"API not found"});
  }catch(e){send(res,500,{error:e.message||"Server error"})}
}

// Default stores data
const SD=[
{id:"006128",name:"THE DUBAI MALL SF",nick:"TDMSF",area:"D3",dist:"Dubai",lv:"A"},
{id:"004279",name:"BURJUMAN CENTER",nick:"Burjuman",area:"D3",dist:"Dubai",lv:"B"},
{id:"005510",name:"CITY CENTRE AL ZAHIA",nick:"AZCC",area:"D3",dist:"Sharjah",lv:"B"},
{id:"002732",name:"MEGA MALL",nick:"Mega",area:"D3",dist:"Sharjah",lv:"C"},
{id:"002228",name:"BANIYAS",nick:"Baniyas",area:"D3",dist:"Dubai",lv:"D"},
{id:"004550",name:"SHARJAH CITY CENTER",nick:"SCC",area:"D3",dist:"Sharjah",lv:"D"},
{id:"004852",name:"CITY CENTRE AL SHINDAGHA",nick:"CCSHI",area:"D3",dist:"Dubai",lv:"D"},
{id:"006609",name:"SILICON CENTRAL MALL",nick:"SCM",area:"D3",dist:"Dubai",lv:"D"},
{id:"006681",name:"SAHARA CENTRE",nick:"Sahara",area:"D3",dist:"Sharjah",lv:"C"},
{id:"006718",name:"MATAJER AL JURAINA",nick:"MATAJER",area:"D3",dist:"Sharjah",lv:"C"},
{id:"006719",name:"AJMAN CITY CENTRE",nick:"AJMAN",area:"D3",dist:"Ajman",lv:"C"},
{id:"006709",name:"ARABIAN CENTRE",nick:"ARABIAN",area:"D3",dist:"Dubai",lv:"B"},
{id:"006785",name:"SHARJAH CENTRAL",nick:"SC",area:"D3",dist:"Sharjah",lv:"D"},
{id:"006783",name:"MALL OF UAQ",nick:"UAQ",area:"D3",dist:"Uaq",lv:"D"},
{id:"005526",name:"DUBAI FESTIVAL CITY",nick:"DFC",area:"D3",dist:"Dubai",lv:"A"},
{id:"007173",name:"OUTLET MALL",nick:"DOM",area:"D3",dist:"Dubai",lv:"C"},
{id:"004315",name:"THE DUBAI MALL",nick:"TDM",area:"D2",dist:"Dubai",lv:"B"},
{id:"004503",name:"DEIRA CITY CENTRE",nick:"DCC",area:"D2",dist:"Dubai",lv:"B"},
{id:"005703",name:"DUBAI HILLS MALL",nick:"DHM",area:"D2",dist:"Dubai",lv:"A"},
{id:"004442",name:"DUBAI MARINA MALL",nick:"DMM",area:"D2",dist:"Dubai",lv:"B"},
{id:"004667",name:"AL HAMRA MALL",nick:"RAK-AHM",area:"D2",dist:"Rak",lv:"B"},
{id:"004691",name:"MANAR MALL",nick:"RAK-MM",area:"D2",dist:"Rak",lv:"B"},
{id:"004569",name:"FUJAIRAH CITY CENTRE",nick:"FCC",area:"D2",dist:"Fujairah",lv:"C"},
{id:"004195",name:"IBN BATTUTA MALL",nick:"IBN",area:"D2",dist:"Dubai",lv:"C"},
{id:"004280",name:"SPRINGS SOUQ",nick:"NSPV",area:"D2",dist:"Dubai",lv:"D"},
{id:"000988",name:"AL GHURAIR CENTER",nick:"AGC",area:"D2",dist:"Dubai",lv:"D"},
{id:"006632",name:"CIRCLE MALL",nick:"CM",area:"D2",dist:"Dubai",lv:"D"},
{id:"006710",name:"DUBAI FESTIVAL PLAZA",nick:"DFP",area:"D2",dist:"Dubai",lv:"D"},
{id:"006786",name:"RAK MALL",nick:"RAK-M",area:"D2",dist:"Rak",lv:"C"},
{id:"006949",name:"AL BARSHA",nick:"Albarsha",area:"D2",dist:"Dubai",lv:"D"},
{id:"005903",name:"MALL OF THE EMIRATES",nick:"MOE",area:"D2",dist:"Dubai",lv:"A"},
{id:"007071",name:"LULU FUJAIRAH",nick:"FLM",area:"D2",dist:"Fujairah",lv:"C"},
{id:"004549",name:"YAS MALL",nick:"YAS",area:"AD",dist:"Abu Dhabi",lv:"A"},
{id:"004548",name:"AL WAHDA MALL",nick:"Wahda",area:"AD",dist:"Abu Dhabi",lv:"B"},
{id:"004980",name:"DALMA MALL",nick:"Dalma",area:"AD",dist:"Abu Dhabi",lv:"C"},
{id:"006073",name:"MUSHRIF MALL",nick:"Mushrif",area:"AD",dist:"Abu Dhabi",lv:"C"},
{id:"004193",name:"KHALIDIYAH MALL",nick:"Khalidiyah",area:"AD",dist:"Abu Dhabi",lv:"D"},
{id:"006670",name:"MY CITY CENTRE MASDAR",nick:"MCCM",area:"AD",dist:"Abu Dhabi",lv:"D"},
{id:"006665",name:"ABU DHABI MALL",nick:"ADM",area:"AD",dist:"Abu Dhabi",lv:"C"},
{id:"006960",name:"FUNLAND",nick:"Funland",area:"AD",dist:"Abu Dhabi",lv:"C"},
{id:"006959",name:"GALLERIA MALL",nick:"Galleria",area:"AD",dist:"Abu Dhabi",lv:"A"},
{id:"006843",name:"MAKANI AL AIN MALL",nick:"Al Ain",area:"AD",dist:"Al Ain",lv:"B"},
{id:"007172",name:"MY TOWN CENTER MALL",nick:"MBZ",area:"AD",dist:"Abu Dhabi",lv:"C"},
{id:"007249",name:"DEERFIELDS MALL",nick:"Deerfields",area:"AD",dist:"Abu Dhabi",lv:"B"},
{id:"007348",name:"BAWBAT MALL",nick:"Bawbat",area:"AD",dist:"Abu Dhabi",lv:"B"},
{id:"006845",name:"JIMI MALL",nick:"JIMI",area:"AD",dist:"Al Ain",lv:"B"},
{id:"005525",name:"CITY CENTER MUSCAT",nick:"CCM",area:"OMAN",dist:"Muscat",lv:"A"},
{id:"006146",name:"MALL OF OMAN",nick:"MOO",area:"OMAN",dist:"Muscat",lv:"A"},
{id:"005483",name:"OMAN AVENUES MALL",nick:"OAM",area:"OMAN",dist:"Muscat",lv:"B"},
{id:"005353",name:"CITY CENTER SUHAR",nick:"CCS",area:"OMAN",dist:"Suhar",lv:"C"},
{id:"005497",name:"MALL OF MUSCAT",nick:"MOM",area:"OMAN",dist:"Muscat",lv:"C"},
{id:"005535",name:"CITY CENTER QURUM",nick:"CCQ",area:"OMAN",dist:"Muscat",lv:"D"},
{id:"006956",name:"NUJUM NIZWA MALL",nick:"Nizwa",area:"OMAN",dist:"Nizwa",lv:"D"},
{id:"006957",name:"NUJUM AL AMERAT MALL",nick:"Amerat",area:"OMAN",dist:"Muscat",lv:"D"},
{id:"006963",name:"AL ARAIMI BOULEVARD",nick:"Araimi",area:"OMAN",dist:"Muscat",lv:"C"},
{id:"007231",name:"GRAND MALL",nick:"MGM",area:"OMAN",dist:"Muscat",lv:"D"},
{id:"007247",name:"GARDENS MALL",nick:"SGM",area:"OMAN",dist:"Salalah",lv:"B"},
{id:"007579",name:"SALALAH GRAND MALL",nick:"SGM2",area:"OMAN",dist:"Salalah",lv:"B"},
{id:"007623",name:"SUHAR OASIS MALL",nick:"SOM",area:"OMAN",dist:"Suhar",lv:"C"}
];

ensureData();
http.createServer((req,res)=>{if(req.url.startsWith("/api/"))return api(req,res);return staticFile(req,res)}).listen(PORT,()=>{
  console.log(`MINISO inspection app running at http://localhost:${PORT}`);
  console.log("Accounts: admin/miniso123, rm_d3/region123, inspector1/inspect123, store_tdm/store123");
});
