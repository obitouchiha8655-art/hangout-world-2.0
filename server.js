const express=require('express');
const http=require('http');
const {Server}=require('socket.io');
const path=require('path');
const app=express(),server=http.createServer(app),io=new Server(server);
app.use(express.static(path.join(__dirname,'public')));
const players={};
io.on('connection',socket=>{
 socket.on('join',d=>{players[socket.id]={name:String(d.name||'Player').slice(0,16),gender:d.gender==='female'?'female':'male',x:0,z:2,rot:0,color:d.gender==='female'?0xd96f9d:0x648dff};socket.emit('state',players);socket.broadcast.emit('move',{id:socket.id,...players[socket.id]});});
 socket.on('move',d=>{if(!players[socket.id])return;players[socket.id].x=Number(d.x)||0;players[socket.id].z=Number(d.z)||0;players[socket.id].rot=Number(d.rot)||0;socket.broadcast.emit('move',{id:socket.id,...players[socket.id]})});
 socket.on('sit',d=>{if(!players[socket.id])return;Object.assign(players[socket.id],{x:Number(d.x)||0,z:Number(d.z)||0,sitting:true});socket.broadcast.emit('move',{id:socket.id,...players[socket.id]})});
 socket.on('chat',text=>{if(typeof text==='string'&&text.trim())io.emit('chat',{name:players[socket.id]?.name||'Player',text:text.slice(0,240)})});
 socket.on('emote',emote=>io.emit('emote',{id:socket.id,name:players[socket.id]?.name||'Player',emote:emote==='dance'?'dance':'wave'}));
 socket.on('tv',id=>io.emit('chat',{name:'📺 Room TV',text:'A video was selected for the room. Paste the same link to sync playback.'}));
 socket.on('disconnect',()=>{delete players[socket.id];io.emit('leave',socket.id)});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Hangout World running at http://localhost:${port}`));
