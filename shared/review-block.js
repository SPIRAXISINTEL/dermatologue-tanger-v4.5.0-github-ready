// shared/review-block.js — v1.0
export function reviewBlock({
  lang = "fr",
  reviewDate = "2026-12-17",
  author,
  sources
}) {
  const isAr = lang === "ar";
  const L = isAr
    ? { by: "بقلم", rev: "مراجعة طبية بتاريخ", src: "المصادر",
        note: "هذه المعلومات لا تعوض التشخيص أو الاستشارة الطبية." }
    : { by: "Rédigé par", rev: "Révisé médicalement le", src: "Sources",
        note: "Ces informations ne remplacent pas un diagnostic ni une consultation médicale." };

  const a = author || (isAr ? "د. ياسر الشعيبي، طبيب جلدية" : "Dr Yassir Chaibi, dermatologue");
  const srcList = sources || [
    { name: "HAS – Haute Autorité de Santé", url: "https://www.has-sante.fr/" },
    { name: "EADV – European Academy of Dermatology", url: "https://www.eadv.org/" },
    { name: "DermNet NZ", url: "https://dermnetnz.org/" }
  ];

  const dateStr = new Date(reviewDate).toLocaleDateString(
    isAr ? "ar-MA" : "fr-MA",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const srcHtml = srcList
    .map(s => `<li><a href="${s.url}" target="_blank" rel="noopener nofollow">${s.name}</a></li>`)
    .join("");

  return `
<aside class="review-block"${isAr ? ' dir="rtl" lang="ar"' : ''} aria-label="${L.rev}">
  <p><strong>${L.by} :</strong> ${a}</p>
  <p><strong>${L.rev} :</strong> <time datetime="${reviewDate}">${dateStr}</time></p>
  <p><strong>${L.src} :</strong></p>
  <ul class="review-sources">${srcHtml}</ul>
  <p class="review-note"><em>${L.note}</em></p>
</aside>`.trim();
}
