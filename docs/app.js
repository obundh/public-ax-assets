"use strict";
const assets=window.PUBLIC_AX_ASSETS??[],config=window.PUBLIC_AX_CONFIG??{};
const $=id=>document.getElementById(id), fmt=n=>n.toLocaleString("ko-KR"), mb=n=>(n/1024/1024).toFixed(n>=10*1024*1024?0:1)+" MB", PAGE=24;
const state={page:1};
function normalize(s){return String(s??"").normalize("NFKC").toLowerCase().replace(/\s+/g," ").trim()}
function text(tag,s,cls){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=s;return e}
function filterAssets(data,filters){
 const terms=normalize(filters.q).split(" ").filter(Boolean);
 let res=data.filter(a=>(!filters.source||a.source===filters.source)&&(!filters.group||a.group===filters.group)&&(!filters.category||a.category===filters.category)&&(!filters.anim||a.animation>0)&&terms.every(t=>normalize([a.id,a.name,a.source,a.group,a.category,a.subcategory,a.tags,a.description].join(" ")).includes(t)));
 const c=new Intl.Collator("ko",{numeric:true});
 const cmp=filters.sort==="name"?(a,b)=>c.compare(a.name,b.name):filters.sort==="size-asc"?(a,b)=>(a.downloadBytes||a.bytes)-(b.downloadBytes||b.bytes):filters.sort==="size-desc"?(a,b)=>(b.downloadBytes||b.bytes)-(a.downloadBytes||a.bytes):filters.sort==="triangles"?(a,b)=>a.triangles-b.triangles:(a,b)=>c.compare(a.id,b.id);
 return res.sort((a,b)=>cmp(a,b)||c.compare(a.id,b.id))
}
function options(id,values){for(const v of [...new Set(values)].sort((a,b)=>a.localeCompare(b,"ko"))){const opt=text("option",v);opt.value=v;$(id).append(opt)}}
function card(a){
 const e=text("article","","card"),pic=text("div","","picture"),im=document.createElement("img");im.src=a.thumb;im.alt=a.name+" 모델 미리보기";im.loading="lazy";im.decoding="async";pic.append(im);if(a.previewType&&a.previewType!=="실제 모델 렌더"){const b=text("span",a.previewType,"preview-type");pic.append(b)}if(a.animation>0)pic.append(text("span","애니메이션","badge"));e.append(pic);
 const body=text("div","","body"),meta=text("div","","meta");meta.append(text("span",a.source+" · "+a.category),text("span",a.id));body.append(meta,text("h3",a.name),text("p",a.description||a.subcategory,"desc"));
 const spec=text("div","","spec");spec.append(text("span",(a.source==="Tripo Max"?"GLB":"BLEND + GLB")+" · "+fmt(a.triangles)+" tris"),text("span",mb(a.downloadBytes||a.bytes)));body.append(spec);const link=text("a","ZIP 다운로드","download");
 if(a.download){link.href=a.download;link.setAttribute("aria-label",a.name+" ZIP 다운로드")}else{link.setAttribute("aria-disabled","true");link.textContent="배포 검토 중"}
 body.append(link);e.append(body);return e;
}
function render(){
 const res=filterAssets(assets,{q:$("query").value,source:$("source").value,group:$("group").value,category:$("category").value,sort:$("sort").value,anim:$("anim").checked});
 const totalPages=Math.max(1,Math.ceil(res.length/PAGE));state.page=Math.max(1,Math.min(state.page,totalPages));$("grid").replaceChildren(...res.slice((state.page-1)*PAGE,state.page*PAGE).map(card));$("empty").hidden=!!res.length;$("result").textContent=fmt(res.length)+"개 에셋 · "+state.page+"/"+totalPages+" 페이지";$("clear").hidden=!$("query").value;const pages=$("pages");pages.replaceChildren();if(totalPages>1){const button=(label,page,disabled=false,current=false)=>{const b=text("button",label);b.disabled=disabled;if(current)b.setAttribute("aria-current","page");b.onclick=()=>{state.page=page;render();$("cat-title").scrollIntoView({behavior:"smooth",block:"start"})};return b};pages.append(button("이전",state.page-1,state.page===1));let start=Math.max(1,state.page-2),end=Math.min(totalPages,start+4);start=Math.max(1,end-4);if(start>1)pages.append(button("1",1));for(let p=start;p<=end;p++)pages.append(button(String(p),p,false,p===state.page));if(end<totalPages)pages.append(button(String(totalPages),totalPages));pages.append(button("다음",state.page+1,state.page===totalPages))}}
function reset(){["query","source","group","category"].forEach(id=>$(id).value="");$("sort").value="id";$("anim").checked=false;state.page=1;render()}
if(typeof document!=="undefined") {
 $("total").textContent=fmt(assets.length);$("categories").textContent=new Set(assets.map(a=>a.group)).size;$("animated").textContent=fmt(assets.filter(a=>a.animation>0).length);$("license").textContent="";const lic=text("a",config.licenseLabel||"공개 배포 준비 중");if(config.licenseUrl){lic.href=config.licenseUrl;lic.rel="license noopener";lic.target="_blank"}$("license").append(lic);
 options("source",assets.map(a=>a.source));options("group",assets.map(a=>a.group));options("category",assets.map(a=>a.category));
 for(const id of ["query","source","group","category","sort","anim"])$(id).addEventListener(id==="query"?"input":"change",()=>{state.page=1;render()});
 $("reset").onclick=reset;$("empty-reset").onclick=reset;$("clear").onclick=()=>{$("query").value="";state.page=1;render();$("query").focus()};render()
}
