export const areas={records:"Medical records",images:"Medical images",signals:"Body signals"};
export const stages=Object.fromEntries(["early research","separate people","tried in care","shown to help","in use"]
  .map((name,i)=>[String(i+1),"Stage "+(i+1)+", "+name]));
export const checks=["Real people","Final test on a quantum computer","Fair comparison","Tested on a separate source","Peer reviewed","Data and code"];
export const studies=[
  {
    "id": "QUPER-2026-001",
    "area": "records",
    "stage": "1",
    "title": "Clinical data classification with noisy intermediate scale quantum computers",
    "authors": "Moradi S, Brandner C, Spielvogel C, Krajnc D, Hillmich S, Wille R, Drexler W, Papp L",
    "journal": "Scientific Reports",
    "year": "2022",
    "doi": "10.1038/s41598-022-05971-9",
    "data": "134 transplant records, 569 breast lump records, 300 heart failure records. Real patient data.",
    "hardware": "IBMQ Melbourne, 15 qubits",
    "result": "Best quantum against best usual: transplant survival 0.69 against 0.71, breast lumps 0.93 against 0.93, heart failure 0.60 against 0.58",
    "summary": "On stored records, the quantum computer did about as well as the usual computer methods. This is early research, and today's tests remain the ones to rely on.",
    "checks": [
      "Yes",
      "Yes",
      "Yes",
      "No",
      "Yes",
      "Yes"
    ]
  },
  {
    "id": "QUPER-2026-002",
    "area": "images",
    "stage": "1",
    "title": "Benchmarking MedMNIST dataset on real quantum hardware",
    "authors": "Singh G, Jin H, Merz KM",
    "journal": "Scientific Reports",
    "year": "2026",
    "doi": "10.1038/s41598-026-35605-3",
    "data": "8 image sets, 156 to 1,000 test images per set on the quantum computer. Real patient data.",
    "hardware": "IBM Cleveland, 127 qubits",
    "result": "the usual methods were higher on all eight image sets. Quantum 0.622 to 0.826, best usual 0.750 to 0.998.",
    "summary": "The quantum computer could sort some medical images, and the usual methods did it better. This is early research, and a scan should still be read in the usual way.",
    "checks": [
      "Yes",
      "Yes",
      "Partly",
      "No",
      "Yes",
      "Yes"
    ]
  },
  {
    "id": "QUPER-2026-003",
    "area": "signals",
    "stage": "1",
    "title": "QBioBench: benchmark of quantum machine learning for peripheral biosignals on real hardware",
    "authors": "Sokol M, Hejda J, Volf P, Kutílek P",
    "journal": "Quantum Science and Technology",
    "year": "2026",
    "doi": "10.1088/2058-9565/aeb71e",
    "data": "Sleep apnoea, 510 minutes from 35 test recordings. Heart tracing, 512 test records from 504 patients. Real patient data.",
    "hardware": "IBM Phoenix (Nighthawk r2), 120 qubits",
    "result": "the matched usual method was higher in every quantum run. Closest: sleep apnoea, 0.797 against 0.809.",
    "summary": "The usual method read the heart and sleep signals better, and one quantum run for sleep apnoea came close. This is early research, and today's sleep and heart tests remain the ones to rely on.",
    "checks": [
      "Yes",
      "Yes",
      "Yes",
      "No",
      "Yes",
      "Yes"
    ]
  }
];
