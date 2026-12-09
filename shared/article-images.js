// The same fingerprinted illustration assets used by the home page; no duplicate images.
import {guide0,guide1,guide2,guide3,guide4,guide5} from '../src/image-assets.js';
export const articleImages={
 'acne-adulte':guide0,'chute-de-cheveux':guide1,'taches-pigmentaires':guide2,
 'protection-solaire':guide3,'cicatrices-acne':guide4,'preparer-rendez-vous-dermatologue':guide5
};
export const imageForPath=p=>articleImages[String(p).split('/').filter(Boolean).pop()];
