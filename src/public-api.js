// Same-origin public API only; never bypass Access or fall back to another host.
export async function publicJSON(path,{signal,ar=false}={}){
 const tr=(fr,a)=>ar?a:fr;
 const response=await fetch(path,{signal,cache:'no-store',headers:{Accept:'application/json'}});
 if(!/application\/json/i.test(response.headers.get('content-type')||'')){
  throw new Error(response.status===404
   ? tr('Service de rendez-vous indisponible sur cette adresse. Appelez le cabinet.','خدمة المواعيد غير متاحة على هذا العنوان. يُرجى الاتصال بالعيادة.')
   : tr('Le service ne répond pas correctement. Réessayez ou appelez le cabinet.','الخدمة لا تستجيب بشكل صحيح. أعيدوا المحاولة أو اتصلوا بالعيادة.'));
 }
 const data=await response.json();
 if(!response.ok)throw new Error(ar?'تعذر تحميل الخدمة. يُرجى الاتصال بالعيادة.':(data.error||'Service indisponible. Appelez le cabinet.'));
 return data;
}
