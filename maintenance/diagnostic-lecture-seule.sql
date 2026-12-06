-- A coller dans la console D1 de la base cible. Lecture seule.
SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name;
PRAGMA table_info(appointments);
PRAGMA table_info(clinical_patients);
PRAGMA table_info(clinical_consultations);
PRAGMA table_info(clinical_reference_catalog);
SELECT name, tbl_name FROM sqlite_schema WHERE type='trigger' ORDER BY name;
