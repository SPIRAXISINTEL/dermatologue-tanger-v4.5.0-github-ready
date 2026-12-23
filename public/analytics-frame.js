// Separate empty document: the Google tag does not inspect the appointment form DOM.
// No query strings, health-page paths, titles, form data or medical conversions are passed.
(()=>{
 const ID='G-294BWGM9W6',KEY='cabinet-analytics-consent-v1';
 let choice;try{choice=JSON.parse(localStorage.getItem(KEY));}catch{return;}
 if(!choice||choice.choice!=='accepted'||Date.now()-choice.at>=180*86400000||window.parent===window)return;
 window.dataLayer=[];window.gtag=function(){dataLayer.push(arguments);};
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);gtag('js',new Date());
 gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:'https://dermatologue-tanger.com/',page_referrer:'',page_title:'Cabinet du Dr Yassir Chaibi'});
 gtag('event','page_view',{send_to:ID,page_location:'https://dermatologue-tanger.com/',page_referrer:'',page_title:'Cabinet du Dr Yassir Chaibi'});
 const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s);
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='cabinet-analytics-revoke')return;window['ga-disable-'+ID]=true;window.dataLayer.length=0;s.remove();});
})();
