const WebSocket=require("ws"),http=require("http"),crypto=require("crypto");
const PORT=Number(process.env.PORT||3000);
const server=http.createServer((req,res)=>{res.writeHead(200,{"content-type":"text/plain"});res.end("Ryzen Project VI room server online\n");});
const wss=new WebSocket.Server({server}),rooms=new Map(),clients=new Map();
const send=(ws,o)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(o));};
const makeCode=()=>crypto.randomBytes(3).toString("hex").toUpperCase();
const publish=()=>{const roomsOut=[...rooms.values()].map(r=>({code:r.code,name:r.name,players:r.members.size}));for(const ws of wss.clients)send(ws,{type:"rooms",rooms:roomsOut});};
function leave(ws){const c=clients.get(ws);if(!c)return;if(c.room&&rooms.has(c.room)){const r=rooms.get(c.room);r.members.delete(ws);if(!r.members.size)rooms.delete(c.room);else for(const p of r.members)send(p,{type:"presence",code:r.code,players:r.members.size});}clients.delete(ws);publish();}
wss.on("connection",ws=>{clients.set(ws,{room:null});send(ws,{type:"hello"});
 ws.on("message",raw=>{let m;try{m=JSON.parse(raw.toString())}catch{return send(ws,{type:"error",message:"Invalid message"});}
 const c=clients.get(ws);if(!c)return;
 if(m.type==="list")return publish();
 if(m.type==="create"){const id=makeCode(),r={code:id,name:String(m.name||"Ryzen Room").slice(0,32),members:new Set([ws])};rooms.set(id,r);c.room=id;send(ws,{type:"created",code:id});publish();return;}
 if(m.type==="join"){const id=String(m.code||"").toUpperCase(),r=rooms.get(id);if(!r)return send(ws,{type:"error",message:"Room code not found"});if(c.room)leave(ws);r.members.add(ws);c.room=id;send(ws,{type:"joined",code:id,players:r.members.size});for(const p of r.members)send(p,{type:"presence",code:id,players:r.members.size});publish();}
 });
 ws.on("close",()=>leave(ws));ws.on("error",()=>leave(ws));
});
server.listen(PORT,"0.0.0.0",()=>console.log("Ryzen Project VI server listening on "+PORT));
