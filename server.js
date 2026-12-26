const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.use(express.static("public"));

const rooms = new Map();
const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 10;
const ARENA = 24;

function code() { return crypto.randomBytes(3).toString("hex").toUpperCase(); }
function cleanName(v) { return String(v || "Racer").replace(/[<>]/g, "").trim().slice(0, 16) || "Racer"; }
function roomState(room) {
  return { code: room.code, mode: room.mode, players: [...room.players.values()].map(p => ({
    id:p.id, name:p.name, x:p.x, z:p.z, yaw:p.yaw, hp:p.hp, score:p.score, team:p.team
  })) };
}
function leave(socket) {
  const c=socket.data.room; if(!c) return;
  const r=rooms.get(c); if(r) {
    r.players.delete(socket.id); socket.leave(c);
    if(!r.players.size) rooms.delete(c);
    else io.to(c).emit("state", roomState(r));
  }
  socket.data.room=null;
}
function join(socket, r, name) {
  if(r.players.size>=MAX_PLAYERS) return socket.emit("notice","Room is full.");
  const n=r.players.size;
  const p={id:socket.id,name:cleanName(name),x:(n%2?4:-4),z: n*1.4-5,yaw:0,hp:100,score:0,team:n%2};
  r.players.set(socket.id,p); socket.data.room=r.code; socket.join(r.code);
  socket.emit("joined",{...roomState(r),you:socket.id});
  io.to(r.code).emit("state",roomState(r));
}
io.on("connection", socket => {
  socket.on("createRoom", ({name,mode}={}) => {
    leave(socket); let c=code(); while(rooms.has(c)) c=code();
    const r={code:c,mode:["FFA","TDM","PRACTICE"].includes(mode)?mode:"FFA",players:new Map()};
    rooms.set(c,r); join(socket,r,name);
  });
  socket.on("joinRoom", ({name,code:c}={}) => {
    leave(socket); const r=rooms.get(String(c||"").toUpperCase());
    if(!r) return socket.emit("notice","Room not found. Check the code.");
    join(socket,r,name);
  });
  socket.on("findMatch", ({name}={}) => {
    leave(socket); let r=[...rooms.values()].find(x=>x.mode!=="PRACTICE"&&x.players.size<MAX_PLAYERS);
    if(!r){let c=code();r={code:c,mode:"FFA",players:new Map()};rooms.set(c,r);}
    join(socket,r,name);
  });
  socket.on("move", data => {
    const r=rooms.get(socket.data.room),p=r?.players.get(socket.id); if(!p||!data)return;
    const x=Number(data.x),z=Number(data.z),yaw=Number(data.yaw);
    if(![x,z,yaw].every(Number.isFinite))return;
    p.x=Math.max(-ARENA,Math.min(ARENA,x));p.z=Math.max(-ARENA,Math.min(ARENA,z));p.yaw=yaw;
    socket.to(r.code).emit("playerMoved",{id:p.id,x:p.x,z:p.z,yaw:p.yaw});
  });
  socket.on("shoot", ({target}={}) => {
    const r=rooms.get(socket.data.room),p=r?.players.get(socket.id),victim=r?.players.get(target);
    if(!p||!victim||p.id===victim.id)return;
    if(r.mode==="TDM"&&p.team===victim.team)return;
    const dx=p.x-victim.x,dz=p.z-victim.z;
    if(dx*dx+dz*dz>100)return;
    victim.hp-=34;
    io.to(r.code).emit("hit",{id:victim.id,hp:victim.hp,by:p.id});
    if(victim.hp<=0){
      p.score+=1; victim.hp=100; victim.x=(Math.random()-.5)*12;victim.z=(Math.random()-.5)*12;
      io.to(r.code).emit("respawn",{id:victim.id,x:victim.x,z:victim.z,score:p.score,killer:p.id});
    }
    io.to(r.code).emit("state",roomState(r));
  });
  socket.on("disconnect",()=>leave(socket));
});
setInterval(()=>{for(const r of rooms.values())io.to(r.code).emit("state",roomState(r));},1000);
server.listen(PORT,()=>console.log(`ZERFEXX running on port ${PORT}`));
