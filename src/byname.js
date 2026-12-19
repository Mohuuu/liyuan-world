// The local student card and public results use the same name. No free-form text is uploaded.
const bynames=[
 '听潮客 追风使 采荔人 折桂客 浪里仙 踏雪侠 一叶舟 抱琴客 枕书生 赤羽客 枕霞客 听雨楼主 湖心钓叟 逐月客 南山剑客 笑面书生 归云客 白衣侠 青竹客 观星使 玉笛客 云游僧 竹林客 金榜客 飞花客 逍遥客 破阵子 疾风客 凌波客 岭南游侠 踏浪客 南海散人'.split(' '),
 [...'顾沈林谢秦叶温苏江陆柳宋白萧霍许程楚唐方燕孟钟云莫乔凌洛夏陈黎杜'],
 '听澜 望舒 青崖 行舟 知遥 逐浪 照夜 无涯 长风 归雁 见山 疏影 霁月 星野 落英 沐阳 清和 飞白 南星 临渊 锦书 拂晓 容与 观海 问剑 远山 砚秋 晚晴 沉璧 惊鸿 横笛 明川 映雪 寻舟 知夏 照溪 暮云 千帆 扶摇 凌霜 拾光 观棋 微雨 乘风 书剑 醉月 望海 江南 清越 随风 星河 半夏 怀瑾 安歌 长安 云岫 枕溪 听松 踏歌 小满 山海 乘月 初晴 鹤鸣'.split(' ')
]
function schoolName(n){
 const pick=list=>{const s=list[n%list.length];n=Math.floor(n/list.length);return s}
 return pick(bynames[0])+'·'+pick(bynames[1])+pick(bynames[2])
}
const cardKey='liyuan-card-14'
let heroName='',cardToken=''
async function initCard(reset=false){
 const prior=reset?null:localRead(boardKey)||localRead(cardKey)
 cardToken=typeof prior==='string'&&/^[0-9a-f]{64}$/.test(prior)?prior:
  Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
 if(!manual)putLocal(cardKey,cardToken)
 // Same mapping as publicRow in worker.js, also for scores from before 1.4.
 if(crypto.subtle){
  async function hash(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
  const digest=Array.from(await hash(cardToken),n=>n.toString(16).padStart(2,'0')).join('')
  const r=await hash('liyuan-card/'+digest)
  heroName=schoolName(r[0]*256+r[1])
 }else heroName=schoolName(parseInt(cardToken.slice(0,4),16))
}
