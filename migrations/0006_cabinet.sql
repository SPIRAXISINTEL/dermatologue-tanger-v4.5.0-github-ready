-- Additive : nouveau tableau de bord /admin/. Appliquer APRES 0005. Aucune table existante modifiée.
CREATE TABLE cabinet_beneficiaries (
 patient_id TEXT PRIMARY KEY REFERENCES clinical_patients(id) ON DELETE RESTRICT,
 holder_id TEXT NOT NULL REFERENCES clinical_patients(id) ON DELETE RESTRICT,
 lien TEXT NOT NULL CHECK(lien IN ('SOI','CONJOINT','ENFANT')),
 immat TEXT NOT NULL DEFAULT '' CHECK(immat='' OR (length(immat)=9 AND immat NOT GLOB '*[^0-9]*')),
 allergies TEXT NOT NULL DEFAULT '', antecedents TEXT NOT NULL DEFAULT '',
 CHECK((lien='SOI')=(patient_id=holder_id))
);
CREATE UNIQUE INDEX cabinet_immat ON cabinet_beneficiaries(immat) WHERE immat<>'';
CREATE TABLE cabinet_consultations (
 id TEXT PRIMARY KEY, patient_id TEXT NOT NULL REFERENCES clinical_patients(id) ON DELETE RESTRICT,
 care_date TEXT NOT NULL, sujet TEXT NOT NULL, motif TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '',
 cim10 TEXT NOT NULL DEFAULT '', amount_centimes INTEGER NOT NULL DEFAULT 0 CHECK(amount_centimes>=0),
 prescriptions_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(prescriptions_json)),
 analyses_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(analyses_json)),
 version INTEGER NOT NULL DEFAULT 1 CHECK(version>0),
 created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX cabinet_consultations_patient ON cabinet_consultations(patient_id,care_date);
CREATE TABLE cabinet_dossiers (
 id TEXT PRIMARY KEY, number INTEGER NOT NULL UNIQUE,
 consultation_id TEXT NOT NULL UNIQUE REFERENCES cabinet_consultations(id) ON DELETE RESTRICT,
 status TEXT NOT NULL DEFAULT 'BROUILLON' CHECK(status IN ('BROUILLON','DEPOSE','EN_CONTROLE','REMBOURSE','REJETE')),
 r2_key TEXT, r2_sha256 TEXT, archived_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE cabinet_medications (id TEXT PRIMARY KEY, data_json TEXT NOT NULL CHECK(json_valid(data_json)), created_at TEXT NOT NULL);
CREATE TABLE cabinet_settings (key TEXT PRIMARY KEY, value INTEGER NOT NULL CHECK(value IN (0,1)));
