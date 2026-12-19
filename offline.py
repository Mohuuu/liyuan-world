"""Make a portable edition with a link to the official leaderboard."""
import base64
from build import out,root

def encoded(file):
    return base64.b64encode((out/file).read_bytes()).decode()

def sub(text,old,new):
    assert text.count(old)==1,old
    return text.replace(old,new)

html=(out/'index.html').read_text()
html=sub(html, 'src="teaser.m4a"', 'src="data:audio/mp4;base64,'+encoded('teaser.m4a')+'"')
html=sub(html, 'src="promo.m4a"', 'src="data:audio/mp4;base64,'+encoded('promo.m4a')+'"')
html=sub(html, 'src="echoes.m4a"', 'src="data:audio/mp4;base64,'+encoded('echoes.m4a')+'"')
html=sub(html, 'src="fresh.m4a"', 'src="data:audio/mp4;base64,'+encoded('fresh.m4a')+'"')
html=sub(html, 'src="city.m4a"', 'src="data:audio/mp4;base64,'+encoded('city.m4a')+'"')
html=sub(html, 'src="opening.m4a"', 'src="data:audio/mp4;base64,'+encoded('opening.m4a')+'"')
html=sub(html, "await (await fetch('campus.bin')).arrayBuffer()", "Uint8Array.from(atob('"+encoded('campus.bin')+"'),c=>c.charCodeAt(0))")
html=sub(html,"if(k==='board')pollBoard();return","return")
html=sub(html,"function action(k){","""function action(k){
 if(k==='openPublic'){window.open('https://liyuan-world.pages.dev/','_blank','noopener,noreferrer');return}""")
html=sub(html,"function boardUI(line,key,duo){","""function boardUI(line,key,duo){
 if(true){
  line('单机版  ·  '+heroName,220,24,lime)
  line('想把本地成绩带到排行榜？',305,24,creamPaper)
  line('先在「存档与设置」导出存档文件。',363,21)
  line('到在线版导入，再进入荣誉馆点击「我要上榜」。',416,20)
  line('liyuan-world.pages.dev',489,22,lime)
  duo('awards','回到荣誉馆','openPublic','打开在线版',572,0,1)
  return
 }""")
path=root/'liyuan-world.html'
path.write_text(html)
print(path,path.stat().st_size)
