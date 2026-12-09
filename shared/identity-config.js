// Coordinates explicitly supplied by the cabinet, not independently surveyed.
export const cabinetGeo={latitude:35.77872434473916,longitude:-5.809560229387601};
// Structured-data identity references only. Visible directory menu remains unchanged.
export const excludedIdentityHosts=new Set(['cioc-trade.com','cabdivin.com']);
export const keepIdentityURL=url=>{try{return !excludedIdentityHosts.has(new URL(url).hostname.replace(/^www\./,''));}catch{return false;}};
