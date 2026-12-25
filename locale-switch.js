(() => {
 const pages={en:"./", "zh-CN":"zh.html", ja:"ja.html"};
 const key="winter-letter-language-resume-v1";
 const lang=document.documentElement.lang;
 for(const select of document.querySelectorAll(".langSelect")){
   select.value=lang; select.addEventListener("change",()=>{
     if(select.value===lang)return;
     const b=window.winterBridge;
     try {
       if(b?.started){b.save();sessionStorage.setItem(key,JSON.stringify({resume:true,x:b.player.x,y:b.player.y}));}
       else sessionStorage.removeItem(key);
     } catch(e){}
     location.href=pages[select.value]||pages.en;
   });
 }
 try{
  const p=JSON.parse(sessionStorage.getItem(key)||"null");sessionStorage.removeItem(key);
  if(p?.resume && window.winterBridge){
    const b=window.winterBridge;document.getElementById("start").click();
    if(Number.isFinite(p.x)&&Number.isFinite(p.y)){b.player.x=p.x;b.player.y=p.y;}
  }
 }catch(e){}
})();
