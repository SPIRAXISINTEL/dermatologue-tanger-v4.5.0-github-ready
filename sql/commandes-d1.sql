-- Demandes en attente
SELECT substr(id,1,8) ref,name,phone,preferred_date,preferred_time FROM appointments WHERE status='pending' ORDER BY preferred_date,preferred_time;
-- Rendez-vous confirmés à venir (heures en UTC)
SELECT name,phone,confirmed_at FROM appointments WHERE status='confirmed' AND unixepoch(confirmed_at)>=unixepoch('now') ORDER BY confirmed_at;
-- Nombre par statut
SELECT status,COUNT(*) total FROM appointments GROUP BY status;
-- 10 dernières réservations reçues
SELECT created_at,name,status FROM appointments ORDER BY created_at DESC LIMIT 10;
