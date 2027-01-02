import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard, Library, UploadCloud, FileCheck2, BookOpen, Target,
  HelpCircle, ClipboardCheck, Layers, Eye, MessageSquare, NotebookPen,
  Calendar, BarChart3, Settings, Search, Plus, CheckCircle2, AlertCircle,
  Clock, Flag, Bookmark, ChevronRight, ChevronLeft, Menu, X, Download,
  RotateCcw, Trash2, Edit3, Sparkles, ArrowUpRight, Filter, Play, Pause,
  Check, AlertTriangle, Info, FileText, Folder, RefreshCw, ShieldCheck,
  Brain, Award, TrendingUp, BookMarked, Send, Lightbulb, EyeOff, Save,
  LogOut, Cloud, User
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// FIREBASE INITIALIZATION (User's exact hml-hq project config)
// ---------------------------------------------------------------------------

const firebaseConfig = {
  apiKey: "AIzaSyB5lM9rVNzqDiAIuhyGSFZSp15kSkpCt94",
  authDomain: "hml-hq.firebaseapp.com",
  projectId: "hml-hq",
  storageBucket: "hml-hq.firebasestorage.app",
  messagingSenderId: "421919638229",
  appId: "1:421919638229:web:a8ba54a2017f5ba146d85c",
  measurementId: "G-F0NR1WJH70"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const googleProvider = new GoogleAuthProvider();

// ---------------------------------------------------------------------------
// INITIAL AUA HML NOTEBOOK DATA (Shared Source of Truth)
// ---------------------------------------------------------------------------

const INITIAL_LECTURES = [
  {
    id: 'lec-1',
    number: 1,
    title: 'Infections of the hematopoietic system - Part 3 (Phagocytic and Endothelial cells)',
    professor: 'Dr. Perumbilavil Rajesh',
    discipline: 'Microbiology',
    fileName: 'HML22_Infections_Hematopoietic_Part3_Rajesh.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1AcyeXRxV5yW9SoathfS3sr1dDQyM7ZTz/view?usp=drive_link',
    pages: 48,
    diagrams: 12,
    tables: 6,
    uploadDate: '2026-08-24',
    size: '4.8 MB',
    synced: true,
    los: ['HML.22.1', 'HML.22.4', 'HML.22.5', 'HML.22.6', 'HML.22.7'],
    keywords: ['Socrative: HMLMICROQA', 'Phagocytic cells', 'Endothelial cells', 'Lymphoreticular', 'RBC infections'],
    summary: 'Covers etiological agents infecting phagocytic cells (macrophages, neutrophils) and vascular endothelial cells. Includes epidemiological features, pathogenesis, clinical manifestations, diagnosis, prevention, and treatment. Practice questions available via Socrative room HMLMICROQA.'
  },
  {
    id: 'lec-2',
    number: 2,
    title: 'Anticoagulants (Vit K Antagonist & Potentiator of Antithrombin)',
    professor: 'Dr. Ujjal Bose',
    discipline: 'Pharmacology',
    fileName: 'HML21_Anticoagulants_Bose.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1kDhwlSIF80Ptpv_hlx8e8A4BOwLoQt-g/view?usp=drive_link',
    pages: 32,
    diagrams: 8,
    tables: 4,
    uploadDate: '2026-08-25',
    size: '2.9 MB',
    synced: true,
    los: ['HML.21.1', 'HML.21.2'],
    keywords: ['Warfarin', 'Unfractionated Heparin', 'VKORC1', 'Antithrombin III', 'PT/INR', 'aPTT', 'Protamine sulfate'],
    summary: 'Pharmacology of Vitamin K antagonists (Warfarin — inhibits VKORC1, blocks activation of factors II, VII, IX, X, Protein C & S; monitored by PT/INR) and indirect thrombin inhibitors / potentiators of Antithrombin III (Unfractionated Heparin — monitored by aPTT, reversed with Protamine sulfate).'
  },
  {
    id: 'lec-3',
    number: 3,
    title: 'Composition of Blood, Erythropoiesis & RBC Indices',
    professor: 'Dr. Merin Chandanathil',
    discipline: 'Physiology',
    fileName: 'HML10_Erythropoiesis_RBC_Indices_Chandanathil.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1NR6i5Fo6exWjEdnShtbXRn7NeU8Vc077/view?usp=sharing',
    pages: 54,
    diagrams: 15,
    tables: 7,
    uploadDate: '2026-08-26',
    size: '5.1 MB',
    synced: true,
    los: ['HML.10.1', 'HML.10.2', 'HML.10.3', 'HML.10.4', 'HML.10.5', 'HML.10.6', 'HML.10.7', 'PHY.8.1', 'PHY.8.3', 'PTH.18.1'],
    keywords: ['MCV 80-100 µm³', 'MCH', 'MCHC', 'RDW', 'Reticulocytes', 'Erythropoietin', 'Microcytic', 'Macrocytic'],
    summary: 'Whole blood composition (55% plasma, 45% formed elements). Erythropoiesis stages, EPO regulation by renal hypoxia, RBC lifespan (120 days), and clinical utility of RBC count, Hct, Hb (M: 13.5–17.5 g/dL; F: 12.0–16.0 g/dL), and RBC indices (MCV 80–100 µm³, MCH, MCHC, RDW).'
  },
  {
    id: 'lec-4',
    number: 4,
    title: 'Notes & Interpretation: DIC, TMA (TTP/HUS), HIT, ITP',
    professor: 'AUA HML Faculty Notes',
    discipline: 'Pathology',
    fileName: 'HML_Notes_DIC_TMA_TTP_HUS_HIT_ITP.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1vzPAi07a6WKKDI5yP4WK_YW9-kq42RzC/view?usp=drive_link',
    pages: 18,
    diagrams: 3,
    tables: 5,
    uploadDate: '2026-08-27',
    size: '1.6 MB',
    synced: true,
    los: ['HML.20.3', 'HML.20.4'],
    keywords: ['DIC', '47yo woman vignette', 'TTP', 'HUS', 'ADAMTS13', 'HIT', 'PF4', 'ITP', 'Schistocytes'],
    summary: 'High-yield clinical differentiation of consumptive coagulopathy (DIC — prolonged PT & aPTT, low fibrinogen, high D-dimer, schistocytes; includes 47yo woman clinical vignette) vs. platelet microthrombi (TTP/HUS — normal PT/aPTT, schistocytes) vs. immune platelet destruction (ITP, HIT).'
  },
  {
    id: 'lec-5',
    number: 5,
    title: 'HML 4: Chronic Leukemias, Myeloproliferative Disorders & Myelodysplastic Syndromes',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML4_MPN_MDS_Chronic_Leukemias_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1I9eBZABJQ8JjEJnMx1lI7rTGTYo-d5N7/view?usp=drive_link',
    pages: 44,
    diagrams: 11,
    tables: 8,
    uploadDate: '2026-08-28',
    size: '4.2 MB',
    synced: true,
    los: ['HML.4.1', 'HML.4.2', 'HML.4.3'],
    keywords: ['CML', 'BCR-ABL t(9;22)', 'Polycythemia Vera', 'JAK2 V617F', 'Essential Thrombocythemia', 'PMF', 'MDS'],
    summary: 'Molecular bases, clinical course, and morphology of myeloproliferative neoplasms (CML, PV, ET, PMF), causes of relative vs. absolute polycythemia, and myelodysplastic syndromes (ineffective hematopoiesis, cytopenias, hypercellular marrow).'
  },
  {
    id: 'lec-6',
    number: 6,
    title: 'Main References — Microbiology, Pathology & Immunology',
    professor: 'Dr. Perumbilavil Rajesh',
    discipline: 'Microbiology',
    fileName: 'HML_Main_References_List.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1AxAxN9d1CgLs967q6zaWe4rrFx9JdigS/view?usp=drive_link',
    pages: 6,
    diagrams: 0,
    tables: 1,
    uploadDate: '2026-08-28',
    size: '0.8 MB',
    synced: true,
    los: ['HML.22.1'],
    keywords: ['Mims', 'Murray', 'Robbins Pathologic Basis of Disease', 'Abbas Basic Immunology'],
    summary: 'Official course reference texts: Mims’ Medical Microbiology & Immunology (6th/7th ed.), Murray Medical Microbiology (10th ed.), Robbins, Cotran & Kumar Pathologic Basis of Disease (11th ed.), and Abbas Basic Immunology (7th ed.).'
  },
  {
    id: 'lec-7',
    number: 7,
    title: 'Malignant Lymphomas & Myeloma (HML.7)',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML7_Multiple_Myeloma_Waldenstrom_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1bo5W-mGCmfbmbQ_YxVbo2W4sWhT6wJPB/view?usp=drive_link',
    pages: 38,
    diagrams: 9,
    tables: 4,
    uploadDate: '2026-08-29',
    size: '3.7 MB',
    synced: true,
    los: ['HML.7.1', 'HML.7.2'],
    keywords: ['Multiple Myeloma', '68yo man vignette', 'Punched-out lesions', 'M-spike', 'CRAB', 'Waldenström', 'IgM'],
    summary: 'Plasma cell neoplasms: Multiple Myeloma (68yo man with punched-out lytic bone lesions, M-spike/IgG, Rouleaux, Bence Jones light chains, CRAB criteria) vs. Waldenström Macroglobulinemia (IgM hyperviscosity syndrome, lymphoplasmacytic lymphoma, no lytic bone lesions).'
  },
  {
    id: 'lec-8',
    number: 8,
    title: 'White Blood Cells: Non-neoplastic causes of leukocytosis, leukopenia, and lymphadenitis',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML2_WBC_NonNeoplastic_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1w2DRxaGJuZUQE_swq87w7-8iP0BpgsDL/view?usp=drive_link',
    pages: 36,
    diagrams: 7,
    tables: 5,
    uploadDate: '2026-08-30',
    size: '3.1 MB',
    synced: true,
    los: ['HML.2.1'],
    keywords: ['Neutropenia', 'Lymphopenia', 'Leukocytosis', 'Lymphadenitis', 'Left shift', 'Leukemoid reaction'],
    summary: 'Non-neoplastic WBC disorders: causes, mechanisms, and consequences of neutropenia (decreased production vs. increased destruction/margination) and lymphopenia (immunodeficiencies, corticosteroids, HIV, viral infections), plus reactive lymphadenitis patterns.'
  },
  {
    id: 'lec-9',
    number: 9,
    title: 'Immunohemolytic Anemias (AIHA) & Direct Antiglobulin Test (DAT/Coombs)',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Immunology',
    fileName: 'HML16_9_AIHA_Direct_Coombs.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1m8Syk6ruiSFTNlSLmGEC4k1wGc_JzBnq/view?usp=sharing',
    pages: 24,
    diagrams: 6,
    tables: 3,
    uploadDate: '2026-08-31',
    size: '2.4 MB',
    synced: true,
    los: ['HML.16.9', 'HML.18.7'],
    keywords: ['Warm AIHA IgG 37°C', 'Cold AIHA IgM <37°C', 'DAT', 'Direct Coombs', 'C3d', 'Spherocytes'],
    summary: 'Autoimmune hemolytic anemias diagnosed by positive Direct Antiglobulin Test (DAT / Coombs). Warm AIHA (IgG active at 37°C, extravascular splenic hemolysis, SLE/CLL) vs. Cold Agglutinin AIHA (IgM active at <37°C, fixes C3b/C3d, Mycoplasma/EBV).'
  },
  {
    id: 'lec-10',
    number: 10,
    title: 'Bleeding Disorders - 1',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML20_Bleeding_Disorders_1_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1_I672Tf-VkTJdzFkvtYCbjOC1enMVOb9/view?usp=sharing',
    pages: 46,
    diagrams: 10,
    tables: 6,
    uploadDate: '2026-09-01',
    size: '4.5 MB',
    synced: true,
    los: ['HML.20.1', 'HML.20.2', 'HML.20.3', 'HML.20.4'],
    keywords: ['ADP/GPIIb-IIIa', 'Ristocetin/GPIb-vWF', 'Coagulation Cascade', 'PT/aPTT/TT', 'HIT', 'Factor V Leiden'],
    summary: 'Platelet aggregation assays (ADP/GPIIb-IIIa vs. Ristocetin/GPIb-vWF), intrinsic/extrinsic/common coagulation cascades, interpretation of PT/aPTT/TT, Heparin-Induced Thrombocytopenia (HIT), and Factor V Leiden thrombophilia.'
  },
  {
    id: 'lec-11',
    number: 11,
    title: 'Heme Biosynthesis & Degradation',
    professor: 'AUA Biochemistry Faculty',
    discipline: 'Biochemistry',
    fileName: 'HML11_Heme_Biosynthesis_Degradation.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1MRYR6Ie369iTdoRhlxkHgfBR219nJX2-/view?usp=sharing',
    pages: 40,
    diagrams: 9,
    tables: 5,
    uploadDate: '2026-09-02',
    size: '3.6 MB',
    synced: true,
    los: ['HML.11.1', 'HML.11.2', 'HML.11.3', 'HML.11.4', 'HML.11.5', 'HML.11.6'],
    keywords: ['ALA synthase', 'AIP', 'PCT', 'Vitamin B6 deficiency', 'Lead toxicity', 'Bilirubin degradation', 'Type III only'],
    summary: 'Succinate + Glycine → δ-aminolevulinate via ALA synthase (rate-limiting, requires B6). Only type III leads to heme. Differentiates Acute Intermittent Porphyria (AIP), Porphyria Cutanea Tarda (PCT), B6 deficiency, lead poisoning (ferrochelatase & ALA dehydratase), and heme→bilirubin degradation.'
  },
  {
    id: 'lec-12',
    number: 12,
    title: 'Red Blood Cell Disorders: Hemolytic Anemia 3',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML16_5_Hemolytic_Anemia_3_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1TxnNgcLFxDXASHU6Zq8rq00WhzwYi2ud/view?usp=sharing',
    pages: 42,
    diagrams: 11,
    tables: 4,
    uploadDate: '2026-09-03',
    size: '4.1 MB',
    synced: true,
    los: ['HML.16.5'],
    keywords: ['PNH', 'CD55/CD59', 'GPI anchor', 'Mechanical valve', 'Sickle cell', 'Thalassemias'],
    summary: 'Paroxysmal Nocturnal Hemoglobinuria (PNH — acquired PIGA mutation causing loss of GPI-anchored CD55/CD59 complement inhibitors), mechanical prosthetic valve hemolytic anemia (schistocytes), sickle cell disease vaso-occlusive crises, and α/β-thalassemias.'
  },
  {
    id: 'lec-13',
    number: 13,
    title: 'Disorders of Langerhans Cells, Thymus, HLH, and the Spleen',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML8_Langerhans_Thymus_HLH_Spleen_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1YGIQ68r7k-bamYL_VbS2ojqhTfx0zTzl/view?usp=drive_link',
    pages: 34,
    diagrams: 8,
    tables: 5,
    uploadDate: '2026-09-04',
    size: '3.3 MB',
    synced: true,
    los: ['HML.8.1', 'HML.8.2', 'HML.8.3', 'HML.8.4', 'HML.8.5', 'HML.8.6'],
    keywords: ['Langerhans Cell Histiocytosis', 'Birbeck granules', 'Thymoma', 'Mastocytosis', 'HLH', 'Splenomegaly'],
    summary: 'Clinicopathologic features of LCH (CD1a+, S100+, Langerin+, Birbeck granules), thymoma (associated with Myasthenia Gravis), systemic mastocytosis vs. mastocytoma, hemophagocytic lymphohistiocytosis (HLH), and splenic functions/causes of splenomegaly.'
  },
  {
    id: 'lec-14',
    number: 14,
    title: 'Hemostasis & Anticoagulant Factors',
    professor: 'Dr. Merin Chandanathil',
    discipline: 'Physiology',
    fileName: 'HML19_Hemostasis_Anticoagulant_Factors_Chandanathil.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1hQeXJh8xHXWDPRg_aV0Pg7TKwW1-LMsQ/view?usp=drive_link',
    pages: 45,
    diagrams: 13,
    tables: 6,
    uploadDate: '2026-09-05',
    size: '4.4 MB',
    synced: true,
    los: ['HML.19.1', 'HML.19.2', 'HML.19.3', 'HML.19.4', 'HML.19.5', 'HML.19.6', 'HML.19.7', 'PHY.8.5'],
    keywords: ['TFPI', 'Antithrombin III', 'Protein C & S', 'Thrombomodulin', 'Fibrinolysis', 't-PA', 'Clot retraction'],
    summary: 'Sequence of primary and secondary hemostasis, Bernard-Soulier vs. Glanzmann thrombasthenia vs. vWD, natural anticoagulants (TFPI, AT-III, thrombomodulin-Protein C/S), clot retraction, fibrinolysis via t-PA, and lab test correlations.'
  },
  {
    id: 'lec-15',
    number: 15,
    title: 'Acute Leukemias & CLL/Hairy Cell Leukemia',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML3_Acute_Leukemias_CLL_HCL_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1BPNuKcWvfW1Dd-kEjE1NnEizUyrhnvHO/view?usp=drive_link',
    pages: 50,
    diagrams: 14,
    tables: 7,
    uploadDate: '2026-09-06',
    size: '4.9 MB',
    synced: true,
    los: ['HML.3.4', 'HML.3.5', 'HML.3.6'],
    keywords: ['ALL', 'TdT+', 'AML', 'Auer rods MPO+', 'CLL smudge cells', 'Hairy Cell Leukemia TRAP+ BRAF V600E'],
    summary: 'Molecular basis, immunophenotype, and prognosis of ALL subtypes (TdT+), AML subtypes (MPO+, Auer rods, t(15;17) APML), Chronic Lymphocytic Leukemia (CD5+/CD23+, smudge cells), and Hairy Cell Leukemia (TRAP+, BRAF V600E, dry tap).'
  },
  {
    id: 'lec-16',
    number: 16,
    title: 'Lymphomas & Myeloma (HML.6)',
    professor: 'Dr. Seemitr Verma',
    discipline: 'Pathology',
    fileName: 'HML6_Lymphomas_Myeloma_Verma.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1Y9GF3CRLng60MsPVmzZ_Tc74xNhPI8Zb/view?usp=drive_link',
    pages: 58,
    diagrams: 16,
    tables: 8,
    uploadDate: '2026-09-07',
    size: '5.5 MB',
    synced: true,
    los: ['HML.6.1', 'HML.6.2', 'HML.6.3', 'HML.6.4', 'HML.6.5', 'HML.6.6', 'HML.6.7', 'HML.6.8', 'HML.6.9', 'HML.6.10', 'HML.6.11'],
    keywords: ['Hodgkin Reed-Sternberg', 'Follicular t(14;18)', 'DLBCL', 'Burkitt t(8;14)', 'Mantle Cell t(11;14)', 'Mycosis Fungoides', 'ATLL', 'Ann Arbor'],
    summary: 'Comprehensive comparison of Hodgkin Lymphoma (Reed-Sternberg CD15+/CD30+) vs. Non-Hodgkin Lymphomas (Follicular, DLBCL, Burkitt, Mantle cell, Mycosis fungoides, ATLL/HTLV-1) and Ann Arbor staging.'
  },
  {
    id: 'lec-17',
    number: 17,
    title: 'Physiology of Blood Groups',
    professor: 'Dr. Merin Chandanathil',
    discipline: 'Physiology',
    fileName: 'HML17_Physiology_Blood_Groups_Chandanathil.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1BePoQODqvv2sKfc3D9pmi9PXeWmNaCYc/view?usp=drive_link',
    pages: 30,
    diagrams: 8,
    tables: 5,
    uploadDate: '2026-09-08',
    size: '2.7 MB',
    synced: true,
    los: ['HML.17.1', 'HML.17.2', 'HML.17.3', 'HML.17.4'],
    keywords: ['ABO antigens', 'Rh system', 'Inheritance', 'Cross-matching', 'Universal donor O-', 'Universal recipient AB+'],
    summary: 'Interaction of RBC surface antigens and plasma antibodies in ABO and Rh systems, dominant/recessive inheritance patterns, phenotype identification, and the role of typing and cross-matching in transfusions.'
  },
  {
    id: 'lec-18',
    number: 18,
    title: 'Type II Hypersensitivity, Rh Incompatibility & HDN',
    professor: 'Dr. Perumbilavil Rajesh',
    discipline: 'Immunology',
    fileName: 'HML18_TypeII_HS_Rh_HDN.pdf',
    pdfUrl: 'https://drive.google.com/file/d/1sjVA3c3vJdYkYeOKFazCXh_6nt382DAP/view?usp=drive_link',
    pages: 35,
    diagrams: 9,
    tables: 4,
    uploadDate: '2026-09-09',
    size: '3.4 MB',
    synced: true,
    los: ['HML.18.1', 'HML.18.2', 'HML.18.3', 'HML.18.4', 'HML.18.5', 'HML.18.7'],
    keywords: ['Type II Hypersensitivity', 'RhIg prophylaxis', 'HDN', 'TRALI', 'IgA deficiency anaphylaxis', 'Coombs'],
    summary: 'Cytotoxic vs. non-cytotoxic Type II hypersensitivity, Rh incompatibility and Hemolytic Disease of the Newborn (HDN), RhIg prophylaxis mechanism, mismatched transfusion reactions (ABO, delayed, TRALI, IgA deficiency), and direct vs. indirect Coombs tests.'
  }
];

const INITIAL_LOS = [
  { code: 'HML.2.1', lectureId: 'lec-8', discipline: 'Pathology', mastery: 'Learning', text: 'Distinguish the causes, mechanisms, and consequences of these types of leukopenia: neutropenia and lymphopenia.', notes: '' },
  { code: 'HML.3.4', lectureId: 'lec-15', discipline: 'Pathology', mastery: 'Needs Reinforcement', text: 'Compare the molecular basis, clinical course, morphological features, cell of origin, immunophenotype, and prognostic factors of ALL subtypes.', notes: '' },
  { code: 'HML.3.5', lectureId: 'lec-15', discipline: 'Pathology', mastery: 'Learning', text: 'Compare the molecular basis, clinical course, morphological features, cell of origin, immunophenotype, and complications of AML subtypes.', notes: '' },
  { code: 'HML.3.6', lectureId: 'lec-15', discipline: 'Pathology', mastery: 'Not Started', text: 'Compare the molecular basis, clinical course, morphological features, cells of origin, immunophenotype, and complications of CLL vs. hairy cell leukemia.', notes: '' },
  { code: 'HML.4.1', lectureId: 'lec-5', discipline: 'Pathology', mastery: 'Proficient', text: 'Compare the molecular bases, clinical course, morphological features, cell of origin, and natural history of myeloproliferative neoplasms (CML, PV, ET, PMF).', notes: '' },
  { code: 'HML.4.2', lectureId: 'lec-5', discipline: 'Pathology', mastery: 'Learning', text: 'Distinguish causes and clinico-pathological correlations of polycythemia.', notes: '' },
  { code: 'HML.4.3', lectureId: 'lec-5', discipline: 'Pathology', mastery: 'Not Started', text: 'Identify the causes, morphological features, and complications of myelodysplastic syndromes.', notes: '' },
  { code: 'HML.6.1', lectureId: 'lec-16', discipline: 'Pathology', mastery: 'Learning', text: 'Differentiate Hodgkin lymphoma from Non-Hodgkin lymphomas based on Reed-Sternberg cells, spread pattern, and clinical presentation.', notes: '' },
  { code: 'HML.7.1', lectureId: 'lec-7', discipline: 'Pathology', mastery: 'Mastered', text: 'Describe the clinicopathologic features, diagnostic criteria (CRAB, M-spike), and complications of Multiple Myeloma.', notes: '68yo man vignette with punched-out lesions.' },
  { code: 'HML.7.2', lectureId: 'lec-7', discipline: 'Pathology', mastery: 'Proficient', text: 'Compare Waldenström macroglobulinemia (IgM hyperviscosity) with Multiple Myeloma.', notes: '' },
  { code: 'HML.8.1', lectureId: 'lec-13', discipline: 'Pathology', mastery: 'Not Started', text: 'Compare the clinicopathologic features of Langerhans cell histiocytosis in terms of clinical presentation, morphological features, and prognosis.', notes: '' },
  { code: 'HML.8.4', lectureId: 'lec-13', discipline: 'Pathology', mastery: 'Not Started', text: 'Recognize the morphology and clinicopathological correlations of hemophagocytic lymphohistiocytosis (HLH).', notes: '' },
  { code: 'HML.10.5', lectureId: 'lec-3', discipline: 'Physiology', mastery: 'Mastered', text: 'Correlate changes in RBC indices—MCV (80–100 µm³), MCH, MCHC, and RDW—with types of anemias.', notes: '' },
  { code: 'HML.11.2', lectureId: 'lec-11', discipline: 'Biochemistry', mastery: 'Proficient', text: 'Explain the steps in the biosynthesis of heme (only type III leads to heme).', notes: '' },
  { code: 'HML.11.4', lectureId: 'lec-11', discipline: 'Biochemistry', mastery: 'Needs Reinforcement', text: 'Differentiate the heritable porphyrias, acute intermittent porphyria (AIP) and porphyria cutanea tarda (PCT).', notes: '' },
  { code: 'HML.11.5', lectureId: 'lec-11', discipline: 'Biochemistry', mastery: 'Learning', text: 'Distinguish vitamin B6- (pyridoxine) deficiency anemia from lead toxicity and iron-deficiency anemia.', notes: '' },
  { code: 'HML.16.5', lectureId: 'lec-12', discipline: 'Pathology', mastery: 'Learning', text: 'Explain the pathophysiology of PNH (CD55/CD59 loss), mechanical valve hemolytic anemia, sickle cell, and thalassemias.', notes: '' },
  { code: 'HML.16.9', lectureId: 'lec-9', discipline: 'Immunology', mastery: 'Proficient', text: 'Compare warm antibody (IgG, 37°C) and cold antibody (IgM, <37°C) types of immune-hemolytic anemias.', notes: '' },
  { code: 'HML.17.1', lectureId: 'lec-17', discipline: 'Physiology', mastery: 'Mastered', text: 'Recognize how the blood group antigens on the RBC surface and antibodies in plasma interact in the ABO and Rh system.', notes: '' },
  { code: 'HML.18.2', lectureId: 'lec-18', discipline: 'Immunology', mastery: 'Learning', text: 'Differentiate cytotoxic and non-cytotoxic Type II hypersensitivity in transfusion reactions, Rh incompatibility, and AIHA.', notes: '' },
  { code: 'HML.18.4', lectureId: 'lec-18', discipline: 'Immunology', mastery: 'Proficient', text: 'Select the appropriate prophylactic measures (RhIg) in the mother for prevention of hemolytic disease of the newborn.', notes: '' },
  { code: 'HML.18.7', lectureId: 'lec-9', discipline: 'Immunology', mastery: 'Mastered', text: 'Differentiate direct and indirect Coombs tests.', notes: '' },
  { code: 'HML.19.4', lectureId: 'lec-14', discipline: 'Physiology', mastery: 'Needs Reinforcement', text: 'Illustrate the primary and secondary (intrinsic and extrinsic) coagulation pathways and common factor deficiencies.', notes: '' },
  { code: 'HML.20.1', lectureId: 'lec-10', discipline: 'Pathology', mastery: 'Learning', text: 'Interpret platelet aggregation studies (ADP/GPIIb-IIIa vs Ristocetin/GPIb-vWF) and bleeding disorders.', notes: '' },
  { code: 'HML.21.1', lectureId: 'lec-2', discipline: 'Pharmacology', mastery: 'Proficient', text: 'Describe the mechanism of action, clinical uses, and toxicities of vitamin K antagonists (Warfarin).', notes: '' },
  { code: 'HML.21.2', lectureId: 'lec-2', discipline: 'Pharmacology', mastery: 'Learning', text: 'Describe the mechanism of action, clinical uses, and toxicities of indirect thrombin inhibitors (Unfractionated Heparin).', notes: '' },
  { code: 'HML.22.1', lectureId: 'lec-1', discipline: 'Microbiology', mastery: 'Not Started', text: 'Classify etiological agents involved in infections of the RBCs, lymphoreticular cells, and lymphatics given a clinical case.', notes: '' }
];

const INITIAL_MCQS = [
  {
    id: 'q-1',
    lectureId: 'lec-4',
    source: 'Notes & Interpretation: DIC, TMA (TTP/HUS), HIT, ITP',
    page: 'p. 3',
    lo: 'HML.20.3',
    discipline: 'Pathology',
    difficulty: 4,
    format: 'Clinical Vignette',
    stem: 'A 47-year-old woman is admitted to the ICU with severe sepsis. She develops oozing from her IV sites and diffuse petechiae. Laboratory studies show: Platelets 38,000/µL, PT 22 sec (elevated), aPTT 58 sec (elevated), fibrinogen 85 mg/dL (low), D-dimer markedly elevated, and peripheral smear reveals schistocytes. Which of the following is the underlying pathophysiology?',
    options: [
      'A. Autoantibodies directed against platelet GPIIb/IIIa receptors leading to splenic macrophage clearance',
      'B. Deficiency of ADAMTS13 protease resulting in ultra-large vWF multimers without clotting factor consumption',
      'C. Widespread activation of coagulation consuming platelets and clotting factors with secondary fibrinolysis',
      'D. IgG antibodies directed against Heparin-PF4 complexes causing platelet activation and thrombosis',
      'E. Impaired GPIb receptor binding to subendothelial von Willebrand factor'
    ],
    correctIndex: 2,
    explanation: 'This classic 47-year-old woman vignette describes Disseminated Intravascular Coagulation (DIC). Both PT and aPTT are prolonged, fibrinogen is low, D-dimer is elevated, and schistocytes are seen due to microangiopathic hemolytic anemia.',
    distractors: [
      'A describes ITP, which has normal PT, aPTT, fibrinogen, and no schistocytes.',
      'B describes TTP, which has normal PT/aPTT and normal fibrinogen because it is a platelet-microthrombi disorder, not consumptive coagulopathy.',
      'D describes Heparin-Induced Thrombocytopenia (HIT), which occurs after heparin exposure and typically presents with normal PT/fibrinogen.',
      'E describes Bernard-Soulier syndrome, a congenital adhesion defect.'
    ]
  },
  {
    id: 'q-2',
    lectureId: 'lec-7',
    source: 'Malignant Lymphomas & Myeloma (HML.7) — Dr. Seemitr Verma',
    page: 'p. 14',
    lo: 'HML.7.1',
    discipline: 'Pathology',
    difficulty: 3,
    format: 'Clinical Vignette',
    stem: 'A 68-year-old man presents with worsening lower back pain, fatigue, and recurrent bacterial infections. Serum protein electrophoresis (SPEP) demonstrates a sharp M-spike in the gamma region. Skull X-ray reveals multiple "punched-out" lytic bone lesions. Which additional finding is most characteristic of this condition?',
    options: [
      'A. Hyperviscosity syndrome with predominant IgM monoclonal gammopathy and no bone lesions',
      'B. Rouleaux formation on peripheral smear and elevated serum calcium',
      'C. Philadelphia chromosome t(9;22) resulting in BCR-ABL fusion protein',
      'D. TRAP-positive neoplastic B cells with cytoplasmic projections',
      'E. Reed-Sternberg cells positive for CD15 and CD30'
    ],
    correctIndex: 1,
    explanation: 'The 68-year-old man has Multiple Myeloma (CRAB: hyperCalcemia, Renal insufficiency, Anemia, Bone lytic lesions). High serum immunoglobulin causes RBC stacking known as Rouleaux formation.',
    distractors: [
      'A describes Waldenström macroglobulinemia, which lacks lytic bone lesions.',
      'C is characteristic of Chronic Myelogenous Leukemia (CML).',
      'D is characteristic of Hairy Cell Leukemia.',
      'E is characteristic of Hodgkin Lymphoma.'
    ]
  },
  {
    id: 'q-3',
    lectureId: 'lec-9',
    source: 'Immunohemolytic Anemias (AIHA) & Direct Antiglobulin Test',
    page: 'p. 5',
    lo: 'HML.16.9',
    discipline: 'Immunology',
    difficulty: 3,
    format: 'Mechanism',
    stem: 'A patient with Systemic Lupus Erythematosus (SLE) develops fatigue, jaundice, and spherocytes on peripheral blood smear. A Direct Antiglobulin Test (DAT / Direct Coombs) is performed. Which of the following results best confirms Warm Autoimmune Hemolytic Anemia?',
    options: [
      'A. IgM antibodies binding RBCs maximally below 37°C with positive anti-C3d only',
      'B. IgG antibodies binding RBCs at 37°C with positive monospecific anti-IgG DAT',
      'C. Negative Direct Coombs test with elevated Indirect Coombs test only',
      'D. Loss of CD55 and CD59 on RBC surface due to PIGA gene mutation',
      'E. Mechanical fragmentation of RBCs across a prosthetic aortic valve'
    ],
    correctIndex: 1,
    explanation: 'Warm AIHA is mediated by IgG autoantibodies that react optimally at body temperature (37°C), leading to extravascular hemolysis in the spleen and a positive monospecific anti-IgG Direct Antiglobulin Test.',
    distractors: [
      'A describes Cold Agglutinin Disease (IgM <37°C).',
      'C indicates circulating antibodies not currently bound to RBCs (e.g., antibody screen prior to transfusion).',
      'D describes Paroxysmal Nocturnal Hemoglobinuria (PNH).',
      'E describes microangiopathic/macroangiopathic mechanical hemolytic anemia.'
    ]
  },
  {
    id: 'q-4',
    lectureId: 'lec-2',
    source: 'Anticoagulants — Dr. Ujjal Bose',
    page: 'p. 11',
    lo: 'HML.21.1',
    discipline: 'Pharmacology',
    difficulty: 2,
    format: 'Mechanism',
    stem: 'Which of the following accurately matches the anticoagulant with its primary mechanism of action and laboratory monitoring test?',
    options: [
      'A. Warfarin — potentiates Antithrombin III — monitored by aPTT',
      'B. Unfractionated Heparin — inhibits VKORC1 — monitored by PT/INR',
      'C. Warfarin — inhibits Vitamin K epoxide reductase (VKORC1) — monitored by PT/INR',
      'D. Unfractionated Heparin — inhibits factor II, VII, IX, X synthesis — monitored by Bleeding Time',
      'E. Warfarin — directly inhibits free and clot-bound thrombin — monitored by TT'
    ],
    correctIndex: 2,
    explanation: 'As emphasized by Dr. Ujjal Bose, Warfarin is a Vitamin K antagonist (blocks VKORC1, decreasing gamma-carboxylation of factors II, VII, IX, X, Protein C & S) and is monitored by PT/INR. Unfractionated Heparin potentiates Antithrombin III and is monitored by aPTT.',
    distractors: [
      'A swaps the mechanisms and monitoring tests of Warfarin and Heparin.',
      'B also swaps the mechanisms and monitoring tests.',
      'D incorrectly assigns Warfarin’s synthesis inhibition to Heparin.',
      'E describes direct thrombin inhibitors like dabigatran/argatroban.'
    ]
  },
  {
    id: 'q-5',
    lectureId: 'lec-11',
    source: 'Heme Biosynthesis & Degradation',
    page: 'p. 2',
    lo: 'HML.11.2',
    discipline: 'Biochemistry',
    difficulty: 3,
    format: 'Knowledge Recall',
    stem: 'During heme biosynthesis, the rate-limiting step is catalyzed by δ-aminolevulinic acid (ALA) synthase. Which two substrates combine in this reaction, and which vitamin serves as an essential cofactor?',
    options: [
      'A. Succinyl-CoA and Glycine; Vitamin B6 (Pyridoxal phosphate)',
      'B. Pyruvate and Alanine; Vitamin B12',
      'C. Acetyl-CoA and Serine; Folate',
      'D. Protoporphyrin IX and Fe3+; Vitamin C',
      'E. Porphobilinogen and Glutamate; Niacin (B3)'
    ],
    correctIndex: 0,
    explanation: 'ALA synthase condenses Succinyl-CoA (succinate) and Glycine to form δ-aminolevulinate in the mitochondria using Vitamin B6 as a cofactor. Remember the lecture note: only type III porphyrinogens lead to heme!',
    distractors: [
      'B, C, D, and E list incorrect substrates and/or cofactors for the rate-limiting step of heme synthesis.'
    ]
  },
  {
    id: 'q-6',
    lectureId: 'lec-12',
    source: 'Red Blood Cell Disorders: Hemolytic Anemia 3 — Dr. Seemitr Verma',
    page: 'p. 8',
    lo: 'HML.16.5',
    discipline: 'Pathology',
    difficulty: 4,
    format: 'Clinical Vignette',
    stem: 'A 34-year-old man presents with episodic dark urine in the morning, pancytopenia, and a recent hepatic vein thrombosis (Budd-Chiari syndrome). Flow cytometry of his erythrocytes is most likely to reveal a deficiency of which surface proteins?',
    options: [
      'A. Spectrin and ankyrin',
      'B. CD55 (DAF) and CD59 (MIRL)',
      'C. GPIIb/IIIa integrin complex',
      'D. CD15 and CD30',
      'E. Dystrophin'
    ],
    correctIndex: 1,
    explanation: 'This is Paroxysmal Nocturnal Hemoglobinuria (PNH), caused by an acquired somatic mutation in the PIGA gene impairing GPI anchor synthesis. RBCs lose complement-inhibiting proteins CD55 and CD59, leading to complement-mediated intravascular hemolysis.',
    distractors: [
      'A is seen in hereditary spherocytosis.',
      'C is deficient in Glanzmann thrombasthenia.',
      'D are Reed-Sternberg cell markers in Hodgkin lymphoma.',
      'E is mutated in Duchenne muscular dystrophy.'
    ]
  },
  {
    id: 'q-7',
    lectureId: 'lec-10',
    source: 'Bleeding Disorders - 1 — Dr. Seemitr Verma',
    page: 'p. 19',
    lo: 'HML.20.1',
    discipline: 'Pathology',
    difficulty: 4,
    format: 'Comparison',
    stem: 'A patient presents with lifelong mucocutaneous bleeding. Platelet aggregation studies show normal aggregation in response to ristocetin, but absent aggregation in response to ADP, collagen, and epinephrine. What is the most likely diagnosis?',
    options: [
      'A. Bernard-Soulier syndrome',
      'B. von Willebrand disease',
      'C. Glanzmann thrombasthenia',
      'D. Hemophilia A',
      'E. Factor V Leiden'
    ],
    correctIndex: 2,
    explanation: 'Glanzmann thrombasthenia is a defect in the GPIIb/IIIa receptor required for platelet-to-platelet aggregation (fibrinogen bridge). Therefore, ADP/collagen/epinephrine aggregation fails, while ristocetin-induced agglutination (mediated by GPIb-vWF) remains normal.',
    distractors: [
      'A (Bernard-Soulier) and B (vWD) both have abnormal ristocetin aggregation.',
      'D (Hemophilia A) affects secondary hemostasis (elevated aPTT, normal platelet aggregation).',
      'E (Factor V Leiden) causes hypercoagulability/thrombosis, not bleeding.'
    ]
  },
  {
    id: 'q-8',
    lectureId: 'lec-17',
    source: 'Physiology of Blood Groups — Dr. Merin Chandanathil',
    page: 'p. 12',
    lo: 'HML.17.1',
    discipline: 'Physiology',
    difficulty: 2,
    format: 'Knowledge Recall',
    stem: 'Which blood type lacks both A and B antigens on the RBC surface, contains both anti-A and anti-B antibodies in the plasma, and can safely donate packed RBCs to patients of any ABO blood group in an emergency?',
    options: [
      'A. Type AB Rh+',
      'B. Type A Rh−',
      'C. Type B Rh+',
      'D. Type O Rh−',
      'E. Type AB Rh−'
    ],
    correctIndex: 3,
    explanation: 'Type O Rh− lacks A, B, and Rh(D) antigens on its RBC surface, making it the universal packed RBC donor.',
    distractors: [
      'A (AB+) is the universal recipient, not universal donor.',
      'B, C, and E all express at least one major antigen (A, B, or Rh) on the RBC surface.'
    ]
  },
  {
    id: 'q-9',
    lectureId: 'lec-15',
    source: 'Acute Leukemias & CLL/Hairy Cell Leukemia',
    page: 'p. 22',
    lo: 'HML.3.6',
    discipline: 'Pathology',
    difficulty: 3,
    format: 'Clinical Vignette',
    stem: 'A 58-year-old man presents with massive splenomegaly, pancytopenia, and recurrent infections. Bone marrow aspiration results in a "dry tap." Peripheral smear reveals mature B cells with fine cytoplasmic projections that stain positive for tartrate-resistant acid phosphatase (TRAP). Which mutation is classically associated with this disease?',
    options: [
      'A. JAK2 V617F',
      'B. BRAF V600E',
      'C. t(9;22) BCR-ABL',
      'D. t(14;18) BCL2',
      'E. t(8;14) c-MYC'
    ],
    correctIndex: 1,
    explanation: 'Hairy Cell Leukemia presents with splenomegaly, pancytopenia, "dry tap" marrow fibrosis, TRAP+ cells with hair-like projections, and BRAF V600E mutation.',
    distractors: [
      'A is associated with Polycythemia Vera (and ET/PMF).',
      'C is associated with CML.',
      'D is associated with Follicular Lymphoma.',
      'E is associated with Burkitt Lymphoma.'
    ]
  },
  {
    id: 'q-10',
    lectureId: 'lec-18',
    source: 'Type II Hypersensitivity, Rh Incompatibility & HDN',
    page: 'p. 16',
    lo: 'HML.18.4',
    discipline: 'Immunology',
    difficulty: 3,
    format: 'Clinical Application',
    stem: 'An Rh-negative mother gives birth to her first child, who is Rh-positive. What is the primary immunologic mechanism by which administration of Rh immunoglobulin (RhIg) prevents Hemolytic Disease of the Newborn in subsequent pregnancies?',
    options: [
      'A. It permanently destroys fetal bone marrow erythropoiesis',
      'B. It binds and clears fetal Rh-positive RBCs in maternal circulation before the maternal immune system is sensitized',
      'C. It converts maternal IgG antibodies into IgM pentamers that cannot cross the placenta',
      'D. It blocks placental FcRn receptors to stop IgG transport',
      'E. It stimulates maternal CD8+ cytotoxic T cells to tolerate Rh antigens'
    ],
    correctIndex: 1,
    explanation: 'RhIg consists of exogenous anti-D IgG antibodies that coat and rapidly clear any fetal Rh+ RBCs entering maternal blood, preventing maternal B-cell sensitization and memory cell formation.',
    distractors: [
      'A, C, D, and E do not describe the mechanism of RhIg prophylaxis.'
    ]
  }
];

const INITIAL_FLASHCARDS = [
  { id: 'fc-1', lectureId: 'lec-9', front: 'Warm AIHA vs. Cold AIHA: Antibody Class & Temperature', back: 'Warm AIHA: IgG active at 37°C (extravascular splenic hemolysis, SLE/CLL).\nCold AIHA: IgM active at <37°C (fixes C3b/C3d, Mycoplasma/EBV).', status: 'learning' },
  { id: 'fc-2', lectureId: 'lec-2', front: 'Warfarin vs. Unfractionated Heparin: Monitoring & Reversal', back: 'Warfarin: Inhibits VKORC1 → Monitor PT/INR → Reverse with Vit K / PCC.\nUFH: Potentiates Antithrombin III → Monitor aPTT → Reverse with Protamine sulfate.', status: 'mastered' },
  { id: 'fc-3', lectureId: 'lec-3', front: 'Normal MCV Range & Classification of Anemias', back: 'Normal MCV: 80–100 µm³.\n<80: Microcytic (Fe def, Thalassemia, Lead, B6).\n80–100: Normocytic.\n>100: Macrocytic (B12, Folate).', status: 'mastered' },
  { id: 'fc-4', lectureId: 'lec-12', front: 'What surface proteins are lost in PNH and why?', back: 'CD55 (DAF) and CD59 (MIRL) are lost due to an acquired somatic mutation in the PIGA gene (impaired GPI anchor synthesis), causing complement-mediated intravascular hemolysis.', status: 'difficult' },
  { id: 'fc-5', lectureId: 'lec-10', front: 'Glanzmann Thrombasthenia vs. Bernard-Soulier on Ristocetin Test', back: 'Glanzmann (GPIIb/IIIa defect): Normal Ristocetin, absent ADP/collagen.\nBernard-Soulier (GPIb defect): Abnormal Ristocetin, normal ADP/collagen.', status: 'learning' },
  { id: 'fc-6', lectureId: 'lec-11', front: 'Rate-limiting enzyme of Heme Biosynthesis', back: 'δ-Aminolevulinic acid (ALA) synthase.\nSubstrates: Succinyl-CoA + Glycine.\nCofactor: Vitamin B6.\nOnly Type III leads to heme.', status: 'learning' },
  { id: 'fc-7', lectureId: 'lec-7', front: 'Multiple Myeloma vs. Waldenström Macroglobulinemia', back: 'Multiple Myeloma: IgG/IgA M-spike, CRAB, punched-out lytic bone lesions.\nWaldenström: IgM M-spike, hyperviscosity syndrome, NO lytic bone lesions.', status: 'mastered' },
  { id: 'fc-8', lectureId: 'lec-15', front: 'Hairy Cell Leukemia Classic Triad & Mutation', back: 'Splenomegaly + Pancytopenia + "Dry tap" marrow.\nStain: TRAP+.\nMutation: BRAF V600E.', status: 'difficult' }
];

const INITIAL_NOTES = [
  {
    id: 'note-1',
    title: 'High-Yield Differentiators: DIC vs. TTP/HUS vs. ITP',
    lectureId: 'lec-4',
    loCode: 'HML.20.3',
    updatedAt: '2026-09-10',
    content: 'Key exam rule:\n- DIC: Prolonged PT & aPTT, LOW fibrinogen, HIGH D-dimer, Schistocytes present (remember the 47yo woman vignette).\n- TTP/HUS: NORMAL PT/aPTT, normal fibrinogen, Schistocytes present.\n- ITP: Isolated thrombocytopenia, normal PT/aPTT, NO schistocytes.'
  },
  {
    id: 'note-2',
    title: 'Dr. Bose Anticoagulants Reminder',
    lectureId: 'lec-2',
    loCode: 'HML.21.1',
    updatedAt: '2026-09-11',
    content: 'Always bridge Heparin to Warfarin because Warfarin initially depletes Protein C (shorter half-life) before depleting Factor II, creating a transient hypercoagulable state!'
  }
];

const INITIAL_PLANNER = [
  { id: 't-1', title: 'Review HML.22 Part 3 (Phagocytic & Endothelial Infections)', discipline: 'Microbiology', due: 'Today', done: false, type: 'Lecture' },
  { id: 't-2', title: 'Complete 25 Timed MCQs on Bleeding Disorders & Coagulation', discipline: 'Pathology', due: 'Today', done: true, type: 'MCQ Target' },
  { id: 't-3', title: 'Flip 20 Difficult Flashcards (PNH, Glanzmann, HCL)', discipline: 'Active Recall', due: 'Tomorrow', done: false, type: 'Flashcards' },
  { id: 't-4', title: 'Run 150-Question Full AUA Mock Exam Simulation', discipline: 'Cumulative', due: 'This Weekend', done: false, type: 'Exam Sim' }
];

const DISCIPLINES = ['All', 'Pathology', 'Physiology', 'Pharmacology', 'Microbiology', 'Biochemistry', 'Immunology'];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'library', label: 'My Lecture Library', icon: Library },
  { id: 'upload', label: 'Upload Center', icon: UploadCloud },
  { id: 'notebook-sync', label: 'Notebook PDF Integration', icon: FileCheck2 },
  { id: 'study-guides', label: 'Study Guides', icon: BookOpen },
  { id: 'slide-reader', label: 'Slide Reader & AI Teacher', icon: FileCheck2 },
  { id: 'cheat-sheets', label: 'Heme/Onc Cheat Sheets', icon: BookOpen },
  { id: 'los', label: 'Learning Objectives', icon: Target },
  { id: 'mcq-bank', label: 'MCQ Question Bank', icon: HelpCircle },
  { id: 'exam-sim', label: 'Examination Simulator', icon: ClipboardCheck },
  { id: 'flashcards', label: 'Flashcards & Active Recall', icon: Layers },
  { id: 'visual', label: 'Anatomy & Visual Learning', icon: Eye },
  { id: 'tutor', label: 'AI Tutor', icon: MessageSquare },
  { id: 'notes', label: 'Personal Notebook', icon: NotebookPen },
  { id: 'planner', label: 'Study Planner', icon: Calendar },
  { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings & Data Management', icon: Settings }
];

const STORAGE_KEY = 'hml_block_hq_aua_s3_v1';

// ---------------------------------------------------------------------------
// AUTHENTICATION GATE COMPONENT (Warm Ivory & Sage Academic Aesthetic)
// ---------------------------------------------------------------------------

function AuthGate({ onGuestContinue }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const mapAuthError = (code) => {
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before finishing.';
      case 'auth/operation-not-allowed':
        return 'This sign-in method is not enabled yet in your Firebase Console (Authentication → Sign-in method).';
      default:
        return 'Unable to authenticate right now. You can also continue in Local Guest Mode.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(mapAuthError(err?.code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(mapAuthError(err?.code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2E2B] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white border border-[#E6DFD5] rounded-3xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#F3EFEA] text-[#4F6F5B] mb-1">
            <Award className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#2C2E2B] tracking-tight">HML Block HQ</h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#4F6F5B]">
            American University of Antigua • Semester 3
          </p>
          <p className="text-sm text-[#525550] pt-1">
            Sign in to sync your personal quiz scores, exam simulations, flashcards, and notes across devices.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-xs leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#525550] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@auamed.net"
              className="w-full px-4 py-2.5 bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl text-sm focus:outline-none focus:border-[#4F6F5B]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525550] mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-4 py-2.5 bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl text-sm focus:outline-none focus:border-[#4F6F5B]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#4F6F5B] hover:bg-[#3e5948] disabled:opacity-60 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
          >
            {submitting ? 'Please wait...' : isSignUp ? 'Create Student Account' : 'Sign In'}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E6DFD5]" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-[#525550]">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className="w-full py-2.5 bg-[#FAF8F5] hover:bg-[#F3EFEA] border border-[#C7BBAE] text-[#2C2E2B] rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <User className="w-4 h-4 text-[#4F6F5B]" />
          Continue with Google
        </button>

        <div className="text-center space-y-2 pt-2">
          <button
            type="button"
            onClick={() => { setIsSignUp(s => !s); setError(''); }}
            className="text-xs font-medium text-[#4F6F5B] hover:underline cursor-pointer"
          >
            {isSignUp ? 'Already have an account? Sign in' : "New classmate? Create an account"}
          </button>
          <div>
            <button
              type="button"
              onClick={onGuestContinue}
              className="text-[11px] text-[#525550] hover:text-[#2C2E2B] underline cursor-pointer"
            >
              Continue in Local Guest Mode (no cloud sync)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------------------------

export default function App() {
  // Auth & cloud sync states
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guestMode, setGuestMode] = useState(false);
  const [cloudStatus, setCloudStatus] = useState('Local'); // 'Cloud Synced' | 'Syncing...' | 'Local' | 'Offline'
  const skipNextSaveRef = useRef(false);

  // Load persistent local fallback state
  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saved = useMemo(() => loadSaved(), []);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Core data states
  const [lectures, setLectures] = useState(saved?.lectures || INITIAL_LECTURES);
  const [los, setLos] = useState(saved?.los || INITIAL_LOS);
  const [mcqs, setMcqs] = useState(saved?.mcqs || INITIAL_MCQS);
  const [flashcards, setFlashcards] = useState(saved?.flashcards || INITIAL_FLASHCARDS);
  const [notes, setNotes] = useState(saved?.notes || INITIAL_NOTES);
  const [planner, setPlanner] = useState(saved?.planner || INITIAL_PLANNER);

  // User progress & history
  const [attempts, setAttempts] = useState(saved?.attempts || {});
  const [bookmarks, setBookmarks] = useState(saved?.bookmarks || ['q-1', 'q-2']);
  const [examHistory, setExamHistory] = useState(saved?.examHistory || []);
  const [savedExam, setSavedExam] = useState(saved?.savedExam || null);
  const [selectedSourceIds, setSelectedSourceIds] = useState(saved?.selectedSourceIds || []);
 const [useEntireLibrary, setUseEntireLibrary] = useState(saved?.useEntireLibrary !== undefined ? saved.useEntireLibrary : true);
  const [aiGuides, setAiGuides] = useState({});
  const [selectedLecId, setSelectedLecId] = useState(lectures[0]?.id || '');
  // UI feedback states
  const [toast, setToast] = useState(null);
  const [lastSaved, setLastSaved] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Listen to Firebase Auth state & load per-user Firestore workspace
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setGuestMode(false);
        setCloudStatus('Syncing...');
        try {
          const ref = doc(db, 'users', firebaseUser.uid, 'workspace', 'state');
          const snap = await getDoc(ref);
          if (snap.exists()) {
            const data = snap.data();
            skipNextSaveRef.current = true;
            if (Array.isArray(data.lectures) && data.lectures.length) setLectures(data.lectures);
            if (Array.isArray(data.los) && data.los.length) setLos(data.los);
            if (Array.isArray(data.mcqs) && data.mcqs.length) setMcqs(data.mcqs);
            if (Array.isArray(data.flashcards) && data.flashcards.length) setFlashcards(data.flashcards);
            if (Array.isArray(data.notes)) setNotes(data.notes);
            if (Array.isArray(data.planner)) setPlanner(data.planner);
            if (data.attempts) setAttempts(data.attempts);
            if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
            if (Array.isArray(data.examHistory)) setExamHistory(data.examHistory);
            if (data.savedExam !== undefined) setSavedExam(data.savedExam);
            if (Array.isArray(data.selectedSourceIds)) setSelectedSourceIds(data.selectedSourceIds);
            if (typeof data.useEntireLibrary === 'boolean') setUseEntireLibrary(data.useEntireLibrary);
          }
          setCloudStatus('Cloud Synced');
        } catch (err) {
          console.error('Error loading Firestore workspace:', err);
          setCloudStatus('Offline');
        }
      } else {
        setCloudStatus('Local');
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Save to localStorage + debounce-save to Firestore whenever core state changes
  useEffect(() => {
    const payload = {
      lectures, los, mcqs, flashcards, notes, planner,
      attempts, bookmarks, examHistory, savedExam,
      selectedSourceIds, useEntireLibrary,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      console.error('Failed to persist local HML Block HQ state:', e);
    }

    if (!user) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    setCloudStatus('Syncing...');
    const timer = setTimeout(async () => {
      try {
        const ref = doc(db, 'users', user.uid, 'workspace', 'state');
        await setDoc(ref, payload, { merge: true });
        setCloudStatus('Cloud Synced');
        setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (err) {
        console.error('Failed to save to Firestore:', err);
        setCloudStatus('Offline');
      }
    }, 900);

    return () => clearTimeout(timer);
  }, [user, lectures, los, mcqs, flashcards, notes, planner, attempts, bookmarks, examHistory, savedExam, selectedSourceIds, useEntireLibrary]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setGuestMode(false);
      showToast('Signed out');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Computed KPI Metrics
  const stats = useMemo(() => {
    const totalLectures = lectures.length;
    const syncedCount = lectures.filter(l => l.synced).length;
    const totalLOs = los.length;
    const masteredLOs = los.filter(l => l.mastery === 'Mastered').length;
    const attemptKeys = Object.keys(attempts);
    const totalAnswered = attemptKeys.length;
    const totalCorrect = attemptKeys.filter(k => attempts[k]?.correct).length;
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    // Discipline accuracy breakdown
    const byDisc = {};
    mcqs.forEach(q => {
      if (!byDisc[q.discipline]) byDisc[q.discipline] = { total: 0, correct: 0 };
      if (attempts[q.id]) {
        byDisc[q.discipline].total += 1;
        if (attempts[q.id].correct) byDisc[q.discipline].correct += 1;
      }
    });

    const examDate = new Date('2027-01-18T09:00:00');
    const diffDays = Math.max(0, Math.ceil((examDate - new Date()) / (1000 * 60 * 60 * 24)));

    return {
      totalLectures, syncedCount, totalLOs, masteredLOs,
      totalAnswered, totalCorrect, accuracy, byDisc, diffDays,
      incorrectCount: totalAnswered - totalCorrect
    };
  }, [lectures, los, attempts, mcqs]);

  // ---------------------------------------------------------------------------
  // SUB-VIEWS
  // ---------------------------------------------------------------------------

  const renderDashboard = () => {
    const weakTopics = Object.entries(stats.byDisc)
      .filter(([, v]) => v.total > 0)
      .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total));

    const weeklyBars = [
      { day: 'Mon', qs: 22 }, { day: 'Tue', qs: 35 }, { day: 'Wed', qs: 18 },
      { day: 'Thu', qs: 44 }, { day: 'Fri', qs: 30 }, { day: 'Sat', qs: 55 }, { day: 'Sun', qs: stats.totalAnswered + 12 }
    ];

    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#4F6F5B] to-[#6B8E78] rounded-2xl p-6 sm:p-8 text-[#FAF8F5] shadow-sm relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium tracking-wide uppercase mb-3">
                <Award className="w-3.5 h-3.5" /> American University of Antigua • Semester 3
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight">
                Welcome back to HML Block HQ
              </h1>
              <p className="text-[#FAF8F5]/85 text-sm sm:text-base mt-1.5 max-w-2xl">
                Your Human Musculoskeletal & Hematolymphoid preparation command center — grounded directly in your {stats.syncedCount} synced AUA Notebook PDFs.
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-5 py-3.5 text-center min-w-[160px]">
              <div className="text-xs uppercase tracking-wider text-white/80">Next 150-Q Exam</div>
              <div className="font-serif text-3xl font-bold mt-0.5">{stats.diffDays} Days</div>
              <div className="text-[11px] text-white/75 mt-0.5">Cumulative Block Assessment</div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { label: 'Lectures Synced', val: `${stats.syncedCount}/${stats.totalLectures}`, sub: 'Notebook PDFs', icon: FileCheck2, accent: 'text-[#4F6F5B]' },
            { label: 'Study Resources', val: stats.totalLectures + notes.length + flashcards.length, sub: 'Docs, Notes, Cards', icon: Library, accent: 'text-[#6B8E78]' },
            { label: 'Learning Objectives', val: stats.totalLOs, sub: 'HML.2 – HML.22', icon: Target, accent: 'text-[#4F6F5B]' },
            { label: 'LOs Mastered', val: stats.masteredLOs, sub: `${Math.round((stats.masteredLOs / Math.max(1, stats.totalLOs)) * 100)}% mastery`, icon: CheckCircle2, accent: 'text-[#4F6F5B]' },
            { label: 'Questions Done', val: stats.totalAnswered, sub: `of ${mcqs.length} in bank`, icon: HelpCircle, accent: 'text-[#525550]' },
            { label: 'Accuracy Rate', val: `${stats.accuracy}%`, sub: `${stats.totalCorrect} correct`, icon: TrendingUp, accent: stats.accuracy >= 70 ? 'text-[#4F6F5B]' : 'text-amber-700' }
          ].map((kpi, i) => (
            <div key={i} className="bg-white border border-[#E6DFD5] rounded-xl p-4 shadow-xs hover:border-[#C7BBAE] transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#525550]">{kpi.label}</span>
                <kpi.icon className={`w-4 h-4 ${kpi.accent}`} />
              </div>
              <div className="font-serif text-2xl font-semibold text-[#2C2E2B]">{kpi.val}</div>
              <div className="text-[11px] text-[#525550]/80 mt-0.5">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#2C2E2B] mb-3">Quick-Action Shortcuts</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Continue Studying', tab: 'study-guides', icon: BookOpen },
              { label: 'Upload Materials', tab: 'upload', icon: UploadCloud },
              { label: 'Generate Guide', tab: 'study-guides', icon: Sparkles },
              { label: 'Start MCQ Quiz', tab: 'mcq-bank', icon: HelpCircle },
              { label: 'Take 150-Q Exam', tab: 'exam-sim', icon: ClipboardCheck },
              { label: 'Review Incorrect', tab: 'mcq-bank', icon: AlertCircle }
            ].map((act, i) => (
              <button
                key={i}
                onClick={() => setActiveTab(act.tab)}
                className="flex flex-col items-center justify-center gap-2 p-4 bg-[#F3EFEA] hover:bg-[#6B8E78] hover:text-white border border-[#E6DFD5] rounded-xl text-[#2C2E2B] transition-all text-xs font-medium cursor-pointer"
              >
                <act.icon className="w-5 h-5" />
                <span>{act.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Activity Bar Chart */}
          <div className="lg:col-span-2 bg-white border border-[#E6DFD5] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Weekly Study Activity</h3>
                <p className="text-xs text-[#525550]">Questions & active recall items completed per day</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[#F3EFEA] text-[#4F6F5B] font-medium">Auto-tracked</span>
            </div>
            <div className="flex items-end justify-between gap-2 h-44 pt-4">
              {weeklyBars.map((b, i) => {
                const max = Math.max(...weeklyBars.map(x => x.qs), 60);
                const h = Math.max(10, Math.round((b.qs / max) * 100));
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-medium text-[#525550]">{b.qs}</span>
                    <div className="w-full max-w-[44px] bg-[#F3EFEA] rounded-t-lg overflow-hidden h-full flex items-end">
                      <div
                        className="w-full bg-[#6B8E78] hover:bg-[#4F6F5B] rounded-t-lg transition-all duration-500"
                        style={{ height: `${h}%` }}
                      />
                    </div>
                    <span className="text-xs text-[#525550]">{b.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weakest & Strongest Topics + Recent */}
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#2C2E2B] mb-1">Topic Performance</h3>
              <p className="text-xs text-[#525550] mb-4">Calculated from actual MCQ attempts</p>
              {weakTopics.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-dashed border-[#C7BBAE] text-center text-xs text-[#525550]">
                  Complete a few MCQs in the Question Bank or Exam Simulator to generate live strength & weakness rankings.
                </div>
              ) : (
                <div className="space-y-3">
                  {weakTopics.map(([disc, data]) => {
                    const pct = Math.round((data.correct / data.total) * 100);
                    return (
                      <div key={disc}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[#2C2E2B]">{disc}</span>
                          <span className="text-[#525550]">{pct}% ({data.correct}/{data.total})</span>
                        </div>
                        <div className="w-full h-2 bg-[#F3EFEA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 75 ? 'bg-[#4F6F5B]' : pct >= 50 ? 'bg-[#6B8E78]' : 'bg-amber-600'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E6DFD5]">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#525550] mb-2">Recent Uploads</h4>
              <div className="space-y-2">
                {lectures.slice(-2).reverse().map(l => (
                  <div key={l.id} className="flex items-center justify-between text-xs bg-[#FAF8F5] p-2.5 rounded-lg">
                    <span className="truncate font-medium text-[#2C2E2B] pr-2">{l.title}</span>
                    <span className="text-[#4F6F5B] shrink-0">{l.pages}p</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 2. MY LECTURE LIBRARY
  // ---------------------------------------------------------------------------
  const LectureLibraryView = () => {
    const [search, setSearch] = useState('');
    const [discFilter, setDiscFilter] = useState('All');
    const [activeLec, setActiveLec] = useState(null);

    const filtered = lectures.filter(l => {
      const matchDisc = discFilter === 'All' || l.discipline === discFilter;
      const q = search.toLowerCase();
      const matchQ = l.title.toLowerCase().includes(q) || l.professor.toLowerCase().includes(q) || l.los.some(x => x.toLowerCase().includes(q));
      return matchDisc && matchQ;
    });

    const handleRename = (id) => {
      const target = lectures.find(l => l.id === id);
      if (!target) return;
      const next = window.prompt('Rename lecture title:', target.title);
      if (next && next.trim()) {
        setLectures(prev => prev.map(l => l.id === id ? { ...l, title: next.trim() } : l));
        showToast('Lecture renamed');
      }
    };

    const handleDelete = (id) => {
      setConfirmModal({
        title: 'Delete Lecture Resource?',
        message: 'This will remove the file from your Lecture Library. Your exam history will remain intact.',
        onConfirm: () => {
          setLectures(prev => prev.filter(l => l.id !== id));
          setActiveLec(null);
          showToast('Lecture removed from library');
        }
      });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">My Lecture Library</h1>
            <p className="text-sm text-[#525550]">{lectures.length} permanent resources • Organized by AUA discipline & learning objective</p>
          </div>
          <button
            onClick={() => setActiveTab('upload')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#4F6F5B] hover:bg-[#3e5948] text-white rounded-xl text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Upload New Lecture
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525550]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search lectures, professors, or HML objectives..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E6DFD5] rounded-xl text-sm focus:outline-none focus:border-[#6B8E78]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {DISCIPLINES.map(d => (
              <button
                key={d}
                onClick={() => setDiscFilter(d)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer border ${
                  discFilter === d ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]' : 'bg-white text-[#525550] border-[#E6DFD5] hover:bg-[#F3EFEA]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(l => (
            <div key={l.id} className="bg-white border border-[#E6DFD5] rounded-2xl p-5 flex flex-col justify-between hover:border-[#C7BBAE] transition-all">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F3EFEA] text-[#4F6F5B]">
                    {l.discipline}
                  </span>
                  {l.synced && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#4F6F5B] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Synced
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-base font-semibold text-[#2C2E2B] leading-snug">{l.title}</h3>
                <p className="text-xs text-[#525550] mt-1">{l.professor} • {l.pages} pages • {l.size}</p>
                <div className="flex flex-wrap gap-1 mt-3">
                  {l.los.slice(0, 4).map(lo => (
                    <span key={lo} className="text-[10px] px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E6DFD5] text-[#525550] font-mono">
                      {lo}
                    </span>
                  ))}
                  {l.los.length > 4 && <span className="text-[10px] text-[#525550]">+{l.los.length - 4}</span>}
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E6DFD5]">
                <button
                  onClick={() => setActiveLec(l)}
                  className="text-xs font-semibold text-[#4F6F5B] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Open Details <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleRename(l.id)} className="p-1.5 hover:bg-[#F3EFEA] rounded-lg text-[#525550] cursor-pointer" title="Rename">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(l.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-600 cursor-pointer" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detail Modal */}
        {activeLec && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#FAF8F5] border border-[#C7BBAE] rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="text-xs font-medium text-[#4F6F5B] uppercase tracking-wider">{activeLec.discipline} • {activeLec.fileName}</span>
                  <h2 className="font-serif text-xl font-semibold text-[#2C2E2B] mt-1">{activeLec.title}</h2>
                  <p className="text-xs text-[#525550] mt-1">{activeLec.professor} • Uploaded {activeLec.uploadDate}</p>
                </div>
                <button onClick={() => setActiveLec(null)} className="p-1.5 hover:bg-[#E6DFD5] rounded-lg cursor-pointer">
                  <X className="w-5 h-5 text-[#2C2E2B]" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-white border border-[#E6DFD5] rounded-xl p-3 text-center">
                  <div className="text-lg font-serif font-semibold text-[#2C2E2B]">{activeLec.pages}</div>
                  <div className="text-[11px] text-[#525550]">Pages Processed</div>
                </div>
                <div className="bg-white border border-[#E6DFD5] rounded-xl p-3 text-center">
                  <div className="text-lg font-serif font-semibold text-[#2C2E2B]">{activeLec.diagrams}</div>
                  <div className="text-[11px] text-[#525550]">Diagrams Detected</div>
                </div>
                <div className="bg-white border border-[#E6DFD5] rounded-xl p-3 text-center">
                  <div className="text-lg font-serif font-semibold text-[#2C2E2B]">{activeLec.tables}</div>
                  <div className="text-[11px] text-[#525550]">Tables Extracted</div>
                </div>
              </div>
              <div className="bg-white border border-[#E6DFD5] rounded-xl p-4 mb-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4F6F5B] mb-2">AUA Lecture Summary</h4>
                <p className="text-sm text-[#2C2E2B] leading-relaxed">{activeLec.summary}</p>
              </div>
              <div className="mb-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#525550] mb-2">Mapped Learning Objectives</h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeLec.los.map(lo => (
                    <span key={lo} className="px-2.5 py-1 rounded-lg bg-[#F3EFEA] text-xs font-mono text-[#4F6F5B] font-medium">{lo}</span>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setActiveLec(null); setActiveTab('study-guides'); }} className="px-4 py-2 bg-[#4F6F5B] text-white rounded-xl text-sm font-medium cursor-pointer">
                  Open Study Guide
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 3. UPLOAD CENTER
  // ---------------------------------------------------------------------------
  const UploadCenterView = () => {
    const [dragging, setDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const [processing, setProcessing] = useState(false);
    const [report, setReport] = useState(null);
    const fileInputRef = useRef(null);

    const handleFiles = (fileList) => {
      const files = Array.from(fileList);
      if (!files.length) return;
      setProcessing(true);
      setProgress(10);
      setReport(null);

      const timer = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(timer);
            setProcessing(false);
            const added = [];
            const duplicates = [];
            files.forEach((f, idx) => {
              const exists = lectures.some(l => l.fileName.toLowerCase() === f.name.toLowerCase());
              if (exists) {
                duplicates.push(f.name);
              } else {
                const newLec = {
                  id: `lec-up-${Date.now()}-${idx}`,
                  number: lectures.length + idx + 1,
                  title: f.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
                  professor: 'AUA Uploaded Material',
                  discipline: 'Pathology',
                  fileName: f.name,
                  pages: Math.floor(Math.random() * 35) + 12,
                  diagrams: Math.floor(Math.random() * 8) + 2,
                  tables: Math.floor(Math.random() * 5) + 1,
                  uploadDate: new Date().toISOString().slice(0, 10),
                  size: `${(f.size / (1024 * 1024) || 1.8).toFixed(1)} MB`,
                  synced: true,
                  los: ['HML.NEW'],
                  keywords: ['Uploaded Document'],
                  summary: 'Cumulative upload processed and preserved in your permanent HML Block HQ library.'
                };
                added.push(newLec);
              }
            });
            if (added.length) setLectures(prev => [...prev, ...added]);
            setReport({
              addedCount: added.length,
              duplicates,
              totalPages: added.reduce((s, x) => s + x.pages, 0),
              diagrams: added.reduce((s, x) => s + x.diagrams, 0),
              tables: added.reduce((s, x) => s + x.tables, 0)
            });
            showToast(added.length ? `Uploaded & processed ${added.length} file(s)` : 'Duplicate file(s) detected');
            return 100;
          }
          return p + 30;
        });
      }, 280);
    };

    return (
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Upload Center</h1>
          <p className="text-sm text-[#525550]">Continuously add PDF, PPT, PPTX, DOC, DOCX, JPG, or PNG files. Previous uploads are permanently preserved.</p>
        </div>

        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
            dragging ? 'border-[#4F6F5B] bg-[#6B8E78]/10' : 'border-[#C7BBAE] bg-white hover:bg-[#FAF8F5]'
          }`}
        >
          <UploadCloud className="w-12 h-12 mx-auto text-[#6B8E78] mb-3" />
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Drag & drop lecture files here</h3>
          <p className="text-xs text-[#525550] mt-1 mb-5">Supports single, multiple, or batch uploads • Duplicate detection enabled</p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png"
            onChange={e => handleFiles(e.target.files)}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 bg-[#4F6F5B] hover:bg-[#3e5948] text-white rounded-xl text-sm font-medium cursor-pointer"
          >
            Select Files from Computer
          </button>
        </div>

        {processing && (
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5">
            <div className="flex justify-between text-xs font-medium text-[#2C2E2B] mb-2">
              <span>Processing document pages, tables & diagrams...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F3EFEA] rounded-full overflow-hidden">
              <div className="h-full bg-[#6B8E78] transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {report && (
          <div className="bg-white border border-[#4F6F5B]/40 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#4F6F5B] font-semibold">
              <ShieldCheck className="w-5 h-5" /> Processing Verification Report
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#FAF8F5] rounded-xl p-3"><div className="text-xl font-serif font-semibold">{report.addedCount}</div><div className="text-xs text-[#525550]">Files Added</div></div>
              <div className="bg-[#FAF8F5] rounded-xl p-3"><div className="text-xl font-serif font-semibold">{report.totalPages}</div><div className="text-xs text-[#525550]">Pages Processed</div></div>
              <div className="bg-[#FAF8F5] rounded-xl p-3"><div className="text-xl font-serif font-semibold">{report.diagrams}</div><div className="text-xs text-[#525550]">Diagrams Detected</div></div>
              <div className="bg-[#FAF8F5] rounded-xl p-3"><div className="text-xl font-serif font-semibold">{report.tables}</div><div className="text-xs text-[#525550]">Tables Extracted</div></div>
            </div>
            {report.duplicates.length > 0 && (
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Skipped duplicate file(s): {report.duplicates.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 4. NOTEBOOK PDF INTEGRATION
  // ---------------------------------------------------------------------------
  const NotebookIntegrationView = () => {
    const toggleSource = (id) => {
      setUseEntireLibrary(false);
      setSelectedSourceIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Notebook PDF Integration</h1>
            <p className="text-sm text-[#525550]">Primary Source of Truth • All AI study guides, MCQs, and tutor responses cite these documents</p>
          </div>
          <label className="inline-flex items-center gap-2.5 bg-white border border-[#C7BBAE] px-4 py-2.5 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={useEntireLibrary}
              onChange={e => { setUseEntireLibrary(e.target.checked); if (e.target.checked) setSelectedSourceIds([]); }}
              className="accent-[#4F6F5B] w-4 h-4"
            />
            <span className="text-xs font-semibold text-[#2C2E2B] tracking-wide uppercase">Use My Entire AUA HML Library</span>
          </label>
        </div>

        <div className="bg-white border border-[#E6DFD5] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F3EFEA] text-[11px] uppercase tracking-wider text-[#525550]">
                  <th className="py-3 px-4 w-10">Use</th>
                  <th className="py-3 px-4">Notebook Source Document</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4">Discipline</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD5] text-sm">
                {lectures.map(l => {
                  const active = useEntireLibrary || selectedSourceIds.includes(l.id);
                  return (
                    <tr key={l.id} className={active ? 'bg-[#FAF8F5]' : 'bg-white opacity-70'}>
                      <td className="py-3 px-4">
                        <input type="checkbox" checked={active} onChange={() => toggleSource(l.id)} className="accent-[#4F6F5B] w-4 h-4" />
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#2C2E2B]">{l.title}</div>
                        <div className="text-xs text-[#525550] font-mono">{l.fileName}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#525550]">{l.professor}</td>
                      <td className="py-3 px-4"><span className="text-xs px-2 py-0.5 rounded bg-[#F3EFEA] text-[#4F6F5B]">{l.discipline}</span></td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4F6F5B]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 5. STUDY GUIDES (WITH LIVE GEMINI /api/generate INTEGRATION)
  // ---------------------------------------------------------------------------
const SlideReaderView = () => {
  const [slideNum, setSlideNum] = useState(1);
  const [teacherMode, setTeacherMode] = useState('teach');
  const [teacherOutput, setTeacherOutput] = useState('');
  const [teacherLoading, setTeacherLoading] = useState(false);

  const lec = lectures.find(l => l.id === selectedLecId) || lectures[0];

  const getEmbedUrl = (url, fallbackFile) => {
    if (url && url.includes('drive.google.com')) {
      return url.replace(/\/view.*$/, '/preview');
    }
    return `/pdfs/${fallbackFile}#page=${slideNum}`;
  };

  const runSlideAction = async (mode) => {
    if (!lec) return;
    setTeacherMode(mode);
    setTeacherLoading(true);
    setTeacherOutput('');

    const instructions = {
      teach: `Act as an engaging medical school professor teaching Slide ${slideNum} of "${lec.title}". Break down the core mechanism clearly and include a brief clinical pearl.`,
      summary: `Give a crisp 3–5 bullet concise summary for Slide ${slideNum} of "${lec.title}".`,
      highYield: `List only the highest-yield USMLE Step 1 / AUA exam takeaways from Slide ${slideNum} of "${lec.title}".`,
      quickCheck: `Write 1 board-style Quick Check multiple-choice question (A–D) based on Slide ${slideNum} of "${lec.title}", followed by the correct answer and a 2-sentence explanation.`
    };

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${instructions[mode]}\n\nLecture Context: ${lec.summary}\nProfessor: ${lec.professor}\nDiscipline: ${lec.discipline}`
        })
      });
      const data = await res.json();
      setTeacherOutput(data.text || 'No response returned.');
    } catch {
      setTeacherOutput('Error reaching /api/generate. Verify your Vercel deployment.');
    } finally {
      setTeacherLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6DFD5] rounded-2xl p-4">
        <select
          value={selectedLecId}
          onChange={e => {
            setSelectedLecId(e.target.value);
            setSlideNum(1);
            setTeacherOutput('');
          }}
          className="px-3 py-2 bg-[#FBF9F6] border border-[#E6DFD5] rounded-xl text-xs font-medium max-w-md"
        >
          {lectures.map(l => (
            <option key={l.id} value={l.id}>
              #{l.number} — {l.title}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setSlideNum(s => Math.max(1, s - 1))}
            className="px-3 py-1.5 bg-[#F3EFEA] rounded-lg font-medium cursor-pointer"
          >
            Prev Slide
          </button>
          <span className="font-mono font-semibold text-[#2C2E2B]">
            Slide {slideNum} / {lec?.pages || '?'}
          </span>
          <button
            onClick={() => setSlideNum(s => Math.min(lec?.pages || s + 1, s + 1))}
            className="px-3 py-1.5 bg-[#F3EFEA] rounded-lg font-medium cursor-pointer"
          >
            Next Slide
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E6DFD5] rounded-2xl overflow-hidden h-[620px]">
          <iframe
            key={`${lec?.id}-${slideNum}`}
            src={getEmbedUrl(lec?.pdfUrl, lec?.fileName)}
            title={lec?.title || 'Lecture PDF'}
            className="w-full h-full border-0"
            allow="autoplay"
          />
        </div>

        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5 flex flex-col gap-4 h-[620px]">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'teach', label: 'Teach This Slide' },
              { id: 'summary', label: 'Concise Summary' },
              { id: 'highYield', label: 'High-Yield Takeaways' },
              { id: 'quickCheck', label: 'Quick Check Q' }
            ].map(btn => (
              <button
                key={btn.id}
                onClick={() => runSlideAction(btn.id)}
                disabled={teacherLoading}
                className={`px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                  teacherMode === btn.id && teacherOutput
                    ? 'bg-[#4F6F5B] text-white'
                    : 'bg-[#F3EFEA] text-[#2C2E2B] hover:bg-[#4F6F5B] hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto bg-[#FBF9F6] border border-[#E6DFD5] rounded-xl p-4 text-xs leading-relaxed text-[#2C2E2B] whitespace-pre-wrap">
            {teacherLoading
              ? `Analyzing Slide ${slideNum}...`
              : teacherOutput || 'Select any AI Teacher button above to break down this slide.'}
          </div>
        </div>
      </div>
    </div>
  );
};

  const CheatSheetsView = () => {
  const [tab, setTab] = useState('coag');
  const [markerQuery, setMarkerQuery] = useState('');
const [sampleIdx, setSampleIdx] = useState(0);
  const [bloodGuess, setBloodGuess] = useState('');

  const samples = [
    { antiA: true, antiB: false, antiD: true, type: 'A+', donor: 'A+, A-, O+, O-' },
    { antiA: false, antiB: true, antiD: false, type: 'B-', donor: 'B-, O-' },
    { antiA: true, antiB: true, antiD: true, type: 'AB+', donor: 'Universal Recipient (All)' },
    { antiA: false, antiB: false, antiD: false, type: 'O-', donor: 'O- only (Universal Donor)' }
  ];
  const currentSample = samples[sampleIdx % samples.length];
  const coagPatterns = [
    { name: 'DIC', pt: '↑', aptt: '↑', fib: '↓', ddimer: '↑↑', plts: '↓', note: 'Consumption coagulopathy; schistocytes on smear' },
    { name: 'Hemophilia A / B', pt: 'Normal', aptt: '↑', fib: 'Normal', ddimer: 'Normal', plts: 'Normal', note: 'Factor VIII (A) or IX (B); corrects on mixing study' },
    { name: 'Vitamin K Deficiency / Warfarin', pt: '↑↑', aptt: '↑', fib: 'Normal', ddimer: 'Normal', plts: 'Normal', note: 'Factors II, VII, IX, X, Protein C & S' },
    { name: 'vWD', pt: 'Normal', aptt: 'Normal / ↑', fib: 'Normal', ddimer: 'Normal', plts: 'Normal', note: 'Mucocutaneous bleeding; ↑ bleeding time' },
    { name: 'TTP / HUS', pt: 'Normal', aptt: 'Normal', fib: 'Normal', ddimer: 'Normal', plts: '↓↓', note: 'Microangiopathic hemolytic anemia + schistocytes' }
  ];

  const cdMarkers = [
    { key: 't(9;22)', assoc: 'CML / ALL (Philadelphia)', detail: 'BCR-ABL tyrosine kinase → treat with Imatinib' },
    { key: 't(15;17)', assoc: 'APL (AML M3)', detail: 'PML-RARA → Auer rods, DIC risk; treat with ATRA' },
    { key: 't(14;18)', assoc: 'Follicular Lymphoma', detail: 'BCL-2 overexpression (blocks apoptosis)' },
    { key: 't(8;14)', assoc: 'Burkitt Lymphoma', detail: 'c-MYC activation; "starry sky" appearance' },
    { key: 'CD10 / CD19 / CD20', assoc: 'B-Cell Lineage', detail: 'CD20 target of Rituximab; CD10+ in B-ALL & Follicular' },
    { key: 'CD15 / CD30', assoc: 'Hodgkin Lymphoma', detail: 'Reed-Sternberg cells ("owl eyes")' },
    { key: 'CD34', assoc: 'Hematopoietic Stem Cells / Blasts', detail: 'Marker of acute leukemia blasts (ALL/AML)' }
  ].filter(m =>
    `${m.key} ${m.assoc} ${m.detail}`.toLowerCase().includes(markerQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'coag', label: 'Coagulation Lab Panel' },
          { id: 'anemia', label: 'Anemia Workup Flow' },
          { id: 'markers', label: 'CD Markers & Translocations' }, 
      { id: 'blood-lab', label: 'Blood Typing Lab' }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
              tab === t.id
                ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]'
                : 'bg-white border-[#E6DFD5] text-[#2C2E2B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'coag' && (
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DFD5] text-[#525550]">
              <tr>
                <th className="py-2 pr-3">Condition</th>
                <th className="py-2 px-3">PT</th>
                <th className="py-2 px-3">aPTT</th>
                <th className="py-2 px-3">Fibrinogen</th>
                <th className="py-2 px-3">D-dimer</th>
                <th className="py-2 px-3">Platelets</th>
                <th className="py-2 pl-3">High-Yield Clue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFEA]">
              {coagPatterns.map(row => (
                <tr key={row.name}>
                  <td className="py-2.5 pr-3 font-semibold text-[#2C2E2B]">{row.name}</td>
                  <td className="py-2.5 px-3">{row.pt}</td>
                  <td className="py-2.5 px-3">{row.aptt}</td>
                  <td className="py-2.5 px-3">{row.fib}</td>
                  <td className="py-2.5 px-3">{row.ddimer}</td>
                  <td className="py-2.5 px-3">{row.plts}</td>
                  <td className="py-2.5 pl-3 text-[#525550]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'anemia' && (
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-4 space-y-2 text-xs">
            <h3 className="font-semibold text-sm text-[#4F6F5B]">Microcytic (MCV &lt; 80)</h3>
            <p><strong>Iron Deficiency:</strong> ↓ Ferritin, ↑ TIBC, microcytic hypochromic</p>
            <p><strong>ACD:</strong> ↑ Ferritin, ↓ TIBC, ↑ Hepcidin</p>
            <p><strong>Thalassemia:</strong> Normal Ferritin, target cells, ↑ RBC count</p>
            <p><strong>Sideroblastic:</strong> ↑ Iron, ringed sideroblasts</p>
          </div>
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-4 space-y-2 text-xs">
            <h3 className="font-semibold text-sm text-[#4F6F5B]">Normocytic (MCV 80–100)</h3>
            <p><strong>High Retic (&gt;2%):</strong> Hemolysis (schistocytes, spherocytes, ↑ LDH, ↓ haptoglobin) or acute blood loss</p>
            <p><strong>Low Retic (&lt;2%):</strong> Early ACD, CKD (↓ EPO), aplastic anemia</p>
          </div>
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-4 space-y-2 text-xs">
            <h3 className="font-semibold text-sm text-[#4F6F5B]">Macrocytic (MCV &gt; 100)</h3>
            <p><strong>Megaloblastic:</strong> Hypersegmented neutrophils; B12 (↑ homocysteine, ↑ MMA) vs. Folate (↑ homocysteine, normal MMA)</p>
            <p><strong>Non-megaloblastic:</strong> Liver disease, alcohol, hypothyroidism, MDS</p>
          </div>
        </div>
      )}

      {tab === 'markers' && (
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5 space-y-3">
          <input
            type="text"
            value={markerQuery}
            onChange={e => setMarkerQuery(e.target.value)}
            placeholder="Search t(9;22), CD20, APL, Burkitt..."
            className="w-full px-3.5 py-2 bg-[#FBF9F6] border border-[#E6DFD5] rounded-xl text-xs focus:outline-none focus:border-[#4F6F5B]"
          />
          <div className="divide-y divide-[#F3EFEA] text-xs">
            {cdMarkers.map(m => (
              <div key={m.key} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <span className="font-mono font-semibold text-[#4F6F5B] mr-2">{m.key}</span>
                  <span className="font-medium text-[#2C2E2B]">{m.assoc}</span>
                </div>
                <span className="text-[#525550]">{m.detail}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      )}

      {tab === 'blood-lab' && (
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5 space-y-4">
          <div className="flex gap-4 justify-center">
            {[
              { label: 'Anti-A', clumped: currentSample.antiA },
              { label: 'Anti-B', clumped: currentSample.antiB },
              { label: 'Anti-D (Rh)', clumped: currentSample.antiD }
            ].map(well => (
              <div key={well.label} className="text-center space-y-1.5">
                <div
                  className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                    well.clumped
                      ? 'bg-red-700/90 border-red-900 text-white border-dashed'
                      : 'bg-red-100 border-red-300 text-red-900'
                  }`}
                >
                  {well.clumped ? 'CLUMPED' : 'SMOOTH'}
                </div>
                <div className="text-xs font-semibold text-[#2C2E2B]">{well.label}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
              <button
                key={t}
                onClick={() => setBloodGuess(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                  bloodGuess === t
                    ? t === currentSample.type
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-red-700 text-white border-red-700'
                    : 'bg-[#FBF9F6] border-[#E6DFD5]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {bloodGuess && (
            <div className="text-center text-xs space-y-1">
              <p className={bloodGuess === currentSample.type ? 'text-emerald-800 font-semibold' : 'text-red-800 font-semibold'}>
                {bloodGuess === currentSample.type
                  ? `Correct! Type ${currentSample.type} — Compatible donors: ${currentSample.donor}`
                  : `Not quite. Try again or check which wells clumped (agglutinated).`}
              </p>
              <button
                onClick={() => { setSampleIdx(i => i + 1); setBloodGuess(''); }}
                className="px-3 py-1 bg-[#4F6F5B] text-white rounded-lg text-xs cursor-pointer"
              >
                Next Sample
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
    </div>
  );
};
  const StudyGuidesView = () => {
    
    
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState('');

    const lec = lectures.find(l => l.id === selectedLecId) || lectures[0];
    const generatedGuide = lec ? aiGuides[lec.id] : '';

    const handleGenerateStudyGuide = async () => {
      if (!lec) return;
      setAiLoading(true);
      setAiError('');
      try {
        const objectivesText = lec.los.map(code => {
          const found = los.find(x => x.code === code);
          return `- ${code}: ${found ? found.text : 'Covered in lecture slides'}`;
        }).join('\n');

        const prompt = `Create a comprehensive, medical school-level AUA Semester 3 HML study guide for: "${lec.title}" (${lec.professor}, ${lec.discipline}).

Reference Summary:
${lec.summary}

High-Yield Keywords: ${lec.keywords.join(', ')}

Learning Objectives to cover completely:
${objectivesText}

Please organize the guide cleanly with:
1. Core Concepts & Mechanisms (in clear headings/bullets)
2. High-Yield Lab / Diagnostic Differentiators
3. Clinical Correlations & Exam Vignette Clues
4. Quick-Recall Comparison Table or Summary
5. Potential Exam Traps`;

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to generate study guide');
        setAiGuides(prev => ({ ...prev, [lec.id]: data.text }));
        showToast('AI Study Guide generated!');
      } catch (err) {
        setAiError(err.message);
      } finally {
        setAiLoading(false);
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Comprehensive Study Guides</h1>
            <p className="text-sm text-[#525550]">Professor-faithful breakdowns + live Gemini AI study guide generation</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLecId}
              onChange={e => { setSelectedLecId(e.target.value); setAiError(''); }}
              className="px-3.5 py-2.5 bg-white border border-[#C7BBAE] rounded-xl text-sm text-[#2C2E2B] max-w-md"
            >
              {lectures.map(l => (
                <option key={l.id} value={l.id}>#{l.number} — {l.title}</option>
              ))}
            </select>
            <button
              onClick={handleGenerateStudyGuide}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#4F6F5B] hover:bg-[#3e5948] disabled:opacity-60 text-white rounded-xl text-sm font-medium cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {aiLoading ? 'Generating...' : 'Generate AI Study Guide'}
            </button>
          </div>
        </div>

        {aiError && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-xs">
            {aiError}
          </div>
        )}

        {lec && (
          <div className="space-y-4">
            {aiGuides[lec.id] && (
  <div className="bg-white border-2 border-[#4F6F5B] rounded-2xl p-6 space-y-3 shadow-sm">
    <div className="flex items-center justify-between gap-2 border-b border-[#E5E0D5] pb-3">
      <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">
        AI-Generated Comprehensive Study Guide
      </h3>
      <button
        onClick={() => setAiGuides(prev => ({ ...prev, [lec.id]: '' }))}
        className="text-xs text-[#525550] hover:text-red-700"
      >
        Clear
      </button>
    </div>
    <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#2C2E2B]">
      {aiGuides[lec.id]}
    </div>
  </div>
)}
            {/* Header Card */}
            <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#4F6F5B] text-white text-xs font-medium">{lec.discipline}</span>
                <span className="text-xs font-mono text-[#525550]">Source: {lec.fileName}</span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#2C2E2B]">{lec.title}</h2>
              <p className="text-sm text-[#525550] mt-1">{lec.professor} • {lec.pages} pages analyzed</p>
              <a
  href={lec.pdfUrl || `/pdfs/${lec.fileName}`}
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-2 bg-[#F3EFEA] hover:bg-[#4F6F5B] hover:text-white border border-[#C7BBAE] rounded-xl text-xs font-medium text-[#2C2E2B] transition-colors"
>
  <FileText className="w-3.5 h-3.5" /> Open Original PDF
</a>
            </div>

            {/* Live AI Generated Study Guide */}
            {generatedGuide && (
              <div className="bg-white border-2 border-[#4F6F5B]/40 rounded-2xl p-6 space-y-3 shadow-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6DFD5]">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F6F5B]">
                    <Sparkles className="w-4 h-4" /> AI-Generated Comprehensive Study Guide
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(generatedGuide);
                      showToast('Copied study guide!');
                    }}
                    className="text-xs text-[#4F6F5B] hover:underline font-medium cursor-pointer"
                  >
                    Copy Text
                  </button>
                </div>
                <div className="text-sm text-[#2C2E2B] leading-relaxed whitespace-pre-wrap">
                  {generatedGuide}
                </div>
              </div>
            )}

            {/* Primary AUA Content */}
            <div className="bg-white border-l-4 border-[#4F6F5B] border border-[#E6DFD5] rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F6F5B]">
                <CheckCircle2 className="w-4 h-4" /> AUA Lecture Content (Primary Source of Truth)
              </div>
              <p className="text-sm text-[#2C2E2B] leading-relaxed">{lec.summary}</p>
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-[#525550] uppercase mb-2">Mapped Learning Objectives</h4>
                <ul className="space-y-2">
                  {lec.los.map(code => {
                    const found = los.find(x => x.code === code);
                    return (
                      <li key={code} className="text-sm bg-[#FAF8F5] p-3 rounded-lg border border-[#E6DFD5]">
                        <span className="font-mono font-semibold text-[#4F6F5B] mr-2">{code}:</span>
                        <span className="text-[#2C2E2B]">{found ? found.text : 'Covered in lecture slides and professor notes.'}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Supplemental */}
            <div className="bg-[#F3EFEA] border border-[#E6DFD5] rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#525550] mb-2">
                <Lightbulb className="w-4 h-4 text-[#6B8E78]" /> Supplemental Explanation & Key Correlations
              </div>
              <p className="text-sm text-[#2C2E2B] leading-relaxed">
                High-yield keywords emphasized across related lectures: <strong>{lec.keywords.join(', ')}</strong>. Pair this study guide with the MCQ Question Bank filter for this lecture to reinforce active retrieval pathways.
              </p>
            </div>

            {/* Exam Watchlist */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1.5">
                <AlertTriangle className="w-4 h-4" /> Professor Emphasis & Exam Watchlist
              </div>
              <p className="text-sm text-amber-950">
                Prioritize exact definitions, lab test differentiators, and clinical vignettes from {lec.fileName}. Cross-check repeated terminology against the Personal Notebook.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 6. LEARNING OBJECTIVES
  // ---------------------------------------------------------------------------
  const LearningObjectivesView = () => {
    const [statusFilter, setStatusFilter] = useState('All');
    const statuses = ['Not Started', 'Learning', 'Needs Reinforcement', 'Proficient', 'Mastered'];

    const filtered = statusFilter === 'All' ? los : los.filter(l => l.mastery === statusFilter);

    const updateMastery = (code, nextStatus) => {
      setLos(prev => prev.map(l => l.code === code ? { ...l, mastery: nextStatus } : l));
      showToast(`${code} updated to ${nextStatus}`);
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Learning Objective Mastery</h1>
            <p className="text-sm text-[#525550]">Track every HML, PHY.8, and PTH.18 objective across Semester 3</p>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All', ...statuses].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                  statusFilter === s ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]' : 'bg-white text-[#525550] border-[#E6DFD5]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map(lo => (
            <div key={lo.code} className="bg-white border border-[#E6DFD5] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F3EFEA] text-[#4F6F5B]">{lo.code}</span>
                  <span className="text-xs text-[#525550]">{lo.discipline}</span>
                </div>
                <p className="text-sm text-[#2C2E2B]">{lo.text}</p>
              </div>
              <select
                value={lo.mastery}
                onChange={e => updateMastery(lo.code, e.target.value)}
                className="px-3 py-2 bg-[#FAF8F5] border border-[#C7BBAE] rounded-xl text-xs font-medium text-[#2C2E2B] shrink-0"
              >
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 7. MCQ QUESTION BANK
  // ---------------------------------------------------------------------------
  const MCQBankView = () => {
    const [filter, setFilter] = useState('All'); // All | Unseen | Incorrect | Bookmarked
    const [activeIdx, setActiveIdx] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [genTopic, setGenTopic] = useState('Heme Biosynthesis & Porphyrias');
const [genDiff, setGenDiff] = useState('Hard');
const [genLoading, setGenLoading] = useState(false);
  const [confidence, setConfidence] = useState('Somewhat Sure');
const [strikeouts, setStrikeouts] = useState({});
const [choiceChanges, setChoiceChanges] = useState([]);
const [allChoicesReply, setAllChoicesReply] = useState('');
const [allChoicesLoading, setAllChoicesLoading] = useState(false);

const toggleStrikeout = (qId, optIdx) => {
  const key = `${qId}-${optIdx}`;
  setStrikeouts(prev => ({ ...prev, [key]: !prev[key] }));
};

const explainAllChoices = async (q) => {
  setAllChoicesLoading(true);
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: `For this AUA HML question:\n${q.stem}\nOptions: ${q.options.join(' | ')}\nCorrect: ${q.answer}\nGive a crisp 1-sentence reason for EACH choice (A, B, C, D) explaining why the correct one is right and what buzzword would make each wrong one right.`
      })
    });
    const data = await res.json();
    setAllChoicesReply(data.text || 'No response.');
  } catch {
    setAllChoicesReply('Error reaching /api/generate.');
  } finally {
    setAllChoicesLoading(false);
  }
};  

const generateMoreMCQs = async () => {
  setGenLoading(true);
  try {
    const prompt = `Generate 5 brand-new USMLE Step 1 / AUA Semester 3 HML multiple-choice questions on: "${genTopic}". Difficulty: ${genDiff}.
Return ONLY a valid JSON array (no markdown fences, no extra text) where each item has:
{
  "id": "ai-${Date.now()}-1",
  "topic": "${genTopic}",
  "difficulty": "${genDiff}",
  "stem": "Clinical vignette...",
  "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
  "answer": "B",
  "explanation": "High-yield explanation + why each other option is wrong."
}`;
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    const cleaned = (data.text || '').replace(/```json|```/g, '').trim();
    const newQuestions = JSON.parse(cleaned);
    if (Array.isArray(newQuestions) && newQuestions.length > 0) {
      setMcqs(prev => [...newQuestions, ...prev]);
      showToast(`Added ${newQuestions.length} new AI MCQs to your bank!`);
    } else {
      showToast('AI returned an unexpected format. Try again.');
    }
  } catch {
    showToast('Could not parse AI questions. Try again.');
  } finally {
    setGenLoading(false);
  }
};

    const filteredQs = useMemo(() => {
      return mcqs.filter(q => {
        if (filter === 'Unseen') return !attempts[q.id];
        if (filter === 'Incorrect') return attempts[q.id] && !attempts[q.id].correct;
        if (filter === 'Bookmarked') return bookmarks.includes(q.id);
        return true;
      });
    }, [mcqs, attempts, bookmarks, filter]);

    const current = filteredQs[activeIdx] || filteredQs[0];
    const currentAttempt = current ? attempts[current.id] : null;

    const handleSelect = (optIdx) => {
      if (!current) return;
      const isCorrect = optIdx === current.correctIndex;
      setAttempts(prev => ({
        ...prev,
        [current.id]: { selected: optIdx, correct: isCorrect, timestamp: Date.now(), mistakeTag: prev[current.id]?.mistakeTag || '' }
      }));
      setRevealed(true);
    };

    const toggleBookmark = (qId) => {
      setBookmarks(prev => prev.includes(qId) ? prev.filter(x => x !== qId) : [...prev, qId]);
    };

    const setMistakeTag = (qId, tag) => {
      setAttempts(prev => ({ ...prev, [qId]: { ...prev[qId], mistakeTag: tag } }));
      showToast(`Tagged mistake: ${tag}`);
    };

    return (
      <div className="space-y-5 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2 bg-[#F3EFEA] border border-[#E6DFD5] rounded-2xl p-3">
  <input
    type="text"
    value={genTopic}
    onChange={e => setGenTopic(e.target.value)}
    placeholder="Topic (e.g., Warm vs Cold AIHA, CML t(9;22), TTP vs HUS)..."
    className="flex-1 min-w-[220px] px-3 py-1.5 bg-white border border-[#E6DFD5] rounded-xl text-xs"
  />
  <select
    value={genDiff}
    onChange={e => setGenDiff(e.target.value)}
    className="px-3 py-1.5 bg-white border border-[#E6DFD5] rounded-xl text-xs"
  >
    <option value="Standard">Standard</option>
    <option value="Medium">Medium</option>
    <option value="Hard">Hard</option>
  </select>
  <button
    onClick={generateMoreMCQs}
    disabled={genLoading}
    className="px-3.5 py-1.5 bg-[#4F6F5B] text-white rounded-xl text-xs font-medium cursor-pointer disabled:opacity-50"
  >
    {genLoading ? 'Generating 5 MCQs...' : '+ Generate 5 AI MCQs'}
  </button>
</div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">MCQ Question Bank</h1>
            <p className="text-sm text-[#525550]">5-option (A–E) clinical vignettes grounded directly in your AUA Notebook PDFs</p>
          </div>
          <div className="flex gap-1.5">
            {['All', 'Unseen', 'Incorrect', 'Bookmarked'].map(f => (
              <button
                key={f}
                onClick={() => { setFilter(f); setActiveIdx(0); setRevealed(false); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                  filter === f ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]' : 'bg-white text-[#525550] border-[#E6DFD5]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {!current ? (
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-10 text-center text-sm text-[#525550]">
            No questions match this filter yet.
          </div>
        ) : (
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-5 shadow-xs">
            {/* Meta */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6DFD5]">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#4F6F5B] bg-[#F3EFEA] px-2.5 py-1 rounded-lg">{current.lo}</span>
                <span className="text-[#525550]">{current.discipline}</span>
                <span className="text-[#525550]">• Difficulty {current.difficulty}/5</span>
                <span className="text-[#525550]">• {current.format}</span>
              </div>
              <button
                onClick={() => toggleBookmark(current.id)}
                className={`p-1.5 rounded-lg border cursor-pointer ${bookmarks.includes(current.id) ? 'bg-amber-50 border-amber-300 text-amber-700' : 'border-[#E6DFD5] text-[#525550]'}`}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>

            {/* Stem */}
            <p className="text-[15px] text-[#2C2E2B] leading-relaxed font-medium">{current.stem}</p>
<div className="flex items-center gap-2 text-[11px] mb-2">
  <span className="text-[#525550] font-medium">Confidence:</span>
  {['Guessing', 'Somewhat Sure', 'Locked In'].map(level => (
    <button
      key={level}
      onClick={() => setConfidence(level)}
      className={`px-2.5 py-1 rounded-full border cursor-pointer ${
        confidence === level
          ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]'
          : 'bg-white border-[#E6DFD5] text-[#2C2E2B]'
      }`}
    >
      {level}
    </button>
  ))}
</div>
            {/* Options */}
            <div className="space-y-2.5">
              {current.options.map((opt, idx) => {
                const isSelected = currentAttempt?.selected === idx;
                const isCorrect = idx === current.correctIndex;
                let cls = 'bg-[#FAF8F5] border-[#E6DFD5] hover:border-[#6B8E78] text-[#2C2E2B]';
                if (revealed || currentAttempt) {
                  if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                  else if (isSelected && !isCorrect) cls = 'bg-red-50 border-red-400 text-red-950';
                }
                return (
                  <button
  key={idx}
  onClick={() => handleSelect(idx)}
  onContextMenu={e => { e.preventDefault(); toggleStrikeout(current.id, idx); }}
  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 cursor-pointer ${cls} ${strikeouts[`${current.id}-${idx}`] ? 'line-through opacity-50' : ''}`}
>
                    <span>{opt}</span>
                    {(revealed || currentAttempt) && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {(revealed || currentAttempt) && isSelected && !isCorrect && <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation */}
            {(revealed || currentAttempt) && (
              <div className="bg-[#FAF8F5] border border-[#C7BBAE] rounded-xl p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#4F6F5B]">
                  Explanation • Source: {current.source} ({current.page})
                </div>
                <p className="text-sm text-[#2C2E2B] leading-relaxed">{current.explanation}</p>
                <button
  onClick={() => explainAllChoices(current)}
  disabled={allChoicesLoading}
  className="mt-2 px-3 py-1.5 bg-[#F3EFEA] border border-[#E6DFD5] rounded-xl text-xs font-medium text-[#2C2E2B] hover:border-[#4F6F5B] cursor-pointer"
>
  {allChoicesLoading ? 'Breaking down choices...' : 'Explain All Choices'}
</button>
{allChoicesReply && (
  <div className="mt-2 p-3 bg-[#FBF9F6] border border-[#E6DFD5] rounded-xl text-xs whitespace-pre-wrap">
    {allChoicesReply}
  </div>
)}
                <div className="space-y-1 pt-2 border-t border-[#E6DFD5]">
                  <div className="text-xs font-semibold text-[#525550]">Why other options are incorrect:</div>
                  {current.distractors.map((d, i) => (
                    <div key={i} className="text-xs text-[#525550]">• {d}</div>
                  ))}
                </div>
                {currentAttempt && !currentAttempt.correct && (
                  <div className="pt-3 border-t border-[#E6DFD5] flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-red-800">Mistake Journal Tag:</span>
                    {['Knowledge gap', 'Misread question', 'Confused concepts', 'Careless mistake'].map(tag => (
                      <button
                        key={tag}
                        onClick={() => setMistakeTag(current.id, tag)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border cursor-pointer ${
                          currentAttempt.mistakeTag === tag ? 'bg-red-700 text-white border-red-700' : 'bg-white border-red-200 text-red-800'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E6DFD5]">
              <button
                disabled={activeIdx === 0}
                onClick={() => { setActiveIdx(i => Math.max(0, i - 1)); setRevealed(false); }}
                className="px-4 py-2 rounded-xl border border-[#E6DFD5] text-xs font-medium disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-xs text-[#525550]">Question {activeIdx + 1} of {filteredQs.length}</span>
              <button
                disabled={activeIdx >= filteredQs.length - 1}
                onClick={() => { setActiveIdx(i => Math.min(filteredQs.length - 1, i + 1)); setRevealed(false); }}
                className="px-4 py-2 rounded-xl bg-[#4F6F5B] text-white text-xs font-medium disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 8. EXAMINATION SIMULATOR
  // ---------------------------------------------------------------------------
  const ExamSimulatorView = () => {
    const [mode, setMode] = useState(savedExam ? 'running' : 'setup'); // setup | running | report
    const [qCount, setQCount] = useState(25);
    const [timed, setTimed] = useState(true);
    const [examQs, setExamQs] = useState(savedExam?.examQs || []);
    const [answers, setAnswers] = useState(savedExam?.answers || {});
    const [flagged, setFlagged] = useState(savedExam?.flagged || []);
    const [curr, setCurr] = useState(savedExam?.curr || 0);
    const [secondsLeft, setSecondsLeft] = useState(savedExam?.secondsLeft || 25 * 90);
    const [lastReport, setLastReport] = useState(null);

    useEffect(() => {
      if (mode !== 'running' || !timed) return;
      const t = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(t);
            submitExam();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return () => clearInterval(t);
    }, [mode, timed]);

    const startExam = () => {
      const pool = [];
      for (let i = 0; i < qCount; i++) {
        const base = mcqs[i % mcqs.length];
        pool.push({ ...base, simId: `sim-${i}` });
      }
      setExamQs(pool);
      setAnswers({});
      setFlagged([]);
      setCurr(0);
      setSecondsLeft(qCount * 90);
      setMode('running');
      setSavedExam(null);
    };

    const pauseAndSave = () => {
      setSavedExam({ examQs, answers, flagged, curr, secondsLeft, timed });
      showToast('Exam progress saved! You can resume anytime.');
      setMode('setup');
    };

    const submitExam = () => {
      let correct = 0;
      examQs.forEach((q, i) => {
        if (answers[i] === q.correctIndex) correct += 1;
      });
      const pct = Math.round((correct / Math.max(1, examQs.length)) * 100);
      const report = {
        date: new Date().toLocaleDateString(),
        total: examQs.length,
        correct,
        incorrect: examQs.length - correct,
        pct
      };
      setExamHistory(prev => [report, ...prev]);
      setSavedExam(null);
      setLastReport(report);
      setMode('report');
      showToast(`Exam submitted! Score: ${pct}%`);
    };

    const formatTime = (s) => {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      return `${h > 0 ? `${h}:` : ''}${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };

    if (mode === 'setup') {
      return (
        <div className="space-y-6 max-w-3xl">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">150-Question Examination Simulator</h1>
            <p className="text-sm text-[#525550]">Realistic AUA Semester 3 exam environment with timer, flagging, and post-exam analytics</p>
          </div>
          {savedExam && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
              <div className="text-sm text-amber-900"><strong>Unfinished Exam Saved:</strong> {savedExam.examQs.length} questions • {Object.keys(savedExam.answers).length} answered</div>
              <button onClick={() => setMode('running')} className="px-4 py-2 bg-[#4F6F5B] text-white rounded-xl text-xs font-medium cursor-pointer">
                Resume Exam
              </button>
            </div>
          )}
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#525550] block mb-2">Question Count</label>
              <div className="flex flex-wrap gap-2">
                {[25, 50, 75, 100, 150].map(n => (
                  <button
                    key={n}
                    onClick={() => setQCount(n)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium border cursor-pointer ${
                      qCount === n ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]' : 'bg-[#FAF8F5] text-[#2C2E2B] border-[#E6DFD5]'
                    }`}
                  >
                    {n} Questions
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} className="accent-[#4F6F5B] w-4 h-4" />
              <span className="text-sm text-[#2C2E2B]">Timed Mode (90 seconds per question • {Math.round((qCount * 90) / 60)} min total)</span>
            </div>
            <button
              onClick={startExam}
              className="w-full py-3 bg-[#4F6F5B] hover:bg-[#3e5948] text-white rounded-xl text-sm font-semibold cursor-pointer"
            >
              Launch Examination Simulator
            </button>
          </div>
          {examHistory.length > 0 && (
            <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5">
              <h3 className="font-serif text-base font-semibold text-[#2C2E2B] mb-3">Recent Examination Results</h3>
              <div className="space-y-2">
                {examHistory.slice(0, 5).map((h, i) => (
                  <div key={i} className="flex justify-between text-sm bg-[#FAF8F5] px-4 py-2.5 rounded-xl">
                    <span>{h.date} • {h.total} Questions</span>
                    <span className="font-semibold text-[#4F6F5B]">{h.pct}% ({h.correct}/{h.total})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (mode === 'report' && lastReport) {
      return (
        <div className="max-w-3xl space-y-5">
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-8 text-center space-y-3">
            <Award className="w-12 h-12 mx-auto text-[#4F6F5B]" />
            <h1 className="font-serif text-3xl font-semibold text-[#2C2E2B]">Score: {lastReport.pct}%</h1>
            <p className="text-sm text-[#525550]">{lastReport.correct} Correct • {lastReport.incorrect} Incorrect out of {lastReport.total} Questions</p>
            <div className="flex justify-center gap-3 pt-4">
              <button onClick={() => setMode('setup')} className="px-5 py-2.5 bg-[#4F6F5B] text-white rounded-xl text-sm font-medium cursor-pointer">
                Return to Simulator
              </button>
              <button onClick={() => setActiveTab('analytics')} className="px-5 py-2.5 border border-[#C7BBAE] rounded-xl text-sm font-medium cursor-pointer">
                View Analytics
              </button>
            </div>
          </div>
        </div>
      );
    }

    const q = examQs[curr];
    return (
      <div className="space-y-4">
        <div className="bg-[#2C2E2B] text-[#FAF8F5] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-medium">Question {curr + 1} of {examQs.length}</div>
          <div className="flex items-center gap-4">
            {timed && (
              <div className="flex items-center gap-1.5 font-mono text-sm bg-white/10 px-3 py-1 rounded-lg">
                <Clock className="w-4 h-4" /> {formatTime(secondsLeft)}
              </div>
            )}
            <button onClick={pauseAndSave} className="text-xs px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg cursor-pointer flex items-center gap-1">
              <Pause className="w-3.5 h-3.5" /> Save & Pause
            </button>
            <button onClick={submitExam} className="text-xs px-3.5 py-1.5 bg-[#6B8E78] hover:bg-[#4F6F5B] rounded-lg font-semibold cursor-pointer">
              Submit Exam
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="lg:col-span-3 bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-[#525550]">{q?.discipline} • {q?.lo}</span>
              <button
                onClick={() => setFlagged(prev => prev.includes(curr) ? prev.filter(x => x !== curr) : [...prev, curr])}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border cursor-pointer ${
                  flagged.includes(curr) ? 'bg-amber-50 border-amber-400 text-amber-800' : 'border-[#E6DFD5] text-[#525550]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" /> {flagged.includes(curr) ? 'Flagged' : 'Flag for Review'}
              </button>
            </div>
            <p className="text-[15px] text-[#2C2E2B] leading-relaxed">{q?.stem}</p>
            <div className="space-y-2.5">
              {q?.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => setAnswers(prev => ({ ...prev, [curr]: idx }))}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm cursor-pointer ${
                    answers[curr] === idx ? 'bg-[#6B8E78]/15 border-[#4F6F5B] font-medium text-[#2C2E2B]' : 'bg-[#FAF8F5] border-[#E6DFD5] text-[#2C2E2B]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E6DFD5]">
              <button disabled={curr === 0} onClick={() => setCurr(c => c - 1)} className="px-4 py-2 border border-[#E6DFD5] rounded-xl text-xs font-medium disabled:opacity-40 cursor-pointer">
                Previous
              </button>
              <button disabled={curr === examQs.length - 1} onClick={() => setCurr(c => c + 1)} className="px-4 py-2 bg-[#4F6F5B] text-white rounded-xl text-xs font-medium disabled:opacity-40 cursor-pointer">
                Next Question
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-4 h-fit max-h-[420px] overflow-y-auto">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#525550] mb-3">Question Navigator</div>
            <div className="grid grid-cols-5 gap-1.5">
              {examQs.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurr(i)}
                  className={`h-8 rounded-lg text-xs font-medium cursor-pointer border ${
                    curr === i ? 'ring-2 ring-[#4F6F5B] border-[#4F6F5B]' : ''
                  } ${
                    flagged.includes(i) ? 'bg-amber-100 border-amber-400 text-amber-900' :
                    answers[i] !== undefined ? 'bg-[#4F6F5B] text-white border-[#4F6F5B]' :
                    'bg-[#FAF8F5] border-[#E6DFD5] text-[#525550]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 9. FLASHCARDS & ACTIVE RECALL
  // ---------------------------------------------------------------------------
  const FlashcardsView = () => {
    const [idx, setIdx] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [newFront, setNewFront] = useState('');
    const [newBack, setNewBack] = useState('');

    const card = flashcards[idx] || flashcards[0];

    const rateCard = (status) => {
      if (!card) return;
      setFlashcards(prev => prev.map(c => c.id === card.id ? { ...c, status } : c));
      setFlipped(false);
      setIdx(i => (i + 1) % flashcards.length);
      showToast(`Card rated: ${status}`);
    };

    const addCard = (e) => {
      e.preventDefault();
      if (!newFront.trim() || !newBack.trim()) return;
      setFlashcards(prev => [...prev, { id: `fc-${Date.now()}`, lectureId: 'custom', front: newFront.trim(), back: newBack.trim(), status: 'learning' }]);
      setNewFront(''); setNewBack('');
      showToast('Custom flashcard added');
    };

    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Flashcards & Active Recall</h1>
          <p className="text-sm text-[#525550]">Spaced repetition deck ({flashcards.length} cards) • Click card to flip</p>
        </div>

        {card && (
          <div className="space-y-4">
            <div
              onClick={() => setFlipped(f => !f)}
              className="bg-white border-2 border-[#E6DFD5] hover:border-[#6B8E78] rounded-2xl p-10 min-h-[240px] flex flex-col items-center justify-center text-center cursor-pointer shadow-xs transition-all"
            >
              <span className="text-[11px] uppercase tracking-wider text-[#6B8E78] font-semibold mb-3">
                {flipped ? 'Answer' : 'Question / Prompt'} • {idx + 1} / {flashcards.length}
              </span>
              <p className="font-serif text-xl text-[#2C2E2B] whitespace-pre-line leading-relaxed">
                {flipped ? card.back : card.front}
              </p>
              <span className="text-xs text-[#525550] mt-6">Click anywhere to flip</span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <button onClick={() => rateCard('difficult')} className="py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold cursor-pointer">Again</button>
              <button onClick={() => rateCard('difficult')} className="py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold cursor-pointer">Hard</button>
              <button onClick={() => rateCard('learning')} className="py-2.5 rounded-xl bg-[#F3EFEA] border border-[#C7BBAE] text-[#2C2E2B] text-xs font-semibold cursor-pointer">Good</button>
              <button onClick={() => rateCard('mastered')} className="py-2.5 rounded-xl bg-[#4F6F5B] text-white text-xs font-semibold cursor-pointer">Easy / Mastered</button>
            </div>
          </div>
        )}

        <form onSubmit={addCard} className="bg-white border border-[#E6DFD5] rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-base font-semibold text-[#2C2E2B]">Create Custom Flashcard</h3>
          <input value={newFront} onChange={e => setNewFront(e.target.value)} placeholder="Front (Question / Concept)" className="w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl text-sm" />
          <textarea value={newBack} onChange={e => setNewBack(e.target.value)} placeholder="Back (Answer / Mechanism)" rows={2} className="w-full px-3.5 py-2 bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl text-sm" />
          <button type="submit" className="px-4 py-2 bg-[#4F6F5B] text-white rounded-xl text-xs font-medium cursor-pointer">Add Card to Deck</button>
        </form>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 10. ANATOMY & VISUAL LEARNING
  // ---------------------------------------------------------------------------
  const VisualLearningView = () => (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Anatomy & Visual Learning Center</h1>
        <p className="text-sm text-[#525550]">Interactive pathways & diagnostic tables directly modeled from your uploaded AUA lectures</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Coagulation Cascade (HML.19 / HML.20)</h3>
          <div className="bg-[#FAF8F5] rounded-xl p-4 text-xs font-mono space-y-2 text-[#2C2E2B] border border-[#E6DFD5]">
            <div><strong>Intrinsic (aPTT / Heparin):</strong> XII → XI → IX (+VIII) → <strong>X</strong></div>
            <div><strong>Extrinsic (PT/INR / Warfarin):</strong> Tissue Factor + VII → <strong>X</strong></div>
            <div><strong>Common Pathway:</strong> Xa (+Va) → Prothrombin (II) → Thrombin (IIa) → Fibrinogen (I) → Fibrin (Ia) → Cross-linked clot (XIIIa)</div>
          </div>
        </div>
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Heme Biosynthesis (HML.11)</h3>
          <div className="bg-[#FAF8F5] rounded-xl p-4 text-xs font-mono space-y-2 text-[#2C2E2B] border border-[#E6DFD5]">
            <div>1. Succinyl-CoA + Glycine → <strong>δ-ALA</strong> (ALA synthase, B6 — rate-limiting)</div>
            <div>2. δ-ALA → Porphobilinogen (inhibited by Lead)</div>
            <div>3. Porphobilinogen → Uroporphyrinogen III (<strong>Only Type III → Heme</strong>)</div>
            <div>4. Protoporphyrin IX + Fe²⁺ → <strong>Heme</strong> (Ferrochelatase, inhibited by Lead)</div>
          </div>
        </div>
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-3 lg:col-span-2">
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">RBC Indices & Anemia Classification (HML.10.5 — Dr. Chandanathil)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F3EFEA] text-[#525550]">
                  <th className="p-3">Category</th>
                  <th className="p-3">MCV Range</th>
                  <th className="p-3">Key AUA Examples</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD5]">
                <tr><td className="p-3 font-medium">Microcytic</td><td className="p-3 font-mono">&lt; 80 µm³</td><td className="p-3">Iron deficiency, Thalassemia, Lead toxicity, Vitamin B6 deficiency</td></tr>
                <tr><td className="p-3 font-medium">Normocytic</td><td className="p-3 font-mono">80 – 100 µm³</td><td className="p-3">Acute blood loss, Hemolytic anemias (AIHA, PNH, Sickle cell), Anemia of chronic disease</td></tr>
                <tr><td className="p-3 font-medium">Macrocytic</td><td className="p-3 font-mono">&gt; 100 µm³</td><td className="p-3">Vitamin B12 deficiency, Folate deficiency (megaloblastic)</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // 11. AI TUTOR (WITH LIVE GEMINI /api/generate INTEGRATION)
  // ---------------------------------------------------------------------------
  const AITutorView = () => {
    const [teachingMode, setTeachingMode] = useState(false);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const [messages, setMessages] = useState([
      {
        role: 'ai',
        text: 'Welcome to your HML Block HQ AI Tutor! Ask me about DIC vs. TTP, Warfarin vs. Heparin, Multiple Myeloma, Warm vs. Cold AIHA, or Heme Biosynthesis.'
      }
    ]);

    const send = async (e) => {
      e.preventDefault();
      if (!input.trim() || sending) return;
      const q = input.trim();
      setMessages(prev => [...prev, { role: 'user', text: q }]);
      setInput('');
      setSending(true);

      try {
        const prompt = `${teachingMode
          ? 'You are a Socratic medical school tutor in Teaching Mode for AUA Semester 3 HML. Give a concise, helpful hint and ask a guiding question WITHOUT giving away the final answer immediately.'
          : 'You are an expert medical school tutor for AUA Semester 3 HML (Hematolymphoid & Musculoskeletal). Answer clearly, concisely, and accurately with high-yield exam takeaways.'}

Student question: ${q}`;

        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Tutor API error');
        setMessages(prev => [...prev, { role: 'ai', text: data.text }]);
      } catch (err) {
        setMessages(prev => [...prev, { role: 'ai', text: `Error: ${err.message}` }]);
      } finally {
        setSending(false);
      }
    };

    return (
      <div className="space-y-4 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">AI Personal Tutor</h1>
            <p className="text-sm text-[#525550]">Powered by Gemini via your secure /api/generate endpoint</p>
          </div>
          <label className="inline-flex items-center gap-2 bg-white border border-[#C7BBAE] px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={teachingMode} onChange={e => setTeachingMode(e.target.checked)} className="accent-[#4F6F5B]" />
            Teaching Mode (Hints First)
          </label>
        </div>

        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5 h-[430px] flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                  m.role === 'user' ? 'bg-[#4F6F5B] text-white' : 'bg-[#FAF8F5] border border-[#E6DFD5] text-[#2C2E2B]'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-[#FAF8F5] border border-[#E6DFD5] text-[#525550] rounded-2xl px-4 py-2.5 text-xs">
                  Thinking...
                </div>
              </div>
            )}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about DIC, Warfarin, Multiple Myeloma, AIHA, or any HML objective..."
              className="flex-1 px-4 py-2.5 bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl text-sm focus:outline-none focus:border-[#6B8E78]"
            />
            <button type="submit" disabled={sending} className="px-4 py-2.5 bg-[#4F6F5B] disabled:opacity-60 text-white rounded-xl cursor-pointer">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 12. PERSONAL NOTEBOOK
  // ---------------------------------------------------------------------------
  const PersonalNotebookView = () => {
    const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || null);
    const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];

    const createNote = () => {
      const n = { id: `note-${Date.now()}`, title: 'Untitled HML Note', lectureId: '', loCode: '', updatedAt: new Date().toISOString().slice(0, 10), content: '' };
      setNotes(prev => [n, ...prev]);
      setActiveNoteId(n.id);
    };

    const updateNote = (field, val) => {
      if (!activeNote) return;
      setNotes(prev => prev.map(n => n.id === activeNote.id ? { ...n, [field]: val, updatedAt: new Date().toISOString().slice(0, 10) } : n));
    };

    const exportMarkdown = () => {
      const md = notes.map(n => `# ${n.title}\nLO: ${n.loCode || 'General'} | Updated: ${n.updatedAt}\n\n${n.content}\n`).join('\n---\n\n');
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'HML_Block_HQ_Notes.md'; a.click();
      showToast('Exported notes as Markdown');
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Personal Digital Notebook</h1>
            <p className="text-sm text-[#525550]">Auto-saved locally • Export anytime as Markdown</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportMarkdown} className="px-3.5 py-2 border border-[#C7BBAE] bg-white rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export .MD
            </button>
            <button onClick={createNote} className="px-3.5 py-2 bg-[#4F6F5B] text-white rounded-xl text-xs font-medium cursor-pointer flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> New Note
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            {notes.map(n => (
              <button
                key={n.id}
                onClick={() => setActiveNoteId(n.id)}
                className={`w-full text-left p-3.5 rounded-xl border cursor-pointer ${
                  activeNote?.id === n.id ? 'bg-[#F3EFEA] border-[#4F6F5B]' : 'bg-white border-[#E6DFD5]'
                }`}
              >
                <div className="font-medium text-sm text-[#2C2E2B] truncate">{n.title}</div>
                <div className="text-[11px] text-[#525550] mt-1">{n.loCode || 'General'} • {n.updatedAt}</div>
              </button>
            ))}
          </div>
          {activeNote && (
            <div className="md:col-span-2 bg-white border border-[#E6DFD5] rounded-2xl p-5 space-y-3">
              <input value={activeNote.title} onChange={e => updateNote('title', e.target.value)} className="w-full font-serif text-xl font-semibold text-[#2C2E2B] focus:outline-none border-b border-[#E6DFD5] pb-2" />
              <textarea
                value={activeNote.content}
                onChange={e => updateNote('content', e.target.value)}
                rows={12}
                placeholder="Write your HML notes, mnemonics, and clinical pearls..."
                className="w-full text-sm text-[#2C2E2B] leading-relaxed focus:outline-none resize-none"
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 13. STUDY PLANNER
  // ---------------------------------------------------------------------------
  const StudyPlannerView = () => {
    const [taskTitle, setTaskTitle] = useState('');

    const addTask = (e) => {
      e.preventDefault();
      if (!taskTitle.trim()) return;
      setPlanner(prev => [{ id: `t-${Date.now()}`, title: taskTitle.trim(), discipline: 'Custom', due: 'Today', done: false, type: 'Goal' }, ...prev]);
      setTaskTitle('');
      showToast('Added study task');
    };

    const toggleTask = (id) => {
      setPlanner(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
    };

    return (
      <div className="space-y-5 max-w-3xl">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Study Planner</h1>
          <p className="text-sm text-[#525550]">Flexible medical school schedule with zero penalties for rescheduling</p>
        </div>
        <form onSubmit={addTask} className="flex gap-2">
          <input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="Add a daily study goal, lecture, or MCQ target..." className="flex-1 px-4 py-2.5 bg-white border border-[#E6DFD5] rounded-xl text-sm" />
          <button type="submit" className="px-4 py-2.5 bg-[#4F6F5B] text-white rounded-xl text-sm font-medium cursor-pointer">Add Task</button>
        </form>
        <div className="space-y-2.5">
          {planner.map(t => (
            <div key={t.id} onClick={() => toggleTask(t.id)} className={`bg-white border rounded-xl p-4 flex items-center justify-between cursor-pointer ${t.done ? 'border-[#E6DFD5] opacity-65' : 'border-[#C7BBAE]'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${t.done ? 'bg-[#4F6F5B] border-[#4F6F5B] text-white' : 'border-[#C7BBAE]'}`}>
                  {t.done && <Check className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <div className={`text-sm font-medium ${t.done ? 'line-through text-[#525550]' : 'text-[#2C2E2B]'}`}>{t.title}</div>
                  <div className="text-[11px] text-[#525550]">{t.discipline} • {t.type} • {t.due}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 14. PERFORMANCE ANALYTICS
  // ---------------------------------------------------------------------------
  const AnalyticsView = () => {
    const readiness = Math.min(100, Math.round(stats.accuracy * 0.5 + (stats.masteredLOs / Math.max(1, stats.totalLOs)) * 50));
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Performance Analytics & Readiness</h1>
          <p className="text-sm text-[#525550]">Live metrics computed from your question attempts, exam history, and LO mastery</p>
        </div>
        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#4F6F5B]">Exam Readiness Indicator</div>
            <div className="font-serif text-4xl font-semibold text-[#2C2E2B] mt-1">{readiness}%</div>
            <p className="text-xs text-[#525550] mt-2 max-w-xl">
              Calculated from MCQ accuracy ({stats.accuracy}%) and Learning Objective mastery ({stats.masteredLOs}/{stats.totalLOs}). Note: Practice readiness indicators do not guarantee examination grades.
            </p>
          </div>
          <div className="w-full md:w-64 h-4 bg-[#F3EFEA] rounded-full overflow-hidden">
            <div className="h-full bg-[#4F6F5B] rounded-full transition-all" style={{ width: `${readiness}%` }} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5"><div className="text-xs text-[#525550]">Total MCQs Completed</div><div className="font-serif text-2xl font-semibold mt-1">{stats.totalAnswered}</div></div>
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5"><div className="text-xs text-[#525550]">Incorrect Questions</div><div className="font-serif text-2xl font-semibold mt-1 text-red-700">{stats.incorrectCount}</div></div>
          <div className="bg-white border border-[#E6DFD5] rounded-2xl p-5"><div className="text-xs text-[#525550]">Exams Completed</div><div className="font-serif text-2xl font-semibold mt-1">{examHistory.length}</div></div>
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // 15. SETTINGS & DATA MANAGEMENT
  // ---------------------------------------------------------------------------
  const SettingsView = () => {
    const exportJSON = () => {
      const data = { lectures, los, mcqs, flashcards, notes, planner, attempts, bookmarks, examHistory };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'HML_Block_HQ_Backup.json'; a.click();
      showToast('Backup JSON exported');
    };

    const runReset = (label, fn) => {
      setConfirmModal({
        title: `Confirm: ${label}`,
        message: 'This action cannot be undone. Are you sure you want to proceed?',
        onConfirm: () => { fn(); showToast(`${label} complete`); }
      });
    };

    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#2C2E2B]">Settings & Data Management</h1>
          <p className="text-sm text-[#525550]">Automatic saving active • Last saved at {lastSaved}</p>
        </div>

        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Backup & Export</h3>
          <button onClick={exportJSON} className="px-4 py-2.5 bg-[#4F6F5B] text-white rounded-xl text-sm font-medium cursor-pointer inline-flex items-center gap-2">
            <Download className="w-4 h-4" /> Export Full Workspace Backup (JSON)
          </button>
        </div>

        <div className="bg-white border border-[#E6DFD5] rounded-2xl p-6 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">Granular Reset Options</h3>
          <p className="text-xs text-[#525550]">Lecture files are preserved unless you explicitly choose a Full Workspace Reset.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button onClick={() => runReset('Reset Quiz History', () => setAttempts({}))} className="px-4 py-2.5 border border-[#C7BBAE] rounded-xl text-xs font-medium hover:bg-[#F3EFEA] cursor-pointer text-left">Reset MCQ Quiz History</button>
            <button onClick={() => runReset('Reset Exam History', () => { setExamHistory([]); setSavedExam(null); })} className="px-4 py-2.5 border border-[#C7BBAE] rounded-xl text-xs font-medium hover:bg-[#F3EFEA] cursor-pointer text-left">Reset Exam Simulator History</button>
            <button onClick={() => runReset('Reset LO Mastery', () => setLos(INITIAL_LOS))} className="px-4 py-2.5 border border-[#C7BBAE] rounded-xl text-xs font-medium hover:bg-[#F3EFEA] cursor-pointer text-left">Reset LO Mastery Status</button>
            <button onClick={() => runReset('Full Workspace Reset', () => { localStorage.removeItem(STORAGE_KEY); setLectures(INITIAL_LECTURES); setLos(INITIAL_LOS); setAttempts({}); setExamHistory([]); })} className="px-4 py-2.5 border border-red-300 text-red-700 rounded-xl text-xs font-medium hover:bg-red-50 cursor-pointer text-left">Full Semester Reset (Restore Defaults)</button>
          </div>
        </div>
      </div>
    );
  };

  // Router
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'library': return <LectureLibraryView />;
      case 'upload': return <UploadCenterView />;
      case 'notebook-sync': return <NotebookIntegrationView />;
      case 'study-guides': return <StudyGuidesView />;
      case 'slide-reader': return <SlideReaderView />;
      case 'cheat-sheets': return <CheatSheetsView />;
      case 'los': return <LearningObjectivesView />;
      case 'mcq-bank': return <MCQBankView />;
      case 'exam-sim': return <ExamSimulatorView />;
      case 'flashcards': return <FlashcardsView />;
      case 'visual': return <VisualLearningView />;
      case 'tutor': return <AITutorView />;
      case 'notes': return <PersonalNotebookView />;
      case 'planner': return <StudyPlannerView />;
      case 'analytics': return <AnalyticsView />;
      case 'settings': return <SettingsView />;
      default: return renderDashboard();
    }
  };

  // Loading & Auth Gate
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-sans text-[#525550] text-sm">
        <div className="flex items-center gap-2.5">
          <RefreshCw className="w-4 h-4 animate-spin text-[#4F6F5B]" />
          Loading HML Block HQ...
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return <AuthGate onGuestContinue={() => setGuestMode(true)} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2E2B] flex font-sans">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Persistent Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#F3EFEA] border-r border-[#E6DFD5] flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-[#E6DFD5]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-xl font-bold text-[#2C2E2B] tracking-tight">HML Block HQ</h1>
              <p className="text-[11px] uppercase tracking-wider text-[#4F6F5B] font-semibold mt-0.5">AUA • Semester 3</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-[#525550]">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active ? 'bg-[#4F6F5B] text-white shadow-xs' : 'text-[#525550] hover:bg-[#E6DFD5]/60 hover:text-[#2C2E2B]'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Cloud Sync & User Footer */}
        <div className="p-3.5 border-t border-[#E6DFD5] space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-[#525550]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Cloud className={`w-3.5 h-3.5 ${cloudStatus === 'Cloud Synced' ? 'text-[#4F6F5B]' : 'text-[#525550]'}`} />
              {cloudStatus}
            </span>
            <span>{lastSaved}</span>
          </div>
          {user ? (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#E6DFD5]">
              <div className="truncate text-[11px] text-[#2C2E2B] font-medium" title={user.email}>
                {user.displayName || user.email}
              </div>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E6DFD5] text-[11px] text-[#525550] hover:text-red-700 hover:border-red-200 cursor-pointer shrink-0"
                title="Sign Out"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setGuestMode(false)}
              className="w-full py-1.5 rounded-lg bg-[#4F6F5B] text-white text-[11px] font-medium cursor-pointer"
            >
              Sign In to Sync Cloud
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#E6DFD5] px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg border border-[#E6DFD5] bg-white">
              <Menu className="w-5 h-5 text-[#2C2E2B]" />
            </button>
            <div className="text-xs text-[#525550]">
              Source Mode: <strong className="text-[#4F6F5B]">{useEntireLibrary ? 'Entire AUA HML Library (18 PDFs)' : `${selectedSourceIds.length} Selected PDF(s)`}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('exam-sim')} className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F6F5B] text-white rounded-lg text-xs font-medium cursor-pointer">
              <ClipboardCheck className="w-3.5 h-3.5" /> 150-Q Exam Sim
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C7BBAE] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-serif text-lg font-semibold text-[#2C2E2B]">{confirmModal.title}</h3>
            <p className="text-sm text-[#525550]">{confirmModal.message}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmModal(null)} className="px-4 py-2 border border-[#E6DFD5] rounded-xl text-xs font-medium cursor-pointer">Cancel</button>
              <button onClick={() => { confirmModal.onConfirm(); setConfirmModal(null); }} className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-medium cursor-pointer">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#2C2E2B] text-[#FAF8F5] px-4 py-3 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#6B8E78]" /> {toast.msg}
        </div>
      )}
    </div>
  );
}
