function resize(){
 let w=hud.clientWidth||innerWidth,h=hud.clientHeight||innerHeight,a=w/h
 portrait=a<1.09;hand=mobile||w<920||portrait
 let r=manual?1:min(devicePixelRatio||1,Math.sqrt((mobile?1090000:2100000)/(w*h)))
 hud.width=round(w*r);hud.height=round(h*r);let q=manual?1:[.7,1,1.25][prefs.quality]
 ren.setSize(round(hud.width*q),round(hud.height*q),false);cam.aspect=a
 H=portrait?max(920,680/a):800;W=a*H;scale=hud.height/H
}
