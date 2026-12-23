let scheduled=false;
export function initFlowBackground(){
 if(typeof window==='undefined'||scheduled)return;scheduled=true;
 const start=()=>{const run=()=>import('./flow-background.js').then(m=>m.initFlowBackground()).catch(()=>{});if('requestIdleCallback'in window)window.requestIdleCallback(run,{timeout:3000});else setTimeout(run,1500);};
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
}
