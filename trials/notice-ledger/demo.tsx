import {useState} from "react"
import {createRoot} from "react-dom/client"
import {NoticeLedger,type NoticeItem} from "./NoticeLedger"
const work:NoticeItem[]=[
{id:"a",title:"Design review requested",description:"Homepage · Alice has left 3 comments.",time:"2m",tone:"info"},
{id:"b",title:"Version 2.8 deployed",description:"Production · All checks passed.",time:"14m",tone:"success"},
{id:"c",title:"Storage nearly full",description:"18 GB of 20 GB used.",time:"1h",tone:"warning"}]
const shop:NoticeItem[]=[
{id:"x",title:"订单 #1024 已付款",description:"新订单 · ¥399.00",time:"刚刚",tone:"success"},
{id:"y",title:"商品库存不足",description:"雾灰色 M 码剩余 2 件。",time:"12分",tone:"warning"},
{id:"z",title:"配送地址待确认",description:"请联系收件人确认街道和门牌。",time:"1小时",tone:"error"}]
function Demo(){const [mode,setMode]=useState(false),[items,setItems]=useState(work),[open,setOpen]=useState(false);return <div className="md-nl-demo" style={{width:"100%",display:"grid",gap:"16px",justifyItems:"center"}}><NoticeLedger label={mode?"消息中心":"Notifications"} items={items} expanded={open} onExpandedChange={setOpen} onDismiss={id=>setItems(v=>v.filter(x=>x.id!==id))} emptyText={mode?"暂无消息":"You’re all caught up"}/><button type="button" className="nl-demo-switch" style={{border:"1px solid #9d9d9d",background:"transparent",color:"inherit",borderRadius:"8px",padding:"8px 12px",font:"inherit"}} onClick={()=>{const next=!mode;setMode(next);setItems(next?shop:work);setOpen(false)}}>{mode?"Workspace example":"Shop example"}</button></div>}
createRoot(document.getElementById("demo")!).render(<Demo/>)
