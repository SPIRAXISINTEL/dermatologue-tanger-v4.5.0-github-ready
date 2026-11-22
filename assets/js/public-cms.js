(() => {
  const safe = (s) => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const root = document.querySelector("[data-cms-list]");
  if (!root) return;
  const type = root.dataset.cmsList;
  const endpoint = type === "videos" ? "/api/public/videos" : "/api/public/articles";
  fetch(endpoint).then(r => { if (!r.ok) throw new Error("Unavailable"); return r.json(); }).then(({items=[]}) => {
    if (!items.length) { root.innerHTML = `<p class="muted">${type === "videos" ? "Les premières vidéos pédagogiques seront publiées prochainement." : "Les nouveaux articles validés seront publiés ici."}</p>`; return; }
    root.innerHTML = items.map(item => type === "videos"
      ? `<a class="post" href="/videos/${encodeURIComponent(item.slug)}/"><div class="thumb video-thumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(item.youtube_id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"></div><div class="body"><span class="cat">${safe(item.category)}</span><h3>${safe(item.title)}</h3><p>${safe(item.description)}</p><span class="read">Voir la vidéo →</span></div></a>`
      : `<a class="post" href="/articles/${encodeURIComponent(item.slug)}/"><div class="thumb">${safe(item.category)}</div><div class="body"><span class="cat">${safe(item.category)}</span><h3>${safe(item.title)}</h3><p>${safe(item.excerpt)}</p><span class="read">Lire l’article →</span></div></a>`).join("");
  }).catch(() => { root.innerHTML = '<p class="muted">Ce contenu sera bientôt disponible.</p>'; });
})();
