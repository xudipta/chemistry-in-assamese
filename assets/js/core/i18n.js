/* Language support.
   - Which content language the reader chose ('as' = Assamese, the default; 'en' = English), remembered in the browser,
     overridable with ?lang=en, and exposed as <html data-lang="…"> so CSS and animations can read it.
   - The header switch.
   - Chem.i18n.t(assamese, english): picks the right string for the few UI strings that depend on the language.
   A chapter lists the languages it is available in with "langs" in content/catalog.json (default ["as"]).
   Chapter text lives in content/<class>/<chapter>/chapter.json (Assamese) and chapter.<code>.json (other languages). */
(function (global) {
  'use strict';
  var C = global.Chem, KEY = 'chem-as-lang', LANGS = ['as', 'en'], DEFAULT = 'as';
  var cur = DEFAULT, listeners = [], sw = null;

  function valid(l) { return LANGS.indexOf(l) >= 0; }
  function stored() { try { var v = global.localStorage.getItem(KEY); return valid(v) ? v : null; } catch (e) { return null; } }
  function save(l) { try { global.localStorage.setItem(KEY, l); } catch (e) { /* private mode etc. */ } }
  function apply(l) { cur = l; document.documentElement.setAttribute('data-lang', l); }

  /* ?lang=en wins and is remembered; otherwise the saved choice; otherwise Assamese */
  (function init() {
    var q = new URLSearchParams(global.location.search).get('lang');
    if (valid(q)) { save(q); apply(q); } else apply(stored() || DEFAULT);
  })();

  /* Interface labels (not chapter content): English text -> Assamese. Used by ui(), by the animation controls and by
     elements marked data-ui in the page. Anything not listed stays as written. First draft; needs teacher review. */
  var UI = {
    "Print chapter": "অধ্যায় প্ৰিণ্ট কৰক",
    "Save this chapter for offline": "এই অধ্যায় অফলাইনৰ বাবে সংৰক্ষণ কৰক",
    "Search chapters and terms": "অধ্যায় আৰু শব্দ বিচাৰক",
    "Subject area": "বিষয়ৰ ক্ষেত্ৰ",
    "Status": "অৱস্থা",
    "All areas": "সকলো ক্ষেত্ৰ",
    "All": "সকলো",
    "Ready": "সাজু",
    "Continue where you left off": "য'ৰ পৰা এৰিছিলে তাৰ পৰা আগবাঢ়ক",
    "Last opened chapter": "শেহতীয়াকৈ খোলা অধ্যায়",
    "Continue →": "আগবাঢ়ক →",
    "Open again →": "আকৌ খোলক →",
    "No chapters match your filters.": "আপোনাৰ ফিল্টাৰৰ লগত মিলা কোনো অধ্যায় নাই।",
    "Matching chapters": "মিলা অধ্যায়",
    "Matching terms": "মিলা শব্দ",
    "No matching terms.": "মিলা কোনো শব্দ নাই।",
    "Quiz progress": "কুইজৰ অগ্ৰগতি",
    "Quick revision": "দ্ৰুত পুনৰাবৃত্তি",
    "← Back to chapter": "← অধ্যায়লৈ উভতি যাওক",
    "Print": "প্ৰিণ্ট কৰক",
    "Key formulas, reactions and tips": "মূল সূত্ৰ, বিক্ৰিয়া আৰু টিপ",
    "Read": "পঢ়া হ'ল",
    "Best score": "শ্ৰেষ্ঠ নম্বৰ",
    "Reset my progress": "মোৰ অগ্ৰগতি মচক",
    "Progress is saved only in this browser.": "অগ্ৰগতি কেৱল এই ব্ৰাউজাৰতে সংৰক্ষিত হয়।",
    "Delete the saved progress (sections read, completed chapters and quiz scores) from this browser?": "এই ব্ৰাউজাৰত সংৰক্ষিত অগ্ৰগতি (পঢ়া অংশ, সম্পূৰ্ণ অধ্যায় আৰু কুইজৰ নম্বৰ) মচিবনে?",
    "Try it": "নিজে কৰি চাওক",
    "Physical chemistry": "ভৌতিক ৰসায়ন",
    "Inorganic chemistry": "অজৈৱ ৰসায়ন",
    "Organic chemistry": "জৈৱ ৰসায়ন",
    "General chemistry": "সাধাৰণ ৰসায়ন",
    "Key idea": "মূল কথা",
    "Text & spacing": "লিখনি আৰু ব্যৱধান",
    "Text size": "আখৰৰ আকাৰ",
    "Smaller text": "আখৰ সৰু কৰক",
    "Larger text": "আখৰ ডাঙৰ কৰক",
    "Line spacing": "শাৰীৰ ব্যৱধান",
    "Compact": "সংকুচিত",
    "Normal": "সাধাৰণ",
    "Relaxed": "প্ৰশস্ত",
    "Focus mode": "ফোকাছ ম'ড",
    "On": "চালু",
    "Off": "বন্ধ",
    "Reset text settings": "ছেটিং পূৰ্ববৎ কৰক",
    "Exit focus mode": "ফোকাছ ম'ড বন্ধ কৰক",
    "Reading comfort settings": "পঢ়াৰ সুবিধাৰ ছেটিং",
    "Hundreds": "শতক",
    "Tens": "দশক",
    "Ones": "একক",
    "▶ Play": "▶ চলাওক",
    "Assamese": "অসমীয়া",
    "English": "ইংৰাজী",
    "Meaning": "অৰ্থ",
    "Chemistry in Assamese": "অসমীয়াত ৰসায়ন",
    "Substance": "পদাৰ্থ",
    "Student": "ছাত্ৰ",
    "Example": "উদাহৰণ",
    "Conversion": "ৰূপান্তৰ",
    "Next step": "পিছৰ খাপ",
    "Reset": "পুনৰ আৰম্ভ",
    "Compound": "যৌগ",
    "⏸ Pause": "⏸ বিৰতি",
    "Particles/sec": "কণা/ছেকেণ্ড",
    "Fire close-up particles": "ওচৰৰ পৰা কণা নিক্ষেপ কৰক",
    "Clear counts": "গণনা মচক",
    "Metal": "ধাতু",
    "Intensity": "তীব্ৰতা",
    "From": "পৰা",
    "Run ▶": "চলাওক ▶",
    "3 → 2 (Balmer, red)": "3 → 2 (বামাৰ, ৰঙা)",
    "4 → 2 (Balmer)": "4 → 2 (বামাৰ)",
    "2 → 1 (Lyman)": "2 → 1 (লাইমেন)",
    "1 → 3 (absorption)": "1 → 3 (শোষণ)",
    "Object": "বস্তু",
    "Particle": "কণা",
    "Orbital": "অৰবিটেল",
    "Subshell 1": "উপখোলা 1",
    "Subshell 2": "উপখোলা 2",
    "◀ Previous": "◀ আগৰটো",
    "Next electron ▶": "পিছৰ ইলেক্ট্ৰন ▶",
    "▶ Auto-play": "▶ স্বয়ংক্ৰিয়ভাৱে চলাওক",
    "Law": "নিয়ম",
    "Triad": "ট্ৰায়াড",
    "Element": "মৌল",
    "Prediction": "পূৰ্বানুমান",
    "Reveal discovery": "আৱিষ্কাৰ দেখুৱাওক",
    "Pair": "যোৰ",
    "Order by": "ক্ৰম",
    "Colour by": "ৰং",
    "Property": "ধৰ্ম",
    "Series": "শ্ৰেণী",
    "Element no.": "মৌল নং",
    "Compare": "তুলনা",
    "Pick": "বাছনি",
    "Show": "দেখুৱাওক",
    "Group": "গোষ্ঠী",
    "Oxide": "অক্সাইড",
    "Species": "প্ৰজাতি",
    "View": "দৃশ্য",
    "Transfer electrons": "ইলেক্ট্ৰন স্থানান্তৰ কৰক",
    "Bond": "বান্ধনি",
    "Next structure": "পিছৰ গঠন",
    "Molecule": "অণু",
    "H–O–H angle °": "H–O–H কোণ °",
    "Type": "প্ৰকাৰ",
    "Rotate °": "ঘূৰোৱা °",
    "Auto-rotate: ": "স্বয়ংক্ৰিয় ঘূৰ্ণন: ",
    "Overlap": "অধিক্ৰমণ",
    "Separation": "ব্যৱধান",
    "Hybridisation": "সংকৰণ",
    "Mix orbitals": "অৰবিটেল মিহলাওক",
    "Add electron": "ইলেক্ট্ৰন যোগ কৰক",
    "Fill all": "সকলো পূৰ কৰক",
    "System type": "তন্ত্ৰৰ প্ৰকাৰ",
    "Try to move matter in": "পদাৰ্থ ভিতৰলৈ নিবলৈ চেষ্টা কৰক",
    "Try to move heat in": "তাপ ভিতৰলৈ নিবলৈ চেষ্টা কৰক",
    "Situation": "পৰিস্থিতি",
    "Heat q (J)": "তাপ q (J)",
    "Work w (J)": "কাম w (J)",
    "Process": "প্ৰক্ৰিয়া",
    "Temperature (K)": "উষ্ণতা (K)",
    "Final volume (L)": "অন্তিম আয়তন (L)",
    "Calorimeter heat capacity C (kJ/K)": "কেল'ৰিমিটাৰৰ তাপ-ধাৰণ ক্ষমতা C (kJ/K)",
    "Temperature rise ΔT (K)": "উষ্ণতা বৃদ্ধি ΔT (K)",
    "Reaction": "বিক্ৰিয়া",
    "Temperature T (K)": "উষ্ণতা T (K)",
    "Add next step": "পিছৰ খাপ যোগ কৰক",
    "Show all": "সকলো দেখুৱাওক",
    "Particles": "কণা",
    "Remove partition": "বিভাজক আতঁৰাওক",
    "Empty the vapour": "বাষ্প আতঁৰাওক",
    "Start from": "আৰম্ভণি",
    "Time": "সময়",
    "Play": "চলাওক",
    "Write the equation": "সমীকৰণ লিখক",
    "T for K_p (K)": "K_p ৰ বাবে T (K)",
    "CaCO₃ taken (mol)": "লোৱা CaCO₃ (mol)",
    "Volume (L)": "আয়তন (L)",
    "Initial [reactant(s)] (M)": "প্ৰাৰম্ভিক [বিক্ৰিয়ক] (M)",
    "Disturbance": "বিঘ্ন",
    "Temperature": "উষ্ণতা",
    "Apply": "প্ৰয়োগ কৰক",
    "System": "তন্ত্ৰ",
    "Solute": "দ্ৰাব্য",
    "Compare with": "তুলনা কৰক",
    "Add its salt (common ion)": "ইয়াৰ লৱণ যোগ কৰক (সাধাৰণ আয়ন)",
    "Salt": "লৱণ",
    "Buffer": "বাফাৰ",
    "Weak acid component (mol)": "দুৰ্বল এছিড উপাদান (mol)",
    "Conjugate base component (mol)": "সংযুগ্মী ক্ষাৰক উপাদান (mol)",
    "Add 0.01 mol HCl": "0.01 mol HCl যোগ কৰক",
    "Add 0.01 mol NaOH": "0.01 mol NaOH যোগ কৰক",
    "Reset addition": "যোগ পুনৰ আৰম্ভ কৰক",
    "Added common ion": "যোগ কৰা সাধাৰণ আয়ন",
    "log₁₀ [common ion]": "log₁₀ [সাধাৰণ আয়ন]",
    "log₁₀ [cation]": "log₁₀ [কেটায়ন]",
    "log₁₀ [anion]": "log₁₀ [এনায়ন]",
    "Solute (g)": "দ্ৰাব্য (g)",
    "Water (g)": "পানী (g)",
    "Density (g/mL)": "ঘনত্ব (g/mL)",
    "Temp (K)": "উষ্ণতা (K)",
    "Dissolving absorbs heat": "দ্ৰৱণে তাপ শোষণ কৰে",
    "Dissolving releases heat": "দ্ৰৱণে তাপ নিৰ্গত কৰে",
    "Add solute (+10)": "দ্ৰাব্য যোগ কৰক (+10)",
    "Gas": "গেছ",
    "Pressure (bar)": "চাপ (bar)",
    "A–B strength": "A–B বান্ধনিৰ শক্তি",
    "Ideal": "আদৰ্শ",
    "Positive deviation": "ধনাত্মক বিচ্যুতি",
    "Negative deviation": "ঋণাত্মক বিচ্যুতি",
    "Solvent": "দ্ৰাৱক",
    "Molality m": "মোলালিটি m",
    "Solute particles per formula unit (i)": "প্ৰতি সূত্ৰ-এককত দ্ৰাব্য কণা (i)",
    "Concentration c (mol/L)": "গাঢ়তা c (mol/L)",
    "Applied pressure P (bar)": "প্ৰয়োগ কৰা চাপ P (bar)",
    "Reset levels": "স্তৰ পুনৰ আৰম্ভ কৰক",
    "NaCl outside (% w/V)": "বাহিৰৰ NaCl (% w/V)",
    "Pure water": "বিশুদ্ধ পানী",
    "Saline 0.9 %": "লৱণাক্ত পানী 0.9 %",
    "Concentrated": "গাঢ়",
    "Molality": "মোলালিটি",
    "External voltage (V)": "বাহ্যিক ভল্টেজ (V)",
    "Electrode 1": "তড়িৎদ্বাৰ 1",
    "Electrode 2": "তড়িৎদ্বাৰ 2",
    "n (electrons)": "n (ইলেক্ট্ৰন)",
    "Cation": "কেটায়ন",
    "Anion": "এনায়ন",
    "Current (A)": "প্ৰবাহ (A)",
    "Time (min)": "সময় (min)",
    "▶ Run electrolysis": "▶ বিদ্যুৎবিশ্লেষণ চলাওক",
    "Electrolyte": "তড়িৎবিশ্লেষ্য",
    "Case": "ক্ষেত্ৰ",
    "Restart": "পুনৰ আৰম্ভ",
    "Discharge": "ডিছচাৰ্জ",
    "Charge": "চাৰ্জ",
    "Pause": "বিৰতি",
    "Start / Stop": "আৰম্ভ / বন্ধ",
    "Record experiment": "পৰীক্ষা লিপিবদ্ধ কৰক",
    "Clear table": "তালিকা মচক",
    "Reveal rate law": "হাৰ সূত্ৰ দেখুৱাওক",
    "Zero order": "শূন্য ক্ৰম",
    "First order": "প্ৰথম ক্ৰম",
    "Plot [R] vs t": "[R] বনাম t লেখ",
    "Plot ln[R] vs t": "ln[R] বনাম t লেখ",
    "Initial dots": "প্ৰাৰম্ভিক বিন্দু",
    "Log scale": "লগ স্কেল",
    "Linear (shaded area)": "ৰৈখিক (ছায়াযুক্ত ক্ষেত্ৰ)",
    "Plot k vs T": "k বনাম T লেখ",
    "Plot ln k vs 1/T": "ln k বনাম 1/T লেখ",
    "Catalyst lowers Eₐ by": "অনুঘটকে Eₐ কমায়",
    "Catalyst on/off": "অনুঘটক চালু/বন্ধ",
    "P (orientation)": "P (অভিমুখ)",
    "Step 1 slow": "খাপ 1 লেহেমীয়া",
    "Step 2 slow": "খাপ 2 লেহেমীয়া",
    "Equal": "সমান",
    "Element (1 = Sc … 10 = Zn)": "মৌল (1 = Sc … 10 = Zn)",
    "Add acid (pH 2)": "এছিড যোগ কৰক (pH 2)",
    "Add alkali (pH 10)": "ক্ষাৰ যোগ কৰক (pH 10)",
    "Reducing agent": "বিজাৰক",
    "Add reducing agent": "বিজাৰক যোগ কৰক",
    "Medium": "মাধ্যম",
    "Add AgNO₃": "AgNO₃ যোগ কৰক",
    "Shape": "আকৃতি",
    "Oxidation state": "জাৰণ অৱস্থা",
    "Isomer 1": "সমযোগী 1",
    "Isomer 2": "সমযোগী 2",
    "Complex": "জটিল যৌগ",
    "d electrons": "d ইলেক্ট্ৰন",
    "Ligand": "লিগেণ্ড",
    "Octahedral": "অষ্টফলকীয়",
    "Tetrahedral": "চতুৰ্ফলকীয়",
    "en : Ni ratio": "en : Ni অনুপাত",
    "Alkyl group": "এলকাইল মূলক",
    "Halides": "হেলাইড",
    "Branching": "শাখাকৰণ",
    "Leaving group": "বহিৰ্গামী মূলক",
    "(+) enantiomer %": "(+) এনানছিঅ'মাৰ %",
    "Make racemic (50 : 50)": "ৰেচেমিক কৰক (50 : 50)",
    "Halide": "হেলাইড",
    "Base": "ক্ষাৰক",
    "Set": "নিৰ্ধাৰণ কৰক",
    "Carbonyl compound": "কাৰ্বনিল যৌগ",
    "Grignard reagent": "গ্ৰিনাৰ্ড বিকাৰক",
    "Start": "আৰম্ভ",
    "Alcohol": "এলকহল",
    "Oxidising agent": "জাৰক",
    "Reagent": "বিকাৰক",
    "Combination": "সংমিশ্ৰণ",
    "Nucleophile": "নিউক্লিঅ'ফাইল",
    "Reagent H₂N–Z": "বিকাৰক H₂N–Z",
    "Test": "পৰীক্ষা",
    "Heat": "তাপ",
    "Compound 1": "যৌগ 1",
    "Compound 2": "যৌগ 2",
    "Acid": "এছিড",
    "Alcohol : acid ratio": "এলকহল : এছিড অনুপাত",
    "Water removed (%)": "আতঁৰোৱা পানী (%)",
    "Remove water": "পানী আতঁৰাওক",
    "Method": "পদ্ধতি",
    "Amine": "এমাইন",
    "Amine class": "এমাইনৰ শ্ৰেণী",
    "Protect –NH₂: OFF": "–NH₂ সুৰক্ষা: বন্ধ",
    "Protect –NH₂: ON": "–NH₂ সুৰক্ষা: চালু",
    "Carbohydrate": "কাৰ্বহাইড্ৰেট",
    "Form: α": "ৰূপ: α",
    "Form: β": "ৰূপ: β",
    "Amino acid 1 (N-terminal)": "এমিন' এছিড 1 (N-প্ৰান্ত)",
    "Amino acid 2 (C-terminal)": "এমিন' এছিড 2 (C-প্ৰান্ত)",
    "Swap order": "ক্ৰম সলনি কৰক",
    "Level": "স্তৰ",
    "Heat / change pH": "তাপ / pH সলনি কৰক",
    "Vitamin": "ভিটামিন",
    "Strand": "সূত্ৰ",
    "DNA / RNA": "DNA / RNA",
    "Restore": "পূৰ্ববৎ কৰক",
    "Next": "পিছৰটো",
    "Previous": "আগৰটো",
    "What you will learn": "তোমালোকে কি শিকিবা",
    "Contents": "সূচী",
    "Quiz": "কুইজ",
    "Quiz: test yourself": "কুইজ: নিজকে পৰীক্ষা কৰা",
    "Summary": "সাৰাংশ",
    "Key terms": "মূল শব্দাৱলী",
    "Expand all": "সকলো খোলক",
    "Collapse all": "সকলো বন্ধ কৰক",
    "Read step by step": "এটা এটাকৈ পঢ়ক",
    "Show full chapter": "সম্পূৰ্ণ অধ্যায় দেখুৱাওক",
    "← Previous": "← আগৰটো",
    "Next →": "পিছৰটো →",
    "Sections ▾": "অংশসমূহ ▾",
    "Reading progress": "পঢ়াৰ অগ্ৰগতি",
    "Chapter sections": "অধ্যায়ৰ অংশসমূহ",
    "Section navigation": "অংশ নেভিগেচন",
    "Chapter contents": "অধ্যায়ৰ সূচী",
    "Try again": "পুনৰ চেষ্টা কৰক",
    "Next chapter →": "পিছৰ অধ্যায় →",
    "← All chapters": "← সকলো অধ্যায়",
    "Mark chapter as complete": "অধ্যায় সম্পূৰ্ণ বুলি চিহ্নিত কৰক",
    "✔ Completed (click to undo)": "✔ সম্পূৰ্ণ (পূৰ্ববৎ কৰিবলৈ টিপক)",
    "Coming soon.": "সোনকালে আহিব।",
    "Loading…": "ল'ড হৈছে…",
    "Skip to content": "বিষয়বস্তুলৈ যাওক",
    "Skip to chapters": "অধ্যায়বোৰলৈ যাওক",
    "Switch to light theme": "লাইট থীমলৈ সলাওক",
    "Switch to dark theme": "ডাৰ্ক থীমলৈ সলাওক",
    "Toggle theme": "থীম সলাওক",
    "Content language": "বিষয়বস্তুৰ ভাষা",
    "Class": "শ্ৰেণী",
    "Class 12": "দ্বাদশ শ্ৰেণী",
    "Class 11": "একাদশ শ্ৰেণী",
    "Part I": "প্ৰথম খণ্ড",
    "Part II": "দ্বিতীয় খণ্ড",
    "Coming soon": "সোনকালে আহিব",
    "✔ Completed": "✔ সম্পূৰ্ণ",
    "● In progress": "● চলি আছে",
    "● Ready to read": "● পঢ়িবলৈ সাজু",
    "English coming soon": "ইংৰাজী সংস্কৰণ সোনকালে",
    "English version available": "ইংৰাজী সংস্কৰণ উপলব্ধ",
    "Could not load this chapter.": "এই অধ্যায় ল'ড কৰিব পৰা নগ'ল।",
    "Back to home": "গৃহপৃষ্ঠালৈ উভতক",
    "Chapter not found.": "অধ্যায় পোৱা নগ'ল।",
    "Could not load the chapter list. Check your connection and try again.": "অধ্যায়ৰ তালিকা ল'ড কৰিব পৰা নগ'ল। সংযোগ পৰীক্ষা কৰি পুনৰ চেষ্টা কৰক।",
    "Chapters for this class are coming soon.": "এই শ্ৰেণীৰ অধ্যায়বোৰ সোনকালে আহিব।",
    "Class 11–12 · AHSEC": "একাদশ–দ্বাদশ · AHSEC",
    "Higher secondary (AHSEC) chemistry, chapter by chapter. Every chapter is explained in Assamese with interactive animations you can play with. Works offline once opened.": "উচ্চতৰ মাধ্যমিক (AHSEC) ৰসায়ন, অধ্যায়ে অধ্যায়ে। প্ৰতিটো অধ্যায় অসমীয়াত ব্যাখ্যা কৰা হৈছে, লগত নিজে খেলিব পৰা ইণ্টাৰেক্টিভ এনিমেচন আছে। এবাৰ খুলিলে অফলাইনতো চলে।",
    "An educational project, not a substitute for the official textbook. Found a mistake? Please let us know.": "এইটো এটা শৈক্ষিক প্ৰকল্প, অফিচিয়েল পাঠ্যপুথিৰ বিকল্প নহয়। কোনো ভুল পালে অনুগ্ৰহ কৰি জনাব।",
    "An educational project, not a substitute for the official textbook, and not affiliated with AHSEC or SCERT Assam. Found a mistake? Please let us know.": "এইটো এটা শৈক্ষিক প্ৰকল্প, অফিচিয়েল পাঠ্যপুথিৰ বিকল্প নহয় আৰু AHSEC বা SCERT অসমৰ সৈতে জড়িত নহয়। কোনো ভুল পালে অনুগ্ৰহ কৰি জনাব।",
    "by": "ৰচনা:",
    "PGT Chemistry": "PGT ৰসায়ন",
    "Swipe sideways to see more": "আৰু চাবলৈ সোঁফালে টানক",
    "Scrollable table": "স্ক্ৰ'ল কৰিব পৰা তালিকা"
    ,"Auto-rotate: ON": "স্বয়ংক্ৰিয় ঘূৰ্ণন: চালু",
    "Auto-rotate: OFF": "স্বয়ংক্ৰিয় ঘূৰ্ণন: বন্ধ"
  };
  var UI_RULES = [
    [/^Chapters? (\d+(?:[\u2013-]\d+)?)$/, function (m) { return '\u0985\u09a7\u09cd\u09af\u09be\u09af\u09bc ' + m[1]; }],
    [/^Chapter (\d+)$/, function (m) { return '\u0985\u09a7\u09cd\u09af\u09be\u09af\u09bc ' + m[1]; }]
  ];
  function ui(en) {
    if (cur !== 'as' || typeof en !== 'string') return en;
    if (Object.prototype.hasOwnProperty.call(UI, en)) return UI[en];
    for (var i = 0; i < UI_RULES.length; i++) { var m = en.match(UI_RULES[i][0]); if (m) return UI_RULES[i][1](m); }
    return en;
  }

  /* Static page text: <el data-ui> (text) and data-ui-aria="…" (aria-label) are written in English in the HTML and
     swapped to Assamese when the reader's language is Assamese. */
  function paintStatic() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui]'), function (e) {
      if (e.getAttribute('data-ui-en') === null) e.setAttribute('data-ui-en', e.textContent);
      e.textContent = ui(e.getAttribute('data-ui-en'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui-aria]'), function (e) {
      var en = e.getAttribute('data-ui-aria');
      if (!e.hasAttribute('data-ui-aria-set')) e.setAttribute('data-ui-aria-set', '1');
      e.setAttribute('aria-label', ui(en));
    });
  }

  function paintSwitch() {
    if (!sw) return;
    Array.prototype.forEach.call(sw.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === cur)); });
    sw.setAttribute('aria-label', ui('Content language'));
  }

  function set(l) {
    if (!valid(l) || l === cur) return;
    save(l); apply(l);
    try { /* keep a shared ?lang= link in step with the choice */
      var u = new URL(global.location.href);
      if (u.searchParams.has('lang')) { u.searchParams.set('lang', l); global.history.replaceState(null, '', u); }
    } catch (e) { /* ignore */ }
    paintSwitch();
    paintStatic();
    listeners.slice().forEach(function (f) { f(l); });
  }

  /* Puts the switch in the header, just before the theme button. */
  function mountSwitch(themeBtn) {
    var wrap = document.createElement('div');
    wrap.className = 'header-tools';
    themeBtn.parentNode.insertBefore(wrap, themeBtn);
    sw = document.createElement('div');
    sw.className = 'lang-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', ui('Content language'));
    [['as', 'অসমীয়া'], ['en', 'English']].forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('lang', p[0]); b.setAttribute('data-lang', p[0]); b.textContent = p[1];
      b.addEventListener('click', function () { set(p[0]); });
      sw.appendChild(b);
    });
    wrap.appendChild(sw);
    wrap.appendChild(themeBtn);
    paintSwitch();
  }

  C.i18n = {
    LANGS: LANGS,
    get: function () { return cur; },
    set: set,
    on: function (f) { listeners.push(f); },
    t: function (as, en) { return cur === 'en' ? en : as; },
    ui: ui,
    paintStatic: paintStatic,
    mountSwitch: mountSwitch
  };
  paintStatic();
})(window);
