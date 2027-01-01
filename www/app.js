/* FREE_SPACE */
(function(){
  try { localStorage.setItem("sgk_test", new Array(200000).join("x")); localStorage.removeItem("sgk_test"); }
  catch(e){ Object.keys(localStorage).forEach(function(k){ if (k.indexOf("smartgk_app_") === 0) localStorage.removeItem(k); }); }
})();
var livePollTimer = null;
var mpPollTimer = null;

// Each line: question | correct answer | three wrong answers
const DATA={
Science:`What is the chemical symbol for gold?|Au|Ag|Gd|Go
What is the chemical symbol for iron?|Fe|Ir|In|F
What is the chemical formula of water?|H2O|CO2|O2|H2O2
Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury
What is the largest planet?|Jupiter|Saturn|Neptune|Earth
Which planet is closest to the Sun?|Mercury|Venus|Earth|Mars
Which gas do plants mainly absorb?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
Which gas is most abundant in Earth's air?|Nitrogen|Oxygen|Carbon dioxide|Argon
How many bones does a typical adult have?|206|201|215|300
Which organ pumps blood?|Heart|Liver|Lung|Kidney
Which organ filters blood to make urine?|Kidney|Heart|Stomach|Spleen
What force pulls objects toward Earth?|Gravity|Friction|Magnetism|Tension
What is the unit of force?|Newton|Joule|Watt|Pascal
What is the unit of electric current?|Ampere|Volt|Ohm|Watt
What is the powerhouse of the cell?|Mitochondrion|Nucleus|Ribosome|Vacuole
How do plants make food?|Photosynthesis|Respiration|Digestion|Fermentation
What is the hardest natural mineral?|Diamond|Quartz|Topaz|Talc
What is water's freezing point at sea level?|0 °C|10 °C|32 °C|-10 °C
Which blood cells fight infection?|White blood cells|Red blood cells|Platelets|Plasma cells only
What is the atomic number of carbon?|6|12|8|14`,
English:`What is the plural of "child"?|children|childs|childrens|childes
What is the past tense of "go"?|went|goed|gone|going
Which word is a noun?|table|quickly|run|bright
Which word is an adverb?|slowly|slow|slowness|slowed
Which word is an adjective?|happy|happiness|happily|enjoy
What is the opposite of "ancient"?|modern|old|historic|aged
Which word means the same as "begin"?|commence|finish|pause|delay
Choose the correct sentence.|She doesn't like rice.|She don't like rice.|She doesn't likes rice.|She not like rice.
Which is spelled correctly?|necessary|neccessary|necesary|neccesary
Which is spelled correctly?|receive|recieve|receeve|receve
Fill in: He is ___ honest man.|an|a|to|at
Fill in: They ___ playing now.|are|is|am|be
What is the comparative of "good"?|better|gooder|best|more good
What is the plural of "mouse" (the animal)?|mice|mouses|meese|mouse's
Which word is a pronoun?|they|chair|jump|green
Which word is a conjunction?|because|under|quick|wow
Which mark ends a question?|Question mark|Period|Comma|Colon
What is a word with the opposite meaning called?|Antonym|Synonym|Homonym|Acronym
"As brave as a lion" is an example of what?|Simile|Metaphor|Irony|Pun
Who wrote "Romeo and Juliet"?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain`,
History:`In which year did World War II end?|1945|1918|1939|1950
In which year did World War I begin?|1914|1918|1939|1905
In which year did Liberia declare independence?|1847|1822|1957|1960
Who was Liberia's first president?|Joseph Jenkins Roberts|William Tubman|William Tolbert|Hilary Johnson
Who was Africa's first elected female head of state?|Ellen Johnson Sirleaf|Joyce Banda|Ruth Perry|Samia Hassan
Who was South Africa's first Black president?|Nelson Mandela|Thabo Mbeki|Jacob Zuma|Desmond Tutu
Who was Ghana's first president?|Kwame Nkrumah|Jerry Rawlings|John Kufuor|Sékou Touré
Who was Kenya's first president?|Jomo Kenyatta|Daniel arap Moi|Mwai Kibaki|Julius Nyerere
Who first walked on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn
Who was the first human in space?|Yuri Gagarin|Neil Armstrong|Alan Shepard|John Glenn
The pyramids of Giza are in which country?|Egypt|Mexico|Iraq|Sudan
Who was the first US president?|George Washington|John Adams|Thomas Jefferson|Abraham Lincoln
In which year did the Berlin Wall fall?|1989|1979|1991|1985
Which empire built the Colosseum?|Roman|Greek|Ottoman|Persian
In which year did Columbus first reach the Americas?|1492|1453|1519|1607
The French Revolution began in which year?|1789|1776|1812|1848
In which year was the United Nations founded?|1945|1919|1950|1963
Which ship sank in 1912 after hitting an iceberg?|Titanic|Lusitania|Britannic|Mayflower
Who led India's nonviolent independence movement?|Mahatma Gandhi|Subhas Bose|Muhammad Ali Jinnah|B. R. Ambedkar
Mansa Musa ruled which empire?|Mali|Songhai|Ghana|Benin`};

const app=document.getElementById("app");
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const bank={};
for(const c in DATA)bank[c]=DATA[c].split("\n").map(l=>l.split("|"));
/* MATH_DIRECT_V6 */
bank.Math = (function(){
  var out = [];
  var seen = new Set();

  function addNum(q, correct, deltas) {
    q = String(q);
    if (seen.has(q)) return;
    var c = Number(correct);
    if (!isFinite(c)) return;
    var list = deltas || [1, -1, 2, -2, 3, -3, 5, -5, 10, -10];
    var wrongs = [];
    for (var i = 0; i < list.length && wrongs.length < 3; i++) {
      var v = c + list[i];
      if (v !== c && v >= 0 && wrongs.indexOf(v) === -1) wrongs.push(v);
    }
    if (wrongs.length < 3) return;
    out.push([q, String(c), String(wrongs[0]), String(wrongs[1]), String(wrongs[2])]);
    seen.add(q);
  }

  function addStr(q, correct, wrongs) {
    q = String(q);
    if (seen.has(q)) return;
    correct = String(correct);
    var uniq = [];
    for (var i = 0; i < (wrongs || []).length && uniq.length < 3; i++) {
      var w = String(wrongs[i]);
      if (w !== correct && uniq.indexOf(w) === -1) uniq.push(w);
    }
    if (uniq.length < 3) return;
    out.push([q, correct, uniq[0], uniq[1], uniq[2]]);
    seen.add(q);
  }

  // 1) Basic Arithmetic (200)
  for (var k = 1; k <= 50; k++) {
    var a = 15 + k * 7, b = 23 + k * 3;
    addNum("What is " + a + " + " + b + "?", a + b, [1, -1, 10, -10, 5]);
    addNum("What is " + (a + b) + " − " + b + "?", a, [1, -1, 2, -2, 7]);
    var x = 3 + (k % 11), y = 6 + Math.floor(k / 5);
    addNum("What is " + x + " × " + y + "?", x * y, [x, -x, y, -y, 5, -5]);
    addNum("What is " + (x * y) + " ÷ " + x + "?", y, [1, -1, 2, -2, 3, -3]);
  }

  // 2) BODMAS / Order of operations (60)
  for (var k2 = 1; k2 <= 20; k2++) {
    var p = 2 + (k2 % 9), q = 3 + (k2 % 7), r = 2 + (k2 % 5);
    addNum("What is " + p + " + " + q + " × " + r + "?", p + q * r, [1, -1, q, -q, r, -r]);
    addNum("What is (" + p + " + " + q + ") × " + r + "?", (p + q) * r, [1, -1, p, q, r]);
    var div = 4 + (k2 % 5), mult = 6 + (k2 % 5), addF = 2 + (k2 % 4);
    addNum("What is " + (div * mult) + " ÷ " + div + " + " + addF + "?", mult + addF, [1, -1, 2, -2, addF]);
  }

  // 3) Fractions, Decimals & Percent conversion (70)
  var fracPairs = [
    ["What is 1/4 + 1/4?", "1/2", ["1/3", "3/4", "2/3"]],
    ["What is 1/5 + 2/5?", "3/5", ["1/2", "2/5", "4/5"]],
    ["What is 3/4 − 1/4?", "1/2", ["1/4", "3/8", "2/3"]],
    ["What is 2/3 + 1/3?", "1", ["2/3", "1/2", "3/4"]],
    ["What is 5/8 − 1/8?", "1/2", ["3/4", "1/4", "2/3"]],
    ["What is 1/2 + 1/4?", "3/4", ["2/3", "1/2", "1/3"]],
    ["What is 3/5 − 1/5?", "2/5", ["4/5", "1/2", "1/5"]],
    ["What is 1/3 + 1/6?", "1/2", ["2/3", "1/4", "3/4"]],
    ["What is 2/5 + 1/10?", "1/2", ["3/10", "2/3", "3/5"]],
    ["What is 7/10 − 2/10?", "1/2", ["3/10", "1/3", "4/5"]],
    ["What is 1/2 as a decimal?", "0.5", ["0.25", "1.5", "0.2"]],
    ["What is 1/4 as a decimal?", "0.25", ["0.5", "0.4", "0.75"]],
    ["What is 3/4 as a decimal?", "0.75", ["0.34", "0.5", "0.45"]],
    ["What is 0.5 as a fraction?", "1/2", ["1/4", "2/3", "3/4"]],
    ["What is 0.75 as a fraction?", "3/4", ["1/2", "2/3", "4/5"]],
    ["What is 0.25 as a fraction?", "1/4", ["1/2", "2/5", "3/4"]],
    ["What is 1/2 as a percentage?", "50%", ["25%", "20%", "75%"]],
    ["What is 1/4 as a percentage?", "25%", ["20%", "50%", "14%"]],
    ["What is 3/4 as a percentage?", "75%", ["34%", "50%", "70%"]],
    ["What is 3/5 as a percentage?", "60%", ["35%", "50%", "65%"]],
    ["What is 50% as a fraction?", "1/2", ["1/4", "2/3", "3/4"]],
    ["What is 25% as a fraction?", "1/4", ["1/2", "1/3", "2/5"]],
    ["What is 75% as a fraction?", "3/4", ["1/2", "2/3", "4/5"]],
    ["What is 0.1 + 0.2?", "0.3", ["0.03", "0.4", "0.12"]],
    ["What is 0.5 + 0.25?", "0.75", ["0.55", "0.7", "1.25"]],
    ["What is 0.9 − 0.4?", "0.5", ["0.4", "0.6", "0.45"]],
    ["What is 1.2 + 0.8?", "2", ["1.10", "2.1", "1.9"]],
    ["What is 2.5 − 1.5?", "1", ["0.5", "1.5", "2"]],
    ["What is 0.2 × 5?", "1", ["0.1", "0.25", "2.5"]],
    ["What is 0.5 × 4?", "2", ["0.2", "1.5", "4"]],
    ["What is 1.5 × 2?", "3", ["1.05", "2.5", "4"]],
    ["What is 0.6 ÷ 2?", "0.3", ["0.03", "0.4", "1.2"]],
    ["What is 1.2 ÷ 4?", "0.3", ["0.03", "0.4", "3"]],
    ["What is 0.1 as a percentage?", "10%", ["1%", "0.1%", "100%"]],
    ["What is 0.5 as a percentage?", "50%", ["5%", "0.5%", "25%"]],
    ["What is 0.25 as a percentage?", "25%", ["2.5%", "0.25%", "50%"]],
    ["What is 1.0 as a percentage?", "100%", ["10%", "1%", "50%"]]
  ];
  fracPairs.forEach(function(row){ addStr(row[0], row[1], row[2]); });

  for (var k3 = 1; k3 <= 15; k3++) {
    addNum("What is 0.1 × " + k3 + "?", (0.1 * k3).toFixed(1), [0.1, -0.1, 1, -1]);
    addNum("What is 2.5 + " + k3 + "?", (2.5 + k3).toFixed(1), [0.5, -0.5, 1, -1]);
  }

  // 4) Percentages (50)
  var pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  for (var k4 = 1; k4 <= 25; k4++) {
    var pct = pcts[k4 % pcts.length];
    var num = 20 * (k4 + 1);
    var val = pct * num / 100;
    if (Math.floor(val) === val) {
      addNum("What is " + pct + "% of " + num + "?", val, [1, -1, 2, -2, 5, -5, 10]);
      addNum("If " + pct + "% of a number is " + val + ", what is the number?", num, [10, -10, 20, -20, 50]);
    }
  }

  // 5) Algebra: solve for x (100)
  for (var k5 = 1; k5 <= 20; k5++) {
    var xa = 2 + (k5 % 12), ba = 3 + (k5 % 9), ca = 2 + (k5 % 6);
    addNum("If x + " + ba + " = " + (xa + ba) + ", what is x?", xa, [1, -1, 2, -2, ba]);
    var xa2 = ba + 2 + (k5 % 9);
    addNum("If x − " + ba + " = " + (xa2 - ba) + ", what is x?", xa2, [1, -1, 2, -2, ba]);
    addNum("Solve: " + ca + "x = " + (ca * xa) + " — what is x?", xa, [1, -1, 2, -2, ca]);
    addNum("If " + ca + "x + " + ba + " = " + (ca * xa + ba) + ", what is x?", xa, [1, -1, 2, -2, ca]);
    var diff = ca * xa - ba;
    if (diff > 0) {
      addNum("If " + ca + "x − " + ba + " = " + diff + ", what is x?", xa, [1, -1, 2, -2, ca]);
    }
  }

  // 6) Exponents & Square Roots (35)
  [
    ["What is 2^2?", 4], ["What is 2^3?", 8], ["What is 2^4?", 16], ["What is 2^5?", 32],
    ["What is 3^2?", 9], ["What is 3^3?", 27], ["What is 3^4?", 81],
    ["What is 4^2?", 16], ["What is 4^3?", 64], ["What is 5^2?", 25], ["What is 5^3?", 125],
    ["What is 6^2?", 36], ["What is 7^2?", 49], ["What is 8^2?", 64], ["What is 9^2?", 81],
    ["What is 10^2?", 100], ["What is 10^3?", 1000], ["What is 1^10?", 1]
  ].forEach(function(row){ addNum(row[0], row[1], [1, -1, 2, -2, 5]); });

  [
    ["What is √4?", 2], ["What is √9?", 3], ["What is √16?", 4], ["What is √25?", 5],
    ["What is √36?", 6], ["What is √49?", 7], ["What is √64?", 8], ["What is √81?", 9],
    ["What is √100?", 10], ["What is √121?", 11], ["What is √144?", 12], ["What is √169?", 13],
    ["What is √196?", 14], ["What is √225?", 15], ["What is √400?", 20]
  ].forEach(function(row){ addNum(row[0], row[1], [1, -1, 2, -2]); });

  // 7) Geometry (90+)
  for (var k6 = 1; k6 <= 15; k6++) {
    var l = 4 + k6, w = 3 + (k6 % 7), s = 3 + k6;
    addNum("What is the area of a rectangle with length " + l + " cm and width " + w + " cm (in cm²)?", l * w, [1, -1, l + w, -2]);
    addNum("What is the perimeter of a rectangle with length " + l + " cm and width " + w + " cm (in cm)?", 2 * (l + w), [1, -1, l * w, -2]);
    addNum("What is the area of a square with side " + s + " cm (in cm²)?", s * s, [1, -1, s, -s]);
    addNum("What is the perimeter of a square with side " + s + " cm (in cm)?", 4 * s, [1, -1, s, -s]);
    var baseT = 4 + k6, heightT = 6 + 2 * (k6 % 5);
    addNum("What is the area of a triangle with base " + baseT + " cm and height " + heightT + " cm (in cm²)?", (baseT * heightT) / 2, [1, -1, baseT + heightT, -2]);
    var rad = 3 + k6;
    addNum("If a circle has radius " + rad + " cm, what is its diameter (in cm)?", 2 * rad, [1, -1, rad, rad + 2]);
  }

  addNum("How many degrees are in a right angle?", 90, [10, -10, 45, -45]);
  addNum("How many degrees are in a straight angle?", 180, [10, -10, 90, -90]);
  addNum("How many degrees are in a full circle?", 360, [10, -10, 180, -180]);

  for (var k7 = 1; k7 <= 10; k7++) {
    var angA = 40 + k7 * 2, angB = 50 + k7;
    addNum("In a triangle, two angles are " + angA + "° and " + angB + "°. What is the third angle (in degrees)?", 180 - angA - angB, [1, -1, 10, -10]);
    addNum("Angles on a straight line: one angle is " + angA + "°. What is the other angle (in degrees)?", 180 - angA, [1, -1, 10, -10]);
  }

  // 8) Averages (20)
  for (var k8 = 1; k8 <= 10; k8++) {
    var n1 = 4 + k8 * 2, n2 = 8 + k8 * 2, n3 = 12 + k8 * 2;
    addNum("What is the average of " + n1 + ", " + n2 + ", and " + n3 + "?", (n1 + n2 + n3) / 3, [1, -1, 2, -2]);
    var m1 = 10 + k8, m2 = 20 + k8, m3 = 30 + k8, m4 = 40 + k8;
    addNum("What is the average of " + m1 + ", " + m2 + ", " + m3 + ", and " + m4 + "?", (m1 + m2 + m3 + m4) / 4, [1, -1, 5, -5]);
  }

  // 9) LCM & HCF (24)
  [[3,4,12],[4,6,12],[5,6,30],[6,8,24],[8,12,24],[3,5,15],[4,10,20],[6,9,18],[10,15,30],[12,18,36],[5,10,10],[7,14,14],[8,10,40],[9,12,36]]
    .forEach(function(row){ addNum("What is the LCM of " + row[0] + " and " + row[1] + "?", row[2], [1, -1, 2, -2, row[0], row[1]]); });
  [[12,18,6],[15,25,5],[16,24,8],[18,30,6],[24,36,12],[20,30,10],[14,21,7],[18,27,9],[32,48,16],[25,35,5]]
    .forEach(function(row){ addNum("What is the HCF (GCD) of " + row[0] + " and " + row[1] + "?", row[2], [1, -1, 2, -2, row[0], row[1]]); });

  // 10) Sequences (25)
  for (var k9 = 1; k9 <= 10; k9++) {
    var start = 2 + k9, step = 3 + (k9 % 4);
    var seq = [start, start + step, start + 2 * step, start + 3 * step];
    addNum("What comes next: " + seq.join(", ") + ", ?", start + 4 * step, [1, -1, step, -step]);
    var powStart = 1 + (k9 % 3), mult2 = 2 + (k9 % 2);
    var seq2 = [powStart, powStart * mult2, powStart * mult2 * mult2];
    addNum("What comes next: " + seq2.join(", ") + ", ?", powStart * mult2 * mult2 * mult2, [1, -1, mult2, -mult2]);
  }
  var sqSeq = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];
  for (var i = 0; i < sqSeq.length - 1; i++) {
    addNum("What comes next: " + sqSeq.slice(i, i + 3).join(", ") + ", ?", sqSeq[i + 3], [1, -1, 2, -2]);
  }

  // 11) Primes, Even, Divisibility (12)
  addStr("Which of these is a prime number?", "17", ["15", "21", "27", "9"]);
  addStr("Which of these is a prime number?", "23", ["25", "27", "33", "39"]);
  addStr("Which of these is a prime number?", "29", ["27", "33", "35", "39"]);
  addStr("What is the smallest prime number?", "2", ["1", "0", "3", "4"]);
  addStr("Which of these is an even number?", "18", ["15", "21", "27", "33"]);
  addStr("Which of these is an even number?", "42", ["37", "51", "63", "75"]);
  addStr("Which number is divisible by 3?", "27", ["14", "20", "26", "32"]);
  addStr("Which number is divisible by 3?", "45", ["22", "32", "40", "50"]);
  addStr("Which number is divisible by 5?", "35", ["32", "38", "42", "46"]);
  addStr("Which number is divisible by 2?", "34", ["25", "31", "37", "41"]);
  addStr("Which number is divisible by 10?", "70", ["65", "72", "75", "78"]);
  addStr("What is the smallest even prime number?", "2", ["4", "1", "6", "3"]);

  // 12) Speed / Money / Conversions (20)
  addNum("A car travels at 60 km/h for 2 hours. How far does it travel (in km)?", 120, [1, -1, 10, -10, 30]);
  addNum("A car travels at 80 km/h for 3 hours. How far does it travel (in km)?", 240, [1, -1, 10, -10, 80]);
  addNum("A train travels 180 km in 3 hours. What is its speed (in km/h)?", 60, [1, -1, 10, -10, 30]);
  addNum("A cyclist travels 45 km in 3 hours. What is the speed (in km/h)?", 15, [1, -1, 2, -2, 5]);
  addNum("If 3 books cost $15, how much do 5 books cost (in $)?", 25, [1, -1, 5, -5, 10]);
  addNum("If 4 pens cost $20, how much do 7 pens cost (in $)?", 35, [1, -1, 5, -5, 10]);
  addNum("Simple interest on $1000 at 5% per year for 2 years (in $)?", 100, [1, -1, 10, -10, 50]);
  addNum("Simple interest on $2000 at 10% per year for 1 year (in $)?", 200, [1, -1, 20, -20, 100]);
  addNum("How many minutes are in 2 hours?", 120, [1, -1, 10, -10, 30]);
  addNum("How many minutes are in 2.5 hours?", 150, [1, -1, 10, -10, 30]);
  addNum("How many minutes are in 1.5 hours?", 90, [1, -1, 10, -10, 15]);
  addNum("How many seconds are in 3 minutes?", 180, [1, -1, 10, -10, 60]);
  addNum("How many centimeters are in 1 meter?", 100, [1, -1, 10, -10, 1000]);
  addNum("How many centimeters are in 1.5 meters?", 150, [1, -1, 10, -10, 15]);
  addNum("How many meters are in 2 kilometers?", 2000, [1, -1, 100, -100, 200]);
  addNum("How many grams are in 2 kilograms?", 2000, [1, -1, 100, -100, 200]);
  addNum("How many hours are in 2 days?", 48, [1, -1, 2, -2, 12]);
  addNum("How many hours are in 3 days?", 72, [1, -1, 2, -2, 24]);
  addNum("How many months are in 2 years?", 24, [1, -1, 2, -2, 12]);

  return out;
})();
const put=(c,q,a,opts)=>{const w=[...new Set(opts.map(String))].filter(x=>x!==String(a)).slice(0,3);
  if(w.length===3&&bank[c].length<500&&!bank[c].some(e=>e[0]===q))bank[c].push([q,String(a),...w])};
const near=(list,i)=>[1,7,19,31].map(d=>list[(i+d)%list.length]);
const el=`Hydrogen H,Helium He,Lithium Li,Beryllium Be,Boron B,Carbon C,Nitrogen N,Oxygen O,Fluorine F,Neon Ne,Sodium Na,Magnesium Mg,Aluminium Al,Silicon Si,Phosphorus P,Sulfur S,Chlorine Cl,Argon Ar,Potassium K,Calcium Ca,Scandium Sc,Titanium Ti,Vanadium V,Chromium Cr,Manganese Mn,Iron Fe,Cobalt Co,Nickel Ni,Copper Cu,Zinc Zn,Gallium Ga,Germanium Ge,Arsenic As,Selenium Se,Bromine Br,Krypton Kr,Rubidium Rb,Strontium Sr,Yttrium Y,Zirconium Zr,Niobium Nb,Molybdenum Mo,Technetium Tc,Ruthenium Ru,Rhodium Rh,Palladium Pd,Silver Ag,Cadmium Cd,Indium In,Tin Sn,Antimony Sb,Tellurium Te,Iodine I,Xenon Xe,Caesium Cs,Barium Ba,Lanthanum La,Cerium Ce,Praseodymium Pr,Neodymium Nd,Promethium Pm,Samarium Sm,Europium Eu,Gadolinium Gd,Terbium Tb,Dysprosium Dy,Holmium Ho,Erbium Er,Thulium Tm,Ytterbium Yb,Lutetium Lu,Hafnium Hf,Tantalum Ta,Tungsten W,Rhenium Re,Osmium Os,Iridium Ir,Platinum Pt,Gold Au,Mercury Hg,Thallium Tl,Lead Pb,Bismuth Bi,Polonium Po,Astatine At,Radon Rn,Francium Fr,Radium Ra,Actinium Ac,Thorium Th,Protactinium Pa,Uranium U,Neptunium Np,Plutonium Pu,Americium Am,Curium Cm,Berkelium Bk,Californium Cf,Einsteinium Es,Fermium Fm,Mendelevium Md,Nobelium No,Lawrencium Lr,Rutherfordium Rf,Dubnium Db,Seaborgium Sg,Bohrium Bh,Hassium Hs,Meitnerium Mt,Darmstadtium Ds,Roentgenium Rg,Copernicium Cn,Nihonium Nh,Flerovium Fl,Moscovium Mc,Livermorium Lv,Tennessine Ts,Oganesson Og`.split(",").map(x=>x.split(" "));
const names=el.map(e=>e[0]),syms=el.map(e=>e[1]);
el.forEach(([n,s],i)=>{const z=i+1,nums=[z+1,z+2,z+8];
  put("Science",`What is the chemical symbol for ${n.toLowerCase()}?`,s,near(syms,i));
  put("Science",`Which element has the symbol ${s}?`,n,near(names,i));
  put("Science",`What is the atomic number of ${n.toLowerCase()}?`,z,nums);
  put("Science",`Which element has atomic number ${z}?`,n,near(names,i));
});
`arise arose arisen,awake awoke awoken,bear bore borne,beat beat beaten,become became become,begin began begun,bend bent bent,bind bound bound,bleed bled bled,blow blew blown,break broke broken,breed bred bred,bring brought brought,build built built,buy bought bought,catch caught caught,choose chose chosen,cling clung clung,come came come,creep crept crept,cut cut cut,deal dealt dealt,dig dug dug,do did done,draw drew drawn,drink drank drunk,drive drove driven,eat ate eaten,fall fell fallen,feed fed fed,feel felt felt,fight fought fought,find found found,flee fled fled,fling flung flung,fly flew flown,forbid forbade forbidden,forget forgot forgotten,forgive forgave forgiven,freeze froze frozen,give gave given,go went gone,grind ground ground,grow grew grown,have had had,hear heard heard,hit hit hit,hold held held,hurt hurt hurt,keep kept kept,know knew known,lay laid laid,lead led led,leave left left,lend lent lent,let let let,lose lost lost,make made made,mean meant meant,meet met met,pay paid paid,put put put,read read read,ride rode ridden,rise rose risen,run ran run,say said said,see saw seen,seek sought sought,sell sold sold,send sent sent,set set set,shake shook shaken,shoot shot shot,shrink shrank shrunk,shut shut shut,sing sang sung,sink sank sunk,sit sat sat,sleep slept slept,slide slid slid,sling slung slung,speak spoke spoken,spend spent spent,spin spun spun,split split split,spread spread spread,spring sprang sprung,stand stood stood,steal stole stolen,stick stuck stuck,sting stung stung,strike struck struck,string strung strung,strive strove striven,swear swore sworn,sweep swept swept,swim swam swum,swing swung swung,take took taken,teach taught taught,tear tore torn,tell told told,think thought thought,throw threw thrown,understand understood understood,wear wore worn,weave wove woven,weep wept wept,win won won,withdraw withdrew withdrawn,wring wrung wrung,write wrote written`.split(",").forEach(x=>{const[b,p,pp]=x.split(" "),bad=[b+"ed",b+"ing",b+"s",b];
  put("English",`What is the past tense of "${b}"?`,p,[pp,...bad]);
  put("English",`What is the past participle of "${b}"?`,pp,[p,...bad]);
});
const an=`hot cold,big small,fast slow,high low,early late,hard soft,rich poor,strong weak,happy sad,full empty,open closed,light dark,wet dry,young old,near far,long short,thick thin,wide narrow,deep shallow,clean dirty,cheap expensive,easy difficult,true false,love hate,begin end,buy sell,push pull,give receive,arrive depart,accept refuse,increase decrease,victory defeat,friend enemy,brave cowardly,generous stingy,polite rude,noisy quiet,safe dangerous,sharp blunt,smooth rough,tight loose,above below,inside outside,always never,before after,remember forget,win lose,build destroy,expand contract,include exclude,import export,major minor,maximum minimum,permanent temporary,public private,simple complex,success failure,wise foolish,ancient modern,appear vanish,borrow lend,calm agitated,create demolish,emigrate immigrate,entrance exit,freeze melt,humble arrogant,innocent guilty,junior senior,liquid solid,multiply divide,natural artificial,optimist pessimist,present absent,question answer,raw cooked,sour sweet,tame wild,transparent opaque,ugly beautiful,advance retreat,ascend descend,attack defend,bless curse,central remote,lazy diligent,praise criticise,scarce plentiful,shrink swell,superior inferior`.split(",").map(x=>x.split(" "));
an.forEach(([a,b],i)=>{put("English",`What is the opposite of "${a}"?`,b,near(an.map(x=>x[1]),i));put("English",`What is the opposite of "${b}"?`,a,near(an.map(x=>x[0]),i))});
`man men,woman women,tooth teeth,foot feet,goose geese,ox oxen,knife knives,life lives,wife wives,leaf leaves,half halves,loaf loaves,thief thieves,wolf wolves,shelf shelves,calf calves,city cities,baby babies,lady ladies,story stories,box boxes,bus buses,church churches,brush brushes,glass glasses,potato potatoes,tomato tomatoes,hero heroes,crisis crises,analysis analyses,thesis theses,criterion criteria,phenomenon phenomena,child children,louse lice,key keys,day days,toy toys,monkey monkeys,roof roofs,sheep sheep,chief chiefs,photo photos,piano pianos`.split(",").forEach(x=>{const[s,p]=x.split(" ");put("English",`What is the plural of "${s}"?`,p,[s+"s",s+"es",p+"es",s+"ies",s+"en"].filter((v,i,a)=>!(s==="box"&&v==="boxen")))});
`Magna Carta was sealed|1215,Constantinople fell to the Ottomans|1453,Martin Luther posted his 95 Theses|1517,the Mayflower reach America|1620,the Great Fire of London happen|1666,the US Declaration of Independence get adopted|1776,the Battle of Waterloo take place|1815,freed Black Americans first settle at what became Liberia|1822,the American Civil War begin|1861,the American Civil War end|1865,the Suez Canal open|1869,the Berlin Conference on Africa begin|1884,the Battle of Adwa take place|1896,the Wright brothers first fly|1903,the Russian Revolutions happen|1917,the League of Nations get founded|1920,the Wall Street Crash happen|1929,India become independent|1947,the State of Israel get proclaimed|1948,the People's Republic of China get proclaimed|1949,the Korean War begin|1950,Sudan become independent|1956,Ghana become independent|1957,Guinea become independent|1958,Nigeria become independent|1960,the Berlin Wall get built|1961,Algeria become independent|1962,the Organisation of African Unity get founded|1963,Zambia become independent|1964,the Six-Day War happen|1967,humans first land on the Moon|1969,Angola become independent|1975,the Iranian Revolution happen|1979,Zimbabwe become independent|1980,the Chernobyl disaster happen|1986,Namibia become independent|1990,the Soviet Union dissolve|1991,Nelson Mandela become president|1994,Hong Kong return to China|1997,the euro cash enter circulation|2002,the African Union get launched|2002,South Sudan become independent|2011`.split(",").forEach(x=>{const[e,y]=x.split("|");put("History",`In which year did ${e}?`.replace("did Magna Carta was sealed","was Magna Carta sealed"),y,[+y+4,+y-7,+y+11])});
const more=`add subtract,all none,alive dead,asleep awake,best worst,bitter pleasant,broad slender,cause effect,clear vague,common rare,compliment insult,cruel kind,dawn dusk,dull bright,first last,found lose,guest host`.split(",").map(x=>x.split(" "));
more.forEach(([a,b],i)=>{put("English",`What is the opposite of "${a}"?`,b,near(more.map(x=>x[1]),i));put("English",`What is the opposite of "${b}"?`,a,near(more.map(x=>x[0]),i))});
`the Western Roman Empire fall|476,Charlemagne get crowned emperor|800,the Norman conquest of England happen|1066,Vasco da Gama reach India by sea|1498,the Glorious Revolution happen in England|1688,Haiti declare independence|1804,Napoleon become emperor of France|1804,Britain abolish the slave trade by law|1807,Queen Victoria take the throne|1837,Liberia College get founded|1862,Italy get proclaimed a kingdom|1861,the German Empire get proclaimed|1871,the first modern Olympics take place|1896,the Union of South Africa get formed|1910,the Panama Canal open|1914,penicillin get discovered|1928,Italy invade Ethiopia under Mussolini|1935,the atomic bomb fall on Hiroshima|1945,NATO get founded|1949,Egypt's revolution overthrow the monarchy|1952,Morocco become independent|1956,Sputnik get launched|1957,the Cuban Missile Crisis happen|1962,Kenya become independent|1963,Botswana become independent|1966,ECOWAS get founded|1975,Mozambique become independent|1975,Eritrea become independent|1993,the Rwandan genocide happen|1994,South Africa hold its first all-race election|1994,the World Trade Organization begin|1995,the September 11 attacks happen|2001,Liberia's second civil war end|2003,Ellen Johnson Sirleaf take office|2006`.split(",").forEach(x=>{const[e,y]=x.split("|");put("History",`In which year did ${e}?`,y,[+y+4,+y-7,+y+11])});
`energy|Joule,power|Watt,pressure|Pascal,frequency|Hertz,electrical resistance|Ohm,voltage|Volt,electric charge|Coulomb,temperature in the SI system|Kelvin,amount of substance|Mole,luminous intensity|Candela,capacitance|Farad,magnetic flux density|Tesla,inductance|Henry,magnetic flux|Weber`.split(",").forEach((x,i,a)=>{const[k,v]=x.split("|");put("Science",`What is the SI unit of ${k}?`,v,near(a.map(y=>y.split("|")[1]),i))});
const facts=(c,list,q,opts)=>list.split(",").forEach((x,i,all)=>{const[k,v]=x.split("|");put(c,q(k),v,opts(v,i,all.map(y=>y.split("|")[1])))});
const yr=y=>[+y+3,+y-6,+y+9],oth=(v,i,a)=>near(a,i);
facts("History",`2nd|John Adams,3rd|Thomas Jefferson,4th|James Madison,5th|James Monroe,6th|John Quincy Adams,7th|Andrew Jackson,8th|Martin Van Buren,9th|William Henry Harrison,10th|John Tyler,11th|James K. Polk,12th|Zachary Taylor,13th|Millard Fillmore,14th|Franklin Pierce,15th|James Buchanan,16th|Abraham Lincoln,17th|Andrew Johnson,18th|Ulysses S. Grant,19th|Rutherford B. Hayes,20th|James Garfield,21st|Chester Arthur,23rd|Benjamin Harrison,25th|William McKinley,26th|Theodore Roosevelt,27th|William Howard Taft,28th|Woodrow Wilson,29th|Warren Harding,30th|Calvin Coolidge,31st|Herbert Hoover,32nd|Franklin D. Roosevelt,33rd|Harry Truman,34th|Dwight Eisenhower,35th|John F. Kennedy,36th|Lyndon Johnson,37th|Richard Nixon,38th|Gerald Ford,39th|Jimmy Carter,40th|Ronald Reagan,41st|George H. W. Bush,42nd|Bill Clinton,43rd|George W. Bush,44th|Barack Obama,46th|Joe Biden`,k=>`Who was the ${k} US president?`,oth);
facts("History",`Delaware|1787,Pennsylvania|1787,New Jersey|1787,Georgia|1788,Connecticut|1788,Massachusetts|1788,Maryland|1788,South Carolina|1788,New Hampshire|1788,Virginia|1788,New York|1788,North Carolina|1789,Rhode Island|1790,Vermont|1791,Kentucky|1792,Tennessee|1796,Ohio|1803,Louisiana|1812,Indiana|1816,Mississippi|1817,Illinois|1818,Alabama|1819,Maine|1820,Missouri|1821,Arkansas|1836,Michigan|1837,Florida|1845,Texas|1845,Iowa|1846,Wisconsin|1848,California|1850,Minnesota|1858,Oregon|1859,Kansas|1861,West Virginia|1863,Nevada|1864,Nebraska|1867,Colorado|1876,North Dakota|1889,South Dakota|1889,Montana|1889,Washington|1889,Idaho|1890,Wyoming|1890,Utah|1896,Oklahoma|1907,New Mexico|1912,Arizona|1912,Alaska|1959,Hawaii|1959`,k=>`In which year did ${k} become a US state?`,yr);
facts("History",`1896|Athens,1900|Paris,1904|St. Louis,1908|London,1912|Stockholm,1920|Antwerp,1928|Amsterdam,1932|Los Angeles,1936|Berlin,1952|Helsinki,1956|Melbourne,1960|Rome,1964|Tokyo,1968|Mexico City,1972|Munich,1976|Montreal,1980|Moscow,1988|Seoul,1992|Barcelona,1996|Atlanta,2000|Sydney,2004|Athens,2008|Beijing,2012|London,2016|Rio de Janeiro,2024|Paris`,k=>`Which city hosted the ${k} Summer Olympics?`,oth);
facts("History",`1924|Chamonix,1928|St. Moritz,1932|Lake Placid,1936|Garmisch-Partenkirchen,1952|Oslo,1956|Cortina d'Ampezzo,1960|Squaw Valley,1964|Innsbruck,1968|Grenoble,1972|Sapporo,1984|Sarajevo,1988|Calgary,1992|Albertville,1994|Lillehammer,1998|Nagano,2002|Salt Lake City,2006|Turin,2010|Vancouver,2014|Sochi,2018|Pyeongchang,2022|Beijing`,k=>`Which city was the main host of the ${k} Winter Olympics?`,oth);
facts("History",`1930|Uruguay,1934|Italy,1938|France,1950|Brazil,1954|Switzerland,1958|Sweden,1962|Chile,1966|England,1970|Mexico,1974|West Germany,1978|Argentina,1982|Spain,1990|Italy,1994|United States,1998|France,2006|Germany,2010|South Africa,2014|Brazil,2018|Russia,2022|Qatar`,k=>`Which country hosted the ${k} men's FIFA World Cup?`,oth);
facts("History",`1930|Uruguay,1934|Italy,1938|Italy,1950|Uruguay,1954|West Germany,1958|Brazil,1962|Brazil,1966|England,1970|Brazil,1974|West Germany,1978|Argentina,1982|Italy,1986|Argentina,1990|West Germany,1994|Brazil,1998|France,2002|Brazil,2006|Italy,2010|Spain,2014|Germany,2018|France,2022|Argentina`,k=>`Who won the ${k} men's FIFA World Cup?`,(v,i,a)=>["Brazil","Italy","Argentina","France","Netherlands","Spain"].sort(()=>Math.random()-.5));
facts("History",`Libya|1951,Tunisia|1956,Cameroon|1960,Senegal|1960,Togo|1960,Mali|1960,Madagascar|1960,Somalia|1960,Benin|1960,Niger|1960,Burkina Faso|1960,Ivory Coast|1960,Chad|1960,Gabon|1960,Mauritania|1960,Sierra Leone|1961,Tanganyika|1961,Uganda|1962,Rwanda|1962,Burundi|1962,Malawi|1964,The Gambia|1965,Lesotho|1966,Mauritius|1968,Eswatini|1968,Equatorial Guinea|1968,Cape Verde|1975,Comoros|1975,Seychelles|1976,Djibouti|1977,Pakistan|1947,Sri Lanka|1948,Indonesia (declared)|1945,the Philippines (from the US)|1946,Jamaica|1962,Singapore|1965,Guyana|1966,Bangladesh (declared)|1971,Papua New Guinea|1975,Belize|1981`,k=>`In which year did ${k} gain independence?`,yr);
facts("History",`William the Conqueror|1066,William II|1087,Henry I|1100,Stephen|1135,Henry II|1154,Richard I|1189,King John|1199,Henry III|1216,Edward I|1272,Edward II|1307,Edward III|1327,Richard II|1377,Henry IV|1399,Henry V|1413,Henry VI|1422,Edward IV|1461,Richard III|1483,Henry VII|1485,Henry VIII|1509,Edward VI|1547,Mary I|1553,Elizabeth I|1558,James I|1603,Charles I|1625,Charles II|1660,James II|1685,Queen Anne|1702,George I|1714,George II|1727,George III|1760,George IV|1820,William IV|1830,Edward VII|1901,George V|1910,George VI|1936,Elizabeth II|1952,Charles III|2022`,k=>`In which year did the reign of ${k} of England or Britain begin?`,yr);
facts("History",`the Battle of Marathon fought|490 BC,Alexander the Great die|323 BC,Julius Caesar get assassinated|44 BC`,k=>`In which year was ${k}?`.replace("was Alexander the Great die","did Alexander the Great die"),v=>["31 BC","146 BC","216 BC"]);
facts("History",`the Edict of Milan issued|313,the Hijra of Muhammad to Medina made|622,the Battle of Tours fought|732,the First Crusade launched|1095,the Battle of Agincourt fought|1415,Granada taken by Spain|1492,the Spanish Armada defeated|1588,Jamestown founded|1607,the Peace of Westphalia signed|1648,the Boston Tea Party held|1773,the US Constitution drafted|1787,the Louisiana Purchase made|1803,the Battle of Trafalgar fought|1805,the Congress of Vienna opened|1814,the Communist Manifesto published|1848,the Crimean War begun|1853,Darwin's Origin of Species published|1859,the Meiji Restoration begun|1868,the telephone patented by Bell|1876,the Battle of Isandlwana fought|1879,Franz Ferdinand assassinated|1914,the Treaty of Versailles signed|1919,Tutankhamun's tomb found|1922,the Spanish Civil War begun|1936,Germany's invasion of Poland launched|1939,Pearl Harbor attacked|1941,the D-Day landings made|1944,apartheid introduced in South Africa|1948,the Treaty of Rome signed|1957,Martin Luther King Jr. assassinated|1968,the Soweto uprising begun|1976,Liberia's military coup led by Samuel Doe staged|1980,the World Wide Web proposed|1989,the Maastricht Treaty signed|1992,Kofi Annan made UN Secretary-General|1997,George Weah sworn in as president|2018`,k=>`In which year was ${k}?`,yr);
facts("History",`1960|Soviet Union,1964|Spain,1968|Italy,1972|West Germany,1976|Czechoslovakia,1980|West Germany,1984|France,1988|Netherlands,1992|Denmark,1996|Germany,2000|France,2004|Greece,2008|Spain,2012|Spain,2016|Portugal,2020|Italy,2024|Spain`,k=>`Who won the ${k} men's European Championship in football?`,v=>["England","Belgium","Croatia","Sweden"]);
facts("History",`1957|Egypt,1959|Egypt,1962|Ethiopia,1963|Ghana,1965|Ghana,1968|DR Congo,1970|Sudan,1972|Congo-Brazzaville,1974|Zaire,1976|Morocco,1978|Ghana,1980|Nigeria,1982|Ghana,1984|Cameroon,1986|Egypt,1988|Cameroon,1990|Algeria,1992|Ivory Coast,1994|Nigeria,1996|South Africa,1998|Egypt,2000|Cameroon,2002|Cameroon,2004|Tunisia,2006|Egypt,2008|Egypt,2010|Egypt,2012|Zambia,2013|Nigeria,2015|Ivory Coast,2017|Cameroon,2019|Algeria,2021|Senegal`,k=>`Who won the ${k} Africa Cup of Nations?`,v=>["Mali","Guinea","Burkina Faso","Angola"]);
facts("History",`Robert Walpole|1721,William Pitt the Younger|1783,Robert Peel|1834,Benjamin Disraeli|1868,Stanley Baldwin|1923,David Lloyd George|1916,Ramsay MacDonald|1924,Neville Chamberlain|1937,Winston Churchill|1940,Clement Attlee|1945,Anthony Eden|1955,Harold Macmillan|1957,Harold Wilson|1964,Edward Heath|1970,James Callaghan|1976,Margaret Thatcher|1979,John Major|1990,Tony Blair|1997,Gordon Brown|2007,David Cameron|2010,Theresa May|2016,Boris Johnson|2019,Rishi Sunak|2022,Keir Starmer|2024`,k=>`In which year did ${k} first become British Prime Minister?`,yr);
facts("History",`Trygve Lie|1946,Dag Hammarskjöld|1953,U Thant|1961,Kurt Waldheim|1972,Javier Pérez de Cuéllar|1982,Boutros Boutros-Ghali|1992,António Guterres|2017`,k=>`In which year did ${k} become UN Secretary-General?`,yr);
facts("History",`Stephen Allen Benson|1856,Daniel Bashiel Warner|1864,James Spriggs Payne|1868,Arthur Barclay|1904,Daniel Howard|1912,Charles D. B. King|1920,Edwin Barclay|1930,William Tubman|1944,William Tolbert|1971,Charles Taylor|1997,Joseph Boakai|2024`,k=>`In which year did ${k} first become President of Liberia?`,yr);
facts("History",`the Eiffel Tower completed|1889,the first Nobel Prizes awarded|1901,the Model T Ford introduced|1908,women over 30 given the vote in Britain|1918,the Empire State Building opened|1931,the Bretton Woods Conference held|1944,the Universal Declaration of Human Rights adopted|1948,the Warsaw Pact formed|1955,the Bandung Conference held|1955,OPEC founded|1960,the first human heart transplant performed|1967,Watergate's Nixon resignation announced|1974,the Vietnam War ended with the fall of Saigon|1975,the Camp David Accords signed|1978,the Falklands War fought|1982,the Tiananmen Square crackdown carried out|1989,the Good Friday Agreement signed|1998,the Panama Canal handed to Panama|1999,Barack Obama first elected president|2008,the Arab Spring begun in Tunisia|2010,the Paris climate agreement adopted|2015,Britain's vote to leave the EU held|2016,the COVID-19 pandemic declared by the WHO|2020`,k=>`In which year was ${k}?`,yr);
const extra=load("extra",{});
for(const c in extra)bank[c]?.push(...extra[c]);

/* ===== Online API ===== */
const API_BASE = "https://smartgk-api.onrender.com";
let online = false;
let lastNotice = "";

const remote = load("remote", {});
for (const c in remote) {
  if (bank[c]) bank[c].push(...remote[c]);
}

async function api(path, opts = {}, ms = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(API_BASE + path, { ...opts, signal: ctrl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

async function pullRemoteQuestions() {
  try {
    const data = await api("/api/questions");
    const packs = data.packs || {};
    let added = 0;

    for (const [c, list] of Object.entries(packs)) {
      if (!bank[c]) continue;
      for (const item of list) {
        if (!Array.isArray(item) || item.length !== 5) continue;
        if (new Set(item.slice(1)).size < 4) continue;
        if (bank[c].some((e) => e[0] === item[0])) continue;

        bank[c].push(item);
        (remote[c] ??= []).push(item);
        added++;
      }
    }

    save("remote", remote);
    online = true;
    return added;
  } catch {
    online = false;
    return -1;
  }
}

pullRemoteQuestions().then((n) => {
  if (n > 0 && app.querySelector("h2")?.textContent === "Pick a quiz") home();
});

function importer(){
  clear("Import questions");
  add("p","Choose a text file. One question per line: Subject|Question|Correct|Wrong|Wrong|Wrong. Subjects: Science, English, Math, History.");
  const f=add("input");f.type="file";f.accept=".txt,text/plain";
  const msg=add("p");
  f.onchange=async()=>{
    let added=0,skipped=0;
    for(const line of (await f.files[0].text()).split("\n")){
      if(!line.trim())continue;
      const [c,...v]=line.split("|").map(x=>x.trim());
      if(!Object.hasOwn(bank,c)||v.length!==5||v.some(x=>!x)||new Set(v.slice(1)).size<4||bank[c].some(e=>e.join("|")===v.join("|"))){skipped++;continue}
      bank[c].push(v);(extra[c]??=[]).push(v);added++;
    }
    save("extra",extra);msg.textContent=`Added ${added}. Skipped ${skipped}.`;
  };
  btn("Go back",home,"main");
}
let mine=load("mine",[]), stats=load("stats",{games:0,right:0,total:0,best:{}});
document.documentElement.className=load("theme",matchMedia("(prefers-color-scheme: dark)").matches?"dark":"");
let G, timer;

/* OTA_QA_COLORS */
(function(){
  if(document.getElementById("ota-style")) return;
  var st = document.createElement("style");
  st.id = "ota-style";
  st.textContent = ".qtext{color:var(--pen);font-weight:600}.atext{color:var(--ok);font-weight:700}.qtitle{color:var(--pen)}.review-qa{margin:8px 0;padding:10px;border:1px solid var(--line);border-radius:6px;background:var(--card)}.review-qa .qtext{display:block}.review-qa .atext{display:block;margin-top:4px}";
  document.head.appendChild(st);
})();
function escQA(v){return String(v).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]})}
function qaHTML(q,a){return '<span class="qtext">Q: '+escQA(q)+'</span><br><span class="atext">Answer: '+escQA(a)+'</span>'}

function add(tag,text="",cls=""){const e=document.createElement(tag);e.textContent=text;e.className=cls;app.append(e);return e}
function btn(text,fn,cls){const b=add("button",text,cls);b.onclick=()=>fn(b);return b}
function clear(title){clearInterval(timer);if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}if(mpPollTimer){clearInterval(mpPollTimer);mpPollTimer=null;}app.replaceChildren();add("h2",title)}
function clearKeepMp(title){clearInterval(timer);if(livePollTimer){clearInterval(livePollTimer);livePollTimer=null;}app.replaceChildren();add("h2",title)}
function mix(a,rnd=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function fresh(c,list){
  const seen=load("seen",{});let used=new Set(seen[c]);
  let left=mix(list.filter(e=>!used.has(e[0])));
  if(!left.length){used=new Set();left=mix(list)}
  const out=left.slice(0,10);
  seen[c]=[...used,...out.map(e=>e[0])];save("seen",seen);
  return out;
}
let mistakes=load("mistakes",[]), known=load("known",{}), sound=load("sound",true), audio;
function feedback(ok){
  if(!sound)return;
  navigator.vibrate?.(ok?40:[90,60,90]);
  try{
    audio??=new AudioContext();
    const o=audio.createOscillator(),g=audio.createGain();
    o.frequency.value=ok?880:220;g.gain.value=.1;
    o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.18);
  }catch{}
}
function record(item,ok){
  mistakes=mistakes.filter(e=>e[0]!==item[0]);
  if(ok)known[item[0]]=1;else mistakes.push(item);
  save("mistakes",mistakes);save("known",known);
}
function progress(){
  clear("My progress");
  add("p","Questions you have answered correctly.");
  for(const c in bank){
    const done=l=>l.filter(e=>known[e[0]]).length;
    add("h2",`${c}: ${done(bank[c])} of ${bank[c].length}`);
    const bar=add("progress");bar.max=bank[c].length;bar.value=done(bank[c]);
    add("p",pools(c).map((l,i)=>`${LEVELS[i]} ${done(l)}/${l.length}`).join(", "));
  }
  btn("Go back",home,"main");
}
window.Capacitor?.Plugins?.App?.addListener("backButton",()=>{
  if(!document.getElementById("start").hidden)return window.Capacitor.Plugins.App.exitApp();
  [...app.querySelectorAll("button")].find(b=>b.textContent==="Go back")?.click();
});
const LEVELS=["Easy","Medium","Hard"];
function level(c,q){
  const first=bank[c].findIndex(e=>e[0]===q);
  if(c==="Math"){
    if(/What is \d+ [+−×÷] \d+\?$/.test(q)) return 0;
    if(/average|area|perimeter|right angle|straight angle|full circle|minutes|seconds|centimeters|meters|grams|kilograms|hours|months|prime|even|divisible|next/i.test(q)) return 0;
    if(/\^|√|LCM|HCF|fraction|decimal/i.test(q)) return 1;
    if(/solve for x|what is x|%|speed|cost|interest|radius|diameter|triangle|BODMAS/i.test(q)) return 2;
    return 1;
  }
  if(first<20&&first>=0)return 0;
  if(c==="Science"){
    const num=q.match(/number (\d+)\?/),sym=q.match(/symbol (\w+)\?/);
    const z=num?+num[1]:sym?syms.indexOf(sym[1])+1:names.findIndex(n=>q.endsWith(` ${n.toLowerCase()}?`))+1;
    return !z?1:z<=20?0:z<=56?1:2;
  }
  if(c==="English")return /plural|opposite of "(hot|big|fast|high|early|hard|rich|strong|happy|full|open|light|wet|young|near|long|clean|cheap|easy|true|love|begin|buy|push)"/.test(q)?0:/participle/.test(q)?2:1;
  if(/World War|Titanic|Moon|Berlin Wall|Eiffel|COVID|(16th|35th|44th|46th) US president|(2010|2014|2018|2022) men's FIFA|(2008|2012|2016|2024) Summer/.test(q))return 0;
  return /US state|reign|Cup of Nations|Prime Minister|Secretary-General|President of Liberia|European Champ|Winter/.test(q)?2:1;
}
function pools(c){
  const out=[[],[],[]];
  bank[c].forEach(e=>out[level(c,e[0])].push(e));
  return out;
}
function chooseLevel(title,lists,back,go){
  clear(`${title}: choose a level`);
  lists.forEach((l,i)=>btn(`${LEVELS[i]}: ${l.length} questions (best ${stats.best[`${title} ${LEVELS[i]}`]||0})`,()=>go(l,`${title} ${LEVELS[i]}`)));
  btn("Go back",back);
}
function studyMenu(){
  clear("Study and practise");
  for(const c in bank)btn(c,()=>subject(c));
  btn("Go back",home);
}
function subject(c){
  clear(c);
  btn("Study questions and answers",()=>chooseLevel(c,pools(c),()=>subject(c),l=>study(c,0,l)));
  btn("Practise without a timer",()=>chooseLevel(c,pools(c),()=>subject(c),(l,k)=>start(k,mix(l),true)));
  btn("Go back",studyMenu);
}
function study(c,page,list){
  const size=20,pages=Math.ceil(list.length/size);
  clear(`${c}: page ${page+1} of ${pages}`);
  add("p","Think of the answer, then tap the question to check.");
  list.slice(page*size,(page+1)*size).forEach(([q,a])=>{
    const b=btn(q,el=>{
      if(el.dataset.shown==="1"){el.innerHTML='<span class="qtext">Q: '+escQA(q)+'</span>';el.dataset.shown="0"}
      else{el.innerHTML=qaHTML(q,a);el.dataset.shown="1"}
    });
    b.innerHTML='<span class="qtext">Q: '+escQA(q)+'</span>';
  });
  if(page+1<pages)btn("Next page",()=>study(c,page+1,list),"main");
  if(page>0)btn("Previous page",()=>study(c,page-1,list));
  btn("Go back",()=>subject(c));
  scrollTo(0,0);
}
// name: [dark, background, card, text, border, accent, start screen]
const THEMES={
  Sky:[0,"#dbeeff","#ffffff","#10243d","#9fc0e0","#1d4ed8","#12396b"],
  Sand:[0,"#f3e6c8","#fffaf0","#33270f","#cdb98a","#7a4b00","#5a3d0c"],
  Mint:[0,"#d9f2e6","#ffffff","#0f2e22","#9ccdb6","#0f6b47","#0d4a33"],
  Midnight:[1,"#0b1026","#171f45","#eef1ff","#3b467a","#9db0ff","#0b1026"],
  Forest:[1,"#0e2118","#183427","#ecfff4","#3a6450","#7fe0ad","#0e2118"],
  Plum:[1,"#24102e","#3a1c49","#fbeeff","#6d4380","#e3a6ff","#24102e"]
};
let chosen=load("bg","Default"), photo=load("photo","");
function paint(){
  const r=document.documentElement,t=THEMES[chosen];
  r.removeAttribute("style");
  r.className=(t?t[0]:load("theme",matchMedia("(prefers-color-scheme: dark)").matches?"dark":"")==="dark")?"dark":"";
  if(t)["--bg","--card","--ink","--line","--pen","--start"].forEach((k,i)=>r.style.setProperty(k,t[i+1]));
  if(t)r.style.setProperty("--on",t[0]?t[1]:"#ffffff");
  if(chosen==="Photo"&&photo){r.classList.add("photo");r.style.setProperty("--photo",`url("${photo}")`)}
}
function setBg(n){chosen=n;save("bg",n);paint();backgrounds()}
function backgrounds(){
  clear("Choose a background");
  ["Default",...Object.keys(THEMES)].forEach(n=>{
    const b=btn(n+(n===chosen?" (selected)":""),()=>setBg(n));
    if(THEMES[n]){b.style.background=THEMES[n][1];b.style.color=THEMES[n][3]}
  });
  add("p","Or use your own picture:");
  const f=add("input");f.type="file";f.accept="image/*";
  const msg=add("p");
  f.onchange=async()=>{
    try{
      const img=await createImageBitmap(f.files[0]),k=Math.min(1,1280/Math.max(img.width,img.height));
      const c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      photo=c.toDataURL("image/jpeg",.7);save("photo",photo);setBg("Photo");
    }catch{msg.textContent="That picture could not be opened. Try a JPG or PNG."}
  };
  btn("Go back",home,"main");
}
paint();
function home(){
  clear("Pick a quiz");
    if (lastNotice) { add("p", lastNotice); lastNotice = ""; }

  const sec = (t) => add("p", t, "section-title");

    sec("Play");
  btn("Daily quiz", async () => {
    try {
      const d = await api("/api/daily");
      if (d.questions?.length) { start("Daily", d.questions); return; }
      throw new Error("empty");
    } catch {
      let s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-",""));
      const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
      start("Daily", mix(Object.values(bank).flat(),rnd).slice(0,5));
    }
  },"main");

  btn("Mixed challenge",()=>{
    const lists=[[],[],[]];
    for(const c in bank)pools(c).forEach((l,i)=>lists[i].push(...l));
    lists[1].push(...mine);
    chooseLevel("Mixed",lists,home,(l,k)=>start(k,fresh(k,l)));
  },"main");

  btn("Study and practise",studyMenu);
  btn("Leaderboard", async () => {
    clear("Leaderboard");
    try {
      const d = await api("/api/leaderboard");
      if (!d.top?.length) add("p","No scores yet.");
      d.top.forEach((s,i)=>add("p",`${i+1}. ${s.name} — ${s.score}/${s.total}`));
    } catch {
      add("p","Server unavailable. Try again later.");
    }
    btn("Go back", home, "main");
  });
  if(mistakes.length)btn(`Retry my mistakes (${mistakes.length})`,()=>start("Mistakes",mix(mistakes).slice(0,10),true));

  sec("Notebooks");
  btn("Open notebooks", notebooksMenu);

  sec("Categories");
  const g = document.createElement("div");
  g.className = "grid2";
  app.append(g);
  for(const c in bank){
    const b = document.createElement("button");
    b.textContent = `${c} (${bank[c].length})`;
    b.onclick = () => chooseLevel(c, pools(c), home, (l,k)=>start(k,fresh(k,l)));
    g.append(b);
  }
  if(mine.length)btn(`My questions (${mine.length})`,()=>start("Mine",mix(mine)));

  sec("Online & settings");
  btn(online ? "Online: update questions" : "Offline: try update questions", async (b) => {
    b.disabled = true;
    b.textContent = "Checking server...";
    const n = await pullRemoteQuestions();
    lastNotice = n > 0 ? `Added ${n} new questions.` : n === 0 ? "You are already up to date." : "Server unavailable. Using offline questions.";
    home();
  });
  btn("Share / invite friends (APK link)", shareAppScreen);
  btn("Settings & tools", toolsMenu);

  const back = btn("Go back", () => { document.getElementById("start").hidden = false; });
  back.classList.add("foot");
}


var APK_LINK = "https://github.com/marcuswillimas29-hash/smartgk/releases/latest/download/smartgk.apk";

function openExternal(url){
  try{
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App){
      // Capacitor handles target="_system" via Intent
    }
  }catch(e){}
  var a = document.createElement("a");
  a.href = url;
  a.target = "_system";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function shareAppScreen(){
  clear("Share Smart GK with friends");
  add("p","Send this link or let friends scan the QR code to download the latest Smart GK APK.");

  var inp = add("input");
  inp.value = APK_LINK;
  inp.readOnly = true;

  var qr = document.createElement("img");
  qr.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" + encodeURIComponent(APK_LINK);
  qr.alt = "APK download QR";
  qr.style.cssText = "display:block;margin:12px auto;background:#fff;padding:8px;border-radius:10px;max-width:220px;width:100%";
  app.append(qr);

  btn("Share download link", async function(){
    var text = "Play Smart GK quizzes! Download the latest APK here: " + APK_LINK;
    try{
      if(navigator.share) await navigator.share({ title:"Smart GK", text:text, url:APK_LINK });
      else { await navigator.clipboard.writeText(text); toast("Link copied to clipboard"); }
    }catch(e){}
  }, "main");

  btn("Copy APK link", async function(){
    try{ await navigator.clipboard.writeText(APK_LINK); toast("APK link copied"); }
    catch(e){ toast("Copy manually: " + APK_LINK); }
  });

  btn("Download latest APK in browser", function(){
    openExternal(APK_LINK);
  }, "main");

  btn("Check latest APK version", async function(){
    try{
      var info = await api("/api/app-info");
      var current = "unknown";
      try{
        var capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
        if(capApp && capApp.getInfo){
          var inf = await capApp.getInfo();
          current = inf.version || current;
        }
      }catch(e){}
      add("p","Current APK: " + current + " • Latest APK: " + (info.latestVersion || "?"));
      if(info.latestVersion && current !== info.latestVersion) toast("New APK available: " + info.latestVersion);
      else toast("You have the latest APK");
    }catch(e){ toast("Could not check version (offline)"); }
  });

  btn("Go back", home, "main");
}

function toolsMenu(){
  clear("Settings & tools");
      btn("Add a question", editor);
  btn("Import questions", importer);
  btn("My statistics", showStats);
  btn("My progress", progress);
  btn("Change background", backgrounds);
  btn(`Sound and vibration: ${sound?"on":"off"}`, () => { sound=!sound; save("sound",sound); toolsMenu(); });
  btn("Light or dark mode", () => {
    const dark = !document.documentElement.classList.contains("dark");
    save("theme", dark ? "dark" : "");
    chosen = "Default";
    save("bg", chosen);
    paint();
    toolsMenu();
  });
  btn("Go back", home, "main");
}


let notebooks = load("notebooks", {});
for (const c in notebooks) {
  if (!bank[c]) continue;
  for (const item of notebooks[c]) {
    if (Array.isArray(item) && item.length === 5 && !bank[c].some(e => e[0] === item[0])) {
      bank[c].push(item);
    }
  }
}

function saveNotebookQuestion(c, item) {
  (notebooks[c] ??= []).push(item);
  save("notebooks", notebooks);
  if (bank[c] && !bank[c].some(e => e[0] === item[0])) {
    bank[c].push(item);
  }
}

function notebooksMenu() {
  clear("Notebooks");
  add("p", "Pick a category book to view answers, study, or add new questions.");
  for (const c in bank) {
    const count = (notebooks[c] || []).length;
    btn("📘 " + c + " notebook (" + count + " saved)", () => openNotebook(c));
  }
  btn("Go back", home, "main");
}

function openNotebook(c) {
  const list = notebooks[c] || [];
  clear(c + " notebook");
  add("p", "Saved questions: " + list.length + ". Tap any question to reveal its answer.");

  btn("Study these questions", () => studyNotebook(c, 0));
  if (list.length) {
    btn("Quiz from this notebook", () => start(c + " Notebook", mix(list)), "main");
  }
  btn("Add question to this book", () => notebookEditor(c), "main");

  if (!list.length) {
    add("p", "No questions saved in this notebook yet.");
  }

  list.forEach((item, idx) => {
    const [q, a] = item;
    const qb = btn("Q: " + q, (el) => {
      if (el.dataset.shown === "1") { el.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>'; el.dataset.shown = "0"; }
      else { el.innerHTML = qaHTML(q, a); el.dataset.shown = "1"; }
    });
    qb.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';

    const del = btn("Delete", () => {
      notebooks[c].splice(idx, 1);
      save("notebooks", notebooks);
      bank[c] = bank[c].filter(e => e[0] !== q);
      openNotebook(c);
    });
    del.style.padding = "8px";
    del.style.marginTop = "4px";
    del.style.marginBottom = "12px";
    del.style.color = "var(--no)";
  });

  btn("Go back", notebooksMenu);
  scrollTo(0, 0);
}

function studyNotebook(c, page) {
  const list = notebooks[c] || [];
  const size = 20;
  const pages = Math.max(1, Math.ceil(list.length / size));

  clear(c + " notebook study: page " + (page + 1) + " of " + pages);
  add("p", "Think of the answer, then tap the question to check.");

  list.slice(page * size, (page + 1) * size).forEach(([q, a]) => {
    const b = btn(q, (el) => {
      if (el.dataset.shown === "1") { el.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>'; el.dataset.shown = "0"; }
      else { el.innerHTML = qaHTML(q, a); el.dataset.shown = "1"; }
    });
    b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
  });

  if (page + 1 < pages) btn("Next page", () => studyNotebook(c, page + 1), "main");
  if (page > 0) btn("Previous page", () => studyNotebook(c, page - 1));
  btn("Go back", () => openNotebook(c));
  scrollTo(0, 0);
}

function notebookEditor(c) {
  clear("Add to " + c + " notebook");

  const f = ["Question", "Correct answer", "Wrong answer 1", "Wrong answer 2", "Wrong answer 3"].map(p => {
    const i = add("input");
    i.placeholder = p;
    return i;
  });

  const msg = add("p");

  btn("Save to notebook", () => {
    const v = f.map(i => i.value.trim());
    if (v.some(x => !x) || new Set(v.slice(1)).size < 4) {
      msg.textContent = "Fill every box and use four different answers.";
      return;
    }
    if ((notebooks[c] || []).some(e => e[0] === v[0]) || bank[c].some(e => e[0] === v[0])) {
      msg.textContent = "That question already exists in this category or notebook.";
      return;
    }

    saveNotebookQuestion(c, v);
    f.forEach(i => i.value = "");
    msg.textContent = "Saved to " + c + " notebook.";
  }, "main");

  btn("Go back", () => openNotebook(c));
}

function start(name,list,practice=false){G={practice,name,list,i:0,score:0,right:0,streak:0,half:true,skip:true,missed:[]};ask()}
function ask(){
  const [q,answer,...wrong]=G.list[G.i];
  clear(q);
  app.querySelector("h2")?.classList.add("qtitle");
  add("p",`Question ${G.i+1} of ${G.list.length}. `+(G.practice?`${G.right} correct so far.`:`Score ${G.score}. Streak ${G.streak}.`));
  const bar=add("progress");bar.max=20;bar.value=20;bar.hidden=G.practice;
  const opts=mix([answer,...wrong]).map(t=>btn(t,b=>pick(t,b)));
  let done=false;
  const half=btn("Lifeline: 50:50",b=>{
    mix(opts.filter(o=>o.textContent!==answer)).slice(0,2).forEach(o=>o.disabled=true);
    G.half=false;b.disabled=true;
  });
  const skip=btn("Lifeline: skip",()=>{G.skip=false;G.list.splice(G.i,1);G.i<G.list.length?ask():end()});
  half.disabled=!G.half;skip.disabled=!G.skip;half.hidden=skip.hidden=G.practice;
  btn("Go back",home);
  let left=20;
  if(!G.practice)timer=setInterval(()=>{bar.value=--left;if(left<=0)pick(null)},1000);
  function pick(t,b){
    if(done)return;done=true;clearInterval(timer);
    record([q,answer,...wrong],t===answer);feedback(t===answer);
    [...opts,half,skip].forEach(o=>o.disabled=true);
    opts.find(o=>o.textContent===answer).classList.add("right");
    if(t===answer){G.right++;G.streak++;G.score+=10+Math.min(G.streak-1,5)*2}
    else{G.streak=0;G.missed.push([q,answer]);if(b)b.classList.add("wrong")}
    add("p",t===answer?"Correct.":(t===null?"Time is up. ":"Wrong. ")+`Answer: ${answer}`);
    btn(G.i+1<G.list.length?"Next question":"Finish",()=>{++G.i<G.list.length?ask():end()},"main").scrollIntoView();
  }
}
function end(){
  const n=G.list.length;
  if(G.practice)return G.name==="Mistakes"?home():studyMenu();
  stats.games++;stats.right+=G.right;stats.total+=n;
  stats.best[G.name]=Math.max(stats.best[G.name]||0,G.score);save("stats",stats);

  clear(`${G.score} points`);
  add("p",`You got ${G.right} of ${n} correct.`);
  if(G.missed.length){add("h2","Review your misses");G.missed.forEach(([q,a])=>{const p=add("p");p.className="review-qa";p.innerHTML=qaHTML(q,a)})}

  if (G.score > 0) {
    add("h2","Online leaderboard");
    const inp = add("input");
    inp.placeholder = "Your name (optional)";
    const msg = add("p");

    btn("Submit score", async () => {
      const name = inp.value.trim();
      if (!name) { msg.textContent = "Enter a name first."; return; }
      try {
        const res = await api("/api/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, score: G.score, total: n })
        });
        msg.textContent = `Submitted. Top: ${res.top[0]?.name || "—"} (${res.top[0]?.score ?? "—"})`;
      } catch {
        msg.textContent = "Could not submit. Server unavailable.";
      }
    });
  }

  btn("Go back",home,"main");
}
function showStats(){
  clear("My statistics");
  add("p",`Games played: ${stats.games}`);
  add("p",`Correct answers: ${stats.right} of ${stats.total}`);
  add("p",`Accuracy: ${stats.total?Math.round(100*stats.right/stats.total):0}%`);
  btn("Go back",home,"main");
}
function editor(){
  clear("Add a question");
  const f=["Question","Correct answer","Wrong answer 1","Wrong answer 2","Wrong answer 3"].map(p=>{const i=add("input");i.placeholder=p;return i});
  const msg=add("p");
  btn("Save question",()=>{
    const v=f.map(i=>i.value.trim());
    if(v.some(x=>!x)||new Set(v.slice(1)).size<4){msg.textContent="Fill every box and use four different answers.";return}
    mine.push(v);save("mine",mine);f.forEach(i=>i.value="");msg.textContent="Saved.";
  },"main");
  btn("Go back",home);
}

/* ===== SMARTGK V2 FEATURE PACK ===== */
(function(){
  if(document.getElementById("v2-style")) return;
  var st=document.createElement("style");
  st.id="v2-style";
  st.textContent=`
  .qtext{color:var(--pen);font-weight:600}
  .atext{color:var(--ok);font-weight:700}
  .qtitle{color:var(--pen)}
  .review-qa{margin:8px 0;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--card)}
  .review-qa .qtext,.review-qa .atext{display:block;margin-top:2px}
  .profile-card{padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--card);margin-bottom:6px}
  .profile-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;font-weight:600}
  .badge{display:inline-block;padding:4px 8px;margin:3px;border-radius:999px;border:1px solid var(--line);font-size:13px}
  .badge.on{border-color:var(--ok);color:var(--ok)}
  .chart-row{margin:8px 0}
  .chart-label{display:flex;justify-content:space-between;font-size:14px}
  .chart-track{height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin-top:3px}
  .chart-fill{height:100%;background:var(--pen);border-radius:6px}
  .tabbar{display:flex;gap:8px;margin-top:8px}
  .tabbar button{flex:1;margin-top:0;text-align:center;padding:10px}
  .tabbar button.active{border:2px solid var(--pen);font-weight:700}
  .item-card{border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:8px;background:var(--card)}
  .item-card button{margin-top:6px}
  .small-actions{display:flex;gap:6px;margin-top:6px}
  .small-actions button{flex:1;margin-top:0;padding:8px;font-size:14px;text-align:center}
  .danger-btn{color:var(--no)}
  .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#14263d;color:#fff;padding:10px 14px;border-radius:8px;z-index:99;font-size:14px;max-width:90%;text-align:center}
  html.font-large body{font-size:19px}
  html.font-xl body{font-size:21px}
  `;
  document.head.appendChild(st);
})();

var settings = load("settings", { timer: 20, lives: false, negative: false, fontSize: "normal", reminder: false });
var profile = load("profile", { name: "", xp: 0, level: 1, streak: 0, lastDay: "", syncId: "" });
if (!profile.avatar) profile.avatar = "🎓";
if (!profile.syncId) { profile.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase(); save("profile", profile); }
var bookmarks = load("bookmarks", []);
var catStats = load("catStats", {});
var pendingScores = load("pendingScores", []);
if (!stats.achievements) stats.achievements = {};

function applyFontSize(){
  document.documentElement.classList.remove("font-large","font-xl");
  if(settings.fontSize==="large") document.documentElement.classList.add("font-large");
  if(settings.fontSize==="xl") document.documentElement.classList.add("font-xl");
}
applyFontSize();

function escQA(v){ return String(v).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }
function qaHTML(q,a){ return '<span class="qtext">Q: '+escQA(q)+'</span><br><span class="atext">Answer: '+escQA(a)+'</span>'; }
function todayStr(){ return new Date().toLocaleDateString("en-CA"); }
function yesterdayStr(){ var d=new Date(); d.setDate(d.getDate()-1); return d.toLocaleDateString("en-CA"); }
function toast(msg){
  var t=document.createElement("div"); t.className="toast"; t.textContent=msg; document.body.appendChild(t);
  setTimeout(function(){ t.remove(); }, 2400);
}
function catKeyFromName(name){
  for (var c in bank) if (name.indexOf(c)===0) return c;
  if (name.indexOf("Daily")===0) return "Daily";
  if (name.indexOf("Mixed")===0) return "Mixed";
  if (name.indexOf("Mine")===0) return "Mine";
  return "Other";
}
function isBookmarked(q){ return bookmarks.some(function(b){ return b[1]===q; }); }
function toggleBookmark(cat, item){
  var q=item[0], a=item[1], wrong=(item.slice(2)||[]).slice(0,3);
  var i=bookmarks.findIndex(function(b){ return b[1]===q; });
  if(i>=0){ bookmarks.splice(i,1); toast("Bookmark removed"); }
  else { bookmarks.push([cat,q,a].concat(wrong)); toast("★ Bookmarked"); }
  save("bookmarks", bookmarks);
}
function reportQuestion(cat, item){
  var reason = prompt("What is wrong with this question? (optional)", "Wrong answer / typo");
  if (reason === null) return;
  api("/api/report", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ category:cat, question:item[0], answer:item[1], reason:reason||"Reported" }) })
    .then(function(){ toast("Report sent"); })
    .catch(function(){ toast("Could not send report (offline)"); });
}
function flushPendingScores(){
  if(!pendingScores.length) return;
  var first = pendingScores[0];
  api("/api/score", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify(first) })
    .then(function(){ pendingScores.shift(); save("pendingScores", pendingScores); flushPendingScores(); })
    .catch(function(){});
}
function unlockBadge(id,label){
  if(!stats.achievements[id]){
    stats.achievements[id]=label;
    save("stats", stats);
    toast("🏆 Badge unlocked: " + label);
  }
}
function updateStreakAndXP(G){
  var today=todayStr(), yest=yesterdayStr();
  if(profile.lastDay!==today){
    if(profile.lastDay===yest) profile.streak=(profile.streak||0)+1;
    else profile.streak=1;
    profile.lastDay=today;
  }
  var gained=G.right*10;
  if(G.name==="Daily" && G.list.length>0 && G.right===G.list.length) gained+=30;
  profile.xp=(profile.xp||0)+gained;
  profile.level=Math.floor(profile.xp/100)+1;
  save("profile", profile);

  unlockBadge("first_quiz","First Quiz");
  if(profile.streak>=3) unlockBadge("streak_3","3-Day Streak");
  if(profile.streak>=7) unlockBadge("streak_7","7-Day Streak");
  if(G.streak>=10) unlockBadge("combo_10","10 in a Row");
  if((stats.right||0)>=100) unlockBadge("right_100","100 Correct");
  if(G.name==="Daily" && G.list.length>0 && G.right===G.list.length) unlockBadge("daily_perfect","Perfect Daily");
  return gained;
}

/* AVATAR_PHOTO_V1 */
function avatarDisplayHTML(sizePx){
  var s = sizePx || 36;
  if (profile.avatarPhoto) {
    return '<img src="' + profile.avatarPhoto + '" alt="avatar" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;vertical-align:middle;display:inline-block;border:2px solid var(--pen)">';
  }
  return '<span style="font-size:' + Math.round(s * 0.85) + 'px;line-height:1;vertical-align:middle">' + (profile.avatar || "🎓") + '</span>';
}

function processAvatarFile(file, cb){
  var reader = new FileReader();
  reader.onload = function(){
    var img = new Image();
    img.onload = function(){
      try{
        var size = 180;
        var c = document.createElement("canvas");
        c.width = size; c.height = size;
        var ctx = c.getContext("2d");
        var minSide = Math.min(img.width, img.height);
        var sx = (img.width - minSide) / 2;
        var sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        var dataUrl = c.toDataURL("image/jpeg", 0.72);
        cb(null, dataUrl);
      }catch(e){ cb(e); }
    };
    img.onerror = function(){ cb(new Error("Invalid image")); };
    img.src = reader.result;
  };
  reader.onerror = function(){ cb(new Error("Could not read file")); };
  reader.readAsDataURL(file);
}

function editProfile(){
  /* AVATAR_PHOTO_V1 */
  clear("👤 My Profile");

  var pct = Math.min(100, Math.round(((profile.xp % 100) / 100) * 100));

  var head = document.createElement("div");
  head.className = "profile-card";
  head.style.textAlign = "center";
  head.innerHTML =
    '<div style="display:flex;justify-content:center;align-items:center;height:84px">' + avatarDisplayHTML(76) + '</div>' +
    '<div style="font-size:20px;font-weight:700;margin-top:6px">' + (profile.name ? escQA(profile.name) : "Guest Player") + '</div>' + (profile.accountUsername ? '<div style="font-size:12.5px;opacity:.75;margin-top:2px">@' + escQA(profile.accountUsername) + '</div>' : "") +
    '<div style="margin-top:4px">Level ' + profile.level + ' • ' + profile.xp + ' XP • 🔥 ' + profile.streak + ' day streak</div>' +
    '<div class="chart-track" style="margin-top:8px"><div class="chart-fill" style="width:' + pct + '%"></div></div>';
  app.append(head);

  // Quick stats
  var acc = stats.total ? Math.round(100 * stats.right / stats.total) : 0;
  var st = document.createElement("div");
  st.className = "profile-card";
  st.innerHTML =
    '<div class="profile-top"><span>🎮 Games: ' + (stats.games || 0) + '</span><span>🎯 Accuracy: ' + acc + '%</span></div>' +
    '<div class="profile-top" style="margin-top:6px"><span>🏆 Badges: ' + Object.keys(stats.achievements || {}).length + '</span><span>⭐ Total XP: ' + profile.xp + '</span></div>';
  app.append(st);

  // Photo upload section
  add("h2", "Profile picture");
  var photoMsg = add("p", profile.avatarPhoto ? "Custom picture is active." : "You can upload a photo from your phone or pick an emoji below.");

  var fileInp = add("input");
  fileInp.type = "file";
  fileInp.accept = "image/*";
  fileInp.onchange = function(){
    var file = fileInp.files && fileInp.files[0];
    if (!file) return;
    photoMsg.textContent = "Processing picture...";
    processAvatarFile(file, function(err, dataUrl){
      if (err || !dataUrl) {
        photoMsg.textContent = "Could not use that image. Try a JPG or PNG.";
        return;
      }
      profile.avatarPhoto = dataUrl;
      save("profile", profile);
      toast("Profile picture updated");
      editProfile();
    });
  };

  if (profile.avatarPhoto) {
    btn("Remove picture (use emoji instead)", function(){
      delete profile.avatarPhoto;
      save("profile", profile);
      toast("Picture removed");
      editProfile();
    });
  }

  // Emoji picker (switches back to emoji)
  add("h2", "Or choose an emoji");
  var avWrap = document.createElement("div");
  avWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:6px";
  ["🎓","🧠","🚀","🦁","🏆","⚡","🌟","🎯","🔥","📚","🤴","👑","💎","🧑‍🚀"].forEach(function(em){
    var b = document.createElement("button");
    b.textContent = em;
    b.style.cssText = "width:52px;height:52px;margin-top:0;padding:0;text-align:center;font-size:26px;border-radius:12px" + (!profile.avatarPhoto && profile.avatar === em ? ";border:2px solid var(--pen)" : "");
    b.onclick = function(){
      profile.avatar = em;
      delete profile.avatarPhoto;
      save("profile", profile);
      toast("Avatar updated " + em);
      editProfile();
    };
    avWrap.append(b);
  });
  app.append(avWrap);

  // Name input
  add("h2", "Display name");
  var inp = add("input");
  inp.placeholder = "Enter your name";
  inp.value = profile.name || "";

  btn("Save name", function(){
    profile.name = inp.value.trim().slice(0, 24);
    save("profile", profile);
    toast("Profile saved");
    editProfile();
  }, "main");

  // Actions
  btn("🏆 Achievements & full statistics", showStats);
  btn("☁️ Cloud backup / restore (Code: " + profile.syncId + ")", cloudSyncMenu);
  btn("📲 Share app with friends", shareAppScreen);

  btn("Go back", home, "main");
}
function cloudSyncMenu(){
  clear("Cloud backup & restore");
  add("p", "Use this Sync Code on another phone to restore your notebooks, stats, bookmarks and profile.");
  var inp = add("input"); inp.placeholder="Sync code"; inp.value=profile.syncId;
  btn("Back up now to cloud", async function(){
    
    save("profile", profile);
    try{
      await api("/api/auth/save", { method:"POST", headers:{"Content-Type":"application/json", "Authorization":"Bearer " + sgkTok()}, body: JSON.stringify({
        uid: profile.syncId,
        data: { notebooks:notebooks, stats:stats, known:known, mistakes:mistakes, mine:mine, bookmarks:bookmarks, profile:profile, settings:settings }
      })});
      unlockBadge("cloud_sync","Cloud Sync");
      toast("Backed up to cloud");
    }catch(e){ toast("Backup failed (server unavailable)"); }
  }, "main");
  btn("Restore from cloud", async function(){
    var uid = inp.value.trim().toUpperCase();
    if(!uid){ toast("Enter sync code"); return; }
    try{
      var res = await api("/api/auth/load", { headers:{"Authorization":"Bearer " + sgkTok()} });
      var d = res.data || {};
      if(d.notebooks){ notebooks=d.notebooks; save("notebooks", notebooks); }
      if(d.stats){ stats=d.stats; save("stats", stats); }
      if(d.known){ known=d.known; save("known", known); }
      if(d.mistakes){ mistakes=d.mistakes; save("mistakes", mistakes); }
      if(d.mine){ mine=d.mine; save("mine", mine); }
      if(d.bookmarks){ bookmarks=d.bookmarks; save("bookmarks", bookmarks); }
      if(d.profile){ profile=Object.assign(profile, d.profile, { syncId: profile.syncId }); save("profile", profile); }
      if(d.settings){ settings=Object.assign(settings, d.settings); save("settings", settings); applyFontSize(); }
      toast("Restored! Reloading...");
      setTimeout(function(){ location.reload(); }, 700);
    }catch(e){ toast("Restore failed / code not found"); }
  });
  btn("Go back", toolsMenu);
}
function exportImportMenu(){
  clear("Export & import backup");
  add("p", "Save all notebooks, stats, bookmarks and progress to a JSON file, or restore from one.");
  btn("Download backup (.json)", function(){
    var data = { app:"SmartGK", at:Date.now(), notebooks:notebooks, stats:stats, known:known, mistakes:mistakes, mine:mine, bookmarks:bookmarks, profile:profile, settings:settings };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "smartgk-backup.json"; a.click();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    toast("Backup downloaded");
  }, "main");

  add("p", "Restore from backup file:");
  var f = add("input"); f.type="file"; f.accept=".json,application/json";
  f.onchange = async function(){
    try{
      var text = await f.files[0].text();
      var d = JSON.parse(text);
      if(d.notebooks) { notebooks=d.notebooks; save("notebooks", notebooks); }
      if(d.stats) { stats=d.stats; save("stats", stats); }
      if(d.known) { known=d.known; save("known", known); }
      if(d.mistakes) { mistakes=d.mistakes; save("mistakes", mistakes); }
      if(d.mine) { mine=d.mine; save("mine", mine); }
      if(d.bookmarks) { bookmarks=d.bookmarks; save("bookmarks", bookmarks); }
      if(d.profile) { profile=Object.assign(profile, d.profile); save("profile", profile); }
      if(d.settings) { settings=Object.assign(settings, d.settings); save("settings", settings); applyFontSize(); }
      toast("Backup restored. Reloading...");
      setTimeout(function(){ location.reload(); }, 700);
    }catch(e){ toast("Invalid backup file"); }
  };
  btn("Go back", toolsMenu);
}
async function setReminder(on){
  settings.reminder = !!on; save("settings", settings);
  var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
  if(!LN){ toast("Reminder works in the APK"); toolsMenu(); return; }
  try{
    var p = await LN.checkPermissions();
    if(p.display !== "granted") await LN.requestPermissions();
    if(settings.reminder){
      await LN.schedule({ notifications:[{ id:1001, title:"Smart GK Daily Quiz", body:"Time for today's 5-question daily quiz!", schedule:{ on:{ hour:20, minute:0 }, repeats:true, allowWhileIdle:true } }] });
      toast("Daily reminder set for 8:00 PM");
    }else{
      await LN.cancel({ notifications:[{ id:1001 }] });
      toast("Daily reminder off");
    }
  }catch(e){ toast("Reminder error: " + e.message); }
  toolsMenu();
}
function adminMenu(){
  clear("Remote packs & reports");
  add("p", "Reported questions (latest):");
  api("/api/reports", { headers: { "Authorization": "Bearer " + sgkTok() } }).then(function(d){
    if(!d.reports || !d.reports.length) add("p","No reports yet.");
    (d.reports||[]).forEach(function(r){
      var p=add("p"); p.className="item-card";
      p.innerHTML='<span class="qtext">'+escQA(r.question)+'</span><br><span class="atext">Ans: '+escQA(r.answer)+'</span><br>Reason: '+escQA(r.reason)+' ('+escQA(r.category)+')';
    });
  }).catch(function(){ add("p","Could not load reports."); });

  add("h2","Add question to remote pack");
  var catInp = add("input"); catInp.placeholder="Category (Science, English, Math, History)"; catInp.value="Science";
  var fields = ["Question","Correct answer","Wrong 1","Wrong 2","Wrong 3"].map(function(ph){
    var i=add("input"); i.placeholder=ph; return i;
  });
  var msg=add("p");
  btn("Publish to all users", async function(){
    var cat=catInp.value.trim();
    var item=fields.map(function(i){return i.value.trim();});
    if(!bank[cat]){ msg.textContent="Category must be Science, English, Math or History"; return; }
    if(item.some(function(x){return !x;}) || new Set(item.slice(1)).size<4){ msg.textContent="Fill all 5 boxes with 4 different answers"; return; }
    try{
      await api("/api/admin/questions", { method:"POST", headers:{"Content-Type":"application/json", "Authorization":"Bearer " + sgkTok()}, body: JSON.stringify({ category:cat, item:item })});
      fields.forEach(function(i){i.value="";});
      msg.textContent="Published to remote pack!";
      pullRemoteQuestions();
    }catch(e){ msg.textContent="Failed to publish."; }
  }, "main");
  btn("Go back", toolsMenu);
}

function start(name, list, practice=false){
  G = { practice, name, list, i:0, score:0, right:0, streak:0, half:true, skip:true, missed:[], lives: settings.lives ? 3 : 0 };
  ask();
}
function ask(){
  var item = G.list[G.i];
  var q=item[0], answer=item[1], wrong=item.slice(2);
  clear(q);
  app.querySelector("h2")?.classList.add("qtitle");
  var livesTxt = settings.lives ? " • Lives: " + "❤️".repeat(G.lives) + "🤍".repeat(Math.max(0,3-G.lives)) : "";
  add("p", "Question " + (G.i+1) + " of " + G.list.length + ". " + (G.practice ? (G.right + " correct so far.") : ("Score " + G.score + ". Streak " + G.streak + ".")) + livesTxt);

  var totalSec = Number(settings.timer || 0);
  var bar = add("progress");
  if(G.practice || !totalSec){ bar.max=20; bar.value=20; bar.hidden=true; }
  else { bar.max=totalSec; bar.value=totalSec; }

  var opts = mix([answer].concat(wrong)).map(function(t){ return btn(t, function(b){ pick(t,b); }); });
  var done = false;

  var half = btn("Lifeline: 50:50", function(b){
    mix(opts.filter(function(o){ return o.textContent!==answer; })).slice(0,2).forEach(function(o){ o.disabled=true; });
    G.half=false; b.disabled=true;
  });
  var skip = btn("Lifeline: skip", function(){
    G.skip=false;
    G.list.splice(G.i,1);
    if(G.i < G.list.length) ask(); else end();
  });
  half.disabled = !G.half; skip.disabled = !G.skip;
  half.hidden = skip.hidden = G.practice;

  var bm = btn(isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark", function(b){
    var cat = catKeyFromName(G.name);
    toggleBookmark(cat, item);
    b.textContent = isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark";
  });
  bm.hidden = G.practice;

  var rep = btn("Report problem", function(){ reportQuestion(catKeyFromName(G.name), item); });
  rep.hidden = G.practice;

  btn("Go back", home);

  var left = totalSec;
  if(!G.practice && totalSec>0) timer = setInterval(function(){ bar.value = --left; if(left<=0) pick(null); }, 1000);

  function pick(t, b){
    if(done) return;
    done = true;
    clearInterval(timer);
    record(item, t===answer);
    feedback(t===answer);
    [opts, half, skip, bm, rep].forEach(function(arr){
      if(Array.isArray(arr)) arr.forEach(function(o){ o.disabled=true; });
      else if(arr && arr.disabled!==undefined) arr.disabled=true;
    });
    var correctBtn = opts.find(function(o){ return o.textContent===answer; });
    if(correctBtn) correctBtn.classList.add("right");

    var cat = catKeyFromName(G.name);
    catStats[cat] ??= { right:0, total:0 };
    catStats[cat].total++;
    save("catStats", catStats);

    if(t===answer){
      G.right++; G.streak++;
      G.score += 10 + Math.min(G.streak-1,5)*2;
      catStats[cat].right++;
      save("catStats", catStats);
    } else {
      G.streak = 0;
      G.missed.push([q, answer]);
      if(settings.negative) G.score = Math.max(0, G.score - 5);
      if(settings.lives && G.lives > 0) G.lives--;
      if(b) b.classList.add("wrong");
    }

    add("p", (t===answer ? "Correct." : (t===null ? "Time is up. " : "Wrong. ")) + "Answer: " + answer);

    var outOfLives = settings.lives && G.lives <= 0 && t!==answer;
    var finalQ = (G.i+1 >= G.list.length) || outOfLives;
    btn(finalQ ? "Finish" : "Next question", function(){
      if(finalQ){ end(); }
      else { ++G.i; ask(); }
    }, "main").scrollIntoView();
  }
}
function end(){
  var n = G.list.length;
  if(G.practice) return G.name==="Mistakes" ? home() : studyMenu();

  stats.games++; stats.right += G.right; stats.total += n;
  stats.best[G.name] = Math.max(stats.best[G.name] || 0, G.score);
  save("stats", stats);

  var xpGained = updateStreakAndXP(G);

  clear(G.score + " points");
  add("p", "You got " + G.right + " of " + n + " correct.");
  add("p", "+" + xpGained + " XP • Level " + profile.level + " • 🔥 Streak " + profile.streak);

  btn("Share score", async function(){
    var txt = "I scored " + G.score + " points (" + G.right + "/" + n + ") in Smart GK (" + G.name + ")! 🔥 Streak: " + profile.streak;
    try{
      if(navigator.share) await navigator.share({ title:"Smart GK", text:txt });
      else { await navigator.clipboard.writeText(txt); toast("Score copied to clipboard"); }
    }catch(e){}
  });

  if(G.missed.length){
    add("h2", "Review your misses");
    G.missed.forEach(function(m){
      var p = add("p"); p.className="review-qa"; p.innerHTML = qaHTML(m[0], m[1]);
    });
  }

  if(G.score > 0){
    add("h2", "Online leaderboard");
    var inp = add("input"); inp.placeholder="Your name"; inp.value = profile.name || "";
    var msg = add("p");
    btn("Submit score", async function(){
      var name = inp.value.trim();
      if(!name){ msg.textContent="Enter a name first."; return; }
      profile.name = name.slice(0,24); save("profile", profile);
      try{
        var res = await api("/api/score", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ name:name, score:G.score, total:n }) });
        msg.textContent = "Submitted. Top: " + (res.top[0]?.name || "—") + " (" + (res.top[0]?.score ?? "—") + ")";
      }catch(e){
        pendingScores.push({ name: name, score: G.score, total: n, uid: profile.syncId, avatar: profile.avatarPhoto || profile.avatar || "🎓", level: profile.level || 1, streak: profile.streak || 0 });
        save("pendingScores", pendingScores);
        msg.textContent = "Offline — saved and will sync when online.";
      }
    });
  }
  btn("Go back", home, "main");
}

function leaderboardScreen(scope){
  clear("Leaderboard (" + scope + ")");
  var bar = add("div"); bar.className="tabbar";
  var bDaily = btn("Daily", function(){ leaderboardScreen("daily"); });
  var bAll = btn("All-time", function(){ leaderboardScreen("all"); });
  bDaily.classList.toggle("active", scope==="daily");
  bAll.classList.toggle("active", scope==="all");
  bar.append(bDaily, bAll);

  api("/api/leaderboard?scope=" + scope).then(function(d){
    if(!d.top || !d.top.length) add("p","No scores yet.");
    (d.top||[]).forEach(function(s,i){
      add("p", (i+1) + ". " + s.name + " — " + s.score + "/" + s.total);
    });
  }).catch(function(){ add("p","Server unavailable. Try again later."); });

  btn("Go back", home, "main");
}

function notebooksMenu(){
  clear("Notebooks");
  var search = add("input"); search.placeholder="Search all notebooks...";
  var listWrap = add("div");
  function renderList(){
    listWrap.replaceChildren();
    var q = search.value.trim().toLowerCase();
    var totalSaved = 0;
    for(var c in bank){
      var list = notebooks[c] || [];
      totalSaved += list.length;
      var filtered = q ? list.filter(function(it){ return (it[0]+" "+it[1]).toLowerCase().indexOf(q)>=0; }) : list;
      if(q && !filtered.length) continue;
      var b = document.createElement("button");
      b.textContent = "📘 " + c + " notebook (" + filtered.length + (q ? "/"+list.length : "") + " saved)";
      b.onclick = function(){ openNotebook(c); };
      listWrap.append(b);
    }
    if(!totalSaved && !q) add("p","No notebook entries yet. Open a category book to add questions.");
  }
  search.oninput = renderList;
  renderList();
  btn("Go back", home, "main");
}

function openNotebook(c){
  var list = notebooks[c] || [];
  clear(c + " notebook");
  add("p", "Saved questions: " + list.length + ". Tap any question to reveal its answer.");

  btn("Study these questions", function(){ studyNotebook(c, 0); });
  if(list.length) btn("Quiz from this notebook", function(){ start(c + " Notebook", mix(list)); }, "main");
  btn("Add question to this book", function(){ notebookEditor(c); }, "main");

  var search = add("input"); search.placeholder="Search in this notebook...";
  var wrap = add("div");

  function render(){
    wrap.replaceChildren();
    var q = search.value.trim().toLowerCase();
    var items = list.map(function(it,idx){ return {it:it, idx:idx}; }).filter(function(o){
      return !q || (o.it[0]+" "+o.it[1]).toLowerCase().indexOf(q)>=0;
    });
    if(!items.length) add("p", list.length ? "No matches." : "No questions saved in this notebook yet.");

    items.forEach(function(o){
      var item = o.it, idx = o.idx;
      var card = document.createElement("div"); card.className="item-card";
      var qb = document.createElement("button");
      qb.innerHTML = '<span class="qtext">Q: ' + escQA(item[0]) + '</span>';
      qb.onclick = function(){
        if(qb.dataset.shown==="1"){ qb.innerHTML='<span class="qtext">Q: '+escQA(item[0])+'</span>'; qb.dataset.shown="0"; }
        else { qb.innerHTML=qaHTML(item[0], item[1]); qb.dataset.shown="1"; }
      };
      var actions = document.createElement("div"); actions.className="small-actions";

      var editB = document.createElement("button"); editB.textContent="Edit";
      editB.onclick = function(){ notebookEditor(c, idx); };

      var bmB = document.createElement("button");
      bmB.textContent = isBookmarked(item[0]) ? "★" : "☆";
      bmB.onclick = function(){ toggleBookmark(c, item); bmB.textContent = isBookmarked(item[0]) ? "★" : "☆"; };

      var repB = document.createElement("button"); repB.textContent="Report";
      repB.onclick = function(){ reportQuestion(c, item); };

      var delB = document.createElement("button"); delB.textContent="Delete"; delB.className="danger-btn";
      delB.onclick = function(){
        notebooks[c].splice(idx,1);
        save("notebooks", notebooks);
        bank[c] = bank[c].filter(function(e){ return e[0]!==item[0]; });
        openNotebook(c);
      };

      actions.append(editB, bmB, repB, delB);
      card.append(qb, actions);
      wrap.append(card);
    });
  }
  search.oninput = render;
  render();

  btn("Go back", notebooksMenu);
  scrollTo(0,0);
}

function studyNotebook(c, page){
  var list = notebooks[c] || [];
  var size = 20, pages = Math.max(1, Math.ceil(list.length / size));
  clear(c + " notebook study: page " + (page+1) + " of " + pages);
  add("p", "Think of the answer, then tap the question to check.");

  list.slice(page*size, (page+1)*size).forEach(function(item){
    var card = document.createElement("div"); card.className="item-card";
    var b = document.createElement("button");
    b.innerHTML = '<span class="qtext">Q: ' + escQA(item[0]) + '</span>';
    b.onclick = function(){
      if(b.dataset.shown==="1"){ b.innerHTML='<span class="qtext">Q: '+escQA(item[0])+'</span>'; b.dataset.shown="0"; }
      else { b.innerHTML=qaHTML(item[0], item[1]); b.dataset.shown="1"; }
    };
    var acts = document.createElement("div"); acts.className="small-actions";
    var bmB = document.createElement("button"); bmB.textContent = isBookmarked(item[0]) ? "★ Bookmarked" : "☆ Bookmark";
    bmB.onclick = function(){ toggleBookmark(c, item); bmB.textContent = isBookmarked(item[0]) ? "★ Bookmarked" : "☆ Bookmark"; };
    var repB = document.createElement("button"); repB.textContent="Report";
    repB.onclick = function(){ reportQuestion(c, item); };
    acts.append(bmB, repB);
    card.append(b, acts);
    app.append(card);
  });

  if(page+1 < pages) btn("Next page", function(){ studyNotebook(c, page+1); }, "main");
  if(page>0) btn("Previous page", function(){ studyNotebook(c, page-1); });
  btn("Go back", function(){ openNotebook(c); });
  scrollTo(0,0);
}

function notebookEditor(c, editIdx){
  clear(editIdx!==undefined ? ("Edit in " + c + " notebook") : ("Add to " + c + " notebook"));
  var existing = (editIdx!==undefined && notebooks[c] && notebooks[c][editIdx]) ? notebooks[c][editIdx] : null;
  var f = ["Question","Correct answer","Wrong answer 1","Wrong answer 2","Wrong answer 3"].map(function(p, idx){
    var i = add("input"); i.placeholder = p;
    if(existing) i.value = existing[idx] || "";
    return i;
  });
  var msg = add("p");
  btn(editIdx!==undefined ? "Save changes" : "Save to notebook", function(){
    var v = f.map(function(i){ return i.value.trim(); });
    if(v.some(function(x){return !x;}) || new Set(v.slice(1)).size < 4){ msg.textContent="Fill every box and use four different answers."; return; }
    if(editIdx!==undefined){
      var oldQ = existing[0];
      notebooks[c][editIdx] = v;
      save("notebooks", notebooks);
      bank[c] = bank[c].filter(function(e){ return e[0] !== oldQ && e[0] !== v[0]; });
      bank[c].push(v);
      toast("Question updated");
      openNotebook(c);
      return;
    }
    if((notebooks[c]||[]).some(function(e){ return e[0]===v[0]; }) || bank[c].some(function(e){ return e[0]===v[0]; })){
      msg.textContent = "That question already exists."; return;
    }
    saveNotebookQuestion(c, v);
    var totalNb = Object.values(notebooks).reduce(function(sum, arr){ return sum + (arr?arr.length:0); }, 0);
    if(totalNb>=1) unlockBadge("notebook_1","Notebook Starter");
    if(totalNb>=10) unlockBadge("notebook_10","10 Notebook Entries");
    f.forEach(function(i){ i.value=""; });
    msg.textContent = "Saved to " + c + " notebook.";
  }, "main");
  btn("Go back", function(){ openNotebook(c); });
}

function study(c, page, list){
  var size = 20, pages = Math.max(1, Math.ceil(list.length / size));
  clear(c + ": page " + (page+1) + " of " + pages);
  add("p", "Think of the answer, then tap the question to check.");

  list.slice(page*size, (page+1)*size).forEach(function(item){
    var q = item[0], a = item[1];
    var card = document.createElement("div"); card.className="item-card";
    var b = document.createElement("button");
    b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
    b.onclick = function(){
      if(b.dataset.shown==="1"){ b.innerHTML='<span class="qtext">Q: '+escQA(q)+'</span>'; b.dataset.shown="0"; }
      else { b.innerHTML=qaHTML(q, a); b.dataset.shown="1"; }
    };
    var acts = document.createElement("div"); acts.className="small-actions";
    var bmB = document.createElement("button"); bmB.textContent = isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark";
    bmB.onclick = function(){ toggleBookmark(c, item); bmB.textContent = isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark"; };
    var repB = document.createElement("button"); repB.textContent="Report";
    repB.onclick = function(){ reportQuestion(c, item); };
    acts.append(bmB, repB);
    card.append(b, acts);
    app.append(card);
  });

  if(page+1 < pages) btn("Next page", function(){ study(c, page+1, list); }, "main");
  if(page>0) btn("Previous page", function(){ study(c, page-1, list); });
  btn("Go back", function(){ subject(c); });
  scrollTo(0,0);
}

function bookmarksMenu(){
  clear("Bookmarked questions");
  if(!bookmarks.length) add("p","No bookmarks yet. Tap ☆ Bookmark while studying or in a quiz.");
  bookmarks.forEach(function(item, idx){
    var card = document.createElement("div"); card.className="item-card";
    var b = document.createElement("button");
    b.innerHTML = '<span class="qtext">Q: ' + escQA(item[1]) + '</span>';
    b.onclick = function(){
      if(b.dataset.shown==="1"){ b.innerHTML='<span class="qtext">Q: '+escQA(item[1])+'</span>'; b.dataset.shown="0"; }
      else { b.innerHTML=qaHTML(item[1], item[2]); b.dataset.shown="1"; }
    };
    var del = document.createElement("button"); del.textContent="Remove"; del.className="danger-btn";
    del.onclick = function(){ bookmarks.splice(idx,1); save("bookmarks", bookmarks); bookmarksMenu(); };
    card.append(b, del);
    app.append(card);
  });
  if(bookmarks.length){
    btn("Quiz from bookmarks", function(){
      var list = bookmarks.map(function(b){ return [b[1], b[2]].concat((b.slice(3)||[]).slice(0,3)); }).filter(function(x){ return x.length===5; });
      if(list.length) start("Bookmarks", mix(list)); else toast("Need 5-item bookmarked questions to quiz");
    }, "main");
  }
  btn("Go back", home, "main");
}

function showStats(){
  clear("My statistics");
  add("p", "Level " + profile.level + " • XP " + profile.xp + " • 🔥 Streak " + profile.streak);
  add("p", "Games played: " + stats.games);
  add("p", "Correct answers: " + stats.right + " of " + stats.total);
  add("p", "Accuracy: " + (stats.total ? Math.round(100*stats.right/stats.total) : 0) + "%");

  add("h2", "Accuracy by category");
  var any = false;
  for(var c in catStats){
    var cs = catStats[c];
    if(!cs || !cs.total) continue;
    any = true;
    var pct = Math.round(100 * cs.right / cs.total);
    var row = document.createElement("div"); row.className="chart-row";
    row.innerHTML = '<div class="chart-label"><span>'+escQA(c)+'</span><span>'+pct+'% ('+cs.right+'/'+cs.total+')</span></div><div class="chart-track"><div class="chart-fill" style="width:'+pct+'%"></div></div>';
    app.append(row);
  }
  if(!any) add("p","Play a few quizzes to see category stats.");

  add("h2", "Achievements");
  var allBadges = [
    ["first_quiz","First Quiz"],["streak_3","3-Day Streak"],["streak_7","7-Day Streak"],
    ["combo_10","10 in a Row"],["right_100","100 Correct"],["daily_perfect","Perfect Daily"],
    ["notebook_1","Notebook Starter"],["notebook_10","10 Notebook Entries"],["cloud_sync","Cloud Sync"]
  ];
  var wrap = document.createElement("div");
  allBadges.forEach(function(b){
    var s = document.createElement("span");
    s.className = "badge" + (stats.achievements[b[0]] ? " on" : "");
    s.textContent = (stats.achievements[b[0]] ? "🏆 " : "🔒 ") + b[1];
    wrap.append(s);
  });
  app.append(wrap);

  btn("Go back", toolsMenu, "main");
}

function toolsMenu(){
  clear("Settings & tools");
    btn("My profile & name (Lv " + profile.level + ", 🔥 " + profile.streak + ")", editProfile);
  btn("Cloud backup / restore (Code: " + profile.syncId + ")", cloudSyncMenu);
  btn("Export / import JSON backup", exportImportMenu);
  btn("Timer: " + (settings.timer ? settings.timer + "s" : "Off"), function(){
    settings.timer = settings.timer===20 ? 10 : settings.timer===10 ? 30 : settings.timer===30 ? 0 : 20;
    save("settings", settings); toolsMenu();
  });
  btn("Lives (3 hearts): " + (settings.lives ? "on" : "off"), function(){ settings.lives=!settings.lives; save("settings",settings); toolsMenu(); });
  btn("Negative marking (-5): " + (settings.negative ? "on" : "off"), function(){ settings.negative=!settings.negative; save("settings",settings); toolsMenu(); });
  btn("Font size: " + settings.fontSize, function(){
    settings.fontSize = settings.fontSize==="normal" ? "large" : settings.fontSize==="large" ? "xl" : "normal";
    save("settings", settings); applyFontSize(); toolsMenu();
  });
  btn("Daily reminder (8 PM): " + (settings.reminder ? "on" : "off"), function(){ setReminder(!settings.reminder); });
  btn("Add a question", editor);
  btn("Import questions (.txt)", importer);
  btn("My statistics", showStats);
  btn("My progress", progress);
  btn("Remote packs & reports (admin)", adminMenu);
  btn("Change background", backgrounds);
  btn("Sound and vibration: " + (sound ? "on" : "off"), function(){ sound=!sound; save("sound",sound); toolsMenu(); });
  btn("Light or dark mode", function(){
    var dark = !document.documentElement.classList.contains("dark");
    save("theme", dark ? "dark" : "");
    chosen = "Default"; save("bg", chosen);
    paint();
    toolsMenu();
  });
  btn("Go back", home, "main");
}

/* FORCE_MP_V5 */
var mpRoom = null;
var mpUid = null;
var mpPollTimer = null;

function stopMpPoll() {
  if (mpPollTimer) { clearInterval(mpPollTimer); mpPollTimer = null; }
}

function clearKeepMp(title) {
  clearInterval(timer);
  if (typeof livePollTimer !== "undefined" && livePollTimer) {
    clearInterval(livePollTimer);
    livePollTimer = null;
  }
  app.replaceChildren();
  add("h2", title);
}

function mpGetUid() {
  if (!mpUid) {
    mpUid = (profile && profile.syncId) ? profile.syncId : ("MP-" + Math.random().toString(36).slice(2, 8).toUpperCase());
  }
  return mpUid;
}

function multiplayerMenu() {
  stopMpPoll();
  mpRoom = null;
  clear("🎮 Play with Friends");
  add("p", "Host a room (2-4 players) and share the code, or join a friend's room.");

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    add("p", "You need internet to play with friends.");
    btn("Go back", home, "main");
    return;
  }

  btn("🎮 Create Room (Host)", createRoomScreen, "main");

  add("h2", "Join a Room");
  var codeInp = add("input");
  codeInp.placeholder = "Enter 4-letter room code";
  codeInp.maxLength = 4;
  codeInp.style.textTransform = "uppercase";
  codeInp.style.letterSpacing = "4px";
  codeInp.style.textAlign = "center";

  btn("🔗 Join Room", async function() {
    var code = codeInp.value.trim().toUpperCase();
    if (code.length < 4) { toast("Enter the 4-letter code"); return; }
    try {
      var res = await api("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code,
          uid: mpGetUid(),
          name: (profile && profile.name) ? profile.name : "Guest",
          avatar: (profile && profile.avatar) ? profile.avatar : "🎓"
        })
      });
      mpRoom = res.room;
      showLobby();
    } catch (e) {
      toast("Could not join: " + (e.message || "Room not found"));
    }
  }, "main");

  btn("Go back", home, "main");
}

function createRoomScreen() {
  stopMpPoll();
  clear("Create Room");
  add("p", "Pick a category and number of questions. Then share the code with friends.");

  var catSel = document.createElement("select");
  catSel.style.cssText = "width:100%;margin-top:10px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
  ["Mixed", "Science", "English", "Math", "History"].forEach(function(c) {
    var o = document.createElement("option");
    o.value = c; o.textContent = c;
    catSel.append(o);
  });
  app.append(catSel);

  add("p", "Number of questions:");
  var countBtns = document.createElement("div");
  countBtns.className = "tabbar";
  var chosenCount = 5;
  [3, 5, 7, 10].forEach(function(n) {
    var b = document.createElement("button");
    b.textContent = String(n);
    b.dataset.n = n;
    b.onclick = function() { chosenCount = n; updateSel(); };
    countBtns.append(b);
  });
  app.append(countBtns);

  function updateSel() {
    countBtns.querySelectorAll("button").forEach(function(b) {
      b.classList.toggle("active", Number(b.dataset.n) === chosenCount);
    });
  }
  updateSel();

  btn("🚀 Create Room", async function() {
    try {
      var res = await api("/api/room/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: mpGetUid(),
          name: (profile && profile.name) ? profile.name : "Guest",
          avatar: (profile && profile.avatar) ? profile.avatar : "🎓",
          category: catSel.value,
          count: chosenCount
        })
      });
      mpRoom = res.room;
      showLobby();
    } catch (e) {
      toast("Could not create room: " + (e.message || "Server error"));
    }
  }, "main");

  btn("Go back", multiplayerMenu);
}

function showLobby() {
  stopMpPoll();

  function render() {
    if (!mpRoom) return;
    clearKeepMp("Room: " + mpRoom.code);

    var codeBox = document.createElement("div");
    codeBox.className = "profile-card";
    codeBox.style.textAlign = "center";
    codeBox.innerHTML =
      '<div style="font-size:14px;opacity:.75">Room Code</div>' +
      '<div style="font-size:44px;font-weight:800;letter-spacing:8px;color:var(--pen)">' + mpRoom.code + '</div>' +
      '<div style="font-size:13px;opacity:.8;margin-top:4px">' + escQA(mpRoom.category) + ' • ' + mpRoom.totalQuestions + ' questions</div>';
    app.append(codeBox);

    var actBar = document.createElement("div");
    actBar.className = "small-actions";

    var copyBtn = document.createElement("button");
    copyBtn.textContent = "📋 Copy Code";
    copyBtn.onclick = async function() {
      try { await navigator.clipboard.writeText(mpRoom.code); toast("Code copied: " + mpRoom.code); }
      catch (e) { toast("Code: " + mpRoom.code); }
    };

    var shareBtn = document.createElement("button");
    shareBtn.textContent = "📲 Share Code";
    shareBtn.onclick = async function() {
      var txt = "Join my Smart GK quiz room! Code: " + mpRoom.code + " — Open Smart GK → Play with Friends → Join Room.";
      try {
        if (navigator.share) await navigator.share({ title: "Smart GK Room", text: txt });
        else { await navigator.clipboard.writeText(txt); toast("Invite copied"); }
      } catch (e) {}
    };

    actBar.append(copyBtn, shareBtn);
    app.append(actBar);

    var players = Object.values(mpRoom.players || {});
    add("h2", "Players (" + players.length + "/4)");

    players.forEach(function(p) {
      var card = document.createElement("div");
      card.className = "profile-card";
      card.innerHTML =
        '<div class="profile-top">' +
          '<span>' + (p.avatar || "🎓") + ' ' + escQA(p.name) + (p.uid === mpRoom.hostUid ? ' 👑' : '') + '</span>' +
          '<span>' + (p.score || 0) + ' pts</span>' +
        '</div>';
      app.append(card);
    });

    var isHost = mpRoom.hostUid === mpGetUid();

    if (mpRoom.status === "waiting") {
      if (isHost) {
        btn("▶️ Start Game (" + players.length + " player" + (players.length > 1 ? "s" : "") + ")", async function() {
          try {
            var res = await api("/api/room/" + mpRoom.code + "/start", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: mpGetUid() })
            });
            mpRoom = res.room;
            showGame();
          } catch (e) {
            toast("Start failed");
          }
        }, "main");
      } else {
        add("p", "⏳ Waiting for host " + escQA(mpRoom.hostName) + " to start...");
      }
    }

    btn("Leave Room", function() {
      stopMpPoll();
      mpRoom = null;
      multiplayerMenu();
    });
  }

  render();

  mpPollTimer = setInterval(async function() {
    if (!mpRoom) return;
    try {
      var res = await api("/api/room/" + mpRoom.code);
      var prevStatus = mpRoom.status;
      mpRoom = res.room;
      if (mpRoom.status === "playing" && prevStatus === "waiting") {
        stopMpPoll();
        showGame();
        return;
      }
      if (mpRoom.status === "finished") {
        stopMpPoll();
        showResults();
        return;
      }
      render();
    } catch (e) {}
  }, 1500);
}

function showGame() {
  stopMpPoll();
  var answered = false;
  var currentQuestionShown = -1;

  function renderGame() {
    if (!mpRoom) return;
    var idx = mpRoom.currentIndex;
    var q = mpRoom.questions && mpRoom.questions[idx];
    if (!q) {
      stopMpPoll();
      showResults();
      return;
    }

    if (idx !== currentQuestionShown) {
      currentQuestionShown = idx;
      answered = false;
    }

    clearKeepMp("Q" + (idx + 1) + "/" + mpRoom.questions.length + " — " + mpRoom.code);

    var elapsed = Date.now() - (mpRoom.questionStartedAt || Date.now());
    var remaining = Math.max(0, Math.ceil(mpRoom.questionTimeLimit - elapsed / 1000));
    add("p", "⏱ " + remaining + "s remaining • " + escQA(mpRoom.category));

    var qh = add("h2", q.q);
    qh.classList.add("qtitle");
    add("p", "Category: " + escQA(q.cat || mpRoom.category));

    var myPlayer = mpRoom.players[mpGetUid()];
    var iAlreadyAnswered = myPlayer && myPlayer.answered;

    q.opts.forEach(function(opt, i) {
      var b = btn(opt, function() {
        if (answered || iAlreadyAnswered) return;
        submitAnswer(i);
      });
      if (iAlreadyAnswered) b.disabled = true;
    });

    if (iAlreadyAnswered) {
      add("p", myPlayer.lastCorrect ? "✅ You answered correctly! Waiting for others..." : "❌ Wrong answer. Waiting for others...");
    }

    add("h2", "Scores");
    Object.values(mpRoom.players || {}).forEach(function(p) {
      var card = document.createElement("div");
      card.className = "profile-card";
      var status = p.answered ? (p.lastCorrect ? "✅" : "❌") : "⏳";
      card.innerHTML =
        '<div class="profile-top">' +
          '<span>' + status + ' ' + (p.avatar || "🎓") + ' ' + escQA(p.name) + '</span>' +
          '<span>' + (p.score || 0) + ' pts</span>' +
        '</div>';
      app.append(card);
    });

    btn("Leave Game", function() { stopMpPoll(); mpRoom = null; home(); });
  }

  async function submitAnswer(index) {
    if (answered) return;
    answered = true;
    try {
      var res = await api("/api/room/" + mpRoom.code + "/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: mpGetUid(), questionIndex: mpRoom.currentIndex, answer: index })
      });
      mpRoom = res.room;
      if (res.correct) toast("✅ Correct! +" + res.points + " pts");
      else toast("❌ Wrong. Answer: " + res.correctText);
      renderGame();
    } catch (e) {
      answered = false;
      try {
        var r = await api("/api/room/" + mpRoom.code);
        mpRoom = r.room;
        renderGame();
      } catch (e2) {
        toast("Answer failed: " + (e.message || "try again"));
      }
    }
  }

  renderGame();

  mpPollTimer = setInterval(async function() {
    if (!mpRoom) return;
    try {
      var res = await api("/api/room/" + mpRoom.code);
      var prevIdx = mpRoom.currentIndex;
      mpRoom = res.room;
      if (mpRoom.status === "finished") {
        stopMpPoll();
        showResults();
        return;
      }
      if (mpRoom.currentIndex !== prevIdx) answered = false;
      renderGame();
    } catch (e) {}
  }, 1500);
}

function showResults() {
  stopMpPoll();
  if (!mpRoom) return;
  clear("🏁 Final Results — " + mpRoom.code);

  var players = Object.values(mpRoom.players || {}).sort(function(a, b) {
    return (b.score || 0) - (a.score || 0);
  });
  add("p", "Category: " + escQA(mpRoom.category) + " • " + mpRoom.totalQuestions + " questions");

  var medals = ["🥇", "🥈", "🥉", "4️⃣"];
  players.forEach(function(p, i) {
    var card = document.createElement("div");
    card.className = "profile-card";
    card.style.textAlign = "center";
    card.innerHTML =
      '<div style="font-size:40px">' + (medals[i] || "") + '</div>' +
      '<div style="font-size:30px;margin-top:4px">' + (p.avatar || "🎓") + '</div>' +
      '<div style="font-size:18px;font-weight:700;margin-top:4px">' + escQA(p.name) + (p.uid === mpRoom.hostUid ? ' 👑' : '') + '</div>' +
      '<div style="margin-top:4px;color:var(--pen);font-weight:700">' + (p.score || 0) + ' pts</div>';
    app.append(card);
  });

  if (mpRoom.hostUid === mpGetUid()) {
    btn("🔄 Play Again (new room)", function() {
      stopMpPoll();
      mpRoom = null;
      createRoomScreen();
    }, "main");
  }

  btn("Back to Home", function() {
    stopMpPoll();
    mpRoom = null;
    home();
  }, "main");
}

/* Override home so 🎮 Play with Friends is right at the top */
home = function() {
  stopMpPoll();
  clear("Pick a quiz");
  if (typeof online !== "undefined" && online && typeof flushPendingScores === "function") flushPendingScores();
  if (typeof lastNotice !== "undefined" && lastNotice) { add("p", lastNotice); lastNotice = ""; }

  var pc = document.createElement("div");
  pc.className = "profile-card";
  var pct = Math.min(100, Math.round((((profile.xp || 0) % 100) / 100) * 100));
  var avHtml = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(26) : ((profile.avatar || "🎓"));
  pc.innerHTML = '<div class="profile-top"><span>' + avHtml + ' Lv ' + (profile.level || 1) + ' • ' + (profile.name ? escQA(profile.name) : "Guest Player") + '</span><span>🔥 ' + (profile.streak || 0) + ' • ' + (profile.xp || 0) + ' XP</span></div>' +
    '<div class="chart-track" style="margin-top:6px"><div class="chart-fill" style="width:' + pct + '%"></div></div>' +
    '<div style="margin-top:6px;font-size:13px;color:var(--pen);font-weight:600">👤 Tap to open Profile ›</div>';
  pc.onclick = editProfile;
  app.append(pc);

  btn("👤 Open my profile" + (profile.name ? " — " + profile.name : ""), editProfile);

  /* MAIN MULTIPLAYER BUTTON */
  btn("🎮 Play with Friends (2-4 players)", multiplayerMenu, "main");

  /* Live Scoreboard card */
  var liveCard = document.createElement("div");
  liveCard.className = "profile-card";
  liveCard.innerHTML = '<div class="profile-top"><span>🔴 Live Scoreboard</span><span>Tap to open ›</span></div>';
  liveCard.onclick = function() { leaderboardScreen("live"); };
  app.append(liveCard);

  var sec = function(t) { add("p", t, "section-title"); };

  sec("Play");
  btn("Daily quiz", async function() {
    try {
      var d = await api("/api/daily");
      if (d.questions && d.questions.length) { start("Daily", d.questions); return; }
      throw new Error("empty");
    } catch (e) {
      var s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-", ""));
      var rnd = function() { return (s = (s * 16807) % 2147483647) / 2147483647; };
      start("Daily", mix(Object.values(bank).flat(), rnd).slice(0, 5));
    }
  }, "main");

  btn("Mixed challenge", function() {
    var lists = [[], [], []];
    for (var c in bank) pools(c).forEach(function(l, i) { lists[i].push(...l); });
    lists[1].push(...mine);
    chooseLevel("Mixed", lists, home, function(l, k) { start(k, fresh(k, l)); });
  }, "main");

  btn("Study and practise", studyMenu);
  btn("🔴 Live Leaderboard", function() { leaderboardScreen("live"); }, "main");
  btn("Leaderboard (Today / All-time)", function() { leaderboardScreen("daily"); });
  if (bookmarks.length) btn("Bookmarked questions (" + bookmarks.length + ")", bookmarksMenu);
  if (mistakes.length) btn("Retry my mistakes (" + mistakes.length + ")", function() { start("Mistakes", mix(mistakes).slice(0, 10), true); });

  sec("Notebooks");
  var totalNb = 0;
  for (var c2 in bank) totalNb += (notebooks[c2] || []).length;
  btn("Open notebooks (" + totalNb + " saved)", notebooksMenu);

  sec("Categories");
  var g = document.createElement("div");
  g.className = "grid2";
  app.append(g);
  for (var c3 in bank) {
    var b = document.createElement("button");
    b.textContent = c3 + " (" + bank[c3].length + ")";
    b.onclick = (function(cat) {
      return function() { chooseLevel(cat, pools(cat), home, function(l, k) { start(k, fresh(k, l)); }); };
    })(c3);
    g.append(b);
  }
  if (mine.length) btn("My questions (" + mine.length + ")", function() { start("Mine", mix(mine)); });

  sec("Online & settings");
  btn(online ? "Online: update questions" : "Offline: try update questions", async function(b) {
    b.disabled = true;
    b.textContent = "Checking server...";
    var n = await pullRemoteQuestions();
    lastNotice = n > 0 ? ("Added " + n + " new questions.") : n === 0 ? "You are already up to date." : "Server unavailable. Using offline questions.";
    home();
  });
  btn("Settings & tools", toolsMenu);

  var back = btn("Go back", function() { document.getElementById("start").hidden = false; });
  back.classList.add("foot");
};

/* Render new home immediately at load */
home();

/* FIX_START_BTN_V6 */
(function(){
  var goBtn = document.getElementById("go");
  if (goBtn) {
    goBtn.onclick = function(){
      var s = document.getElementById("start");
      if (s) s.hidden = true;
      if (typeof home === "function") home();
    };
  }
})();


/* START_ANIM_V1 */
(function(){
  if (document.getElementById("start-anim-style")) return;

  var st = document.createElement("style");
  st.id = "start-anim-style";
  st.textContent = `
    @keyframes sgkFadeUp {
      from { opacity: 0; transform: translateY(18px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes sgkLogoPulse {
      0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(242,193,78,.45); }
      50%      { transform: scale(1.06); box-shadow: 0 0 28px 6px rgba(242,193,78,.55); }
    }
    @keyframes sgkTitleFloat {
      0%, 100% { transform: translate(-50%, -50%) translateY(0) rotate(-6deg); opacity: .09; }
      50%      { transform: translate(-50%, -50%) translateY(-12px) rotate(-6deg); opacity: .16; }
    }
    @keyframes sgkGlow {
      0%, 100% { box-shadow: 0 0 0 0 rgba(242,193,78,.55); }
      50%      { box-shadow: 0 0 22px 6px rgba(242,193,78,.75); }
    }
    @keyframes sgkBgShift {
      0%   { filter: brightness(1); }
      50%  { filter: brightness(1.08); }
      100% { filter: brightness(1); }
    }

    #start {
      position: fixed;
      isolation: isolate;
      
    }
    /* Big "Smart GK" watermark behind everything */
    #start::before {
      content: "Smart GK";
      position: absolute;
      left: 50%;
      top: 46%;
      transform: translate(-50%, -50%) rotate(-6deg);
      font-family: Georgia, serif;
      font-weight: 700;
      font-size: clamp(56px, 18vw, 118px);
      letter-spacing: 2px;
      color: #f2c14e;
      white-space: nowrap;
      pointer-events: none;
      z-index: 0;
      animation: sgkTitleFloat 5.5s ease-in-out infinite;
      text-shadow: 0 0 30px rgba(0,0,0,.35);
    }
    #start > * {
      position: relative;
      z-index: 2;
    }
    #start .logo {
      animation: sgkFadeUp .7s ease both;
    }
    #start h1 {
      animation: sgkFadeUp .8s .12s ease both;
    }
    #start p {
      animation: sgkFadeUp .8s .22s ease both;
    }
    #start button {
      animation: sgkFadeUp .8s .34s ease both;
    }
    @media (prefers-reduced-motion: reduce) {
      #start, #start::before, #start .logo, #start h1, #start p, #start button {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(st);
})();

/* CLEAN_QUIZ_BANK_V7 */
(function(){
  var MAP_DIFF = {};
  var mSeen = new Set();
  var mathOut = [];

  function validItem(item){
    if(!Array.isArray(item) || item.length !== 5) return false;
    for(var i=0;i<5;i++){
      if(typeof item[i] !== "string" || !item[i].trim()) return false;
    }
    var opts = new Set(item.slice(1).map(function(x){return x.trim();}));
    return opts.size === 4;
  }

  function pushMath(item, diff){
    if(!validItem(item)) return;
    var q = item[0].trim();
    if(mSeen.has(q)) return;
    mSeen.add(q);
    var clean = [q].concat(item.slice(1).map(function(x){return String(x).trim();}));
    mathOut.push(clean);
    MAP_DIFF[q] = (diff === 0 || diff === 1 || diff === 2) ? diff : 1;
  }

  function addPipeMath(str, diff){
    String(str).split("\n").forEach(function(line){
      line = line.trim();
      if(!line) return;
      var parts = line.split("|").map(function(x){return x.trim();});
      if(parts.length === 5) pushMath(parts, diff);
    });
  }

  function addGenNum(q, correct, wrongs, diff){
    correct = Math.round(Number(correct)*100)/100;
    if(!isFinite(correct)) return;
    var uniq = [correct];
    (wrongs || []).forEach(function(w){
      w = Math.round(Number(w)*100)/100;
      if(isFinite(w) && w >= 0 && uniq.indexOf(w) === -1) uniq.push(w);
    });
    var deltas = [1,-1,2,-2,3,-3,5,-5,10,-10];
    for(var i=0; i<deltas.length && uniq.length<4; i++){
      var v = Math.round((correct + deltas[i])*100)/100;
      if(v >= 0 && uniq.indexOf(v) === -1) uniq.push(v);
    }
    if(uniq.length < 4) return;
    var wrong = uniq.filter(function(n){return n !== correct;}).slice(0,3);
    if(wrong.length < 3) return;
    pushMath([q, String(correct), String(wrong[0]), String(wrong[1]), String(wrong[2])], diff);
  }

  function addGenStr(q, correct, wrongs, diff){
    correct = String(correct).trim();
    var uniq = [];
    (wrongs || []).forEach(function(w){
      w = String(w).trim();
      if(w && w !== correct && uniq.indexOf(w) === -1) uniq.push(w);
    });
    if(uniq.length < 3) return;
    pushMath([q, correct, uniq[0], uniq[1], uniq[2]], diff);
  }

  /* ================= CURATED MATH ================= */

  addPipeMath(`
What is the value of pi (π) to two decimal places?|3.14|3.12|3.16|3.41
How many sides does a hexagon have?|6|5|7|8
What is 25% of 360?|90|80|100|120
What is 1/3 of 270?|90|80|100|120
How many minutes are there in 3/4 of an hour?|45|30|50|40
What is 0.75 as a fraction in lowest terms?|3/4|7/5|3/5|4/3
What is 7 squared minus 5 squared?|24|12|2|74
What is 15% of 200?|30|20|25|35
What is 20% as a decimal?|0.2|0.02|2.0|0.12
What is the reciprocal of 5?|1/5|5|1/2|0.5
What is 100 divided by 0.5?|200|50|150|20
What is 2 to the power of 5?|32|25|10|64
What is the cube root of 64?|4|8|6|3
How many degrees in a straight angle?|180°|90°|270°|360°
What is the sum of angles in a triangle?|180°|90°|270°|360°
What is the perimeter of a square with side 9 cm?|36 cm|81 cm|18 cm|27 cm
What is the area of a rectangle 8 cm by 5 cm?|40 cm²|26 cm²|13 cm²|45 cm²
A dozen plus a score equals what number?|32|30|28|36
What number is halfway between 14 and 30?|22|20|24|18
How many faces does a cube have?|6|4|8|12
How many edges does a cube have?|12|6|8|10
What is the volume of a cube with side 3 cm?|27 cm³|9 cm³|18 cm³|12 cm³
How many 250 ml cups make 3 liters?|12|10|15|8
If 3 pens cost $18, how much do 5 pens cost?|$30|$25|$35|$28
What is the discount if a $60 item is sold at 10% off?|$6|$10|$5|$12
What is 3/4 of 120?|90|80|100|60
What is 1/2 + 1/3?|5/6|2/5|1/6|3/5
What is the square root of 0.25?|0.5|0.05|2.5|0.25
What is the next number: 2, 4, 8, 16, ?|32|20|24|30
What is the next number: 1, 4, 9, 16, ?|25|20|24|36
What is the next number: 1, 1, 2, 3, 5, 8, ?|13|11|10|15
What is the smallest number divisible by both 4 and 6?|12|8|18|24
What is the LCM of 8 and 12?|24|36|48|16
What is the HCF of 36 and 48?|12|6|18|24
How many degrees are in the interior angles of a quadrilateral?|360°|180°|270°|540°
What is the mean of 4, 8, 12, 16, and 20?|12|10|14|15
What is the mode of 2, 4, 4, 6, 8, 4?|4|2|6|8
What is the median of 3, 7, 9, 12, 15?|9|7|12|10
What is the probability of getting a head when tossing a fair coin?|1/2|1/3|1/4|2/3
What is the probability of rolling an even number on a fair die?|1/2|1/3|2/3|1/6
What is 45 minutes as a fraction of 2 hours?|3/8|1/4|1/2|2/5
`, 0);

  addPipeMath(`
What is the smallest prime number greater than 50?|53|51|57|59
If x² = 144, what is the positive value of x?|12|14|16|11
If a triangle has sides 3, 4, and 5, what type of triangle is it?|Right-angled|Equilateral|Isosceles|Obtuse-angled
How many prime numbers are between 1 and 20?|8|7|9|6
What is the next prime number after 29?|31|33|37|35
If 5x = 45, what is x?|9|5|8|10
A car covers 150 km in 2.5 hours. What is its average speed?|60 km/h|50 km/h|75 km/h|55 km/h
What is the simple interest on $800 at 5% per year for 2 years?|$80|$40|$100|$160
What is the profit percentage if an item bought for $200 is sold for $250?|25%|20%|50%|15%
What is the circumference of a circle with diameter 14 cm (use π = 22/7)?|44 cm|22 cm|154 cm|28 cm
What is the area of a circle with radius 7 cm (use π = 22/7)?|154 cm²|44 cm²|49 cm²|308 cm²
What is the area of a triangle with base 12 cm and height 5 cm?|30 cm²|60 cm²|17 cm²|34 cm²
If two angles of a triangle are 55° and 65°, what is the third angle?|60°|70°|50°|80°
What is 0.1 + 0.2 + 0.3?|0.6|0.06|0.5|1.2
What is 3/5 expressed as a percentage?|60%|35%|50%|65%
What is 20% of 450?|90|80|100|45
What is 3/8 of 64?|24|16|20|28
If a man spends 2/5 of his salary and saves $600, what is his salary?|$1000|$1500|$900|$1200
A tank is 3/4 full. After removing 15 liters, it is 1/2 full. What is the tank capacity?|60 L|45 L|30 L|75 L
The average of 5 numbers is 18. If one number is removed, the average becomes 16. What number was removed?|26|20|24|28
Two bells toll every 12 and 18 minutes. If they toll together now, when will they next toll together?|36 minutes|24 minutes|30 minutes|48 minutes
Find the largest number that divides 48 and 60 exactly.|12|6|8|10
What is the simple interest on $1200 at 4% per annum for 3 years?|$144|$120|$160|$96
If 4 books cost $36, what is the cost of 7 books?|$63|$54|$72|$56
What is the sum of the first 10 positive even numbers?|110|100|90|120
What is the median of 4, 6, 8, 10, 12, 14?|9|8|10|12
What is the mode of 5, 7, 7, 9, 11, 7?|7|5|9|11
If the ratio of boys to girls is 3:2 and there are 30 students, how many girls are there?|12|18|10|15
The angles of a triangle are in the ratio 2:3:4. What is the largest angle?|80°|60°|90°|70°
What is 25% of 25% of 400?|25|50|100|20
What is the next number: 2, 6, 12, 20, 30, ?|42|40|36|44
What is the next number: 1, 8, 27, 64, ?|125|100|81|144
Evaluate: 12 + 3 × (8 − 5)²|39|27|30|45
Evaluate: 18 − 4 + 2 × 3|20|16|18|24
What is 0.25 × 80?|20|2|25|32
What is 1.2 ÷ 0.4?|3|0.3|30|4
`, 1);

  addPipeMath(`
What is the sum of interior angles of a pentagon?|540°|360°|720°|450°
A father is 3 times as old as his son. In 12 years, he will be twice as old. How old is the son now?|12|10|14|16
The perimeter of a rectangle is 36 cm and its length is twice its width. What is its area?|72 cm²|36 cm²|54 cm²|81 cm²
If 20% of a number is 48, what is the number?|240|200|220|260
A shopkeeper marks an item 40% above cost and gives a 10% discount. What is his profit percentage?|26%|30%|20%|36%
What is the probability of getting a sum of 7 when two fair dice are rolled?|1/6|1/12|1/9|1/4
Two pipes can fill a tank in 6 hours and 12 hours respectively. If opened together, how long will they take?|4 hours|3 hours|5 hours|6 hours
A train travels 360 km in 4 hours. How long will it take to travel 540 km at the same speed?|6 hours|5 hours|7 hours|8 hours
What is the compound interest on $1000 at 10% per annum for 2 years?|$210|$200|$220|$100
If x + 1/x = 5, what is x² + 1/x²?|23|25|24|21
What is the value of 0.3 × 0.03?|0.009|0.9|0.09|0.0009
Find the value of (√81 × √16).|36|24|48|30
If 30% of a number is 90, what is 50% of the same number?|150|120|180|135
What is the LCM of 12, 18, and 24?|72|36|48|96
What is the HCF of 84, 126, and 210?|42|21|14|28
A man buys an article for $800 and sells it at a loss of 15%. What is the selling price?|$680|$700|$720|$650
If the area of a circle is 154 cm², what is its radius (use π = 22/7)?|7 cm|14 cm|11 cm|5 cm
What is the slope of the line passing through (2,3) and (4,7)?|2|1|3|1/2
Solve: 2(x − 3) = 14|10|7|8|9
What is the next number: 3, 6, 11, 18, 27, ?|38|36|35|40
What is the value of 5! (5 factorial)?|120|25|60|100
How many diagonals does a hexagon have?|9|6|12|15
A bag has 4 red, 3 blue, and 5 green balls. What is the probability of picking a blue ball?|1/4|1/3|5/12|3/4
What is the average speed for a journey of 120 km at 60 km/h and return at 40 km/h?|48 km/h|50 km/h|45 km/h|52 km/h
A number increased by 25% gives 150. What is the original number?|120|125|110|130
What is the value of (2^3)^2?|64|32|16|128
If the ratio of ages of A and B is 4:5 and their sum is 45, how old is A?|20|25|18|24
What is the simple interest for 4 years at 6% per annum on $1500?|$360|$300|$450|$240
What is 40% of 3/4 of 200?|60|50|80|40
The volume of a rectangular box 4 cm × 5 cm × 6 cm is?|120 cm³|60 cm³|90 cm³|100 cm³
What is the probability of getting at least one head in two tosses of a fair coin?|3/4|1/2|1/4|2/3
If the mean of 7 numbers is 20 and the mean of 3 of them is 16, what is the mean of the remaining 4?|23|22|24|21
`, 2);

  /* ================= SMART MATH GENERATORS ================= */

  // Profit / Loss / Discount
  var pctsP = [10, 15, 20, 25, 30];
  for(var i=0; i<20; i++){
    var cp = 100 + (i % 10) * 40;
    var p = pctsP[i % pctsP.length];
    var profit = cp * p / 100;
    var sp = cp + profit;
    if(Math.floor(profit) !== profit) continue;
    addGenStr("A trader buys an item for $" + cp + " and sells it for $" + sp + ". What is the profit percentage?", p + "%", [(p-5)+"%", (p+5)+"%", Math.round(profit/sp*100)+"%", (p*2)+"%"], i%3===0 ? 0 : 1);
    addGenStr("An article bought for $" + cp + " is sold at a profit of " + p + "%. What is the selling price?", "$" + sp, ["$"+(sp+10), "$"+(sp-10), "$"+(cp+profit/2), "$"+cp], 0);

    var lp = pctsP[(i+2) % pctsP.length];
    var loss = cp * lp / 100;
    var lsp = cp - loss;
    if(Math.floor(loss) !== loss) continue;
    addGenStr("A phone bought for $" + cp + " is sold at a loss of " + lp + "%. What is the selling price?", "$" + lsp, ["$"+(lsp+10), "$"+(lsp-10), "$"+(cp-loss/2), "$"+cp], 1);

    var mp = 200 + (i % 10) * 40;
    var d = 5 + (i % 5) * 5;
    var disc = mp * d / 100;
    var finalP = mp - disc;
    if(Math.floor(disc) !== disc) continue;
    addGenStr("A shirt is marked at $" + mp + " and sold at a " + d + "% discount. What is the selling price?", "$" + finalP, ["$"+(finalP+5), "$"+(finalP-5), "$"+(mp-disc/2), "$"+mp], 0);
  }

  // Percentages / Exam scores / Population
  for(var i=1; i<=12; i++){
    var totalP = 20 * i + 20;
    var pctV = [10, 20, 25, 30, 40, 50, 60, 75][i % 8];
    var valP = totalP * pctV / 100;
    if(Math.floor(valP) === valP){
      addGenNum("What is " + pctV + "% of " + totalP + "?", valP, [valP+4, valP-4, valP/2, totalP-valP], 0);
    }
    var totalE = 20 * (i + 1);
    var pctE = [60, 65, 70, 75, 80, 85, 90][i % 7];
    var scoreE = totalE * pctE / 100;
    if(Math.floor(scoreE) === scoreE){
      addGenStr("A student scored " + scoreE + " out of " + totalE + ". What percentage is that?", pctE + "%", [(pctE-5)+"%", (pctE+5)+"%", (100-pctE)+"%", (pctE-10)+"%"], 0);
    }
  }
  addGenStr("In a class of 40 students, 65% are girls. How many girls are there?", "26", ["24","28","30","20"], 0);
  addGenStr("In a school of 200 students, 35% wear glasses. How many students wear glasses?", "70", ["60","80","65","75"], 0);

  // Simple interest
  var rates = [5, 6, 8, 10];
  var times = [2, 3, 4, 5];
  for(var i=0; i<12; i++){
    var P = 500 * ((i % 5) + 1);
    var R = rates[i % rates.length];
    var T = times[i % times.length];
    var si = P * R * T / 100;
    if(Math.floor(si) !== si) continue;
    addGenStr("Find the simple interest on $" + P + " at " + R + "% per annum for " + T + " years.", "$" + si, ["$"+(si+50), "$"+(si-50), "$"+(P*R/100), "$"+(P+si)], 1);
  }

  // Speed, Distance, Time
  var speeds = [40, 50, 60, 70, 80, 90];
  var timesS = [2, 3, 4, 5, 6];
  for(var i=0; i<12; i++){
    var sp = speeds[i % speeds.length];
    var t = timesS[i % timesS.length];
    var dist = sp * t;
    addGenStr("A vehicle travels at " + sp + " km/h for " + t + " hours. How far does it travel?", dist + " km", [(dist+10)+" km", (dist-10)+" km", (sp+t)+" km", (dist/2)+" km"], 0);
    addGenStr("A car covers " + dist + " km in " + t + " hours. What is its average speed?", sp + " km/h", [(sp+10)+" km/h", (sp-10)+" km/h", (dist+t)+" km/h", (sp*2)+" km/h"], 0);
  }

  // Ratio & Proportion
  var ratios = [[1,2],[2,3],[3,5],[4,5],[2,5]];
  for(var i=0; i<15; i++){
    var r = ratios[i % ratios.length];
    var unit = 20 * ((i % 6) + 1);
    var totalR = (r[0] + r[1]) * unit;
    addGenStr("Divide $" + totalR + " between Ama and Kofi in the ratio " + r[0] + ":" + r[1] + ". How much does Kofi get?", "$" + (r[1]*unit), ["$"+(r[0]*unit), "$"+totalR, "$"+(r[1]*unit+10), "$"+(r[1]*unit-10)], 1);
  }

  // Algebra linear & consecutive
  for(var i=0; i<15; i++){
    var x = 3 + (i % 9);
    var a = 2 + (i % 6);
    var b = 4 + (i % 8);
    var c = a * x + b;
    addGenNum("If " + a + "x + " + b + " = " + c + ", what is x?", x, [x+1, x-1, x+2, a], 1);
    var c2 = a * x - b;
    if(c2 > 0) addGenNum("If " + a + "x − " + b + " = " + c2 + ", what is x?", x, [x+1, x-1, x+2, b], 1);
  }
  for(var i=2; i<=10; i++){
    var x1 = i;
    var sumC = 2 * x1 + 1;
    addGenNum("The sum of two consecutive integers is " + sumC + ". What is the smaller integer?", x1, [x1+1, x1-1, sumC/2, x1+2], 1);
    var son = 8 + i;
    var father = 3 * son;
    addGenNum("A father is 3 times as old as his son. If the son is " + son + " years old, how old is the father?", father, [father+5, father-5, 2*son, 4*son], 0);
  }

  // Geometry & mensuration
  for(var i=1; i<=10; i++){
    var l = 5 + i, w = 3 + (i % 7);
    addGenStr("Find the area of a rectangle with length " + l + " cm and width " + w + " cm.", (l*w) + " cm²", [(2*(l+w))+" cm²", (l*w+5)+" cm²", (l*w-5)+" cm²", (l+w)+" cm²"], 0);
    addGenStr("Find the perimeter of a rectangle with length " + l + " cm and width " + w + " cm.", (2*(l+w)) + " cm", [(l*w)+" cm", (2*(l+w)+4)+" cm", (2*(l+w)-4)+" cm", (l+w)+" cm"], 0);
    var bT = 2 * (3 + i), hT = 5 + (i % 5) * 2;
    addGenStr("Find the area of a triangle with base " + bT + " cm and height " + hT + " cm.", (bT*hT/2) + " cm²", [(bT*hT)+" cm²", (bT*hT/2+5)+" cm²", (bT+hT)+" cm²", (bT*hT/2-5)+" cm²"], 1);
  }
  for(var i=1; i<=5; i++){
    var rad = 7 * i;
    addGenStr("Find the area of a circle with radius " + rad + " cm (use π = 22/7).", (22/7*rad*rad) + " cm²", [(2*22/7*rad)+" cm²", (22/7*rad*rad+22)+" cm²", (rad*rad)+" cm²", (22/7*rad*rad-22)+" cm²"], 1);
    addGenStr("Find the circumference of a circle with radius " + rad + " cm (use π = 22/7).", (2*22/7*rad) + " cm", [(22/7*rad*rad)+" cm", (2*22/7*rad+11)+" cm", (2*22/7*rad-11)+" cm", (rad*2)+" cm"], 1);
  }
  for(var i=1; i<=8; i++){
    var angA = 30 + i*3, angB = 45 + i*2;
    addGenStr("Two angles of a triangle are " + angA + "° and " + angB + "°. Find the third angle.", (180-angA-angB) + "°", [(190-angA-angB)+"°", (170-angA-angB)+"°", (angA+angB)+"°", "90°"], 0);
  }

  // Probability & averages
  addGenStr("A bag contains 3 red, 2 blue, and 5 green balls. What is the probability of picking a red ball?", "3/10", ["2/10","5/10","3/5"], 1);
  addGenStr("What is the probability of rolling a number greater than 4 on a fair die?", "1/3", ["1/2","1/6","2/3"], 1);
  addGenStr("What is the probability of getting exactly one head when tossing two fair coins?", "1/2", ["1/4","3/4","1/3"], 2);
  for(var i=1; i<=8; i++){
    var arr = [6+i, 8+i, 10+i, 12+i, 14+i];
    var sumA = arr.reduce(function(a,b){return a+b;}, 0);
    addGenNum("What is the mean of " + arr.slice(0,4).join(", ") + ", and " + arr[4] + "?", sumA/5, [sumA/5+2, sumA/5-2, sumA/5+1, arr[2]], 0);
  }

  // LCM / HCF word problems
  var bells = [[12,18,36],[8,12,24],[10,15,30],[6,9,18],[14,21,42],[15,20,60],[9,12,36],[16,24,48]];
  bells.forEach(function(b){
    addGenStr("Two bells toll at intervals of " + b[0] + " and " + b[1] + " minutes. If they toll together now, after how many minutes will they next toll together?", b[2] + " minutes", [(b[2]+6)+" minutes", (b[2]-6)+" minutes", (b[0]+b[1])+" minutes", (b[0]*b[1])+" minutes"], 1);
  });
  var hcfs = [[48,60,12],[36,48,12],[24,36,12],[18,30,6],[45,60,15],[28,42,14],[54,72,18],[50,75,25]];
  hcfs.forEach(function(h){
    addGenNum("Find the largest number that divides " + h[0] + " and " + h[1] + " exactly.", h[2], [h[2]+2, h[2]-2, h[0], h[1]], 1);
  });

  // Fractions / capacity / salary / conversions
  for(var i=1; i<=5; i++){
    var cap = 20 * i, rem = 5 * i;
    addGenStr("A tank is 3/4 full. After removing " + rem + " liters, it is 1/2 full. What is the capacity of the tank?", cap + " L", [(cap+10)+" L", (cap-10)+" L", (rem*2)+" L", (rem*5)+" L"], 2);
  }
  for(var i=1; i<=5; i++){
    var salary = 200 * i;
    var saved = salary * 3 / 5;
    addGenStr("A man spends 2/5 of his salary and saves $" + saved + ". What is his salary?", "$" + salary, ["$"+(salary+100), "$"+(salary-100), "$"+(saved*2), "$"+(salary*2)], 1);
  }
  addGenStr("How many 500 ml bottles can be filled from 4.5 liters of water?", "9", ["8","10","7","11"], 0);
  addGenStr("A car uses 5 liters of fuel to travel 60 km. How many liters will it use for 180 km?", "15", ["12","18","20","10"], 1);

  // Series / BODMAS / powers
  var seriesList = [
    ["2, 6, 12, 20, 30", 42, [40,36,44,48]],
    ["1, 8, 27, 64", 125, [100,81,144,120]],
    ["3, 6, 11, 18, 27", 38, [36,35,40,42]],
    ["5, 10, 20, 40", 80, [60,70,90,100]],
    ["1, 4, 9, 16, 25", 36, [30,32,40,49]],
    ["2, 3, 5, 7, 11", 13, [12,14,15,17]],
    ["1, 1, 2, 3, 5, 8", 13, [11,10,15,12]],
    ["100, 90, 81, 73", 66, [64,68,65,70]]
  ];
  seriesList.forEach(function(s){
    addGenNum("What is the next number in the series: " + s[0] + ", ?", s[1], s[2], 1);
  });
  var bod = [[12,3,8,5],[18,4,2,3],[20,5,6,2],[15,2,9,4],[24,6,5,3]];
  bod.forEach(function(b){
    var ans1 = b[0] + b[1] * Math.pow(b[2] - b[3], 2);
    addGenNum("Evaluate: " + b[0] + " + " + b[1] + " × (" + b[2] + " − " + b[3] + ")²", ans1, [ans1+5, ans1-5, ans1+10, ans1-10], 1);
    var ans2 = b[0] - b[1] + b[2] * b[3];
    addGenNum("Evaluate: " + b[0] + " − " + b[1] + " + " + b[2] + " × " + b[3], ans2, [ans2+2, ans2-2, ans2+4, ans2-4], 1);
  });

  bank.Math = mathOut;

  /* ================= CLEAN + CURATED OTHER CATEGORIES ================= */

  var allowedElements = new Set([
    "hydrogen","helium","lithium","beryllium","boron","carbon","nitrogen","oxygen",
    "fluorine","neon","sodium","magnesium","aluminium","aluminum","silicon","phosphorus",
    "sulfur","chlorine","argon","potassium","calcium","scandium","titanium","vanadium",
    "chromium","manganese","iron","cobalt","nickel","copper","zinc","gallium","germanium",
    "arsenic","selenium","bromine","krypton","silver","tin","iodine","xenon","caesium",
    "cesium","barium","tungsten","platinum","gold","mercury","lead","uranium","plutonium",
    "radium","radon"
  ]);
  var allowedSymbols = new Set([
    "H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar",
    "K","Ca","Sc","Ti","V","Cr","Mn","Fe","Co","Ni","Cu","Zn","Ga","Ge","As","Se","Br",
    "Kr","Ag","Sn","I","Xe","Cs","Ba","W","Pt","Au","Hg","Pb","U","Pu","Ra","Rn"
  ]);
  var allowedZ = new Set([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,47,50,53,54,55,56,74,78,79,80,82,92,94,88,86]);

  function keepScienceItem(item){
    var q = item[0];
    var m1 = q.match(/^What is the chemical symbol for ([a-z]+)\?/i);
    if(m1) return allowedElements.has(m1[1].toLowerCase());
    var m2 = q.match(/^Which element has the symbol ([A-Za-z]+)\?/);
    if(m2) return allowedSymbols.has(m2[1]);
    var m3 = q.match(/^What is the atomic number of ([a-z]+)\?/i);
    if(m3) return allowedElements.has(m3[1].toLowerCase());
    var m4 = q.match(/^Which element has atomic number (\d+)\?/);
    if(m4) return allowedZ.has(Number(m4[1]));
    return true;
  }

  var commonVerbs = new Set([
    "arise","awake","bear","beat","become","begin","bend","bind","bleed","blow","break",
    "bring","build","buy","catch","choose","come","cut","deal","dig","do","draw","drink",
    "drive","eat","fall","feed","feel","fight","find","fly","forget","forgive","freeze",
    "give","go","grow","have","hear","hit","hold","hurt","keep","know","lay","lead",
    "leave","lend","let","lose","make","mean","meet","pay","put","read","ride","rise",
    "run","say","see","seek","sell","send","set","shake","shoot","shut","sing","sink",
    "sit","sleep","slide","speak","spend","spin","split","spread","stand","steal","stick",
    "sting","strike","swim","swing","take","teach","tear","tell","think","throw",
    "understand","wear","win","write"
  ]);

  function keepEnglishItem(item){
    var q = item[0];
    var m = q.match(/^What is the past (?:tense|participle) of "([a-z]+)"\?/i);
    if(m) return commonVerbs.has(m[1].toLowerCase());
    return true;
  }

  function cleanBank(cat, filterFn){
    if(!bank[cat]) { bank[cat] = []; return; }
    var seen = new Set();
    bank[cat] = bank[cat].filter(function(item){
      if(!validItem(item)) return false;
      if(filterFn && !filterFn(item)) return false;
      if(seen.has(item[0])) return false;
      seen.add(item[0]);
      return true;
    });
  }

  function mergeCurated(cat, pipeStr){
    if(!bank[cat]) bank[cat] = [];
    var existing = new Set(bank[cat].map(function(e){ return e[0]; }));
    String(pipeStr).split("\n").forEach(function(line){
      line = line.trim();
      if(!line) return;
      var parts = line.split("|").map(function(x){ return x.trim(); });
      if(parts.length === 5 && validItem(parts) && !existing.has(parts[0])){
        bank[cat].push(parts);
        existing.add(parts[0]);
      }
    });
  }

  cleanBank("Science", keepScienceItem);
  cleanBank("English", keepEnglishItem);
  cleanBank("History", null);

  mergeCurated("Science", `
Which gas do plants absorb from the air for photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
Which organ produces insulin?|Pancreas|Liver|Kidney|Stomach
What is the chemical formula for table salt?|NaCl|KCl|CaCO3|NaHCO3
What is the chemical formula for sulfuric acid?|H2SO4|HCl|HNO3|H2CO3
Which vitamin is produced when skin is exposed to sunlight?|Vitamin D|Vitamin A|Vitamin C|Vitamin B12
What is the hardest natural substance on Earth?|Diamond|Quartz|Granite|Iron
What force keeps planets in orbit around the Sun?|Gravity|Friction|Magnetism|Inertia
What is the unit of electrical resistance?|Ohm|Volt|Ampere|Watt
What is the approximate speed of light in a vacuum?|300,000 km/s|150,000 km/s|30,000 km/s|3,000 km/s
Which blood cells mainly carry oxygen?|Red blood cells|White blood cells|Platelets|Plasma
Which part of a plant mainly carries out photosynthesis?|Leaves|Roots|Stem|Flowers
What is the pH of pure water at 25°C?|7|0|14|5
Which gas makes up about 78% of Earth's atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Argon
Who formulated the three laws of motion?|Isaac Newton|Albert Einstein|Galileo Galilei|Nikola Tesla
What is the basic unit of life?|Cell|Atom|Molecule|Organ
Which organ filters waste from blood to form urine?|Kidney|Liver|Heart|Lungs
What is the chemical symbol for potassium?|K|P|Po|Pt
What is the chemical symbol for sodium?|Na|So|Sd|N
Which planet is closest to the Sun?|Mercury|Venus|Earth|Mars
Which planet is the largest in our solar system?|Jupiter|Saturn|Neptune|Earth
What do we call animals that eat only plants?|Herbivores|Carnivores|Omnivores|Decomposers
Which process releases energy from glucose in cells?|Respiration|Photosynthesis|Digestion|Transpiration
What is the main source of energy for Earth?|The Sun|The Moon|Wind|Coal
Which metal is liquid at room temperature?|Mercury|Iron|Aluminium|Copper
Which gas is used in fire extinguishers?|Carbon dioxide|Oxygen|Nitrogen|Methane
What is the center of an atom called?|Nucleus|Electron cloud|Proton shell|Molecule
Which particles have a negative charge?|Electrons|Protons|Neutrons|Nucleons
What is the unit of frequency?|Hertz|Newton|Joule|Pascal
What is the unit of power?|Watt|Volt|Ohm|Ampere
Which scientist proposed the theory of relativity?|Albert Einstein|Isaac Newton|Charles Darwin|Marie Curie
Which scientist is known for the theory of evolution by natural selection?|Charles Darwin|Gregor Mendel|Louis Pasteur|Alexander Fleming
Which discovery is Alexander Fleming famous for?|Penicillin|Polio vaccine|X-rays|DNA structure
What is the largest organ in the human body?|Skin|Liver|Lungs|Brain
What is the normal human body temperature in Celsius?|37°C|35°C|39°C|32°C
Which part of the brain controls balance?|Cerebellum|Cerebrum|Medulla|Hypothalamus
What type of blood vessels carry blood away from the heart?|Arteries|Veins|Capillaries|Ventricles
Which organ pumps blood around the body?|Heart|Lungs|Kidney|Liver
What is the chemical formula for carbon dioxide?|CO2|CO|C2O|O2C
What is the chemical formula for water?|H2O|H2O2|HO2|H3O
Which subatomic particle has no charge?|Neutron|Proton|Electron|Ion
What is the unit of mass in SI?|Kilogram|Gram|Pound|Newton
What is the process by which liquid turns into gas?|Evaporation|Condensation|Freezing|Melting
Which instrument measures atmospheric pressure?|Barometer|Thermometer|Hygrometer|Anemometer
What is the main gas in the Sun?|Hydrogen|Helium|Oxygen|Nitrogen
Which vitamin helps blood clot?|Vitamin K|Vitamin C|Vitamin A|Vitamin D
Which deficiency causes scurvy?|Vitamin C|Vitamin D|Iron|Calcium
What is the pH range of acids?|Below 7|Above 7|Exactly 7|Between 8 and 14
Which organelle is called the control center of the cell?|Nucleus|Mitochondrion|Ribosome|Vacuole
Which type of rock forms from cooled lava?|Igneous|Sedimentary|Metamorphic|Limestone
What is the greenhouse gas most linked to climate change from fossil fuels?|Carbon dioxide|Oxygen|Nitrogen|Argon
`);

  mergeCurated("English", `
What does the idiom "bite the bullet" mean?|To face a difficult situation bravely|To eat quickly|To tell a lie|To run away
What does "once in a blue moon" mean?|Very rarely|Every night|Very often|At noon
What is the collective noun for a group of lions?|Pride|Flock|Herd|School
Which literary device compares two things using "like" or "as"?|Simile|Metaphor|Personification|Hyperbole
Who wrote "Things Fall Apart"?|Chinua Achebe|Wole Soyinka|Ngũgĩ wa Thiong'o|Chimamanda Ngozi Adichie
Choose the correctly spelled word.|Accommodate|Acommodate|Accomodate|Acomodate
What is a synonym of "abundant"?|Plentiful|Scarce|Tiny|Empty
What is an antonym of "generous"?|Stingy|Kind|Helpful|Giving
Identify the adverb in: "She sings beautifully."|beautifully|She|sings|None
Which word is a preposition?|under|quickly|and|blue
What is the plural of "criterion"?|criteria|criterions|criterias|criterion's
Which sentence is grammatically correct?|Neither of the boys was present.|Neither of the boys were present.|Neither of the boy was present.|Neither boys was present.
What is the past participle of "write"?|written|wrote|writing|writed
What does "ubiquitous" mean?|Present everywhere|Very rare|Extremely old|Completely silent
What is the opposite of "transparent"?|Opaque|Clear|Visible|Bright
Which figure of speech gives human qualities to non-human things?|Personification|Simile|Metaphor|Onomatopoeia
Who wrote "Pride and Prejudice"?|Jane Austen|Charles Dickens|Emily Brontë|George Orwell
Who wrote "1984"?|George Orwell|Aldous Huxley|Mark Twain|Ernest Hemingway
What is a synonym of "happy"?|Joyful|Sad|Angry|Tired
What is an antonym of "ancient"?|Modern|Old|Historic|Aged
Choose the correct article: "He is ___ honest man."|an|a|the|no article
Choose the correct preposition: "She has been waiting ___ the bus for ten minutes."|for|since|from|at
What is the comparative form of "good"?|better|gooder|best|more good
What is the superlative form of "bad"?|worst|worse|baddest|most bad
Which word is a conjunction?|because|under|quick|wow
Which punctuation mark ends a question?|Question mark|Period|Comma|Colon
What is a word with the opposite meaning called?|Antonym|Synonym|Homonym|Acronym
"As brave as a lion" is an example of what?|Simile|Metaphor|Irony|Pun
What is the plural of "mouse" (the animal)?|mice|mouses|meese|mouse's
What is the past tense of "go"?|went|goed|gone|going
Which word is a noun?|table|quickly|run|bright
Which word is an adverb?|slowly|slow|slowness|slowed
Which word is an adjective?|happy|happiness|happily|enjoy
Which word means the same as "begin"?|commence|finish|pause|delay
Choose the correct sentence.|She doesn't like rice.|She don't like rice.|She doesn't likes rice.|She not like rice.
Which is spelled correctly?|necessary|neccessary|necesary|neccesary
Which is spelled correctly?|receive|recieve|receeve|receve
Fill in: "They ___ playing now."|are|is|am|be
Which word is a pronoun?|they|chair|jump|green
What is the plural of "child"?|children|childs|childrens|childes
What is the plural of "goose"?|geese|gooses|goosen|geeses
What is the past tense of "eat"?|ate|eaten|eated|eating
What is the past participle of "speak"?|spoken|spoke|speaked|speaking
Choose the correct word: "The effect/affect of the rain was severe."|effect|affect|affects|effected
What is the meaning of "to turn a blind eye"?|To ignore something deliberately|To lose sight|To look carefully|To sleep early
What is the meaning of "break a leg"?|Good luck|Get injured|Run fast|Fall down
Which literary device is an extreme exaggeration?|Hyperbole|Simile|Alliteration|Onomatopoeia
What is a group of stars forming a pattern called?|Constellation|Galaxy|Nebula|Comet
Which is a synonym for "brave"?|Courageous|Cowardly|Timid|Fearful
Which is an antonym for "victory"?|Defeat|Success|Triumph|Win
`);

  mergeCurated("History", `
Which river was Ancient Egypt centered around?|Nile|Tigris|Euphrates|Amazon
Who was the first Secretary-General of the United Nations?|Trygve Lie|Dag Hammarskjöld|U Thant|Kurt Waldheim
Which two African countries remained independent during the Scramble for Africa?|Ethiopia and Liberia|Ghana and Kenya|Egypt and Sudan|Algeria and Tunisia
Who led the Haitian Revolution?|Toussaint Louverture|Nelson Mandela|Kwame Nkrumah|Simón Bolívar
The Berlin Conference of 1884–85 was held to regulate what?|European colonization of Africa|World trade|The end of slavery|Space exploration
Which empire was ruled by Mansa Musa?|Mali Empire|Songhai Empire|Roman Empire|Ottoman Empire
In which year was the African Union launched?|2002|1963|1994|2011
Which organization replaced the League of Nations after World War II?|United Nations|NATO|European Union|African Union
The Cold War was mainly between which two superpowers?|United States and Soviet Union|Britain and France|Germany and Japan|China and India
Which ancient civilization developed cuneiform writing?|Sumerians|Ancient Egyptians|Greeks|Romans
The Great Wall is located in which country?|China|Japan|India|Mongolia
Which country did India gain independence from in 1947?|United Kingdom|France|Portugal|Netherlands
Which US President issued the Emancipation Proclamation?|Abraham Lincoln|George Washington|Thomas Jefferson|Andrew Jackson
What was the name of the ship that brought the first freed Black settlers to Liberia in 1822?|Elizabeth|Mayflower|Titanic|Bismarck
Who was the first President of Liberia?|Joseph Jenkins Roberts|William Tubman|William Tolbert|Hilary Johnson
In which year did Liberia declare independence?|1847|1822|1957|1960
Who was Africa's first elected female head of state?|Ellen Johnson Sirleaf|Joyce Banda|Ruth Perry|Samia Suluhu Hassan
Who was South Africa's first Black president?|Nelson Mandela|Thabo Mbeki|Jacob Zuma|Desmond Tutu
Who was Ghana's first president?|Kwame Nkrumah|Jerry Rawlings|John Kufuor|Sékou Touré
Who was Kenya's first president?|Jomo Kenyatta|Daniel arap Moi|Mwai Kibaki|Julius Nyerere
Who first walked on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn
Who was the first human in space?|Yuri Gagarin|Neil Armstrong|Alan Shepard|John Glenn
The pyramids of Giza are in which country?|Egypt|Mexico|Iraq|Sudan
Who was the first US president?|George Washington|John Adams|Thomas Jefferson|Abraham Lincoln
In which year did the Berlin Wall fall?|1989|1979|1991|1985
Which empire built the Colosseum?|Roman|Greek|Ottoman|Persian
In which year did Columbus first reach the Americas?|1492|1453|1519|1607
The French Revolution began in which year?|1789|1776|1812|1848
In which year was the United Nations founded?|1945|1919|1950|1963
Which ship sank in 1912 after hitting an iceberg?|Titanic|Lusitania|Britannic|Mayflower
Who led India's nonviolent independence movement?|Mahatma Gandhi|Subhas Bose|Muhammad Ali Jinnah|B. R. Ambedkar
Which civilization built Machu Picchu?|Inca|Aztec|Maya|Olmec
Who was the first Emperor of Rome?|Augustus|Julius Caesar|Nero|Constantine
Which document begins with "We the People"?|United States Constitution|Magna Carta|Declaration of Independence|Bill of Rights
What was the main purpose of the Silk Road?|Trade between East and West|Military conquest|Religious pilgrimage|Slave transport
Which revolution began in 1917 in Russia?|Russian Revolution|French Revolution|Industrial Revolution|American Revolution
Who was the British Prime Minister during most of World War II?|Winston Churchill|Neville Chamberlain|Clement Attlee|Anthony Eden
Which country was partitioned in 1947 creating India and Pakistan?|British India|Persia|Ottoman Empire|Egypt
Who was the first President of Tanzania?|Julius Nyerere|Jomo Kenyatta|Kenneth Kaunda|Robert Mugabe
Which empire was known as the empire on which the sun never sets?|British Empire|Roman Empire|Ottoman Empire|Mongol Empire
The Haitian Revolution led to independence from which country?|France|Spain|Britain|Portugal
Who led the Cuban Revolution and became Cuba's leader?|Fidel Castro|Fulgencio Batista|Che Guevara|Raúl Castro
What was the name of the policy that separated races in South Africa?|Apartheid|Segregation|Colonialism|Nationalism
In which year did apartheid officially begin in South Africa?|1948|1910|1961|1994
Which conference divided Africa among European powers?|Berlin Conference|Yalta Conference|Versailles Conference|Bandung Conference
Who was the Liberian president during the 1980 military coup?|William Tolbert|William Tubman|Samuel Doe|Charles Taylor
Who was the first woman to win a Nobel Prize?|Marie Curie|Rosalind Franklin|Ada Lovelace|Florence Nightingale
Which war was fought between the North and South in the United States?|American Civil War|Revolutionary War|War of 1812|Spanish-American War
The Magna Carta was signed in which country?|England|France|Spain|Italy
Which country hosted the 1955 Bandung Conference?|Indonesia|India|Egypt|Ghana
`);

  // Override difficulty classifier using MAP_DIFF first
  var prevLevel = level;
  level = function(c, q){
    if(MAP_DIFF[q] !== undefined) return MAP_DIFF[q];
    return prevLevel(c, q);
  };

  // Refresh home counts if available
  try {
    if(typeof home === "function") home();
  } catch(e) {}
})();

/* CLEAN_UI_V8 */
if (typeof settings !== "undefined") {
  settings.lives = false;
  settings.negative = false;
  settings.reminder = false;
  try { save("settings", settings); } catch(e){}
}

home = function(){
  if (typeof stopMpPoll === "function") stopMpPoll();
  clear("Pick a quiz");
  if (typeof online !== "undefined" && online && typeof flushPendingScores === "function") flushPendingScores();
  if (typeof lastNotice !== "undefined" && lastNotice) { add("p", lastNotice); lastNotice = ""; }

  var pc = document.createElement("div");
  pc.className = "profile-card";
  var pct = Math.min(100, Math.round((((profile.xp || 0) % 100) / 100) * 100));
  var avHtml = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(26) : ((profile.avatar || "🎓"));
  pc.innerHTML = '<div class="profile-top"><span>' + avHtml + ' Lv ' + (profile.level || 1) + ' • ' + (profile.name ? escQA(profile.name) : "Guest Player") + '</span><span>🔥 ' + (profile.streak || 0) + ' • ' + (profile.xp || 0) + ' XP</span></div>' +
    '<div class="chart-track" style="margin-top:6px"><div class="chart-fill" style="width:' + pct + '%"></div></div>' +
    '<div style="margin-top:6px;font-size:13px;color:var(--pen);font-weight:600">👤 Tap to open Profile ›</div>';
  pc.onclick = editProfile;
  app.append(pc);

  btn("👤 Open my profile" + (profile.name ? " — " + profile.name : ""), editProfile);
  btn("🎮 Play with Friends (2-4 players)", multiplayerMenu, "main");

  var sec = function(t) { add("p", t, "section-title"); };

  sec("Play");
  btn("Daily quiz", async function(){
    try{
      var d = await api("/api/daily");
      if(d.questions && d.questions.length){ start("Daily", d.questions); return; }
      throw new Error("empty");
    }catch(e){
      var s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-",""));
      var rnd = function(){ return (s = (s*16807)%2147483647)/2147483647; };
      start("Daily", mix(Object.values(bank).flat(), rnd).slice(0,5));
    }
  }, "main");

  btn("Mixed challenge", function(){
    var lists=[[],[],[]];
    for(var c in bank) pools(c).forEach(function(l,i){ lists[i].push(...l); });
    lists[1].push(...mine);
    chooseLevel("Mixed", lists, home, function(l,k){ start(k, fresh(k,l)); });
  }, "main");

  btn("Study and practise", studyMenu);
  btn("🏆 Leaderboard", function(){ leaderboardScreen("live"); }, "main");

  if(bookmarks.length) btn("⭐ Bookmarked questions (" + bookmarks.length + ")", bookmarksMenu);
  if(mistakes.length) btn("Retry my mistakes (" + mistakes.length + ")", function(){ start("Mistakes", mix(mistakes).slice(0,10), true); });

  sec("Notebooks");
  var totalNb = 0;
  for(var c2 in bank) totalNb += (notebooks[c2]||[]).length;
  btn("📘 Open notebooks (" + totalNb + " saved)", notebooksMenu);

  sec("Categories");
  var g = document.createElement("div");
  g.className = "grid2";
  app.append(g);
  for(var c3 in bank){
    var b = document.createElement("button");
    b.textContent = c3 + " (" + bank[c3].length + ")";
    b.onclick = (function(cat){
      return function(){ chooseLevel(cat, pools(cat), home, function(l,k){ start(k, fresh(k,l)); }); };
    })(c3);
    g.append(b);
  }

  sec("Online & settings");
  btn(online ? "Online: update questions" : "Offline: try update questions", async function(b){
    b.disabled = true;
    b.textContent = "Checking server...";
    var n = await pullRemoteQuestions();
    lastNotice = n > 0 ? ("Added " + n + " new questions.") : n === 0 ? "You are already up to date." : "Server unavailable. Using offline questions.";
    home();
  });
  btn("⚙️ Settings & tools", toolsMenu);

  var back = btn("Go back", function(){ document.getElementById("start").hidden = false; });
  back.classList.add("foot");
};

toolsMenu = function(){
  clear("Settings & tools");
  btn("👤 My profile & name (Lv " + (profile.level || 1) + ", 🔥 " + (profile.streak || 0) + ")", editProfile);
  btn("☁️ Cloud backup / restore (Code: " + (profile.syncId || "—") + ")", cloudSyncMenu);
  btn("⏱ Timer: " + (settings.timer ? settings.timer + "s" : "Off"), function(){
    settings.timer = settings.timer === 20 ? 10 : settings.timer === 10 ? 30 : settings.timer === 30 ? 0 : 20;
    save("settings", settings);
    toolsMenu();
  });
  btn("🔤 Font size: " + (settings.fontSize || "normal"), function(){
    settings.fontSize = settings.fontSize === "normal" ? "large" : settings.fontSize === "large" ? "xl" : "normal";
    save("settings", settings);
    if(typeof applyFontSize === "function") applyFontSize();
    toolsMenu();
  });
  btn("🎨 Change background", backgrounds);
  btn("🔊 Sound and vibration: " + (sound ? "on" : "off"), function(){
    sound = !sound;
    save("sound", sound);
    toolsMenu();
  });
  btn("🌓 Light or dark mode", function(){
    var dark = !document.documentElement.classList.contains("dark");
    save("theme", dark ? "dark" : "");
    chosen = "Default";
    save("bg", chosen);
    paint();
    toolsMenu();
  });
  btn("Go back", home, "main");
};

home();


/* MATH_WORKING_V9 */
function getMathWorking(q, ans) {
  q = String(q || "");
  ans = String(ans || "");

  // Basic arithmetic
  var m = q.match(/^What is (\d+(?:\.\d+)?) \+ (\d+(?:\.\d+)?)\?$/);
  if (m) return m[1] + " + " + m[2] + " = " + ans;

  m = q.match(/^What is (\d+(?:\.\d+)?) [−-] (\d+(?:\.\d+)?)\?$/);
  if (m) return m[1] + " − " + m[2] + " = " + ans;

  m = q.match(/^What is (\d+(?:\.\d+)?) [×x*] (\d+(?:\.\d+)?)\?$/);
  if (m) return m[1] + " × " + m[2] + " = " + ans;

  m = q.match(/^What is (\d+(?:\.\d+)?) ÷ (\d+(?:\.\d+)?)\?$/);
  if (m) return m[1] + " ÷ " + m[2] + " = " + ans;

  // BODMAS: a + b × c
  m = q.match(/^What is (\d+) \+ (\d+) × (\d+)\?$/);
  if (m) return "Multiply first: " + m[2] + " × " + m[3] + " = " + (m[2]*m[3]) + ", then " + m[1] + " + " + (m[2]*m[3]) + " = " + ans;

  // (a + b) × c
  m = q.match(/^What is \((\d+) \+ (\d+)\) × (\d+)\?$/);
  if (m) return "Brackets first: (" + m[1] + " + " + m[2] + ") = " + (Number(m[1])+Number(m[2])) + ", then × " + m[3] + " = " + ans;

  // Percentage
  m = q.match(/^What is (\d+)% of (\d+)\?$/);
  if (m) return "(" + m[1] + " ÷ 100) × " + m[2] + " = " + ans;

  m = q.match(/^If (\d+)% of a number is (\d+), what is the number\?$/);
  if (m) return "Number = " + m[2] + " ÷ (" + m[1] + "/100) = " + ans;

  // Algebra
  m = q.match(/^If x \+ (\d+) = (\d+), what is x\?$/);
  if (m) return "x = " + m[2] + " − " + m[1] + " = " + ans;

  m = q.match(/^If x [−-] (\d+) = (\d+), what is x\?$/);
  if (m) return "x = " + m[2] + " + " + m[1] + " = " + ans;

  m = q.match(/^Solve: (\d+)x = (\d+) — what is x\?$/);
  if (m) return "x = " + m[2] + " ÷ " + m[1] + " = " + ans;

  m = q.match(/^If (\d+)x \+ (\d+) = (\d+), what is x\?$/);
  if (m) return m[1] + "x = " + m[3] + " − " + m[2] + " = " + (m[3]-m[2]) + "; x = " + (m[3]-m[2]) + " ÷ " + m[1] + " = " + ans;

  m = q.match(/^If (\d+)x [−-] (\d+) = (\d+), what is x\?$/);
  if (m) return m[1] + "x = " + m[3] + " + " + m[2] + " = " + (Number(m[3])+Number(m[2])) + "; x = " + (Number(m[3])+Number(m[2])) + " ÷ " + m[1] + " = " + ans;

  // Geometry
  m = q.match(/area of a rectangle with length (\d+) cm and width (\d+) cm/i);
  if (m) return "Area = length × width = " + m[1] + " × " + m[2] + " = " + ans;

  m = q.match(/perimeter of a rectangle with length (\d+) cm and width (\d+) cm/i);
  if (m) return "Perimeter = 2 × (length + width) = 2 × (" + m[1] + " + " + m[2] + ") = " + ans;

  m = q.match(/area of a square with side (\d+) cm/i);
  if (m) return "Area = side × side = " + m[1] + " × " + m[1] + " = " + ans;

  m = q.match(/perimeter of a square with side (\d+) cm/i);
  if (m) return "Perimeter = 4 × side = 4 × " + m[1] + " = " + ans;

  m = q.match(/area of a triangle with base (\d+) cm and height (\d+) cm/i);
  if (m) return "Area = (base × height) ÷ 2 = (" + m[1] + " × " + m[2] + ") ÷ 2 = " + ans;

  m = q.match(/circle has radius (\d+) cm.*diameter/i);
  if (m) return "Diameter = 2 × radius = 2 × " + m[1] + " = " + ans;

  m = q.match(/two angles of a triangle are (\d+)° and (\d+)°/i);
  if (m) return "Third angle = 180° − (" + m[1] + "° + " + m[2] + "°) = " + ans;

  m = q.match(/angles on a straight line.*one angle is (\d+)°/i);
  if (m) return "Other angle = 180° − " + m[1] + "° = " + ans;

  // Average
  m = q.match(/average of ([\d,\s]+(?:and\s+\d+)?)/i);
  if (m) return "Add all numbers and divide by how many numbers there are = " + ans;

  // Speed / Distance / Time
  m = q.match(/travels at (\d+) km\/h for (\d+) hours/i);
  if (m) return "Distance = speed × time = " + m[1] + " × " + m[2] + " = " + ans + " km";

  m = q.match(/covers (\d+) km in (\d+) hours.*speed/i);
  if (m) return "Speed = distance ÷ time = " + m[1] + " ÷ " + m[2] + " = " + ans + " km/h";

  // Simple interest
  m = q.match(/simple interest on \$?(\d+) at (\d+)%.*for (\d+) years/i);
  if (m) return "SI = (P × R × T) ÷ 100 = (" + m[1] + " × " + m[2] + " × " + m[3] + ") ÷ 100 = $" + ans;

  // LCM / HCF
  m = q.match(/LCM of (\d+) and (\d+)/i);
  if (m) return "LCM(" + m[1] + ", " + m[2] + ") = " + ans;

  m = q.match(/HCF.*of (\d+) and (\d+)/i);
  if (m) return "HCF(" + m[1] + ", " + m[2] + ") = " + ans;

  // Exponents & roots
  if (/√/.test(q)) return "Square root equals " + ans;
  if (/\^/.test(q)) return "Evaluate the power = " + ans;

  // Sequences
  if (/comes next/i.test(q)) return "Follow the pattern/rule in the sequence; next term = " + ans;

  // Fractions / Decimals
  if (/fraction|decimal|percentage/i.test(q)) return "Convert/simplify to get " + ans;

  return "Correct answer: " + ans;
}

function qaBlockHTML(q, a, cat) {
  var base = qaHTML(q, a);
  if (cat === "Math") {
    var work = getMathWorking(q, a);
    base += '<div class="mwork" style="margin-top:6px;padding:8px;border-radius:6px;background:rgba(23,115,74,.08);border-left:3px solid var(--ok);font-size:14px"><strong>Solution:</strong> ' + escQA(work) + '</div>';
  }
  return base;
}

study = function(c, page, list) {
  var size = 20;
  var pages = Math.max(1, Math.ceil(list.length / size));
  clear(c + ": page " + (page + 1) + " of " + pages);
  add("p", "Think of the answer, then tap the question to check.");

  list.slice(page * size, (page + 1) * size).forEach(function(item) {
    var q = item[0], a = item[1];
    var card = document.createElement("div");
    card.className = "item-card";
    var b = document.createElement("button");
    b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
    b.onclick = function() {
      if (b.dataset.shown === "1") {
        b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
        b.dataset.shown = "0";
      } else {
        b.innerHTML = qaBlockHTML(q, a, c);
        b.dataset.shown = "1";
      }
    };
    var acts = document.createElement("div");
    acts.className = "small-actions";
    var bmB = document.createElement("button");
    bmB.textContent = isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark";
    bmB.onclick = function() {
      toggleBookmark(c, item);
      bmB.textContent = isBookmarked(q) ? "★ Bookmarked" : "☆ Bookmark";
    };
    acts.append(bmB);
    card.append(b, acts);
    app.append(card);
  });

  if (page + 1 < pages) btn("Next page", function() { study(c, page + 1, list); }, "main");
  if (page > 0) btn("Previous page", function() { study(c, page - 1, list); });
  btn("Go back", function() { subject(c); });
  scrollTo(0, 0);
};

studyNotebook = function(c, page) {
  var list = notebooks[c] || [];
  var size = 20;
  var pages = Math.max(1, Math.ceil(list.length / size));
  clear(c + " notebook study: page " + (page + 1) + " of " + pages);
  add("p", "Think of the answer, then tap the question to check.");

  list.slice(page * size, (page + 1) * size).forEach(function(item) {
    var q = item[0], a = item[1];
    var card = document.createElement("div");
    card.className = "item-card";
    var b = document.createElement("button");
    b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
    b.onclick = function() {
      if (b.dataset.shown === "1") {
        b.innerHTML = '<span class="qtext">Q: ' + escQA(q) + '</span>';
        b.dataset.shown = "0";
      } else {
        b.innerHTML = qaBlockHTML(q, a, c);
        b.dataset.shown = "1";
      }
    };
    card.append(b);
    app.append(card);
  });

  if (page + 1 < pages) btn("Next page", function() { studyNotebook(c, page + 1); }, "main");
  if (page > 0) btn("Previous page", function() { studyNotebook(c, page - 1); });
  btn("Go back", function() { openNotebook(c); });
  scrollTo(0, 0);
};


/* ALL_DEVICES_LB_V10 */
(function(){
  // Fix live ping to send actual profile photo if set
  try {
    var origSendLive = sendLivePing;
    sendLivePing = function(event){
      try{
        if(!G || G.practice) return;
        if(typeof navigator !== "undefined" && navigator.onLine === false) return;
        var payload = {
          uid: profile.syncId || ("G-" + (profile.name || "guest")),
          name: profile.name || "Guest",
          avatar: profile.avatarPhoto || profile.avatar || "🎓",
          score: G.score || 0,
          streak: G.streak || 0,
          right: G.right || 0,
          total: (G.list && G.list.length) || 0,
          current: (G.i || 0) + 1,
          category: (typeof catKeyFromName === "function" ? catKeyFromName(G.name || "Quiz") : "Quiz"),
          event: event || null
        };
        api("/api/live/ping", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify(payload)
        }).catch(function(){});
      }catch(e){}
    };
  } catch(e){}

  function lbAvatarHTML(entry, size){
    var s = size || 28;
    var av = (entry && entry.avatar) || "🎓";
    if (String(av).indexOf("data:image") === 0 || String(av).indexOf("http") === 0) {
      return '<img src="' + av + '" alt="avatar" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;vertical-align:middle;border:2px solid var(--pen)" />';
    }
    return '<span style="font-size:' + Math.round(s*0.85) + 'px;vertical-align:middle">' + escQA(av) + '</span>';
  }

  function lbRowCard(entry, idx){
    var card = document.createElement("div");
    card.className = "profile-card";
    var name = escQA(entry.name || "Guest");
    var score = (entry.score != null ? entry.score : 0) + "/" + (entry.total != null ? entry.total : 0);
    var extra = "";
    if (entry.level) extra += " • Lv " + entry.level;
    if (entry.streak) extra += " • 🔥 x" + entry.streak;
    card.innerHTML =
      '<div class="profile-top">' +
        '<span>' + (idx != null ? (idx+1) + ". " : "") + lbAvatarHTML(entry, 28) + ' <strong>' + name + '</strong></span>' +
        '<span><strong>' + score + '</strong>' + extra + '</span>' +
      '</div>';
    return card;
  }

  function timeAgo(ts){
    var sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (sec < 5) return "just now";
    if (sec < 60) return sec + "s ago";
    var min = Math.floor(sec / 60);
    if (min < 60) return min + "m ago";
    return Math.floor(min / 60) + "h ago";
  }

  leaderboardScreen = function(scope){
    scope = scope || "live";
    if (livePollTimer) { clearInterval(livePollTimer); livePollTimer = null; }
    clear("🏆 Leaderboard");

    // Your profile mini-card at top of leaderboard
    var mine = document.createElement("div");
    mine.className = "profile-card";
    var avHtml = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(42) : ((profile.avatar || "🎓"));
    mine.innerHTML =
      '<div class="profile-top">' +
        '<span>' + avHtml + ' <strong>' + escQA(profile.name || "Guest Player") + '</strong></span>' +
        '<span>Lv ' + (profile.level || 1) + ' • 🔥 ' + (profile.streak || 0) + ' • ' + (profile.xp || 0) + ' XP</span>' +
      '</div>' +
      '<div style="margin-top:6px;font-size:13px;color:var(--pen);font-weight:600">👤 Tap to edit your profile ›</div>';
    mine.onclick = editProfile;
    app.append(mine);

    var bar = document.createElement("div");
    bar.className = "tabbar";
    var bLive = document.createElement("button");
    bLive.textContent = "🔴 Live";
    var bDaily = document.createElement("button");
    bDaily.textContent = "Today";
    var bAll = document.createElement("button");
    bAll.textContent = "All-time";
    bLive.onclick = function(){ leaderboardScreen("live"); };
    bDaily.onclick = function(){ leaderboardScreen("daily"); };
    bAll.onclick = function(){ leaderboardScreen("all"); };
    if (scope === "live") bLive.classList.add("active");
    if (scope === "daily") bDaily.classList.add("active");
    if (scope === "all") bAll.classList.add("active");
    bar.append(bLive, bDaily, bAll);
    app.append(bar);

    var wrap = document.createElement("div");
    app.append(wrap);

    if (scope === "live") {
      function renderLive(d){
        wrap.replaceChildren();
        var active = (d && d.active) || [];
        var h1 = document.createElement("h2");
        h1.textContent = "🔴 Playing right now (" + active.length + ")";
        wrap.append(h1);
        if (!active.length) {
          var p = document.createElement("p");
          p.textContent = "No one is playing at this moment. Start a quiz and you’ll appear here live!";
          wrap.append(p);
        } else {
          active.forEach(function(p, idx){
            var card = document.createElement("div");
            card.className = "profile-card";
            card.innerHTML =
              '<div class="profile-top">' +
                '<span>' + (idx+1) + '. ' + lbAvatarHTML(p, 28) + ' <strong>' + escQA(p.name) + '</strong></span>' +
                '<span>' + (p.score || 0) + ' pts • 🔥 x' + (p.streak || 0) + '</span>' +
              '</div>' +
              '<div style="margin-top:6px;font-size:14px">' + escQA(p.category || "Quiz") + ' • Q ' + (p.current || 0) + '/' + (p.total || 0) + '</div>';
            wrap.append(card);
          });
        }

        var h2 = document.createElement("h2");
        h2.textContent = "📣 Live board taps";
        wrap.append(h2);
        var feed = (d && d.feed) || [];
        if (!feed.length) {
          var pf = document.createElement("p");
          pf.textContent = "No live answers yet. Be the first to tap the board!";
          wrap.append(pf);
        } else {
          feed.slice(0, 12).forEach(function(f){
            var card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML =
              '<div>' + lbAvatarHTML(f, 22) + ' <strong>' + escQA(f.name) + '</strong> ' + escQA(f.text || "") + '</div>' +
              '<div style="font-size:12px;opacity:.75;margin-top:2px">' + timeAgo(f.at || Date.now()) + '</div>';
            wrap.append(card);
          });
        }

        var h3 = document.createElement("h2");
        h3.textContent = "Top Today";
        wrap.append(h3);
        var td = (d && d.top_daily) || [];
        if (!td.length) {
          var ptd = document.createElement("p");
          ptd.textContent = "No scores yet today.";
          wrap.append(ptd);
        } else {
          td.forEach(function(s, i){ wrap.append(lbRowCard(s, i)); });
        }

        var h4 = document.createElement("h2");
        h4.textContent = "Top All-time";
        wrap.append(h4);
        var ta = (d && d.top_all) || [];
        if (!ta.length) {
          var pta = document.createElement("p");
          pta.textContent = "No scores yet.";
          wrap.append(pta);
        } else {
          ta.forEach(function(s, i){ wrap.append(lbRowCard(s, i)); });
        }
      }

      function loadLive(){
        if (document.visibilityState === "hidden") return;
        var heading = app.querySelector("h2");
        if (!heading || heading.textContent.indexOf("Leaderboard") < 0) return;
        api("/api/live").then(function(d){
          renderLive(d);
          var backBtn = document.querySelector("#lb-back-btn");
          if (!backBtn) {
            var b = btn("Go back", home, "main");
            b.id = "lb-back-btn";
          }
        }).catch(function(){
          wrap.replaceChildren();
          var p = document.createElement("p");
          p.textContent = "Live server unavailable. Try again when online.";
          wrap.append(p);
          if (!document.querySelector("#lb-back-btn")) {
            var b = btn("Go back", home, "main");
            b.id = "lb-back-btn";
          }
        });
      }

      loadLive();
      livePollTimer = setInterval(loadLive, 3500);
    } else {
      var h = document.createElement("h2");
      h.textContent = scope === "daily" ? "🏆 Today’s Leaderboard" : "🏆 All-time Leaderboard";
      wrap.append(h);
      api("/api/leaderboard?scope=" + scope).then(function(d){
        var list = (d && d.top) || [];
        if (!list.length) {
          var p = document.createElement("p");
          p.textContent = "No scores yet.";
          wrap.append(p);
        } else {
          list.forEach(function(s, i){ wrap.append(lbRowCard(s, i)); });
        }
        btn("Go back", home, "main");
      }).catch(function(){
        var p = document.createElement("p");
        p.textContent = "Server unavailable. Try again later.";
        wrap.append(p);
        btn("Go back", home, "main");
      });
    }
  };

  // Patch score submission to include avatar/level/streak
  try {
    var oldSubmitStr = 'body: JSON.stringify({ name: name, score: G.score, total: n, uid: profile.syncId })';
    var newSubmitStr = 'body: JSON.stringify({ name: name, score: G.score, total: n, uid: profile.syncId, avatar: profile.avatarPhoto || profile.avatar || "🎓", level: profile.level || 1, streak: profile.streak || 0 })';
    // Can't easily patch inside function source string at runtime; rely on server merge below + live ping
  } catch(e){}
})();


/* AI_CHAT_V12 */
var aiHistory = [];
var aiBusy = false;

function renderAiChat(){
  var wrap = document.getElementById("ai-chat-wrap");
  if(!wrap) return;
  wrap.replaceChildren();
  if(!aiHistory.length){
    var p = document.createElement("p");
    p.textContent = "No messages yet. Ask me anything — GK, homework, or about Smart GK!";
    wrap.append(p);
    return;
  }
  aiHistory.forEach(function(m){
    var d = document.createElement("div");
    d.className = "profile-card";
    d.style.marginTop = "8px";
    var who = m.role === "user" ? "🧑 You" : "🤖 Smart GK AI";
    var color = m.role === "user" ? "var(--pen)" : "var(--ok)";
    d.innerHTML = '<div style="font-size:12px;color:' + color + ';font-weight:700">' + who + '</div>' +
      '<div style="margin-top:4px;white-space:pre-wrap">' + escQA(m.text) + '</div>';
    wrap.append(d);
  });
  if(aiBusy){
    var t = document.createElement("div");
    t.className = "profile-card";
    t.style.marginTop = "8px";
    t.textContent = "🤖 Thinking...";
    wrap.append(t);
  }
}

function aiSend(text){
  if(!text || aiBusy) return;
  aiBusy = true;
  aiHistory.push({ role: "user", text: text });
  renderAiChat();
  var inp = document.getElementById("ai-input");
  if(inp) inp.value = "";

  var historyPayload = aiHistory.slice(0, -1).slice(-10);
  var ctrl = new AbortController();
  var tm = setTimeout(function(){ ctrl.abort(); }, 25000);

  fetch(API_BASE + "/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uid: (profile && profile.syncId) || "guest",
      message: text,
      history: historyPayload
    }),
    signal: ctrl.signal
  }).then(function(r){
    clearTimeout(tm);
    return r.json().then(function(d){ return { ok: r.ok, status: r.status, data: d }; });
  }).then(function(res){
    aiBusy = false;
    if(res.ok && res.data && res.data.reply){
      aiHistory.push({ role: "assistant", text: res.data.reply });
    } else {
      var em = (res.data && res.data.error) ? res.data.error : ("HTTP " + res.status);
      aiHistory.push({ role: "assistant", text: "AI error: " + em });
    }
    renderAiChat();
    var wrap = document.getElementById("ai-chat-wrap");
    if(wrap && wrap.lastElementChild) wrap.lastElementChild.scrollIntoView();
  }).catch(function(e){
    clearTimeout(tm);
    aiBusy = false;
    aiHistory.push({ role: "assistant", text: "AI error: " + (e.message || "network / offline") });
    renderAiChat();
  });
}

function aiChatScreen(){
  clear("🤖 Smart GK AI");
  add("p", "Ask anything — general knowledge, homework help, or about Smart GK and its creator.");

  var wrap = document.createElement("div");
  wrap.id = "ai-chat-wrap";
  app.append(wrap);

  var chips = ["Who created Smart GK?", "Tell me about the creator", "Ask me a GK question", "Explain photosynthesis"];
  var chipBar = document.createElement("div");
  chipBar.className = "small-actions";
  chipBar.style.flexWrap = "wrap";
  chips.forEach(function(c){
    var b = document.createElement("button");
    b.textContent = c;
    b.style.flex = "1 1 45%";
    b.onclick = function(){ aiSend(c); };
    chipBar.append(b);
  });
  app.append(chipBar);

  var inp = add("input");
  inp.id = "ai-input";
  inp.placeholder = "Type your question...";
  inp.addEventListener("keydown", function(e){
    if(e.key === "Enter"){ aiSend(inp.value.trim()); }
  });

  btn("Send", function(){ aiSend(inp.value.trim()); }, "main");
  btn("Clear chat", function(){ aiHistory = []; renderAiChat(); });
  btn("Go back", home, "main");

  renderAiChat();
}

home = function(){
  if (typeof stopMpPoll === "function") stopMpPoll();
  clear("Pick a quiz");
  if (typeof online !== "undefined" && online && typeof flushPendingScores === "function") flushPendingScores();
  if (typeof lastNotice !== "undefined" && lastNotice) { add("p", lastNotice); lastNotice = ""; }

  var pc = document.createElement("div");
  pc.className = "profile-card";
  var pct = Math.min(100, Math.round((((profile.xp || 0) % 100) / 100) * 100));
  var avHtml = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(26) : ((profile.avatar || "🎓"));
  pc.innerHTML = '<div class="profile-top"><span>' + avHtml + ' Lv ' + (profile.level || 1) + ' • ' + (profile.name ? escQA(profile.name) : "Guest Player") + '</span><span>🔥 ' + (profile.streak || 0) + ' • ' + (profile.xp || 0) + ' XP</span></div>' +
    '<div class="chart-track" style="margin-top:6px"><div class="chart-fill" style="width:' + pct + '%"></div></div>' +
    '<div style="margin-top:6px;font-size:13px;color:var(--pen);font-weight:600">👤 Tap to open Profile ›</div>';
  pc.onclick = editProfile;
  app.append(pc);

  btn("👤 Open my profile" + (profile.name ? " — " + profile.name : ""), editProfile);
  btn("🎮 Play with Friends (2-4 players)", multiplayerMenu, "main");
  btn("🤖 Ask Smart GK AI", aiChatScreen, "main");

  var sec = function(t) { add("p", t, "section-title"); };

  sec("Play");
  btn("Daily quiz", async function(){
    try{
      var d = await api("/api/daily");
      if(d.questions && d.questions.length){ start("Daily", d.questions); return; }
      throw new Error("empty");
    }catch(e){
      var s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-",""));
      var rnd = function(){ return (s = (s*16807)%2147483647)/2147483647; };
      start("Daily", mix(Object.values(bank).flat(), rnd).slice(0,5));
    }
  }, "main");

  btn("Mixed challenge", function(){
    var lists=[[],[],[]];
    for(var c in bank) pools(c).forEach(function(l,i){ lists[i].push(...l); });
    lists[1].push(...mine);
    chooseLevel("Mixed", lists, home, function(l,k){ start(k, fresh(k,l)); });
  }, "main");

  btn("Study and practise", studyMenu);
  btn("🏆 Leaderboard", function(){ leaderboardScreen("live"); }, "main");

  if(bookmarks.length) btn("⭐ Bookmarked questions (" + bookmarks.length + ")", bookmarksMenu);
  if(mistakes.length) btn("Retry my mistakes (" + mistakes.length + ")", function(){ start("Mistakes", mix(mistakes).slice(0,10), true); });

  sec("Notebooks");
  var totalNb = 0;
  for(var c2 in bank) totalNb += (notebooks[c2]||[]).length;
  btn("📘 Open notebooks (" + totalNb + " saved)", notebooksMenu);

  sec("Categories");
  var g = document.createElement("div");
  g.className = "grid2";
  app.append(g);
  for(var c3 in bank){
    var b = document.createElement("button");
    b.textContent = c3 + " (" + bank[c3].length + ")";
    b.onclick = (function(cat){
      return function(){ chooseLevel(cat, pools(cat), home, function(l,k){ start(k, fresh(k,l)); }); };
    })(c3);
    g.append(b);
  }

  sec("Online & settings");
  btn(online ? "Online: update questions" : "Offline: try update questions", async function(b){
    b.disabled = true;
    b.textContent = "Checking server...";
    var n = await pullRemoteQuestions();
    lastNotice = n > 0 ? ("Added " + n + " new questions.") : n === 0 ? "You are already up to date." : "Server unavailable. Using offline questions.";
    home();
  });
  btn("⚙️ Settings & tools", toolsMenu);

  var back = btn("Go back", function(){ document.getElementById("start").hidden = false; });
  back.classList.add("foot");
};

home();


/* AI_CHAT_UI_V17 */
(function(){
  var CSS = `
  body.ai-chat-mode { padding: 0 !important; overflow: hidden !important; background: var(--bg); }
  body.ai-chat-mode main { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 !important; height: 100dvh; height: 100vh; display: flex; flex-direction: column; background: var(--bg); border-radius: 0 !important; }
  body.ai-chat-mode main > h1 { display: none !important; }
  body.ai-chat-mode #app { flex: 1; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .ai-root { position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0; width: 100%; background: var(--bg); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; overflow: hidden; }
  .ai-root button { width: auto; margin-top: 0; font: inherit; }
  .ai-header { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 12px 10px; border-bottom: 2px solid #F2C14E; background: #132A63; color: #fff; flex-shrink: 0; }
  .ai-menu-btn { width: 40px !important; height: 40px !important; flex-shrink: 0; margin: 0 !important; padding: 0 !important; border-radius: 12px !important; border: 1.5px solid rgba(242,193,78,.75) !important; background: rgba(255,255,255,.1) !important; display: grid; place-items: center; cursor: pointer; }
  .ai-menu-bars { display: flex; flex-direction: column; gap: 4px; width: 18px; }
  .ai-menu-bars span { display: block; height: 2.5px; width: 100%; background: #F2C14E; border-radius: 3px; }
  .ai-mini-badge { width: 34px !important; height: 34px !important; flex-shrink: 0; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: 2px solid #F2C14E !important; background: #132A63 !important; display: grid; place-items: center; overflow: hidden; cursor: pointer; text-align: center !important; }
  .ai-title-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.18; }
  .ai-title { font-weight: 700; font-size: 16px; display: flex; align-items: center; gap: 6px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ai-dot { width: 8px; height: 8px; border-radius: 50%; background: #F2C14E; display: inline-block; box-shadow: 0 0 6px #F2C14E; flex-shrink: 0; }
  .ai-sub { font-size: 11px; color: rgba(255,255,255,.78); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ai-messages { flex: 1; overflow-y: auto; padding: 16px 14px 12px; display: flex; flex-direction: column; gap: 12px; -webkit-overflow-scrolling: touch; scroll-behavior: smooth; }
  .ai-welcome { margin: auto; text-align: center; max-width: 390px; padding: 16px 6px; }
  .ai-logo { width: 76px; height: 76px; border-radius: 50%; border: 4px solid #F2C14E; color: #F2C14E; background: #132A63; display: grid; place-items: center; margin: 0 auto 14px; box-shadow: 0 0 26px rgba(242,193,78,.35); overflow: hidden; cursor: pointer; }
  .ai-logo img, .ai-avatar img, .ai-mini-badge img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .ai-welcome h2 { margin: 0 0 6px; font: 700 22px/1.25 Georgia, serif; color: #132A63; }
  :root.dark .ai-welcome h2 { color: #F2C14E; }
  .ai-welcome p { margin: 0; font-size: 14px; opacity: .8; }
  .ai-suggest { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 18px; }
  .ai-suggest button { width: 100%; margin: 0; padding: 11px 10px; text-align: left; border-radius: 12px; border: 1px solid #F2C14E; background: var(--card); color: var(--ink); font-size: 13.5px; line-height: 1.25; cursor: pointer; font-weight: 500; }
  .ai-suggest button:active { transform: scale(.98); }
  .ai-customize { width: 100% !important; margin-top: 12px !important; padding: 10px !important; border-radius: 12px !important; border: 1px dashed #F2C14E !important; background: transparent !important; color: var(--pen) !important; font-weight: 600; cursor: pointer; text-align: center !important; }
  .ai-row { display: flex; gap: 8px; align-items: flex-end; max-width: 100%; }
  .ai-row.user { justify-content: flex-end; }
  .ai-row.ai { justify-content: flex-start; }
  .ai-avatar { width: 30px; height: 30px; border-radius: 50%; border: 2px solid #F2C14E; color: #F2C14E; background: #132A63; display: grid; place-items: center; flex-shrink: 0; box-shadow: 0 0 10px rgba(242,193,78,.25); overflow: hidden; }
  .ai-bubble { max-width: 82%; padding: 10px 14px; border-radius: 18px; font-size: 15.5px; line-height: 1.48; word-wrap: break-word; overflow-wrap: anywhere; }
  .ai-row.user .ai-bubble { background: #132A63; color: #fff; border: 1px solid #F2C14E; border-bottom-right-radius: 5px; white-space: pre-wrap; }
  .ai-row.ai .ai-bubble { background: var(--card); color: var(--ink); border: 1px solid var(--line); border-left: 3px solid #F2C14E; border-bottom-left-radius: 5px; }
  .ai-bubble p { margin: 0 0 6px; }
  .ai-bubble p:last-child { margin-bottom: 0; }
  .ai-bubble ul, .ai-bubble ol { margin: 4px 0 6px 20px; padding: 0; }
  .ai-bubble li { margin: 2px 0; }
  .ai-bubble code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .92em; background: rgba(127,127,127,.18); padding: 1px 5px; border-radius: 5px; }
  .ai-bubble pre { background: #0f1826; color: #e6eefb; padding: 10px 12px; border-radius: 10px; overflow-x: auto; margin: 6px 0; font-size: 13px; }
  .ai-bubble pre code { background: transparent; padding: 0; color: inherit; }
  .ai-msg-img { display: block; max-width: 220px; max-height: 240px; border-radius: 12px; margin-bottom: 6px; border: 1px solid rgba(242,193,78,.5); object-fit: cover; }
  .ai-copy { width: auto !important; margin: 6px 0 0 !important; padding: 0 !important; background: transparent !important; border: none !important; color: var(--pen); font-size: 12px !important; cursor: pointer; text-align: left; }
  .ai-typing { display: inline-flex; gap: 5px; align-items: center; padding: 4px 2px; min-height: 20px; }
  .ai-typing span { width: 7px; height: 7px; border-radius: 50%; background: #F2C14E; border: 1px solid #132A63; opacity: .45; animation: aiDot 1.1s infinite ease-in-out; }
  .ai-typing span:nth-child(2) { animation-delay: .15s; }
  .ai-typing span:nth-child(3) { animation-delay: .3s; }
  @keyframes aiDot { 0%, 80%, 100% { transform: scale(.7); opacity: .45; } 40% { transform: scale(1.1); opacity: 1; } }
  .ai-composer { flex-shrink: 0; padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); background: var(--bg); }
  .ai-img-preview { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; padding: 6px 8px; border: 1px solid #F2C14E; border-radius: 12px; background: var(--card); }
  .ai-img-preview img { width: 46px; height: 46px; border-radius: 8px; object-fit: cover; }
  .ai-img-preview span { flex: 1; font-size: 12px; opacity: .8; }
  .ai-img-remove { width: 28px !important; height: 28px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: 1px solid var(--line) !important; background: transparent !important; color: var(--no) !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .ai-input-wrap { display: flex; align-items: flex-end; gap: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 6px 6px 6px 8px; box-shadow: 0 2px 12px rgba(0,0,0,.07); }
  .ai-img-btn { width: 36px !important; height: 36px !important; flex-shrink: 0; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: 1px solid #F2C14E !important; background: rgba(242,193,78,.12) !important; color: #132A63 !important; font-size: 17px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  :root.dark .ai-img-btn { color: #F2C14E !important; }
  .ai-input { flex: 1; width: auto !important; margin: 0 !important; border: none !important; background: transparent !important; color: var(--ink) !important; padding: 8px 0 !important; font: inherit; font-size: 16px; resize: none; max-height: 110px; min-height: 22px; line-height: 1.35; outline: none; }
  .ai-send { width: 38px !important; height: 38px !important; flex-shrink: 0; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: 2px solid #F2C14E !important; background: #132A63 !important; color: #F2C14E !important; display: grid; place-items: center; font-size: 18px; font-weight: 700; cursor: pointer; text-align: center !important; }
  .ai-send:disabled { opacity: .35; cursor: default; }
  .ai-foot { text-align: center; font-size: 11px; opacity: .6; margin-top: 6px; }

  /* Drawer menu */
  .ai-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,.48); z-index: 60; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
  .ai-backdrop.open { opacity: 1; pointer-events: auto; }
  .ai-drawer { position: absolute; top: 0; left: 0; bottom: 0; width: min(84%, 320px); background: var(--card); color: var(--ink); z-index: 61; transform: translateX(-105%); transition: transform .22s ease; display: flex; flex-direction: column; box-shadow: 4px 0 24px rgba(0,0,0,.3); }
  .ai-drawer.open { transform: translateX(0); }
  .ai-drawer-head { background: #132A63; color: #fff; padding: calc(14px + env(safe-area-inset-top)) 14px 14px; border-bottom: 2px solid #F2C14E; flex-shrink: 0; }
  .ai-drawer-user { display: flex; align-items: center; gap: 10px; }
  .ai-drawer-av { width: 46px; height: 46px; border-radius: 50%; border: 2px solid #F2C14E; background: #132A63; display: grid; place-items: center; overflow: hidden; flex-shrink: 0; }
  .ai-drawer-av img { width: 100%; height: 100%; object-fit: cover; }
  .ai-drawer-name { font-weight: 700; font-size: 17px; line-height: 1.2; }
  .ai-drawer-by { font-size: 12px; color: rgba(255,255,255,.78); margin-top: 2px; }
  .ai-drawer-change { width: 100% !important; margin-top: 12px !important; padding: 9px 10px !important; border-radius: 10px !important; border: 1px solid #F2C14E !important; background: rgba(242,193,78,.15) !important; color: #F2C14E !important; font-weight: 700; font-size: 13.5px; cursor: pointer; text-align: center !important; }
  .ai-drawer-body { flex: 1; overflow-y: auto; padding: 12px 12px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; }
  .ai-drawer-section { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--pen); margin: 10px 4px 2px; opacity: .85; }
  .ai-drawer-btn { width: 100% !important; margin: 0 !important; padding: 12px 12px !important; border-radius: 12px !important; border: 1px solid var(--line) !important; background: var(--bg) !important; color: var(--ink) !important; text-align: left !important; font-size: 15px !important; font-weight: 500; display: flex; align-items: center; gap: 10px; cursor: pointer; }
  .ai-drawer-btn:active { transform: scale(.99); }
  .ai-drawer-btn.danger { color: var(--no) !important; border-color: rgba(179,38,30,.35) !important; }
  .ai-drawer-btn.highlight { background: #132A63 !important; color: #F2C14E !important; border-color: #F2C14E !important; font-weight: 700; text-align: center !important; justify-content: center; }

  /* Full sheet */
  .ai-sheet { position: absolute; inset: 0; z-index: 80; background: var(--bg); display: flex; flex-direction: column; }
  .ai-sheet-head { display: flex; align-items: center; gap: 8px; padding: calc(12px + env(safe-area-inset-top)) 14px 12px; background: #132A63; color: #fff; border-bottom: 2px solid #F2C14E; flex-shrink: 0; }
  .ai-sheet-title { flex: 1; font-weight: 700; font-size: 17px; }
  .ai-sheet-close { width: auto !important; margin: 0 !important; padding: 6px 11px !important; border-radius: 10px !important; border: 1px solid rgba(242,193,78,.6) !important; background: rgba(255,255,255,.12) !important; color: #F2C14E !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .ai-sheet-body { flex: 1; overflow-y: auto; padding: 12px 14px calc(20px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
  .ai-conv-item { display: flex; align-items: center; gap: 10px; padding: 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); cursor: pointer; }
  .ai-conv-item.active { border-color: #F2C14E; box-shadow: 0 0 0 1px #F2C14E inset; }
  .ai-conv-main { flex: 1; min-width: 0; }
  .ai-conv-title { font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ai-conv-meta { font-size: 12px; opacity: .65; margin-top: 2px; }
  .ai-conv-del { width: 34px !important; height: 34px !important; margin: 0 !important; padding: 0 !important; border-radius: 10px !important; border: 1px solid var(--line) !important; background: transparent !important; color: var(--no) !important; font-size: 15px !important; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .ai-avatar-preview { width: 88px; height: 88px; border-radius: 50%; border: 4px solid #F2C14E; background: #132A63; display: grid; place-items: center; margin: 4px auto 10px; overflow: hidden; }
  .ai-avatar-preview img { width: 100%; height: 100%; object-fit: cover; }
  .ai-upload-btn { width: 100% !important; margin: 8px 0 0 !important; padding: 12px !important; border-radius: 12px !important; border: 1px dashed #F2C14E !important; background: rgba(242,193,78,.12) !important; color: var(--ink) !important; font-weight: 700; text-align: center !important; cursor: pointer; }
  .ai-avatar-options { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .ai-av-opt { width: 48px !important; height: 48px !important; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: 2px solid var(--line) !important; background: #132A63 !important; color: #F2C14E !important; display: grid; place-items: center; font-size: 22px; cursor: pointer; text-align: center !important; }
  .ai-av-opt.gk { font: 700 17px Georgia, serif !important; }
  .ai-av-opt.sel { border-color: #F2C14E !important; box-shadow: 0 0 0 2px rgba(242,193,78,.35); }
  `;

  var st = document.getElementById("ai-chat-ui-style");
  if (!st) { st = document.createElement("style"); st.id = "ai-chat-ui-style"; document.head.appendChild(st); }
  st.textContent = CSS;

  if (typeof window.aiConversations === "undefined") window.aiConversations = [];
  if (typeof window.aiActiveConvId === "undefined") window.aiActiveConvId = null;
  if (typeof window.aiBusy === "undefined") window.aiBusy = false;

  var messagesEl = null, inputEl = null, sendBtnEl = null, pendingImage = null;
  var currentRoot = null, headerSubEl = null, headerBadgeEl = null;
  var drawerEl = null, backdropEl = null;

  function mdEscape(s){ return escQA(s); }

  function friendlyAiText(raw){
    var t = String(raw || "");
    if (/exceeded your current quota|aistudio\.google\.com|AI request failed \(gemini\//i.test(t)) {
      return "🤖 Smart GK AI was temporarily busy (free limit reached). Please try again now — I’m back online!";
    }
    return t;
  }

  function renderMarkdown(raw){
    var text = String(raw || "");
    var blocks = [];
    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function(_, lang, code){
      var idx = blocks.length;
      blocks.push({ lang: lang, code: code });
      return "\n%%CODEBLOCK" + idx + "%%\n";
    });
    text = mdEscape(text);
    text = text.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    text = text.replace(/^###\s+(.+)$/gm, "<strong>$1</strong>");
    text = text.replace(/^##\s+(.+)$/gm, "<strong>$1</strong>");

    var lines = text.split("\n");
    var html = "", inP = false, inUl = false, inOl = false;
    function closeP(){ if (inP) { html += "</p>"; inP = false; } }
    function closeLists(){
      closeP();
      if (inUl) { html += "</ul>"; inUl = false; }
      if (inOl) { html += "</ol>"; inOl = false; }
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var mc = line.match(/^\s*%%CODEBLOCK(\d+)%%\s*$/);
      if (mc) {
        closeLists();
        var b = blocks[Number(mc[1])];
        html += "<pre><code>" + mdEscape((b.code || "").replace(/\n$/, "")) + "</code></pre>";
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        closeP();
        if (!inUl) { if (inOl) { html += "</ol>"; inOl = false; } html += "<ul>"; inUl = true; }
        html += "<li>" + line.replace(/^\s*[-*]\s+/, "") + "</li>";
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        closeP();
        if (!inOl) { if (inUl) { html += "</ul>"; inUl = false; } html += "<ol>"; inOl = true; }
        html += "<li>" + line.replace(/^\s*\d+\.\s+/, "") + "</li>";
        continue;
      }
      if (line.trim() === "") { closeLists(); continue; }
      if (inUl || inOl) closeLists();
      if (!inP) { html += "<p>"; inP = true; } else { html += "<br>"; }
      html += line;
    }
    closeLists();
    if (!html.trim()) html = "<p>" + mdEscape(raw) + "</p>";
    return html;
  }

  function aiAvatarInner(size){
    var p = (typeof profile !== "undefined" && profile) ? profile : {};
    if (p.aiAvatarPhoto) {
      return '<img src="' + p.aiAvatarPhoto + '" alt="AI avatar">';
    }
    var em = p.aiAvatar || "GK";
    if (em === "GK") {
      return '<span style="font:700 ' + Math.max(9, Math.round(size * 0.34)) + 'px Georgia,serif;color:#F2C14E;line-height:1">GK</span>';
    }
    return '<span style="font-size:' + Math.round(size * 0.55) + 'px;line-height:1">' + escQA(em) + '</span>';
  }

  function scrollToBottom(){
    if (!messagesEl) return;
    requestAnimationFrame(function(){
      try { messagesEl.scrollTop = messagesEl.scrollHeight; } catch(e){}
    });
  }

  function removeWelcome(){
    if (!messagesEl) return;
    var w = messagesEl.querySelector(".ai-welcome");
    if (w) w.remove();
  }

  function showWelcome(){
    if (!messagesEl) return;
    messagesEl.replaceChildren();
    var w = document.createElement("div");
    w.className = "ai-welcome";
    w.innerHTML =
      '<div class="ai-logo" id="ai-welcome-logo" title="Tap to change AI picture">' + aiAvatarInner(76) + '</div>' +
      '<h2>Smart GK AI</h2>' +
      '<p>Ask me anything, or upload a photo of a question to solve.</p>' +
      '<div class="ai-suggest">' +
        '<button type="button" data-p="Tell me about the creator">Tell me about the creator</button>' +
        '<button type="button" data-p="Ask me a GK question">Ask me a GK question</button>' +
        '<button type="button" data-p="Explain photosynthesis">Explain photosynthesis</button>' +
        '<button type="button" data-p="Solve a math problem">Solve a math problem</button>' +
      '</div>' +
      '<button type="button" class="ai-customize" id="ai-welcome-customize">🎨 Customize AI picture</button>';
    w.querySelectorAll(".ai-suggest button").forEach(function(b){
      b.onclick = function(){ aiSendImpl(b.getAttribute("data-p"), null); };
    });
    var logo = w.querySelector("#ai-welcome-logo");
    if (logo) logo.onclick = function(){ aiOpenAvatarSheet(); };
    var cust = w.querySelector("#ai-welcome-customize");
    if (cust) cust.onclick = function(){ aiOpenAvatarSheet(); };
    messagesEl.appendChild(w);
  }

  function appendMessage(role, text, isTyping, imageSrc){
    removeWelcome();
    var row = document.createElement("div");
    row.className = "ai-row " + (role === "user" ? "user" : "ai");
    if (role === "user") {
      var b = document.createElement("div");
      b.className = "ai-bubble";
      if (imageSrc) {
        var img = document.createElement("img");
        img.className = "ai-msg-img";
        img.src = imageSrc;
        img.alt = "uploaded image";
        b.appendChild(img);
      }
      if (text) {
        var span = document.createElement("div");
        span.textContent = text;
        b.appendChild(span);
      }
      row.appendChild(b);
    } else {
      var cleanText = friendlyAiText(text);
      var av = document.createElement("div");
      av.className = "ai-avatar";
      av.innerHTML = aiAvatarInner(28);
      row.appendChild(av);
      var b2 = document.createElement("div");
      b2.className = "ai-bubble";
      if (isTyping) {
        b2.innerHTML = '<div class="ai-typing"><span></span><span></span><span></span></div>';
      } else {
        var content = document.createElement("div");
        content.innerHTML = (typeof window.renderMarkdown === 'function' ? window.renderMarkdown : renderMarkdown)(cleanText);
        b2.appendChild(content);
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "ai-copy";
        copyBtn.textContent = "Copy";
        copyBtn.onclick = function(){
          try {
            navigator.clipboard.writeText(cleanText);
            copyBtn.textContent = "Copied";
            setTimeout(function(){ copyBtn.textContent = "Copy"; }, 1500);
          } catch(e){ copyBtn.textContent = "Could not copy"; }
        };
        b2.appendChild(copyBtn);
      }
      row.appendChild(b2);
    }
    messagesEl.appendChild(row);
    scrollToBottom();
    return row;
  }

  function updateSendState(){
    if (!inputEl || !sendBtnEl) return;
    var hasText = inputEl.value.trim().length > 0;
    sendBtnEl.disabled = window.aiBusy || (!hasText && !pendingImage);
  }

  function renderPendingPreview(){
    var old = document.getElementById("ai-pending-preview");
    if (old) old.remove();
    if (!pendingImage) return;
    var composer = document.querySelector(".ai-composer");
    if (!composer) return;
    var prev = document.createElement("div");
    prev.id = "ai-pending-preview";
    prev.className = "ai-img-preview";
    prev.innerHTML = '<img src="' + pendingImage.full + '" alt="preview"><span>Image ready to send</span>';
    var rm = document.createElement("button");
    rm.type = "button";
    rm.className = "ai-img-remove";
    rm.textContent = "✕";
    rm.onclick = function(){ pendingImage = null; renderPendingPreview(); updateSendState(); };
    prev.appendChild(rm);
    composer.insertBefore(prev, composer.firstChild);
  }

  function compressImageFile(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          function make(maxSide, q){
            var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
            var cw = Math.max(1, Math.round(img.width * scale));
            var ch = Math.max(1, Math.round(img.height * scale));
            var c = document.createElement("canvas");
            c.width = cw; c.height = ch;
            c.getContext("2d").drawImage(img, 0, 0, cw, ch);
            return c.toDataURL("image/jpeg", q);
          }
          cb(null, { full: make(768, 0.72), thumb: make(96, 0.55) });
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Could not read image")); };
    reader.readAsDataURL(file);
  }

  function compressSquare(file, size, q, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var s = Math.min(img.width, img.height);
          var sx = (img.width - s) / 2;
          var sy = (img.height - s) / 2;
          var c = document.createElement("canvas");
          c.width = size; c.height = size;
          c.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, size, size);
          cb(null, c.toDataURL("image/jpeg", q));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Could not read image")); };
    reader.readAsDataURL(file);
  }

  function aiLoadConvs(){
    try {
      var list = load("aiConversations", []);
      window.aiConversations = Array.isArray(list) ? list : [];
    } catch(e){ window.aiConversations = []; }
    try {
      var act = load("aiActiveConvId", "");
      window.aiActiveConvId = (act && window.aiConversations.some(function(c){ return c.id === act; })) ? act : null;
    } catch(e){ window.aiActiveConvId = null; }
    try {
      var old = load("aiChatHistory", []);
      if (Array.isArray(old) && old.length && !window.aiConversations.length) {
        var firstU = null;
        for (var i = 0; i < old.length; i++) { if (old[i].role === "user" && old[i].text) { firstU = old[i]; break; } }
        var conv = { id: "c" + Date.now(), title: firstU ? String(firstU.text).slice(0, 40) : "Previous chat", createdAt: Date.now(), updatedAt: Date.now(), messages: old };
        window.aiConversations.push(conv);
        window.aiActiveConvId = conv.id;
        aiSaveConvs();
        save("aiChatHistory", []);
      }
    } catch(e){}
  }

  function aiSaveConvs(){
    try {
      var list = (window.aiConversations || []).slice(-50).map(function(c){
        return {
          id: c.id, title: c.title || "New chat",
          createdAt: c.createdAt || Date.now(), updatedAt: c.updatedAt || Date.now(),
          messages: (c.messages || []).slice(-60)
        };
      });
      save("aiConversations", list);
      save("aiActiveConvId", window.aiActiveConvId || "");
    } catch(e){}
  }

  function aiActiveConv(){
    if (!window.aiActiveConvId) return null;
    for (var i = 0; i < (window.aiConversations || []).length; i++) {
      if (window.aiConversations[i].id === window.aiActiveConvId) return window.aiConversations[i];
    }
    return null;
  }

  function aiNewConv(){
    var conv = {
      id: "c" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      title: "New chat", createdAt: Date.now(), updatedAt: Date.now(), messages: []
    };
    window.aiConversations.unshift(conv);
    window.aiActiveConvId = conv.id;
    aiSaveConvs();
    return conv;
  }

  function aiRenderConversation(){
    if (!messagesEl) return;
    messagesEl.replaceChildren();
    var conv = aiActiveConv();
    var msgs = conv ? (conv.messages || []) : [];
    if (!msgs.length) { showWelcome(); return; }
    msgs.forEach(function(m){
      appendMessage(m.role === "user" ? "user" : "ai", m.text || "", false, m.imageThumb || null);
    });
  }

  function refreshAllAvatars(){
    if (headerBadgeEl) headerBadgeEl.innerHTML = aiAvatarInner(26);
    if (drawerEl) {
      var dAv = drawerEl.querySelector(".ai-drawer-av");
      if (dAv) dAv.innerHTML = aiAvatarInner(42);
    }
    aiRenderConversation();
  }

  function closeSheets(){
    if (!currentRoot) return;
    currentRoot.querySelectorAll(".ai-sheet").forEach(function(s){ s.remove(); });
  }

  function aiOpenDrawer(){
    if (!currentRoot) return;
    if (drawerEl) { drawerEl.remove(); drawerEl = null; }
    if (backdropEl) { backdropEl.remove(); backdropEl = null; }
    closeSheets();
    if (drawerEl) drawerEl.remove();

    backdropEl = document.createElement("div");
    backdropEl.className = "ai-backdrop";
    backdropEl.onclick = function(){ aiCloseDrawer(); };
    currentRoot.appendChild(backdropEl);

    drawerEl = document.createElement("div");
    drawerEl.className = "ai-drawer";
    drawerEl.innerHTML =
      '<div class="ai-drawer-head">' +
        '<div class="ai-drawer-user">' +
          '<div class="ai-drawer-av">' + aiAvatarInner(42) + '</div>' +
          '<div>' +
            '<div class="ai-drawer-name">Smart GK AI</div>' +
            '<div class="ai-drawer-by">Smart GK Assistant</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="ai-drawer-change" id="dr-avatar-btn">🎨 Change AI picture</button>' +
      '</div>' +
      '<div class="ai-drawer-body" id="ai-drawer-body"></div>';
    currentRoot.appendChild(drawerEl);

    var body = drawerEl.querySelector("#ai-drawer-body");
    var conv = aiActiveConv();
    var hasMsgs = conv && conv.messages && conv.messages.length > 0;
    var convCount = (window.aiConversations || []).length;

    function addSection(title){
      var d = document.createElement("div");
      d.className = "ai-drawer-section";
      d.textContent = title;
      body.appendChild(d);
    }
    function addRow(icon, label, onclick, cls){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ai-drawer-btn" + (cls ? " " + cls : "");
      b.innerHTML = '<span>' + icon + '</span><span>' + label + '</span>';
      b.onclick = function(){ onclick(); };
      body.appendChild(b);
    }

    addSection("Chats");
    addRow("➕", "New Chat", function(){
      aiCloseDrawer();
      window.aiActiveConvId = null;
      aiSaveConvs();
      if (messagesEl) messagesEl.replaceChildren();
      showWelcome();
      updateSendState();
      if (inputEl) inputEl.focus();
    }, "highlight");

    addRow("🕘", "Chat History (" + convCount + ")", function(){
      aiCloseDrawer();
      aiOpenHistorySheet();
    });

    if (hasMsgs) {
      addRow("🗑", "Delete current chat", function(){
        aiCloseDrawer();
        if (!confirm("Delete this chat?")) return;
        var id = window.aiActiveConvId;
        window.aiConversations = (window.aiConversations || []).filter(function(x){ return x.id !== id; });
        window.aiActiveConvId = null;
        aiSaveConvs();
        if (messagesEl) messagesEl.replaceChildren();
        showWelcome();
      }, "danger");
    }

    addSection("Quick Prompts");
    [
      "Tell me about the creator",
      "Ask me a GK question",
      "Explain photosynthesis",
      "Solve a math problem"
    ].forEach(function(p){
      addRow("💬", p, function(){
        aiCloseDrawer();
        aiSendImpl(p, null);
      });
    });

    addSection("App Shortcuts");
    addRow("🏆", "Leaderboard", function(){ aiGoHome(); if (typeof leaderboardScreen === "function") leaderboardScreen("live"); });
    addRow("🎮", "Play with Friends", function(){ aiGoHome(); if (typeof multiplayerMenu === "function") multiplayerMenu(); });
    addRow("👤", "My Profile", function(){ aiGoHome(); if (typeof editProfile === "function") editProfile(); });
    addRow("⚙️", "Settings & tools", function(){ aiGoHome(); if (typeof toolsMenu === "function") toolsMenu(); });
    addRow("🏠", "Back to Home", function(){ aiGoHome(); }, "highlight");

    drawerEl.querySelector("#dr-avatar-btn").onclick = function(){
      aiOpenAvatarSheet();
    };

    requestAnimationFrame(function(){
      if (backdropEl) backdropEl.classList.add("open");
      if (drawerEl) drawerEl.classList.add("open");
    });
  }

  function aiCloseDrawer(){
    if (backdropEl) {
      backdropEl.classList.remove("open");
      var bd = backdropEl;
      setTimeout(function(){ if (bd && bd.parentNode) bd.remove(); }, 220);
      backdropEl = null;
    }
    if (drawerEl) {
      drawerEl.classList.remove("open");
      var dr = drawerEl;
      setTimeout(function(){ if (dr && dr.parentNode) dr.remove(); }, 220);
      drawerEl = null;
    }
  }

  function aiGoHome(){
    aiCloseDrawer();
    closeSheets();
    document.body.classList.remove("ai-chat-mode");
    currentRoot = null;
    if (typeof home === "function") home();
  }

  function aiOpenHistorySheet(){
    if (!currentRoot) return;
    closeSheets();
    aiCloseDrawer();
    var sheet = document.createElement("div");
    sheet.className = "ai-sheet";
    sheet.id = "ai-history-sheet";
    sheet.innerHTML =
      '<div class="ai-sheet-head">' +
        '<div class="ai-sheet-title">🕘 Chat History</div>' +
        '<button type="button" class="ai-sheet-close" id="ai-hist-close">Close</button>' +
      '</div>' +
      '<div class="ai-sheet-body" id="ai-hist-body"></div>';
    currentRoot.appendChild(sheet);
    sheet.querySelector("#ai-hist-close").onclick = function(){ sheet.remove(); };

    function renderList(){
      var body = sheet.querySelector("#ai-hist-body");
      body.replaceChildren();
      var list = (window.aiConversations || []).slice().sort(function(a, b){ return (b.updatedAt || 0) - (a.updatedAt || 0); });
      if (!list.length) {
        var p = document.createElement("p");
        p.textContent = "No saved chats yet. Start a conversation and it will appear here.";
        body.append(p);
        return;
      }
      list.forEach(function(c){
        var item = document.createElement("div");
        item.className = "ai-conv-item" + (c.id === window.aiActiveConvId ? " active" : "");
        var main = document.createElement("div");
        main.className = "ai-conv-main";
        var title = document.createElement("div");
        title.className = "ai-conv-title";
        title.textContent = c.title || "New chat";
        var meta = document.createElement("div");
        meta.className = "ai-conv-meta";
        var d = new Date(c.updatedAt || c.createdAt || Date.now());
        meta.textContent = d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " • " + ((c.messages || []).length) + " messages";
        main.append(title, meta);

        var del = document.createElement("button");
        del.type = "button";
        del.className = "ai-conv-del";
        del.title = "Delete chat";
        del.textContent = "🗑";
        del.onclick = function(ev){
          ev.stopPropagation();
          if (!confirm("Delete this chat?")) return;
          window.aiConversations = (window.aiConversations || []).filter(function(x){ return x.id !== c.id; });
          if (window.aiActiveConvId === c.id) {
            window.aiActiveConvId = null;
            aiRenderConversation();
          }
          aiSaveConvs();
          renderList();
        };

        item.onclick = function(){
          window.aiActiveConvId = c.id;
          aiSaveConvs();
          sheet.remove();
          aiRenderConversation();
        };
        item.append(main, del);
        body.append(item);
      });
    }
    renderList();
  }

  function aiOpenAvatarSheet(){
    if (!currentRoot) return;
    closeSheets();
    var sheet = document.createElement("div");
    sheet.className = "ai-sheet";
    sheet.id = "ai-avatar-sheet";
    sheet.innerHTML =
      '<div class="ai-sheet-head">' +
        '<div class="ai-sheet-title">🎨 AI Picture</div>' +
        '<button type="button" class="ai-sheet-close" id="ai-av-close">Close</button>' +
      '</div>' +
      '<div class="ai-sheet-body" id="ai-av-body"></div>';
    currentRoot.appendChild(sheet);
    sheet.querySelector("#ai-av-close").onclick = function(){ sheet.remove(); };

    function renderBody(){
      var body = sheet.querySelector("#ai-av-body");
      body.replaceChildren();
      var prev = document.createElement("div");
      prev.className = "ai-avatar-preview";
      prev.innerHTML = aiAvatarInner(84);
      body.append(prev);

      var note = document.createElement("p");
      note.style.margin = "0 0 6px";
      note.style.textAlign = "center";
      note.textContent = "Choose how Smart GK AI looks in the chat.";
      body.append(note);

      var file = document.createElement("input");
      file.type = "file";
      file.accept = "image/*";
      file.style.display = "none";
      file.onchange = function(){
        var f = file.files && file.files[0];
        if (!f) return;
        compressSquare(f, 180, 0.75, function(err, dataUrl){
          if (err || !dataUrl) { alert("Could not process image."); return; }
          if (typeof profile === "undefined" || !profile) window.profile = {};
          profile.aiAvatarPhoto = dataUrl;
          save("profile", profile);
          refreshAllAvatars();
          renderBody();
        });
        file.value = "";
      };
      var upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "ai-upload-btn";
      upBtn.textContent = "📷 Upload custom image";
      upBtn.onclick = function(){ file.click(); };
      body.append(file, upBtn);

      var gridTitle = document.createElement("p");
      gridTitle.textContent = "Or choose an icon:";
      gridTitle.style.margin = "12px 0 4px";
      body.append(gridTitle);

      var opts = ["GK", "🤖", "🧠", "✨", "🦉", "🎓", "📚", "⚡"];
      var grid = document.createElement("div");
      grid.className = "ai-avatar-options";
      opts.forEach(function(em){
        var b = document.createElement("button");
        b.type = "button";
        var curEm = (typeof profile !== "undefined" && profile) ? (profile.aiAvatar || "GK") : "GK";
        var curPhoto = (typeof profile !== "undefined" && profile) ? profile.aiAvatarPhoto : null;
        b.className = "ai-av-opt" + (em === "GK" ? " gk" : "") + ((!curPhoto && curEm === em) ? " sel" : "");
        b.textContent = em === "GK" ? "GK" : em;
        b.onclick = function(){
          if (typeof profile === "undefined" || !profile) window.profile = {};
          profile.aiAvatar = em;
          delete profile.aiAvatarPhoto;
          save("profile", profile);
          refreshAllAvatars();
          renderBody();
        };
        grid.append(b);
      });
      body.append(grid);

      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "ai-upload-btn";
      resetBtn.style.borderStyle = "solid";
      resetBtn.textContent = "♻️ Reset to default GK badge";
      resetBtn.onclick = function(){
        if (typeof profile === "undefined" || !profile) window.profile = {};
        delete profile.aiAvatarPhoto;
        profile.aiAvatar = "GK";
        save("profile", profile);
        refreshAllAvatars();
        renderBody();
      };
      body.append(resetBtn);
    }
    renderBody();
  }

  function aiSendImpl(text, imageObj){
    text = (text || "").trim();
    var img = imageObj || pendingImage || null;
    if ((!text && !img) || window.aiBusy) return;
    if (!Array.isArray(window.aiConversations)) window.aiConversations = [];

    var conv = aiActiveConv();
    if (!conv) conv = aiNewConv();
    var wasEmpty = (conv.messages || []).length === 0;

    window.aiBusy = true;
    updateSendState();

    var displayText = text || "Explain this image";
    var msg = { role: "user", text: displayText };
    if (img) msg.imageThumb = img.thumb || img.full;
    conv.messages.push(msg);
    if (wasEmpty) conv.title = text ? text.slice(0, 40) : "Image chat";
    conv.updatedAt = Date.now();
    aiSaveConvs();

    appendMessage("user", text, false, img ? img.full : null);
    pendingImage = null;
    renderPendingPreview();
    if (inputEl) { inputEl.value = ""; inputEl.style.height = "auto"; }
    updateSendState();

    var convId = conv.id;
    var typingRow = appendMessage("ai", "", true);
    var historyPayload = conv.messages.slice(0, -1).slice(-6).map(function(h){
      return { role: h.role === "assistant" ? "assistant" : "user", text: h.text || "" };
    });

    var ctrl = new AbortController();
    var tm = setTimeout(function(){ try { ctrl.abort("timeout"); } catch(e){} }, 35000);

    fetch(API_BASE + "/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: (typeof profile !== "undefined" && profile && profile.syncId) ? profile.syncId : "guest",
        message: text || "Describe this image and answer any question in it.",
        image: img ? img.full : undefined,
        history: historyPayload
      }),
      signal: ctrl.signal
    }).then(function(r){
      clearTimeout(tm);
      return r.json().then(function(d){ return { ok: r.ok, status: r.status, data: d }; });
    }).then(function(res){
      window.aiBusy = false;
      if (typingRow && typingRow.parentNode) typingRow.remove();
      var reply = "";
      if (res.ok && res.data && res.data.reply) reply = res.data.reply;
      else {
        var em = (res.data && res.data.error) ? res.data.error : ("HTTP " + res.status);
        if (/abort|timeout/i.test(em)) reply = "⏱ AI took too long to respond. Please try again.";
        else if (/quota|rate.?limit|exceeded|resource.?exhausted|high demand|UNAVAILABLE/i.test(em)) reply = "🤖 Smart GK AI is busy right now (free daily limit reached). Please try again in a little while.";
        else reply = "⚠️ " + em;
      }
      var c2 = null;
      for (var i = 0; i < window.aiConversations.length; i++) {
        if (window.aiConversations[i].id === convId) { c2 = window.aiConversations[i]; break; }
      }
      if (c2) { c2.messages.push({ role: "assistant", text: reply }); c2.updatedAt = Date.now(); aiSaveConvs(); }
      if (window.aiActiveConvId === convId) {
        appendMessage("ai", reply, false);
        updateSendState();
        if (inputEl) inputEl.focus();
      }
    }).catch(function(e){
      clearTimeout(tm);
      window.aiBusy = false;
      if (typingRow && typingRow.parentNode) typingRow.remove();
      var isAbort = e && (e.name === "AbortError" || /abort|timeout/i.test(e.message || ""));
      var msg2 = isAbort ? "⏱ AI took too long to respond. Check connection and try again." : "Couldn't reach AI (" + (e.message || "network error") + "). Check internet and try again.";
      var c2 = null;
      for (var i = 0; i < window.aiConversations.length; i++) {
        if (window.aiConversations[i].id === convId) { c2 = window.aiConversations[i]; break; }
      }
      if (c2) { c2.messages.push({ role: "assistant", text: msg2 }); c2.updatedAt = Date.now(); aiSaveConvs(); }
      if (window.aiActiveConvId === convId) {
        appendMessage("ai", msg2, false);
        updateSendState();
      }
    });
  }

  window.aiChatScreen = function(){
    if (typeof stopMpPoll === "function") stopMpPoll();
    if (typeof clear === "function") clear("Smart GK AI");
    clearInterval(timer);
    if (typeof livePollTimer !== "undefined" && livePollTimer) { clearInterval(livePollTimer); livePollTimer = null; }
    if (typeof mpPollTimer !== "undefined" && mpPollTimer) { clearInterval(mpPollTimer); mpPollTimer = null; }

    document.body.classList.add("ai-chat-mode");
    app.replaceChildren();
    pendingImage = null;
    aiLoadConvs();

    var root = document.createElement("div");
    root.id = "ai-chat-root";
    root.className = "ai-root";
    currentRoot = root;

    var header = document.createElement("div");
    header.className = "ai-header";

    var menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.id = "ai-menu-btn";
    menuBtn.className = "ai-menu-btn";
    menuBtn.title = "Menu";
    menuBtn.innerHTML = '<span class="ai-menu-bars"><span></span><span></span><span></span></span>';
    menuBtn.onclick = function(){ aiOpenDrawer(); };

    var badgeBtn = document.createElement("button");
    badgeBtn.type = "button";
    badgeBtn.id = "ai-avatar-btn";
    badgeBtn.className = "ai-mini-badge";
    badgeBtn.title = "Change AI picture";
    badgeBtn.innerHTML = aiAvatarInner(26);
    badgeBtn.onclick = function(){ aiOpenAvatarSheet(); };
    headerBadgeEl = badgeBtn;

    var titleWrap = document.createElement("div");
    titleWrap.className = "ai-title-wrap";
    titleWrap.innerHTML = '<div class="ai-title"><span class="ai-dot"></span>Smart GK AI</div><div class="ai-sub">Fast AI Assistant</div>';
    headerSubEl = titleWrap.querySelector(".ai-sub");

    header.append(menuBtn, badgeBtn, titleWrap);
    root.appendChild(header);

    messagesEl = document.createElement("div");
    messagesEl.id = "ai-messages";
    messagesEl.className = "ai-messages";
    root.appendChild(messagesEl);

    var composer = document.createElement("div");
    composer.className = "ai-composer";

    var wrap = document.createElement("div");
    wrap.className = "ai-input-wrap";

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";
    fileInput.onchange = function(){
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      compressImageFile(f, function(err, res){
        if (err || !res) { alert("Could not process image. Try a JPG/PNG."); return; }
        pendingImage = res;
        renderPendingPreview();
        updateSendState();
        fileInput.value = "";
      });
    };

    var imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "ai-img-btn";
    imgBtn.title = "Upload image";
    imgBtn.textContent = "📷";
    imgBtn.onclick = function(){ fileInput.click(); };

    inputEl = document.createElement("textarea");
    inputEl.id = "ai-input";
    inputEl.className = "ai-input";
    inputEl.rows = 1;
    inputEl.placeholder = "Message Smart GK AI...";
    inputEl.oninput = function(){
      inputEl.style.height = "auto";
      inputEl.style.height = Math.min(inputEl.scrollHeight, 110) + "px";
      updateSendState();
    };
    inputEl.addEventListener("keydown", function(e){
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        aiSendImpl(inputEl.value, null);
      }
    });

    sendBtnEl = document.createElement("button");
    sendBtnEl.id = "ai-send";
    sendBtnEl.type = "button";
    sendBtnEl.className = "ai-send";
    sendBtnEl.innerHTML = "↑";
    sendBtnEl.disabled = true;
    sendBtnEl.onclick = function(){ aiSendImpl(inputEl.value, null); };

    wrap.appendChild(fileInput);
    wrap.appendChild(imgBtn);
    wrap.appendChild(inputEl);
    wrap.appendChild(sendBtnEl);
    composer.appendChild(wrap);

    var foot = document.createElement("div");
    foot.className = "ai-foot";
    foot.textContent = "Smart GK AI can make mistakes. Check important info.";
    composer.appendChild(foot);

    root.appendChild(composer);
    app.appendChild(root);

    aiRenderConversation();
    updateSendState();
    scrollToBottom();
    setTimeout(function(){ try { inputEl.focus(); } catch(e){} }, 80);
  };

  window.aiSend = aiSendImpl;
  try { aiChatScreen = window.aiChatScreen; aiSend = window.aiSend; } catch(e){}

  // Hardware back button support in Capacitor
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && window.Capacitor.Plugins.App.addListener) {
      if (!window.__aiV17BackBound) {
        window.__aiV17BackBound = true;
        window.Capacitor.Plugins.App.addListener("backButton", function(){
          if (!document.body.classList.contains("ai-chat-mode")) return;
          var sheets = document.querySelectorAll(".ai-sheet");
          if (sheets && sheets.length) {
            sheets[sheets.length - 1].remove();
            return;
          }
          if (drawerEl) { aiCloseDrawer(); return; }
          aiGoHome();
        });
      }
    }
  } catch(e){}

  if (typeof home === "function") {
    var prevHome = home;
    home = function(){
      document.body.classList.remove("ai-chat-mode");
      currentRoot = null;
      aiCloseDrawer();
      var r = prevHome.apply(this, arguments);
      try {
        var btns = app.querySelectorAll("button");
        btns.forEach(function(b){
          if (b.textContent && /Ask Smart GK AI|🤖|✨ Ask Smart GK AI/.test(b.textContent)) {
            b.textContent = "✨ Ask Smart GK AI";
            b.onclick = function(){ window.aiChatScreen(); };
          }
        });
      } catch(e){}
      return r;
    };
  }

  try { if (typeof home === "function") home(); } catch(e){}
})();


/* CLEAN_HOME_V18 */
(function(){
  var CSS = `
  .home-topbar { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: #132A63; color: #fff; border: 2px solid #F2C14E; border-radius: 14px; margin-bottom: 10px; box-shadow: 0 4px 16px rgba(19,42,99,.18); }
  .home-menu-btn { width: 42px !important; height: 42px !important; flex-shrink: 0; margin: 0 !important; padding: 0 !important; border-radius: 12px !important; border: 1.5px solid rgba(242,193,78,.8) !important; background: rgba(255,255,255,.1) !important; display: grid; place-items: center; cursor: pointer; }
  .home-menu-bars { display: flex; flex-direction: column; gap: 4px; width: 19px; }
  .home-menu-bars span { display: block; height: 2.5px; width: 100%; background: #F2C14E; border-radius: 3px; }
  .home-top-av { width: 38px !important; height: 38px !important; flex-shrink: 0; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: 2px solid #F2C14E !important; background: #132A63 !important; display: grid; place-items: center; overflow: hidden; cursor: pointer; text-align: center !important; }
  .home-top-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .home-top-titles { flex: 1; min-width: 0; line-height: 1.2; }
  .home-top-title { font-weight: 700; font-size: 17px; color: #fff; }
  .home-top-sub { font-size: 11.5px; color: rgba(255,255,255,.8); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .home-quick-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
  .home-quick-row button { margin-top: 0; text-align: center; padding: 12px 8px; font-weight: 600; }

  .home-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.48); z-index: 200; opacity: 0; pointer-events: none; transition: opacity .2s ease; }
  .home-backdrop.open { opacity: 1; pointer-events: auto; }
  .home-drawer { position: fixed; top: 0; left: 0; bottom: 0; width: min(84%, 320px); background: var(--card); color: var(--ink); z-index: 201; transform: translateX(-105%); transition: transform .22s ease; display: flex; flex-direction: column; box-shadow: 4px 0 24px rgba(0,0,0,.3); }
  .home-drawer.open { transform: translateX(0); }
  .home-drawer-head { background: #132A63; color: #fff; padding: calc(14px + env(safe-area-inset-top)) 14px 14px; border-bottom: 2px solid #F2C14E; flex-shrink: 0; }
  .home-drawer-user { display: flex; align-items: center; gap: 10px; }
  .home-drawer-av { width: 46px; height: 46px; border-radius: 50%; border: 2px solid #F2C14E; background: #132A63; display: grid; place-items: center; overflow: hidden; flex-shrink: 0; }
  .home-drawer-av img { width: 100%; height: 100%; object-fit: cover; }
  .home-drawer-name { font-weight: 700; font-size: 16px; line-height: 1.2; }
  .home-drawer-sub { font-size: 12px; color: rgba(255,255,255,.8); margin-top: 2px; }
  .home-drawer-body { flex: 1; overflow-y: auto; padding: 12px 12px calc(18px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 7px; }
  .home-drawer-sec { font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--pen); margin: 10px 4px 2px; opacity: .85; }
  .home-drawer-btn { width: 100% !important; margin: 0 !important; padding: 12px 12px !important; border-radius: 12px !important; border: 1px solid var(--line) !important; background: var(--bg) !important; color: var(--ink) !important; text-align: left !important; font-size: 15px !important; font-weight: 500; display: flex; align-items: center; gap: 10px; cursor: pointer; }
  .home-drawer-btn.danger { color: var(--no) !important; border-color: rgba(179,38,30,.35) !important; }
  `;

  var st = document.getElementById("home-ui-style");
  if (!st) { st = document.createElement("style"); st.id = "home-ui-style"; document.head.appendChild(st); }
  st.textContent = CSS;

  var homeDrawerEl = null, homeBackdropEl = null;

  function homeAvatarInner(size){
    if (typeof avatarDisplayHTML === "function") return avatarDisplayHTML(size);
    var p = (typeof profile !== "undefined" && profile) ? profile : {};
    if (p.avatarPhoto) return '<img src="' + p.avatarPhoto + '" style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;object-fit:cover">';
    return '<span style="font-size:' + Math.round(size*0.7) + 'px">' + escQA(p.avatar || "🎓") + '</span>';
  }

  window.homeMenuClose = function(){
    if (homeBackdropEl) {
      homeBackdropEl.classList.remove("open");
      var b = homeBackdropEl;
      setTimeout(function(){ if (b && b.parentNode) b.remove(); }, 220);
      homeBackdropEl = null;
    }
    if (homeDrawerEl) {
      homeDrawerEl.classList.remove("open");
      var d = homeDrawerEl;
      setTimeout(function(){ if (d && d.parentNode) d.remove(); }, 220);
      homeDrawerEl = null;
    }
  };

  window.homeMenuOpen = function(){
    window.homeMenuClose();
    var p = (typeof profile !== "undefined" && profile) ? profile : {};
    homeBackdropEl = document.createElement("div");
    homeBackdropEl.className = "home-backdrop";
    homeBackdropEl.onclick = function(){ window.homeMenuClose(); };
    document.body.appendChild(homeBackdropEl);

    homeDrawerEl = document.createElement("div");
    homeDrawerEl.className = "home-drawer";
    homeDrawerEl.innerHTML =
      '<div class="home-drawer-head">' +
        '<div class="home-drawer-user">' +
          '<div class="home-drawer-av">' + homeAvatarInner(42) + '</div>' +
          '<div>' +
            '<div class="home-drawer-name">' + escQA(p.name || "Guest Player") + '</div>' +
            '<div class="home-drawer-sub">Level ' + (p.level || 1) + ' • 🔥 ' + (p.streak || 0) + ' • ' + (p.xp || 0) + ' XP</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="home-drawer-body" id="home-drawer-body"></div>';
    document.body.appendChild(homeDrawerEl);

    var body = homeDrawerEl.querySelector("#home-drawer-body");
    function sec(t){ var d = document.createElement("div"); d.className = "home-drawer-sec"; d.textContent = t; body.appendChild(d); }
    function row(icon, label, fn, cls){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "home-drawer-btn" + (cls ? " " + cls : "");
      b.innerHTML = '<span>' + icon + '</span><span>' + label + '</span>';
      b.onclick = function(){ window.homeMenuClose(); fn(); };
      body.appendChild(b);
    }

    sec("Learning");
    row("📖", "Study & Practise", function(){ if (typeof studyMenu === "function") studyMenu(); });
    var nbCount = 0;
    try { for (var c in (notebooks || {})) nbCount += (notebooks[c] || []).length; } catch(e){}
    row("📘", "Notebooks (" + nbCount + " saved)", function(){ if (typeof notebooksMenu === "function") notebooksMenu(); });
    if (typeof bookmarks !== "undefined" && bookmarks.length) {
      row("⭐", "Bookmarked (" + bookmarks.length + ")", function(){ if (typeof bookmarksMenu === "function") bookmarksMenu(); });
    }
    if (typeof mistakes !== "undefined" && mistakes.length) {
      row("🔁", "Retry My Mistakes (" + mistakes.length + ")", function(){
        if (typeof start === "function" && typeof mix === "function") start("Mistakes", mix(mistakes).slice(0, 10), true);
      });
    }

    sec("Account & Online");
    row("👤", "My Profile & Picture", function(){ if (typeof editProfile === "function") editProfile(); });
    row("☁️", "Cloud Backup / Restore", function(){ if (typeof cloudSyncMenu === "function") cloudSyncMenu(); });
    row("🔄", (typeof online !== "undefined" && online) ? "Online: Update Questions" : "Offline: Try Update Questions", async function(){
      if (typeof pullRemoteQuestions === "function") {
        var n = await pullRemoteQuestions();
        if (typeof toast === "function") toast(n > 0 ? ("Added " + n + " new questions") : (n === 0 ? "Already up to date" : "Server unavailable"));
        if (typeof home === "function") home();
      }
    });
    row("📲", "Share Smart GK with Friends", function(){ if (typeof shareAppScreen === "function") shareAppScreen(); });
    row("⚙️", "Settings & Tools", function(){ if (typeof toolsMenu === "function") toolsMenu(); });

    sec("Navigation");
    row("🏠", "Back to Start Screen", function(){
      var s = document.getElementById("start");
      if (s) s.hidden = false;
    }, "danger");

    requestAnimationFrame(function(){
      if (homeBackdropEl) homeBackdropEl.classList.add("open");
      if (homeDrawerEl) homeDrawerEl.classList.add("open");
    });
  };

  home = function(){
    try { if (typeof stopMpPoll === "function") stopMpPoll(); } catch(e){}
    clearInterval(timer);
    if (typeof livePollTimer !== "undefined" && livePollTimer) { clearInterval(livePollTimer); livePollTimer = null; }
    if (typeof mpPollTimer !== "undefined" && mpPollTimer) { clearInterval(mpPollTimer); mpPollTimer = null; }
    document.body.classList.remove("ai-chat-mode");
    window.homeMenuClose();
    app.replaceChildren();

    if (typeof online !== "undefined" && online && typeof flushPendingScores === "function") flushPendingScores();

    // Top bar with three-lines menu
    var top = document.createElement("div");
    top.className = "home-topbar";
    top.innerHTML =
      '<button type="button" class="home-menu-btn" id="home-menu-btn" title="Menu"><span class="home-menu-bars"><span></span><span></span><span></span></span></button>' +
      '<button type="button" class="home-top-av" id="home-top-av" title="Profile">' + homeAvatarInner(34) + '</button>' +
      '<div class="home-top-titles">' +
        '<div class="home-top-title">Smart GK</div>' +
        '<div class="home-top-sub">Quiz • Multiplayer • AI Assistant</div>' +
      '</div>';
    top.querySelector("#home-menu-btn").onclick = function(){ window.homeMenuOpen(); };
    top.querySelector("#home-top-av").onclick = function(){ if (typeof editProfile === "function") editProfile(); };
    app.appendChild(top);

    if (typeof lastNotice !== "undefined" && lastNotice) {
      var nEl = document.createElement("p");
      nEl.textContent = lastNotice;
      lastNotice = "";
      app.appendChild(nEl);
    }

    // Compact profile bar
    var pc = document.createElement("div");
    pc.className = "profile-card";
    var pct = Math.min(100, Math.round((((profile && profile.xp) || 0) % 100) / 100 * 100));
    pc.innerHTML =
      '<div class="profile-top">' +
        '<span>' + homeAvatarInner(28) + ' <strong>Lv ' + ((profile && profile.level) || 1) + '</strong> • ' + escQA((profile && profile.name) || "Guest Player") + '</span>' +
        '<span>🔥 ' + ((profile && profile.streak) || 0) + ' • ' + ((profile && profile.xp) || 0) + ' XP</span>' +
      '</div>' +
      '<div class="chart-track" style="margin-top:6px"><div class="chart-fill" style="width:' + pct + '%"></div></div>';
    pc.onclick = function(){ if (typeof editProfile === "function") editProfile(); };
    app.appendChild(pc);

    // PRIMARY IMPORTANT BUTTONS
    btn("▶️ Daily Quiz", async function(){
      try {
        var d = await api("/api/daily");
        if (d.questions && d.questions.length) { start("Daily", d.questions); return; }
        throw new Error("empty");
      } catch(e) {
        var s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-", ""));
        var rnd = function(){ return (s = (s * 16807) % 2147483647) / 2147483647; };
        start("Daily", mix(Object.values(bank).flat(), rnd).slice(0, 5));
      }
    }, "main");

    btn("🎮 Play with Friends (2-4 players)", function(){
      if (typeof multiplayerMenu === "function") multiplayerMenu();
    }, "main");

    btn("✨ Ask Smart GK AI", function(){
      if (typeof window.aiChatScreen === "function") window.aiChatScreen();
    }, "main");

    // CATEGORIES (2x2 grid)
    var secTitle = function(t){
      var p = document.createElement("p");
      p.className = "section-title";
      p.textContent = t;
      app.appendChild(p);
    };
    secTitle("Categories");
    var g = document.createElement("div");
    g.className = "grid2";
    for (var c in bank) {
      (function(cat){
        var b = document.createElement("button");
        b.textContent = cat + " (" + bank[cat].length + ")";
        b.onclick = function(){
          chooseLevel(cat, pools(cat), home, function(l, k){ start(k, fresh(k, l)); });
        };
        g.appendChild(b);
      })(c);
    }
    app.appendChild(g);

    // QUICK ROW: Leaderboard + Mixed
    secTitle("Quick");
    var qr = document.createElement("div");
    qr.className = "home-quick-row";
    var qb1 = document.createElement("button");
    qb1.textContent = "🏆 Leaderboard";
    qb1.onclick = function(){ if (typeof leaderboardScreen === "function") leaderboardScreen("live"); };
    var qb2 = document.createElement("button");
    qb2.textContent = "🎯 Mixed Challenge";
    qb2.onclick = function(){
      var lists = [[], [], []];
      for (var cc in bank) pools(cc).forEach(function(l, i){ lists[i].push.apply(lists[i], l); });
      if (typeof mine !== "undefined") lists[1].push.apply(lists[1], mine);
      chooseLevel("Mixed", lists, home, function(l, k){ start(k, fresh(k, l)); });
    };
    qr.appendChild(qb1);
    qr.appendChild(qb2);
    app.appendChild(qr);

    // Footer back to start
    var back = btn("Go back to Start", function(){
      var s = document.getElementById("start");
      if (s) s.hidden = false;
    });
    back.classList.add("foot");
  };

  // Wrap AI screen to ensure Home drawer closes when opening AI
  if (typeof window.aiChatScreen === "function" && !window.aiChatScreen.__v18Wrapped) {
    var origAi = window.aiChatScreen;
    window.aiChatScreen = function(){
      window.homeMenuClose();
      return origAi.apply(this, arguments);
    };
    window.aiChatScreen.__v18Wrapped = true;
    try { aiChatScreen = window.aiChatScreen; } catch(e){}
  }

  // Hardware back button for Home drawer
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && window.Capacitor.Plugins.App.addListener) {
      if (!window.__homeV18BackBound) {
        window.__homeV18BackBound = true;
        window.Capacitor.Plugins.App.addListener("backButton", function(){
          if (document.body.classList.contains("ai-chat-mode")) return;
          if (homeDrawerEl) { window.homeMenuClose(); return; }
        });
      }
    }
  } catch(e){}

  home();
})();


/* NO_START_SHARE_V19 */
(function(){
  if (!document.getElementById("no-start-share-style")) {
    var st = document.createElement("style");
    st.id = "no-start-share-style";
    st.textContent = "#start-share-btn { display: none !important; }";
    document.head.appendChild(st);
  }
  function removeStartShare(){
    var sb = document.getElementById("start-share-btn");
    if (sb) sb.remove();
    var startEl = document.getElementById("start");
    if (startEl) {
      startEl.querySelectorAll("button").forEach(function(b){
        if (b.id !== "go" && b.textContent && /Share app with friends/i.test(b.textContent)) b.remove();
      });
    }
  }
  removeStartShare();
  document.addEventListener("DOMContentLoaded", removeStartShare);
  setTimeout(removeStartShare, 300);
  setTimeout(removeStartShare, 1200);
})();


/* ROBOT_MODE_V20 */
(function(){
  var ROBOT_CSS = `
  body.robot-mode { padding: 0 !important; overflow: hidden !important; background: var(--bg); }
  body.robot-mode main { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 !important; height: 100dvh; height: 100vh; display: flex; flex-direction: column; background: var(--bg); border-radius: 0 !important; }
  body.robot-mode main > h1 { display: none !important; }
  body.robot-mode #app { flex: 1; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .rb-root { position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0; width: 100%; background: var(--bg); color: var(--ink); font: 16px/1.45 system-ui, sans-serif; overflow: hidden; }
  .rb-root button { width: auto; margin-top: 0; font: inherit; }
  .rb-topbar { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 12px 10px; background: #132A63; color: #fff; border-bottom: 2px solid #F2C14E; flex-shrink: 0; }
  .rb-back { width: auto !important; margin: 0 !important; padding: 7px 11px !important; border-radius: 10px !important; background: rgba(255,255,255,.12) !important; border: 1px solid rgba(242,193,78,.65) !important; color: #F2C14E !important; font-size: 13px !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .rb-top-title { flex: 1; font-weight: 700; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rb-top-pill { background: #F2C14E; color: #132A63; font-weight: 800; font-size: 12px; padding: 5px 9px; border-radius: 999px; flex-shrink: 0; }
  .rb-scroll { flex: 1; overflow-y: auto; padding: 14px 14px calc(20px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; -webkit-overflow-scrolling: touch; }
  .rb-hero { background: linear-gradient(145deg, #132A63, #1c3d8a); color: #fff; border: 2px solid #F2C14E; border-radius: 16px; padding: 16px 14px; text-align: center; box-shadow: 0 6px 20px rgba(19,42,99,.25); }
  .rb-hero-row { display: flex; align-items: center; justify-content: center; gap: 14px; }
  .rb-hero-side { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 70px; }
  .rb-av-wrap { width: 52px; height: 52px; border-radius: 50%; border: 2.5px solid #F2C14E; background: #132A63; display: grid; place-items: center; overflow: hidden; }
  .rb-av-wrap img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
  .rb-hero-vs { width: 44px; height: 44px; border-radius: 50%; background: #F2C14E; color: #132A63; font: 900 16px/1 system-ui, sans-serif; display: grid; place-items: center; box-shadow: 0 0 16px rgba(242,193,78,.55); animation: rbVsPulse 1.8s ease-in-out infinite; }
  @keyframes rbVsPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
  .rb-small-label { font-size: 11.5px; color: rgba(255,255,255,.85); font-weight: 600; }
  .rb-level-title { margin-top: 10px; font: 700 20px/1.2 Georgia, serif; color: #F2C14E; }
  .rb-progress-track { height: 9px; border-radius: 999px; background: rgba(255,255,255,.2); overflow: hidden; margin: 8px auto 6px; max-width: 320px; }
  .rb-progress-fill { height: 100%; background: #F2C14E; border-radius: 999px; transition: width .4s ease; }
  .rb-hero-note { font-size: 12.5px; color: rgba(255,255,255,.88); }
  .rb-stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .rb-stat { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 10px 8px; text-align: center; }
  .rb-stat-num { font: 800 20px/1.1 Georgia, serif; color: var(--pen); }
  .rb-stat-lbl { font-size: 11px; opacity: .7; margin-top: 2px; text-transform: uppercase; letter-spacing: .05em; }
  .rb-sec-title { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--pen); margin: 6px 2px 0; }
  .rb-cat-row { display: flex; flex-wrap: wrap; gap: 7px; }
  .rb-cat-btn { padding: 8px 12px !important; border-radius: 999px !important; border: 1.5px solid var(--line) !important; background: var(--card) !important; color: var(--ink) !important; font-size: 13.5px !important; font-weight: 600; cursor: pointer; text-align: center !important; }
  .rb-cat-btn.active { background: #132A63 !important; color: #F2C14E !important; border-color: #F2C14E !important; }
  .rb-start-btn { width: 100% !important; margin-top: 6px !important; padding: 16px 14px !important; border-radius: 14px !important; border: 2px solid #F2C14E !important; background: #132A63 !important; color: #F2C14E !important; font-size: 18px !important; font-weight: 800; text-align: center !important; cursor: pointer; box-shadow: 0 4px 16px rgba(19,42,99,.22); }
  .rb-start-btn:active { transform: scale(.99); }
  .rb-start-sub { font-size: 13px; font-weight: 600; opacity: .85; }
  .rb-note { font-size: 12.5px; opacity: .72; line-height: 1.4; margin: 4px 2px 0; }
  .rb-vs-board { display: flex; align-items: stretch; gap: 8px; }
  .rb-player { flex: 1; background: var(--card); border: 1.5px solid var(--line); border-radius: 14px; padding: 8px 6px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .rb-player.me { border-color: var(--pen); }
  .rb-player.bot { border-color: #F2C14E; }
  .rb-pname { font-size: 12px; font-weight: 700; }
  .rb-pscore { font: 800 22px/1.1 Georgia, serif; color: var(--pen); }
  .rb-player.bot .rb-pscore { color: #132A63; }
  :root.dark .rb-player.bot .rb-pscore { color: #F2C14E; }
  .rb-vs { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 58px; }
  .rb-vs span:first-child { width: 42px; height: 42px; border-radius: 50%; background: #132A63; color: #F2C14E; border: 2px solid #F2C14E; font: 900 14px/1 system-ui, sans-serif; display: grid; place-items: center; }
  .rb-round { font-size: 11px; font-weight: 700; margin-top: 4px; opacity: .8; white-space: nowrap; }
  .rb-timer-row { display: flex; align-items: center; gap: 8px; }
  .rb-timer-track { flex: 1; height: 9px; border-radius: 999px; background: var(--line); overflow: hidden; }
  .rb-timer-fill { height: 100%; width: 100%; background: #F2C14E; border-radius: 999px; transition: width .12s linear; }
  .rb-time-text { font-weight: 800; font-size: 14px; min-width: 36px; text-align: right; color: var(--pen); }
  .rb-qcard { background: var(--card); border: 1px solid var(--line); border-left: 4px solid #F2C14E; border-radius: 14px; padding: 14px; box-shadow: 0 2px 10px rgba(0,0,0,.05); }
  .rb-cat-tag { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: var(--pen); opacity: .85; margin-bottom: 6px; }
  .rb-question { font: 700 19px/1.35 Georgia, serif; color: var(--pen); }
  .rb-bot-status { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--card); font-size: 13.5px; font-weight: 600; }
  .rb-bot-status.thinking { border-color: #F2C14E; }
  .rb-bot-status.correct { border-color: var(--ok); color: var(--ok); background: rgba(23,115,74,.08); }
  .rb-bot-status.wrong { border-color: var(--no); color: var(--no); background: rgba(179,38,30,.08); }
  .rb-bot-mini { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #F2C14E; background: #132A63; display: inline-grid; place-items: center; font-size: 14px; flex-shrink: 0; }
  .rb-dots i { font-style: normal; animation: rbDots 1.2s infinite; display: inline-block; }
  .rb-dots i:nth-child(2) { animation-delay: .2s; }
  .rb-dots i:nth-child(3) { animation-delay: .4s; }
  @keyframes rbDots { 0%, 60%, 100% { opacity: .25; } 30% { opacity: 1; } }
  .rb-options { display: flex; flex-direction: column; gap: 8px; }
  .rb-opt { width: 100% !important; margin: 0 !important; padding: 13px 14px !important; border-radius: 12px !important; border: 1.5px solid var(--line) !important; background: var(--card) !important; color: var(--ink) !important; text-align: left !important; font-size: 15.5px !important; font-weight: 500; cursor: pointer; line-height: 1.35; }
  .rb-opt:disabled { cursor: default; opacity: .92; }
  .rb-opt.correct { border: 2.5px solid var(--ok) !important; background: rgba(23,115,74,.12) !important; color: var(--ok) !important; font-weight: 700; }
  .rb-opt.wrong { border: 2.5px solid var(--no) !important; background: rgba(179,38,30,.1) !important; color: var(--no) !important; }
  .rb-banner { padding: 11px 13px; border-radius: 12px; font-weight: 700; font-size: 14.5px; text-align: center; }
  .rb-banner.ok { background: rgba(23,115,74,.12); border: 1.5px solid var(--ok); color: var(--ok); }
  .rb-banner.no { background: rgba(179,38,30,.1); border: 1.5px solid var(--no); color: var(--no); }
  .rb-next-btn { width: 100% !important; margin-top: 4px !important; padding: 14px !important; border-radius: 12px !important; border: 2px solid #F2C14E !important; background: #132A63 !important; color: #F2C14E !important; font-weight: 800; font-size: 16px !important; text-align: center !important; cursor: pointer; }
  .rb-end-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 24px 18px calc(24px + env(safe-area-inset-bottom)); gap: 6px; }
  .rb-end-emoji { font-size: 64px; line-height: 1.1; animation: rbBounce .7s ease both; }
  @keyframes rbBounce { 0% { transform: scale(.5); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
  .rb-end-title { font: 700 25px/1.25 Georgia, serif; color: var(--pen); }
  .rb-end-sub { font-size: 14px; opacity: .82; max-width: 320px; }
  .rb-end-score { margin-top: 10px; display: flex; align-items: center; gap: 10px; background: var(--card); border: 1.5px solid #F2C14E; border-radius: 14px; padding: 12px 18px; font-weight: 800; font-size: 18px; }
  .rb-end-me { color: var(--pen); }
  .rb-end-bot { color: #132A63; }
  :root.dark .rb-end-bot { color: #F2C14E; }
  .rb-end-xp { margin-top: 6px; font-weight: 800; color: var(--ok); font-size: 15px; }
  .rb-end-btn { width: min(320px, 100%) !important; margin-top: 8px !important; padding: 13px 14px !important; border-radius: 12px !important; border: 1.5px solid var(--line) !important; background: var(--card) !important; color: var(--ink) !important; font-weight: 700; font-size: 15px !important; text-align: center !important; cursor: pointer; }
  .rb-end-btn.main { background: #132A63 !important; color: #F2C14E !important; border-color: #F2C14E !important; }
  `;

  var st = document.getElementById("robot-mode-style");
  if (!st) { st = document.createElement("style"); st.id = "robot-mode-style"; document.head.appendChild(st); }
  st.textContent = ROBOT_CSS;

  var robotState = load("robotMode", { level: 1, best: 1, wins: 0, losses: 0, category: "Mixed", champion: false });
  if (!robotState || typeof robotState !== "object") robotState = { level: 1, best: 1, wins: 0, losses: 0, category: "Mixed", champion: false };
  robotState.level = Math.max(1, Math.min(100, Number(robotState.level) || 1));
  robotState.best = Math.max(robotState.level, Number(robotState.best) || 1);
  robotState.wins = Number(robotState.wins) || 0;
  robotState.losses = Number(robotState.losses) || 0;
  if (!robotState.category) robotState.category = "Mixed";

  var robotTimer = null;
  var robotMatch = null;

  function saveRobotState(){ try { save("robotMode", robotState); } catch(e){} }
  function stopRobotTimer(){ if (robotTimer) { clearInterval(robotTimer); robotTimer = null; } }

  function robotDifficulty(level){
    var t = (Math.max(1, Math.min(100, level)) - 1) / 99;
    return {
      t: t,
      accuracy: 0.35 + 0.58 * Math.pow(t, 0.85),
      baseTime: 12.5 - 9.5 * Math.pow(t, 0.8),
      jitter: 1.2 - 0.7 * t,
      playerTime: Math.round(20 - 6 * t)
    };
  }
  function robotTier(level){
    if (level <= 10) return "Rookie Bot";
    if (level <= 25) return "Trainee Bot";
    if (level <= 45) return "Challenger Bot";
    if (level <= 65) return "Smart Bot";
    if (level <= 85) return "Master Bot";
    if (level < 100) return "Boss Bot";
    return "Legendary Boss Bot";
  }
  function robotBadgeHTML(size){
    var s = size || 44;
    return '<span class="rb-bot-badge" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;border:2.5px solid #F2C14E;background:#132A63;display:inline-grid;place-items:center;font-size:' + Math.round(s * 0.55) + 'px;line-height:1">🤖</span>';
  }

  function collectRobotPool(cat){
    var cats = (cat === "Mixed" || !bank[cat]) ? Object.keys(bank) : [cat];
    var out = [];
    cats.forEach(function(c){
      if (!bank[c]) return;
      bank[c].forEach(function(item){ if (Array.isArray(item) && item.length === 5) out.push(item); });
    });
    return out;
  }
  function shuffleArr(a){
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function pickRobotQuestions(cat, level){
    var cats = (cat === "Mixed" || !bank[cat]) ? Object.keys(bank) : [cat];
    var easy = [], med = [], hard = [];
    cats.forEach(function(c){
      if (!bank[c]) return;
      var p = (typeof pools === "function") ? pools(c) : [bank[c], [], []];
      easy.push.apply(easy, p[0] || []);
      med.push.apply(med, p[1] || []);
      hard.push.apply(hard, p[2] || []);
    });
    easy = easy.filter(function(e){ return Array.isArray(e) && e.length === 5; });
    med = med.filter(function(e){ return Array.isArray(e) && e.length === 5; });
    hard = hard.filter(function(e){ return Array.isArray(e) && e.length === 5; });
    var t = (level - 1) / 99;
    var picks = [];
    var used = new Set();
    function draw(list, n){
      var pool = shuffleArr(list);
      var got = 0;
      for (var i = 0; i < pool.length && got < n; i++) {
        var q = pool[i];
        if (used.has(q[0])) continue;
        used.add(q[0]); picks.push(q); got++;
      }
    }
    if (t < 0.25) { draw(easy, 3); draw(med, 2); }
    else if (t < 0.55) { draw(easy, 1); draw(med, 2); draw(hard, 2); }
    else if (t < 0.8) { draw(med, 2); draw(hard, 3); }
    else { draw(hard, 4); draw(med, 1); }
    if (picks.length < 5) {
      var all = shuffleArr(easy.concat(med, hard));
      for (var k = 0; k < all.length && picks.length < 5; k++) {
        if (!used.has(all[k][0])) { used.add(all[k][0]); picks.push(all[k]); }
      }
    }
    return picks;
  }
  function buildRobotRound(item){
    var correct = item[1];
    var opts = [item[1], item[2], item[3], item[4]];
    var mapped = opts.map(function(t, i){ return { t: t, correct: i === 0 }; });
    for (var i = mapped.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = mapped[i]; mapped[i] = mapped[j]; mapped[j] = tmp;
    }
    return {
      q: item[0],
      correctText: correct,
      opts: mapped.map(function(x){ return x.t; }),
      correctIdx: mapped.findIndex(function(x){ return x.correct; })
    };
  }
  function getExtraRobotRound(cat, usedSet){
    var pool = collectRobotPool(cat);
    var fresh = pool.filter(function(e){ return !usedSet.has(e[0]); });
    var src = fresh.length ? fresh : pool;
    if (!src.length) return null;
    var item = src[Math.floor(Math.random() * src.length)];
    usedSet.add(item[0]);
    return buildRobotRound(item);
  }

  function leaveRobotToHome(){
    stopRobotTimer();
    robotMatch = null;
    document.body.classList.remove("robot-mode");
    if (typeof home === "function") home();
  }

  function robotMenuScreen(){
    stopRobotTimer();
    robotMatch = null;
    document.body.classList.remove("ai-chat-mode");
    if (typeof clear === "function") clear("Play with Robot");
    app.replaceChildren();
    document.body.classList.add("robot-mode");

    var root = document.createElement("div");
    root.id = "robot-root";
    root.className = "rb-root";

    var top = document.createElement("div");
    top.className = "rb-topbar";
    top.innerHTML =
      '<button type="button" class="rb-back" id="rb-menu-back">Go back</button>' +
      '<div class="rb-top-title">🤖 Robot Challenge</div>' +
      '<div class="rb-top-pill">Lv ' + robotState.level + '/100</div>';
    root.appendChild(top);

    var scroll = document.createElement("div");
    scroll.className = "rb-scroll";
    root.appendChild(scroll);

    var level = robotState.level;
    var tier = robotTier(level);
    var pct = Math.round((level / 100) * 100);
    var meAv = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(48) : ((profile && profile.avatar) || "🎓");

    var hero = document.createElement("div");
    hero.className = "rb-hero";
    hero.innerHTML =
      '<div class="rb-hero-row">' +
        '<div class="rb-hero-side"><div class="rb-av-wrap">' + meAv + '</div><div class="rb-small-label">You</div></div>' +
        '<div class="rb-hero-vs">VS</div>' +
        '<div class="rb-hero-side"><div class="rb-av-wrap">' + robotBadgeHTML(48) + '</div><div class="rb-small-label">' + tier + '</div></div>' +
      '</div>' +
      '<div class="rb-level-title">Level ' + level + ' of 100</div>' +
      '<div class="rb-progress-track"><div class="rb-progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="rb-hero-note">' + (robotState.champion ? '👑 You beat all 100 Robot Levels!' : ('Win Level ' + level + ' to unlock ' + (level < 100 ? ('Level ' + (level + 1)) : 'Champion status'))) + '</div>';
    scroll.appendChild(hero);

    var statsRow = document.createElement("div");
    statsRow.className = "rb-stats-row";
    statsRow.innerHTML =
      '<div class="rb-stat"><div class="rb-stat-num">' + robotState.wins + '</div><div class="rb-stat-lbl">Wins</div></div>' +
      '<div class="rb-stat"><div class="rb-stat-num">' + robotState.losses + '</div><div class="rb-stat-lbl">Losses</div></div>' +
      '<div class="rb-stat"><div class="rb-stat-num">' + robotState.best + '</div><div class="rb-stat-lbl">Best Lv</div></div>';
    scroll.appendChild(statsRow);

    var catTitle = document.createElement("div");
    catTitle.className = "rb-sec-title";
    catTitle.textContent = "Category";
    scroll.appendChild(catTitle);

    var catRow = document.createElement("div");
    catRow.className = "rb-cat-row";
    ["Mixed"].concat(Object.keys(bank)).forEach(function(cat, i, arr){
      if (arr.indexOf(cat) !== i) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rb-cat-btn" + (robotState.category === cat ? " active" : "");
      b.textContent = cat;
      b.onclick = function(){
        robotState.category = cat;
        saveRobotState();
        robotMenuScreen();
      };
      catRow.appendChild(b);
    });
    scroll.appendChild(catRow);

    var startBtn = document.createElement("button");
    startBtn.type = "button";
    startBtn.className = "rb-start-btn";
    startBtn.innerHTML = '▶️ Start Level ' + level + ' <span class="rb-start-sub">(' + escQA(robotState.category) + ')</span>';
    startBtn.onclick = function(){ robotStartMatch(robotState.category, level); };
    scroll.appendChild(startBtn);

    var note = document.createElement("p");
    note.className = "rb-note";
    note.textContent = "Each level has 5 questions. Every level makes the Robot faster and smarter. Beat it to reach Level 100 and become Champion!";
    scroll.appendChild(note);

    root.querySelector("#rb-menu-back").onclick = function(){ leaveRobotToHome(); };
    app.appendChild(root);
  }

  function robotStartMatch(cat, level){
    stopRobotTimer();
    document.body.classList.remove("ai-chat-mode");
    if (typeof clear === "function") clear("Robot Match");
    app.replaceChildren();
    document.body.classList.add("robot-mode");

    var items = pickRobotQuestions(cat, level);
    var rounds = [];
    var used = new Set();
    items.slice(0, 5).forEach(function(item){
      rounds.push(buildRobotRound(item));
      used.add(item[0]);
    });
    while (rounds.length < 5) {
      var extra = getExtraRobotRound(cat, used);
      if (!extra) break;
      rounds.push(extra);
    }
    if (!rounds.length) {
      alert("Not enough questions for Robot Mode.");
      robotMenuScreen();
      return;
    }

    robotMatch = {
      cat: cat,
      level: level,
      diff: robotDifficulty(level),
      rounds: rounds,
      idx: 0,
      totalNormal: rounds.length,
      playerScore: 0,
      botScore: 0,
      playerCorrect: 0,
      botCorrect: 0,
      sudden: false,
      suddenRoundsPlayed: 0,
      lastSuddenDecided: false,
      usedQuestions: used
    };
    renderMatchRound();
  }

  function renderMatchRound(){
    stopRobotTimer();
    var M = robotMatch;
    if (!M) return;
    var round = M.rounds[M.idx];
    if (!round) { finishMatch(M.playerScore > M.botScore); return; }

    app.replaceChildren();
    var root = document.createElement("div");
    root.id = "rb-match-root";
    root.className = "rb-root";

    var top = document.createElement("div");
    top.className = "rb-topbar";
    top.innerHTML =
      '<button type="button" class="rb-back" id="rb-exit-btn">✕ Exit</button>' +
      '<div class="rb-top-title">🤖 Robot Match</div>' +
      '<div class="rb-top-pill">Lv ' + M.level + '</div>';
    root.appendChild(top);

    var scroll = document.createElement("div");
    scroll.className = "rb-scroll";
    root.appendChild(scroll);

    var meAv = (typeof avatarDisplayHTML === "function") ? avatarDisplayHTML(40) : ((profile && profile.avatar) || "🎓");
    var vs = document.createElement("div");
    vs.className = "rb-vs-board";
    vs.innerHTML =
      '<div class="rb-player me"><div class="rb-av-wrap">' + meAv + '</div><div class="rb-pname">You</div><div class="rb-pscore" id="rb-my-score">' + M.playerScore + '</div></div>' +
      '<div class="rb-vs"><span>VS</span><div class="rb-round">Q ' + (M.idx + 1) + (M.sudden ? ' · SD' : ' / ' + M.totalNormal) + '</div></div>' +
      '<div class="rb-player bot"><div class="rb-av-wrap">' + robotBadgeHTML(40) + '</div><div class="rb-pname">Bot Lv ' + M.level + '</div><div class="rb-pscore" id="rb-bot-score">' + M.botScore + '</div></div>';
    scroll.appendChild(vs);

    var diff = M.diff;
    var playerTime = diff.playerTime;

    var timerRow = document.createElement("div");
    timerRow.className = "rb-timer-row";
    timerRow.innerHTML =
      '<div class="rb-timer-track"><div class="rb-timer-fill" id="rb-timer-fill" style="width:100%"></div></div>' +
      '<div class="rb-time-text" id="rb-time-text">' + playerTime + 's</div>';
    scroll.appendChild(timerRow);

    var qcard = document.createElement("div");
    qcard.className = "rb-qcard";
    qcard.innerHTML =
      '<div class="rb-cat-tag">' + escQA(M.cat) + ' • Level ' + M.level + '</div>' +
      '<div class="rb-question">' + escQA(round.q) + '</div>';
    scroll.appendChild(qcard);

    var botStatus = document.createElement("div");
    botStatus.id = "rb-bot-status";
    botStatus.className = "rb-bot-status thinking";
    botStatus.innerHTML = '<span class="rb-bot-mini">🤖</span><span class="rb-bot-text">Robot is thinking<span class="rb-dots"><i>.</i><i>.</i><i>.</i></span></span>';
    scroll.appendChild(botStatus);

    var optsWrap = document.createElement("div");
    optsWrap.className = "rb-options";
    var optionButtons = [];
    round.opts.forEach(function(opt, i){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rb-opt";
      b.textContent = opt;
      b.onclick = function(){ onPlayerPick(i, b); };
      optionButtons.push(b);
      optsWrap.appendChild(b);
    });
    scroll.appendChild(optsWrap);

    var banner = document.createElement("div");
    banner.id = "rb-result-banner";
    banner.className = "rb-banner";
    banner.style.display = "none";
    scroll.appendChild(banner);

    var nextWrap = document.createElement("div");
    nextWrap.id = "rb-next-wrap";
    nextWrap.style.display = "none";
    scroll.appendChild(nextWrap);

    var myScoreEl = root.querySelector("#rb-my-score");
    var botScoreEl = root.querySelector("#rb-bot-score");
    var timerFillEl = root.querySelector("#rb-timer-fill");
    var timeTextEl = root.querySelector("#rb-time-text");

    var startTs = Date.now();
    var rawBotTime = diff.baseTime + (Math.random() * 2 - 1) * diff.jitter;
    var botDueAt = Math.max(1.8, Math.min(playerTime - 0.5, rawBotTime));

    var qState = {
      playerAnswered: false,
      playerCorrect: false,
      pickedIdx: null,
      botAnswered: false,
      botCorrect: false,
      botPoints: 0,
      botWillBeCorrect: Math.random() < diff.accuracy,
      botDueAt: botDueAt,
      timeLeft: playerTime,
      frozenTime: null,
      finalized: false,
      playerPoints: 0
    };

    function disableOptions(){
      optionButtons.forEach(function(b){ b.disabled = true; });
    }
    function highlightCorrect(){
      if (optionButtons[round.correctIdx]) optionButtons[round.correctIdx].classList.add("correct");
    }
    function showBanner(text, tone){
      banner.style.display = "block";
      banner.className = "rb-banner " + (tone === "ok" ? "ok" : "no");
      banner.textContent = text;
    }

    function botAnswerNow(){
      if (qState.botAnswered) return;
      qState.botAnswered = true;
      qState.botCorrect = qState.botWillBeCorrect;
      var bonus = qState.botCorrect ? Math.max(0, Math.min(5, Math.round((playerTime - qState.botDueAt) / 2.4))) : 0;
      qState.botPoints = qState.botCorrect ? 10 + bonus : 0;
      M.botScore += qState.botPoints;
      if (qState.botCorrect) M.botCorrect++;
      if (botScoreEl) botScoreEl.textContent = M.botScore;
      botStatus.className = "rb-bot-status " + (qState.botCorrect ? "correct" : "wrong");
      botStatus.innerHTML = '<span class="rb-bot-mini">🤖</span><span class="rb-bot-text">' +
        (qState.botCorrect ? ('Robot answered ✅ (+' + qState.botPoints + ' pts)') : 'Robot missed ❌') + '</span>';
      if (qState.playerAnswered) finalizeRound();
    }

    function onPlayerPick(idx, btnEl){
      if (qState.playerAnswered || qState.finalized) return;
      qState.playerAnswered = true;
      qState.pickedIdx = idx;
      qState.frozenTime = qState.timeLeft;
      var isCorrect = idx === round.correctIdx;
      qState.playerCorrect = isCorrect;
      var bonus = isCorrect ? Math.max(0, Math.min(5, Math.floor(qState.timeLeft / 3))) : 0;
      qState.playerPoints = isCorrect ? 10 + bonus : 0;
      M.playerScore += qState.playerPoints;
      if (isCorrect) M.playerCorrect++;
      if (myScoreEl) myScoreEl.textContent = M.playerScore;
      if (typeof feedback === "function") feedback(isCorrect);
      disableOptions();
      highlightCorrect();
      if (!isCorrect && btnEl) btnEl.classList.add("wrong");
      showBanner(isCorrect ? ('✅ Correct! +' + qState.playerPoints + ' pts') : ('❌ Wrong. Answer: ' + round.correctText), isCorrect ? "ok" : "no");

      if (!qState.botAnswered) {
        var nowSec = (Date.now() - startTs) / 1000;
        qState.botDueAt = Math.min(qState.botDueAt, nowSec + 1.2);
        if (nowSec >= qState.botDueAt) botAnswerNow();
      } else {
        finalizeRound();
      }
    }

    function playerTimeUp(){
      if (qState.playerAnswered || qState.finalized) return;
      qState.playerAnswered = true;
      qState.playerCorrect = false;
      qState.pickedIdx = null;
      qState.frozenTime = 0;
      disableOptions();
      highlightCorrect();
      showBanner("⏱ Time is up! Answer: " + round.correctText, "no");
      if (!qState.botAnswered) botAnswerNow();
      finalizeRound();
    }

    function finalizeRound(){
      if (qState.finalized) return;
      qState.finalized = true;
      stopRobotTimer();
      var label = "Next Question ▶";
      if (M.sudden) {
        M.suddenRoundsPlayed = (M.suddenRoundsPlayed || 0) + 1;
        M.lastSuddenDecided = (qState.playerCorrect !== qState.botCorrect);
        label = M.lastSuddenDecided ? "See Final Result 🏁" : "Next Sudden Death ⚡";
      } else if (M.idx + 1 >= M.totalNormal) {
        label = (M.playerScore === M.botScore) ? "Sudden Death ⚡" : "See Final Result 🏁";
      }
      var nb = document.createElement("button");
      nb.type = "button";
      nb.className = "rb-next-btn";
      nb.textContent = label;
      nb.onclick = function(){ goNextRound(); };
      nextWrap.innerHTML = "";
      nextWrap.appendChild(nb);
      nextWrap.style.display = "block";
      nb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function goNextRound(){
      if (M.sudden) {
        if (M.lastSuddenDecided) { finishMatch(M.playerScore > M.botScore); return; }
        if (M.suddenRoundsPlayed >= 5) { finishMatch(true); return; }
        var ex = getExtraRobotRound(M.cat, M.usedQuestions);
        if (!ex) { finishMatch(M.playerScore > M.botScore); return; }
        M.rounds.push(ex);
        M.idx = M.rounds.length - 1;
        renderMatchRound();
        return;
      }
      M.idx++;
      if (M.idx >= M.totalNormal) {
        if (M.playerScore === M.botScore) {
          M.sudden = true;
          M.suddenRoundsPlayed = 0;
          var ex2 = getExtraRobotRound(M.cat, M.usedQuestions);
          if (!ex2) { finishMatch(true); return; }
          M.rounds.push(ex2);
          M.idx = M.rounds.length - 1;
          renderMatchRound();
          return;
        }
        finishMatch(M.playerScore > M.botScore);
        return;
      }
      renderMatchRound();
    }

    robotTimer = setInterval(function(){
      if (!document.getElementById("rb-match-root")) { stopRobotTimer(); return; }
      if (qState.finalized) { stopRobotTimer(); return; }
      var elapsed = (Date.now() - startTs) / 1000;
      var remain = qState.playerAnswered
        ? (qState.frozenTime != null ? qState.frozenTime : qState.timeLeft)
        : Math.max(0, playerTime - elapsed);
      qState.timeLeft = remain;
      if (timerFillEl) timerFillEl.style.width = Math.max(0, (remain / playerTime) * 100) + "%";
      if (timeTextEl) timeTextEl.textContent = Math.ceil(remain) + "s";
      if (!qState.botAnswered && elapsed >= qState.botDueAt) botAnswerNow();
      if (!qState.playerAnswered && remain <= 0) playerTimeUp();
      if (qState.playerAnswered && qState.botAnswered && !qState.finalized) finalizeRound();
    }, 100);

    root.querySelector("#rb-exit-btn").onclick = function(){
      if (confirm("Exit this match?")) robotMenuScreen();
    };

    app.appendChild(root);
  }

  function finishMatch(playerWon){
    stopRobotTimer();
    var M = robotMatch;
    if (!M) return;
    robotEndMatch(M, playerWon);
  }

  function robotEndMatch(M, playerWon){
    robotMatch = null;
    if (typeof clear === "function") clear("Match Result");
    app.replaceChildren();
    document.body.classList.add("robot-mode");

    var clearedLevel = M.level;
    var xpGain = 0;

    if (playerWon) {
      robotState.wins++;
      if (clearedLevel < 100) {
        robotState.level = clearedLevel + 1;
        robotState.best = Math.max(robotState.best, robotState.level);
      } else {
        robotState.champion = true;
        robotState.best = 100;
      }
      saveRobotState();

      xpGain = 25 + Math.floor(clearedLevel / 2);
      profile.xp = (profile.xp || 0) + xpGain;
      profile.level = Math.floor(profile.xp / 100) + 1;
      try { save("profile", profile); } catch(e){}

      try {
        if (typeof stats !== "undefined") {
          stats.games = (stats.games || 0) + 1;
          stats.right = (stats.right || 0) + (M.playerCorrect || 0);
          stats.total = (stats.total || 0) + M.totalNormal;
          save("stats", stats);
        }
      } catch(e){}

      if (typeof unlockBadge === "function") {
        unlockBadge("robot_first", "Robot Slayer");
        if (clearedLevel >= 10) unlockBadge("robot_10", "Beat Level 10 Bot");
        if (clearedLevel >= 25) unlockBadge("robot_25", "Beat Level 25 Bot");
        if (clearedLevel >= 50) unlockBadge("robot_50", "Beat Level 50 Bot");
        if (clearedLevel >= 100) unlockBadge("robot_100", "Robot Champion");
      }
    } else {
      robotState.losses++;
      saveRobotState();
    }

    var root = document.createElement("div");
    root.id = "rb-end-root";
    root.className = "rb-root";
    root.innerHTML =
      '<div class="rb-topbar">' +
        '<button type="button" class="rb-back" id="rb-end-menu-btn">Robot Menu</button>' +
        '<div class="rb-top-title">' + (playerWon ? "🏆 Victory" : "💀 Defeat") + '</div>' +
        '<div class="rb-top-pill">Lv ' + M.level + '</div>' +
      '</div>';

    var wrap = document.createElement("div");
    wrap.className = "rb-end-wrap";
    var emoji = playerWon ? (clearedLevel >= 100 ? "👑" : "🏆") : "💀";
    var title = playerWon
      ? (clearedLevel >= 100 ? "CHAMPION!" : ("Victory! Level " + clearedLevel + " Cleared!"))
      : "Defeated by Robot";
    var subtitle = playerWon
      ? (clearedLevel < 100
          ? ("Next: Level " + robotState.level + " (" + robotTier(robotState.level) + ")")
          : "You beat all 100 Robot Levels!")
      : "The Robot won this round. Try again to advance!";

    wrap.innerHTML =
      '<div class="rb-end-emoji">' + emoji + '</div>' +
      '<div class="rb-end-title">' + title + '</div>' +
      '<div class="rb-end-sub">' + subtitle + '</div>' +
      '<div class="rb-end-score">' +
        '<span class="rb-end-me">You ' + M.playerScore + '</span>' +
        '<span>—</span>' +
        '<span class="rb-end-bot">' + M.botScore + ' Bot</span>' +
      '</div>' +
      (playerWon ? ('<div class="rb-end-xp">+' + xpGain + ' XP earned!</div>') : '');

    root.appendChild(wrap);
    app.appendChild(root);

    root.querySelector("#rb-end-menu-btn").onclick = function(){ robotMenuScreen(); };

    function addEndBtn(text, fn, primary){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rb-end-btn" + (primary ? " main" : "");
      b.textContent = text;
      b.onclick = fn;
      wrap.appendChild(b);
    }

    if (playerWon && clearedLevel < 100) {
      addEndBtn("▶️ Play Level " + robotState.level + " (" + robotTier(robotState.level) + ")", function(){
        robotStartMatch(M.cat, robotState.level);
      }, true);
    } else if (playerWon && clearedLevel >= 100) {
      addEndBtn("👑 Replay Level 100", function(){ robotStartMatch(M.cat, 100); }, true);
    } else if (!playerWon) {
      addEndBtn("🔁 Try Again Level " + M.level, function(){ robotStartMatch(M.cat, M.level); }, true);
    }

    addEndBtn("🤖 Robot Menu", function(){ robotMenuScreen(); });
    addEndBtn("🏠 Back to Home", function(){ leaveRobotToHome(); });
  }

  window.robotMenuScreen = robotMenuScreen;

  // Add "Play with Robot" button on Home (after Ask Smart GK AI)
  if (typeof home === "function") {
    var prevHomeV20 = home;
    home = function(){
      stopRobotTimer();
      robotMatch = null;
      document.body.classList.remove("robot-mode");
      var res = prevHomeV20.apply(this, arguments);
      try {
        var aiBtn = null;
        app.querySelectorAll("button").forEach(function(b){
          if (!aiBtn && /Ask Smart GK AI/i.test(b.textContent || "")) aiBtn = b;
        });
        var rbBtn = document.createElement("button");
        rbBtn.id = "home-robot-btn";
        rbBtn.className = "main";
        rbBtn.textContent = "🤖 Play with Robot (Level " + robotState.level + "/100)";
        rbBtn.style.textAlign = "center";
        rbBtn.onclick = function(){ robotMenuScreen(); };
        if (aiBtn && aiBtn.parentNode) {
          aiBtn.parentNode.insertBefore(rbBtn, aiBtn.nextSibling);
        } else {
          var grid = app.querySelector(".grid2");
          if (grid && grid.parentNode) grid.parentNode.insertBefore(rbBtn, grid);
          else app.appendChild(rbBtn);
        }
      } catch(e){}
      return res;
    };
  }

  // Add Robot item in Home ☰ menu
  if (typeof window.homeMenuOpen === "function") {
    var origOpenV20 = window.homeMenuOpen;
    window.homeMenuOpen = function(){
      origOpenV20.apply(this, arguments);
      setTimeout(function(){
        var body = document.getElementById("home-drawer-body");
        if (!body || document.getElementById("home-drawer-robot")) return;
        var b = document.createElement("button");
        b.id = "home-drawer-robot";
        b.type = "button";
        b.className = "home-drawer-btn";
        b.innerHTML = '<span>🤖</span><span>Play with Robot (Lv ' + robotState.level + ')</span>';
        b.onclick = function(){ if (window.homeMenuClose) window.homeMenuClose(); robotMenuScreen(); };
        var navBtn = null;
        body.querySelectorAll("button").forEach(function(x){
          if (!navBtn && /Back to Start Screen/i.test(x.textContent || "")) navBtn = x;
        });
        if (navBtn) {
          var sec = document.createElement("div");
          sec.className = "home-drawer-sec";
          sec.textContent = "Robot Mode";
          body.insertBefore(sec, navBtn);
          body.insertBefore(b, navBtn);
        } else {
          body.appendChild(b);
        }
      }, 20);
    };
  }

  // Hardware back button support
  try {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && window.Capacitor.Plugins.App.addListener) {
      if (!window.__robotV20Back) {
        window.__robotV20Back = true;
        window.Capacitor.Plugins.App.addListener("backButton", function(){
          if (!document.body.classList.contains("robot-mode")) return;
          if (document.getElementById("rb-match-root") || document.getElementById("rb-end-root")) {
            robotMenuScreen();
            return;
          }
          leaveRobotToHome();
        });
      }
    }
  } catch(e){}

  try { if (typeof home === "function") home(); } catch(e){}
})();


/* AI_TUTOR_VOICE_V25 */
(function(){
  if (window.__aiV25Loaded) return;
  window.__aiV25Loaded = true;
  window.aiDeepExplain = false;
  window.aiVoiceAutoRead = false;

  var st = document.createElement("style");
  st.id = "ai-v25-style";
  st.textContent = `
    .ai-voice-bar{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}
    .ai-tool-btn{width:auto!important;margin:0!important;padding:7px 10px!important;border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important;font-size:12.5px!important;font-weight:700;cursor:pointer;text-align:center!important}
    .ai-tool-btn.on{background:#132A63!important;color:#F2C14E!important;border-color:#F2C14E!important}
    .ai-tool-btn.mic-listening{background:#b3261e!important;color:#fff!important;border-color:#b3261e!important}
    .ai-coach-btn{width:100%!important;margin-top:10px!important;padding:11px!important;border-radius:12px!important;border:1px solid #F2C14E!important;background:rgba(242,193,78,.14)!important;color:var(--ink)!important;font-weight:700;cursor:pointer;text-align:center!important}
  `;
  document.head.appendChild(st);

  window.sgkSpeak = function(text){
    try{
      if (!("speechSynthesis" in window)) { alert("Text-to-speech is not supported on this device."); return; }
      var clean = String(text || "")
        .replace(/```[\s\S]*?```/g, " code block ")
        .replace(/[#*_`>]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!clean) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(clean.slice(0, 1200));
      u.lang = "en-US";
      u.rate = 1.02;
      u.pitch = 1.0;
      window.speechSynthesis.speak(u);
    }catch(e){}
  };

  var origFetch = window.fetch;
  if (!window.__aiV25FetchHooked) {
    window.__aiV25FetchHooked = true;
    window.fetch = function(url, opts){
      var isAi = (typeof url === "string" && url.indexOf("/api/ai/chat") >= 0);
      if (isAi && opts && typeof opts.body === "string") {
        try {
          var parsed = JSON.parse(opts.body);
          parsed.deep = Boolean(window.aiDeepExplain);
          opts.body = JSON.stringify(parsed);
        } catch(e){}
      }
      var p = origFetch.apply(this, arguments);
      if (isAi) {
        p.then(function(res){
          try{
            res.clone().json().then(function(data){
              if (data && data.reply && window.aiVoiceAutoRead) {
                window.sgkSpeak(data.reply);
              }
            }).catch(function(){});
          }catch(e){}
        }).catch(function(){});
      }
      return p;
    };
  }

  function buildCoachPrompt(){
    var p = (typeof profile !== "undefined" && profile) ? profile : {};
    var stt = (typeof stats !== "undefined" && stats) ? stats : {};
    var cs = (typeof catStats !== "undefined" && catStats) ? catStats : {};
    var mk = (typeof mistakes !== "undefined" && Array.isArray(mistakes)) ? mistakes.slice(0, 5).map(function(m){ return m[0]; }) : [];
    var lines = [];
    lines.push("Act as my Smart GK personal tutor and study coach.");
    lines.push("Analyze my quiz performance and create a personalized adaptive practice plan.");
    lines.push("Profile: Name=" + (p.name || "Guest") + ", Level=" + (p.level || 1) + ", XP=" + (p.xp || 0) + ", Streak=" + (p.streak || 0));
    lines.push("Overall: Games=" + (stt.games || 0) + ", Correct=" + (stt.right || 0) + "/" + (stt.total || 0));
    var csParts = [];
    for (var k in cs) {
      if (cs[k] && cs[k].total) csParts.push(k + ": " + cs[k].right + "/" + cs[k].total);
    }
    if (csParts.length) lines.push("By category: " + csParts.join(", "));
    if (mk.length) lines.push("Recent tricky questions: " + mk.join(" | "));
    lines.push("Give me: 1) my strongest and weakest areas, 2) a 5-day adaptive study plan, 3) 3 specific practice tips, 4) 2 sample questions to try next with answers.");
    return lines.join("\n");
  }

  function startVoiceInput(micBtn){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input is not available in this WebView/browser. You can still type or use Read Aloud.");
      return;
    }
    try{
      var rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      var input = document.getElementById("ai-input");
      var base = input ? input.value.trim() : "";
      base = base ? (base + " ") : "";
      micBtn.classList.add("mic-listening");
      micBtn.textContent = "Listening...";
      rec.onresult = function(ev){
        var txt = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        if (input) {
          input.value = base + txt;
          input.dispatchEvent(new Event("input"));
        }
      };
      rec.onerror = function(ev){
        micBtn.classList.remove("mic-listening");
        micBtn.textContent = "Mic";
        if (ev && ev.error && ev.error !== "no-speech" && ev.error !== "aborted") {
          alert("Voice input error: " + ev.error);
        }
      };
      rec.onend = function(){
        micBtn.classList.remove("mic-listening");
        micBtn.textContent = "Mic";
        if (input) input.focus();
      };
      rec.start();
    }catch(e){
      alert("Could not start voice input: " + (e.message || e));
    }
  }

  function injectAiTools(){
    var composer = document.querySelector(".ai-composer");
    if (composer && !document.getElementById("ai-deep-btn")) {
      var bar = document.createElement("div");
      bar.className = "ai-voice-bar";
      bar.id = "ai-voice-bar";

      var deepBtn = document.createElement("button");
      deepBtn.type = "button";
      deepBtn.id = "ai-deep-btn";
      deepBtn.className = "ai-tool-btn" + (window.aiDeepExplain ? " on" : "");
      deepBtn.textContent = "Deep Explain: " + (window.aiDeepExplain ? "ON" : "OFF");
      deepBtn.onclick = function(){
        window.aiDeepExplain = !window.aiDeepExplain;
        deepBtn.classList.toggle("on", window.aiDeepExplain);
        deepBtn.textContent = "Deep Explain: " + (window.aiDeepExplain ? "ON" : "OFF");
      };

      var micBtn = document.createElement("button");
      micBtn.type = "button";
      micBtn.id = "ai-mic-btn";
      micBtn.className = "ai-tool-btn";
      micBtn.textContent = "Mic";
      micBtn.onclick = function(){ startVoiceInput(micBtn); };

      var readBtn = document.createElement("button");
      readBtn.type = "button";
      readBtn.id = "ai-read-btn";
      readBtn.className = "ai-tool-btn" + (window.aiVoiceAutoRead ? " on" : "");
      readBtn.textContent = "Read Aloud: " + (window.aiVoiceAutoRead ? "ON" : "OFF");
      readBtn.onclick = function(){
        window.aiVoiceAutoRead = !window.aiVoiceAutoRead;
        readBtn.classList.toggle("on", window.aiVoiceAutoRead);
        readBtn.textContent = "Read Aloud: " + (window.aiVoiceAutoRead ? "ON" : "OFF");
        if (!window.aiVoiceAutoRead && "speechSynthesis" in window) window.speechSynthesis.cancel();
      };

      var stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "ai-tool-btn";
      stopBtn.textContent = "Stop Voice";
      stopBtn.onclick = function(){
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        var mb = document.getElementById("ai-mic-btn");
        if (mb) { mb.classList.remove("mic-listening"); mb.textContent = "Mic"; }
      };

      bar.appendChild(deepBtn);
      bar.appendChild(micBtn);
      bar.appendChild(readBtn);
      bar.appendChild(stopBtn);
      composer.insertBefore(bar, composer.firstChild);
    }

    var welcome = document.querySelector(".ai-welcome");
    if (welcome && !welcome.querySelector(".ai-coach-btn")) {
      var coachBtn = document.createElement("button");
      coachBtn.type = "button";
      coachBtn.className = "ai-coach-btn";
      coachBtn.textContent = "AI Coach: Analyze My Progress & Make Study Plan";
      coachBtn.onclick = function(){
        window.aiDeepExplain = true;
        if (typeof window.aiSend === "function") window.aiSend(buildCoachPrompt(), null);
      };
      welcome.appendChild(coachBtn);

      var stepBtn = document.createElement("button");
      stepBtn.type = "button";
      stepBtn.className = "ai-coach-btn";
      stepBtn.style.marginTop = "6px";
      stepBtn.textContent = "Teach Me Step-by-Step (Deep Explainer)";
      stepBtn.onclick = function(){
        window.aiDeepExplain = true;
        if (typeof window.aiSend === "function") window.aiSend("Teach me step-by-step how to solve hard quiz questions. Pick a Math or Science example and walk through every step clearly.", null);
      };
      welcome.appendChild(stepBtn);
    }
  }

  if (typeof MutationObserver !== "undefined") {
    /* perf: observer removed */
  }
  setInterval(injectAiTools, 1800);
  document.addEventListener("DOMContentLoaded", injectAiTools);
  setTimeout(injectAiTools, 200);
})();
/* MARKDOWN_TABLES_V27 */
(function(){
  if (document.getElementById("ai-md-table-style")) return;
  var st = document.createElement("style");
  st.id = "ai-md-table-style";
  st.textContent = ".ai-table-wrap{overflow-x:auto;margin:8px 0;border-radius:10px}.ai-table{width:100%;border-collapse:collapse;font-size:14px;min-width:240px}.ai-table th{background:#132A63;color:#F2C14E;text-align:left;padding:8px 10px;font-weight:700;border:1px solid #F2C14E}.ai-table td{padding:8px 10px;border:1px solid var(--line);vertical-align:top;line-height:1.45}.ai-table tbody tr:nth-child(even) td{background:rgba(19,42,99,.05)}.ai-cell-bullet{color:var(--pen);font-weight:700;margin-right:2px}.ai-hr{border:none;border-top:1px solid var(--line);margin:10px 0}.ai-quote{border-left:3px solid #F2C14E;padding:4px 10px;margin:8px 0;background:rgba(242,193,78,.08);font-style:italic}.ai-h2,.ai-h3,.ai-h1{display:block;font-weight:800;color:var(--pen);margin:6px 0 3px}.ai-h2{font-size:17px}.ai-h3{font-size:15.5px}.ai-h1{font-size:19px}";
  document.head.appendChild(st);
})();

window.mdEscape = window.mdEscape || function(v){ return (typeof escQA === 'function') ? escQA(v) : String(v); };
window.renderMarkdown = function(raw){
  var text = String(raw || "");
  var blocks = [];
  text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function(_, l, c){
    var i = blocks.length; blocks.push({ l: l, c: c });
    return "\n__SGKC" + i + "__\n";
  });
  text = mdEscape(text).replace(/&lt;br\s*\/?&gt;/gi, "__BR__");
  text = text.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  text = text.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/^###\s+(.+)$/gm, '<span class="ai-h3">$1</span>');
  text = text.replace(/^##\s+(.+)$/gm, '<span class="ai-h2">$1</span>');
  text = text.replace(/^#\s+(.+)$/gm, '<span class="ai-h1">$1</span>');
  var L = text.split("\n"), H = "", i = 0;
  function isRow(x){ return /^\s*\|.*\|\s*$/.test(x); }
  function isSep(x){ return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(x); }
  function sp(x){
    var t = x.trim();
    if (t[0] === "|") t = t.slice(1);
    if (t[t.length-1] === "|") t = t.slice(0,-1);
    return t.split("|").map(function(c){ return c.trim(); });
  }
  function cell(c){
    return c.split("__BR__").map(function(s){
      s = s.trim(); if (!s) return "";
      if (/^[\-\*\u2022]\s+/.test(s)) { s = s.replace(/^[\-\*\u2022]\s+/, ""); return '<span class="ai-cell-bullet">\u2022</span> ' + s; }
      return s;
    }).filter(Boolean).join("<br>");
  }
  while (i < L.length) {
    var line = L[i], tr = line.trim();
    var mc = tr.match(/^__SGKC(\d+)__$/);
    if (mc) { var b = blocks[+mc[1]]; H += "<pre><code>" + mdEscape((b.c||"").replace(/\n$/,"")) + "</code></pre>"; i++; continue; }
    if (isRow(line) && i+1 < L.length && isSep(L[i+1])) {
      var rows = [sp(line)]; i += 2;
      while (i < L.length && isRow(L[i])) { rows.push(sp(L[i])); i++; }
      var hd = rows[0].map(cell);
      var t = '<div class="ai-table-wrap"><table class="ai-table"><thead><tr>';
      hd.forEach(function(c){ t += "<th>" + c + "</th>"; });
      t += "</tr></thead><tbody>";
      rows.slice(1).forEach(function(r){ t += "<tr>"; for (var k=0;k<hd.length;k++) t += "<td>" + (r[k]?cell(r[k]):"") + "</td>"; t += "</tr>"; });
      t += "</tbody></table></div>"; H += t; continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { H += '<hr class="ai-hr">'; i++; continue; }
    if (/^\s*>\s?/.test(line)) {
      var q = [];
      while (i < L.length && /^\s*>\s?/.test(L[i])) { q.push(L[i].replace(/^\s*>\s?/, "")); i++; }
      H += '<blockquote class="ai-quote">' + q.join("<br>") + "</blockquote>"; continue;
    }
    if (/^\s*[\-\*\u2022]\s+/.test(line)) {
      H += "<ul>";
      while (i < L.length && /^\s*[\-\*\u2022]\s+/.test(L[i])) { H += "<li>" + L[i].replace(/^\s*[\-\*\u2022]\s+/, "") + "</li>"; i++; }
      H += "</ul>"; continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      H += "<ol>";
      while (i < L.length && /^\s*\d+\.\s+/.test(L[i])) { H += "<li>" + L[i].replace(/^\s*\d+\.\s+/, "") + "</li>"; i++; }
      H += "</ol>"; continue;
    }
    if (tr === "") { i++; continue; }
    var p = [];
    while (i < L.length && L[i].trim() !== "" && !/^\s*([\-\*\u2022]\s+|\d+\.\s+|>)/.test(L[i]) && !/^__SGKC\d+__$/.test(L[i].trim())) { p.push(L[i]); i++; }
    if (p.length) H += "<p>" + p.join("\n").replace(/__BR__/g, "<br>") + "</p>";
  }
  H = H.replace(/__BR__/g, "<br>");
  return H.trim() ? H : "<p>" + mdEscape(raw) + "</p>";
};
try { renderMarkdown = window.renderMarkdown; } catch(e){}

/* AUTH_UI_V1 */
(function(){
  if (window.__sgkAuthV1) return;
  window.__sgkAuthV1 = true;

  var AUTH_KEY = "sgkAuth";
  var GUEST_KEY = "sgkGuest";
  var origSave = save;
  var authFlowReveal = false;
  var saveTimer = null;

  function loadAuth(){ try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch(e){ return null; } }
  function saveAuth(a){ try { localStorage.setItem(AUTH_KEY, JSON.stringify(a)); localStorage.setItem("sgk_saved", "ok"); } catch(e){ try { localStorage.setItem("sgk_saved", e.name); } catch(x){} } }
  function clearAuth(){ try { localStorage.removeItem(AUTH_KEY); } catch(e){} }
  function isGuest(){ try { return localStorage.getItem(GUEST_KEY) === "1"; } catch(e){ return false; } }
  function setGuest(v){ try { if (v) localStorage.setItem(GUEST_KEY, "1"); else localStorage.removeItem(GUEST_KEY); } catch(e){} }

  var st = document.createElement("style");
  st.id = "sgk-auth-style";
  st.textContent = `
  #auth-screen{position:fixed;inset:0;z-index:70;background:linear-gradient(160deg,#0b1b40,#132A63 55%,#0b1b40);display:flex;align-items:center;justify-content:center;padding:18px;overflow:hidden;font-family:system-ui,-apple-system,sans-serif}
  #auth-screen.auth-hidden{display:none}
  #auth-screen .auth-float{position:absolute;width:58px;height:58px;border-radius:50%;border:3px solid #F2C14E;color:#F2C14E;background:rgba(19,42,99,.55);display:grid;place-items:center;font:700 20px Georgia,serif;pointer-events:none;opacity:.55;z-index:1}
  #auth-screen .auth-float.f1{left:-60px;top:16%;animation:authFloat1 12s linear infinite}
  #auth-screen .auth-float.f2{right:-60px;top:58%;animation:authFloat2 15s linear infinite}
  #auth-screen .auth-float.f3{left:38%;bottom:-60px;animation:authFloat3 18s linear infinite}
  @keyframes authFloat1{0%{transform:translate(0,0)}20%{transform:translate(60vw,-3vh)}45%{transform:translate(85vw,42vh)}70%{transform:translate(35vw,72vh)}100%{transform:translate(0,0)}}
  @keyframes authFloat2{0%{transform:translate(0,0)}25%{transform:translate(-55vw,-8vh)}50%{transform:translate(-78vw,-36vh)}75%{transform:translate(-26vw,-62vh)}100%{transform:translate(0,0)}}
  @keyframes authFloat3{0%{transform:translate(0,0)}33%{transform:translate(-42vw,-48vh)}66%{transform:translate(42vw,-52vh)}100%{transform:translate(0,0)}}
  #auth-screen .auth-card{position:relative;z-index:2;width:100%;max-width:380px;background:rgba(255,255,255,.08);border:1.5px solid #F2C14E;border-radius:20px;padding:22px 18px 18px;color:#fff;box-shadow:0 12px 44px rgba(0,0,0,.45)}
  #auth-screen .auth-badge{width:64px;height:64px;border-radius:50%;border:3.5px solid #F2C14E;color:#F2C14E;background:#132A63;display:grid;place-items:center;font:700 24px Georgia,serif;margin:0 auto 8px}
  #auth-screen .auth-badge.pulse{animation:authBadgePulse 1s ease-in-out infinite}
  @keyframes authBadgePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
  #auth-screen .auth-title{font:700 26px/1.2 Georgia,serif;color:#F2C14E;text-align:center}
  #auth-screen .auth-sub{font-size:13px;color:rgba(255,255,255,.85);text-align:center;margin-top:4px}
  #auth-screen .auth-tabs{display:flex;gap:6px;margin-top:16px;background:rgba(0,0,0,.25);padding:4px;border-radius:12px}
  #auth-screen .auth-tabs button{flex:1;margin:0;padding:10px 8px;border-radius:9px;border:none;background:transparent;color:rgba(255,255,255,.85);font:600 13.5px system-ui,sans-serif;text-align:center;cursor:pointer;width:auto}
  #auth-screen .auth-tabs button.active{background:#F2C14E;color:#132A63;font-weight:800}
  #auth-screen .auth-fields{margin-top:14px;display:flex;flex-direction:column;gap:10px}
  #auth-screen .auth-fields input{width:100%;margin:0;padding:13px 12px;border-radius:11px;border:1px solid rgba(242,193,78,.45);background:rgba(255,255,255,.1);color:#fff;font-size:15.5px;outline:none;box-sizing:border-box}
  #auth-screen .auth-fields input::placeholder{color:rgba(255,255,255,.55)}
  #auth-screen .auth-btn{width:100%;margin-top:4px;padding:14px;border-radius:12px;border:2px solid #F2C14E;background:#F2C14E;color:#132A63;font:800 16px system-ui,sans-serif;text-align:center;cursor:pointer}
  #auth-screen .auth-btn:disabled{opacity:.55;cursor:default}
  #auth-screen .auth-msg{min-height:20px;margin-top:8px;font-size:13px;color:#ffb3ad;text-align:center}
  #auth-screen .auth-guest{width:100%;margin-top:10px;padding:10px;border-radius:10px;border:1px dashed rgba(255,255,255,.4);background:transparent;color:rgba(255,255,255,.85);font-size:13.5px;text-align:center;cursor:pointer}
  #smile-screen{position:fixed;inset:0;z-index:80;background:#132A63;display:flex;align-items:center;justify-content:center;animation:smileFadeIn .3s ease both}
  #smile-screen .smile-inner{text-align:center;color:#fff;animation:smilePop .55s ease both}
  @keyframes smileFadeIn{from{opacity:0}to{opacity:1}}
  @keyframes smilePop{from{transform:scale(.65);opacity:0}to{transform:scale(1);opacity:1}}
  #smile-screen .smile-title{font:700 24px/1.3 Georgia,serif;color:#F2C14E;margin-top:10px}
  #smile-screen .smile-sub{font-size:14px;color:rgba(255,255,255,.85);margin-top:4px}
  `;
  document.head.appendChild(st);

  function buildBackupData(){
    var out = {};
    try { out.notebooks = notebooks; } catch(e){}
    try { out.stats = stats; } catch(e){}
    try { out.known = known; } catch(e){}
    try { out.mistakes = mistakes; } catch(e){}
    try { out.mine = mine; } catch(e){}
    try { out.bookmarks = bookmarks; } catch(e){}
    try { out.profile = profile; } catch(e){}
    try { out.settings = settings; } catch(e){}
    try { out.catStats = catStats; } catch(e){}
    try { out.robotMode = load("robotMode", {}); } catch(e){}
    return out;
  }

  function applyBackupData(d){
    if (!d || typeof d !== "object") return false;
    try { if (d.notebooks) { notebooks = d.notebooks; origSave("notebooks", notebooks); } } catch(e){}
    try { if (d.stats) { stats = d.stats; origSave("stats", stats); } } catch(e){}
    try { if (d.known) { known = d.known; origSave("known", known); } } catch(e){}
    try { if (d.mistakes) { mistakes = d.mistakes; origSave("mistakes", mistakes); } } catch(e){}
    try { if (d.mine) { mine = d.mine; origSave("mine", mine); } } catch(e){}
    try { if (d.bookmarks) { bookmarks = d.bookmarks; origSave("bookmarks", bookmarks); } } catch(e){}
    try { if (d.catStats) { catStats = d.catStats; origSave("catStats", catStats); } } catch(e){}
    try { if (d.settings) { settings = d.settings; origSave("settings", settings); } } catch(e){}
    try { if (d.robotMode) origSave("robotMode", d.robotMode); } catch(e){}
    try {
      if (d.profile) {
        var sid = (profile && profile.syncId) || "";
        Object.assign(profile, d.profile);
        if (sid) profile.syncId = sid;
        origSave("profile", profile);
      }
    } catch(e){}
    try { if (typeof applyFontSize === "function") applyFontSize(); } catch(e){}
    try { if (typeof home === "function") home(); } catch(e){}
    return true;
  }

  async function pushBackupNow(){
    var a = loadAuth();
    if (!a || !a.token) return false;
    try {
      var r = await fetch(API_BASE + "/api/auth/save", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + a.token },
        body: JSON.stringify({ data: buildBackupData() })
      });
      return r.ok;
    } catch(e){ return false; }
  }

  function scheduleAuthSave(){
    if (!loadAuth()) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function(){ pushBackupNow(); }, 1500);
  }

  try {
    var wrappedSave = function(k, v){
      origSave(k, v);
      if (k === "notebooks" || k === "stats" || k === "known" || k === "mistakes" || k === "mine" || k === "bookmarks" || k === "profile" || k === "settings" || k === "catStats" || k === "robotMode") {
        scheduleAuthSave();
      }
    };
    save = wrappedSave;
    window.save = wrappedSave;
  } catch(e){}

  function revealStart(){
    var s = document.getElementById("start");
    if (s) s.hidden = false;
  }

  function showSmileThenStart(name, done){
    var old = document.getElementById("smile-screen");
    if (old) old.remove();
    var div = document.createElement("div");
    div.id = "smile-screen";
    div.innerHTML =
      '<div class="smile-inner">' +
        '<svg viewBox="0 0 200 200" width="150" height="150" aria-hidden="true">' +
          '<circle cx="100" cy="100" r="86" fill="none" stroke="#F2C14E" stroke-width="8"/>' +
          '<text x="100" y="102" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="62" fill="#F2C14E">GK</text>' +
          '<path d="M60 126 Q100 158 140 126" fill="none" stroke="#F2C14E" stroke-width="9" stroke-linecap="round"/>' +
        '</svg>' +
        '<div class="smile-title">Welcome' + (name ? ', ' + escQA(name) : '') + '!</div>' +
        '<div class="smile-sub">Get ready to start your quiz...</div>' +
      '</div>';
    document.body.appendChild(div);
    setTimeout(function(){
      var el = document.getElementById("smile-screen");
      if (el) el.remove();
      if (typeof done === "function") done();
    }, 1900);
  }

  async function afterAuthSuccess(auth, opts){
    opts = opts || {};
    saveAuth({ token: auth.token, username: auth.username, name: auth.name, syncId: auth.syncId });
    try { await fetch(API_BASE + "/api/auth/claim-guest", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + auth.token }, body: JSON.stringify({ oldUid: profile.syncId }) }); } catch(e){}
    try { setGuest(false); } catch(e){}

    var displayName = (auth.name && String(auth.name).trim()) || (auth.username && String(auth.username).trim()) || "Player";
    var userName = auth.username || "";

    try {
      profile.name = displayName;
      profile.syncId = auth.syncId;
      profile.accountUsername = userName;
      origSave("profile", profile);
    } catch(e){}

    var applied = false;
    try {
      var r = await fetch(API_BASE + "/api/auth/load", { headers: { "Authorization": "Bearer " + auth.token } });
      if (r.ok) {
        var d = await r.json();
        var data = d && d.data ? d.data : null;
        if (data) {
          var localGames = 0;
          try { localGames = (stats && stats.games) || 0; } catch(e){}
          var doApply = false;
          if (localGames === 0) doApply = true;
          else if (!opts.silent) doApply = confirm("Saved data found for your account. Load it on this device and replace local data?");
          if (doApply) {
            applyBackupData(data);
            applied = true;
            try {
              profile.name = displayName;
              profile.syncId = auth.syncId;
              profile.accountUsername = userName;
              origSave("profile", profile);
            } catch(e){}
          }
        }
      }
    } catch(e){}

    if (!applied) {
      try {
        profile.name = displayName;
        profile.syncId = auth.syncId;
        profile.accountUsername = userName;
        origSave("profile", profile);
      } catch(e){}
      try { await pushBackupNow(); } catch(e){}
    }

    try { if (typeof home === "function") home(); } catch(e){}

    var showToast = function(){
      try {
        if (typeof toast === "function") toast("Signed in as " + (userName || displayName));
      } catch(e){}
    };

    if (opts.skipSmile) {
      if (opts.revealStart) revealStart();
      showToast();
    } else {
      showSmileThenStart(displayName, function(){
        if (opts.revealStart) revealStart();
        try { if (typeof home === "function") home(); } catch(e){}
        showToast();
      });
    }
  }

  function buildAuth(){
    var el = document.getElementById("auth-screen");
    if (el) return el;
    el = document.createElement("div");
    el.id = "auth-screen";
    el.className = "auth-hidden";
    el.innerHTML =
      '<div class="auth-float f1">GK</div>' +
      '<div class="auth-float f2">GK</div>' +
      '<div class="auth-float f3">GK</div>' +
      '<div class="auth-card">' +
        '<div class="auth-badge" id="auth-badge">GK</div>' +
        '<div class="auth-title">Smart GK</div>' +
        '<div class="auth-sub">Login to keep your progress on every device</div>' +
        '<div class="auth-tabs">' +
          '<button type="button" id="auth-tab-login" class="active">I have an account</button>' +
          '<button type="button" id="auth-tab-reg">I am new</button>' +
        '</div>' +
        '<div class="auth-fields" id="auth-fields-login">' +
          '<input id="auth-user" placeholder="Username" autocomplete="username">' +
          '<input id="auth-pass" type="password" placeholder="Password" autocomplete="current-password">' +
          '<button type="button" id="auth-btn-login" class="auth-btn">Log In</button>' +
        '</div>' +
        '<div class="auth-fields" id="auth-fields-reg" style="display:none">' +
          '<input id="auth-name" placeholder="Display name">' +
          '<input id="auth-user2" placeholder="Choose a username" autocomplete="username">' +
          '<input id="auth-pass2" type="password" placeholder="Create a password (min 4 chars)" autocomplete="new-password">' +
          '<button type="button" id="auth-btn-reg" class="auth-btn">Create Account</button>' +
        '</div>' +
        '<div class="auth-msg" id="auth-msg"></div>' +
        '<button type="button" class="auth-guest" id="auth-guest" style="display:none">Continue as guest</button>' +
      '</div>';
    document.body.appendChild(el);

    function setTab(which){
      var loginF = el.querySelector("#auth-fields-login");
      var regF = el.querySelector("#auth-fields-reg");
      var t1 = el.querySelector("#auth-tab-login");
      var t2 = el.querySelector("#auth-tab-reg");
      if (which === "login") { loginF.style.display = "flex"; regF.style.display = "none"; t1.classList.add("active"); t2.classList.remove("active"); }
      else { loginF.style.display = "none"; regF.style.display = "flex"; t2.classList.add("active"); t1.classList.remove("active"); }
    }

    el.querySelector("#auth-tab-login").onclick = function(){ setTab("login"); };
    el.querySelector("#auth-tab-reg").onclick = function(){ setTab("reg"); };

    el.querySelector("#auth-btn-login").onclick = async function(){
      var msg = document.getElementById("auth-msg");
      var btn = document.getElementById("auth-btn-login");
      var badge = document.getElementById("auth-badge");
      var u = document.getElementById("auth-user").value.trim();
      var p = document.getElementById("auth-pass").value;
      msg.textContent = "";
      if (!u || !p) { msg.textContent = "Enter your username and password."; return; }
      try { if (typeof window.sgkRememberGuestIdentity === "function") window.sgkRememberGuestIdentity(); } catch(e){}
      btn.disabled = true; btn.textContent = "Logging in...";
      if (badge) badge.classList.add("pulse");
      try {
        var r = await fetch(API_BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: u, password: p }) });
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok || !d.ok) throw new Error(d.error || "Login failed");
        hideAuthScreen();
        setGuest(false);
        var rev = authFlowReveal;
        authFlowReveal = false;
        await afterAuthSuccess({ token: d.token, username: d.username, name: d.name, syncId: d.syncId }, { silent: true, revealStart: rev });
      } catch(e) {
        msg.textContent = e.message || "Login failed. Check your internet.";
      }
      btn.disabled = false; btn.textContent = "Log In";
      if (badge) badge.classList.remove("pulse");
    };

    el.querySelector("#auth-btn-reg").onclick = async function(){
      var msg = document.getElementById("auth-msg");
      var btn = document.getElementById("auth-btn-reg");
      var badge = document.getElementById("auth-badge");
      var n = document.getElementById("auth-name").value.trim();
      var u = document.getElementById("auth-user2").value.trim();
      var p = document.getElementById("auth-pass2").value;
      msg.textContent = "";
      if (!u || !p) { msg.textContent = "Choose a username and password."; return; }
      try { if (typeof window.sgkRememberGuestIdentity === "function") window.sgkRememberGuestIdentity(); } catch(e){}
      btn.disabled = true; btn.textContent = "Creating account...";
      if (badge) badge.classList.add("pulse");
      try {
        var r = await fetch(API_BASE + "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: u, password: p, name: n }) });
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok || !d.ok) throw new Error(d.error || "Register failed");
        hideAuthScreen();
        setGuest(false);
        var rev = authFlowReveal;
        authFlowReveal = false;
        await afterAuthSuccess({ token: d.token, username: d.username, name: d.name, syncId: d.syncId }, { silent: true, revealStart: rev });
      } catch(e) {
        msg.textContent = e.message || "Could not create account. Check your internet.";
      }
      btn.disabled = false; btn.textContent = "Create Account";
      if (badge) badge.classList.remove("pulse");
    };

    el.querySelector("#auth-guest").onclick = function(){
      setGuest(true);
      hideAuthScreen();
      authFlowReveal = false;
      revealStart();
    };

    return el;
  }

  function showAuthScreen(){
    var el = buildAuth();
    el.classList.remove("auth-hidden");
    var msg = el.querySelector("#auth-msg");
    if (msg) msg.textContent = "";
    setTimeout(function(){ try { el.querySelector("#auth-user").focus(); } catch(e){} }, 120);
  }

  function hideAuthScreen(){
    var el = document.getElementById("auth-screen");
    if (el) el.classList.add("auth-hidden");
  }

  async function authBoot(){
    var startEl = document.getElementById("start");
    if (startEl) startEl.hidden = true;

    var a = loadAuth();
    if (a && a.token) {
      try {
        var r = await fetch(API_BASE + "/api/auth/me", { headers: { "Authorization": "Bearer " + a.token } });
        if (r.ok) {
          var d = await r.json();
          await afterAuthSuccess({ token: a.token, username: d.username, name: d.name, syncId: d.syncId }, { silent: true, skipSmile: true, revealStart: true });
          return;
        }
        try { localStorage.setItem("sgk_me", String(r.status)); } catch(e){}
        if (r.status === 401) clearAuth();
        else { await afterAuthSuccess(a, { silent: true, skipSmile: true, revealStart: true }); return; }
      } catch(e) {
        await afterAuthSuccess(a, { silent: true, skipSmile: true, revealStart: true });
        return;
      }
    }
    setGuest(false);
    authFlowReveal = true;
    showAuthScreen();
  }

  function attachDrawerAuth(){
    if (typeof window.homeMenuOpen !== "function") return;
    if (window.__authDrawerWrapped) return;
    window.__authDrawerWrapped = true;
    var prev = window.homeMenuOpen;
    window.homeMenuOpen = function(){
      prev.apply(this, arguments);
      setTimeout(function(){
        var body = document.getElementById("home-drawer-body");
        if (!body || document.getElementById("auth-drawer-sec")) return;
        var a = loadAuth();
        var sec = document.createElement("div");
        sec.id = "auth-drawer-sec";
        sec.className = "home-drawer-sec";
        sec.textContent = "Account";
        body.appendChild(sec);

        var info = document.createElement("div");
        info.className = "home-drawer-btn";
        info.style.pointerEvents = "none";
        info.innerHTML = "<span>&#128100;</span><span>" + escQA(a && a.username ? a.username : "Guest") + "</span>";
        body.appendChild(info);

        if (a && a.token) {
          var syncBtn = document.createElement("button");
          syncBtn.type = "button";
          syncBtn.className = "home-drawer-btn";
          syncBtn.innerHTML = "<span>&#8635;</span><span>Sync my account now</span>";
          syncBtn.onclick = function(){
            if (window.homeMenuClose) window.homeMenuClose();
            pushBackupNow().then(function(ok){ if (typeof toast === "function") toast(ok ? "Account synced" : "Sync failed"); });
          };
          body.appendChild(syncBtn);

          var outBtn = document.createElement("button");
          outBtn.type = "button";
          outBtn.className = "home-drawer-btn danger";
          outBtn.innerHTML = "<span>&#128682;</span><span>Log out</span>";
          outBtn.onclick = function(){
            if (window.homeMenuClose) window.homeMenuClose();
            if (!confirm("Log out of this account?")) return;
            fetch(API_BASE + "/api/auth/logout", { method: "POST", headers: { "Authorization": "Bearer " + a.token } }).catch(function(){});
            clearAuth();
            location.reload();
          };
          body.appendChild(outBtn);
        } else {
          var loginBtn = document.createElement("button");
          loginBtn.type = "button";
          loginBtn.className = "home-drawer-btn";
          loginBtn.innerHTML = "<span>&#128273;</span><span>Login / Create account</span>";
          loginBtn.onclick = function(){
            if (window.homeMenuClose) window.homeMenuClose();
            setGuest(false);
            authFlowReveal = false;
            showAuthScreen();
          };
          body.appendChild(loginBtn);
        }
      }, 40);
    };
  }

  attachDrawerAuth();
  authBoot();
})();

/* TEAM_UI_V1 */
(function(){
  if (window.__sgkTeamV1) return;
  window.__sgkTeamV1 = true;

  var teamRoom = null;
  var teamUid = null;
  var teamPollTimer = null;
  var teamVoice = null;
  var teamLastRenderKey = "";
  var teamCurrentQ = -1;
  var teamAnswered = false;

  var CSS = `
  .team-tag{display:inline-block;padding:3px 8px;border-radius:999px;background:#132A63;color:#F2C14E;font-size:11.5px;font-weight:700;margin-left:6px}
  .team-code{font-size:38px;font-weight:800;letter-spacing:8px;color:#132A63}
  :root.dark .team-code{color:#F2C14E}
  .team-chat-box{max-height:140px;overflow-y:auto;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--card);font-size:13.5px;margin-bottom:6px}
  .team-chat-row{display:flex;gap:6px;margin-bottom:8px}
  .team-chat-row input{flex:1;margin:0;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:14.5px}
  .team-chat-row button{width:auto!important;margin:0!important;padding:10px 14px!important;border-radius:10px!important;border:1px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:700;cursor:pointer;text-align:center!important}
  .team-voice-row{display:flex;gap:8px;margin-bottom:10px}
  .team-voice-btn{flex:1;width:auto!important;margin:0!important;padding:11px!important;border-radius:10px!important;border:1.5px solid #F2C14E!important;background:var(--card)!important;color:var(--ink)!important;font-weight:700;cursor:pointer;text-align:center!important}
  .team-voice-btn.on{background:#132A63!important;color:#F2C14E!important}
  .team-voice-btn.muted{background:#b3261e!important;color:#fff!important;border-color:#b3261e!important}
  .team-res-card{border:1.5px solid #F2C14E;border-radius:14px;padding:14px;text-align:center;background:var(--card);margin-bottom:8px}
  .team-res-rank{font-size:16px;font-weight:800;color:#132A63}
  :root.dark .team-res-rank{color:#F2C14E}
  .team-res-name{font-size:22px;font-weight:800;margin-top:4px}
  .team-res-pts{font-size:26px;font-weight:800;color:var(--pen);margin-top:4px}
  `;
  var st = document.createElement("style");
  st.id = "team-ui-style";
  st.textContent = CSS;
  document.head.appendChild(st);

  function stopTeamPoll(){
    try { if (window.__sgkRecStop) window.__sgkRecStop(); } catch(e){}
    if (teamPollTimer) { clearInterval(teamPollTimer); teamPollTimer = null; }
    if (teamVoice) {
      try { if (typeof teamVoice.close === "function") teamVoice.close(); } catch(e){}
      teamVoice = null;
    }
    var audios = document.querySelectorAll("[id^='team-audio-']");
    audios.forEach(function(a){ try { a.remove(); } catch(e){} });
  }

  function teamGetUid(){
    if (!teamUid) teamUid = (typeof profile !== "undefined" && profile && profile.syncId) ? profile.syncId : ("TM-" + Math.random().toString(36).slice(2,8).toUpperCase());
    return teamUid;
  }

  function teamMenu(){
    stopTeamPoll();
    teamRoom = null;
    if (typeof document !== "undefined") document.body.classList.remove("ai-chat-mode","robot-mode");
    clear("Team Mode");
    add("p", "Team Match: 2-4 teams (A-D), 1-4 players per team. Each team has a Head with a Team Code for members.");

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      add("p", "You need internet for Team Mode.");
      btn("Go back", home, "main");
      return;
    }

    btn("Create Team Match (Host)", teamCreateScreen, "main");
    btn("Join as Team Head (Match Code)", teamJoinHeadScreen);
    btn("Join Team as Member (Team Code)", teamJoinMemberScreen);
    btn("Go back", home, "main");
  }

  function teamCreateScreen(){
    stopTeamPoll();
    clear("Create Team Match");
    add("p", "You will be Team A Head. Share Match Code with other Team Heads. Share Team Codes with members.");

    var catSel = document.createElement("select");
    catSel.style.cssText = "width:100%;margin-top:10px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    ["Mixed","Science","English","Math","History"].forEach(function(c){
      var o = document.createElement("option"); o.value = c; o.textContent = c; catSel.append(o);
    });
    app.append(catSel);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    teamSel.value = "2";
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    pptSel.value = "2";
    app.append(pptSel);

    add("p", "Number of questions:");
    var countBtns = document.createElement("div"); countBtns.className = "tabbar";
    var chosenCount = 5;
    [3,5,7,10].forEach(function(n){
      var b = document.createElement("button"); b.textContent = String(n); b.dataset.n = n;
      b.onclick = function(){ chosenCount = n; countBtns.querySelectorAll("button").forEach(function(x){ x.classList.toggle("active", Number(x.dataset.n) === chosenCount); }); };
      countBtns.append(b);
    });
    app.append(countBtns);
    countBtns.querySelectorAll("button").forEach(function(x){ x.classList.toggle("active", Number(x.dataset.n) === chosenCount); });

    btn("Create Team Match", async function(){
      try {
        var res = await api("/api/team/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: teamGetUid(),
            name: (typeof profile !== "undefined" && profile && profile.name) ? profile.name : "Guest",
            avatar: (typeof profile !== "undefined" && profile && profile.avatar) ? profile.avatar : "G",
            category: catSel.value,
            count: chosenCount,
            teamCount: Number(teamSel.value),
            playersPerTeam: Number(pptSel.value)
          })
        });
        teamRoom = res.room;
        showTeamLobby();
      } catch(e) { toast("Create failed: " + (e.message || "Server error")); }
    }, "main");

    btn("Go back", teamMenu);
  }

  function teamJoinHeadScreen(){
    stopTeamPoll();
    clear("Join as Team Head");
    add("p", "Enter the Match Code from the host. You will become the head of the next open team.");

    var inp = add("input");
    inp.placeholder = "Match Code (4 letters)";
    inp.maxLength = 4;
    inp.style.textTransform = "uppercase";
    inp.style.letterSpacing = "6px";
    inp.style.textAlign = "center";

    btn("Join as Team Head", async function(){
      var code = inp.value.trim().toUpperCase();
      if (code.length < 4) { toast("Enter the 4-letter match code"); return; }
      try {
        var res = await api("/api/team/join-head", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            matchCode: code,
            uid: teamGetUid(),
            name: (typeof profile !== "undefined" && profile && profile.name) ? profile.name : "Guest",
            avatar: (typeof profile !== "undefined" && profile && profile.avatar) ? profile.avatar : "G"
          })
        });
        teamRoom = res.room;
        teamRoom.myTeam = res.team;
        teamRoom.myTeamCode = res.teamCode;
        showTeamLobby();
      } catch(e) { toast("Join failed: " + (e.message || "Code not found")); }
    }, "main");

    btn("Go back", teamMenu);
  }

  function teamJoinMemberScreen(){
    stopTeamPoll();
    clear("Join Team as Member");
    add("p", "Enter the Team Code from your Team Head (example: A-K3M9).");

    var inp = add("input");
    inp.placeholder = "Team Code (e.g. A-K3M9)";
    inp.style.textTransform = "uppercase";
    inp.style.letterSpacing = "2px";
    inp.style.textAlign = "center";

    btn("Join Team", async function(){
      var code = inp.value.trim().toUpperCase();
      if (code.length < 3) { toast("Enter the team code"); return; }
      try {
        var res = await api("/api/team/join-member", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamCode: code,
            uid: teamGetUid(),
            name: (typeof profile !== "undefined" && profile && profile.name) ? profile.name : "Guest",
            avatar: (typeof profile !== "undefined" && profile && profile.avatar) ? profile.avatar : "G"
          })
        });
        teamRoom = res.room;
        teamRoom.myTeam = res.team;
        showTeamLobby();
      } catch(e) { toast("Join failed: " + (e.message || "Team code not found")); }
    }, "main");

    btn("Go back", teamMenu);
  }

  function showTeamLobby(){
    stopTeamPoll();
    function render(){
      if (!teamRoom) return;
      clearKeepMp("Team Match: " + teamRoom.code);
      var isHost = teamRoom.hostUid === teamGetUid();
      var myTeam = teamRoom.myTeam || teamRoom.viewerTeam;

      var codeBox = document.createElement("div");
      codeBox.className = "profile-card";
      codeBox.style.textAlign = "center";
      codeBox.innerHTML =
        '<div style="font-size:13px;opacity:.75">MATCH CODE</div>' +
        '<div class="team-code">' + teamRoom.code + '</div>' +
        '<div style="font-size:12.5px;opacity:.75">' + escQA(teamRoom.category) + ' - ' + teamRoom.totalQuestions + ' Qs - ' + teamRoom.teamCount + ' teams x ' + teamRoom.playersPerTeam + ' players</div>' +
        (myTeam ? ('<div style="margin-top:10px;padding:8px;background:rgba(242,193,78,.15);border-radius:8px;font-weight:700;color:#132A63">You are on Team ' + myTeam + '</div>') : '');
      app.append(codeBox);

      if (isHost) {
        btn("Share Match Code", function(){
          var txt = "Join my Smart GK Team Match! Match Code: " + teamRoom.code + " - Open Smart GK > Play with Friends > Team Mode > Join as Team Head.";
          if (navigator.share) navigator.share({ title: "Smart GK Team Match", text: txt }).catch(function(){});
          else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ toast("Match code copied"); }).catch(function(){});
        });
      }

      add("h2", "Teams");
      Object.keys(teamRoom.teams).sort().forEach(function(letter){
        var t = teamRoom.teams[letter];
        var card = document.createElement("div");
        card.className = "profile-card";
        var headLine = t.headUid ? ('Head: ' + escQA(t.headName || "?") + ' (crown)') : 'No head yet';
        var codeLine = t.code ? ('<div style="margin-top:6px;font-size:13px">Team Code: <strong style="letter-spacing:2px;color:var(--pen)">' + t.code + '</strong></div>') : '';
        card.innerHTML =
          '<div class="profile-top"><span><strong>Team ' + letter + '</strong> - ' + t.members.length + '/' + teamRoom.playersPerTeam + '</span><span>' + (t.score || 0) + ' pts</span></div>' +
          '<div style="margin-top:6px;font-size:13.5px;opacity:.85">' + headLine + '</div>' +
          '<div style="margin-top:4px;font-size:13px;opacity:.8">' + t.members.map(function(m){ return escQA(m.name); }).join(', ') + '</div>' +
          codeLine;
        app.append(card);
      });

      if (isHost && teamRoom.status === "waiting") {
        var readyCount = Object.values(teamRoom.teams).filter(function(t){ return t.members.length > 0; }).length;
        btn("Start Team Match (" + readyCount + " teams ready)", async function(){
          try {
            var res = await api("/api/team/" + teamRoom.code + "/start", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: teamGetUid() })
            });
            teamRoom = res.room;
            startTeamGame();
          } catch(e) { toast("Start failed: " + (e.message || "")); }
        }, "main");
      } else if (teamRoom.status === "waiting") {
        add("p", "Waiting for host " + escQA(teamRoom.hostName) + " to start...");
      }

      btn("Leave Match", function(){ stopTeamPoll(); teamRoom = null; teamMenu(); });
    }

    render();
    teamPollTimer = setInterval(async function(){
      if (!teamRoom) return;
      try {
        var res = await api("/api/team/" + teamRoom.code + "?uid=" + encodeURIComponent(teamGetUid()));
        var prevStatus = teamRoom.status;
        teamRoom = res.room;
        if (teamRoom.status === "playing" && prevStatus === "waiting") {
          stopTeamPoll();
          startTeamGame();
          return;
        }
        render();
      } catch(e){}
    }, 1500);
  }

  async function sendTeamChat(text){
    if (!text || !teamRoom) return;
    try {
      await api("/api/team/" + teamRoom.code + "/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: teamGetUid(),
          teamLetter: teamRoom.myTeam || __mt || __sgkMyTeam || "A",
          name: (typeof profile !== "undefined" && profile && profile.name) ? profile.name : "Guest",
          text: text.trim()
        })
      });
    } catch(e){}
  }

  function startTeamGame(){
    stopTeamPoll();
    teamCurrentQ = -1;
    teamAnswered = false;
    teamLastRenderKey = "";

    function buildScreen(){
      if (!teamRoom) return;
      var q = teamRoom.currentQuestion;
      if (!q) {
        if (teamRoom.status === "finished") { stopTeamPoll(); showTeamResults(); return; }
        clearKeepMp("Team Match: " + teamRoom.code);
        add("p", "Waiting for next question...");
        return;
      }
      var idx = teamRoom.currentIndex;
      if (idx !== teamCurrentQ) { teamCurrentQ = idx; teamAnswered = false; }

      clearKeepMp("Team Q" + (idx+1) + "/" + teamRoom.totalQuestions);
      var elapsed = Date.now() - (teamRoom.questionStartedAt || Date.now());
      var remain = Math.max(0, Math.ceil(teamRoom.questionTimeLimit - elapsed / 1000));

      var info = document.createElement("p");
      info.id = "team-timer-info";
      var __sgkMyTeam = teamRoom.myTeam || teamRoom.viewerTeam || (teamRoom.hostUid === teamGetUid() ? "A" : "");
      if (!__sgkMyTeam) {
        Object.keys(teamRoom.teams || {}).forEach(function(lt){
          var tt = teamRoom.teams[lt];
          if (tt && ((tt.headUid && String(tt.headUid) === String(teamGetUid())) || (tt.members && tt.members.some(function(m){ return String(m.uid) === String(teamGetUid()); })))) __sgkMyTeam = lt;
        });
      }
      if (__sgkMyTeam) teamRoom.myTeam = __sgkMyTeam;
      info.textContent = "Timer: " + remain + "s - Team " + (__sgkMyTeam || "A") + " - " + escQA(teamRoom.category);
      app.append(info);

      var qh = add("h2", q.q);
      qh.classList.add("qtitle");

      var myTeamObj = teamRoom.teams[teamRoom.myTeam];
      var teamAlreadyAnswered = myTeamObj.answered;

      q.opts.forEach(function(opt, i){
        var b = btn(opt, async function(){
          if (teamAnswered || teamAlreadyAnswered) return;
          if (!confirm("Team " + teamRoom.myTeam + ": submit \"" + opt + "\" as your team answer?")) return;
          teamAnswered = true;
          try {
            var res = await api("/api/team/" + teamRoom.code + "/answer", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: teamGetUid(), teamLetter: teamRoom.myTeam || __mt || __sgkMyTeam || "A", questionIndex: teamRoom.currentIndex, answer: i })
            });
            teamRoom = res.room;
            forceTeamRefresh();
          } catch(e) {
            toast("Answer failed: " + (e.message || ""));
            teamAnswered = false;
          }
        });
        if (teamAlreadyAnswered) b.disabled = true;
      });

      if (teamAlreadyAnswered) {
        add("p", "Team " + teamRoom.myTeam + " already answered. Waiting for other teams...");
      }

      add("h2", "Team Scores");
      Object.keys(teamRoom.teams).sort().forEach(function(letter){
        var t = teamRoom.teams[letter];
        var card = document.createElement("div");
        card.className = "profile-card";
        var status = t.answered ? "done" : "waiting";
        var mine = letter === teamRoom.myTeam ? " (Your team)" : "";
        card.innerHTML =
          '<div class="profile-top"><span>' + status + ' <strong>Team ' + letter + '</strong>' + mine + '</span><span>' + (t.score || 0) + ' pts</span></div>';
        app.append(card);
      });

      add("h2", "Team " + teamRoom.myTeam + " Chat (private)");
      var chatBox = document.createElement("div");
      chatBox.className = "team-chat-box";
      var chat = teamRoom.chat || [];
      if (!chat.length) chatBox.innerHTML = '<span style="opacity:.6">No messages yet. Talk with your team here.</span>';
      else {
        chat.slice(-12).forEach(function(m){
          var d = document.createElement("div");
          d.style.marginBottom = "3px";
          if (m.type === "voice") {
                var dur = Math.round(Number(m.duration) || 0);
                d.innerHTML = '<strong>' + escQA(m.name) + ':</strong> <span style="font-size:12px;opacity:.85">Voice note (' + dur + 's)</span>' +
                  '<audio controls preload="none" style="display:block;width:100%;max-width:250px;margin-top:4px;height:34px" src="' + API_BASE + '/api/team/' + encodeURIComponent(teamRoom.code) + '/voice/' + encodeURIComponent(m.voiceId) + '"></audio>';
              } else {
                d.innerHTML = '<strong>' + escQA(m.name) + ':</strong> ' + escQA(m.text || '');
              }
          chatBox.append(d);
        });
        setTimeout(function(){ try { chatBox.scrollTop = chatBox.scrollHeight; } catch(e){} }, 40);
      }
      app.append(chatBox);

      var chatRow = document.createElement("div");
      chatRow.className = "team-chat-row";
      var chatInp = document.createElement("input");
      chatInp.id = "team-chat-inp";
      chatInp.placeholder = "Message your team...";
      chatInp.onkeydown = function(ev){
        if (ev.key === "Enter" && chatInp.value.trim()) {
          sendTeamChat(chatInp.value).then(function(){ chatInp.value = ""; });
        }
      };
      var chatBtn = document.createElement("button");
      chatBtn.textContent = "Send";
      chatBtn.onclick = function(){
        if (!chatInp.value.trim()) return;
        sendTeamChat(chatInp.value).then(function(){ chatInp.value = ""; });
      };
      chatRow.append(chatInp, chatBtn);
      app.append(chatRow);

      var voiceRow = document.createElement("div");
      voiceRow.className = "team-voice-row";
      voiceRow.style.flexWrap = "wrap";
      var recBtn = document.createElement("button");
      recBtn.id = "team-rec-btn";
      recBtn.type = "button";
      recBtn.className = "team-voice-btn";
      recBtn.textContent = "Record Voice Note (max 15s)";
      var recCancel = document.createElement("button");
      recCancel.type = "button";
      recCancel.className = "team-voice-btn muted";
      recCancel.style.display = "none";
      recCancel.textContent = "Cancel";
      var recStatus = document.createElement("div");
      recStatus.id = "team-rec-status";
      recStatus.style.cssText = "width:100%;font-size:13px;opacity:.85;margin-top:4px;text-align:center";
      var fileInp = document.createElement("input");
      fileInp.type = "file";
      fileInp.accept = "audio/*";
      fileInp.capture = true;
      fileInp.style.display = "none";
      var fileBtn = document.createElement("button");
      fileBtn.type = "button";
      fileBtn.className = "team-voice-btn";
      fileBtn.textContent = "Attach Audio File (fallback)";
      voiceRow.append(recBtn, recCancel, fileBtn, recStatus, fileInp);
      app.append(voiceRow);

      var mediaRec = null, recChunks = [], recStream = null, recTimer = null, recStartTs = 0, recCancelled = false;
      function stopRecStream(){
        try { if (recStream) recStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
        recStream = null;
      }
      function clearRecTimer(){ if (recTimer) { clearInterval(recTimer); recTimer = null; } }
      window.__sgkRecStop = function(){
        recCancelled = true;
        try { if (mediaRec && mediaRec.state !== "inactive") mediaRec.stop(); } catch(e){}
        clearRecTimer(); stopRecStream();
        window.__sgkRecActive = false;
      };

      async function uploadVoiceDataUrl(dataUrl, mime, duration){
        recStatus.textContent = "Uploading voice note...";
        try {
          await api("/api/team/" + teamRoom.code + "/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uid: teamGetUid(),
              teamLetter: teamRoom.myTeam || __mt || __sgkMyTeam || "A",
              name: (typeof profile !== "undefined" && profile && profile.name) ? profile.name : "Player",
              audioBase64: dataUrl,
              mime: mime || "audio/webm",
              duration: duration || 0
            })
          });
          recStatus.textContent = "Voice note sent!";
          setTimeout(function(){ try { recStatus.textContent = ""; } catch(e){} }, 1800);
        } catch(e) {
          recStatus.textContent = "Voice upload failed: " + (e.message || "try again");
        }
      }

      async function startRec(){
        if (mediaRec && mediaRec.state !== "inactive") return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
          recStatus.textContent = "Live mic unavailable here - use Attach Audio File below.";
          return;
        }
        try {
          recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch(e) {
          recStatus.textContent = "Microphone blocked. Allow mic permission or use Attach Audio File.";
          return;
        }
        recChunks = []; recCancelled = false; recStartTs = Date.now();
        window.__sgkRecActive = true;
        var mime = (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus"))
          ? "audio/webm;codecs=opus"
          : ((MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")) ? "audio/mp4" : "");
        try {
          mediaRec = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 24000 }) : new MediaRecorder(recStream);
        } catch(e) {
          mediaRec = new MediaRecorder(recStream);
        }
        mediaRec.ondataavailable = function(ev){ if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
        mediaRec.onstop = function(){
          var dur = Math.max(1, Math.round((Date.now() - recStartTs) / 1000));
          var usedMime = mediaRec.mimeType || "audio/webm";
          clearRecTimer(); stopRecStream();
          window.__sgkRecActive = false;
          recBtn.textContent = "Record Voice Note (max 15s)";
          recCancel.style.display = "none";
          if (recCancelled) { recStatus.textContent = "Recording cancelled"; mediaRec = null; return; }
          var blob = new Blob(recChunks, { type: usedMime });
          if (blob.size > 350000) {
            recStatus.textContent = "Too large - keep voice note under 15 seconds.";
            mediaRec = null; return;
          }
          var fr = new FileReader();
          fr.onload = function(){ uploadVoiceDataUrl(String(fr.result), usedMime, dur); };
          fr.onerror = function(){ recStatus.textContent = "Could not read recording"; };
          fr.readAsDataURL(blob);
          mediaRec = null;
        };
        mediaRec.start();
        recBtn.textContent = "Stop & Send (0s)";
        recCancel.style.display = "inline-block";
        recStatus.textContent = "Recording... speak clearly (max 15s)";
        recTimer = setInterval(function(){
          var el = (Date.now() - recStartTs) / 1000;
          recBtn.textContent = "Stop & Send (" + Math.floor(el) + "s)";
          if (el >= 15 && mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
        }, 300);
      }

      recBtn.onclick = function(){
        if (mediaRec && mediaRec.state !== "inactive") {
          try { mediaRec.stop(); } catch(e){}
        } else {
          startRec();
        }
      };
      recCancel.onclick = function(){
        recCancelled = true;
        if (mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
        else { clearRecTimer(); stopRecStream(); recStatus.textContent = ""; recCancel.style.display = "none"; recBtn.textContent = "Record Voice Note (max 15s)"; }
      };
      fileBtn.onclick = function(){ fileInp.click(); };
      fileInp.onchange = function(){
        var f = fileInp.files && fileInp.files[0];
        if (!f) return;
        if (f.size > 350000) { toast("Audio file too big - keep under ~15s"); fileInp.value = ""; return; }
        var fr = new FileReader();
        fr.onload = function(){
          uploadVoiceDataUrl(String(fr.result), f.type || "audio/mpeg", 0);
          fileInp.value = "";
        };
        fr.readAsDataURL(f);
      };
      app.append(voiceRow);

      btn("Leave Match", function(){ stopTeamPoll(); teamRoom = null; home(); });
    }

    function forceTeamRefresh(){
      teamLastRenderKey = "";
      buildScreen();
    }

    function updateTimerOnly(){
      var info = document.getElementById("team-timer-info");
      if (!info || !teamRoom) return;
      var elapsed = Date.now() - (teamRoom.questionStartedAt || Date.now());
      var remain = Math.max(0, Math.ceil(teamRoom.questionTimeLimit - elapsed / 1000));
      info.textContent = "Timer: " + remain + "s - Team " + teamRoom.myTeam + " - " + escQA(teamRoom.category);
    }

    buildScreen();
    teamPollTimer = setInterval(async function(){
      if (!teamRoom) return;
      try {
        var res = await api("/api/team/" + teamRoom.code + "?uid=" + encodeURIComponent(teamGetUid()));
        var prevIdx = teamRoom.currentIndex;
        teamRoom = res.room;
        if (teamRoom.status === "finished") { stopTeamPoll(); showTeamResults(); return; }
        if (teamRoom.currentIndex !== prevIdx) {
          forceTeamRefresh();
        } else if (teamRoom.currentQuestion && teamRoom.teams[teamRoom.myTeam]) {
          // If team state changed (answer recorded), refresh
          var myTeam = teamRoom.teams[teamRoom.myTeam];
          var newKey = teamRoom.currentIndex + ":" + myTeam.answered + ":" + myTeam.score;
          if (window.__sgkRecActive) { updateTimerOnly(); } else if (newKey !== teamLastRenderKey) { teamLastRenderKey = newKey; buildScreen(); }
          else { updateTimerOnly(); }
        }
      } catch(e){}
    }, 1500);
  }

  function showTeamResults(){
    stopTeamPoll();
    if (!teamRoom) return;
    clear("Final Team Results");

    var teams = Object.keys(teamRoom.teams).map(function(letter){
      var t = teamRoom.teams[letter];
      return { letter: letter, score: t.score || 0, headName: t.headName, members: t.members.length };
    }).sort(function(a, b){ return b.score - a.score; });

    var topScore = teams.length ? teams[0].score : 0;
    var topTeams = teams.filter(function(t){ return t.score === topScore; });
    var isDraw = topTeams.length > 1;
    var isHost = teamRoom.hostUid === teamGetUid();

    if (isDraw) {
      var drawCard = document.createElement("div");
      drawCard.className = "team-res-card";
      drawCard.style.borderColor = "#b3261e";
      drawCard.style.background = "rgba(242,193,78,.14)";
      drawCard.innerHTML =
        '<div class="team-res-rank" style="font-size:22px">\uD83E\uDD1D DRAW / TIE!</div>' +
        '<div style="font-size:15px;margin-top:6px;font-weight:700">Top score: ' + topScore + ' pts</div>' +
        '<div style="font-size:14px;margin-top:4px;opacity:.85">Shared by: ' + topTeams.map(function(t){ return "Team " + t.letter; }).join(", ") + '</div>';
      app.append(drawCard);

      if (isHost) {
        btn("\u26A1 Play Final Tie-Breaker Question", async function(){
          try {
            var res = await api("/api/team/" + teamRoom.code + "/tiebreak", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: teamGetUid() })
            });
            teamRoom = res.room;
            startTeamGame();
          } catch(e) {
            toast("Could not start tie-breaker: " + (e.message || ""));
          }
        }, "main");
      } else {
        add("p", "Waiting for host " + escQA(teamRoom.hostName || "Host") + " to start Final Tie-Breaker...");
        var waitTeamPoll = setInterval(async function(){
          if (!teamRoom) { clearInterval(waitTeamPoll); return; }
          try {
            var res = await api("/api/team/" + teamRoom.code + "?uid=" + encodeURIComponent(teamGetUid()));
            if (res.room && res.room.status === "playing") {
              clearInterval(waitTeamPoll);
              teamRoom = res.room;
              startTeamGame();
            }
          } catch(e){}
        }, 1500);
      }

      btn("\uD83C\uDFC1 Finish as Draw", function(){
        stopTeamPoll();
        teamRoom = null;
        home();
      }, isHost ? "" : "main");
    } else {
      add("p", "Category: " + escQA(teamRoom.category) + " \u2022 " + teamRoom.totalQuestions + " questions");
    }

    var medals = ["1st Place", "2nd Place", "3rd Place", "4th Place"];
    var prevScore = null, rank = 0;
    teams.forEach(function(t, i){
      if (t.score !== prevScore) { rank = i + 1; prevScore = t.score; }
      var tiedAtTop = isDraw && t.score === topScore;
      var anyTie = teams.filter(function(x){ return x.score === t.score; }).length > 1;

      var card = document.createElement("div");
      card.className = "team-res-card";
      var medal = (i === 0 ? "\uD83E\uDD47" : i === 1 ? "\uD83E\uDD48" : i === 2 ? "\uD83E\uDD49" : "");
      var rankText;
      if (tiedAtTop) rankText = "\uD83E\uDD1D Tied 1st (Draw)";
      else if (anyTie) rankText = "\uD83E\uDD1D Tied " + rank + (rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th");
      else rankText = (medal ? medal + " " : "") + (medals[i] || (rank + "th Place"));

      card.innerHTML =
        '<div class="team-res-rank">' + rankText + '</div>' +
        '<div class="team-res-name">Team ' + t.letter + '</div>' +
        '<div class="team-res-pts">' + t.score + ' pts</div>' +
        '<div style="margin-top:6px;font-size:13px;opacity:.8">' + t.members + ' players' + (t.headName ? ' - Head: ' + escQA(t.headName) : '') + '</div>';
      app.append(card);
    });

    btn("Back to Home", function(){ stopTeamPoll(); teamRoom = null; home(); }, isDraw ? "" : "main");
  }

  window.teamMenu = teamMenu;
  window.__sgkShowTeamLobby = showTeamLobby;
  window.__sgkSetTeamRoom = function(r){ teamRoom = r; };

  // Insert "Play as Teams" button into existing multiplayerMenu
  if (typeof multiplayerMenu === "function" && !window.__teamMenuWrapped) {
    window.__teamMenuWrapped = true;
    var origMp = multiplayerMenu;
    multiplayerMenu = function(){
      origMp.apply(this, arguments);
      try {
        var btns = Array.prototype.slice.call(app.querySelectorAll("button"));
        var goBack = btns.find(function(b){ return /Go back/i.test(b.textContent || ""); });
        var tb = document.createElement("button");
        tb.className = "main";
        tb.textContent = "Play as Teams (2-4 teams, A-D)";
        tb.onclick = function(){ teamMenu(); };
        if (goBack && goBack.parentNode) goBack.parentNode.insertBefore(tb, goBack);
        else app.appendChild(tb);
      } catch(e){}
    };
  }
})();


/* IOS_PWA_GUIDE_V1 */
(function(){
  if (window.__sgkIosGuideV1) return;
  window.__sgkIosGuideV1 = true;

  var PWA_URL = "https://smartgk-api.onrender.com/app";

  function isIOS(){
    var ua = navigator.userAgent || "";
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
    return false;
  }
  function isStandalone(){
    try {
      if (window.navigator.standalone === true) return true;
      if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
    } catch(e){}
    return false;
  }
  function isIOSSafari(){
    var ua = navigator.userAgent || "";
    if (!isIOS()) return false;
    if (/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua)) return false;
    return /Safari/i.test(ua);
  }

  var st = document.createElement("style");
  st.id = "ios-guide-style";
  st.textContent = `
  .iosg-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9990;display:flex;align-items:flex-end;justify-content:center;padding:12px}
  .iosg-card{width:100%;max-width:440px;background:var(--card);color:var(--ink);border:2px solid #F2C14E;border-radius:18px;padding:16px 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 12px 40px rgba(0,0,0,.4);animation:iosgUp .25s ease both}
  @keyframes iosgUp{from{transform:translateY(40px);opacity:0}to{transform:translateY(0);opacity:1}}
  .iosg-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}
  .iosg-badge{width:42px;height:42px;border-radius:50%;border:2.5px solid #F2C14E;background:#132A63;color:#F2C14E;display:grid;place-items:center;font:700 16px Georgia,serif;flex-shrink:0}
  .iosg-title{font:700 18px/1.2 Georgia,serif;color:#132A63}
  :root.dark .iosg-title{color:#F2C14E}
  .iosg-sub{font-size:13px;opacity:.78;margin-top:2px}
  .iosg-steps{margin:10px 0 12px;display:flex;flex-direction:column;gap:8px}
  .iosg-step{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg);font-size:14.5px;line-height:1.3}
  .iosg-num{width:26px;height:26px;border-radius:50%;background:#132A63;color:#F2C14E;display:grid;place-items:center;font-weight:800;font-size:13px;flex-shrink:0}
  .iosg-share-svg{display:inline-block;vertical-align:middle;margin:0 2px}
  .iosg-btn{width:100%!important;margin-top:8px!important;padding:13px!important;border-radius:12px!important;border:2px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:800;font-size:15px!important;text-align:center!important;cursor:pointer}
  .iosg-btn.secondary{background:transparent!important;color:var(--ink)!important;border:1px solid var(--line)!important;font-weight:600}
  .iosg-link{width:100%;margin-top:8px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;text-align:center;word-break:break-all}
  `;
  document.head.appendChild(st);

  var shareSvg = '<svg class="iosg-share-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#132A63" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

  window.sgkShowIosGuide = function(opts){
    opts = opts || {};
    var old = document.getElementById("ios-guide-backdrop");
    if (old) old.remove();

    var safari = isIOSSafari();
    var bd = document.createElement("div");
    bd.id = "ios-guide-backdrop";
    bd.className = "iosg-backdrop";

    var stepsHTML = safari
      ? (
        '<div class="iosg-step"><span class="iosg-num">1</span><span>Tap the ' + shareSvg + ' <strong>Share</strong> button at the bottom of Safari.</span></div>' +
        '<div class="iosg-step"><span class="iosg-num">2</span><span>Scroll down and tap <strong>Add to Home Screen</strong>.</span></div>' +
        '<div class="iosg-step"><span class="iosg-num">3</span><span>Tap <strong>Add</strong> in the top-right corner. Smart GK will appear like a real app!</span></div>'
      )
      : (
        '<div class="iosg-step"><span class="iosg-num">1</span><span>On iPhone, open this link in <strong>Safari</strong> browser (tap Copy Link below).</span></div>' +
        '<div class="iosg-step"><span class="iosg-num">2</span><span>Tap the <strong>Share</strong> button, then <strong>Add to Home Screen</strong>.</span></div>' +
        '<div class="iosg-step"><span class="iosg-num">3</span><span>Tap <strong>Add</strong>. Done!</span></div>'
      );

    bd.innerHTML =
      '<div class="iosg-card">' +
        '<div class="iosg-head">' +
          '<div class="iosg-badge">GK</div>' +
          '<div>' +
            '<div class="iosg-title">Install Smart GK on iPhone</div>' +
            '<div class="iosg-sub">Works like a full app — no App Store needed.</div>' +
          '</div>' +
        '</div>' +
        '<div class="iosg-steps">' + stepsHTML + '</div>' +
        '<div class="iosg-link">' + PWA_URL + '</div>' +
        '<button type="button" class="iosg-btn" id="iosg-copy">Copy Link</button>' +
        '<button type="button" class="iosg-btn secondary" id="iosg-close">' + (opts.alwaysClose ? "Close" : "Got it / Don't show again") + '</button>' +
      '</div>';

    document.body.appendChild(bd);

    bd.querySelector("#iosg-copy").onclick = function(){
      try {
        navigator.clipboard.writeText(PWA_URL).then(function(){
          var b = bd.querySelector("#iosg-copy");
          b.textContent = "Link Copied!";
          setTimeout(function(){ b.textContent = "Copy Link"; }, 1500);
        }).catch(function(){});
      } catch(e){}
    };

    function closeGuide(persist){
      if (persist) { try { localStorage.setItem("sgkIosGuideDismissed", "1"); } catch(e){} }
      bd.remove();
    }
    bd.querySelector("#iosg-close").onclick = function(){ closeGuide(!opts.alwaysClose); };
    bd.onclick = function(ev){ if (ev.target === bd) closeGuide(!opts.alwaysClose); };
  };

  // Auto-show once on iOS if not standalone and not dismissed
  if (isIOS() && !isStandalone()) {
    setTimeout(function(){
      var dismissed = false;
      try { dismissed = localStorage.getItem("sgkIosGuideDismissed") === "1"; } catch(e){}
      if (!dismissed && !document.getElementById("ios-guide-backdrop")) {
        window.sgkShowIosGuide({ alwaysClose: false });
      }
    }, 1100);
  }

  // Add menu item inside Home ☰ drawer
  function attachDrawerInstall(){
    if (typeof window.homeMenuOpen !== "function") return;
    if (window.__iosGuideDrawerWrapped) return;
    window.__iosGuideDrawerWrapped = true;
    var prev = window.homeMenuOpen;
    window.homeMenuOpen = function(){
      prev.apply(this, arguments);
      setTimeout(function(){
        var body = document.getElementById("home-drawer-body");
        if (!body || document.getElementById("home-drawer-ios-install")) return;
        var b = document.createElement("button");
        b.id = "home-drawer-ios-install";
        b.type = "button";
        b.className = "home-drawer-btn";
        b.innerHTML = "<span>&#128241;</span><span>Install on iPhone (Add to Home Screen)</span>";
        b.onclick = function(){
          if (window.homeMenuClose) window.homeMenuClose();
          window.sgkShowIosGuide({ alwaysClose: true });
        };
        body.appendChild(b);
      }, 40);
    };
  }
  attachDrawerInstall();
})();

/* TEAM_VOICE_NOTES_V1 */


/* AI_DEEP_INLINE_V35 */
(function(){
  if (document.getElementById("ai-deep-inline-style")) return;
  var st = document.createElement("style");
  st.id = "ai-deep-inline-style";
  st.textContent = ".ai-deep-row{display:flex;gap:8px;margin-bottom:8px}.ai-deep-inline-btn{flex:1;width:auto!important;margin:0!important;padding:8px 10px!important;border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important;font-size:13px!important;font-weight:700;cursor:pointer;text-align:center!important}.ai-deep-inline-btn.on{background:#132A63!important;color:#F2C14E!important;border-color:#F2C14E!important}";
  document.head.appendChild(st);

  function updateLabel(){
    var btn = document.getElementById("ai-deep-inline-btn");
    if (!btn) return;
    var on = Boolean(window.aiDeepExplain);
    btn.classList.toggle("on", on);
    btn.textContent = "Deep Step-by-Step Explain: " + (on ? "ON" : "OFF");
  }

  function sync(){
    try {
      if (!document.body.classList.contains("ai-chat-mode")) return;
      var composer = document.querySelector(".ai-composer");
      if (!composer) return;
      var btn = document.getElementById("ai-deep-inline-btn");
      if (!btn) {
        var row = document.createElement("div");
        row.className = "ai-deep-row";
        row.id = "ai-deep-inline-row";
        btn = document.createElement("button");
        btn.type = "button";
        btn.id = "ai-deep-inline-btn";
        btn.className = "ai-deep-inline-btn";
        btn.onclick = function(){
          window.aiDeepExplain = !window.aiDeepExplain;
          updateLabel();
        };
        row.appendChild(btn);
        composer.insertBefore(row, composer.firstChild);
      }
      updateLabel();
    } catch(e){}
  }

  setInterval(sync, 900);
  sync();
})();


/* AI_UI_FINAL_V37 */
(function(){
  if (document.getElementById("ai-ui-final-v37-style")) return;
  var st = document.createElement("style");
  st.id = "ai-ui-final-v37-style";
  st.textContent = ".ai-voice-bar,.ai-coach-btn{display:none!important}";
  document.head.appendChild(st);

  function clean(){
    try {
      document.querySelectorAll(".ai-voice-bar, .ai-coach-btn").forEach(function(el){ el.remove(); });
      if (!document.body.classList.contains("ai-chat-mode")) return;
      var composer = document.querySelector(".ai-composer");
      if (!composer) return;
      if (!document.getElementById("ai-deep-inline-btn")) {
        var row = document.createElement("div");
        row.className = "ai-deep-row";
        row.style.cssText = "display:flex;gap:8px;margin-bottom:8px";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "ai-deep-inline-btn";
        btn.style.cssText = "flex:1;width:auto;margin:0;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13px;font-weight:700;cursor:pointer;text-align:center";
        btn.textContent = "Deep Step-by-Step Explain: " + (window.aiDeepExplain ? "ON" : "OFF");
        btn.onclick = function(){
          window.aiDeepExplain = !window.aiDeepExplain;
          btn.textContent = "Deep Step-by-Step Explain: " + (window.aiDeepExplain ? "ON" : "OFF");
          btn.style.background = window.aiDeepExplain ? "#132A63" : "var(--card)";
          btn.style.color = window.aiDeepExplain ? "#F2C14E" : "var(--ink)";
          btn.style.borderColor = window.aiDeepExplain ? "#F2C14E" : "var(--line)";
        };
        row.appendChild(btn);
        composer.insertBefore(row, composer.firstChild);
      }
    } catch(e){}
  }
  setInterval(clean, 700);
  clean();
})();


/* OFFLINE_GUARD_V1 */
(function(){
  if (window.__sgkOfflineGuardV1) return;
  window.__sgkOfflineGuardV1 = true;

  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }

  var st = document.createElement("style");
  st.id = "sgk-offline-style";
  st.textContent = `
  #sgk-offline-banner{position:fixed;left:0;right:0;top:0;z-index:9999;background:#b3261e;color:#fff;font:700 12.5px/1.35 system-ui,sans-serif;text-align:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;display:none;box-shadow:0 2px 10px rgba(0,0,0,.25)}
  #sgk-offline-banner.show{display:block}
  .sgk-offline-modal{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px}
  .sgk-offline-card{width:100%;max-width:340px;background:var(--card);color:var(--ink);border:2px solid #F2C14E;border-radius:16px;padding:18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.4)}
  .sgk-offline-icon{width:46px;height:46px;border-radius:50%;border:3px solid #b3261e;color:#b3261e;display:grid;place-items:center;font:800 24px/1 system-ui,sans-serif;margin:0 auto 8px}
  .sgk-offline-title{font:700 18px/1.25 Georgia,serif;color:#132A63}
  :root.dark .sgk-offline-title{color:#F2C14E}
  .sgk-offline-text{font-size:14px;opacity:.88;margin-top:6px;line-height:1.45}
  .sgk-offline-btn{width:100%!important;margin-top:14px!important;padding:12px!important;border-radius:11px!important;border:2px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:800;font-size:15px!important;text-align:center!important;cursor:pointer}
  `;
  document.head.appendChild(st);

  function isOffline(){
    try { return navigator.onLine === false; } catch(e){ return false; }
  }

  function showOfflineModal(feature){
    var old = document.getElementById("sgk-offline-modal");
    if (old) old.remove();
    var m = document.createElement("div");
    m.id = "sgk-offline-modal";
    m.className = "sgk-offline-modal";
    m.innerHTML =
      '<div class="sgk-offline-card">' +
        '<div class="sgk-offline-icon">!</div>' +
        '<div class="sgk-offline-title">No Internet Connection</div>' +
        '<div class="sgk-offline-text">' + (feature
            ? ('To use <strong>' + esc(feature) + '</strong>, please connect to Wi-Fi or mobile data and try again.')
            : 'Please connect to Wi-Fi or mobile data and try again.') + '</div>' +
        '<div class="sgk-offline-text" style="font-size:12.5px;opacity:.7">Quiz categories, Study, Notebooks, Bookmarks and Robot Mode still work offline.</div>' +
        '<button type="button" class="sgk-offline-btn" id="sgk-offline-ok">OK</button>' +
      '</div>';
    document.body.appendChild(m);
    m.querySelector("#sgk-offline-ok").onclick = function(){ m.remove(); };
    m.onclick = function(ev){ if (ev.target === m) m.remove(); };
  }
  window.sgkShowOfflineModal = showOfflineModal;

  window.sgkRequireOnline = function(feature){
    if (isOffline()) { showOfflineModal(feature); return false; }
    return true;
  };

  function updateBanner(){
    var b = document.getElementById("sgk-offline-banner");
    if (!b) {
      b = document.createElement("div");
      b.id = "sgk-offline-banner";
      b.textContent = "No internet - Offline mode. Friends, Team, AI and Leaderboard need internet.";
      document.body.appendChild(b);
    }
    if (isOffline()) b.classList.add("show");
    else b.classList.remove("show");
  }
  window.addEventListener("online", updateBanner);
  window.addEventListener("offline", updateBanner);
  setTimeout(updateBanner, 300);
  setInterval(updateBanner, 3000);

  // Intercept taps on network-required buttons (capture phase, before handlers run)
  document.addEventListener("click", function(ev){
    try {
      if (!isOffline()) return;
      var el = ev.target;
      while (el && el !== document.body && el.tagName !== "BUTTON") el = el.parentElement;
      if (!el || el.tagName !== "BUTTON") return;
      var t = (el.textContent || "").trim();
      if (!t) return;
      var need = null;
      if (/Ask Smart GK AI/i.test(t)) need = "Smart GK AI";
      else if (/Play with Friends/i.test(t)) need = "Play with Friends";
      else if (/Play as Teams/i.test(t)) need = "Team Mode";
      else if (/Leaderboard/i.test(t)) need = "Leaderboard";
      else if (/Cloud backup|Cloud Backup/i.test(t)) need = "Cloud Backup / Restore";
      else if (/Log In|Login|Create Account|Create account/i.test(t)) need = "Account Login / Register";
      else if (/Online: update questions|try update questions/i.test(t)) need = "Online Questions Update";
      else if (/Share Smart GK with Friends|Share app with friends/i.test(t)) need = null; // sharing text/link works offline
      if (need) {
        ev.stopPropagation();
        ev.preventDefault();
        showOfflineModal(need);
      }
    } catch(e){}
  }, true);

  // Also guard AI input Send if somehow reachable offline
  document.addEventListener("click", function(ev){
    try {
      if (!isOffline()) return;
      var el = ev.target;
      if (!el || el.id !== "ai-send") return;
      ev.stopPropagation();
      ev.preventDefault();
      showOfflineModal("Smart GK AI");
    } catch(e){}
  }, true);
})();


/* MOTIVATION_SOUND_V1 */
(function(){
  if (window.__sgkMotivV1) return;
  window.__sgkMotivV1 = true;

  function getAudio(){
    try {
      if (typeof audio !== "undefined" && audio) return audio;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      var c = new Ctx();
      try { audio = c; } catch(e){}
      return c;
    } catch(e){ return null; }
  }

  function isSoundOn(){
    try {
      if (typeof sound !== "undefined") return Boolean(sound);
    } catch(e){}
    try { return localStorage.getItem("sound") !== "false"; } catch(e){}
    return true;
  }

  function beep(ctx, freq, start, dur, vol, type){
    try {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type || "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(vol || 0.12, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(start);
      o.stop(start + dur + 0.03);
    } catch(e){}
  }

  window.sgkMotivation = function(kind){
    try {
      if (!isSoundOn()) return;
      if (navigator && navigator.vibrate) {
        if (kind === "win") navigator.vibrate([30, 40, 30, 40, 80]);
        else if (kind === "lose") navigator.vibrate(60);
        else if (kind === "start") navigator.vibrate(30);
      }
      var ctx = getAudio();
      if (!ctx) return;
      if (ctx.state === "suspended") { try { ctx.resume(); } catch(e){} }
      var t = ctx.currentTime + 0.02;

      if (kind === "start") {
        // Rising motivational chime: C5, E5, G5
        beep(ctx, 523.25, t, 0.13, 0.11);
        beep(ctx, 659.25, t + 0.10, 0.13, 0.12);
        beep(ctx, 783.99, t + 0.20, 0.24, 0.13);
      } else if (kind === "win") {
        // Victory fanfare: C5 E5 G5 C6 + sparkle
        beep(ctx, 523.25, t, 0.13, 0.12);
        beep(ctx, 659.25, t + 0.11, 0.13, 0.12);
        beep(ctx, 783.99, t + 0.22, 0.13, 0.13);
        beep(ctx, 1046.50, t + 0.33, 0.30, 0.15);
        beep(ctx, 1318.51, t + 0.33, 0.30, 0.05, "sine");
        beep(ctx, 1567.98, t + 0.55, 0.35, 0.13);
      } else if (kind === "lose") {
        // Gentle encouraging: G4 E4 C4 then rise up to C5
        beep(ctx, 392.00, t, 0.18, 0.10, "sine");
        beep(ctx, 329.63, t + 0.16, 0.18, 0.10, "sine");
        beep(ctx, 261.63, t + 0.32, 0.20, 0.10, "sine");
        beep(ctx, 523.25, t + 0.55, 0.32, 0.11);
      }
    } catch(e){}
  };

  // Click handler: start sounds for button-triggered starts
  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "").trim();
      if (/Start Level \d+|Play Level \d+|Replay Level \d+|Start Game\b|Start Team Match\b|Play Again|Try Again Level/i.test(t)) {
        setTimeout(function(){ sgkMotivation("start"); }, 60);
      }
    } catch(e){}
  }, true);

  var lastGameKey = "";
  var lastResultKey = "";

  setInterval(function(){
    try {
      if (typeof app === "undefined") return;
      var h2 = app.querySelector ? app.querySelector("h2") : null;
      var txt = h2 ? (h2.textContent || "").trim() : "";

      // Robot match screen
      if (document.getElementById("rb-match-root")) {
        if (/^Q\d+\/\d+/.test(txt)) {
          var rgk = "robot-game:" + txt.slice(0, 30);
          if (rgk !== lastGameKey) { lastGameKey = rgk; sgkMotivation("start"); }
        }
        return;
      }

      // Multiplayer game screen: "Q1/5 — XXXX"
      if (/^Q\d+\/\d+\s*(—|-)/.test(txt)) {
        var mgk = "mp-game:" + txt.slice(0, 30);
        if (mgk !== lastGameKey) { lastGameKey = mgk; sgkMotivation("start"); }
        return;
      }

      // Team game screen: "Team Q1/5"
      if (/^Team Q\d+\/\d+/i.test(txt)) {
        var tgk = "team-game:" + txt.slice(0, 30);
        if (tgk !== lastGameKey) { lastGameKey = tgk; sgkMotivation("start"); }
        return;
      }

      // Robot results
      if (document.getElementById("rb-end-root")) {
        var emojiEl = document.querySelector("#rb-end-root .rb-end-emoji");
        var emojiTxt = emojiEl ? (emojiEl.textContent || "").trim() : "";
        var rkey = "robot-res:" + emojiTxt;
        if (rkey !== lastResultKey) {
          lastResultKey = rkey;
          if (emojiTxt === "\uD83D\uDC80") sgkMotivation("lose");
          else sgkMotivation("win");
        }
        return;
      }

      // Team results
      if (/Final Team Results/i.test(txt)) {
        var tkey = "team-res:" + txt.slice(0, 40);
        if (tkey !== lastResultKey) { lastResultKey = tkey; sgkMotivation("win"); }
        return;
      }

      // Multiplayer results
      if (/Final Results/i.test(txt)) {
        var mkey = "mp-res:" + txt.slice(0, 40);
        if (mkey !== lastResultKey) { lastResultKey = mkey; sgkMotivation("win"); }
        return;
      }
    } catch(e){}
  }, 700);

  // Reset detection when leaving result/game screens
  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "").trim();
      if (/Back to Home|Robot Menu|Leave Match|Leave Game|Leave Room|Go back|Back to Start/i.test(t)) {
        setTimeout(function(){ lastGameKey = ""; lastResultKey = ""; }, 500);
      }
    } catch(e){}
  }, true);
})();


/* SOLO_MP_DRAW_V1 */
(function(){
  window.__sgkShowDrawResults = function(){
    try { if (typeof stopMpPoll === "function") stopMpPoll(); } catch(e){}
    var M = (typeof mpRoom !== "undefined" && mpRoom) ? mpRoom : null;
    if (!M) return;
    clear("\uD83C\uDFC1 Final Results \u2014 " + M.code);

    var players = Object.values(M.players || {}).sort(function(a, b){
      return (b.score || 0) - (a.score || 0) || (a.uid > b.uid ? 1 : -1);
    });
    var topScore = players.length ? (players[0].score || 0) : 0;
    var topPlayers = players.filter(function(p){ return (p.score || 0) === topScore; });
    var isDraw = topPlayers.length > 1;
    var isHost = M.hostUid === mpGetUid();

    add("p", "Category: " + escQA(M.category) + " \u2022 " + M.totalQuestions + " questions" + (M.questions && M.questions.length > M.totalQuestions ? " + Final Tie-Breaker" : ""));

    if (isDraw) {
      var drawCard = document.createElement("div");
      drawCard.className = "profile-card";
      drawCard.style.border = "2px solid #b3261e";
      drawCard.style.background = "rgba(242,193,78,.14)";
      drawCard.style.textAlign = "center";
      drawCard.innerHTML =
        '<div style="font-size:24px;font-weight:800;color:#132A63">\uD83E\uDD1D DRAW / TIE!</div>' +
        '<div style="font-size:15px;margin-top:6px;font-weight:700">Top score: ' + topScore + ' pts</div>' +
        '<div style="font-size:14px;margin-top:4px;opacity:.85">Shared by: ' + topPlayers.map(function(p){ return escQA(p.name || "Guest"); }).join(", ") + '</div>';
      app.append(drawCard);

      if (isHost) {
        btn("\u26A1 Play Final Tie-Breaker Question", async function(){
          try {
            var res = await api("/api/room/" + M.code + "/tiebreak", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: mpGetUid() })
            });
            mpRoom = res.room;
            if (typeof showGame === "function") showGame();
          } catch(e) {
            toast("Could not start tie-breaker: " + (e.message || ""));
          }
        }, "main");
      } else {
        add("p", "Waiting for host " + escQA(M.hostName || "Host") + " to start Final Tie-Breaker...");
        var waitPoll = setInterval(async function(){
          if (!mpRoom) { clearInterval(waitPoll); return; }
          try {
            var res = await api("/api/room/" + mpRoom.code);
            if (res.room && res.room.status === "playing") {
              clearInterval(waitPoll);
              mpRoom = res.room;
              if (typeof showGame === "function") showGame();
            }
          } catch(e){}
        }, 1500);
      }

      btn("\uD83C\uDFC1 Finish as Draw", function(){
        if (typeof stopMpPoll === "function") stopMpPoll();
        mpRoom = null;
        if (typeof home === "function") home();
      }, isHost ? "" : "main");
    }

    var medals = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49", "4\uFE0F\u20E3"];
    var prevScore = null, rank = 0;
    players.forEach(function(p, i){
      if ((p.score || 0) !== prevScore) { rank = i + 1; prevScore = p.score || 0; }
      var tiedAtTop = isDraw && ((p.score || 0) === topScore);
      var anyTie = players.filter(function(x){ return (x.score || 0) === (p.score || 0); }).length > 1;

      var card = document.createElement("div");
      card.className = "profile-card";
      card.style.textAlign = "center";

      var rankText;
      if (tiedAtTop) rankText = "\uD83E\uDD1D Tied 1st (Draw)";
      else if (anyTie) rankText = "\uD83E\uDD1D Tied " + rank;
      else rankText = (medals[i] || "") + " " + (rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : rank === 3 ? "3rd Place" : (rank + "th Place"));

      card.innerHTML =
        '<div style="font-size:17px;font-weight:800;color:#132A63">' + rankText + '</div>' +
        '<div style="font-size:30px;margin-top:4px">' + (p.avatar || "\uD83C\uDF93") + '</div>' +
        '<div style="font-size:18px;font-weight:700;margin-top:4px">' + escQA(p.name || "Guest") + (p.uid === M.hostUid ? ' \uD83D\uDC51' : '') + '</div>' +
        '<div style="margin-top:4px;color:var(--pen);font-weight:700">' + (p.score || 0) + ' pts</div>';
      app.append(card);
    });

    if (M.hostUid === mpGetUid()) {
      btn("\uD83D\uDD04 Play Again (new room)", function(){
        if (typeof stopMpPoll === "function") stopMpPoll();
        mpRoom = null;
        if (typeof createRoomScreen === "function") createRoomScreen();
      }, isDraw ? "" : "main");
    }
    btn("Back to Home", function(){
      if (typeof stopMpPoll === "function") stopMpPoll();
      mpRoom = null;
      if (typeof home === "function") home();
    }, isDraw ? "" : "main");

    if (window.sgkMotivation) {
      try { window.sgkMotivation(isDraw ? "start" : "win"); } catch(e){}
    }
  };

  // Override global showResults used by FORCE_MP_V5 / multiplayer
  try {
    showResults = function(){ window.__sgkShowDrawResults(); };
    window.showResults = showResults;
  } catch(e){}
})();


/* UPDATE_ALERT_V1 */
(function(){
  if (window.__sgkUpdateAlertV1) return;
  window.__sgkUpdateAlertV1 = true;

  window.SGK_FEATURE_VERSION = 108;
  window.SGK_FEATURE_NOTES = "New features available!";

  var st = document.createElement("style");
  st.id = "sgk-update-banner-style";
  st.textContent = `
  #sgk-update-banner{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:9998;background:#132A63;color:#fff;border:2px solid #F2C14E;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 6px 24px rgba(0,0,0,.35);animation:sgkUpBanner .3s ease both}
  @keyframes sgkUpBanner{from{transform:translateY(-20px);opacity:0}to{transform:translateY(0);opacity:1}}
  #sgk-update-banner .ub-badge{width:36px;height:36px;border-radius:50%;background:#F2C14E;color:#132A63;display:grid;place-items:center;font:700 15px Georgia,serif;flex-shrink:0}
  #sgk-update-banner .ub-text{flex:1;min-width:0}
  #sgk-update-banner .ub-title{font-weight:800;font-size:14.5px;color:#F2C14E}
  #sgk-update-banner .ub-note{font-size:12px;color:rgba(255,255,255,.85);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #sgk-update-banner .ub-actions{display:flex;flex-direction:column;gap:4px;flex-shrink:0}
  #sgk-update-banner .ub-btn{width:auto!important;margin:0!important;padding:6px 10px!important;border-radius:8px!important;border:none!important;font-size:12px!important;font-weight:800;cursor:pointer;text-align:center!important;white-space:nowrap}
  #sgk-update-banner .ub-btn.update{background:#F2C14E;color:#132A63}
  #sgk-update-banner .ub-btn.later{background:rgba(255,255,255,.15);color:#fff;font-weight:600}
  `;
  document.head.appendChild(st);

  function esc2(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }

  window.sgkReloadFresh = function(){
    try { location.reload(); } catch(e){}
  };

  window.sgkCheckFeatureUpdate = function(silent){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      fetch(API_BASE + "/api/app-info?ts=" + Date.now())
        .then(function(r){ return r.json(); })
        .then(function(d){
          if (!d || !d.featureVersion) return;
          var remote = Number(d.featureVersion);
          var local = Number(window.SGK_FEATURE_VERSION) || 0;
          if (remote > local) {
            window.sgkShowUpdateBanner(remote, d.featureNotes || "New features available!", d.apkUrl);
          } else if (!silent) {
            if (typeof toast === "function") toast("You are on the latest version");
          }
        })
        .catch(function(){});
    } catch(e){}
  };

  window.sgkShowUpdateBanner = function(version, notes, apkUrl){
    var existing = document.getElementById("sgk-update-banner");
    if (existing) existing.remove();
    try {
      var dismissed = localStorage.getItem("sgkUpdateDismissed");
      if (dismissed && Number(dismissed) >= Number(version)) return;
    } catch(e){}

    var b = document.createElement("div");
    b.id = "sgk-update-banner";
    b.innerHTML =
      '<div class="ub-badge">GK</div>' +
      '<div class="ub-text">' +
        '<div class="ub-title">New Update Available</div>' +
        '<div class="ub-note">' + esc2(notes) + '</div>' +
      '</div>' +
      '<div class="ub-actions">' +
        '<button type="button" class="ub-btn update" id="ub-update-btn">Update</button>' +
        '<button type="button" class="ub-btn later" id="ub-later-btn">Later</button>' +
      '</div>';
    document.body.appendChild(b);

    b.querySelector("#ub-update-btn").onclick = function(){ window.sgkReloadFresh(); };
    b.querySelector("#ub-later-btn").onclick = function(){
      try { localStorage.setItem("sgkUpdateDismissed", String(version)); } catch(e){}
      b.remove();
    };
  };

  setTimeout(function(){ window.sgkCheckFeatureUpdate(true); }, 2500);

  document.addEventListener("visibilitychange", function(){
    if (document.visibilityState === "visible") window.sgkCheckFeatureUpdate(true);
  });

  setInterval(function(){
    if (document.visibilityState === "visible") window.sgkCheckFeatureUpdate(true);
  }, 4 * 60 * 1000);

  function addMenuCheck(){
    if (typeof window.homeMenuOpen !== "function" || window.__ubMenuWrapped) return;
    window.__ubMenuWrapped = true;
    var prev = window.homeMenuOpen;
    window.homeMenuOpen = function(){
      prev.apply(this, arguments);
      setTimeout(function(){
        var body = document.getElementById("home-drawer-body");
        if (!body || document.getElementById("ub-menu-btn")) return;
        var btn = document.createElement("button");
        btn.id = "ub-menu-btn";
        btn.type = "button";
        btn.className = "home-drawer-btn";
        btn.innerHTML = "<span>&#8635;</span><span>Check for updates</span>";
        btn.onclick = function(){
          if (window.homeMenuClose) window.homeMenuClose();
          window.sgkCheckFeatureUpdate(false);
        };
        body.appendChild(btn);
      }, 40);
    };
  }
  setTimeout(addMenuCheck, 900);

  try {
    var params = new URLSearchParams(location.search);
    if (params.get("testUpdate") === "1") {
      setTimeout(function(){
        window.sgkShowUpdateBanner(999, "Test banner - the real one appears when a new update is released.", "https://github.com/marcuswillimas29-hash/smartgk/releases/latest/download/smartgk.apk");
      }, 1500);
    }
  } catch(e){}
})();


/* LB_CLIENT_V44 */
(function(){
  if (window.__sgkLbClientV44) return;
  window.__sgkLbClientV44 = true;

  // When sending scores, always include uid (syncId) and profile name/avatar so the server upserts one row
  var origFetch = window.fetch;
  if (!window.__sgkLbFetchHooked) {
    window.__sgkLbFetchHooked = true;
    window.fetch = function(url, opts){
      try {
        if (typeof url === "string" && (url.indexOf("/api/score") >= 0 || url.indexOf("/api/live/ping") >= 0) && opts && typeof opts.body === "string") {
          var body = JSON.parse(opts.body);
          if (typeof profile !== "undefined" && profile) {
            if (!body.uid) body.uid = profile.syncId || "";
            if (!body.name) body.name = profile.name || body.name || "Guest";
            if (!body.avatar) body.avatar = profile.avatarPhoto || profile.avatar || "🎓";
            if (body.level === undefined) body.level = profile.level || 1;
            if (body.streak === undefined) body.streak = profile.streak || 0;
          }
          opts.body = JSON.stringify(body);
        }
      } catch(e){}
      return origFetch.apply(this, arguments);
    };
  }

  // Run cleanup once per device after first load to remove existing duplicates
  setTimeout(function(){
    try {
      if (navigator.onLine === false) return;
      var done = localStorage.getItem("sgkLbCleanupDoneV44") === "1";
      if (!done) {
        fetch(API_BASE + "/api/leaderboard/cleanup", { method: "POST" }).then(function(r){
          if (r.ok) localStorage.setItem("sgkLbCleanupDoneV44", "1");
        }).catch(function(){});
      }
    } catch(e){}
  }, 3000);
})();


/* LIVE_HEARTBEAT_V45 */
(function(){
  if (window.__sgkLiveHeartbeatV45) return;
  window.__sgkLiveHeartbeatV45 = true;

  window.SGK_FEATURE_VERSION = 108;
  window.SGK_FEATURE_NOTES = "Live Leaderboard fixed, unique leaderboard rows, update alerts active.";

  function doPing(event){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      if (typeof G === "undefined" || !G || G.practice || !G.list || !G.list.length) return;
      var p = (typeof profile !== "undefined" && profile) ? profile : {};
      var payload = {
        uid: p.syncId || ("G-" + (p.name || "guest")),
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "🎓",
        score: G.score || 0,
        streak: G.streak || 0,
        right: G.right || 0,
        total: G.list.length || 0,
        current: (G.i || 0) + 1,
        category: (typeof catKeyFromName === "function" ? catKeyFromName(G.name || "Quiz") : "Quiz"),
        event: event || "heartbeat"
      };
      fetch(API_BASE + "/api/live/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(function(){});
    } catch(e){}
  }

  // Heartbeat every 10 seconds while a normal quiz is active
  setInterval(function(){ doPing("heartbeat"); }, 10000);

  // Also ping when a question renders
  if (typeof window.MutationObserver !== "undefined") {
    setInterval(function(){
      try {
        if (typeof G === "undefined" || !G || G.practice) return;
        var h2 = document.querySelector("#app h2");
        if (h2 && h2.textContent && /Question \d+ of \d+/i.test(document.querySelector("#app p")?.textContent || "")) {
          doPing("heartbeat");
        }
      } catch(e){}
    }, 8000);
  }

  // Run cleanup once for old duplicate leaderboard rows
  setTimeout(function(){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      if (localStorage.getItem("sgkLbCleanupDoneV45") === "1") return;
      fetch(API_BASE + "/api/leaderboard/cleanup", { method: "POST" }).then(function(r){
        if (r.ok) localStorage.setItem("sgkLbCleanupDoneV45", "1");
      }).catch(function(){});
    } catch(e){}
  }, 2500);
})();


/* LIVE_HEARTBEAT_FINAL_V46 */
(function(){
  if (window.__sgkLiveHeartbeatFinalV46) return;
  window.__sgkLiveHeartbeatFinalV46 = true;

  function isOffline(){ try { return navigator.onLine === false; } catch(e){ return false; } }

  function doPing(event){
    if (isOffline()) return;
    try {
      var p = (typeof profile !== "undefined" && profile) ? profile : {};
      var uid = p.syncId || ("G-" + (p.name || "guest"));
      var name = p.name || "Guest";
      var avatar = p.avatarPhoto || p.avatar || "G";
      var score = 0, streak = 0, right = 0, total = 0, current = 0, category = "Quiz";

      if (typeof G !== "undefined" && G && G.list && G.list.length && !G.practice) {
        score = G.score || 0;
        streak = G.streak || 0;
        right = G.right || 0;
        total = G.list.length || 0;
        current = (G.i || 0) + 1;
        category = (typeof catKeyFromName === "function" && G.name) ? catKeyFromName(G.name) : "Quiz";
      } else if (document.getElementById("rb-match-root") && typeof robotMatch !== "undefined" && robotMatch) {
        score = robotMatch.playerScore || 0;
        streak = 0;
        total = robotMatch.totalNormal || 5;
        current = (robotMatch.idx || 0) + 1;
        category = "Robot";
      } else if (typeof mpRoom !== "undefined" && mpRoom && mpRoom.status === "playing" && mpRoom.players) {
        var me = mpRoom.players[(typeof mpGetUid === "function" ? mpGetUid() : uid)];
        score = me ? (me.score || 0) : 0;
        total = (mpRoom.questions && mpRoom.questions.length) || mpRoom.totalQuestions || 0;
        current = (mpRoom.currentIndex || 0) + 1;
        category = mpRoom.category || "Friends";
      } else if (typeof teamRoom !== "undefined" && teamRoom && teamRoom.status === "playing" && teamRoom.myTeam) {
        var t = teamRoom.teams && teamRoom.teams[teamRoom.myTeam];
        score = t ? (t.score || 0) : 0;
        total = teamRoom.totalQuestions || 0;
        current = (teamRoom.currentIndex || 0) + 1;
        category = "Team";
      } else {
        return; // not playing anything right now
      }

      fetch(API_BASE + "/api/live/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: uid, name: name, avatar: avatar, score: score, streak: streak, right: right, total: total, current: current, category: category, event: event || "heartbeat" })
      }).catch(function(){});
    } catch(e){}
  }

  setInterval(function(){ doPing("heartbeat"); }, 8000);
  setTimeout(function(){ doPing("heartbeat"); }, 1200);
})();

/* LIVE_AVATAR_RENDER_V46 */
(function(){
  if (window.__sgkLiveAvatarV46) return;
  window.__sgkLiveAvatarV46 = true;
  // Make sure Live Leaderboard shows avatar + name for each active player
  var orig = window.leaderboardScreen;
  if (typeof orig !== "function") return;
  window.leaderboardScreen = function(scope){
    orig.apply(this, arguments);
    if (scope === "live") {
      setTimeout(function(){
        try {
          var cards = document.querySelectorAll(".profile-card");
          cards.forEach(function(card){
            if (card.querySelector(".lb-avatar-fixed")) return;
            var html = card.innerHTML;
            if (html.indexOf("pts") >= 0 && html.indexOf("Q ") >= 0) {
              // add avatar if missing image
              var img = card.querySelector("img");
              if (!img) {
                var av = document.createElement("span");
                av.className = "lb-avatar-fixed";
                av.style.cssText = "display:inline-flex;width:28px;height:28px;border-radius:50%;border:2px solid var(--pen);align-items:center;justify-content:center;margin-right:6px;background:#132A63;color:#F2C14E;font-weight:700";
                av.textContent = "G";
                card.querySelector(".profile-top span").prepend(av);
              }
            }
          });
        } catch(e){}
      }, 200);
    }
  };
})();


/* LB_MERGE_CLIENT_V47 */
(function(){
  if (window.__sgkLbMergeV47) return;
  window.__sgkLbMergeV47 = true;

  function rememberGuestIdentity(){
    try {
      var p = (typeof profile !== "undefined" && profile) ? profile : null;
      if (!p) return;
      var old = JSON.parse(localStorage.getItem("sgkOldGuestIds") || "[]");
      if (p.syncId && !old.some(function(x){ return x.uid === p.syncId; })) {
        old.push({ uid: p.syncId, name: p.name || "", at: Date.now() });
        localStorage.setItem("sgkOldGuestIds", JSON.stringify(old.slice(-5)));
      }
    } catch(e){}
  }

  function mergeOldIntoNew(newSyncId, newName){
    try {
      var old = JSON.parse(localStorage.getItem("sgkOldGuestIds") || "[]");
      if (!old.length) return;
      var oldNames = [];
      old.forEach(function(x){
        if (x.name && x.name.toLowerCase() !== String(newName || "").toLowerCase()) {
          oldNames.push(x.name);
        }
      });
      var payload = {
        uid: newSyncId,
        name: newName,
        oldUid: old.length ? old[old.length - 1].uid : "",
        oldNames: oldNames
      };
      fetch(API_BASE + "/api/leaderboard/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(function(){});
    } catch(e){}
  }

  // Expose helpers so afterAuthSuccess can call them
  window.sgkRememberGuestIdentity = rememberGuestIdentity;
  window.sgkMergeOldIntoSync = mergeOldIntoNew;

  // Remember guest identity before account creation/login
  var origAfter = (typeof afterAuthSuccess === "function") ? afterAuthSuccess : null;
  if (origAfter && !window.__sgkAfterWrappedV47) {
    window.__sgkAfterWrappedV47 = true;
    afterAuthSuccess = async function(auth, opts){
      try { mergeOldIntoNew(auth.syncId, auth.name || auth.username); } catch(e){}
      return origAfter(auth, opts);
    };
  }
})();


/* SCORE_PROMPT_AVATAR_V48 */
(function(){
  if (window.__sgkScorePromptV48) return;
  window.__sgkScorePromptV48 = true;

  var st = document.createElement("style");
  st.id = "sgk-score-modal-style";
  st.textContent = `
  .sgkm-backdrop{position:fixed;inset:0;z-index:9996;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}
  .sgkm-card{width:100%;max-width:350px;background:var(--card);color:var(--ink);border:2px solid #F2C14E;border-radius:18px;padding:18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.4);animation:sgkmPop .22s ease both}
  @keyframes sgkmPop{from{transform:scale(.88);opacity:0}to{transform:scale(1);opacity:1}}
  .sgkm-av{width:64px;height:64px;border-radius:50%;border:3px solid #F2C14E;margin:0 auto 8px;overflow:hidden;display:grid;place-items:center;background:#132A63;color:#F2C14E;font:700 22px Georgia,serif}
  .sgkm-av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
  .sgkm-title{font:700 19px/1.25 Georgia,serif;color:#132A63}
  :root.dark .sgkm-title{color:#F2C14E}
  .sgkm-sub{font-size:14px;opacity:.85;margin-top:4px}
  .sgkm-score{font:800 28px/1.2 Georgia,serif;color:var(--pen);margin:8px 0}
  .sgkm-btn{width:100%!important;margin-top:10px!important;padding:12px!important;border-radius:12px!important;border:2px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:800;font-size:15px!important;text-align:center!important;cursor:pointer}
  .sgkm-btn.no{background:transparent!important;color:var(--ink)!important;border:1px solid var(--line)!important;font-weight:600}
  .lb-avatar-img{width:28px;height:28px;border-radius:50%;object-fit:cover;vertical-align:middle;border:2px solid var(--pen);display:inline-block}
  `;
  document.head.appendChild(st);

  function getAvatarVal(p){
    if (!p) return "G";
    return p.avatarPhoto || p.avatar || "G";
  }

  function avatarPreviewHTML(p){
    var av = getAvatarVal(p);
    if (String(av).indexOf("data:image") === 0 || String(av).indexOf("http") === 0) {
      return '<img src="' + av + '" alt="avatar">';
    }
    return '<span>' + escQA(av) + '</span>';
  }

  // Sync avatar to leaderboard whenever profile is saved
  var origSave = window.save || save;
  if (!window.__sgkSaveWrappedV48) {
    window.__sgkSaveWrappedV48 = true;
    window.save = function(k, v){
      origSave(k, v);
      if (k === "profile" && v && typeof v === "object") {
        try {
          if (v.syncId || v.name) {
            fetch(API_BASE + "/api/leaderboard/avatar", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: v.syncId || "", name: v.name || "", avatar: getAvatarVal(v) })
            }).catch(function(){});
          }
        } catch(e){}
      }
    };
    try { save = window.save; } catch(e){}
  }

  window.sgkSubmitScoreToBoard = async function(score, total, label){
    try {
      var p = (typeof profile !== "undefined" && profile) ? profile : {};
      if (!p.name) {
        var nm = prompt("Enter your name for the leaderboard:", p.name || "Player");
        if (!nm) return false;
        p.name = nm.trim().slice(0, 24);
        origSave("profile", p);
      }
      var payload = {
        name: p.name || "Player",
        score: Number(score) || 0,
        total: Number(total) || 0,
        avatar: getAvatarVal(p),
        level: p.level || 1,
        streak: p.streak || 0,
        uid: p.syncId || ""
      };
      var r = await fetch(API_BASE + "/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      if (typeof toast === "function") toast("Score added to Leaderboard!");
      return true;
    } catch(e) {
      try {
        if (typeof pendingScores !== "undefined" && Array.isArray(pendingScores)) {
          pendingScores.push({ name: (profile && profile.name) || "Player", score: score, total: total });
          if (typeof origSave === "function") origSave("pendingScores", pendingScores);
        }
      } catch(e2){}
      if (typeof toast === "function") toast("Saved offline - will sync when online");
      return false;
    }
  };

  window.sgkAskAddScore = function(score, total, label){
    try {
      var old = document.getElementById("sgkm-backdrop");
      if (old) old.remove();
      var p = (typeof profile !== "undefined" && profile) ? profile : {};
      var bd = document.createElement("div");
      bd.id = "sgkm-backdrop";
      bd.className = "sgkm-backdrop";
      bd.innerHTML =
        '<div class="sgkm-card">' +
          '<div class="sgkm-av">' + avatarPreviewHTML(p) + '</div>' +
          '<div class="sgkm-title">Add Score to Leaderboard?</div>' +
          '<div class="sgkm-sub">' + escQA(p.name || "Player") + (label ? ' - ' + escQA(label) : '') + '</div>' +
          '<div class="sgkm-score">' + score + ' / ' + total + '</div>' +
          '<button type="button" class="sgkm-btn" id="sgkm-yes">Yes, Add Score</button>' +
          '<button type="button" class="sgkm-btn no" id="sgkm-no">No, Thanks</button>' +
        '</div>';
      document.body.appendChild(bd);

      bd.querySelector("#sgkm-yes").onclick = async function(){
        bd.remove();
        await window.sgkSubmitScoreToBoard(score, total, label);
      };
      bd.querySelector("#sgkm-no").onclick = function(){ bd.remove(); };
    } catch(e){}
  };

  // Override end() for Normal / Daily / Mixed / Category quizzes
  window.end = function(){
    var n = G.list.length;
    if (G.practice) return G.name === "Mistakes" ? home() : studyMenu();

    stats.games++; stats.right += G.right; stats.total += n;
    stats.best[G.name] = Math.max(stats.best[G.name] || 0, G.score);
    origSave("stats", stats);

    var xpGained = 0;
    try { xpGained = updateStreakAndXP(G); } catch(e){}

    clear(G.score + " points");
    add("p", "You got " + G.right + " of " + n + " correct.");
    add("p", "+" + xpGained + " XP - Level " + profile.level + " - Streak " + profile.streak);

    btn("Share score", async function(){
      var txt = "I scored " + G.score + " points (" + G.right + "/" + n + ") in Smart GK (" + G.name + ")! Streak: " + profile.streak;
      try {
        if (navigator.share) await navigator.share({ title: "Smart GK", text: txt });
        else { await navigator.clipboard.writeText(txt); if (typeof toast === "function") toast("Score copied"); }
      } catch(e){}
    });

    if (G.missed && G.missed.length) {
      add("h2", "Review your misses");
      G.missed.forEach(function(m){
        var pEl = add("p"); pEl.className = "review-qa"; pEl.innerHTML = qaHTML(m[0], m[1]);
      });
    }

    if (G.score > 0) {
      add("h2", "Online leaderboard");
      btn("Add Score to Leaderboard", function(){ window.sgkAskAddScore(G.score, n, G.name); }, "main");
      setTimeout(function(){ window.sgkAskAddScore(G.score, n, G.name); }, 400);
    }

    btn("Go back", home, "main");
  };
  try { end = window.end; } catch(e){}

  // Wrap Robot Mode finish to ask score
  if (typeof window.robotEndMatch === "function" && !window.__sgkRobotEndWrappedV48) {
    window.__sgkRobotEndWrappedV48 = true;
    var origRobotEnd = window.robotEndMatch;
    window.robotEndMatch = function(M, playerWon){
      var res = origRobotEnd.apply(this, arguments);
      if (M && typeof M.playerScore === "number") {
        setTimeout(function(){
          window.sgkAskAddScore(M.playerScore, M.totalNormal || 5, "Robot Lv " + M.level);
        }, 500);
      }
      return res;
    };
  }

  // Wrap Multiplayer / Team results to ask local player's score
  if (typeof window.__sgkShowDrawResults === "function" && !window.__sgkMpEndWrappedV48) {
    window.__sgkMpEndWrappedV48 = true;
    var origMpDraw = window.__sgkShowDrawResults;
    window.__sgkShowDrawResults = function(){
      var res = origMpDraw.apply(this, arguments);
      try {
        if (typeof mpRoom !== "undefined" && mpRoom && typeof mpGetUid === "function") {
          var me = mpRoom.players && mpRoom.players[mpGetUid()];
          if (me) setTimeout(function(){ window.sgkAskAddScore(me.score || 0, (mpRoom.questions && mpRoom.questions.length) || mpRoom.totalQuestions || 5, "Friends Room"); }, 600);
        }
      } catch(e){}
      return res;
    };
  }

  // Ensure leaderboard renders profile avatars (including uploaded photos)
  if (typeof window.leaderboardScreen === "function" && !window.__sgkLbAvWrappedV48) {
    window.__sgkLbAvWrappedV48 = true;
    var origLb = window.leaderboardScreen;
    window.leaderboardScreen = function(scope){
      origLb.apply(this, arguments);
      setTimeout(function(){
        try {
          var p = (typeof profile !== "undefined" && profile) ? profile : {};
          var myName = String(p.name || "").trim().toLowerCase();
          document.querySelectorAll(".profile-card, .item-card").forEach(function(card){
            var txt = card.innerText || "";
            if (!txt) return;
            // Replace default graduation cap for own name or any known entry with profile avatar
            if (myName && txt.toLowerCase().indexOf(myName) >= 0 && !card.querySelector("img.lb-avatar-img")) {
              var firstSpan = card.querySelector(".profile-top span");
              if (firstSpan) {
                var oldAv = firstSpan.querySelector("span, img");
                var avHtml = avatarPreviewHTML(p);
                if (avHtml.indexOf("<img") === 0) {
                  var img = document.createElement("img");
                  img.className = "lb-avatar-img";
                  img.src = getAvatarVal(p);
                  img.style.marginRight = "6px";
                  if (oldAv) oldAv.replaceWith(img); else firstSpan.prepend(img);
                } else {
                  // emoji avatar
                  if (oldAv && oldAv.tagName !== "IMG") oldAv.textContent = getAvatarVal(p);
                }
              }
            }
          });
        } catch(e){}
      }, 250);
    };
    try { leaderboardScreen = window.leaderboardScreen; } catch(e){}
  }
})();


/* SCORE_SUBMIT_FIX_V50 */
(function(){
  if (window.__sgkScoreSubmitV50) return;
  window.__sgkScoreSubmitV50 = true;

  window.sgkSubmitScoreToBoard = async function(score, total, label){
    try {
      var p = (typeof profile !== "undefined" && profile) ? profile : {};
      // Ensure name exists
      if (!p.name) {
        var nm = prompt("Enter your name for leaderboard:", "Player");
        if (!nm) return false;
        p.name = nm.trim().slice(0, 24);
        try { save("profile", p); } catch(e){}
      }
      // Ensure stable uid (account syncId or local guest id)
      if (!p.syncId) {
        p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        try { save("profile", p); } catch(e){}
      }

      var av = p.avatarPhoto || p.avatar || "G";
      var payload = {
        name: String(p.name || "Player").slice(0, 24),
        score: Number(score) || 0,
        total: Number(total) || 0,
        avatar: av,
        level: p.level || 1,
        streak: p.streak || 0,
        uid: String(p.syncId || "")
      };

      var r = await fetch(API_BASE + "/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      if (typeof toast === "function") toast("Score added to Leaderboard!");
      return true;
    } catch(e) {
      if (typeof toast === "function") toast("Could not add score: " + (e.message || "offline"));
      return false;
    }
  };

  // Wrap save() to push avatar changes to leaderboard too
  var origSave = window.save || save;
  if (!window.__sgkSaveWrapV50) {
    window.__sgkSaveWrapV50 = true;
    window.save = function(k, v){
      origSave(k, v);
      if (k === "profile" && v && typeof v === "object" && (v.syncId || v.name)) {
        try {
          fetch(API_BASE + "/api/leaderboard/avatar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uid: v.syncId || "",
              name: v.name || "",
              avatar: v.avatarPhoto || v.avatar || "G"
            })
          }).catch(function(){});
        } catch(e){}
      }
    };
    try { save = window.save; } catch(e){}
  }
})();


/* SCORE_PROMPT_V51 */
(function(){
  if (window.__sgkScorePromptV51) return;
  window.__sgkScorePromptV51 = true;

  var modalOpen = false;
  var lastPromptSig = "";

  function escS(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }

  var st = document.createElement("style");
  st.id = "sgk-score-v51-style";
  st.textContent = `
  .sgkq-backdrop{position:fixed;inset:0;z-index:20000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
  .sgkq-card{width:100%;max-width:350px;background:var(--card);color:var(--ink);border:2px solid #F2C14E;border-radius:18px;padding:18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.45)}
  .sgkq-av{width:68px;height:68px;border-radius:50%;border:3px solid #F2C14E;margin:0 auto 8px;overflow:hidden;display:grid;place-items:center;background:#132A63;color:#F2C14E;font:700 24px Georgia,serif}
  .sgkq-av img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
  .sgkq-title{font:700 19px/1.25 Georgia,serif;color:#132A63}
  :root.dark .sgkq-title{color:#F2C14E}
  .sgkq-sub{font-size:14px;opacity:.85;margin-top:4px}
  .sgkq-score{font:800 30px/1.2 Georgia,serif;color:var(--pen);margin:8px 0}
  .sgkq-btn{width:100%!important;margin-top:10px!important;padding:12px!important;border-radius:12px!important;border:2px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:800;font-size:15px!important;text-align:center!important;cursor:pointer}
  .sgkq-btn.no{background:transparent!important;color:var(--ink)!important;border:1px solid var(--line)!important;font-weight:600}
  `;
  document.head.appendChild(st);

  function getProfileSafe(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }

  function avatarInner(p){
    var av = p.avatarPhoto || p.avatar || "G";
    if (String(av).indexOf("data:image") === 0 || String(av).indexOf("http") === 0) {
      return '<img src="' + av + '" alt="avatar">';
    }
    return '<span>' + escS(av) + '</span>';
  }

  async function submitScore(score, total, label){
    try {
      var p = getProfileSafe();
      if (!p.name) {
        var nm = prompt("Enter your name for the leaderboard:", "Player");
        if (!nm) return false;
        p.name = nm.trim().slice(0, 24);
        try { save("profile", p); } catch(e){}
      }
      if (!p.syncId) {
        p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        try { save("profile", p); } catch(e){}
      }
      var payload = {
        name: String(p.name || "Player").slice(0, 24),
        score: Number(score) || 0,
        total: Number(total) || 0,
        avatar: p.avatarPhoto || p.avatar || "G",
        level: p.level || 1,
        streak: p.streak || 0,
        uid: String(p.syncId || "")
      };
      var r = await fetch(API_BASE + "/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      if (typeof toast === "function") toast("Score added to Leaderboard!");
      return true;
    } catch(e) {
      if (typeof toast === "function") toast("Could not add score (offline?)");
      return false;
    }
  }

  function openPrompt(score, total, label){
    try {
      if (modalOpen) return;
      if (!total || total <= 0) total = 5;
      var old = document.getElementById("sgkq-backdrop");
      if (old) old.remove();
      modalOpen = true;
      var p = getProfileSafe();

      var bd = document.createElement("div");
      bd.id = "sgkq-backdrop";
      bd.className = "sgkq-backdrop";
      bd.innerHTML =
        '<div class="sgkq-card">' +
          '<div class="sgkq-av">' + avatarInner(p) + '</div>' +
          '<div class="sgkq-title">Add Score to Leaderboard?</div>' +
          '<div class="sgkq-sub">' + escS(p.name || "Player") + (label ? ' - ' + escS(label) : '') + '</div>' +
          '<div class="sgkq-score">' + escS(score) + ' / ' + escS(total) + '</div>' +
          '<button type="button" class="sgkq-btn" id="sgkq-yes">Yes, Add Score</button>' +
          '<button type="button" class="sgkq-btn no" id="sgkq-no">No, Thanks</button>' +
        '</div>';
      document.body.appendChild(bd);

      function close(){
        modalOpen = false;
        try { bd.remove(); } catch(e){}
      }
      bd.querySelector("#sgkq-yes").onclick = async function(){
        close();
        await submitScore(score, total, label);
      };
      bd.querySelector("#sgkq-no").onclick = close;
    } catch(e){
      modalOpen = false;
    }
  }

  // Override old prompt function so old end() calls use this reliable modal
  window.sgkAskAddScore = function(score, total, label){
    if (!modalOpen) openPrompt(score, total, label);
  };

  // Track Robot state while playing
  function scanRobot(){
    if (document.getElementById("rb-match-root")) {
      var roundEl = document.querySelector("#rb-match-root .rb-round");
      if (roundEl) {
        var m = (roundEl.textContent || "").match(/Q\s*\d+\s*\/\s*(\d+)/i);
        if (m) window.__sgkRobotTotal = Number(m[1]);
      }
      var scEl = document.getElementById("rb-my-score");
      if (scEl) window.__sgkRobotScore = Number(scEl.textContent) || 0;
    }
  }

  // Track Team state while playing
  function scanTeam(){
    var info = document.getElementById("team-timer-info");
    if (info) {
      var mt = (info.textContent || "").match(/Team\s+([A-D])/i);
      if (mt) window.__sgkTeamLetter = mt[1].toUpperCase();
    }
    var h2 = document.querySelector("#app h2");
    if (h2) {
      var mq = (h2.textContent || "").match(/Q\s*\d+\s*\/\s*(\d+)/i);
      if (mq) window.__sgkTeamTotal = Number(mq[1]);
    }
    if (window.__sgkTeamLetter) {
      document.querySelectorAll("#app .profile-card").forEach(function(card){
        var t = card.innerText || "";
        if (t.indexOf("Team " + window.__sgkTeamLetter) >= 0) {
          var mm = t.match(/(\d+)\s*pts/i);
          if (mm) window.__sgkTeamScore = Number(mm[1]);
        }
      });
    }
  }

  // Track Friends room state while playing
  function scanFriends(){
    var h2 = document.querySelector("#app h2");
    var h2txt = h2 ? (h2.textContent || "") : "";
    if (/^Q\s*\d+\s*\/\s*\d+/.test(h2txt) && !document.getElementById("rb-match-root")) {
      var mf = h2txt.match(/^Q\s*\d+\s*\/\s*(\d+)/);
      if (mf) window.__sgkFriendsTotal = Number(mf[1]);
      var p = getProfileSafe();
      var myName = String(p.name || "").toLowerCase();
      if (myName) {
        document.querySelectorAll("#app .profile-card, #app .item-card").forEach(function(card){
          var t = (card.innerText || "").toLowerCase();
          if (t.indexOf(myName) >= 0) {
            var mm = t.match(/(\d+)\s*pts/);
            if (mm) window.__sgkFriendsScore = Number(mm[1]);
          }
        });
      }
    }
  }

  function scanResults(){
    if (modalOpen) return;
    var appEl = document.getElementById("app");
    if (!appEl) return;
    var txtAll = appEl.innerText || "";
    var h2 = appEl.querySelector("h2");
    var h2txt = h2 ? (h2.textContent || "") : "";

    // 1) Robot results
    if (document.getElementById("rb-end-root")) {
      var score = window.__sgkRobotScore || 0;
      var total = window.__sgkRobotTotal || 5;
      var sig = "robot:" + score + "/" + total + ":" + ((document.getElementById("rb-end-root").innerText || "").slice(0, 60));
      if (sig !== lastPromptSig) {
        lastPromptSig = sig;
        openPrompt(score, total, "Robot Mode");
      }
      return;
    }

    // 2) Team results
    if (/Final Team Results/i.test(txtAll)) {
      var score = window.__sgkTeamScore || 0;
      var total = window.__sgkTeamTotal || 5;
      var sig = "team:" + (window.__sgkTeamLetter || "?") + ":" + score + "/" + total;
      if (sig !== lastPromptSig) {
        lastPromptSig = sig;
        openPrompt(score, total, "Team Mode");
      }
      return;
    }

    // 3) Friends room results
    if (/Final Results/i.test(txtAll) || /Final Results/i.test(h2txt)) {
      var score = window.__sgkFriendsScore || 0;
      var total = window.__sgkFriendsTotal || 0;
      try {
        if (typeof window.mpRoom !== "undefined" && window.mpRoom && typeof window.mpGetUid === "function") {
          var me = window.mpRoom.players && window.mpRoom.players[window.mpGetUid()];
          if (me) {
            score = me.score || score;
            total = (window.mpRoom.questions && window.mpRoom.questions.length) || window.mpRoom.totalQuestions || total;
          }
        }
      } catch(e){}
      if (!total) total = 5;
      var sig = "friends:" + score + "/" + total + ":" + h2txt.slice(0, 40);
      if (sig !== lastPromptSig) {
        lastPromptSig = sig;
        openPrompt(score, total, "Friends Room");
      }
      return;
    }

    // 4) Normal quiz results
    var mPoints = txtAll.match(/(\d+)\s+points/i);
    var mCorrect = txtAll.match(/You got (\d+) of (\d+) correct/i);
    if (mCorrect && (mPoints || /Share score|Online leaderboard|Review your misses/i.test(txtAll))) {
      var score = mPoints ? Number(mPoints[1]) : Number(mCorrect[1]) * 10;
      var total = Number(mCorrect[2]);
      var sig = "quiz:" + score + "/" + total;
      if (sig !== lastPromptSig) {
        lastPromptSig = sig;
        openPrompt(score, total, "Quiz");
      }
      return;
    }

    // Reset signature when back on home or start screen so next game can prompt again
    if (/Pick a quiz/i.test(h2txt) || (document.getElementById("start") && !document.getElementById("start").hidden)) {
      lastPromptSig = "";
    }
  }

  setInterval(function(){
    try {
      scanRobot();
      scanTeam();
      scanFriends();
      scanResults();
    } catch(e){}
  }, 600);

  // Also expose a manual helper
  window.sgkShowScorePrompt = openPrompt;
})();


/* AVATAR_EVERYWHERE_V52 */
(function(){
  if (window.__sgkAvatarEverywhereV52) return;
  window.__sgkAvatarEverywhereV52 = true;

  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avatarVal(p){
    p = p || getP();
    return p.avatarPhoto || p.avatar || "G";
  }
  function avatarHTML(p, size){
    var av = avatarVal(p);
    var s = size || 30;
    if (String(av).indexOf("data:image") === 0 || String(av).indexOf("http") === 0) {
      return '<img src="' + av + '" alt="avatar" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;border:2px solid var(--pen)">';
    }
    return '<span style="display:inline-flex;width:' + s + 'px;height:' + s + 'px;align-items:center;justify-content:center;font-size:' + Math.round(s * 0.7) + 'px;vertical-align:middle">' + String(av).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }) + '</span>';
  }

  // Always send latest avatar/name/uid with score and live pings
  var origFetch = window.fetch;
  if (!window.__sgkAvatarFetchV52) {
    window.__sgkAvatarFetchV52 = true;
    window.fetch = function(url, opts){
      try {
        if (typeof url === "string" && opts && typeof opts.body === "string" &&
            (url.indexOf("/api/score") >= 0 || url.indexOf("/api/live/ping") >= 0 || url.indexOf("/api/room/join") >= 0 || url.indexOf("/api/team/join") >= 0)) {
          var b = JSON.parse(opts.body);
          var p = getP();
          if (!b.avatar) b.avatar = avatarVal(p);
          if (!b.name && p.name) b.name = p.name;
          if (!b.uid && p.syncId) b.uid = p.syncId;
          opts.body = JSON.stringify(b);
        }
      } catch(e){}
      return origFetch.apply(this, arguments);
    };
  }

  // Repair avatars on Friend Rooms / Team screens / Leaderboard rows using latest profile
  function patchVisibleAvatars(){
    try {
      var p = getP();
      var av = avatarVal(p);
      var myName = String(p.name || "").trim().toLowerCase();
      if (!myName) return;

      function fixSpan(el){
        if (!el) return;
        var first = el.querySelector(".profile-top > span:first-child");
        if (!first) return;
        var target = first.querySelector("span, img");
        if (!target) return;
        var html;
        if (String(av).indexOf("data:image") === 0 || String(av).indexOf("http") === 0) {
          var img = target.tagName === "IMG" ? target : document.createElement("img");
          img.src = av;
          img.className = "lb-avatar-img";
          img.style.cssText = "width:28px;height:28px;border-radius:50%;object-fit:cover;vertical-align:middle;border:2px solid var(--pen);margin-right:6px";
          if (target.tagName !== "IMG") target.replaceWith(img);
        } else {
          if (target.tagName === "IMG") {
            var sp = document.createElement("span");
            sp.textContent = av;
            sp.style.marginRight = "6px";
            target.replaceWith(sp);
          } else {
            target.textContent = av;
          }
        }
      }

      // Leaderboard rows + live rows where my name appears
      document.querySelectorAll(".profile-card, .item-card, .team-res-card").forEach(function(card){
        var txt = (card.innerText || "").toLowerCase();
        if (txt.indexOf(myName) >= 0) fixSpan(card);
      });
    } catch(e){}
  }

  setInterval(patchVisibleAvatars, 900);

  // ---------------- Custom room create UI with multi-subject + 1-20 count ----------------
  window.__sgkRoomCategoriesUI = function(container, defaults){
    try {
      var cats = ["Math", "Science", "English", "History"];
      var selected = new Set(defaults && defaults.categories ? defaults.categories : []);
      var count = defaults && defaults.count ? defaults.count : 5;

      var wrap = document.createElement("div");
      wrap.style.cssText = "margin-top:10px;display:flex;flex-direction:column;gap:10px";

      var title = document.createElement("p");
      title.textContent = "Choose subjects (tap to select one or more):";
      title.style.margin = "0";
      wrap.appendChild(title);

      var chipRow = document.createElement("div");
      chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
      cats.forEach(function(cat){
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = cat;
        b.dataset.cat = cat;
        b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
        if (selected.has(cat)) { b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
        b.onclick = function(){
          if (selected.has(cat)) { selected.delete(cat); b.style.background = "var(--card)"; b.style.color = "var(--ink)"; b.style.borderColor = "var(--line)"; }
          else { selected.add(cat); b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
        };
        chipRow.appendChild(b);
      });
      wrap.appendChild(chipRow);

      var mixedBtn = document.createElement("button");
      mixedBtn.type = "button";
      mixedBtn.textContent = "Use Mixed (all subjects)";
      mixedBtn.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:left";
      mixedBtn.onclick = function(){
        if (selected.size) {
          selected.clear();
          chipRow.querySelectorAll("button").forEach(function(x){ x.style.background = "var(--card)"; x.style.color = "var(--ink)"; x.style.borderColor = "var(--line)"; });
        } else {
          selected.add("__MIXED__");
        }
      };
      wrap.appendChild(mixedBtn);

      var countLabel = document.createElement("p");
      countLabel.textContent = "Number of questions (1 - 20): " + count;
      countLabel.style.margin = "4px 0 0";
      wrap.appendChild(countLabel);

      var range = document.createElement("input");
      range.type = "range";
      range.min = "1";
      range.max = "20";
      range.step = "1";
      range.value = String(count);
      range.style.width = "100%";
      range.oninput = function(){ count = Number(range.value) || 5; countLabel.textContent = "Number of questions (1 - 20): " + count; };
      wrap.appendChild(range);

      container.appendChild(wrap);

      return {
        getCategories: function(){
          if (!selected.size) return ["Mixed"];
          if (selected.has("__MIXED__")) return ["Mixed"];
          return Array.from(selected);
        },
        getCount: function(){ return count; }
      };
    } catch(e){
      return { getCategories: function(){ return ["Mixed"]; }, getCount: function(){ return 5; } };
    }
  };

  // Wrap createRoomScreen if present to allow multi-subject + 1-20
  function wrapCreateRoom(){ return; /* v85 disabled old v52 wrapper */
    if (typeof window.createRoomScreen !== "function") return;
    if (window.createRoomScreen.__v52) return;
    var orig = window.createRoomScreen;
    window.createRoomScreen = function(){
      clear("Create Room");
      add("p", "Pick one or more subjects, then number of questions (1-20). Share the code with friends.");
      var holder = document.createElement("div");
      app.appendChild(holder);
      var ui = window.__sgkRoomCategoriesUI(holder, { categories: [], count: 5 });

      btn("Create Room", async function(){
        var cats = ui.getCategories();
        var cnt = ui.getCount();
        try {
          var res = await api("/api/room/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uid: (typeof mpGetUid === "function") ? mpGetUid() : ((getP().syncId) || ""),
              name: (getP().name) || "Guest",
              avatar: avatarVal(getP()),
              categories: cats,
              category: cats[0],
              count: cnt
            })
          });
          window.mpRoom = res.room;
          if (typeof showLobby === "function") showLobby();
        } catch(e) { toast("Create failed: " + (e.message || "")); }
      }, "main");
      btn("Go back", multiplayerMenu);
    };
    window.createRoomScreen.__v52 = true;
    try { createRoomScreen = window.createRoomScreen; } catch(e){}
  }

  // Wrap teamCreateScreen similarly
  function wrapTeamCreate(){ return; /* v85 disabled old v52 wrapper */
    if (typeof window.createRoomScreen !== "function" && typeof window.createRoomScreen !== "function") {}
    if (typeof window.teamCreateScreen !== "function") return;
    if (window.teamCreateScreen.__v52) return;
    var origT = window.teamCreateScreen;
    window.teamCreateScreen = function(){
      clear("Create Team Match");
      add("p", "You will be Team A Head. Pick subjects (1-20 questions) and team settings.");
      var holder = document.createElement("div");
      app.appendChild(holder);
      var ui = window.__sgkRoomCategoriesUI(holder, { categories: [], count: 5 });

      add("p", "Number of teams:");
      var teamSel = document.createElement("select");
      teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
      [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
      app.append(teamSel);

      add("p", "Players per team:");
      var pptSel = document.createElement("select");
      pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
      [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
      app.append(pptSel);

      btn("Create Team Match", async function(){
        var cats = ui.getCategories();
        var cnt = ui.getCount();
        try {
          var res = await api("/api/team/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uid: (typeof teamGetUid === "function") ? teamGetUid() : ((getP().syncId) || ""),
              name: (getP().name) || "Guest",
              avatar: avatarVal(getP()),
              categories: cats,
              category: cats[0],
              count: cnt,
              teamCount: Number(teamSel.value),
              playersPerTeam: Number(pptSel.value)
            })
          });
          window.teamRoom = res.room;
          if (typeof showTeamLobby === "function") showTeamLobby();
        } catch(e) { toast("Create failed: " + (e.message || "")); }
      }, "main");
      btn("Go back", teamMenu);
    };
    window.teamCreateScreen.__v52 = true;
    try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
  }

  setTimeout(function(){ wrapCreateRoom(); wrapTeamCreate(); }, 900);
  setInterval(function(){ wrapCreateRoom(); wrapTeamCreate(); patchVisibleAvatars(); }, 1500);
})();


/* START_WELCOME_NAME_V53 */
(function(){
  if (window.__sgkStartWelcomeV53) return;
  window.__sgkStartWelcomeV53 = true;

  function escW(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }

  function getProfileSafe(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }

  function updateStartWelcome(){
    try {
      var startEl = document.getElementById("start");
      if (!startEl) return;

      var p = getProfileSafe();
      var rawName = String(p.name || "").trim();
      var isGuest = !p.accountUsername && (!rawName || rawName.toLowerCase() === "guest" || rawName.toLowerCase() === "guest player");
      var niceName = rawName && rawName.toLowerCase() !== "guest" && rawName.toLowerCase() !== "guest player" ? rawName : "";

      var subtitle = "Test your knowledge";
      var welcomeLine = "";

      if (niceName) {
        welcomeLine = (isGuest ? "Welcome, " : "Welcome back, ") + niceName + " 🥰";
      } else {
        welcomeLine = "Welcome, Player ✨";
      }

      // Find the existing subtitle <p>
      var ps = startEl.querySelectorAll("p");
      if (ps && ps.length) {
        ps[0].textContent = welcomeLine;
        ps[0].style.fontWeight = "700";
        ps[0].style.color = "#F2C14E";
        ps[0].style.fontSize = "19px";
        ps[0].style.marginTop = "8px";
      }

      // Add a small tagline line under it if not already added
      if (!startEl.querySelector(".start-tagline")) {
        var tag = document.createElement("p");
        tag.className = "start-tagline";
        tag.textContent = subtitle;
        tag.style.color = "#cdd9f5";
        tag.style.fontSize = "14.5px";
        tag.style.marginTop = "4px";
        if (ps && ps[0] && ps[0].parentNode) ps[0].parentNode.insertBefore(tag, ps[0].nextSibling);
      }
    } catch(e){}
  }

  setInterval(updateStartWelcome, 900);
  document.addEventListener("DOMContentLoaded", updateStartWelcome);
  setTimeout(updateStartWelcome, 300);
  setTimeout(updateStartWelcome, 1200);

  // Also refresh when returning to Start screen via "Go back to Start"
  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "").trim();
      if (/Back to Start|Go back to Start/i.test(t)) {
        setTimeout(updateStartWelcome, 200);
      }
    } catch(e){}
  }, true);
})();


/* START_WELCOME_EMOJI_V54 */
(function(){
  if (window.__sgkStartEmojiV54) return;
  window.__sgkStartEmojiV54 = true;

  function getProfileSafe(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }

  function updateStartWelcomeEmoji(){
    try {
      var startEl = document.getElementById("start");
      if (!startEl) return;

      var p = getProfileSafe();
      var rawName = String(p.name || "").trim();
      var isGuest = !p.accountUsername && (!rawName || rawName.toLowerCase() === "guest" || rawName.toLowerCase() === "guest player");
      var niceName = rawName && rawName.toLowerCase() !== "guest" && rawName.toLowerCase() !== "guest player" ? rawName : "";

      var ps = startEl.querySelectorAll("p");
      if (!ps || !ps.length) return;

      // Only touch the first paragraph which holds the welcome line
      var line = "";
      if (niceName) {
        line = (isGuest ? "\uD83E\uDD70 Welcome, " : "\uD83E\uDD70 Welcome back, ") + niceName;
      } else {
        line = "\u2728 Welcome, Player";
      }

      ps[0].textContent = line;
      ps[0].style.fontWeight = "700";
      ps[0].style.color = "#F2C14E";
      ps[0].style.fontSize = "19px";
      ps[0].style.marginTop = "8px";
    } catch(e){}
  }

  setInterval(updateStartWelcomeEmoji, 900);
  document.addEventListener("DOMContentLoaded", updateStartWelcomeEmoji);
  setTimeout(updateStartWelcomeEmoji, 300);
  setTimeout(updateStartWelcomeEmoji, 1200);

  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "").trim();
      if (/Back to Start|Go back to Start/i.test(t)) setTimeout(updateStartWelcomeEmoji, 200);
    } catch(e){}
  }, true);
})();


/* START_WELCOME_NO_EMOJI_V55 */
(function(){
  if (window.__sgkStartNoEmojiV55) return;
  window.__sgkStartNoEmojiV55 = true;

  function getProfileSafe(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }

  function updateStartWelcome(){
    try {
      var startEl = document.getElementById("start");
      if (!startEl) return;

      var p = getProfileSafe();
      var rawName = String(p.name || "").trim();
      var isGuest = !p.accountUsername && (!rawName || rawName.toLowerCase() === "guest" || rawName.toLowerCase() === "guest player");
      var niceName = rawName && rawName.toLowerCase() !== "guest" && rawName.toLowerCase() !== "guest player" ? rawName : "";

      var line = "";
      if (niceName) {
        line = (isGuest ? "Welcome, " : "Welcome back, ") + niceName;
      } else {
        line = "Welcome, Player";
      }

      var ps = startEl.querySelectorAll("p");
      if (ps && ps.length) {
        ps[0].textContent = line;
        ps[0].style.fontWeight = "700";
        ps[0].style.color = "#F2C14E";
        ps[0].style.fontSize = "19px";
        ps[0].style.marginTop = "8px";
      }
    } catch(e){}
  }

  setInterval(updateStartWelcome, 900);
  document.addEventListener("DOMContentLoaded", updateStartWelcome);
  setTimeout(updateStartWelcome, 300);
  setTimeout(updateStartWelcome, 1200);

  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "").trim();
      if (/Back to Start|Go back to Start/i.test(t)) setTimeout(updateStartWelcome, 200);
    } catch(e){}
  }, true);
})();


/* REMOVE_PRESENCE_V60 */
(function(){
  function clean(){
    try {
      document.querySelectorAll(".sgk-active-dot, .sgk-lastseen, .sgk-presence-line, .sgk-dot, .sgk-presence-text")
        .forEach(function(el){ el.remove(); });
    } catch(e){}
  }
  clean();
  setInterval(clean, 2500);
})();


/* CHAT_CLIENT_V61 */
(function(){
  if (window.__sgkChatV61) return;
  window.__sgkChatV61 = true;

  var pollTimer = null;
  var currentMode = "global"; // "global" or "dm"
  var currentOther = null;
  var lastMsgSig = "";

  var st = document.createElement("style");
  st.id = "sgk-chat-style";
  st.textContent = `
  .chat-tabs{display:flex;gap:8px;margin-bottom:10px}
  .chat-tabs button{flex:1;margin:0!important;padding:10px!important;border-radius:10px!important;border:1.5px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important;font-weight:700;font-size:13.5px!important;text-align:center!important;cursor:pointer}
  .chat-tabs button.active{background:#132A63!important;color:#F2C14E!important;border-color:#F2C14E!important}
  .chat-box{height:52vh;overflow-y:auto;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--card);display:flex;flex-direction:column;gap:8px}
  .chat-row{display:flex;gap:8px;align-items:flex-end;max-width:100%}
  .chat-row.me{justify-content:flex-end}
  .chat-av{width:26px;height:26px;border-radius:50%;border:2px solid var(--line);background:#132A63;color:#F2C14E;display:grid;place-items:center;overflow:hidden;font-size:13px;flex-shrink:0}
  .chat-av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
  .chat-bubble{max-width:78%;padding:8px 12px;border-radius:16px;font-size:14.5px;line-height:1.4;background:var(--bg);border:1px solid var(--line);word-wrap:break-word}
  .chat-row.me .chat-bubble{background:#132A63;color:#fff;border:1px solid #F2C14E;border-bottom-right-radius:4px}
  .chat-row.other .chat-bubble{border-bottom-left-radius:4px}
  .chat-meta{font-size:10.5px;opacity:.65;margin-bottom:2px}
  .chat-input-row{display:flex;gap:8px;margin-top:10px}
  .chat-input-row input{flex:1;margin:0!important;padding:11px!important;border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important;font-size:15px}
  .chat-input-row button{width:auto!important;margin:0!important;padding:11px 16px!important;border-radius:10px!important;border:2px solid #F2C14E!important;background:#132A63!important;color:#F2C14E!important;font-weight:800;cursor:pointer;text-align:center!important}
  .chat-player-card{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-top:8px;cursor:pointer}
  .chat-player-av{width:38px;height:38px;border-radius:50%;border:2px solid #F2C14E;background:#132A63;color:#F2C14E;display:grid;place-items:center;overflow:hidden;flex-shrink:0}
  .chat-player-av img{width:100%;height:100%;object-fit:cover;border-radius:50%}
  `;
  document.head.appendChild(st);

  function escC(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return p.syncId;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escC(av) + '</span>';
  }
  function fmtTime(ts){
    try { var d = new Date(ts); return d.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}); } catch(e){ return ""; }
  }

  function stopChatPoll(){
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  function chatMenu(){
    stopChatPoll();
    clear("Chat");
    add("p", "Talk to all players in the Lobby or pick a player for a private chat.");

    btn("Chat with All Players (Lobby)", function(){ openChatRoom("global", null); }, "main");
    btn("Choose a Player (Private Chat)", choosePlayerScreen);
    btn("Go back", home, "main");
  }

  async function choosePlayerScreen(){
    stopChatPoll();
    clear("Choose a Player");
    add("p", "Tap a player to start a private chat.");
    var wrap = document.createElement("div");
    app.appendChild(wrap);
    wrap.innerHTML = '<p style="opacity:.7">Loading players...</p>';

    try {
      var r = await fetch(API_BASE + "/api/chat/players");
      var d = await r.json();
      var players = (d && d.players) || [];
      var me = myUid();
      players = players.filter(function (p) { return p && (p.uid || p.name) && !(p.uid && p.uid === me); });
      wrap.replaceChildren();
      if (!players.length) {
        wrap.innerHTML = '<p style="opacity:.75">No other players yet. Play a quiz or wait for friends to join.</p>';
      } else {
        players.forEach(function (p) {
          var card = document.createElement("div");
          card.className = "chat-player-card";
          card.innerHTML =
            '<div class="chat-player-av">' + avHtml(p.avatar) + '</div>' +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escC(p.name || "Player") + '</div>' +
              '<div style="font-size:12px;opacity:.75">Score: ' + (p.score || 0) + ' • Lv ' + (p.level || 1) + '</div>' +
            '</div>' +
            '<div style="color:var(--pen);font-weight:700;font-size:13px">Chat ›</div>';
          card.onclick = function(){
            var otherUid = p.uid || p.name;
            openChatRoom("dm", { uid: otherUid, name: p.name || "Player", avatar: p.avatar || "G" });
          };
          wrap.appendChild(card);
        });
      }
    } catch (e) {
      wrap.innerHTML = '<p style="opacity:.75">Could not load players (offline?).</p>';
    }
    btn("Go back", chatMenu, "main");
  }

  function buildChatHeader(other){
    var p = getP();
    var title = other ? ("Chat with " + other.name) : "Lobby (All Players)";
    clear(title);

    var tabs = document.createElement("div");
    tabs.className = "chat-tabs";
    var b1 = document.createElement("button");
    b1.textContent = "All Players";
    var b2 = document.createElement("button");
    b2.textContent = other ? ("Private: " + other.name) : "Private";
    b1.classList.toggle("active", currentMode === "global");
    b2.classList.toggle("active", currentMode === "dm");
    b1.onclick = function(){ openChatRoom("global", null); };
    b2.onclick = function(){
      if (other) openChatRoom("dm", other);
      else choosePlayerScreen();
    };
    tabs.append(b1, b2);
    app.appendChild(tabs);

    var box = document.createElement("div");
    box.id = "chat-box";
    box.className = "chat-box";
    app.appendChild(box);

    var row = document.createElement("div");
    row.className = "chat-input-row";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = other ? ("Message " + other.name + "...") : "Message all players...";
    inp.maxLength = 200;
    var send = document.createElement("button");
    send.textContent = "Send";
    async function doSend(){
      var text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      try {
        if (currentMode === "dm" && other) {
          await fetch(API_BASE + "/api/chat/dm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: myUid(), to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
        } else {
          await fetch(API_BASE + "/api/chat/global", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: myUid(), name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
        }
        await loadMessages();
      } catch(e) { if (typeof toast === "function") toast("Send failed - check internet"); }
    }
    send.onclick = doSend;
    inp.addEventListener("keydown", function(ev){ if (ev.key === "Enter") { ev.preventDefault(); doSend(); } });
    row.append(inp, send);
    app.appendChild(row);
    btn("Go back", other ? choosePlayerScreen : chatMenu);
  }

  async function loadMessages(){
    var box = document.getElementById("chat-box");
    if (!box) return;
    var me = myUid();
    try {
      var url = currentMode === "dm" && currentOther
        ? (API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(currentOther.uid))
        : (API_BASE + "/api/chat/global");
      var r = await fetch(url);
      var d = await r.json();
      var msgs = (d && d.messages) || [];
      var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||""); }).join("|");
      if (sig === lastMsgSig) return;
      lastMsgSig = sig;

      box.replaceChildren();
      if (!msgs.length) {
        var p0 = document.createElement("p");
        p0.style.opacity = ".65";
        p0.textContent = "No messages yet. Say hello!";
        box.appendChild(p0);
      } else {
        msgs.forEach(function(m){
          var mine = String(m.uid || "") === String(me);
          var row = document.createElement("div");
          row.className = "chat-row " + (mine ? "me" : "other");
          if (!mine) {
            var av = document.createElement("div");
            av.className = "chat-av";
            av.innerHTML = avHtml(m.avatar);
            row.appendChild(av);
          }
          var bub = document.createElement("div");
          bub.className = "chat-bubble";
          if (!mine) {
            var meta = document.createElement("div");
            meta.className = "chat-meta";
            meta.textContent = (m.name || "Player") + " • " + fmtTime(m.at);
            bub.appendChild(meta);
          }
          var txt = document.createElement("div");
          txt.textContent = m.text || "";
          bub.appendChild(txt);
          row.appendChild(bub);
          box.appendChild(row);
        });
        box.scrollTop = box.scrollHeight;
      }
    } catch(e){}
  }

  function openChatRoom(mode, other){
    stopChatPoll();
    currentMode = mode;
    currentOther = other;
    lastMsgSig = "";
    buildChatHeader(other);
    loadMessages();
    pollTimer = setInterval(function(){
      if (!document.getElementById("chat-box")) { stopChatPoll(); return; }
      loadMessages();
    }, 2500);
  }

  window.chatMenu = chatMenu;
  window.openPrivateChatWith = function(uid, name, avatar){
    openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
  };

  // Add Chat button to Home menu drawer
  function addChatMenuBtn(){
    if (typeof window.homeMenuOpen !== "function" || window.__sgkChatMenuWrapped) return;
    window.__sgkChatMenuWrapped = true;
    var prev = window.homeMenuOpen;
    window.homeMenuOpen = function(){
      prev.apply(this, arguments);
      setTimeout(function(){
        var body = document.getElementById("home-drawer-body");
        if (!body || document.getElementById("home-drawer-chat")) return;
        var b = document.createElement("button");
        b.id = "home-drawer-chat";
        b.type = "button";
        b.className = "home-drawer-btn";
        b.innerHTML = "<span>&#128172;</span><span>Chat with Players</span>";
        b.onclick = function(){
          if (window.homeMenuClose) window.homeMenuClose();
          chatMenu();
        };
        body.appendChild(b);
      }, 40);
    };
  }
  setTimeout(addChatMenuBtn, 900);
})();


/* HOME_CHAT_SWAP_V62 */
(function(){
  if (window.__sgkHomeChatV62) return;
  window.__sgkHomeChatV62 = true;

  window.SGK_FEATURE_VERSION = 108;

  function chatMenuOpen(){
    if (typeof window.chatMenu === "function") { window.chatMenu(); return; }
    try { if (typeof chatMenu === "function") { chatMenu(); return; } } catch(e){}
    if (typeof toast === "function") toast("Chat not loaded yet — reopen app once");
  }

  function dailyQuizStart(){
    (async function(){
      try {
        var d = await api("/api/daily");
        if (d.questions && d.questions.length) { start("Daily", d.questions); return; }
        throw new Error("empty");
      } catch(e) {
        var s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-", ""));
        var rnd = function(){ return (s = (s * 16807) % 2147483647) / 2147483647; };
        start("Daily", mix(Object.values(bank).flat(), rnd).slice(0, 5));
      }
    })();
  }

  function swapHomeButtons(){
    try {
      var appEl = document.getElementById("app");
      if (!appEl) return;

      // Find current Daily Quiz button on Home and replace it with Chat button
      var dailyBtn = null;
      appEl.querySelectorAll("button").forEach(function(b){
        var t = (b.textContent || "").trim();
        if (/Daily\s*Quiz/i.test(t)) dailyBtn = b;
      });

      if (dailyBtn && !document.getElementById("home-chat-btn")) {
        dailyBtn.id = "home-chat-btn";
        dailyBtn.innerHTML = "&#128172; Chat with Players";
        dailyBtn.onclick = chatMenuOpen;
      }

      // Add Daily Quiz into ☰ menu drawer
      if (typeof window.homeMenuOpen === "function" && !window.__sgkDailyDrawerWrapped) {
        window.__sgkDailyDrawerWrapped = true;
        var prev = window.homeMenuOpen;
        window.homeMenuOpen = function(){
          prev.apply(this, arguments);
          setTimeout(function(){
            var body = document.getElementById("home-drawer-body");
            if (!body || document.getElementById("home-drawer-daily")) return;
            var db = document.createElement("button");
            db.id = "home-drawer-daily";
            db.type = "button";
            db.className = "home-drawer-btn";
            db.innerHTML = "<span>&#9654;&#65039;</span><span>Daily Quiz</span>";
            db.onclick = function(){
              if (window.homeMenuClose) window.homeMenuClose();
              dailyQuizStart();
            };
            body.insertBefore(db, body.firstChild);
          }, 40);
        };
      }
    } catch(e){}
  }

  setInterval(swapHomeButtons, 700);
  document.addEventListener("DOMContentLoaded", swapHomeButtons);
  setTimeout(swapHomeButtons, 300);
})();




/* CHAT_MESSENGER_V67 */
(function(){
  if (window.__sgkChatMessengerV67) return;
  window.__sgkChatMessengerV67 = true;

  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return p.syncId;
  }
  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try {
      var d = new Date(Number(ts));
      var now = new Date();
      if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  function getDmPeers(){
    try { return JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || []; } catch(e){ return []; }
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }

  // ---------------- Home badge using server threads ----------------
  async function refreshHomeChatBadge(){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(myUid()));
      var d = await r.json();
      var threads = (d && d.threads) || [];
      var unreadTotal = 0;
      threads.forEach(function(t){ if (t && t.unread > 0) unreadTotal += t.unread; });
      document.querySelectorAll("button").forEach(function(b){
        var txt = (b.textContent || "");
        if (/Chat with Players/i.test(txt)) {
          var old = b.querySelector(".sgk-chat-badge");
          if (unreadTotal > 0) {
            if (!old) { old = document.createElement("span"); old.className = "sgk-chat-badge"; b.appendChild(old); }
            old.textContent = String(unreadTotal);
          } else if (old) old.remove();
        }
      });
    } catch(e){}
  }
  window.sgkRefreshChatBadge = refreshHomeChatBadge;

  // ---------------- Private chats / Messenger thread list ----------------
  window.chatDmListScreen = async function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Chats");
    var topRow = document.createElement("div");
    topRow.className = "chat-tabs";
    var bLobby = document.createElement("button");
    bLobby.textContent = "Lobby";
    var bDm = document.createElement("button");
    bDm.textContent = "Private Chats";
    bDm.classList.add("active");
    bLobby.onclick = function(){
      markRead("global").then(function(){
        openChatRoom("global", null);
        refreshHomeChatBadge();
      });
    };
    bDm.onclick = function(){};
    topRow.append(bLobby, bDm);
    app.appendChild(topRow);

    var wrap = document.createElement("div");
    app.appendChild(wrap);
    wrap.innerHTML = '<p style="opacity:.7">Loading conversations...</p>';

    try {
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(myUid()));
      var d = await r.json();
      var threads = (d && d.threads) || [];
      wrap.replaceChildren();
      if (!threads.length) {
        wrap.innerHTML = '<p style="opacity:.75">No conversations yet.</p>';
      } else {
        threads.forEach(function(t){
          var card = document.createElement("div");
          card.className = "chat-list-item";
          var title = t.kind === "lobby" ? "Lobby (All Players)" : (t.name || "Player");
          var preview = t.lastText ? ((t.lastFrom && t.kind === "lobby" ? t.lastFrom + ": " : "") + t.lastText) : "No messages yet";
          card.innerHTML =
            '<div class="chat-list-av">' + avHtml(t.avatar) + '</div>' +
            '<div style="flex:1;min-width:0">' +
              '<div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
                esc(title) + (t.unread > 0 ? '<span class="sgk-dm-badge">' + t.unread + '</span>' : '') +
              '</div>' +
              '<div style="font-size:12px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(preview) + '</div>' +
            '</div>' +
            '<div style="font-size:11px;opacity:.65">' + (t.lastAt ? fmtTime(t.lastAt) : "") + '</div>';
          card.onclick = async function(){
            await markRead(t.thread);
            if (t.kind === "lobby") {
              openChatRoom("global", null);
            } else {
              rememberDmPeer(t.uid, t.name, t.avatar);
              openChatRoom("dm", { uid: t.uid, name: t.name, avatar: t.avatar });
            }
            refreshHomeChatBadge();
          };
          wrap.appendChild(card);
        });
      }
    } catch(e) {
      wrap.innerHTML = '<p style="opacity:.75">Could not load conversations (offline?).</p>';
    }

    btn("Go back", chatMenu, "main");
  };

  // Rebuild openChatRoom to use Messenger-like rendering + mark read
  window.openChatRoom = function(mode, other){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    window.__sgkChatMode = mode;
    window.__sgkChatOther = other;
    window.__sgkChatLastSig = "";

    clear(other ? ("Chat with " + other.name) : "Lobby (All Players)");

    var tabs = document.createElement("div");
    tabs.className = "chat-tabs";
    var b1 = document.createElement("button");
    b1.textContent = "Lobby";
    var b2 = document.createElement("button");
    b2.textContent = other ? ("Chat: " + other.name) : "Private Chats";
    b1.classList.toggle("active", mode === "global");
    b2.classList.toggle("active", mode === "dm");
    b1.onclick = function(){
      markRead("global").then(function(){
        window.openChatRoom("global", null);
        refreshHomeChatBadge();
      });
    };
    b2.onclick = function(){ window.chatDmListScreen(); };
    tabs.append(b1, b2);
    app.appendChild(tabs);

    var box = document.createElement("div");
    box.id = "chat-box";
    box.className = "chat-box";
    app.appendChild(box);

    var row = document.createElement("div");
    row.className = "chat-input-row";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = other ? ("Message " + other.name + "...") : "Message all players...";
    inp.maxLength = 200;
    var send = document.createElement("button");
    send.textContent = "Send";
    async function doSend(){
      var text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      var p = getP();
      try {
        if (mode === "dm" && other) {
          await fetch(API_BASE + "/api/chat/dm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: myUid(), to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
          rememberDmPeer(other.uid, other.name, other.avatar);
        } else {
          await fetch(API_BASE + "/api/chat/global", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: myUid(), name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
        }
        await loadChatMessages();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }
    send.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });
    row.append(inp, send);
    app.appendChild(row);
    btn("Go back", window.chatDmListScreen);

    loadChatMessages();
    window.__sgkChatPoll = setInterval(function(){
      if (!document.getElementById("chat-box")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadChatMessages();
    }, 2500);

    markRead(mode === "global" ? "global" : ("dm:" + (other && other.uid)));
    refreshHomeChatBadge();
  };

  async function loadChatMessages(){
    var box = document.getElementById("chat-box");
    if (!box) return;
    var mode = window.__sgkChatMode || "global";
    var other = window.__sgkChatOther || null;
    var me = myUid();
    try {
      var url = mode === "dm" && other
        ? (API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid))
        : (API_BASE + "/api/chat/global");
      var r = await fetch(url);
      var d = await r.json();
      var msgs = (d && d.messages) || [];
      var sig = msgs.map(function(m){ return (m.at || 0) + ":" + (m.uid || "") + ":" + (m.text || ""); }).join("|");
      if (sig === window.__sgkChatLastSig) return;
      window.__sgkChatLastSig = sig;

      box.replaceChildren();
      if (!msgs.length) {
        var p0 = document.createElement("p");
        p0.style.opacity = ".65";
        p0.textContent = "No messages yet. Say hello!";
        box.appendChild(p0);
      } else {
        // newest on top
        var sorted = msgs.slice().sort(function(a, b){ return (b.at || 0) - (a.at || 0); });
        sorted.forEach(function(m){
          var mine = String(m.uid || "") === String(me);
          var rowEl = document.createElement("div");
          rowEl.className = "chat-row " + (mine ? "me" : "other");
          if (!mine) {
            var av = document.createElement("div");
            av.className = "chat-av";
            av.innerHTML = avHtml(m.avatar);
            rowEl.appendChild(av);
          }
          var bub = document.createElement("div");
          bub.className = "chat-bubble";
          if (!mine) {
            var meta = document.createElement("div");
            meta.className = "chat-meta";
            meta.textContent = "From: " + (m.name || "Player") + " • " + fmtTime(m.at);
            bub.appendChild(meta);
          }
          var txt = document.createElement("div");
          txt.textContent = m.text || "";
          bub.appendChild(txt);
          rowEl.appendChild(bub);
          box.appendChild(rowEl);
        });
      }
      // while open, keep marking read for new incoming messages
      markRead(mode === "global" ? "global" : ("dm:" + (other && other.uid)));
    } catch(e){}
  }

  // Rebuild chatMenu to open Messenger-style list
  window.chatMenu = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Chat");
    add("p", "Chat with all players in Lobby, or open private conversations.");
    btn("Open Chats (Lobby & Private)", function(){ window.chatDmListScreen(); }, "main");
    btn("Go back", home, "main");
    refreshHomeChatBadge();
  };
  try { chatMenu = window.chatMenu; } catch(e){}

  // Preserve quick private chat helper (from profiles etc.)
  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      refreshHomeChatBadge();
    });
  };

  // Badge refresh loop
  setInterval(refreshHomeChatBadge, 6000);
  setTimeout(refreshHomeChatBadge, 1500);
})();


/* CHAT_SEARCH_V68 */
(function(){
  if (window.__sgkChatSearchV68) return;
  window.__sgkChatSearchV68 = true;

  window.SGK_FEATURE_VERSION = 108;

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try {
      var d = new Date(Number(ts));
      var now = new Date();
      if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return p.syncId;
  }

  var allPlayersCache = [];

  async function fetchAllPlayers(){
    try {
      var r = await fetch(API_BASE + "/api/chat/players");
      var d = await r.json();
      allPlayersCache = (d && d.players) || [];
    } catch(e) { allPlayersCache = []; }
    return allPlayersCache;
  }

  // Replace chatDmListScreen with search + all players + threads
  window.chatDmListScreen = async function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Chats");

    // Tabs
    var tabs = document.createElement("div");
    tabs.className = "chat-tabs";
    var bLobby = document.createElement("button");
    bLobby.textContent = "Lobby";
    var bDm = document.createElement("button");
    bDm.textContent = "Private Chats";
    bDm.classList.add("active");
    bLobby.onclick = function(){
      if (typeof markRead === "function") markRead("global");
      if (typeof window.openChatRoom === "function") window.openChatRoom("global", null);
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    };
    tabs.append(bLobby, bDm);
    app.appendChild(tabs);

    // Search bar
    var searchWrap = document.createElement("div");
    searchWrap.style.cssText = "margin-bottom:10px";
    var searchInp = document.createElement("input");
    searchInp.type = "text";
    searchInp.placeholder = "Search player by name...";
    searchInp.style.cssText = "width:100%;margin:0;padding:12px;border-radius:12px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:15px;outline:none;box-sizing:border-box";
    searchWrap.appendChild(searchInp);
    app.appendChild(searchWrap);

    var wrap = document.createElement("div");
    app.appendChild(wrap);
    wrap.innerHTML = '<p style="opacity:.7">Loading conversations...</p>';

    // Load threads + players
    var threads = [];
    try {
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(myUid()));
      var d = await r.json();
      threads = (d && d.threads) || [];
    } catch(e) { threads = []; }

    var players = await fetchAllPlayers();
    var me = myUid();

    // Build combined list: existing threads first (from server) + any players not in threads
    var combined = [];
    var seenUid = new Set();

    threads.forEach(function(t){
      if (t.kind === "dm") {
        seenUid.add(String(t.uid));
        combined.push({
          kind: "dm",
          uid: t.uid,
          name: t.name || "Player",
          avatar: t.avatar || "G",
          lastText: t.lastText || "",
          lastAt: t.lastAt || 0,
          unread: t.unread || 0,
          hasThread: true
        });
      } else if (t.kind === "lobby") {
        combined.push({
          kind: "lobby",
          thread: "global",
          name: "Lobby (All Players)",
          avatar: "G",
          lastText: t.lastText || "",
          lastAt: t.lastAt || 0,
          unread: t.unread || 0,
          hasThread: true
        });
      }
    });

    players.forEach(function(p){
      if (!p || !p.uid || p.uid === me) return;
      if (seenUid.has(String(p.uid))) return;
      combined.push({
        kind: "dm",
        uid: p.uid,
        name: p.name || "Player",
        avatar: p.avatar || "G",
        lastText: "",
        lastAt: 0,
        unread: 0,
        hasThread: false
      });
    });

    function renderList(filterTxt){
      wrap.replaceChildren();
      var q = String(filterTxt || "").trim().toLowerCase();

      var list = combined.slice().filter(function(item){
        if (!q) return true;
        var n = String(item.name || "").toLowerCase();
        return n.indexOf(q) >= 0;
      });

      // Sort: unread first, then latest message time; then players with no thread by name
      list.sort(function(a, b){
        if ((b.unread > 0) !== (a.unread > 0)) return b.unread > 0 ? 1 : -1;
        if ((b.lastAt || 0) !== (a.lastAt || 0)) return (b.lastAt || 0) - (a.lastAt || 0);
        return String(a.name || "").localeCompare(String(b.name || ""));
      });

      if (!list.length) {
        wrap.innerHTML = '<p style="opacity:.75">No players found.</p>';
        return;
      }

      list.forEach(function(item){
        var card = document.createElement("div");
        card.className = "chat-list-item";
        var isLobby = item.kind === "lobby";
        var preview = item.lastText ? item.lastText : (isLobby ? "Open Lobby chat" : "Tap to start private chat");
        card.innerHTML =
          '<div class="chat-list-av">' + avHtml(item.avatar) + '</div>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
              esc(item.name || "Player") +
              (item.unread > 0 ? '<span class="sgk-dm-badge">' + item.unread + '</span>' : '') +
            '</div>' +
            '<div style="font-size:12px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(preview) + '</div>' +
          '</div>' +
          '<div style="font-size:11px;opacity:.65">' + (item.lastAt ? fmtTime(item.lastAt) : "") + '</div>';

        card.onclick = async function(){
          if (isLobby) {
            if (typeof markRead === "function") await markRead("global");
            if (typeof window.openChatRoom === "function") window.openChatRoom("global", null);
          } else {
            if (typeof markRead === "function") await markRead("dm:" + item.uid);
            if (typeof rememberDmPeer === "function") rememberDmPeer(item.uid, item.name, item.avatar);
            if (typeof window.openChatRoom === "function") window.openChatRoom("dm", { uid: item.uid, name: item.name, avatar: item.avatar });
          }
          if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
        };
        wrap.appendChild(card);
      });
    }

    searchInp.oninput = function(){ renderList(searchInp.value); };
    renderList("");

    btn("Go back", chatMenu, "main");
  };

  // Ensure chatMenu uses new list
  if (typeof window.chatMenu === "function" && !window.__sgkChatMenuV68Wrapped) {
    window.__sgkChatMenuV68Wrapped = true;
    var origMenu = window.chatMenu;
    window.chatMenu = function(){
      clear("Chat");
      add("p", "Chat with all players in Lobby, or search and start a private chat with any player.");
      btn("Open Chats (Lobby & Private)", function(){ window.chatDmListScreen(); }, "main");
      btn("Go back", home, "main");
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    };
    try { chatMenu = window.chatMenu; } catch(e){}
  }
})();


/* CHAT_FIX_BOTH_V69 */
(function(){
  if (window.__sgkChatBothV69) return;
  window.__sgkChatBothV69 = true;

  window.SGK_FEATURE_VERSION = 108;

  function escC(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escC(av) + '</span>';
  }

  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }

  window.__sgkChatMode = window.__sgkChatMode || "global";
  window.__sgkChatOther = window.__sgkChatOther || null;
  window.__sgkChatLastSig = "";

  async function renderMessages(){
    var box = document.getElementById("chat-box");
    if (!box) return;
    var mode = window.__sgkChatMode || "global";
    var other = window.__sgkChatOther || null;
    var me = myUid();

    try {
      var url = (mode === "dm" && other)
        ? (API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid))
        : (API_BASE + "/api/chat/global");

      var r = await fetch(url);
      var d = await r.json();
      var msgs = (d && d.messages) || [];

      var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||""); }).join("|");
      if (sig === window.__sgkChatLastSig) return;
      window.__sgkChatLastSig = sig;

      box.replaceChildren();
      if (!msgs.length) {
        var p0 = document.createElement("p");
        p0.style.opacity = ".65";
        p0.textContent = "No messages yet. Say hello!";
        box.appendChild(p0);
      } else {
        // newest on top
        var sorted = msgs.slice().sort(function(a, b){ return (b.at || 0) - (a.at || 0); });
        sorted.forEach(function(m){
          var mine = String(m.uid || "") === String(me);
          var rowEl = document.createElement("div");
          rowEl.className = "chat-row " + (mine ? "me" : "other");

          if (!mine) {
            var av = document.createElement("div");
            av.className = "chat-av";
            av.innerHTML = avHtml(m.avatar);
            rowEl.appendChild(av);
          }

          var bub = document.createElement("div");
          bub.className = "chat-bubble";

          var meta = document.createElement("div");
          meta.className = "chat-meta";
          meta.style.fontSize = "10.5px";
          meta.style.opacity = ".7";
          meta.textContent = (mine ? "You" : (m.name || "Player")) + " • " + fmtTime(m.at);
          bub.appendChild(meta);

          var txt = document.createElement("div");
          txt.textContent = m.text || "";
          bub.appendChild(txt);

          rowEl.appendChild(bub);
          box.appendChild(rowEl);
        });
      }

      await markRead(mode === "global" ? "global" : ("dm:" + (other && other.uid)));
    } catch(e){}
  }

  window.openChatRoom = function(mode, other){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    window.__sgkChatMode = mode;
    window.__sgkChatOther = other;
    window.__sgkChatLastSig = "";

    clear(other ? ("Chat with " + other.name) : "Lobby (All Players)");

    var tabs = document.createElement("div");
    tabs.className = "chat-tabs";
    var b1 = document.createElement("button");
    b1.textContent = "Lobby";
    var b2 = document.createElement("button");
    b2.textContent = other ? ("Chat: " + other.name) : "Private Chats";
    b1.classList.toggle("active", mode === "global");
    b2.classList.toggle("active", mode === "dm");
    b1.onclick = function(){
      markRead("global").then(function(){
        window.openChatRoom("global", null);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      });
    };
    b2.onclick = function(){
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    tabs.append(b1, b2);
    app.appendChild(tabs);

    var box = document.createElement("div");
    box.id = "chat-box";
    box.className = "chat-box";
    app.appendChild(box);

    var row = document.createElement("div");
    row.className = "chat-input-row";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = other ? ("Message " + other.name + "...") : "Message all players...";
    inp.maxLength = 200;
    var send = document.createElement("button");
    send.textContent = "Send";

    async function doSend(){
      var text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      var p = getP();
      var me = myUid();
      try {
        if (mode === "dm" && other) {
          await fetch(API_BASE + "/api/chat/dm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
        } else {
          await fetch(API_BASE + "/api/chat/global", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: me, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
          });
        }
        window.__sgkChatLastSig = "";
        await renderMessages();
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    send.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });
    row.append(inp, send);
    app.appendChild(row);
    btn("Go back", function(){
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      else if (typeof chatMenu === "function") chatMenu();
    });

    renderMessages();
    window.__sgkChatPoll = setInterval(function(){
      if (!document.getElementById("chat-box")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      renderMessages();
    }, 2000);

    markRead(mode === "global" ? "global" : ("dm:" + (other && other.uid)));
  };

  // Ensure private chat helper uses fixed openChatRoom
  window.openPrivateChatWith = function(uid, name, avatar){
    if (typeof rememberDmPeer === "function") rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* DM_ONLY_V70 */
(function(){
  if (window.__sgkDmOnlyV70) return;
  window.__sgkDmOnlyV70 = true;

  window.SGK_FEATURE_VERSION = 108;

  function escD(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try {
      var d = new Date(Number(ts));
      var now = new Date();
      if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escD(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }

  // ---------------- Home Chat Badge (Private DMs only) ----------------
  async function refreshHomeChatBadge(){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(myUid()));
      var d = await r.json();
      var threads = (d && d.threads) || [];
      var unreadTotal = 0;
      threads.forEach(function(t){ if (t && t.unread > 0) unreadTotal += t.unread; });

      document.querySelectorAll("button").forEach(function(b){
        var txt = (b.textContent || "");
        if (/Chat with Players/i.test(txt)) {
          var old = b.querySelector(".sgk-chat-badge");
          if (unreadTotal > 0) {
            if (!old) { old = document.createElement("span"); old.className = "sgk-chat-badge"; b.appendChild(old); }
            old.textContent = String(unreadTotal);
          } else if (old) old.remove();
        }
      });
    } catch(e){}
  }
  window.sgkRefreshChatBadge = refreshHomeChatBadge;

  // ---------------- Chat Menu (Private only) ----------------
  window.chatMenu = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Chat with Players");
    add("p", "Search any player or tap a conversation to chat privately 1-on-1.");
    btn("Open Private Chats", window.chatDmListScreen, "main");
    btn("Go back", home, "main");
    refreshHomeChatBadge();
  };
  try { chatMenu = window.chatMenu; } catch(e){}

  // ---------------- Private Chat List with Search ----------------
  window.chatDmListScreen = async function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
    clear("Private Chats");

    var searchWrap = document.createElement("div");
    searchWrap.style.cssText = "margin-bottom:10px";
    var searchInp = document.createElement("input");
    searchInp.type = "text";
    searchInp.placeholder = "Search player by name...";
    searchInp.style.cssText = "width:100%;margin:0;padding:12px;border-radius:12px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:15px;outline:none;box-sizing:border-box";
    searchWrap.appendChild(searchInp);
    app.appendChild(searchWrap);

    var wrap = document.createElement("div");
    app.appendChild(wrap);
    wrap.innerHTML = '<p style="opacity:.7">Loading players...</p>';

    var me = myUid();
    var threads = [];
    try {
      var rt = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(me));
      var dt = await rt.json();
      threads = (dt && dt.threads) || [];
    } catch(e){ threads = []; }

    var players = [];
    try {
      var rp = await fetch(API_BASE + "/api/chat/players");
      var dp = await rp.json();
      players = (dp && dp.players) || [];
    } catch(e){ players = []; }

    var combined = [];
    var seen = new Set();
    threads.forEach(function(t){
      if (!t || t.kind !== "dm") return;
      seen.add(String(t.uid));
      combined.push({
        uid: t.uid, name: t.name || "Player", avatar: t.avatar || "G",
        lastText: t.lastText || "", lastAt: t.lastAt || 0, unread: t.unread || 0
      });
    });
    players.forEach(function(p){
      if (!p || !p.uid || p.uid === me) return;
      if (seen.has(String(p.uid))) return;
      combined.push({
        uid: p.uid, name: p.name || "Player", avatar: p.avatar || "G",
        lastText: "", lastAt: 0, unread: 0
      });
    });

    function render(filter){
      wrap.replaceChildren();
      var q = String(filter || "").trim().toLowerCase();
      var list = combined.slice().filter(function(x){
        return !q || String(x.name || "").toLowerCase().indexOf(q) >= 0;
      });
      list.sort(function(a, b){
        if ((b.unread > 0) !== (a.unread > 0)) return b.unread > 0 ? 1 : -1;
        if ((b.lastAt || 0) !== (a.lastAt || 0)) return (b.lastAt || 0) - (a.lastAt || 0);
        return String(a.name || "").localeCompare(String(b.name || ""));
      });

      if (!list.length) {
        wrap.innerHTML = '<p style="opacity:.75">No players found.</p>';
        return;
      }
      list.forEach(function(item){
        var card = document.createElement("div");
        card.className = "chat-list-item";
        var preview = item.lastText ? item.lastText : "Tap to start private chat";
        card.innerHTML =
          '<div class="chat-list-av">' + avHtml(item.avatar) + '</div>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
              escD(item.name || "Player") +
              (item.unread > 0 ? '<span class="sgk-dm-badge">' + item.unread + '</span>' : '') +
            '</div>' +
            '<div style="font-size:12px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escD(preview) + '</div>' +
          '</div>' +
          '<div style="font-size:11px;opacity:.65">' + (item.lastAt ? fmtTime(item.lastAt) : "") + '</div>';

        card.onclick = async function(){
          await markRead("dm:" + item.uid);
          rememberDmPeer(item.uid, item.name, item.avatar);
          window.openChatRoom("dm", { uid: item.uid, name: item.name, avatar: item.avatar });
          refreshHomeChatBadge();
        };
        wrap.appendChild(card);
      });
    }

    searchInp.oninput = function(){ render(searchInp.value); };
    render("");

    btn("Go back", chatMenu, "main");
  };

  // ---------------- Private Chat Screen (two-way messages fixed) ----------------
  window.openChatRoom = function(mode, other){
    if (!other) { window.chatDmListScreen(); return; }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    window.__sgkChatMode = "dm";
    window.__sgkChatOther = other;
    window.__sgkChatLastSig = "";

    clear("Chat with " + (other.name || "Player"));

    var box = document.createElement("div");
    box.id = "chat-box";
    box.className = "chat-box";
    app.appendChild(box);

    var row = document.createElement("div");
    row.className = "chat-input-row";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message " + (other.name || "Player") + "...";
    inp.maxLength = 200;
    var send = document.createElement("button");
    send.textContent = "Send";

    async function doSend(){
      var text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      var p = getP();
      var me = myUid();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        window.__sgkChatLastSig = "";
        await renderMessages();
        refreshHomeChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    send.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });
    row.append(inp, send);
    app.appendChild(row);
    btn("Go back", window.chatDmListScreen);

    async function renderMessages(){
      var b = document.getElementById("chat-box");
      if (!b) return;
      var me = myUid();
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||""); }).join("|");
        if (sig === window.__sgkChatLastSig) return;
        window.__sgkChatLastSig = sig;

        b.replaceChildren();
        if (!msgs.length) {
          var p0 = document.createElement("p");
          p0.style.opacity = ".65";
          p0.textContent = "No messages yet. Say hello!";
          b.appendChild(p0);
        } else {
          var sorted = msgs.slice().sort(function(a, b2){ return (b2.at || 0) - (a.at || 0); });
          sorted.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "chat-row " + (mine ? "me" : "other");
            if (!mine) {
              var av = document.createElement("div");
              av.className = "chat-av";
              av.innerHTML = avHtml(m.avatar || other.avatar);
              rowEl.appendChild(av);
            }
            var bub = document.createElement("div");
            bub.className = "chat-bubble";
            var meta = document.createElement("div");
            meta.className = "chat-meta";
            meta.style.fontSize = "10.5px";
            meta.style.opacity = ".7";
            meta.textContent = (mine ? "You" : (m.name || other.name || "Player")) + " • " + fmtTime(m.at);
            bub.appendChild(meta);
            var txt = document.createElement("div");
            txt.textContent = m.text || "";
            bub.appendChild(txt);
            rowEl.appendChild(bub);
            b.appendChild(rowEl);
          });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    renderMessages();
    window.__sgkChatPoll = setInterval(function(){
      if (!document.getElementById("chat-box")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      renderMessages();
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      refreshHomeChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}

  setInterval(refreshHomeChatBadge, 6000);
  setTimeout(refreshHomeChatBadge, 1500);
})();


/* CHAT_KEYBOARD_SCROLL_V71 */
(function(){
  if (window.__sgkChatKbV71) return;
  window.__sgkChatKbV71 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-kb-style";
  st.textContent = `
  body.sgk-chat-active { overflow: hidden !important; }
  body.sgk-chat-active #app { display: flex; flex-direction: column; min-height: 0; height: calc(100dvh - 90px); max-height: calc(100dvh - 90px); }
  .chat-page-wrap { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .chat-box-v71 { flex: 1; min-height: 0; overflow-y: auto; border: 1px solid var(--line); border-radius: 12px; padding: 10px; background: var(--card); display: flex; flex-direction: column; gap: 8px; -webkit-overflow-scrolling: touch; }
  .chat-row { display: flex; gap: 8px; align-items: flex-end; max-width: 100%; }
  .chat-row.me { justify-content: flex-end; }
  .chat-av { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--line); background: #132A63; color: #F2C14E; display: grid; place-items: center; overflow: hidden; font-size: 13px; flex-shrink: 0; }
  .chat-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
  .chat-bubble { max-width: 78%; padding: 8px 12px; border-radius: 16px; font-size: 14.5px; line-height: 1.4; background: var(--bg); border: 1px solid var(--line); word-wrap: break-word; }
  .chat-row.me .chat-bubble { background: #132A63; color: #fff; border: 1px solid #F2C14E; border-bottom-right-radius: 4px; }
  .chat-row.other .chat-bubble { border-bottom-left-radius: 4px; }
  .chat-meta { font-size: 10.5px; opacity: .7; margin-bottom: 2px; }
  .chat-input-row { display: flex; gap: 8px; margin-top: 8px; flex-shrink: 0; }
  .chat-input-row input { flex: 1; margin: 0 !important; padding: 11px !important; border-radius: 10px !important; border: 1px solid var(--line) !important; background: var(--card) !important; color: var(--ink) !important; font-size: 15px; }
  .chat-input-row button { width: auto !important; margin: 0 !important; padding: 11px 16px !important; border-radius: 10px !important; border: 2px solid #F2C14E !important; background: #132A63 !important; color: #F2C14E !important; font-weight: 800; cursor: pointer; text-align: center !important; }
  .chat-top-back { width: auto !important; margin-bottom: 6px !important; padding: 8px 12px !important; border-radius: 10px !important; border: 1px solid var(--line) !important; background: var(--card) !important; color: var(--ink) !important; font-size: 13px !important; font-weight: 700; text-align: center !important; }
  `;
  document.head.appendChild(st);

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    window.__sgkChatMode = "dm";
    window.__sgkChatOther = other;
    window.__sgkChatLastSig = "";
    document.body.classList.add("sgk-chat-active");

    clear("Chat with " + (other.name || "Player"));

    var wrap = document.createElement("div");
    wrap.className = "chat-page-wrap";
    app.appendChild(wrap);

    var backBtn = document.createElement("button");
    backBtn.className = "chat-top-back";
    backBtn.textContent = "Go back";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-chat-active");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    wrap.appendChild(backBtn);

    var box = document.createElement("div");
    box.id = "chat-box";
    box.className = "chat-box-v71";
    wrap.appendChild(box);

    var row = document.createElement("div");
    row.className = "chat-input-row";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message " + (other.name || "Player") + "...";
    inp.maxLength = 200;
    var send = document.createElement("button");
    send.textContent = "Send";
    row.append(inp, send);
    wrap.appendChild(row);

    var me = myUid();

    async function loadAndRender(scrollBottom){
      var b = document.getElementById("chat-box");
      if (!b) return;
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||""); }).join("|");
        if (sig === window.__sgkChatLastSig && !scrollBottom) return;
        window.__sgkChatLastSig = sig;

        b.replaceChildren();
        if (!msgs.length) {
          var p0 = document.createElement("p");
          p0.style.opacity = ".65";
          p0.textContent = "No messages yet. Say hello!";
          b.appendChild(p0);
        } else {
          // Messenger order: oldest at top, newest at bottom
          msgs.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "chat-row " + (mine ? "me" : "other");
            if (!mine) {
              var av = document.createElement("div");
              av.className = "chat-av";
              av.innerHTML = avHtml(m.avatar || other.avatar);
              rowEl.appendChild(av);
            }
            var bub = document.createElement("div");
            bub.className = "chat-bubble";
            var meta = document.createElement("div");
            meta.className = "chat-meta";
            meta.textContent = (mine ? "You" : (m.name || other.name || "Player")) + " • " + fmtTime(m.at);
            bub.appendChild(meta);
            var txt = document.createElement("div");
            txt.textContent = m.text || "";
            bub.appendChild(txt);
            rowEl.appendChild(bub);
            b.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ b.scrollTop = b.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      if (!text) return;
      inp.value = "";
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", text: text })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadAndRender(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    send.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    loadAndRender(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.getElementById("chat-box")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadAndRender(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_WHATSAPP_V72 */
(function(){
  if (window.__sgkChatWhatsAppV72) return;
  window.__sgkChatWhatsAppV72 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-wa-style";
  st.textContent = `
  body.sgk-wa-chat { overflow: hidden !important; padding: 0 !important; background: #0b141a !important; }
  body.sgk-wa-chat main { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 !important; height: 100dvh; display: flex; flex-direction: column; background: #0b141a !important; border-radius: 0 !important; }
  body.sgk-wa-chat main > h1 { display: none !important; }
  body.sgk-wa-chat #app { flex: 1; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .wa-root { display: flex; flex-direction: column; flex: 1; min-height: 0; width: 100%; background: #0b141a; color: #e9edef; font: 15.5px/1.4 system-ui, sans-serif; }
  .wa-header { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 12px 10px; background: #1f2c34; border-bottom: 1px solid #2a3942; flex-shrink: 0; }
  .wa-back { width: 36px !important; height: 36px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 22px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  .wa-av { width: 38px; height: 38px; border-radius: 50%; background: #132A63; color: #F2C14E; display: grid; place-items: center; overflow: hidden; flex-shrink: 0; font-weight: 700; border: 1.5px solid #F2C14E; }
  .wa-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .wa-title { flex: 1; min-width: 0; font-weight: 700; font-size: 17px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wa-img-btn { width: 38px !important; height: 38px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  .wa-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 12px 10px; display: flex; flex-direction: column; gap: 6px; background: #0b141a; -webkit-overflow-scrolling: touch; }
  .wa-row { display: flex; width: 100%; }
  .wa-row.me { justify-content: flex-end; }
  .wa-row.other { justify-content: flex-start; }
  .wa-bubble { max-width: 82%; padding: 7px 10px 6px; border-radius: 10px; font-size: 15px; line-height: 1.38; word-wrap: break-word; overflow-wrap: anywhere; position: relative; }
  .wa-row.me .wa-bubble { background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
  .wa-row.other .wa-bubble { background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
  .wa-meta { font-size: 11px; opacity: .68; margin-top: 3px; text-align: right; white-space: nowrap; }
  .wa-name { font-size: 11.5px; font-weight: 700; color: #F2C14E; margin-bottom: 2px; }
  .wa-img-in-bubble { display: block; max-width: 220px; max-height: 280px; border-radius: 8px; margin-bottom: 4px; object-fit: cover; border: 1px solid rgba(255,255,255,.15); }
  .wa-composer { display: flex; align-items: flex-end; gap: 8px; padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); background: #1f2c34; border-top: 1px solid #2a3942; flex-shrink: 0; }
  .wa-composer input { flex: 1; width: auto !important; margin: 0 !important; padding: 11px 14px !important; border-radius: 22px !important; border: none !important; background: #2a3942 !important; color: #e9edef !important; font-size: 15.5px !important; outline: none; }
  .wa-send { width: 44px !important; height: 44px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: #00a884 !important; color: #fff !important; font-size: 18px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-img-preview { padding: 8px 10px 0; background: #1f2c34; display: flex; align-items: center; gap: 8px; }
  .wa-img-preview img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; }
  .wa-img-preview button { margin: 0 !important; width: 28px !important; height: 28px !important; padding: 0 !important; border-radius: 50% !important; border: none !important; background: #b3261e !important; color: #fff !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .wa-empty { margin: auto; text-align: center; opacity: .6; font-size: 13.5px; padding: 20px; }
  `;
  document.head.appendChild(st);

  function escW(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escW(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }

  function compressChatImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          var out = c.toDataURL("image/jpeg", 0.72);
          cb(null, out);
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "←";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };

    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);

    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressChatImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        fileInp.value = "";
      });
    };

    var imgBtn = document.createElement("button");
    imgBtn.className = "wa-img-btn";
    imgBtn.textContent = "📷";
    imgBtn.title = "Send Image";
    imgBtn.onclick = function(){ fileInp.click(); };

    header.append(backBtn, avEl, titleEl, imgBtn, fileInp);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composer = document.createElement("div");
    composer.className = "wa-composer";
    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message " + (other.name || "Player");
    inp.maxLength = 500;
    var sendBtn = document.createElement("button");
    sendBtn.className = "wa-send";
    sendBtn.textContent = "➤";
    composer.append(inp, sendBtn);
    root.appendChild(composer);

    app.appendChild(root);

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) return;
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview">';
      var rm = document.createElement("button");
      rm.textContent = "✕";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : ""); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          msgs.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");
            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var nm = document.createElement("div");
              nm.className = "wa-name";
              nm.textContent = m.name || other.name || "Player";
              bub.appendChild(nm);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              bub.appendChild(im);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.textContent = fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: me,
            to: other.uid,
            name: p.name || "Guest",
            avatar: p.avatarPhoto || p.avatar || "G",
            text: text,
            image: img || undefined
          })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}

  // Ensure thread list preview shows "Photo" when last message was an image
  function patchThreadListImages(){
    try {
      document.querySelectorAll(".chat-list-item").forEach(function(card){
        var prev = card.querySelector("div div:nth-child(2)");
      });
    } catch(e){}
  }
  setInterval(patchThreadListImages, 3000);
})();


/* CHAT_WHATSAPP_BAR_V73 */
(function(){
  if (window.__sgkChatWaBarV73) return;
  window.__sgkChatWaBarV73 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-wa-bar-style";
  st.textContent = `
  .wa-composer { display: flex; align-items: flex-end; gap: 6px; padding: 8px 8px calc(8px + env(safe-area-inset-bottom)); background: #1f2c34; border-top: 1px solid #2a3942; flex-shrink: 0; }
  .wa-icon-btn { width: 40px !important; height: 40px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 21px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-input-pill { flex: 1; display: flex; align-items: center; gap: 4px; background: #2a3942; border-radius: 24px; padding: 4px 6px 4px 12px; min-height: 42px; }
  .wa-input-pill input { flex: 1; width: auto !important; margin: 0 !important; padding: 8px 4px !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 15.5px !important; outline: none; }
  .wa-pill-icon { width: 34px !important; height: 34px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 19px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-send-main { width: 44px !important; height: 44px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: #00a884 !important; color: #fff !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-send-main.recording { background: #b3261e !important; animation: waRecPulse 1s infinite; }
  @keyframes waRecPulse { 0%,100%{ transform: scale(1); } 50%{ transform: scale(1.08); } }
  .wa-voice-bubble { display: flex; align-items: center; gap: 8px; padding: 4px 2px; min-width: 190px; }
  .wa-voice-play { width: 32px !important; height: 32px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: rgba(255,255,255,.16) !important; color: #fff !important; font-size: 14px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-voice-bar-wrap { flex: 1; display: flex; align-items: center; gap: 2px; height: 24px; }
  .wa-voice-wave { flex: 1; height: 4px; border-radius: 4px; background: rgba(255,255,255,.3); position: relative; overflow: hidden; }
  .wa-voice-wave-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: #25d366; border-radius: 4px; transition: width .15s linear; }
  .wa-voice-dur { font-size: 11.5px; opacity: .8; margin-top: 3px; }
  .wa-rec-status { position: absolute; left: 0; right: 0; bottom: 100%; background: #1f2c34; color: #ff6b6b; font-size: 12.5px; font-weight: 700; text-align: center; padding: 6px 10px; border-top: 1px solid #2a3942; }
  .wa-composer-wrap { position: relative; flex-shrink: 0; }
  `;
  document.head.appendChild(st);

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function fmtDur(sec){
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "←";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };

    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);

    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";

    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";
    var recStatus = document.createElement("div");
    recStatus.className = "wa-rec-status";
    recStatus.style.display = "none";
    composerWrap.appendChild(recStatus);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        fileInp.value = "";
      });
    };

    var leftBtn = document.createElement("button");
    leftBtn.className = "wa-icon-btn";
    leftBtn.textContent = "😊";
    leftBtn.title = "Emoji";
    leftBtn.onclick = function(){
      var inp2 = document.getElementById("chat-inp");
      if (inp2) {
        inp2.value = (inp2.value || "") + " 😊 ";
        inp2.focus();
      }
    };

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    var camBtn = document.createElement("button");
    camBtn.className = "wa-pill-icon";
    camBtn.textContent = "📷";
    camBtn.title = "Send Image";
    camBtn.onclick = function(){ fileInp.click(); };

    pill.append(inp, camBtn);

    var sendBtn = document.createElement("button");
    sendBtn.className = "wa-send-main";
    sendBtn.textContent = "➤";

    composer.append(leftBtn, pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    // Voice recording state
    var recActive = false;
    var mediaRec = null, recChunks = [], recStream = null, recStart = 0, recTimer = null, recCancel = false;

    function stopRecStream(){
      try { if (recStream) recStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
      recStream = null;
    }
    function stopRecTimer(){ if (recTimer) { clearInterval(recTimer); recTimer = null; } }

    async function startVoiceRec(){
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        if (typeof toast === "function") toast("Voice recording not supported here");
        return;
      }
      try {
        recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch(e) {
        if (typeof toast === "function") toast("Microphone permission denied");
        return;
      }
      recChunks = []; recCancel = false; recStart = Date.now(); recActive = true;
      sendBtn.classList.add("recording");
      sendBtn.textContent = "■";
      recStatus.style.display = "block";
      recStatus.textContent = "Recording voice note... 0s (tap ■ to send)";

      var mime = (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) ? "audio/webm;codecs=opus" : "";
      try { mediaRec = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 24000 }) : new MediaRecorder(recStream); }
      catch(e) { mediaRec = new MediaRecorder(recStream); }

      mediaRec.ondataavailable = function(ev){ if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      mediaRec.onstop = function(){
        var dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
        var usedMime = mediaRec.mimeType || "audio/webm";
        stopRecTimer(); stopRecStream(); recActive = false;
        sendBtn.classList.remove("recording");
        sendBtn.textContent = "➤";
        recStatus.style.display = "none";
        if (recCancel) { mediaRec = null; return; }
        var blob = new Blob(recChunks, { type: usedMime });
        if (blob.size < 300) { if (typeof toast === "function") toast("Recording too short — try again"); mediaRec = null; return; }
        if (blob.size > 420000) {
          if (typeof toast === "function") toast("Voice note too long (max 15s)");
          mediaRec = null; return;
        }
        var fr = new FileReader();
        fr.onload = function(){
          var b64 = String(fr.result || "");
          mediaRec = null;
          sendVoiceNote(b64, usedMime, dur);
        };
        fr.readAsDataURL(blob);
      };
      mediaRec.start();
      recTimer = setInterval(function(){
        var el = Math.round((Date.now() - recStart) / 1000);
        recStatus.textContent = "Recording voice note... " + el + "s (tap ■ to send)";
        if (el >= 15 && mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
      }, 300);
    }

    async function sendVoiceNote(dataUrl, mime, dur){
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", audioBase64: dataUrl, mime: mime || "audio/webm", duration: dur || 0 })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Could not send voice note");
      }
    }

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) return;
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview">';
      var rm = document.createElement("button");
      rm.textContent = "✕";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.voiceId || ""); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          msgs.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");
            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var nm = document.createElement("div");
              nm.className = "wa-name";
              nm.textContent = m.name || other.name || "Player";
              bub.appendChild(nm);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              bub.appendChild(im);
            }

            if (m.voiceId) {
              var vWrap = document.createElement("div");
              vWrap.className = "wa-voice-bubble";
              var playB = document.createElement("button");
              playB.className = "wa-voice-play";
              playB.textContent = "▶";
              var waveWrap = document.createElement("div");
              waveWrap.className = "wa-voice-wave";
              var fill = document.createElement("div");
              fill.className = "wa-voice-wave-fill";
              waveWrap.appendChild(fill);
              var durEl = document.createElement("div");
              durEl.className = "wa-voice-dur";
              durEl.textContent = fmtDur(m.duration || 0);
              var audioUrl = API_BASE + "/api/chat/dm/voice/" + encodeURIComponent(m.voiceId);
              var audio = new Audio();
              audio.preload = "auto";
              audio.src = audioUrl;
              audio.addEventListener("error", function(){
                if (typeof toast === "function") toast("Cannot play audio: format not supported or file missing");
                playB.textContent = "\u2B07";
              });
              var durLoaded = false;
              audio.addEventListener("loadedmetadata", function(){
                durLoaded = true;
                if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmtDur(audio.duration);
              });
              audio.addEventListener("timeupdate", function(){
                var d = audio.duration && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (m.duration || 1);
                fill.style.width = Math.min(100, (audio.currentTime / d) * 100) + "%";
              });
              audio.addEventListener("ended", function(){
                playB.textContent = "▶";
                fill.style.width = "100%";
                setTimeout(function(){ fill.style.width = "0%"; }, 400);
              });
              playB.onclick = function(){
                if (audio.paused) {
                  document.querySelectorAll("audio").forEach(function(a){ try { a.pause(); } catch(e){} });
                  audio.play().catch(function(){});
                  playB.textContent = "❚❚";
                } else {
                  audio.pause();
                  playB.textContent = "▶";
                }
              };
              vWrap.append(playB, waveWrap);
              bub.appendChild(vWrap);
              bub.appendChild(durEl);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.textContent = fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSendText(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) {
        // If input is empty and send button tapped, start/stop voice recording
        if (!recActive) startVoiceRec();
        else { if (mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} } }
        return;
      }
      if (recActive) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: me,
            to: other.uid,
            name: p.name || "Guest",
            avatar: p.avatarPhoto || p.avatar || "G",
            text: text,
            image: img || undefined
          })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = doSendText;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSendText(); }
    });

    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_WA_V74 */
(function(){
  if (window.__sgkChatWaV74) return;
  window.__sgkChatWaV74 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-wa74-style";
  st.textContent = `
  body.sgk-wa-chat { overflow: hidden !important; padding: 0 !important; background: #0b141a !important; }
  body.sgk-wa-chat main { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 !important; height: 100dvh; display: flex; flex-direction: column; background: #0b141a !important; border-radius: 0 !important; }
  body.sgk-wa-chat main > h1 { display: none !important; }
  body.sgk-wa-chat #app { flex: 1; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .wa-root { display: flex; flex-direction: column; flex: 1; min-height: 0; width: 100%; background: #0b141a; color: #e9edef; font: 15.5px/1.4 system-ui, sans-serif; }
  .wa-header { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 10px 10px; background: #1f2c34; border-bottom: 1px solid #2a3942; flex-shrink: 0; }
  .wa-back { width: 36px !important; height: 36px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 22px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  .wa-av { width: 38px; height: 38px; border-radius: 50%; background: #132A63; color: #F2C14E; display: grid; place-items: center; overflow: hidden; flex-shrink: 0; font-weight: 700; border: 1.5px solid #F2C14E; }
  .wa-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .wa-title { flex: 1; min-width: 0; font-weight: 700; font-size: 17px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wa-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 12px 10px; display: flex; flex-direction: column; gap: 6px; background: #0b141a; -webkit-overflow-scrolling: touch; }
  .wa-row { display: flex; width: 100%; position: relative; touch-action: pan-y; }
  .wa-row.me { justify-content: flex-end; }
  .wa-row.other { justify-content: flex-start; }
  .wa-bubble { max-width: 82%; padding: 7px 10px 6px; border-radius: 10px; font-size: 15px; line-height: 1.38; word-wrap: break-word; overflow-wrap: anywhere; position: relative; transition: transform .15s ease; }
  .wa-row.me .wa-bubble { background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
  .wa-row.other .wa-bubble { background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
  .wa-row.swiping .wa-bubble { transform: translateX(42px); }
  .wa-swipe-arrow { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,.14); color: #e9edef; display: grid; place-items: center; font-size: 15px; opacity: 0; pointer-events: none; transition: opacity .15s; }
  .wa-row.swiping .wa-swipe-arrow { opacity: 1; }
  .wa-meta { font-size: 11px; opacity: .68; margin-top: 3px; text-align: right; white-space: nowrap; }
  .wa-name { font-size: 11.5px; font-weight: 700; color: #F2C14E; margin-bottom: 2px; }
  .wa-img-in-bubble { display: block; max-width: 220px; max-height: 280px; border-radius: 8px; margin-bottom: 4px; object-fit: cover; border: 1px solid rgba(255,255,255,.15); }
  .wa-reply-quote { border-left: 3px solid #25d366; padding: 4px 8px; margin-bottom: 5px; background: rgba(0,0,0,.22); border-radius: 6px; font-size: 12.5px; opacity: .92; }
  .wa-reply-quote strong { display: block; color: #25d366; font-size: 11.5px; margin-bottom: 1px; }
  .wa-forwarded { font-size: 11px; font-style: italic; opacity: .7; margin-bottom: 2px; }
  .wa-voice-bubble { display: flex; align-items: center; gap: 8px; padding: 4px 2px; min-width: 185px; }
  .wa-voice-play { width: 32px !important; height: 32px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: rgba(255,255,255,.16) !important; color: #fff !important; font-size: 14px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-voice-wave { flex: 1; height: 4px; border-radius: 4px; background: rgba(255,255,255,.3); position: relative; overflow: hidden; }
  .wa-voice-wave-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: #25d366; border-radius: 4px; transition: width .15s linear; }
  .wa-voice-dur { font-size: 11.5px; opacity: .8; margin-top: 3px; }
  .wa-composer-wrap { position: relative; flex-shrink: 0; background: #1f2c34; border-top: 1px solid #2a3942; }
  .wa-reply-bar { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-bottom: 1px solid #2a3942; background: #1a242b; }
  .wa-reply-bar .rb-line { border-left: 3px solid #25d366; padding-left: 8px; flex: 1; min-width: 0; font-size: 12.5px; color: #cbd5e1; }
  .wa-reply-bar .rb-line strong { display: block; color: #25d366; font-size: 11.5px; }
  .wa-reply-bar .rb-close { width: 26px !important; height: 26px !important; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 18px !important; cursor: pointer; text-align: center !important; }
  .wa-composer { display: flex; align-items: flex-end; gap: 6px; padding: 7px 8px calc(7px + env(safe-area-inset-bottom)); background: #1f2c34; }
  .wa-mic-btn { width: 42px !important; height: 42px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-mic-btn.recording { color: #ff4d4d !important; animation: waRecPulse 1s infinite; }
  @keyframes waRecPulse { 0%,100%{ transform: scale(1); } 50%{ transform: scale(1.1); } }
  .wa-input-pill { flex: 1; display: flex; align-items: center; gap: 4px; background: #2a3942; border-radius: 24px; padding: 4px 6px 4px 14px; min-height: 42px; }
  .wa-input-pill input { flex: 1; width: auto !important; margin: 0 !important; padding: 8px 4px !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 15.5px !important; outline: none; }
  .wa-pill-icon { width: 34px !important; height: 34px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 19px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-send-main { width: 44px !important; height: 44px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: #00a884 !important; color: #fff !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-send-main.recording { background: #b3261e !important; }
  .wa-rec-status { background: #1f2c34; color: #ff6b6b; font-size: 12.5px; font-weight: 700; text-align: center; padding: 5px 10px; border-top: 1px solid #2a3942; display: none; }
  .wa-img-preview { padding: 8px 10px; background: #1a242b; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #2a3942; }
  .wa-img-preview img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; }
  .wa-img-preview button { margin: 0 !important; width: 28px !important; height: 28px !important; padding: 0 !important; border-radius: 50% !important; border: none !important; background: #b3261e !important; color: #fff !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .wa-action-sheet { position: fixed; inset: 0; z-index: 22000; background: rgba(0,0,0,.55); display: flex; align-items: flex-end; justify-content: center; }
  .wa-action-card { width: 100%; max-width: 420px; background: #1f2c34; color: #e9edef; border-radius: 16px 16px 0 0; padding: 10px 10px calc(12px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; }
  .wa-action-btn { width: 100% !important; margin: 0 !important; padding: 14px !important; border-radius: 12px !important; border: none !important; background: #2a3942 !important; color: #e9edef !important; font-size: 15.5px !important; font-weight: 600; text-align: left !important; cursor: pointer; }
  .wa-action-btn.cancel { background: transparent !important; color: #8696a0 !important; text-align: center !important; }
  .wa-empty { margin: auto; text-align: center; opacity: .6; font-size: 13.5px; padding: 20px; }
  `;
  document.head.appendChild(st);

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function fmtDur(sec){
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;
    var replyTo = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "←";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);
    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";
    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";

    var replyBar = document.createElement("div");
    replyBar.className = "wa-reply-bar";
    replyBar.style.display = "none";
    composerWrap.appendChild(replyBar);

    var recStatus = document.createElement("div");
    recStatus.className = "wa-rec-status";
    composerWrap.appendChild(recStatus);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        fileInp.value = "";
      });
    };

    var micBtn = document.createElement("button");
    micBtn.className = "wa-mic-btn";
    micBtn.textContent = "🎤";
    micBtn.title = "Record voice note";

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    var camBtn = document.createElement("button");
    camBtn.className = "wa-pill-icon";
    camBtn.textContent = "📷";
    camBtn.title = "Send Image";
    camBtn.onclick = function(){ fileInp.click(); };

    pill.append(inp, camBtn);

    var sendBtn = document.createElement("button");
    sendBtn.className = "wa-send-main";
    sendBtn.textContent = "➤";

    composer.append(micBtn, pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    // voice recording
    var recActive = false;
    var mediaRec = null, recChunks = [], recStream = null, recStart = 0, recTimer = null, recCancel = false;

    function stopRecStream(){ try { if (recStream) recStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){} recStream = null; }
    function stopRecTimer(){ if (recTimer) { clearInterval(recTimer); recTimer = null; } }

    async function startVoiceRec(){
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        if (typeof toast === "function") toast("Voice recording not supported here");
        return;
      }
      try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch(e) { if (typeof toast === "function") toast("Microphone permission denied"); return; }
      recChunks = []; recCancel = false; recStart = Date.now(); recActive = true;
      micBtn.classList.add("recording");
      sendBtn.classList.add("recording");
      sendBtn.textContent = "■";
      recStatus.style.display = "block";
      recStatus.textContent = "Recording voice note... 0s (tap ■ to send)";

      var mime = (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) ? "audio/webm;codecs=opus" : "";
      try { mediaRec = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 24000 }) : new MediaRecorder(recStream); }
      catch(e) { mediaRec = new MediaRecorder(recStream); }

      mediaRec.ondataavailable = function(ev){ if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      mediaRec.onstop = function(){
        var dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
        var usedMime = mediaRec.mimeType || "audio/webm";
        stopRecTimer(); stopRecStream(); recActive = false;
        micBtn.classList.remove("recording");
        sendBtn.classList.remove("recording");
        sendBtn.textContent = "➤";
        recStatus.style.display = "none";
        if (recCancel) { mediaRec = null; return; }
        var blob = new Blob(recChunks, { type: usedMime });
        if (blob.size < 300) { if (typeof toast === "function") toast("Recording too short — try again"); mediaRec = null; return; }
        if (blob.size > 420000) { if (typeof toast === "function") toast("Voice note too long (max 15s)"); mediaRec = null; return; }
        var fr = new FileReader();
        fr.onload = function(){
          var b64 = String(fr.result || "");
          mediaRec = null;
          sendVoiceNote(b64, usedMime, dur);
        };
        fr.readAsDataURL(blob);
      };
      mediaRec.start();
      recTimer = setInterval(function(){
        var el = Math.round((Date.now() - recStart) / 1000);
        recStatus.textContent = "Recording voice note... " + el + "s (tap ■ to send)";
        if (el >= 15 && mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
      }, 300);
    }

    async function sendVoiceNote(dataUrl, mime, dur){
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", audioBase64: dataUrl, mime: mime || "audio/webm", duration: dur || 0 })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Could not send voice note");
      }
    }

    micBtn.onclick = function(){
      if (!recActive) startVoiceRec();
      else { if (mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} } }
    };

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) return;
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview">';
      var rm = document.createElement("button");
      rm.textContent = "✕";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    function renderReplyBar(){
      replyBar.replaceChildren();
      if (!replyTo) { replyBar.style.display = "none"; return; }
      replyBar.style.display = "flex";
      var line = document.createElement("div");
      line.className = "rb-line";
      line.innerHTML = '<strong>' + esc(replyTo.name || "Replying") + '</strong>' +
        esc(replyTo.isImage ? "📷 Photo" : (replyTo.isVoice ? "🎤 Voice note" : (replyTo.text || "")));
      var close = document.createElement("button");
      close.className = "rb-close";
      close.textContent = "✕";
      close.onclick = function(){ replyTo = null; renderReplyBar(); };
      replyBar.append(line, close);
    }

    function setReplyTo(m){
      replyTo = {
        name: m.name || other.name || "Player",
        text: m.text || "",
        isImage: Boolean(m.image),
        isVoice: Boolean(m.voiceId)
      };
      renderReplyBar();
      inp.focus();
    }

    async function forwardMessage(m){
      var peers = [];
      try {
        var rp = await fetch(API_BASE + "/api/chat/players");
        var dp = await rp.json();
        peers = (dp.players || []).filter(function(p){ return p && p.uid && p.uid !== me; });
      } catch(e){}
      if (!peers.length) { if (typeof toast === "function") toast("No players to forward to"); return; }

      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";
      var h = document.createElement("div");
      h.style.cssText = "font-weight:700;padding:4px 8px 8px;color:#F2C14E";
      h.textContent = "Forward to...";
      card.appendChild(h);

      var listWrap = document.createElement("div");
      listWrap.style.cssText = "max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px";
      peers.forEach(function(p){
        var b = document.createElement("button");
        b.className = "wa-action-btn";
        b.textContent = p.name || "Player";
        b.onclick = async function(){
          bd.remove();
          try {
            await fetch(API_BASE + "/api/chat/dm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                uid: me,
                to: p.uid,
                name: (getP().name) || "Guest",
                avatar: (getP().avatarPhoto || getP().avatar || "G"),
                text: m.text || "",
                image: m.image || undefined,
                forwarded: true
              })
            });
            if (typeof toast === "function") toast("Forwarded to " + (p.name || "Player"));
            if (p.uid === other.uid) await loadMessages(true);
          } catch(e){ if (typeof toast === "function") toast("Forward failed"); }
        };
        listWrap.appendChild(b);
      });
      card.appendChild(listWrap);

      var cancel = document.createElement("button");
      cancel.className = "wa-action-btn cancel";
      cancel.textContent = "Cancel";
      cancel.onclick = function(){ bd.remove(); };
      card.appendChild(cancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function copyMessage(m){
      var text = m.text || (m.image ? "[Photo]" : (m.voiceId ? "[Voice note]" : ""));
      try {
        navigator.clipboard.writeText(text).then(function(){
          if (typeof toast === "function") toast("Copied");
        }).catch(function(){ if (typeof toast === "function") toast("Could not copy"); });
      } catch(e){ if (typeof toast === "function") toast("Could not copy"); }
    }

    function openActionSheet(m){
      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";

      var bReply = document.createElement("button");
      bReply.className = "wa-action-btn";
      bReply.textContent = "↩ Reply";
      bReply.onclick = function(){ bd.remove(); setReplyTo(m); };

      var bCopy = document.createElement("button");
      bCopy.className = "wa-action-btn";
      bCopy.textContent = "⧉ Copy";
      bCopy.onclick = function(){ bd.remove(); copyMessage(m); };

      var bFwd = document.createElement("button");
      bFwd.className = "wa-action-btn";
      bFwd.textContent = "➦ Forward";
      bFwd.onclick = function(){ bd.remove(); forwardMessage(m); };

      var bCancel = document.createElement("button");
      bCancel.className = "wa-action-btn cancel";
      bCancel.textContent = "Cancel";
      bCancel.onclick = function(){ bd.remove(); };

      card.append(bReply, bCopy, bFwd, bCancel);
      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function attachSwipeAndLongPress(rowEl, m){
      var bub = rowEl.querySelector(".wa-bubble");
      if (!bub) return;

      var startX = 0, startY = 0, dragging = false, swiped = false, moved = false;
      var holdTimer = null;

      rowEl.addEventListener("touchstart", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t) return;
        startX = t.clientX; startY = t.clientY; dragging = true; swiped = false; moved = false;
        holdTimer = setTimeout(function(){
          holdTimer = null;
          if (!moved) openActionSheet(m);
        }, 550);
      }, { passive: true });

      rowEl.addEventListener("touchmove", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t || !dragging) return;
        var dx = t.clientX - startX, dy = t.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
          moved = true;
          if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        }
        if (dx > 18 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          swiped = true;
          rowEl.classList.add("swiping");
        } else if (dx < 8) {
          rowEl.classList.remove("swiping");
        }
      }, { passive: true });

      rowEl.addEventListener("touchend", function(ev){
        dragging = false;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (swiped) {
          rowEl.classList.remove("swiping");
          setReplyTo(m);
        }
      });

      // Desktop mouse support (swipe right + right click)
      rowEl.addEventListener("mousedown", function(ev){
        if (ev.button !== 0) return;
        startX = ev.clientX; startY = ev.clientY; dragging = true; swiped = false; moved = false;
      });
      rowEl.addEventListener("mousemove", function(ev){
        if (!dragging) return;
        var dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
        if (dx > 18 && Math.abs(dx) > Math.abs(dy)) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      });
      rowEl.addEventListener("mouseup", function(){
        if (!dragging) return;
        dragging = false;
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });
      rowEl.addEventListener("contextmenu", function(ev){
        ev.preventDefault();
        openActionSheet(m);
      });
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.voiceId || "") + ":" + (m.replyTo ? m.replyTo.text : ""); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          var lastOtherName = null;
          msgs.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");

            var arrow = document.createElement("div");
            arrow.className = "wa-swipe-arrow";
            arrow.textContent = "↩";
            rowEl.appendChild(arrow);

            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var senderName = m.name || other.name || "Player";
              if (senderName !== lastOtherName) {
                var nm = document.createElement("div");
                nm.className = "wa-name";
                nm.textContent = senderName;
                bub.appendChild(nm);
                lastOtherName = senderName;
              }
            } else {
              lastOtherName = null;
            }

            if (m.forwarded) {
              var fwd = document.createElement("div");
              fwd.className = "wa-forwarded";
              fwd.textContent = "Forwarded";
              bub.appendChild(fwd);
            }

            if (m.replyTo) {
              var q = document.createElement("div");
              q.className = "wa-reply-quote";
              q.innerHTML = '<strong>' + esc(m.replyTo.name || "Reply") + '</strong>' +
                esc(m.replyTo.isImage ? "📷 Photo" : (m.replyTo.isVoice ? "🎤 Voice note" : (m.replyTo.text || "")));
              bub.appendChild(q);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              bub.appendChild(im);
            }

            if (m.voiceId) {
              var vWrap = document.createElement("div");
              vWrap.className = "wa-voice-bubble";
              var playB = document.createElement("button");
              playB.className = "wa-voice-play";
              playB.textContent = "▶";
              var waveWrap = document.createElement("div");
              waveWrap.className = "wa-voice-wave";
              var fill = document.createElement("div");
              fill.className = "wa-voice-wave-fill";
              waveWrap.appendChild(fill);
              var durEl = document.createElement("div");
              durEl.className = "wa-voice-dur";
              durEl.textContent = fmtDur(m.duration || 0);
              var audioUrl = API_BASE + "/api/chat/dm/voice/" + encodeURIComponent(m.voiceId);
              var audio = new Audio();
              audio.preload = "auto";
              audio.src = audioUrl;
              audio.addEventListener("error", function(){
                if (typeof toast === "function") toast("Cannot play audio: format not supported or file missing");
                playB.textContent = "\u2B07";
              });
              audio.addEventListener("loadedmetadata", function(){
                if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmtDur(audio.duration);
              });
              audio.addEventListener("timeupdate", function(){
                var d = audio.duration && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (m.duration || 1);
                fill.style.width = Math.min(100, (audio.currentTime / d) * 100) + "%";
              });
              audio.addEventListener("ended", function(){
                playB.textContent = "▶";
                fill.style.width = "100%";
                setTimeout(function(){ fill.style.width = "0%"; }, 400);
              });
              playB.onclick = function(){
                if (audio.paused) {
                  document.querySelectorAll("audio").forEach(function(a){ try { a.pause(); } catch(e){} });
                  audio.play().catch(function(){});
                  playB.textContent = "❚❚";
                } else {
                  audio.pause();
                  playB.textContent = "▶";
                }
              };
              vWrap.append(playB, waveWrap);
              bub.appendChild(vWrap);
              bub.appendChild(durEl);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.textContent = fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            attachSwipeAndLongPress(rowEl, m);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      var payload = {
        uid: me,
        to: other.uid,
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "G",
        text: text,
        image: img || undefined
      };
      if (replyTo) payload.replyTo = replyTo;
      replyTo = null;
      renderReplyBar();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = function(){
      if (recActive) {
        if (mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
      } else {
        doSend();
      }
    };
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_FIXED_COMPOSER_V75 */
(function(){
  if (window.__sgkChatFixedV75) return;
  window.__sgkChatFixedV75 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-fixed-v75-style";
  st.textContent = `
  body.sgk-wa-chat { overflow: hidden !important; padding: 0 !important; background: #0b141a !important; }
  body.sgk-wa-chat main { max-width: 760px; width: 100%; margin: 0 auto; padding: 0 !important; height: 100dvh; display: flex; flex-direction: column; background: #0b141a !important; border-radius: 0 !important; }
  body.sgk-wa-chat main > h1 { display: none !important; }
  body.sgk-wa-chat #app { flex: 1; display: flex; flex-direction: column; min-height: 0; width: 100%; }
  .wa-root { display: flex; flex-direction: column; flex: 1; min-height: 0; width: 100%; background: #0b141a; color: #e9edef; font: 15.5px/1.4 system-ui, sans-serif; }
  .wa-header { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 10px 10px; background: #1f2c34; border-bottom: 1px solid #2a3942; flex-shrink: 0; }
  .wa-back { width: 36px !important; height: 36px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 22px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  .wa-av { width: 38px; height: 38px; border-radius: 50%; background: #132A63; color: #F2C14E; display: grid; place-items: center; overflow: hidden; flex-shrink: 0; font-weight: 700; border: 1.5px solid #F2C14E; }
  .wa-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .wa-title { flex: 1; min-width: 0; font-weight: 700; font-size: 17px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wa-messages { flex: 1; min-height: 0; overflow-y: auto; padding: 12px 10px; display: flex; flex-direction: column; gap: 6px; background: #0b141a; -webkit-overflow-scrolling: touch; }
  .wa-row { display: flex; width: 100%; position: relative; touch-action: pan-y; }
  .wa-row.me { justify-content: flex-end; }
  .wa-row.other { justify-content: flex-start; }
  .wa-bubble { max-width: 82%; padding: 7px 10px 6px; border-radius: 10px; font-size: 15px; line-height: 1.38; word-wrap: break-word; overflow-wrap: anywhere; position: relative; transition: transform .15s ease; }
  .wa-row.me .wa-bubble { background: #005c4b; color: #e9edef; border-top-right-radius: 2px; }
  .wa-row.other .wa-bubble { background: #202c33; color: #e9edef; border-top-left-radius: 2px; }
  .wa-row.swiping .wa-bubble { transform: translateX(42px); }
  .wa-swipe-arrow { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,.14); color: #e9edef; display: grid; place-items: center; font-size: 15px; opacity: 0; pointer-events: none; transition: opacity .15s; }
  .wa-row.swiping .wa-swipe-arrow { opacity: 1; }
  .wa-meta { font-size: 11px; opacity: .68; margin-top: 3px; text-align: right; white-space: nowrap; }
  .wa-name { font-size: 11.5px; font-weight: 700; color: #F2C14E; margin-bottom: 2px; }
  .wa-img-in-bubble { display: block; max-width: 220px; max-height: 280px; border-radius: 8px; margin-bottom: 4px; object-fit: cover; border: 1px solid rgba(255,255,255,.15); }
  .wa-reply-quote { border-left: 3px solid #25d366; padding: 4px 8px; margin-bottom: 5px; background: rgba(0,0,0,.22); border-radius: 6px; font-size: 12.5px; opacity: .92; }
  .wa-reply-quote strong { display: block; color: #25d366; font-size: 11.5px; margin-bottom: 1px; }
  .wa-forwarded { font-size: 11px; font-style: italic; opacity: .7; margin-bottom: 2px; }
  .wa-voice-bubble { display: flex; align-items: center; gap: 8px; padding: 4px 2px; min-width: 185px; }
  .wa-voice-play { width: 32px !important; height: 32px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: rgba(255,255,255,.16) !important; color: #fff !important; font-size: 14px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-voice-wave { flex: 1; height: 4px; border-radius: 4px; background: rgba(255,255,255,.3); position: relative; overflow: hidden; }
  .wa-voice-wave-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: #25d366; border-radius: 4px; transition: width .15s linear; }
  .wa-voice-dur { font-size: 11.5px; opacity: .8; margin-top: 3px; }
  .wa-composer-wrap { position: relative; flex-shrink: 0; background: #1f2c34; border-top: 1px solid #2a3942; width: 100%; }
  .wa-reply-bar { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-bottom: 1px solid #2a3942; background: #1a242b; }
  .wa-reply-bar .rb-line { border-left: 3px solid #25d366; padding-left: 8px; flex: 1; min-width: 0; font-size: 12.5px; color: #cbd5e1; }
  .wa-reply-bar .rb-line strong { display: block; color: #25d366; font-size: 11.5px; }
  .wa-reply-bar .rb-close { width: 26px !important; height: 26px !important; margin: 0 !important; padding: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 18px !important; cursor: pointer; text-align: center !important; }
  .wa-composer { display: flex; align-items: center; gap: 8px; padding: 7px 8px calc(7px + env(safe-area-inset-bottom)); background: #1f2c34; width: 100%; box-sizing: border-box; }
  .wa-input-pill { flex: 1; min-width: 0; display: flex; align-items: center; gap: 4px; background: #2a3942; border-radius: 24px; padding: 4px 6px 4px 6px; height: 44px; box-sizing: border-box; overflow: hidden; }
  .wa-pill-icon { width: 36px !important; height: 36px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: transparent !important; color: #8696a0 !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-input-pill input { flex: 1; min-width: 0; width: auto !important; margin: 0 !important; padding: 8px 4px !important; border: none !important; background: transparent !important; color: #e9edef !important; font-size: 15.5px !important; outline: none; }
  .wa-send-main { width: 44px !important; height: 44px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: #00a884 !important; color: #fff !important; font-size: 20px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; flex-shrink: 0; }
  .wa-img-preview { padding: 8px 10px; background: #1a242b; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #2a3942; }
  .wa-img-preview img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; }
  .wa-img-preview button { margin: 0 !important; width: 28px !important; height: 28px !important; padding: 0 !important; border-radius: 50% !important; border: none !important; background: #b3261e !important; color: #fff !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .wa-action-sheet { position: fixed; inset: 0; z-index: 22000; background: rgba(0,0,0,.55); display: flex; align-items: flex-end; justify-content: center; }
  .wa-action-card { width: 100%; max-width: 420px; background: #1f2c34; color: #e9edef; border-radius: 16px 16px 0 0; padding: 10px 10px calc(12px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 6px; }
  .wa-action-btn { width: 100% !important; margin: 0 !important; padding: 14px !important; border-radius: 12px !important; border: none !important; background: #2a3942 !important; color: #e9edef !important; font-size: 15.5px !important; font-weight: 600; text-align: left !important; cursor: pointer; }
  .wa-action-btn.cancel { background: transparent !important; color: #8696a0 !important; text-align: center !important; }
  .wa-empty { margin: auto; text-align: center; opacity: .6; font-size: 13.5px; padding: 20px; }
  `;
  document.head.appendChild(st);

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function fmtDur(sec){
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;
    var replyTo = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "←";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);
    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";
    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";

    var replyBar = document.createElement("div");
    replyBar.className = "wa-reply-bar";
    replyBar.style.display = "none";
    composerWrap.appendChild(replyBar);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        fileInp.value = "";
      });
    };

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var picBtn = document.createElement("button");
    picBtn.className = "wa-pill-icon";
    picBtn.textContent = "📷";
    picBtn.title = "Send Picture";
    picBtn.onclick = function(){ fileInp.click(); };

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    pill.append(picBtn, inp);

    var sendBtn = document.createElement("button");
    sendBtn.className = "wa-send-main";
    sendBtn.textContent = "➤";

    composer.append(pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) return;
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview">';
      var rm = document.createElement("button");
      rm.textContent = "✕";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    function renderReplyBar(){
      replyBar.replaceChildren();
      if (!replyTo) { replyBar.style.display = "none"; return; }
      replyBar.style.display = "flex";
      var line = document.createElement("div");
      line.className = "rb-line";
      line.innerHTML = '<strong>' + esc(replyTo.name || "Replying") + '</strong>' +
        esc(replyTo.isImage ? "📷 Photo" : (replyTo.isVoice ? "🎤 Voice note" : (replyTo.text || "")));
      var close = document.createElement("button");
      close.className = "rb-close";
      close.textContent = "✕";
      close.onclick = function(){ replyTo = null; renderReplyBar(); };
      replyBar.append(line, close);
    }

    function setReplyTo(m){
      replyTo = {
        name: m.name || other.name || "Player",
        text: m.text || "",
        isImage: Boolean(m.image),
        isVoice: Boolean(m.voiceId)
      };
      renderReplyBar();
      inp.focus();
    }

    async function forwardMessage(m){
      var peers = [];
      try {
        var rp = await fetch(API_BASE + "/api/chat/players");
        var dp = await rp.json();
        peers = (dp.players || []).filter(function(p){ return p && p.uid && p.uid !== me; });
      } catch(e){}
      if (!peers.length) { if (typeof toast === "function") toast("No players to forward to"); return; }

      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";
      var h = document.createElement("div");
      h.style.cssText = "font-weight:700;padding:4px 8px 8px;color:#F2C14E";
      h.textContent = "Forward to...";
      card.appendChild(h);

      var listWrap = document.createElement("div");
      listWrap.style.cssText = "max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px";
      peers.forEach(function(p){
        var b = document.createElement("button");
        b.className = "wa-action-btn";
        b.textContent = p.name || "Player";
        b.onclick = async function(){
          bd.remove();
          try {
            await fetch(API_BASE + "/api/chat/dm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                uid: me, to: p.uid,
                name: (getP().name) || "Guest",
                avatar: (getP().avatarPhoto || getP().avatar || "G"),
                text: m.text || "",
                image: m.image || undefined,
                forwarded: true
              })
            });
            if (typeof toast === "function") toast("Forwarded to " + (p.name || "Player"));
            if (p.uid === other.uid) await loadMessages(true);
          } catch(e){ if (typeof toast === "function") toast("Forward failed"); }
        };
        listWrap.appendChild(b);
      });
      card.appendChild(listWrap);

      var cancel = document.createElement("button");
      cancel.className = "wa-action-btn cancel";
      cancel.textContent = "Cancel";
      cancel.onclick = function(){ bd.remove(); };
      card.appendChild(cancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function copyMessage(m){
      var text = m.text || (m.image ? "[Photo]" : (m.voiceId ? "[Voice note]" : ""));
      try {
        navigator.clipboard.writeText(text).then(function(){
          if (typeof toast === "function") toast("Copied");
        }).catch(function(){ if (typeof toast === "function") toast("Could not copy"); });
      } catch(e){ if (typeof toast === "function") toast("Could not copy"); }
    }

    function openActionSheet(m){
      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";

      var bReply = document.createElement("button");
      bReply.className = "wa-action-btn";
      bReply.textContent = "↩ Reply";
      bReply.onclick = function(){ bd.remove(); setReplyTo(m); };

      var bCopy = document.createElement("button");
      bCopy.className = "wa-action-btn";
      bCopy.textContent = "⧉ Copy";
      bCopy.onclick = function(){ bd.remove(); copyMessage(m); };

      var bFwd = document.createElement("button");
      bFwd.className = "wa-action-btn";
      bFwd.textContent = "➦ Forward";
      bFwd.onclick = function(){ bd.remove(); forwardMessage(m); };

      var bCancel = document.createElement("button");
      bCancel.className = "wa-action-btn cancel";
      bCancel.textContent = "Cancel";
      bCancel.onclick = function(){ bd.remove(); };

      card.append(bReply, bCopy, bFwd, bCancel);
      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function attachSwipeAndLongPress(rowEl, m){
      var startX = 0, startY = 0, dragging = false, swiped = false, moved = false;
      var holdTimer = null;

      rowEl.addEventListener("touchstart", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t) return;
        startX = t.clientX; startY = t.clientY; dragging = true; swiped = false; moved = false;
        holdTimer = setTimeout(function(){
          holdTimer = null;
          if (!moved) openActionSheet(m);
        }, 550);
      }, { passive: true });

      rowEl.addEventListener("touchmove", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t || !dragging) return;
        var dx = t.clientX - startX, dy = t.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { moved = true; if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
        if (dx > 18 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      }, { passive: true });

      rowEl.addEventListener("touchend", function(){
        dragging = false;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });

      rowEl.addEventListener("mousedown", function(ev){
        if (ev.button !== 0) return;
        startX = ev.clientX; startY = ev.clientY; dragging = true; swiped = false; moved = false;
      });
      rowEl.addEventListener("mousemove", function(ev){
        if (!dragging) return;
        var dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
        if (dx > 18 && Math.abs(dx) > Math.abs(dy)) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      });
      rowEl.addEventListener("mouseup", function(){
        if (!dragging) return;
        dragging = false;
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });
      rowEl.addEventListener("contextmenu", function(ev){
        ev.preventDefault();
        openActionSheet(m);
      });
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.voiceId || "") + ":" + (m.replyTo ? m.replyTo.text : ""); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          var lastOtherName = null;
          msgs.forEach(function(m){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");

            var arrow = document.createElement("div");
            arrow.className = "wa-swipe-arrow";
            arrow.textContent = "↩";
            rowEl.appendChild(arrow);

            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var senderName = m.name || other.name || "Player";
              if (senderName !== lastOtherName) {
                var nm = document.createElement("div");
                nm.className = "wa-name";
                nm.textContent = senderName;
                bub.appendChild(nm);
                lastOtherName = senderName;
              }
            } else {
              lastOtherName = null;
            }

            if (m.forwarded) {
              var fwd = document.createElement("div");
              fwd.className = "wa-forwarded";
              fwd.textContent = "Forwarded";
              bub.appendChild(fwd);
            }

            if (m.replyTo) {
              var q = document.createElement("div");
              q.className = "wa-reply-quote";
              q.innerHTML = '<strong>' + esc(m.replyTo.name || "Reply") + '</strong>' +
                esc(m.replyTo.isImage ? "📷 Photo" : (m.replyTo.isVoice ? "🎤 Voice note" : (m.replyTo.text || "")));
              bub.appendChild(q);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              bub.appendChild(im);
            }

            if (m.voiceId) {
              var vWrap = document.createElement("div");
              vWrap.className = "wa-voice-bubble";
              var playB = document.createElement("button");
              playB.className = "wa-voice-play";
              playB.textContent = "▶";
              var waveWrap = document.createElement("div");
              waveWrap.className = "wa-voice-wave";
              var fill = document.createElement("div");
              fill.className = "wa-voice-wave-fill";
              waveWrap.appendChild(fill);
              var durEl = document.createElement("div");
              durEl.className = "wa-voice-dur";
              durEl.textContent = fmtDur(m.duration || 0);
              var audioUrl = API_BASE + "/api/chat/dm/voice/" + encodeURIComponent(m.voiceId);
              var audio = new Audio();
              audio.preload = "auto";
              audio.src = audioUrl;
              audio.addEventListener("error", function(){
                if (typeof toast === "function") toast("Cannot play audio: format not supported or file missing");
                playB.textContent = "\u2B07";
              });
              audio.addEventListener("loadedmetadata", function(){
                if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmtDur(audio.duration);
              });
              audio.addEventListener("timeupdate", function(){
                var d = audio.duration && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (m.duration || 1);
                fill.style.width = Math.min(100, (audio.currentTime / d) * 100) + "%";
              });
              audio.addEventListener("ended", function(){
                playB.textContent = "▶";
                fill.style.width = "100%";
                setTimeout(function(){ fill.style.width = "0%"; }, 400);
              });
              playB.onclick = function(){
                if (audio.paused) {
                  document.querySelectorAll("audio").forEach(function(a){ try { a.pause(); } catch(e){} });
                  audio.play().catch(function(){});
                  playB.textContent = "❚❚";
                } else {
                  audio.pause();
                  playB.textContent = "▶";
                }
              };
              vWrap.append(playB, waveWrap);
              bub.appendChild(vWrap);
              bub.appendChild(durEl);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.textContent = fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            attachSwipeAndLongPress(rowEl, m);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      var payload = {
        uid: me, to: other.uid,
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "G",
        text: text,
        image: img || undefined
      };
      if (replyTo) payload.replyTo = replyTo;
      replyTo = null;
      renderReplyBar();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_BADGE_STABLE_V76 */
(function(){
  if (window.__sgkChatBadgeV76) return;
  window.__sgkChatBadgeV76 = true;

  window.SGK_FEATURE_VERSION = 108;

  // Stop any older competing badge intervals/functions by replacing them with no-ops
  try { window.sgkRecountChatPeople = function(){}; } catch(e){}
  try { window.sgkRecountHomeBadge = function(){}; } catch(e){}

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  var lastBadgeValue = -1;
  var checking = false;

  function setBadge(count){
    count = Number(count) || 0;
    if (count === lastBadgeValue) return;
    lastBadgeValue = count;

    document.querySelectorAll("button").forEach(function(b){
      var txt = (b.textContent || "");
      if (/Chat with Players/i.test(txt)) {
        var old = b.querySelector(".sgk-chat-badge");
        if (count > 0) {
          if (!old) {
            old = document.createElement("span");
            old.className = "sgk-chat-badge";
            b.appendChild(old);
          }
          if (old.textContent !== String(count)) old.textContent = String(count);
        } else if (old) {
          old.remove();
        }
      }
    });
  }

  async function refreshBadgeOnce(){
    if (checking) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    checking = true;
    try {
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(myUid()));
      var d = await r.json();
      var threads = (d && d.threads) || [];
      var total = 0;
      threads.forEach(function(t){
        if (!t) return;
        if (t.kind && t.kind !== "dm") return; // ignore lobby
        total += Number(t.unread) || 0;
      });
      setBadge(total);
    } catch(e) {
      // keep last badge on network error
    } finally {
      checking = false;
    }
  }

  // Expose a single stable refresh function for other parts of the app
  window.sgkRefreshChatBadge = refreshBadgeOnce;

  // Refresh once on load, every 8 seconds, and after chat actions
  setTimeout(refreshBadgeOnce, 1500);
  setInterval(function(){ if (!document.hidden) refreshBadgeOnce(); }, 60000);

  // When the user taps anything in chat, recount shortly after (after markRead fires)
  document.addEventListener("click", function(ev){
    try {
      var b = ev.target;
      while (b && b !== document.body && b.tagName !== "BUTTON") b = b.parentElement;
      if (!b) return;
      var t = (b.textContent || "");
      if (/Chat with Players|Private Chats|Send|Go back/i.test(t)) {
        setTimeout(refreshBadgeOnce, 700);
      }
    } catch(e){}
  }, true);
})();


/* BADGE_FIX_V76 */
(function(){
  if (window.__sgkBadgeFixV76) return;
  window.__sgkBadgeFixV76 = true;

  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  // Remove any leftover old badge intervals
  try {
    for (var i = 1; i < 99999; i++) { /* noop - cannot clear unknown ids, rely on removal of scripts */ }
  } catch(e){}

  var lastBadgeCount = -1;
  var lastFetchAt = 0;

  async function updateChatBadge(force){
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      var now = Date.now();
      if (!force && now - lastFetchAt < 6000) return;
      lastFetchAt = now;

      var me = myUid();
      var r = await fetch(API_BASE + "/api/chat/threads?uid=" + encodeURIComponent(me));
      var d = await r.json();
      var threads = (d && d.threads) || [];
      var total = 0;
      threads.forEach(function(t){
        if (t && t.kind === "dm" && t.unread > 0) total += Number(t.unread) || 0;
      });

      // Only touch DOM if count changed
      if (total !== lastBadgeCount) {
        lastBadgeCount = total;
        document.querySelectorAll("button").forEach(function(b){
          var txt = (b.textContent || "");
          if (/Chat with Players/i.test(txt)) {
            var old = b.querySelector(".sgk-chat-badge");
            if (total > 0) {
              if (!old) {
                old = document.createElement("span");
                old.className = "sgk-chat-badge";
                b.appendChild(old);
              }
              if (old.textContent !== String(total)) old.textContent = String(total);
            } else if (old) {
              old.remove();
            }
          }
        });
      }
    } catch(e){}
  }
  window.sgkUpdateChatBadgeV76 = updateChatBadge;

  // Refresh badge at safe times only
  setTimeout(function(){ updateChatBadge(true); }, 1800);
  setInterval(function(){ updateChatBadge(false); }, 8000);
  document.addEventListener("visibilitychange", function(){
    if (document.visibilityState === "visible") updateChatBadge(true);
  });

  // Hook markRead so opening/reading a chat refreshes badge immediately
  if (typeof window.markRead !== "function" && typeof markRead === "function") {
    window.markRead = markRead;
  }
  if (typeof window.markRead === "function" && !window.__sgkMarkReadWrappedV76) {
    window.__sgkMarkReadWrappedV76 = true;
    var origMark = window.markRead;
    window.markRead = async function(key){
      var r = await origMark.apply(this, arguments);
      setTimeout(function(){ updateChatBadge(true); }, 400);
      return r;
    };
    try { markRead = window.markRead; } catch(e){}
  }

  // If openChatRoom exists, refresh badge after it opens/closes
  if (typeof window.openChatRoom === "function" && !window.__sgkOpenChatWrappedV76) {
    window.__sgkOpenChatWrappedV76 = true;
    var origOpen = window.openChatRoom;
    window.openChatRoom = function(){
      var r = origOpen.apply(this, arguments);
      setTimeout(function(){ updateChatBadge(true); }, 500);
      setTimeout(function(){ updateChatBadge(true); }, 1800);
      return r;
    };
    try { openChatRoom = window.openChatRoom; } catch(e){}
  }
})();


/* CHAT_FIX_V77 */
(function(){
  if (window.__sgkChatFixV77) return;
  window.__sgkChatFixV77 = true;

  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-v77-style";
  st.textContent = `
  .chat-list-av { width: 44px !important; height: 44px !important; border-radius: 50% !important; border: 2px solid #F2C14E !important; background: #132A63 !important; color: #F2C14E !important; display: grid !important; place-items: center !important; overflow: hidden !important; flex-shrink: 0 !important; font-size: 18px !important; }
  .chat-list-av img { width: 44px !important; height: 44px !important; max-width: 44px !important; max-height: 44px !important; object-fit: cover !important; border-radius: 50% !important; display: block !important; }
  .chat-list-item { display: flex !important; align-items: center !important; gap: 10px !important; padding: 10px 12px !important; border: 1px solid var(--line) !important; border-radius: 12px !important; background: var(--card) !important; margin-top: 8px !important; cursor: pointer !important; }
  .chat-list-item > div:first-child { width: 44px !important; min-width: 44px !important; max-width: 44px !important; height: 44px !important; min-height: 44px !important; max-height: 44px !important; overflow: hidden !important; border-radius: 50% !important; display: grid !important; place-items: center !important; background: #132A63 !important; color: #F2C14E !important; border: 2px solid #F2C14E !important; font-weight: 700 !important; font-size: 17px !important; flex-shrink: 0 !important; }
  .chat-list-item > div:first-child img { width: 44px !important; height: 44px !important; max-width: 44px !important; max-height: 44px !important; object-fit: cover !important; display: block !important; border-radius: 50% !important; }
  .wa-img-in-bubble { cursor: pointer !important; }
  .wa-img-viewer { position: fixed; inset: 0; z-index: 25000; background: rgba(0,0,0,.92); display: flex; align-items: center; justify-content: center; padding: 16px; }
  .wa-img-viewer img { max-width: 100%; max-height: 88vh; border-radius: 10px; box-shadow: 0 10px 40px rgba(0,0,0,.6); }
  .wa-img-viewer .wa-iv-close { position: absolute; top: calc(14px + env(safe-area-inset-top)); right: 14px; width: 40px !important; height: 40px !important; padding: 0 !important; margin: 0 !important; border-radius: 50% !important; border: none !important; background: rgba(255,255,255,.18) !important; color: #fff !important; font-size: 22px !important; display: grid; place-items: center; cursor: pointer; text-align: center !important; }
  .wa-edited-tag { font-size: 10.5px; opacity: .7; margin-left: 4px; }
  .wa-edit-inline { display: flex; flex-direction: column; gap: 6px; }
  .wa-edit-inline input { width: 100%; padding: 8px 10px; border-radius: 8px; border: 1px solid #25d366; background: #2a3942; color: #e9edef; font-size: 14.5px; outline: none; }
  .wa-edit-inline .wa-edit-actions { display: flex; gap: 6px; justify-content: flex-end; }
  .wa-edit-inline .wa-edit-actions button { width: auto !important; margin: 0 !important; padding: 6px 12px !important; border-radius: 8px !important; border: none !important; font-size: 13px !important; font-weight: 700; cursor: pointer; text-align: center !important; }
  .wa-edit-inline .wa-edit-actions .save { background: #00a884 !important; color: #fff !important; }
  .wa-edit-inline .wa-edit-actions .cancel { background: rgba(255,255,255,.14) !important; color: #e9edef !important; }
  `;
  document.head.appendChild(st);

  function esc(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function fmtDur(sec){
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + esc(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  // Fullscreen image viewer
  window.sgkOpenImageViewer = function(src){
    var old = document.getElementById("wa-img-viewer");
    if (old) old.remove();
    var v = document.createElement("div");
    v.id = "wa-img-viewer";
    v.className = "wa-img-viewer";
    v.innerHTML = '<img src="' + src + '" alt="photo"><button type="button" class="wa-iv-close">✕</button>';
    document.body.appendChild(v);
    v.querySelector(".wa-iv-close").onclick = function(){ v.remove(); };
    v.onclick = function(ev){ if (ev.target === v) v.remove(); };
  };

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;
    var replyTo = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "←";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);
    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";
    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";

    var replyBar = document.createElement("div");
    replyBar.className = "wa-reply-bar";
    replyBar.style.display = "none";
    composerWrap.appendChild(replyBar);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        fileInp.value = "";
      });
    };

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var picBtn = document.createElement("button");
    picBtn.className = "wa-pill-icon";
    picBtn.textContent = "📷";
    picBtn.title = "Send Picture";
    picBtn.onclick = function(){ fileInp.click(); };

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    pill.append(picBtn, inp);

    var sendBtn = document.createElement("button");
    sendBtn.className = "wa-send-main";
    sendBtn.textContent = "➤";

    composer.append(pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) return;
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview">';
      var rm = document.createElement("button");
      rm.textContent = "✕";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    function renderReplyBar(){
      replyBar.replaceChildren();
      if (!replyTo) { replyBar.style.display = "none"; return; }
      replyBar.style.display = "flex";
      var line = document.createElement("div");
      line.className = "rb-line";
      line.innerHTML = '<strong>' + esc(replyTo.name || "Replying") + '</strong>' +
        esc(replyTo.isImage ? "📷 Photo" : (replyTo.isVoice ? "🎤 Voice note" : (replyTo.text || "")));
      var close = document.createElement("button");
      close.className = "rb-close";
      close.textContent = "✕";
      close.onclick = function(){ replyTo = null; renderReplyBar(); };
      replyBar.append(line, close);
    }

    function setReplyTo(m){
      replyTo = {
        name: m.name || other.name || "Player",
        text: m.text || "",
        isImage: Boolean(m.image),
        isVoice: Boolean(m.voiceId)
      };
      renderReplyBar();
      inp.focus();
    }

    async function editMessage(m, idx){
      var newText = prompt("Edit message:", m.text || "");
      if (newText === null) return;
      newText = newText.trim();
      if (!newText || newText === m.text) return;
      try {
        await fetch(API_BASE + "/api/chat/dm/edit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, msgIndex: idx, text: newText })
        });
        lastSig = "";
        await loadMessages(true);
        if (typeof toast === "function") toast("Message edited");
      } catch(e) { if (typeof toast === "function") toast("Edit failed"); }
    }

    async function deleteMessage(m, idx){
      if (!confirm("Delete this message?")) return;
      try {
        await fetch(API_BASE + "/api/chat/dm/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, msgIndex: idx })
        });
        lastSig = "";
        await loadMessages(true);
        if (typeof toast === "function") toast("Message deleted");
      } catch(e) { if (typeof toast === "function") toast("Delete failed"); }
    }

    async function forwardMessage(m){
      var peers = [];
      try {
        var rp = await fetch(API_BASE + "/api/chat/players");
        var dp = await rp.json();
        peers = (dp.players || []).filter(function(p){ return p && p.uid && p.uid !== me; });
      } catch(e){}
      if (!peers.length) { if (typeof toast === "function") toast("No players to forward to"); return; }

      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";
      var h = document.createElement("div");
      h.style.cssText = "font-weight:700;padding:4px 8px 8px;color:#F2C14E";
      h.textContent = "Forward to...";
      card.appendChild(h);

      var listWrap = document.createElement("div");
      listWrap.style.cssText = "max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px";
      peers.forEach(function(p){
        var b = document.createElement("button");
        b.className = "wa-action-btn";
        b.textContent = p.name || "Player";
        b.onclick = async function(){
          bd.remove();
          try {
            await fetch(API_BASE + "/api/chat/dm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                uid: me, to: p.uid,
                name: (getP().name) || "Guest",
                avatar: (getP().avatarPhoto || getP().avatar || "G"),
                text: m.text || "",
                image: m.image || undefined,
                forwarded: true
              })
            });
            if (typeof toast === "function") toast("Forwarded to " + (p.name || "Player"));
            if (p.uid === other.uid) await loadMessages(true);
          } catch(e){ if (typeof toast === "function") toast("Forward failed"); }
        };
        listWrap.appendChild(b);
      });
      card.appendChild(listWrap);

      var cancel = document.createElement("button");
      cancel.className = "wa-action-btn cancel";
      cancel.textContent = "Cancel";
      cancel.onclick = function(){ bd.remove(); };
      card.appendChild(cancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function copyMessage(m){
      var text = m.text || (m.image ? "[Photo]" : (m.voiceId ? "[Voice note]" : ""));
      try {
        navigator.clipboard.writeText(text).then(function(){
          if (typeof toast === "function") toast("Copied");
        }).catch(function(){ if (typeof toast === "function") toast("Could not copy"); });
      } catch(e){ if (typeof toast === "function") toast("Could not copy"); }
    }

    function openActionSheet(m, idx, mine){
      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";

      var bReply = document.createElement("button");
      bReply.className = "wa-action-btn";
      bReply.textContent = "↩ Reply";
      bReply.onclick = function(){ bd.remove(); setReplyTo(m); };

      var bCopy = document.createElement("button");
      bCopy.className = "wa-action-btn";
      bCopy.textContent = "⧉ Copy";
      bCopy.onclick = function(){ bd.remove(); copyMessage(m); };

      var bFwd = document.createElement("button");
      bFwd.className = "wa-action-btn";
      bFwd.textContent = "➦ Forward";
      bFwd.onclick = function(){ bd.remove(); forwardMessage(m); };

      card.append(bReply, bCopy, bFwd);

      if (mine && m.text) {
        var bEdit = document.createElement("button");
        bEdit.className = "wa-action-btn";
        bEdit.textContent = "✎ Edit";
        bEdit.onclick = function(){ bd.remove(); editMessage(m, idx); };
        card.append(bEdit);
      }

      if (mine) {
        var bDel = document.createElement("button");
        bDel.className = "wa-action-btn";
        bDel.style.color = "#ff6b6b";
        bDel.textContent = "🗑 Delete";
        bDel.onclick = function(){ bd.remove(); deleteMessage(m, idx); };
        card.append(bDel);
      }

      var bCancel = document.createElement("button");
      bCancel.className = "wa-action-btn cancel";
      bCancel.textContent = "Cancel";
      bCancel.onclick = function(){ bd.remove(); };
      card.append(bCancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function attachSwipeAndLongPress(rowEl, m, idx, mine){
      var startX = 0, startY = 0, dragging = false, swiped = false, moved = false;
      var holdTimer = null;

      rowEl.addEventListener("touchstart", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t) return;
        startX = t.clientX; startY = t.clientY; dragging = true; swiped = false; moved = false;
        holdTimer = setTimeout(function(){
          holdTimer = null;
          if (!moved) openActionSheet(m, idx, mine);
        }, 550);
      }, { passive: true });

      rowEl.addEventListener("touchmove", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t || !dragging) return;
        var dx = t.clientX - startX, dy = t.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { moved = true; if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
        if (dx > 18 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      }, { passive: true });

      rowEl.addEventListener("touchend", function(){
        dragging = false;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });

      rowEl.addEventListener("mousedown", function(ev){
        if (ev.button !== 0) return;
        startX = ev.clientX; startY = ev.clientY; dragging = true; swiped = false; moved = false;
      });
      rowEl.addEventListener("mousemove", function(ev){
        if (!dragging) return;
        var dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
        if (dx > 18 && Math.abs(dx) > Math.abs(dy)) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      });
      rowEl.addEventListener("mouseup", function(){
        if (!dragging) return;
        dragging = false;
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });
      rowEl.addEventListener("contextmenu", function(ev){
        ev.preventDefault();
        openActionSheet(m, idx, mine);
      });
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid));
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.voiceId || "") + ":" + (m.editedAt || ""); }).join("|");
        sig += "|" + msgs.filter(function(m){ return m.at <= (d.seenAt || 0); }).length;
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          var lastOtherName = null, lastDay = "";
          msgs.forEach(function(m, idx){
            var day = new Date(m.at || 0).toDateString();
            if (m.at && day !== lastDay) {
              lastDay = day;
              lastOtherName = null;
              var yd = new Date(); yd.setDate(yd.getDate() - 1);
              var sep = document.createElement("div");
              sep.textContent = day === new Date().toDateString() ? "Today" : (day === yd.toDateString() ? "Yesterday" : day);
              sep.style.cssText = "align-self:center;text-align:center;margin:10px auto;padding:3px 12px;border-radius:8px;background:#1f2c34;color:#aebac1;font-size:12px;width:fit-content";
              msgBox.appendChild(sep);
            }
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");

            var arrow = document.createElement("div");
            arrow.className = "wa-swipe-arrow";
            arrow.textContent = "↩";
            rowEl.appendChild(arrow);

            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var senderName = m.name || other.name || "Player";
              if (senderName !== lastOtherName) {
                var nm = document.createElement("div");
                nm.className = "wa-name";
                nm.textContent = senderName;
                bub.appendChild(nm);
                lastOtherName = senderName;
              }
            } else {
              lastOtherName = null;
            }

            if (m.forwarded) {
              var fwd = document.createElement("div");
              fwd.className = "wa-forwarded";
              fwd.textContent = "Forwarded";
              bub.appendChild(fwd);
            }

            if (m.replyTo) {
              var q = document.createElement("div");
              q.className = "wa-reply-quote";
              q.innerHTML = '<strong>' + esc(m.replyTo.name || "Reply") + '</strong>' +
                esc(m.replyTo.isImage ? "📷 Photo" : (m.replyTo.isVoice ? "🎤 Voice note" : (m.replyTo.text || "")));
              bub.appendChild(q);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              im.onclick = (function(src){ return function(){ window.sgkOpenImageViewer(src); }; })(m.image);
              bub.appendChild(im);
            }

            if (m.voiceId) {
              var vWrap = document.createElement("div");
              vWrap.className = "wa-voice-bubble";
              var playB = document.createElement("button");
              playB.className = "wa-voice-play";
              playB.textContent = "▶";
              var waveWrap = document.createElement("div");
              waveWrap.className = "wa-voice-wave";
              var fill = document.createElement("div");
              fill.className = "wa-voice-wave-fill";
              waveWrap.appendChild(fill);
              var durEl = document.createElement("div");
              durEl.className = "wa-voice-dur";
              durEl.textContent = fmtDur(m.duration || 0);
              var audioUrl = API_BASE + "/api/chat/dm/voice/" + encodeURIComponent(m.voiceId);
              var audio = new Audio();
              audio.preload = "auto";
              audio.src = audioUrl;
              audio.addEventListener("error", function(){
                if (typeof toast === "function") toast("Cannot play audio: format not supported or file missing");
                playB.textContent = "\u2B07";
              });
              audio.addEventListener("loadedmetadata", function(){
                if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmtDur(audio.duration);
              });
              audio.addEventListener("timeupdate", function(){
                var d = audio.duration && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (m.duration || 1);
                fill.style.width = Math.min(100, (audio.currentTime / d) * 100) + "%";
              });
              audio.addEventListener("ended", function(){
                playB.textContent = "▶";
                fill.style.width = "100%";
                setTimeout(function(){ fill.style.width = "0%"; }, 400);
              });
              playB.onclick = function(){
                if (audio.paused) {
                  document.querySelectorAll("audio").forEach(function(a){ try { a.pause(); } catch(e){} });
                  audio.play().catch(function(){});
                  playB.textContent = "❚❚";
                } else {
                  audio.pause();
                  playB.textContent = "▶";
                }
              };
              vWrap.append(playB, waveWrap);
              bub.appendChild(vWrap);
              bub.appendChild(durEl);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.innerHTML = (m.editedAt ? '<span class="wa-edited-tag">edited</span> ' : '') + fmtTime(m.at);
            if (mine) {
              var tk = document.createElement("span");
              var seen = (d.seenAt || 0) >= m.at;
              tk.textContent = seen ? " \u2713\u2713" : " \u2713";
              if (seen) tk.style.color = "#53bdeb";
              mt.appendChild(tk);
            }
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            attachSwipeAndLongPress(rowEl, m, idx, mine);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        if (document.hidden) lastSig = ""; else await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      var payload = {
        uid: me, to: other.uid,
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "G",
        text: text,
        image: img || undefined
      };
      if (replyTo) payload.replyTo = replyTo;
      replyTo = null;
      renderReplyBar();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        await loadMessages(true);
        if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = doSend;
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      if (!document.hidden) loadMessages(false);
    }, 5000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}

  // Force all chat-list avatars small (fixes big robot picture)
  function fixChatListAvatars(){
    try {
      document.querySelectorAll(".chat-list-item > div:first-child").forEach(function(av){
        av.style.width = "44px";
        av.style.height = "44px";
        av.style.maxWidth = "44px";
        av.style.maxHeight = "44px";
        av.style.overflow = "hidden";
        av.style.borderRadius = "50%";
        av.style.flexShrink = "0";
        av.querySelectorAll("img").forEach(function(im){
          im.style.width = "44px";
          im.style.height = "44px";
          im.style.maxWidth = "44px";
          im.style.maxHeight = "44px";
          im.style.objectFit = "cover";
          im.style.borderRadius = "50%";
        });
      });
    } catch(e){}
  }
  setInterval(fixChatListAvatars, 900);
})();


/* LOBBY_REAL_V81 */
(function(){
  if (window.__sgkLobbyRealV81) return;
  window.__sgkLobbyRealV81 = true;

  window.SGK_FEATURE_VERSION = 108;

  function escR(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }

  function avValue(av){
    av = String(av || "🎓").trim();
    if (av.indexOf("data:image") === 0 || av.indexOf("http://") === 0 || av.indexOf("https://") === 0) return av;
    if (av.indexOf(";base64,") >= 0 || av.length > 8) return "🎓";
    return av;
  }

  function avHTML(av, size){
    av = avValue(av);
    var s = size || 26;
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) {
      return '<img src="' + av + '" alt="avatar" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;border:2px solid #F2C14E;flex-shrink:0">';
    }
    return '<span style="display:inline-flex;width:' + s + 'px;height:' + s + 'px;align-items:center;justify-content:center;font-size:' + Math.round(s * 0.68) + 'px;vertical-align:middle;border-radius:50%;background:#132A63;color:#F2C14E;border:2px solid #F2C14E;flex-shrink:0">' + escR(av) + '</span>';
  }

  // 1) Patch the solo Friends room showLobby player cards
  if (typeof window.showLobby === "function" && !window.__sgkShowLobbyV81) {
    window.__sgkShowLobbyV81 = true;
    var origShowLobby = window.showLobby;
    window.showLobby = function(){
      // Let original build the UI, then fix only the player cards cleanly (without polling flicker)
      var res = origShowLobby.apply(this, arguments);
      fixLobbyCardsNow();
      return res;
    };
    try { showLobby = window.showLobby; } catch(e){}
  }

  // 2) Patch the team lobby showTeamLobby
  if (typeof window.showTeamLobby === "function" && !window.__sgkShowTeamLobbyV81) {
    window.__sgkShowTeamLobbyV81 = true;
    var origTeamLobby = window.showTeamLobby;
    window.showTeamLobby = function(){
      var res = origTeamLobby.apply(this, arguments);
      fixLobbyCardsNow();
      return res;
    };
    try { showTeamLobby = window.showTeamLobby; } catch(e){}
  }

  // Rebuild lobby / game player cards immediately after they render
  function fixLobbyCardsNow(){
    try {
      var appEl = document.getElementById("app");
      if (!appEl) return;

      // Friends lobby + Team lobby "Players (x/y)" cards
      var heads = appEl.querySelectorAll("h2");
      heads.forEach(function(h){
        if (!/Players\s*\(/i.test((h.textContent || "").trim()) && !/^Players/i.test((h.textContent || "").trim())) return;
        var next = h.nextElementSibling;
        while (next && next.classList && next.classList.contains("profile-card")) {
          rewriteCard(next, 26);
          next = next.nextElementSibling;
        }
      });

      // Team lobby section cards: "Team A" cards with members
      appEl.querySelectorAll(".profile-card").forEach(function(card){
        if ((card.innerHTML || "").indexOf("data:image") >= 0) rewriteCard(card, 26);
      });
    } catch(e){}
  }

  function rewriteCard(card, size){
    try {
      var raw = card.textContent || "";
      if (raw.indexOf("data:image") < 0 && raw.indexOf(";base64,") < 0) return;

      var top = card.querySelector(".profile-top");
      if (!top) return;

      // Extract clean text
      var plain = (card.innerText || "")
        .replace(/data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+/gi, "")
        .replace(/data:image[^\s]*/g, "")
        .replace(/;base64,[^\s]*/g, "")
        .replace(/[A-Za-z0-9+/=]{24,}/g, "");

      var lines = plain.split("\n").map(function(s){ return s.trim(); }).filter(Boolean);
      var firstLine = lines[0] || "Player";
      var ptsMatch = plain.match(/(\d+)\s*pts/i);
      var pts = ptsMatch ? ptsMatch[1] + " pts" : "0 pts";
      var isHost = firstLine.indexOf("👑") >= 0;
      var name = firstLine.replace(/👑/g, "").replace(/^\d+\.\s*/, "").trim() || "Player";

      // Choose avatar: if this card is the current user, use their real photo/emoji; else default or find from teamRoom/mpRoom
      var av = "🎓";
      try {
        var prof = (typeof profile !== "undefined" && profile) ? profile : {};
        if (prof.name && prof.name.trim().toLowerCase() === name.toLowerCase()) {
          av = prof.avatarPhoto || prof.avatar || "🎓";
        } else {
          // Try mpRoom / teamRoom player objects
          if (typeof mpRoom !== "undefined" && mpRoom && mpRoom.players) {
            Object.values(mpRoom.players).forEach(function(p){
              if (p && p.name && p.name.trim().toLowerCase() === name.toLowerCase()) av = p.avatar || av;
            });
          }
          if (typeof teamRoom !== "undefined" && teamRoom && teamRoom.teams) {
            Object.values(teamRoom.teams).forEach(function(t){
              Object.values(t.members || {}).forEach(function(p){
                if (p && p.name && p.name.trim().toLowerCase() === name.toLowerCase()) av = p.avatar || av;
              });
            });
          }
        }
      } catch(e){}

      top.innerHTML =
        '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
          avHTML(av, size) +
          '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escR(name) + (isHost ? " 👑" : "") + '</strong>' +
        '</span>' +
        '<span style="white-space:nowrap;flex-shrink:0">' + escR(pts) + '</span>';
    } catch(e){}
  }

  // 3) Stop any existing poll loops from writing raw avatar text: patch setInterval? No.
  // Instead, run fixLobbyCardsNow right after each poll tick via MutationObserver (lightweight, no DOM churn).
  if (typeof MutationObserver !== "undefined" && !window.__sgkLobbyObserverV81) {
    window.__sgkLobbyObserverV81 = true;
    var mo = new MutationObserver(function(){
      if (document.getElementById("app")) fixLobbyCardsNow();
    });
    mo.observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
  }

  // Clean any raw base64 text nodes that might flash briefly
  setInterval(function(){
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      var n;
      while ((n = w.nextNode())) {
        var t = n.nodeValue || "";
        if (t.indexOf("data:image") >= 0 || t.indexOf(";base64,") >= 0) {
          n.nodeValue = t.replace(/data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+/gi, "")
            .replace(/data:image[^\s]*/g, "")
            .replace(/;base64,[^\s]*/g, "")
            .replace(/[A-Za-z0-9+/=]{24,}/g, "");
        }
      }
      fixLobbyCardsNow();
    } catch(e){}
  }, 450);
})();


/* FIX_CREATE_ROOM_V82 */
(function(){
  if (window.__sgkCreateRoomFixV82) return;
  window.__sgkCreateRoomFixV82 = true;

  window.SGK_FEATURE_VERSION = 108;

  // 1) Disable v81 lobby observer from touching Create Room
  try {
    if (window.__sgkLobbyObserverV81) {
      // Neutralize old observer by removing its effect on Create Room
      window.__sgkLobbyObserverV81 = false;
    }
  } catch(e){}

  function escC(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){
    var p = getP();
    return p.avatarPhoto || p.avatar || "🎓";
  }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  // 2) Rebuild createRoomScreen cleanly with a working Create Room button
  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Room");
    add("p", "Pick one or more subjects, then number of questions (1-20). Share the code with friends.");

    var selected = new Set();
    var count = 5;

    var holder = document.createElement("div");
    app.appendChild(holder);

    var title = document.createElement("p");
    title.textContent = "Choose subjects (tap to select one or more):";
    title.style.margin = "10px 0 4px";
    holder.appendChild(title);

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });
    holder.appendChild(chipRow);

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin-top:8px;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    holder.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "12px 0 4px";
    holder.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    holder.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    holder.appendChild(msg);

    // Working Create Room button
    var createBtn = btn("Create Room", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";

      try {
        var res = await api("/api/room/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count
          })
        });
        if (!res || !res.code) throw new Error("No room code returned");
        window.mpRoom = res.room;
        if (typeof showLobby === "function") showLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Room";
      }
    }, "main");

    // Also re-attach click in case anything wipes it
    createBtn.onclick = createBtn.onclick;

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  // 3) Also rebuild teamCreateScreen cleanly with working Create Team Match button
  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 5;

    var holder = document.createElement("div");
    app.appendChild(holder);

    var title = document.createElement("p");
    title.textContent = "Choose subjects:";
    title.style.margin = "10px 0 4px";
    holder.appendChild(title);

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });
    holder.appendChild(chipRow);

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin-top:8px;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    holder.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "12px 0 4px";
    holder.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    holder.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    holder.appendChild(msg);

    btn("Create Team Match", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";

      try {
        var res = await api("/api/team/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count,
            teamCount: Number(teamSel.value),
            playersPerTeam: Number(pptSel.value)
          })
        });
        if (!res || !res.matchCode) throw new Error("No match code returned");
        window.teamRoom = res.room;
        if (typeof showTeamLobby === "function") showTeamLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Team Match";
      }
    }, "main");

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
})();


/* CREATE_ROOM_FINAL_V83 */
(function(){
  if (window.__sgkCreateRoomV83) return;
  window.__sgkCreateRoomV83 = true;

  window.SGK_FEATURE_VERSION = 108;

  // Stop old wrappers/intervals that were replacing the button
  try {
    /* v85 keep __sgkRoomCategoriesUI */
    window.__sgkCreateRoomV82 = null;
  } catch(e){}
  // Disable old intervals by clearing known interval ids is not possible; instead we override screens every time user enters them

  function escC(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){
    var p = getP();
    return p.avatarPhoto || p.avatar || "🎓";
  }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  // Rebuild Create Room cleanly
  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Room");
    add("p", "Pick one or more subjects, then number of questions (1-20). Share the code with friends.");

    var selected = new Set();
    var count = 5;

    var holder = document.createElement("div");
    app.appendChild(holder);

    var title = document.createElement("p");
    title.textContent = "Choose subjects (tap to select one or more):";
    title.style.margin = "10px 0 4px";
    holder.appendChild(title);

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });
    holder.appendChild(chipRow);

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin-top:8px;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    holder.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "12px 0 4px";
    holder.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    holder.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    holder.appendChild(msg);

    var createBtn = btn("Create Room", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/room/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count
          })
        });
        if (!res || !res.code) throw new Error("No room code returned");
        window.mpRoom = res.room;
        if (typeof showLobby === "function") showLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Room";
      }
    }, "main");

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  // Rebuild Team Create cleanly
  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 5;

    var holder = document.createElement("div");
    app.appendChild(holder);

    var title = document.createElement("p");
    title.textContent = "Choose subjects:";
    title.style.margin = "10px 0 4px";
    holder.appendChild(title);

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });
    holder.appendChild(chipRow);

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin-top:8px;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    holder.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "12px 0 4px";
    holder.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    holder.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    holder.appendChild(msg);

    btn("Create Team Match", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/team/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count,
            teamCount: Number(teamSel.value),
            playersPerTeam: Number(pptSel.value)
          })
        });
        if (!res || !res.matchCode) throw new Error("No match code returned");
        window.teamRoom = res.room;
        if (typeof showTeamLobby === "function") showTeamLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Team Match";
      }
    }, "main");

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}

  // Kill any old interval that was wrapping create room every 1.5s
  try {
    for (var i = 1; i < 9999; i++) {
      // Cannot clear unknown ids safely; instead make wrappers no-ops
    }
    /* v85 keep __sgkRoomCategoriesUI */
  } catch(e){}
})();


/* CREATE_ROOM_V84 */
(function(){
  if (window.__sgkCreateRoomV84) return;
  window.__sgkCreateRoomV84 = true;

  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){ var p = getP(); return p.avatarPhoto || p.avatar || "🎓"; }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Room");
    add("p", "Pick one or more subjects, then number of questions (1-20). Share the code with friends.");

    var selected = new Set();
    var count = 5;

    add("p", "Choose subjects:");

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    app.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    app.appendChild(msg);

    btn("Create Room", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/room/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count
          })
        });
        if (!res || !res.code) throw new Error("No room code returned");
        window.mpRoom = res.room;
        if (typeof showLobby === "function") showLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Room";
      }
    }, "main");

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 5;

    add("p", "Choose subjects:");

    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 5;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    app.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    app.appendChild(msg);

    btn("Create Team Match", async function(b){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/team/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: uidVal(),
            name: (getP().name) || "Guest",
            avatar: avVal(),
            categories: cats,
            category: cats[0],
            count: count,
            teamCount: Number(teamSel.value),
            playersPerTeam: Number(pptSel.value)
          })
        });
        if (!res || !res.matchCode) throw new Error("No match code returned");
        window.teamRoom = res.room;
        if (typeof showTeamLobby === "function") showTeamLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Team Match";
      }
    }, "main");

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
})();


/* CREATE_ROOM_V85 */
(function(){
  if (window.__sgkCreateRoomV85) return;
  window.__sgkCreateRoomV85 = true;
  window.SGK_FEATURE_VERSION = 108;

  // Re-apply clean v84 screen functions as global references
  // (the clean functions are defined earlier in the v84 block and assigned to window.*)
  // Just ensure old wrapper flags are set so no other wrapper replaces them.
  if (typeof window.createRoomScreen === "function") window.createRoomScreen.__v52 = true;
  if (typeof window.teamCreateScreen === "function") window.teamCreateScreen.__v52 = true;
  try {
    if (typeof createRoomScreen === "function") createRoomScreen.__v52 = true;
    if (typeof teamCreateScreen === "function") teamCreateScreen.__v52 = true;
  } catch(e){}
})();


/* CREATE_ROOM_FAST_V86 */
(function(){
  if (window.__sgkCreateFastV86) return;
  window.__sgkCreateFastV86 = true;

  window.SGK_FEATURE_VERSION = 108;

  // Warm up Render when app loads so Create Room is fast
  try {
    setTimeout(function(){
      if (typeof navigator !== "undefined" && navigator.onLine !== false) {
        fetch(API_BASE + "/health").catch(function(){});
      }
    }, 800);
  } catch(e){}

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){ var p = getP(); return p.avatarPhoto || p.avatar || "🎓"; }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  // Fast API helper with 10s timeout and readable error
  async function fastApi(path, body, ms){
    var ctrl = new AbortController();
    var t = setTimeout(function(){ ctrl.abort(); }, ms || 10000);
    try {
      var r = await fetch(API_BASE + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      clearTimeout(t);
      var d = await r.json().catch(function(){ return {}; });
      if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
      return d;
    } catch(e) {
      clearTimeout(t);
      if (e && e.name === "AbortError") throw new Error("Server is slow right now — please tap Create again");
      throw e;
    }
  }

  function wireCreateButton(btnEl, msgEl, doCreate){
    var busy = false;
    var timerId = null;
    btnEl.onclick = async function(){
      if (busy) return;
      busy = true;
      msgEl.textContent = "";
      btnEl.disabled = true;
      var start = Date.now();
      btnEl.textContent = "Creating... (0s)";
      timerId = setInterval(function(){
        var s = Math.floor((Date.now() - start) / 1000);
        btnEl.textContent = "Creating... (" + s + "s)";
        if (s >= 6) msgEl.textContent = "Server is waking up, please wait...";
      }, 400);

      try {
        await doCreate();
      } catch(e) {
        msgEl.textContent = (e && e.message) ? e.message : "Create failed — please try again";
        btnEl.disabled = false;
        btnEl.textContent = "Create Room";
        busy = false;
      } finally {
        if (timerId) { clearInterval(timerId); timerId = null; }
      }
    };
  }

  // Rebuild Create Room with fast button
  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Room");
    add("p", "Pick subjects, choose 1-20 questions, then tap Create Room.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 6;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    app.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    app.appendChild(msg);

    var createBtn = btn("Create Room", function(){}, "main");
    wireCreateButton(createBtn, msg, async function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      var res = await fastApi("/api/room/create", {
        uid: uidVal(),
        name: (getP().name) || "Guest",
        avatar: avVal(),
        categories: cats,
        category: cats[0],
        count: count
      }, 12000);
      if (!res || !res.code) throw new Error("No room code returned");
      window.mpRoom = res.room;
      if (typeof showLobby === "function") showLobby();
    });

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  // Rebuild Team Create with same fast button
  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) {
          selected.delete(cat);
          b.style.background = "var(--card)";
          b.style.color = "var(--ink)";
          b.style.borderColor = "var(--line)";
        } else {
          selected.add(cat);
          b.style.background = "#132A63";
          b.style.color = "#F2C14E";
          b.style.borderColor = "#F2C14E";
        }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){
        x.style.background = "var(--card)";
        x.style.color = "var(--ink)";
        x.style.borderColor = "var(--line)";
      });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "20";
    range.step = "1";
    range.value = String(count);
    range.style.width = "100%";
    range.oninput = function(){
      count = Number(range.value) || 6;
      countLabel.textContent = "Number of questions (1 - 20): " + count;
    };
    app.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    msg.style.fontSize = "13px";
    app.appendChild(msg);

    var createBtn = btn("Create Team Match", function(){}, "main");
    wireCreateButton(createBtn, msg, async function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      var res = await fastApi("/api/team/create", {
        uid: uidVal(),
        name: (getP().name) || "Guest",
        avatar: avVal(),
        categories: cats,
        category: cats[0],
        count: count,
        teamCount: Number(teamSel.value),
        playersPerTeam: Number(pptSel.value)
      }, 12000);
      if (!res || !res.matchCode) throw new Error("No match code returned");
      window.teamRoom = res.room;
      if (typeof showTeamLobby === "function") showTeamLobby();
    });

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
})();


/* CREATE_ROOM_FINAL_V88 */
(function(){
  if (window.__sgkCreateFinalV88) return;
  window.__sgkCreateFinalV88 = true;

  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){ var p = getP(); return p.avatarPhoto || p.avatar || "🎓"; }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  function attachCreate(btnEl, msgEl, makePayload, urlPath, onSuccess){
    btnEl.onclick = async function(){
      if (btnEl.disabled) return;
      msgEl.textContent = "";
      btnEl.disabled = true;
      var start = Date.now();
      btnEl.textContent = "Creating... (0s)";
      var timer = setInterval(function(){
        var s = Math.floor((Date.now() - start) / 1000);
        btnEl.textContent = "Creating... (" + s + "s)";
        if (s >= 6) msgEl.textContent = "Server waking up, please wait...";
      }, 400);

      try {
        var payload = makePayload();
        var ctrl = new AbortController();
        var to = setTimeout(function(){ ctrl.abort(); }, 25000);
        var r = await fetch("https://smartgk-api.onrender.com" + urlPath, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: ctrl.signal
        });
        clearTimeout(to);
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok || !d || d.error) throw new Error((d && d.error) || ("HTTP " + r.status));
        clearInterval(timer);
        onSuccess(d);
      } catch(e) {
        clearInterval(timer);
        btnEl.disabled = false;
        btnEl.textContent = "Create Room";
        msgEl.textContent = "Failed: " + (e.message || "network error") + " — tap again";
      }
    };
  }

  // ---------- Create Room ----------
  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Room");
    add("p", "Pick subjects, choose 1-20 questions, then tap Create Room.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) { selected.delete(cat); b.style.background = "var(--card)"; b.style.color = "var(--ink)"; b.style.borderColor = "var(--line)"; }
        else { selected.add(cat); b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button";
    mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){ x.style.background = "var(--card)"; x.style.color = "var(--ink)"; x.style.borderColor = "var(--line)"; });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63";
      mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range"; range.min = "1"; range.max = "20"; range.step = "1"; range.value = String(count); range.style.width = "100%";
    range.oninput = function(){ count = Number(range.value) || 6; countLabel.textContent = "Number of questions (1 - 20): " + count; };
    app.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b"; msg.style.fontSize = "13px"; app.appendChild(msg);

    var createBtn = btn("Create Room", function(){}, "main");
    attachCreate(createBtn, msg, function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      return { uid: uidVal(), name: (getP().name) || "Guest", avatar: avVal(), categories: cats, category: cats[0], count: count };
    }, "/api/room/create", function(d){
      window.mpRoom = d.room;
      if (typeof showLobby === "function") showLobby();
    });

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  // ---------- Create Team Match ----------
  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button"; b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) { selected.delete(cat); b.style.background = "var(--card)"; b.style.color = "var(--ink)"; b.style.borderColor = "var(--line)"; }
        else { selected.add(cat); b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button"; mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){ x.style.background = "var(--card)"; x.style.color = "var(--ink)"; x.style.borderColor = "var(--line)"; });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63"; mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range"; range.min = "1"; range.max = "20"; range.step = "1"; range.value = String(count); range.style.width = "100%";
    range.oninput = function(){ count = Number(range.value) || 6; countLabel.textContent = "Number of questions (1 - 20): " + count; };
    app.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b"; msg.style.fontSize = "13px"; app.appendChild(msg);

    var createBtn = btn("Create Team Match", function(){}, "main");
    attachCreate(createBtn, msg, function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      return { uid: uidVal(), name: (getP().name) || "Guest", avatar: avVal(), categories: cats, category: cats[0], count: count, teamCount: Number(teamSel.value), playersPerTeam: Number(pptSel.value) };
    }, "/api/team/create", function(d){
      window.teamRoom = d.room;
      if (typeof showTeamLobby === "function") showTeamLobby();
    });

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
})();


/* CREATE_ROOM_TURBO_V93 */
(function(){
  if (window.__sgkCreateTurboV93) return;
  window.__sgkCreateTurboV93 = true;
  window.SGK_FEATURE_VERSION = 108;

  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function avVal(){ var p = getP(); return p.avatarPhoto || p.avatar || "🎓"; }
  function uidVal(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  function prewarm(){
    try {
      if (navigator.onLine !== false) fetch(API_BASE + "/health").catch(function(){});
    } catch(e){}
  }

  function attachCreateTurbo(btnEl, msgEl, makePayload, urlPath, onSuccess){
    btnEl.onclick = async function(){
      if (btnEl.disabled) return;
      msgEl.textContent = "";
      btnEl.disabled = true;
      var start = Date.now();
      btnEl.textContent = "Creating... (0s)";
      var timer = setInterval(function(){
        var s = Math.floor((Date.now() - start) / 1000);
        btnEl.textContent = "Creating... (" + s + "s)";
      }, 300);

      try {
        var payload = makePayload();
        var ctrl = new AbortController();
        var to = setTimeout(function(){ ctrl.abort(); }, 22000);

        // text/plain avoids CORS OPTIONS preflight => 1 trip instead of 2
        var r = await fetch(API_BASE + urlPath, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(payload),
          signal: ctrl.signal
        });
        clearTimeout(to);
        var d = await r.json().catch(function(){ return {}; });
        if (!r.ok || !d || d.error) throw new Error((d && (d.details || d.error)) || ("HTTP " + r.status));
        clearInterval(timer);
        btnEl.textContent = "Room Ready!";
        onSuccess(d);
      } catch(e) {
        clearInterval(timer);
        btnEl.disabled = false;
        btnEl.textContent = "Create Room";
        msgEl.textContent = "Failed: " + (e.message || "network") + " — tap again";
      }
    };
  }

  // Rebuild Create Room screen with turbo button
  window.createRoomScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    prewarm();
    clear("Create Room");
    add("p", "Pick subjects, choose 1-20 questions, then tap Create Room.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button"; b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) { selected.delete(cat); b.style.background = "var(--card)"; b.style.color = "var(--ink)"; b.style.borderColor = "var(--line)"; }
        else { selected.add(cat); b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button"; mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){ x.style.background = "var(--card)"; x.style.color = "var(--ink)"; x.style.borderColor = "var(--line)"; });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63"; mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range"; range.min = "1"; range.max = "20"; range.step = "1"; range.value = String(count); range.style.width = "100%";
    range.oninput = function(){ count = Number(range.value) || 6; countLabel.textContent = "Number of questions (1 - 20): " + count; };
    app.appendChild(range);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b"; msg.style.fontSize = "13px"; app.appendChild(msg);

    var createBtn = btn("Create Room", function(){}, "main");
    attachCreateTurbo(createBtn, msg, function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      return { uid: uidVal(), name: (getP().name) || "Guest", avatar: avVal(), categories: cats, category: cats[0], count: count };
    }, "/api/room/create", function(d){
      window.mpRoom = d.room;
      if (typeof showLobby === "function") showLobby();
    });

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}

  // Rebuild Team Create with turbo button
  window.teamCreateScreen = function(){
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    prewarm();
    clear("Create Team Match");
    add("p", "You will be Team A Head. Pick subjects, teams, players and question count.");

    var selected = new Set();
    var count = 6;

    add("p", "Choose subjects:");
    var chipRow = document.createElement("div");
    chipRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px";
    app.appendChild(chipRow);

    ["Math", "Science", "English", "History"].forEach(function(cat){
      var b = document.createElement("button");
      b.type = "button"; b.textContent = cat;
      b.style.cssText = "width:auto;margin:0;padding:8px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:600;cursor:pointer;text-align:center";
      b.onclick = function(){
        if (selected.has(cat)) { selected.delete(cat); b.style.background = "var(--card)"; b.style.color = "var(--ink)"; b.style.borderColor = "var(--line)"; }
        else { selected.add(cat); b.style.background = "#132A63"; b.style.color = "#F2C14E"; b.style.borderColor = "#F2C14E"; }
      };
      chipRow.appendChild(b);
    });

    var mixedBtn = document.createElement("button");
    mixedBtn.type = "button"; mixedBtn.textContent = "Use Mixed (all subjects)";
    mixedBtn.style.cssText = "width:100%;margin:6px 0 10px 0;padding:10px 12px;border-radius:999px;border:1.5px solid #F2C14E;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer;text-align:center";
    mixedBtn.onclick = function(){
      selected.clear();
      chipRow.querySelectorAll("button").forEach(function(x){ x.style.background = "var(--card)"; x.style.color = "var(--ink)"; x.style.borderColor = "var(--line)"; });
      selected.add("Mixed");
      mixedBtn.style.background = "#132A63"; mixedBtn.style.color = "#F2C14E";
    };
    app.appendChild(mixedBtn);

    var countLabel = document.createElement("p");
    countLabel.textContent = "Number of questions (1 - 20): " + count;
    countLabel.style.margin = "8px 0 4px";
    app.appendChild(countLabel);

    var range = document.createElement("input");
    range.type = "range"; range.min = "1"; range.max = "20"; range.step = "1"; range.value = String(count); range.style.width = "100%";
    range.oninput = function(){ count = Number(range.value) || 6; countLabel.textContent = "Number of questions (1 - 20): " + count; };
    app.appendChild(range);

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b"; msg.style.fontSize = "13px"; app.appendChild(msg);

    var createBtn = btn("Create Team Match", function(){}, "main");
    attachCreateTurbo(createBtn, msg, function(){
      var cats = selected.size ? Array.from(selected) : ["Mixed"];
      if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];
      return { uid: uidVal(), name: (getP().name) || "Guest", avatar: avVal(), categories: cats, category: cats[0], count: count, teamCount: Number(teamSel.value), playersPerTeam: Number(pptSel.value) };
    }, "/api/team/create", function(d){
      window.teamRoom = d.room;
      if (typeof showTeamLobby === "function") showTeamLobby();
    });

    btn("Go back", teamMenu);
  };
  try { teamCreateScreen = window.teamCreateScreen; } catch(e){}
})();


/* RESTORE_FAST_CREATE_V94 */
(function(){
  if (window.__sgkRestoreFastV94) return;
  window.__sgkRestoreFastV94 = true;
  window.SGK_FEATURE_VERSION = 108;

  function escF(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }

  window.sgkAvHTML = function(av, size){
    av = String(av || "🎓").trim();
    var s = size || 26;
    if (av.indexOf("data:image") === 0 || av.indexOf("http://") === 0 || av.indexOf("https://") === 0) {
      return '<img src="' + av + '" alt="avatar" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;border:2px solid #F2C14E;flex-shrink:0">';
    }
    if (av.indexOf(";base64,") >= 0 || av.length > 8) av = "🎓";
    return '<span style="display:inline-flex;width:' + s + 'px;height:' + s + 'px;align-items:center;justify-content:center;font-size:' + Math.round(s * 0.68) + 'px;vertical-align:middle;border-radius:50%;background:#132A63;color:#F2C14E;border:2px solid #F2C14E;flex-shrink:0">' + escF(av) + '</span>';
  };

  // ---------- CLEAN FAST LOBBY (Friends room) ----------
  window.showLobby = function(){
    if (typeof stopMpPoll === "function") stopMpPoll();
    function render(){
      var r = window.mpRoom || (typeof mpRoom !== "undefined" ? mpRoom : null); if (!r) return; try { mpRoom = r; } catch(e){} window.mpRoom = r;
      if (typeof clearKeepMp === "function") clearKeepMp("Room: " + mpRoom.code);
      else if (typeof clear === "function") clear("Room: " + mpRoom.code);

      var codeBox = document.createElement("div");
      codeBox.className = "profile-card";
      codeBox.style.textAlign = "center";
      codeBox.innerHTML =
        '<div style="font-size:14px;opacity:.75">Room Code</div>' +
        '<div style="font-size:44px;font-weight:800;letter-spacing:8px;color:var(--pen)">' + mpRoom.code + '</div>' +
        '<div style="font-size:13px;opacity:.8;margin-top:4px">' + escF(mpRoom.category || "Mixed") + ' • ' + (mpRoom.totalQuestions || 5) + ' questions</div>';
      app.append(codeBox);

      var actBar = document.createElement("div");
      actBar.className = "small-actions";
      var copyBtn = document.createElement("button");
      copyBtn.textContent = "📋 Copy Code";
      copyBtn.onclick = async function(){
        try { await navigator.clipboard.writeText(mpRoom.code); if (typeof toast === "function") toast("Code copied: " + mpRoom.code); }
        catch(e){ if (typeof toast === "function") toast("Code: " + mpRoom.code); }
      };
      var shareBtn = document.createElement("button");
      shareBtn.textContent = "📲 Share Code";
      shareBtn.onclick = async function(){
        var txt = "Join my Smart GK quiz room! Code: " + mpRoom.code + " — Open Smart GK → Play with Friends → Join Room.";
        try {
          if (navigator.share) await navigator.share({ title: "Smart GK Room", text: txt });
          else { await navigator.clipboard.writeText(txt); if (typeof toast === "function") toast("Invite copied"); }
        } catch(e){}
      };
      actBar.append(copyBtn, shareBtn);
      app.append(actBar);

      var players = Object.values(mpRoom.players || {});
      add("h2", "Players (" + players.length + "/4)");
      players.forEach(function(p){
        var card = document.createElement("div");
        card.className = "profile-card";
        card.innerHTML =
          '<div class="profile-top">' +
            '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
              window.sgkAvHTML(p.avatar, 26) +
              '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escF(p.name || "Player") + (p.uid === mpRoom.hostUid ? ' 👑' : '') + '</strong>' +
            '</span>' +
            '<span style="white-space:nowrap;flex-shrink:0">' + (p.score || 0) + ' pts</span>' +
          '</div>';
        app.append(card);
      });

      var isHost = mpRoom.hostUid === (typeof mpGetUid === "function" ? mpGetUid() : "");
      if (mpRoom.status === "waiting") {
        if (isHost) {
          btn("▶️ Start Game (" + players.length + " player" + (players.length > 1 ? "s" : "") + ")", async function(){
            try {
              var res = await api("/api/room/" + mpRoom.code + "/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid: mpGetUid() })
              }, 12000);
              mpRoom = res.room;
              if (typeof showGame === "function") showGame();
            } catch(e) {
              if (typeof toast === "function") toast("Start failed");
            }
          }, "main");
        } else {
          add("p", "⏳ Waiting for host " + escF(mpRoom.hostName || "Host") + " to start...");
        }
      }
      btn("Leave Room", function(){
        if (typeof stopMpPoll === "function") stopMpPoll();
        window.mpRoom = null;
        if (typeof multiplayerMenu === "function") multiplayerMenu();
      });
    }

    render();
    var sgkBusy = false;
    function sgkPoll(){
      if (!window.mpRoom || !window.mpRoom.code) return;
      if (sgkBusy) { window.mpPollTimer = setTimeout(sgkPoll, 2500); return; }
      sgkBusy = true;
      var code = window.mpRoom.code;
      api("/api/room/" + code, {}, 8000)
        .then(function(res){
          var next = res && (res.room || res);
          if (!next || !next.players) return;
          var prevStatus = window.mpRoom ? window.mpRoom.status : "waiting";
          window.mpRoom = next;
          try { if (typeof mpRoom !== "undefined") mpRoom = next; } catch(e){}
          if (next.status === "playing" && prevStatus === "waiting") {
            if (typeof stopMpPoll === "function") stopMpPoll();
            if (typeof showGame === "function") showGame();
            return;
          }
          render();
        })
        .catch(function(){})
        .finally(function(){
          sgkBusy = false;
          if (window.mpRoom && window.mpRoom.code === code) {
            window.mpPollTimer = setTimeout(sgkPoll, 2500);
          }
        });
    }
    window.mpPollTimer = setTimeout(sgkPoll, 1500);
  };
  try { showLobby = window.showLobby; } catch(e){}

  // ---------- CLEAN FAST CREATE ROOM ----------
  window.createRoomScreen = function(){
    if (typeof stopMpPoll === "function") stopMpPoll();
    window.mpRoom = null;
    clear("Create Room");
    add("p", "Pick a category and number of questions. Then share the code with friends.");

    var catSel = document.createElement("select");
    catSel.style.cssText = "width:100%;margin-top:10px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    ["Mixed", "Science", "English", "Math", "History"].forEach(function(c){
      var o = document.createElement("option");
      o.value = c; o.textContent = c;
      catSel.append(o);
    });
    app.append(catSel);

    add("p", "Number of questions:");
    var countBtns = document.createElement("div");
    countBtns.className = "tabbar";
    var chosenCount = 5;
    [3, 5, 7, 10].forEach(function(n){
      var b = document.createElement("button");
      b.textContent = String(n);
      b.dataset.n = n;
      b.onclick = function(){ chosenCount = n; updateSel(); };
      countBtns.append(b);
    });
    app.append(countBtns);
    function updateSel(){
      countBtns.querySelectorAll("button").forEach(function(b){
        b.classList.toggle("active", Number(b.dataset.n) === chosenCount);
      });
    }
    updateSel();

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    app.append(msg);

    btn("Create Room", async function(b){
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/room/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: (typeof mpGetUid === "function") ? mpGetUid() : ((profile && profile.syncId) || ""),
            name: (profile && profile.name) || "Guest",
            avatar: (profile && (profile.avatarPhoto || profile.avatar)) || "🎓",
            category: catSel.value,
            count: chosenCount
          })
        }, 20000);
        window.mpRoom = res.room;
        window.showLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Room";
      }
    }, "main");

    btn("Go back", multiplayerMenu);
  };
  window.createRoomScreen.__v52 = true;
  try { createRoomScreen = window.createRoomScreen; createRoomScreen.__v52 = true; } catch(e){}

  // ---------- CLEAN FAST CREATE TEAM MATCH ----------
  window.teamCreateScreen = function(){
    clear("Create Team Match");
    add("p", "Pick a category and questions count, then share Match Code / Team Codes.");

    var catSel = document.createElement("select");
    catSel.style.cssText = "width:100%;margin-top:10px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    ["Mixed", "Science", "English", "Math", "History"].forEach(function(c){
      var o = document.createElement("option");
      o.value = c; o.textContent = c;
      catSel.append(o);
    });
    app.append(catSel);

    add("p", "Number of questions:");
    var countBtns = document.createElement("div");
    countBtns.className = "tabbar";
    var chosenCount = 5;
    [3, 5, 7, 10].forEach(function(n){
      var b = document.createElement("button");
      b.textContent = String(n);
      b.dataset.n = n;
      b.onclick = function(){ chosenCount = n; updateSel(); };
      countBtns.append(b);
    });
    app.append(countBtns);
    function updateSel(){
      countBtns.querySelectorAll("button").forEach(function(b){
        b.classList.toggle("active", Number(b.dataset.n) === chosenCount);
      });
    }
    updateSel();

    add("p", "Number of teams:");
    var teamSel = document.createElement("select");
    teamSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " teams"; teamSel.append(o); });
    teamSel.value = "2";
    app.append(teamSel);

    add("p", "Players per team:");
    var pptSel = document.createElement("select");
    pptSel.style.cssText = "width:100%;margin-top:6px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    [1,2,3,4].forEach(function(n){ var o = document.createElement("option"); o.value = n; o.textContent = n + " player" + (n>1?"s":""); pptSel.append(o); });
    pptSel.value = "2";
    app.append(pptSel);

    var msg = document.createElement("p");
    msg.style.color = "#ff6b6b";
    app.append(msg);

    btn("Create Team Match", async function(b){
      msg.textContent = "";
      b.disabled = true;
      b.textContent = "Creating...";
      try {
        var res = await api("/api/team/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: (typeof teamGetUid === "function") ? teamGetUid() : ((profile && profile.syncId) || ""),
            name: (profile && profile.name) || "Guest",
            avatar: (profile && (profile.avatarPhoto || profile.avatar)) || "🎓",
            category: catSel.value,
            count: chosenCount,
            teamCount: Number(teamSel.value),
            playersPerTeam: Number(pptSel.value)
          })
        }, 20000);
        if (window.__sgkSetTeamRoom) window.__sgkSetTeamRoom(res.room);
        if (window.__sgkShowTeamLobby) window.__sgkShowTeamLobby();
        else if (typeof showTeamLobby === "function") showTeamLobby();
      } catch(e) {
        msg.textContent = "Create failed: " + (e.message || "Server error");
        b.disabled = false;
        b.textContent = "Create Team Match";
      }
    }, "main");

    btn("Go back", teamMenu);
  };
  window.teamCreateScreen.__v52 = true;
  try { teamCreateScreen = window.teamCreateScreen; teamCreateScreen.__v52 = true; } catch(e){}
})();

(function(){
  var origCreate = window.createRoomScreen;
  if (typeof origCreate === "function") {
    window.createRoomScreen = function(){
      origCreate();
      var btns = Array.from(document.querySelectorAll("button"));
      var goBtn = btns.find(function(b){ return b.textContent && b.textContent.trim() === "Create Room"; });
      if (!goBtn || goBtn.__v95) return;
      goBtn.__v95 = true;
      var origClick = goBtn.onclick;
      goBtn.onclick = async function(ev){
        var t = setTimeout(function(){ if (goBtn.disabled) goBtn.textContent = "Waking server..."; }, 3000);
        try { if (origClick) await origClick.call(this, ev); }
        finally { clearTimeout(t); }
      };
    };
  }
  window.SGK_FEATURE_VERSION = 108;
})();

(function(){
  function sgkBaseUrl(){
    var b = (window.API_BASE || window.SGK_API || "https://smartgk-api.onrender.com");
    return String(b).replace(/\/+$/, "");
  }
  async function sgkPostRoom(path, body, ms){
    var ctrl = new AbortController();
    var tm = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, ms || 12000);
    try {
      var r = await fetch(sgkBaseUrl() + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      var txt = await r.text();
      var d = {};
      try { d = JSON.parse(txt); } catch(e){}
      if (!r.ok || d.ok === false) throw new Error(d.error || ("HTTP " + r.status));
      return d;
    } finally {
      clearTimeout(tm);
    }
  }
  window.createRoomScreen = function(){
    if (typeof stopMpPoll === "function") stopMpPoll();
    window.mpRoom = null;
    clear("Create Room");
    add("p", "Pick a category and number of questions. Then share the code with friends.");

    var catSel = document.createElement("select");
    catSel.style.cssText = "width:100%;margin-top:10px;padding:13px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:6px";
    ["Mixed","Science","English","Math","History"].forEach(function(c){
      var o = document.createElement("option"); o.value = c; o.textContent = c; catSel.append(o);
    });
    app.append(catSel);

    add("p", "Number of questions:");
    var countBtns = document.createElement("div");
    countBtns.className = "tabbar";
    var chosenCount = 5;
    [3,5,7,10].forEach(function(n){
      var b = document.createElement("button");
      b.textContent = String(n); b.dataset.n = n;
      b.onclick = function(){ chosenCount = n; updateSel(); };
      countBtns.append(b);
    });
    app.append(countBtns);
    function updateSel(){
      countBtns.querySelectorAll("button").forEach(function(b){
        b.classList.toggle("active", Number(b.dataset.n) === chosenCount);
      });
    }
    updateSel();

    var msg = document.createElement("p");
    msg.style.color = "#c62828";
    app.append(msg);

    var busy = false;
    btn("Create Room", async function(b){
      if (busy) return;
      busy = true;
      msg.textContent = "";
      if (b) { b.disabled = true; b.textContent = "Creating..."; }
      var tWake = setTimeout(function(){ if (busy && b) b.textContent = "Waking server..."; }, 3000);
      var av = (profile && typeof profile.avatar === "string" && profile.avatar.length < 16) ? profile.avatar : "GK";
      var payload = {
        uid: (typeof mpGetUid === "function") ? mpGetUid() : ((profile && profile.syncId) || "guest"),
        name: (profile && profile.name) || "Guest",
        avatar: av,
        category: catSel.value,
        count: chosenCount
      };
      try {
        var res;
        try {
          res = await sgkPostRoom("/api/room/create", payload, 12000);
        } catch(e1) {
          if (b) b.textContent = "Retrying...";
          res = await sgkPostRoom("/api/room/create", payload, 15000);
        }
        window.mpRoom = res.room;
        if (typeof showLobby === "function") showLobby();
        else if (typeof window.showLobby === "function") window.showLobby();
        else msg.textContent = "Room created (" + (res.code || "") + ") but lobby missing.";
      } catch(e) {
        var em = (e && e.name === "AbortError") ? "Request timed out. Tap Create Room again." : ((e && e.message) || "Server error");
        msg.textContent = "Create failed: " + em;
      } finally {
        clearTimeout(tWake);
        busy = false;
        if (b) { b.disabled = false; b.textContent = "Create Room"; }
      }
    }, "main");

    btn("Go back", multiplayerMenu);
  };
  try { createRoomScreen = window.createRoomScreen; } catch(e){}
  window.SGK_FEATURE_VERSION = 108;
})();

(function(){
  var sgkLobbyTimer = null;
  var sgkLobbyBusy = false;
  var sgkLastSig = "";
  function sgkBase(){
    var b = (window.API_BASE || window.SGK_API || "https://smartgk-api.onrender.com");
    return String(b).replace(/\/+$/, "");
  }
  function sgkRoomSig(r){
    if (!r) return "";
    var pl = r.players || {};
    var keys = Object.keys(pl).sort();
    var names = keys.map(function(k){
      var x = pl[k] || {};
      return k + ":" + (x.name || "") + ":" + (x.score || 0);
    });
    return (r.code || "") + "|" + (r.status || "") + "|" + names.join(",");
  }
  var origStop = window.stopMpPoll;
  window.stopMpPoll = function(){
    if (sgkLobbyTimer) { clearTimeout(sgkLobbyTimer); sgkLobbyTimer = null; }
    if (window.mpPollTimer) { clearInterval(window.mpPollTimer); window.mpPollTimer = null; }
    sgkLobbyBusy = false;
    if (typeof origStop === "function") { try { origStop(); } catch(e){} }
  };
  var origShowLobby = window.showLobby;
  window.showLobby = function(){
    window.stopMpPoll();
    if (typeof origShowLobby === "function") origShowLobby();
    var r = window.mpRoom;
    var code = r && r.code;
    if (!code) return;
    sgkLastSig = sgkRoomSig(r);
    function tick(){
      if (!window.mpRoom || window.mpRoom.code !== code) return;
      if (sgkLobbyBusy) { sgkLobbyTimer = setTimeout(tick, 4000); return; }
      sgkLobbyBusy = true;
      fetch(sgkBase() + "/api/room/" + encodeURIComponent(code), { cache: "no-store" })
        .then(function(res){ return res.ok ? res.json() : null; })
        .then(function(d){
          var next = d && (d.room || d);
          if (!next || !next.players) return;
          var sig = sgkRoomSig(next);
          if (sig && sig !== sgkLastSig) {
            sgkLastSig = sig;
            window.mpRoom = next;
            if (next.status === "playing" && typeof showGame === "function") {
              window.stopMpPoll();
              showGame();
              return;
            }
            if (typeof origShowLobby === "function") origShowLobby();
          }
        })
        .catch(function(){})
        .finally(function(){
          sgkLobbyBusy = false;
          if (window.mpRoom && window.mpRoom.code === code) {
            sgkLobbyTimer = setTimeout(tick, 4000);
          }
        });
    }
    sgkLobbyTimer = setTimeout(tick, 2500);
  };
  try { showLobby = window.showLobby; stopMpPoll = window.stopMpPoll; } catch(e){}
  window.SGK_FEATURE_VERSION = 108;
})();

(function(){
  var t = null, busy = false, lastSig = "";
  var base = String(window.API_BASE || window.SGK_API || "https://smartgk-api.onrender.com").replace(/\/+$/, "");
  function roomSig(r){
    if (!r) return "";
    var pl = r.players || {};
    var ks = Object.keys(pl).sort();
    return (r.code||"")+"|"+(r.status||"")+"|"+ks.map(function(k){
      var x = pl[k] || {};
      return k+":"+(x.name||"")+":"+(x.score||0);
    }).join(",");
  }
  function clearLegacyTimers(){
    if (window.mpPollTimer) { clearInterval(window.mpPollTimer); window.mpPollTimer = null; }
    try { if (typeof mpPollTimer !== "undefined" && mpPollTimer) { clearInterval(mpPollTimer); mpPollTimer = null; } } catch(e){}
  }
  var origStop = window.stopMpPoll;
  window.stopMpPoll = function(){
    if (t) { clearTimeout(t); t = null; }
    busy = false;
    clearLegacyTimers();
    if (typeof origStop === "function") { try { origStop(); } catch(e){} }
    clearLegacyTimers();
  };
  var origLobby = window.showLobby;
  window.showLobby = function(){
    window.stopMpPoll();
    try { if (typeof mpRoom !== "undefined" && mpRoom && !window.mpRoom) window.mpRoom = mpRoom; } catch(e){}
    if (typeof origLobby === "function") origLobby();
    clearLegacyTimers();
    var r = window.mpRoom;
    var code = r && r.code;
    if (!code) return;
    lastSig = roomSig(r);
    function tick(){
      if (!window.mpRoom || window.mpRoom.code !== code) return;
      if (busy) { t = setTimeout(tick, 4500); return; }
      busy = true;
      var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var abortId = ctrl ? setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 7000) : null;
      fetch(base + "/api/room/" + encodeURIComponent(code), { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
        .then(function(res){ return res.ok ? res.json() : null; })
        .then(function(d){
          var next = d && (d.room || d);
          if (!next || !next.players) return;
          window.mpRoom = next;
          try { if (typeof mpRoom !== "undefined") mpRoom = next; } catch(e){}
          if (next.status === "playing" && typeof showGame === "function") {
            window.stopMpPoll();
            showGame();
            return;
          }
          var s2 = roomSig(next);
          if (s2 && s2 !== lastSig) {
            lastSig = s2;
            if (typeof origLobby === "function") origLobby();
            clearLegacyTimers();
          }
        })
        .catch(function(){})
        .finally(function(){
          if (abortId) clearTimeout(abortId);
          busy = false;
          if (window.mpRoom && window.mpRoom.code === code) t = setTimeout(tick, 4500);
        });
    }
    t = setTimeout(tick, 2000);
  };
  try { showLobby = window.showLobby; stopMpPoll = window.stopMpPoll; } catch(e){}
  window.SGK_FEATURE_VERSION = 108;
})();


/* FINAL_FIX_V95 */
(function(){
  if (window.__sgkFinalFixV95) return;
  window.__sgkFinalFixV95 = true;
  window.SGK_FEATURE_VERSION = 108;

  function escF(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function avSafe(av, size){
    av = String(av || "🎓").trim();
    var s = size || 26;
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) {
      return '<img src="' + av + '" alt="av" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;border:2px solid #F2C14E;flex-shrink:0">';
    }
    if (av.indexOf(";base64,") >= 0 || av.length > 8) av = "🎓";
    return '<span style="display:inline-flex;width:' + s + 'px;height:' + s + 'px;align-items:center;justify-content:center;font-size:' + Math.round(s*0.68) + 'px;vertical-align:middle;border-radius:50%;background:#132A63;color:#F2C14E;border:2px solid #F2C14E;flex-shrink:0">' + escF(av) + '</span>';
  }

  // ---------- 1) REBUILD LOBBY (Friends) using window.mpRoom + reliable poll ----------
  function renderRoomLobby(){
    try {
      var room = window.mpRoom;
      if (!room) return;
      if (typeof clearKeepMp === "function") clearKeepMp("Room: " + room.code);
      else clear("Room: " + room.code);

      var codeBox = document.createElement("div");
      codeBox.className = "profile-card";
      codeBox.style.textAlign = "center";
      codeBox.innerHTML =
        '<div style="font-size:14px;opacity:.75">Room Code</div>' +
        '<div style="font-size:44px;font-weight:800;letter-spacing:8px;color:var(--pen)">' + escF(room.code) + '</div>' +
        '<div style="font-size:13px;opacity:.8;margin-top:4px">' + escF(room.category || "Mixed") + ' • ' + (room.totalQuestions || 5) + ' questions</div>';
      app.append(codeBox);

      var actBar = document.createElement("div");
      actBar.className = "small-actions";
      var copyBtn = document.createElement("button");
      copyBtn.textContent = "📋 Copy Code";
      copyBtn.onclick = async function(){
        try { await navigator.clipboard.writeText(room.code); toast("Code copied: " + room.code); } catch(e){ toast("Code: " + room.code); }
      };
      var shareBtn = document.createElement("button");
      shareBtn.textContent = "📲 Share Code";
      shareBtn.onclick = async function(){
        var txt = "Join my Smart GK quiz room! Code: " + room.code + " — Open Smart GK → Play with Friends → Join Room.";
        try {
          if (navigator.share) await navigator.share({ title: "Smart GK Room", text: txt });
          else { await navigator.clipboard.writeText(txt); toast("Invite copied"); }
        } catch(e){}
      };
      actBar.append(copyBtn, shareBtn);
      app.append(actBar);

      var players = Object.values(room.players || {});
      add("h2", "Players (" + players.length + "/4)");
      players.forEach(function(p){
        var card = document.createElement("div");
        card.className = "profile-card";
        card.innerHTML =
          '<div class="profile-top">' +
            '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
              avSafe(p.avatar, 26) +
              '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escF(p.name || "Player") + (p.uid === room.hostUid ? ' 👑' : '') + '</strong>' +
            '</span>' +
            '<span style="white-space:nowrap;flex-shrink:0">' + (p.score || 0) + ' pts</span>' +
          '</div>';
        app.append(card);
      });

      var isHost = room.hostUid === myUid();
      if (room.status === "waiting") {
        if (isHost) {
          var startBtn = btn("▶️ Start Game (" + players.length + " player" + (players.length > 1 ? "s" : "") + ")", async function(b){
            b.disabled = true; b.textContent = "Starting...";
            try {
              var res = await api("/api/room/" + room.code + "/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ uid: myUid() })
              }, 15000);
              window.mpRoom = res.room;
              if (typeof showGame === "function") showGame();
            } catch(e) {
              toast("Start failed: " + (e.message || ""));
              b.disabled = false; b.textContent = "▶️ Start Game";
            }
          }, "main");
        } else {
          add("p", "⏳ Waiting for host " + escF(room.hostName || "Host") + " to start...");
        }
      }
      btn("Leave Room", function(){
        if (typeof stopMpPoll === "function") stopMpPoll();
        window.mpRoom = null;
        if (typeof multiplayerMenu === "function") multiplayerMenu();
      });
    } catch(e){}
  }

  window.showLobby = function(){
    if (typeof stopMpPoll === "function") stopMpPoll();
    renderRoomLobby();
    window.mpPollTimer = setInterval(async function(){
      if (!window.mpRoom) return;
      try {
        var res = await api("/api/room/" + window.mpRoom.code, {}, 8000);
        var prevStatus = window.mpRoom.status;
        window.mpRoom = res.room;
        if (window.mpRoom.status === "playing" && prevStatus === "waiting") {
          if (typeof stopMpPoll === "function") stopMpPoll();
          if (typeof showGame === "function") showGame();
          return;
        }
        renderRoomLobby();
      } catch(e){}
    }, 1200);
  };
  try { showLobby = window.showLobby; } catch(e){}

  // ---------- 2) REBUILD LEADERBOARD SCREEN cleanly ----------
  window.leaderboardScreen = function(scope){
    try { if (typeof stopMpPoll === "function") stopMpPoll(); } catch(e){}
    if (window.__sgkLbPoll) { clearInterval(window.__sgkLbPoll); window.__sgkLbPoll = null; }
    scope = scope || "live";
    clear("🏆 Leaderboard");

    var bar = document.createElement("div");
    bar.className = "tabbar";
    var bLive = document.createElement("button");
    bLive.textContent = "🔴 Live";
    var bDaily = document.createElement("button");
    bDaily.textContent = "Top Players";
    var bAll = document.createElement("button");
    bAll.textContent = "All-time";
    bLive.onclick = function(){ window.leaderboardScreen("live"); };
    bDaily.onclick = function(){ window.leaderboardScreen("daily"); };
    bAll.onclick = function(){ window.leaderboardScreen("all"); };
    if (scope === "live") bLive.classList.add("active");
    if (scope === "daily") bDaily.classList.add("active");
    if (scope === "all") bAll.classList.add("active");
    bar.append(bLive, bDaily, bAll);
    app.append(bar);

    var wrap = document.createElement("div");
    app.append(wrap);

    function rowCard(entry, idx){
      entry = entry || {};
      var card = document.createElement("div");
      card.className = "profile-card";
      var av = (typeof entry.avatar === "string" && entry.avatar.indexOf("data:image") === 0 && entry.avatar.length < 60000)
        ? '<img src="' + entry.avatar.replace(/"/g, "") + '" alt="" style="width:26px;height:26px;border-radius:50%;object-fit:cover;flex-shrink:0">'
        : avSafe((entry.avatar && entry.avatar.indexOf("data:image") === 0) ? "🎓" : entry.avatar, 26);
      card.innerHTML =
        '<div class="profile-top">' +
          '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
            '<span style="opacity:.8;font-weight:700;flex-shrink:0">' + (idx != null ? (idx + 1) + "." : "") + '</span>' +
            av +
            '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escF(entry.name || "Player") + '</strong>' +
          '</span>' +
          '<span style="white-space:nowrap;flex-shrink:0">' + (Number(entry.score) || 0) + '/' + (Number(entry.total) || 0) + (entry.level ? " • Lv " + entry.level : "") + '</span>' +
        '</div>';
      return card;
    }

    function loadLive(){
      api("/api/live", {}, 8000).then(function(d){
        wrap.replaceChildren();
        var h1 = document.createElement("h2"); h1.textContent = "🔴 Playing right now (" + ((d.active || []).length) + ")"; wrap.append(h1);
        if (!d.active || !d.active.length) {
          var p0 = document.createElement("p"); p0.textContent = "No one is playing at this moment."; wrap.append(p0);
        } else {
          d.active.forEach(function(p, i){
            var card = document.createElement("div");
            card.className = "profile-card";
            card.innerHTML =
              '<div class="profile-top">' +
                '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
                  avSafe(p.avatar, 26) +
                  '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escF(p.name || "Player") + '</strong>' +
                '</span>' +
                '<span style="white-space:nowrap;flex-shrink:0">' + (p.score || 0) + ' pts • x' + (p.streak || 0) + '</span>' +
              '</div>' +
              '<div style="margin-top:4px;font-size:13px;opacity:.8">' + escF(p.category || "Quiz") + ' • Q ' + (p.current || 0) + '/' + (p.total || 0) + '</div>';
            wrap.append(card);
          });
        }

        var h2 = document.createElement("h2"); h2.textContent = "Top Players Today"; wrap.append(h2);
        if (!d.top_daily || !d.top_daily.length) {
          var p1 = document.createElement("p"); p1.textContent = "No scores yet today."; wrap.append(p1);
        } else {
          d.top_daily.forEach(function(s, i){ wrap.append(rowCard(s, i)); });
        }

        var h3 = document.createElement("h2"); h3.textContent = "Top All-time"; wrap.append(h3);
        if (!d.top_all || !d.top_all.length) {
          var p2 = document.createElement("p"); p2.textContent = "No scores yet."; wrap.append(p2);
        } else {
          d.top_all.forEach(function(s, i){ wrap.append(rowCard(s, i)); });
        }
      }).catch(function(){
        wrap.replaceChildren();
        var p = document.createElement("p"); p.textContent = "Live server unavailable. Try again."; wrap.append(p);
      });
    }

    function loadScope(){
      api("/api/leaderboard?scope=" + scope, {}, 8000).then(function(d){
        wrap.replaceChildren();
        var h = document.createElement("h2");
        h.textContent = scope === "daily" ? "🏆 Top Players Today" : "🏆 All-time Leaderboard";
        wrap.append(h);
        var list = d.top || [];
        if (!list.length) {
          var p = document.createElement("p"); p.textContent = "No scores yet."; wrap.append(p);
        } else {
          list.forEach(function(s, i){ wrap.append(rowCard(s, i)); });
        }
      }).catch(function(){
        wrap.replaceChildren();
        var p = document.createElement("p"); p.textContent = "Leaderboard unavailable. Try again."; wrap.append(p);
      });
    }

    if (scope === "live") {
      loadLive();
      window.__sgkLbPoll = setInterval(loadLive, 4000);
    } else {
      loadScope();
    }

    btn("Go back", home, "main");
  };
  try { leaderboardScreen = window.leaderboardScreen; } catch(e){}

  // Re-hook Home Leaderboard button to use new function
  function rehookHomeButtons(){
    try {
      document.querySelectorAll("button").forEach(function(b){
        var t = (b.textContent || "");
        if (/🏆 Leaderboard|Leaderboard/i.test(t) && !b.dataset.lbHookedV95) {
          b.dataset.lbHookedV95 = "1";
          b.onclick = function(){ window.leaderboardScreen("live"); };
        }
      });
    } catch(e){}
  }
  setInterval(rehookHomeButtons, 1000);
})();


/* PHONE_LOBBY_FIX_V96 */
(function(){
  if (window.__sgkPhoneLobbyV96) return;
  window.__sgkPhoneLobbyV96 = true;
  window.SGK_FEATURE_VERSION = 108;

  function escP(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function avSafe(av, size){
    av = String(av || "🎓").trim();
    var s = size || 26;
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) {
      return '<img src="' + av + '" alt="av" style="width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:inline-block;vertical-align:middle;border:2px solid #F2C14E;flex-shrink:0">';
    }
    if (av.indexOf(";base64,") >= 0 || av.length > 8) av = "🎓";
    return '<span style="display:inline-flex;width:' + s + 'px;height:' + s + 'px;align-items:center;justify-content:center;font-size:' + Math.round(s*0.68) + 'px;vertical-align:middle;border-radius:50%;background:#132A63;color:#F2C14E;border:2px solid #F2C14E;flex-shrink:0">' + escP(av) + '</span>';
  }

  var lobbyPoller = null;
  var currentCode = null;

  function stopLobbyPoller(){
    if (lobbyPoller) { clearInterval(lobbyPoller); lobbyPoller = null; }
  }

  var sgkB = window.API_BASE || window.SGK_API || "https://smartgk-api.onrender.com";
  function renderLobby(room){
    if (!room) return;
    if (typeof clearKeepMp === "function") clearKeepMp("Room: " + room.code);
    else clear("Room: " + room.code);

    var codeBox = document.createElement("div");
    codeBox.className = "profile-card";
    codeBox.style.textAlign = "center";
    codeBox.innerHTML =
      '<div style="font-size:14px;opacity:.75">Room Code</div>' +
      '<div style="font-size:44px;font-weight:800;letter-spacing:8px;color:var(--pen)">' + escP(room.code) + '</div>' +
      '<div style="font-size:13px;opacity:.8;margin-top:4px">' + escP(room.category || "Mixed") + ' • ' + (room.totalQuestions || 5) + ' questions</div>';
    app.append(codeBox);

    var actBar = document.createElement("div");
    actBar.className = "small-actions";
    var copyBtn = document.createElement("button");
    copyBtn.textContent = "📋 Copy Code";
    copyBtn.onclick = async function(){
      try { await navigator.clipboard.writeText(room.code); if (typeof toast === "function") toast("Code copied: " + room.code); }
      catch(e){ if (typeof toast === "function") toast("Code: " + room.code); }
    };
    var shareBtn = document.createElement("button");
    shareBtn.textContent = "📲 Share Code";
    shareBtn.onclick = async function(){
      var txt = "Join my Smart GK quiz room! Code: " + room.code + " — Open Smart GK → Play with Friends → Join Room.";
      try {
        if (navigator.share) await navigator.share({ title: "Smart GK Room", text: txt });
        else { await navigator.clipboard.writeText(txt); if (typeof toast === "function") toast("Invite copied"); }
      } catch(e){}
    };
    actBar.append(copyBtn, shareBtn);
    app.append(actBar);

    var players = Object.values(room.players || {});
    add("h2", "Players (" + players.length + "/4)");
    players.forEach(function(p){
      var card = document.createElement("div");
      card.className = "profile-card";
      card.innerHTML =
        '<div class="profile-top">' +
          '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
            avSafe(p.avatar, 26) +
            '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escP(p.name || "Player") + (p.uid === room.hostUid ? ' 👑' : '') + '</strong>' +
          '</span>' +
          '<span style="white-space:nowrap;flex-shrink:0">' + (p.score || 0) + ' pts</span>' +
        '</div>';
      app.append(card);
    });

    var isHost = room.hostUid === myUid();
    if (room.status === "waiting") {
      if (isHost) {
        var b = btn("▶️ Start Game (" + players.length + " player" + (players.length > 1 ? "s" : "") + ")", async function(btnEl){
          btnEl.disabled = true; btnEl.textContent = "Starting...";
          try {
            var res = await fetch(sgkB + "/api/room/" + room.code + "/start", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: myUid() })
            });
            var d = await res.json();
            if (!res.ok || d.error) throw new Error(d.error || ("HTTP " + res.status));
            window.mpRoom = d.room;
            stopLobbyPoller();
            if (typeof showGame === "function") showGame();
          } catch(e) {
            if (typeof toast === "function") toast("Start failed: " + (e.message || ""));
            btnEl.disabled = false; btnEl.textContent = "▶️ Start Game";
          }
        }, "main");
      } else {
        add("p", "⏳ Waiting for host " + escP(room.hostName || "Host") + " to start...");
      }
    }
    btn("Leave Room", function(){
      stopLobbyPoller();
      window.mpRoom = null;
      if (typeof multiplayerMenu === "function") multiplayerMenu();
    });
  }

  async function pollRoom(){
    if (!currentCode) return;
    try {
      // cache-buster + no-store so phone never reuses an old response
      var r = await fetch(sgkB + "/api/room/" + currentCode + "?ts=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      var d = await r.json();
      if (!d || !d.room) return;
      var prevStatus = window.mpRoom ? window.mpRoom.status : "waiting";
      window.mpRoom = d.room;
      var sig = JSON.stringify([d.room.code, d.room.status, d.room.players]); if (sig !== window.__sgkSig) { window.__sgkSig = sig; renderLobby(d.room); }
      if (d.room.status === "playing" && prevStatus === "waiting") {
        stopLobbyPoller();
        if (typeof showGame === "function") showGame();
      }
    } catch(e){}
  }

  window.showLobby = function(){
    stopLobbyPoller();
    if (!window.mpRoom) return;
    currentCode = window.mpRoom.code; window.__sgkSig = "";
    renderLobby(window.mpRoom);
    pollRoom();
    lobbyPoller = setInterval(pollRoom, 2500);
  };
  try { showLobby = window.showLobby; } catch(e){}
})();

/* FRIENDS_BADGE */
(function(){
  var count = 0;
  function uid(){
    try { if (profile && profile.syncId) return profile.syncId; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile")).syncId || ""; } catch(e){ return ""; }
  }
  function paint(){
    document.querySelectorAll("button").forEach(function(b){
      if (b.textContent.indexOf("Chat with Players") < 0) return;
      b.querySelectorAll("*").forEach(function(x){ if (x.className !== "sgk-people" && /^\d+$/.test(x.textContent.trim())) x.style.display = "none"; });
      var tag = b.querySelector(".sgk-people");
      if (!count) { if (tag) tag.remove(); return; }
      if (!tag) {
        tag = document.createElement("span");
        tag.className = "sgk-people";
        tag.style.cssText = "background:#e02424;color:#fff;border-radius:12px;padding:2px 8px;display:block;width:fit-content;margin:6px auto 0;font-size:12px";
        b.style.flexDirection = "column";
        b.appendChild(tag);
      }
      var text = count + (count === 1 ? " message" : " messages");
      if (tag.textContent !== text) tag.textContent = text;
    });
  }
  function check(){
    var me = uid();
    if (!me) return;
    var base = window.API_BASE || window.SGK_API || "https://smartgk-api.onrender.com";
    fetch(base + "/api/chat/threads?uid=" + encodeURIComponent(me), { cache: "no-store" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(d){
        if (!d || !d.threads) return;
        count = d.threads.filter(function(t){ return t.unread > 0; }).length;
        paint();
      })
      .catch(function(){});
  }
  setTimeout(check, 2000);
  setInterval(function(){ if (!document.hidden) check(); }, 60000);
  setInterval(paint, 1000);
})();

function sgkTok(){ try { return JSON.parse(localStorage.getItem("sgkAuth")).token || ""; } catch(e){ return ""; } }

/* CHAT_TOKEN */
(function(){
  var orig = window.fetch;
  window.fetch = function(url, opts){
    if (typeof url === "string" && url.indexOf("/api/chat/") >= 0) {
      var t = sgkTok();
      if (t) {
        opts = Object.assign({}, opts);
        var h = new Headers(opts.headers || {});
        h.set("Authorization", "Bearer " + t);
        opts.headers = h;
      }
    }
    return orig.call(this, url, opts);
  };
})();

/* CLAIM_BOOT */
setTimeout(function(){ var t = sgkTok(); if (t) fetch((window.API_BASE || "https://smartgk-api.onrender.com") + "/api/auth/claim-guest", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + t }, body: "{}" }).catch(function(){}); }, 3000);

/* FORGOT_UI */
setInterval(function(){
  var g = document.getElementById("auth-guest");
  if (!g || document.getElementById("sgk-forgot")) return;
  var b = document.createElement("button");
  b.type = "button"; b.id = "sgk-forgot"; b.textContent = "Forgot password?";
  g.parentNode.insertBefore(b, g);
  b.onclick = function(){
    var box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:999999;background:#101828;color:#fff;padding:60px 20px;overflow:auto";
    function field(label, type){
      var i = document.createElement("input");
      i.type = type; i.placeholder = label; i.autocapitalize = "off";
      i.style.cssText = "display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:12px;font-size:16px;background:#fff;color:#000";
      box.appendChild(i); return i;
    }
    function button(label, fn){
      var x = document.createElement("button");
      x.type = "button"; x.textContent = label; x.onclick = fn;
      x.style.cssText = "display:block;width:100%;margin:8px 0;padding:12px;font-size:16px";
      box.appendChild(x);
    }
    var u = field("Username", "text"), c = field("Recovery code", "text"), p = field("New password", "password");
    var msg = document.createElement("p"); box.appendChild(msg);
    button("Change password", function(){
      msg.textContent = "Please wait...";
      fetch((window.API_BASE || "https://smartgk-api.onrender.com") + "/api/auth/recover", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: u.value, code: c.value, password: p.value }) })
        .then(function(r){ return r.json(); })
        .then(function(d){ msg.textContent = d.ok ? "Password changed. Your NEW recovery code is " + d.code + ". Screenshot it, then close and log in." : (d.error || "Failed"); })
        .catch(function(){ msg.textContent = "No connection. Try again."; });
    });
    button("Close", function(){ box.remove(); });
    document.body.appendChild(box);
  };
}, 1000);

/* MYCODE_UI */
(function(){
  var busy = false;
  var timer = setInterval(function(){
    var t = sgkTok(), id = "";
    try { id = profile.syncId; } catch(e){}
    if (busy || !t || !id || document.hidden || document.getElementById("auth-guest")) return;
    if (localStorage.getItem("sgkCode_" + id)) return clearInterval(timer);
    busy = true;
    fetch((window.API_BASE || "https://smartgk-api.onrender.com") + "/api/auth/my-code", { method: "POST", headers: { "Authorization": "Bearer " + t } })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(d){
        if (!d || !d.code) { setTimeout(function(){ busy = false; }, 60000); return; }
        var box = document.createElement("div");
        box.style.cssText = "position:fixed;inset:0;z-index:999999;background:#101828;color:#fff;padding:60px 20px;text-align:center;overflow:auto";
        box.innerHTML = "<h2>Your recovery code</h2><p style='font-size:30px;letter-spacing:3px'></p><p>Screenshot it or write it down. Keep it secret. You need it if you forget your password. It replaces any older code.</p>";
        box.querySelector("p").textContent = d.code;
        var ok = document.createElement("button");
        ok.textContent = "I saved it";
        ok.style.cssText = "width:100%;padding:14px;font-size:16px";
        ok.onclick = function(){ localStorage.setItem("sgkCode_" + id, "1"); box.remove(); clearInterval(timer); };
        box.appendChild(ok);
        document.body.appendChild(box);
      })
      .catch(function(){ setTimeout(function(){ busy = false; }, 60000); });
  }, 5000);
})();


/* ADMIN_BUTTON */
(function(){
  var oldTools = toolsMenu;
  toolsMenu = function(){
    oldTools();
    var title = app.querySelector("h2");
    var t = sgkTok();
    if (!t) return;
    api("/api/reports", { headers: { "Authorization": "Bearer " + t } })
      .then(function(){
        if (title && title.isConnected) btn("Remote packs & reports (admin)", adminMenu);
      })
      .catch(function(){});
  };
})();


/* TEAM_MYTEAM_FIX_V98 */
(function(){
  if (window.__sgkTeamMyTeamV98) return;
  window.__sgkTeamMyTeamV98 = true;
  window.SGK_FEATURE_VERSION = 108;

  function escT(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }

  function normalizeTeamRoom(room){
    if (!room) return room;
    var uid = myUid();
    if (!room.viewerTeam) {
      var teams = room.teams || {};
      for (var letter in teams) {
        var t = teams[letter];
        if (!t) continue;
        if (t.headUid && String(t.headUid) === uid) { room.viewerTeam = letter; break; }
        if (t.members && Array.isArray(t.members)) {
          for (var i = 0; i < t.members.length; i++) {
            if (t.members[i] && String(t.members[i].uid) === uid) { room.viewerTeam = letter; break; }
          }
        }
        if (room.viewerTeam) break;
      }
    }
    room.myTeam = room.viewerTeam || room.myTeam || null;
    return room;
  }

  // Hook fetch for team APIs to normalize myTeam automatically
  var origFetch = window.fetch;
  if (!window.__sgkTeamFetchV98) {
    window.__sgkTeamFetchV98 = true;
    window.fetch = function(url, opts){
      var p = origFetch.apply(this, arguments);
      try {
        if (typeof url === "string" && url.indexOf("/api/team") >= 0) {
          p.then(function(res){
            res.clone().json().then(function(d){
              if (d && d.room) {
                normalizeTeamRoom(d.room);
                if (d.team && d.room) d.room.viewerTeam = d.room.viewerTeam || d.team;
                if (d.teamCode && d.room) d.room.myTeamCode = d.teamCode;
                window.teamRoom = d.room;
              } else if (d && d.matchCode && d.room) {
                normalizeTeamRoom(d.room);
                window.teamRoom = d.room;
              }
            }).catch(function(){});
          }).catch(function(){});
        }
      } catch(e){}
      return p;
    };
  }

  // Wrap showTeamGame to render options reliably
  if (typeof window.showTeamGame === "function" && !window.__sgkTeamGameWrapV98) {
    window.__sgkTeamGameWrapV98 = true;
    var origShowGame = window.showTeamGame;
    window.showTeamGame = function(){
      window.teamRoom = normalizeTeamRoom(window.teamRoom);
      return origShowGame.apply(this, arguments);
    };
  }

  // Also override startTeamGame if exposed globally
  if (typeof window.startTeamGame === "function" && !window.__sgkStartTeamGameWrapV98) {
    window.__sgkStartTeamGameWrapV98 = true;
    var origStartTeamGame = window.startTeamGame;
    window.startTeamGame = function(){
      window.teamRoom = normalizeTeamRoom(window.teamRoom);
      return origStartTeamGame.apply(this, arguments);
    };
  }

  // Save teamRoom after start / poll; refresh UI
  setInterval(function(){
    try {
      if (window.teamRoom) normalizeTeamRoom(window.teamRoom);
    } catch(e){}
  }, 800);
})();


/* TEAM_SCREEN_SAFE_V103 */
window.__sgkNormalizeTeamRoom = function(r){
  if (!r) return r;
  try {
    var uid = (typeof teamGetUid === "function") ? String(teamGetUid()) : (window.profile && window.profile.syncId ? String(window.profile.syncId) : "");
    var mt = r.myTeam || r.viewerTeam || "";
    if (!mt && uid) {
      Object.keys(r.teams || {}).forEach(function(lt){
        var t = r.teams[lt];
        if (!t) return;
        if (t.headUid && String(t.headUid) === uid) mt = lt;
        if (Array.isArray(t.members) && t.members.some(function(m){ return m && String(m.uid) === uid; })) mt = lt;
      });
    }
    if (!mt && r.hostUid && uid && String(r.hostUid) === uid) mt = "A";
    if (mt) { r.myTeam = mt; r.viewerTeam = mt; }
  } catch(e){}
  return r;
};
try { if (typeof teamSanitizeClient === "undefined") {} } catch(e){}


/* CHAT_PRO_V104 */
(function(){
  if (window.__sgkChatProV104) return;
  window.__sgkChatProV104 = true;
  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-chat-pro-v104-style";
  st.textContent = `
  .wa-send-main svg, .wa-pill-icon svg { width:22px; height:22px; display:block; }
  .wa-input-pill input.wa-rec-input { color:#ff8a80 !important; font-weight:700; opacity:1 !important; }
  .wa-pill-icon.wa-cancel-rec { color:#ff6b6b !important; font-size:22px !important; font-weight:800; }
  .wa-img-viewer .wa-iv-caption { position:absolute; left:0; right:0; bottom:calc(18px + env(safe-area-inset-bottom)); padding:10px 16px; text-align:center; color:#e9edef; font-size:14px; background:linear-gradient(transparent, rgba(0,0,0,.75)); }
  .wa-img-viewer .wa-iv-save { position:absolute; left:14px; bottom:calc(18px + env(safe-area-inset-bottom)); padding:9px 14px; border-radius:999px; border:none; background:#00a884; color:#fff; font-weight:800; font-size:13.5px; cursor:pointer; z-index:2; }
  .wa-img-viewer .wa-iv-close { position:absolute; top:calc(14px + env(safe-area-inset-top)); right:14px; width:40px !important; height:40px !important; padding:0 !important; margin:0 !important; border-radius:50% !important; border:none !important; background:rgba(255,255,255,.18) !important; color:#fff !important; font-size:20px !important; display:grid; place-items:center; cursor:pointer; text-align:center !important; z-index:2; }
  `;
  document.head.appendChild(st);

  var ICON_CAM = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
  var ICON_MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
  var ICON_STOP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

  function escP(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function fmtDur(sec){
    sec = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escP(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function refreshBadges(){
    try { if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge(); } catch(e){}
    try { if (typeof window.sgkUpdateChatBadgeV76 === "function") window.sgkUpdateChatBadgeV76(true); } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.sgkSavePhotoDataUrl = function(dataUrl, fileName){
    try {
      var arr = dataUrl.split(",");
      var mime = (arr[0].match(/:(.*?);/) || [,"image/jpeg"])[1];
      var bstr = atob(arr[1]);
      var n = bstr.length, u8 = new Uint8Array(n);
      while(n--) u8[n] = bstr.charCodeAt(n);
      var file = new File([u8], fileName || "smartgk_photo.jpg", { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "Smart GK Photo" }).catch(function(){});
        return;
      }
    } catch(e){}
    try {
      var a = document.createElement("a");
      a.href = dataUrl;
      a.download = fileName || "smartgk_photo.jpg";
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (typeof toast === "function") toast("Photo saved");
    } catch(e) { if (typeof toast === "function") toast("Long-press the photo to save"); }
  };

  window.sgkOpenImageViewer = function(src, caption, fromName){
    var old = document.getElementById("wa-img-viewer");
    if (old) old.remove();
    var v = document.createElement("div");
    v.id = "wa-img-viewer";
    v.className = "wa-img-viewer";
    v.style.cssText = "position:fixed;inset:0;z-index:25000;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;padding:16px;";
    var capText = "";
    if (caption) capText = (fromName ? fromName + ": " : "") + caption;
    v.innerHTML =
      '<img src="' + src + '" alt="photo" style="max-width:100%;max-height:86vh;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.6);">' +
      '<button type="button" class="wa-iv-close">\u2715</button>' +
      '<button type="button" class="wa-iv-save">Save Photo</button>' +
      (capText ? '<div class="wa-iv-caption">' + escP(capText) + '</div>' : '');
    document.body.appendChild(v);
    v.querySelector(".wa-iv-close").onclick = function(){ v.remove(); };
    v.querySelector(".wa-iv-save").onclick = function(ev){
      ev.stopPropagation();
      window.sgkSavePhotoDataUrl(src, "smartgk_" + Date.now() + ".jpg");
    };
    v.onclick = function(ev){ if (ev.target === v) v.remove(); };
  };

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;
    var replyTo = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "\u2190";
    backBtn.onclick = function(){
      if (recActive) cancelRecording();
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);
    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";
    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";

    var replyBar = document.createElement("div");
    replyBar.className = "wa-reply-bar";
    replyBar.style.display = "none";
    composerWrap.appendChild(replyBar);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        updateMainBtn();
        fileInp.value = "";
      });
    };

    var audioFileInp = document.createElement("input");
    audioFileInp.type = "file";
    audioFileInp.accept = "audio/*";
    audioFileInp.style.display = "none";
    audioFileInp.onchange = function(){
      var af = audioFileInp.files && audioFileInp.files[0];
      if (!af) return;
      if (af.size > 350000) { if (typeof toast === "function") toast("Audio too large (max ~15s)"); audioFileInp.value = ""; return; }
      var fr = new FileReader();
      fr.onload = function(){
        var dataUrl = String(fr.result || "");
        var ta = new Audio(dataUrl);
        ta.onloadedmetadata = function(){
          sendVoiceNote(dataUrl, af.type || "audio/mpeg", Math.max(1, Math.round(ta.duration || 1)));
          audioFileInp.value = "";
        };
        ta.onerror = function(){ sendVoiceNote(dataUrl, af.type || "audio/mpeg", 1); audioFileInp.value = ""; };
      };
      fr.readAsDataURL(af);
    };

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var picBtn = document.createElement("button");
    picBtn.type = "button";
    picBtn.className = "wa-pill-icon";
    picBtn.innerHTML = ICON_CAM;
    picBtn.title = "Send Picture";
    picBtn.onclick = function(){
      if (recActive) { cancelRecording(); return; }
      fileInp.click();
    };

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    pill.append(picBtn, inp);

    var sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "wa-send-main";
    sendBtn.innerHTML = ICON_MIC;

    composer.append(pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    // Voice recording state
    var recActive = false;
    var mediaRec = null, recChunks = [], recStream = null, recStart = 0, recTimer = null, recCancel = false;

    function stopRecStream(){
      try { if (recStream) recStream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
      recStream = null;
    }
    function stopRecTimer(){ if (recTimer) { clearInterval(recTimer); recTimer = null; } }

    function updateMainBtn(){
      if (recActive) {
        sendBtn.classList.add("recording");
        sendBtn.innerHTML = ICON_STOP;
        return;
      }
      sendBtn.classList.remove("recording");
      var hasContent = Boolean(inp.value.trim() || pendingImg);
      sendBtn.innerHTML = hasContent ? ICON_SEND : ICON_MIC;
    }

    function setRecordingUI(on){
      if (on) {
        recActive = true;
        picBtn.innerHTML = "\u2715";
        picBtn.classList.add("wa-cancel-rec");
        inp.disabled = true;
        inp.classList.add("wa-rec-input");
        inp.value = "Recording 0:00";
        updateMainBtn();
      } else {
        recActive = false;
        picBtn.innerHTML = ICON_CAM;
        picBtn.classList.remove("wa-cancel-rec");
        inp.disabled = false;
        inp.classList.remove("wa-rec-input");
        if ((inp.value || "").indexOf("Recording ") === 0) inp.value = "";
        updateMainBtn();
      }
    }

    function cancelRecording(){
      if (!recActive) return;
      recCancel = true;
      stopRecTimer(); stopRecStream();
      try { if (mediaRec && mediaRec.state !== "inactive") mediaRec.stop(); } catch(e){}
      setRecordingUI(false);
      if (typeof toast === "function") toast("Recording cancelled");
    }

    async function startVoiceRec(){
      if (recActive) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
        if (typeof toast === "function") toast("Voice recording not supported here");
        return;
      }
      try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch(e) { if (typeof toast === "function") toast("Mic blocked. Allow Microphone in Settings or pick an audio file"); try { audioFileInp.click(); } catch(e2){} return; }

      recChunks = []; recCancel = false; recStart = Date.now();
      setRecordingUI(true);

      var mime = "";
      try {
        var candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
        for (var ci = 0; ci < candidates.length; ci++) {
          if (!MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(candidates[ci])) { mime = candidates[ci]; break; }
        }
      } catch(e) { mime = ""; }
      try { mediaRec = mime ? new MediaRecorder(recStream, { mimeType: mime, audioBitsPerSecond: 24000 }) : new MediaRecorder(recStream); }
      catch(e) { mediaRec = new MediaRecorder(recStream); }

      mediaRec.ondataavailable = function(ev){ if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      mediaRec.onstop = function(){
        var dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
        var usedMime = (mediaRec && mediaRec.mimeType) || "audio/webm";
        stopRecTimer(); stopRecStream();
        setRecordingUI(false);
        if (recCancel) { mediaRec = null; return; }
        var blob = new Blob(recChunks, { type: usedMime });
        if (blob.size < 300) { if (typeof toast === "function") toast("Recording too short — try again"); mediaRec = null; return; }
        if (blob.size > 420000) { if (typeof toast === "function") toast("Voice note too long (max 15s)"); mediaRec = null; return; }
        var fr = new FileReader();
        fr.onload = function(){
          var b64 = String(fr.result || "");
          mediaRec = null;
          sendVoiceNote(b64, usedMime, dur);
        };
        fr.readAsDataURL(blob);
      };
      mediaRec.start();
      recTimer = setInterval(function(){
        var el = Math.round((Date.now() - recStart) / 1000);
        inp.value = "Recording " + fmtDur(el);
        if (el >= 15 && mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
      }, 250);
    }

    async function sendVoiceNote(dataUrl, mime, dur){
      var p = getP();
      try {
        await fetch(API_BASE + "/api/chat/dm/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, name: p.name || "Guest", avatar: p.avatarPhoto || p.avatar || "G", audioBase64: dataUrl, mime: mime || "audio/webm", duration: dur || 0 })
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        lastSig = "";
        await loadMessages(true);
        refreshBadges();
      } catch(e) {
        if (typeof toast === "function") toast("Could not send voice note");
      }
    }

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) { inp.placeholder = "Message"; return; }
      inp.placeholder = "Add a caption (optional)...";
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview"><span style="font-size:12px;color:#8696a0">Photo ready — type a caption or press send</span>';
      var rm = document.createElement("button");
      rm.textContent = "\u2715";
      rm.onclick = function(){ pendingImg = null; renderPreview(); updateMainBtn(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
    }

    function renderReplyBar(){
      replyBar.replaceChildren();
      if (!replyTo) { replyBar.style.display = "none"; return; }
      replyBar.style.display = "flex";
      var line = document.createElement("div");
      line.className = "rb-line";
      line.innerHTML = '<strong>' + escP(replyTo.name || "Replying") + '</strong>' +
        escP(replyTo.isImage ? "\uD83D\uDCF7 Photo" : (replyTo.isVoice ? "\uD83C\uDFA4 Voice note" : (replyTo.text || "")));
      var close = document.createElement("button");
      close.className = "rb-close";
      close.textContent = "\u2715";
      close.onclick = function(){ replyTo = null; renderReplyBar(); };
      replyBar.append(line, close);
    }

    function setReplyTo(m){
      replyTo = {
        name: m.name || other.name || "Player",
        text: m.text || "",
        isImage: Boolean(m.image),
        isVoice: Boolean(m.voiceId)
      };
      renderReplyBar();
      inp.focus();
    }

    async function editMessage(m, idx){
      var newText = prompt("Edit message:", m.text || "");
      if (newText === null) return;
      newText = newText.trim();
      if (!newText || newText === m.text) return;
      try {
        await fetch(API_BASE + "/api/chat/dm/edit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, msgIndex: idx, text: newText })
        });
        lastSig = "";
        await loadMessages(true);
        if (typeof toast === "function") toast("Message edited");
      } catch(e) { if (typeof toast === "function") toast("Edit failed"); }
    }

    async function deleteMessage(m, idx){
      if (!confirm("Delete this message?")) return;
      try {
        await fetch(API_BASE + "/api/chat/dm/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: me, to: other.uid, msgIndex: idx })
        });
        lastSig = "";
        await loadMessages(true);
        if (typeof toast === "function") toast("Message deleted");
      } catch(e) { if (typeof toast === "function") toast("Delete failed"); }
    }

    async function forwardMessage(m){
      var peers = [];
      try {
        var rp = await fetch(API_BASE + "/api/chat/players?ts=" + Date.now(), { cache: "no-store" });
        var dp = await rp.json();
        peers = (dp.players || []).filter(function(p){ return p && p.uid && p.uid !== me; });
      } catch(e){}
      if (!peers.length) { if (typeof toast === "function") toast("No players to forward to"); return; }

      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";
      var h = document.createElement("div");
      h.style.cssText = "font-weight:700;padding:4px 8px 8px;color:#F2C14E";
      h.textContent = "Forward to...";
      card.appendChild(h);

      var listWrap = document.createElement("div");
      listWrap.style.cssText = "max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px";
      peers.forEach(function(p){
        var b = document.createElement("button");
        b.className = "wa-action-btn";
        b.textContent = p.name || "Player";
        b.onclick = async function(){
          bd.remove();
          try {
            await fetch(API_BASE + "/api/chat/dm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                uid: me, to: p.uid,
                name: (getP().name) || "Guest",
                avatar: (getP().avatarPhoto || getP().avatar || "G"),
                text: m.text || "",
                image: m.image || undefined,
                voiceId: m.voiceId || undefined,
                duration: m.duration || undefined,
                forwarded: true
              })
            });
            if (typeof toast === "function") toast("Forwarded to " + (p.name || "Player"));
            if (p.uid === other.uid) { lastSig = ""; await loadMessages(true); }
          } catch(e){ if (typeof toast === "function") toast("Forward failed"); }
        };
        listWrap.appendChild(b);
      });
      card.appendChild(listWrap);

      var cancel = document.createElement("button");
      cancel.className = "wa-action-btn cancel";
      cancel.textContent = "Cancel";
      cancel.onclick = function(){ bd.remove(); };
      card.appendChild(cancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function copyMessage(m){
      var text = m.text || (m.image ? "[Photo]" : (m.voiceId ? "[Voice note]" : ""));
      try {
        navigator.clipboard.writeText(text).then(function(){
          if (typeof toast === "function") toast("Copied");
        }).catch(function(){ if (typeof toast === "function") toast("Could not copy"); });
      } catch(e){ if (typeof toast === "function") toast("Could not copy"); }
    }

    function openActionSheet(m, idx, mine){
      var bd = document.createElement("div");
      bd.className = "wa-action-sheet";
      var card = document.createElement("div");
      card.className = "wa-action-card";

      var bReply = document.createElement("button");
      bReply.className = "wa-action-btn";
      bReply.textContent = "\u21A9 Reply";
      bReply.onclick = function(){ bd.remove(); setReplyTo(m); };
      card.append(bReply);

      var bCopy = document.createElement("button");
      bCopy.className = "wa-action-btn";
      bCopy.textContent = "\u29C9 Copy";
      bCopy.onclick = function(){ bd.remove(); copyMessage(m); };
      card.append(bCopy);

      if (m.image && m.image.indexOf("data:image") === 0) {
        var bSave = document.createElement("button");
        bSave.className = "wa-action-btn";
        bSave.textContent = "Save Photo";
        bSave.onclick = function(){
          bd.remove();
          window.sgkSavePhotoDataUrl(m.image, "smartgk_" + (m.at || Date.now()) + ".jpg");
        };
        card.append(bSave);
      }

      var bFwd = document.createElement("button");
      bFwd.className = "wa-action-btn";
      bFwd.textContent = "\u27A6 Forward";
      bFwd.onclick = function(){ bd.remove(); forwardMessage(m); };
      card.append(bFwd);

      if (mine && m.text) {
        var bEdit = document.createElement("button");
        bEdit.className = "wa-action-btn";
        bEdit.textContent = "\u270E Edit";
        bEdit.onclick = function(){ bd.remove(); editMessage(m, idx); };
        card.append(bEdit);
      }

      if (mine) {
        var bDel = document.createElement("button");
        bDel.className = "wa-action-btn";
        bDel.style.color = "#ff6b6b";
        bDel.textContent = "\uD83D\uDDD1 Delete";
        bDel.onclick = function(){ bd.remove(); deleteMessage(m, idx); };
        card.append(bDel);
      }

      var bCancel = document.createElement("button");
      bCancel.className = "wa-action-btn cancel";
      bCancel.textContent = "Cancel";
      bCancel.onclick = function(){ bd.remove(); };
      card.append(bCancel);

      bd.appendChild(card);
      document.body.appendChild(bd);
      bd.onclick = function(ev){ if (ev.target === bd) bd.remove(); };
    }

    function attachSwipeAndLongPress(rowEl, m, idx, mine){
      var startX = 0, startY = 0, dragging = false, swiped = false, moved = false;
      var holdTimer = null;

      rowEl.addEventListener("touchstart", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t) return;
        startX = t.clientX; startY = t.clientY; dragging = true; swiped = false; moved = false;
        holdTimer = setTimeout(function(){
          holdTimer = null;
          if (!moved) openActionSheet(m, idx, mine);
        }, 550);
      }, { passive: true });

      rowEl.addEventListener("touchmove", function(ev){
        var t = ev.touches && ev.touches[0];
        if (!t || !dragging) return;
        var dx = t.clientX - startX, dy = t.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) { moved = true; if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }
        if (dx > 18 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      }, { passive: true });

      rowEl.addEventListener("touchend", function(){
        dragging = false;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });

      rowEl.addEventListener("mousedown", function(ev){
        if (ev.button !== 0) return;
        startX = ev.clientX; startY = ev.clientY; dragging = true; swiped = false; moved = false;
      });
      rowEl.addEventListener("mousemove", function(ev){
        if (!dragging) return;
        var dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
        if (dx > 18 && Math.abs(dx) > Math.abs(dy)) { swiped = true; rowEl.classList.add("swiping"); }
        else if (dx < 8) rowEl.classList.remove("swiping");
      });
      rowEl.addEventListener("mouseup", function(){
        if (!dragging) return;
        dragging = false;
        if (swiped) { rowEl.classList.remove("swiping"); setReplyTo(m); }
      });
      rowEl.addEventListener("contextmenu", function(ev){
        ev.preventDefault();
        openActionSheet(m, idx, mine);
      });
    }

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid) + "&ts=" + Date.now(), { cache: "no-store" });
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.voiceId || "") + ":" + (m.editedAt || "") + ":" + (m.forwarded ? "1" : "0"); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          var lastOtherName = null;
          msgs.forEach(function(m, idx){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");

            var arrow = document.createElement("div");
            arrow.className = "wa-swipe-arrow";
            arrow.textContent = "\u21A9";
            rowEl.appendChild(arrow);

            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var senderName = m.name || other.name || "Player";
              if (senderName !== lastOtherName) {
                var nm = document.createElement("div");
                nm.className = "wa-name";
                nm.textContent = senderName;
                bub.appendChild(nm);
                lastOtherName = senderName;
              }
            } else {
              lastOtherName = null;
            }

            if (m.forwarded) {
              var fwd = document.createElement("div");
              fwd.className = "wa-forwarded";
              fwd.textContent = "Forwarded";
              bub.appendChild(fwd);
            }

            if (m.replyTo) {
              var q = document.createElement("div");
              q.className = "wa-reply-quote";
              q.innerHTML = '<strong>' + escP(m.replyTo.name || "Reply") + '</strong>' +
                escP(m.replyTo.isImage ? "\uD83D\uDCF7 Photo" : (m.replyTo.isVoice ? "\uD83C\uDFA4 Voice note" : (m.replyTo.text || "")));
              bub.appendChild(q);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              im.onclick = (function(src, cap, nm){ return function(){ window.sgkOpenImageViewer(src, cap, nm); }; })(m.image, m.text || "", m.name || other.name);
              bub.appendChild(im);
            }

            if (m.voiceId) {
              var vWrap = document.createElement("div");
              vWrap.className = "wa-voice-bubble";
              var playB = document.createElement("button");
              playB.type = "button";
              playB.className = "wa-voice-play";
              playB.textContent = "\u25B6";
              var waveWrap = document.createElement("div");
              waveWrap.className = "wa-voice-wave";
              var fill = document.createElement("div");
              fill.className = "wa-voice-wave-fill";
              waveWrap.appendChild(fill);
              var durEl = document.createElement("div");
              durEl.className = "wa-voice-dur";
              durEl.textContent = fmtDur(m.duration || 0);
              var audioUrl = API_BASE + "/api/chat/dm/voice/" + encodeURIComponent(m.voiceId);
              var audio = new Audio();
              audio.preload = "auto";
              audio.src = audioUrl;
              audio.addEventListener("error", function(){
                if (typeof toast === "function") toast("Cannot play this audio format on this phone");
              });
              audio.addEventListener("loadedmetadata", function(){
                if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmtDur(audio.duration);
              });
              audio.addEventListener("timeupdate", function(){
                var d = audio.duration && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (m.duration || 1);
                fill.style.width = Math.min(100, (audio.currentTime / d) * 100) + "%";
              });
              audio.addEventListener("ended", function(){
                playB.textContent = "\u25B6";
                fill.style.width = "100%";
                setTimeout(function(){ fill.style.width = "0%"; }, 400);
              });
              playB.onclick = function(){
                if (audio.paused) {
                  document.querySelectorAll("audio").forEach(function(a){ try { a.pause(); } catch(e){} });
                  try { audio.load(); } catch(e){} var pr = audio.play(); if (pr && pr.catch) pr.catch(function(err){ if (typeof toast === "function") toast("Play failed: " + (err.message || "tap again")); });
                  playB.textContent = "\u275A\u275A";
                } else {
                  audio.pause();
                  playB.textContent = "\u25B6";
                }
              };
              vWrap.append(playB, waveWrap);
              bub.appendChild(vWrap);
              bub.appendChild(durEl);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.innerHTML = (m.editedAt ? '<span class="wa-edited-tag">edited</span> ' : '') + fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            attachSwipeAndLongPress(rowEl, m, idx, mine);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      updateMainBtn();
      var p = getP();
      var payload = {
        uid: me, to: other.uid,
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "G",
        text: text,
        image: img || undefined
      };
      if (replyTo) payload.replyTo = replyTo;
      replyTo = null;
      renderReplyBar();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        lastSig = "";
        await loadMessages(true);
        refreshBadges();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = function(){
      if (recActive) {
        if (mediaRec && mediaRec.state !== "inactive") { try { mediaRec.stop(); } catch(e){} }
        return;
      }
      var hasContent = Boolean(inp.value.trim() || pendingImg);
      if (!hasContent) {
        startVoiceRec();
        return;
      }
      doSend();
    };

    inp.addEventListener("input", updateMainBtn);
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); if (inp.value.trim() || pendingImg) doSend(); }
    });

    updateMainBtn();
    renderPreview();
    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      if (!recActive) loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      refreshBadges();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_NO_VOICE_V107 */
(function(){
  if (window.__sgkChatNoVoiceV107) return;
  window.__sgkChatNoVoiceV107 = true;
  window.SGK_FEATURE_VERSION = 108;

  var st = document.getElementById("sgk-no-voice-css");
  if (!st) {
    st = document.createElement("style");
    st.id = "sgk-no-voice-css";
    st.textContent = ".wa-voice-bubble,.wa-voice-play,.wa-voice-wave,.wa-voice-dur,.wa-voice-wave-fill{display:none!important}";
    document.head.appendChild(st);
  }

  var ICON_CAM = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';

  function escN(s){
    return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];
    });
  }
  function fmtTime(ts){
    try { return new Date(Number(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; }
  }
  function avHtml(av){
    av = String(av || "G");
    if (av.indexOf("data:image") === 0 || av.indexOf("http") === 0) return '<img src="' + av + '" alt="av">';
    return '<span>' + escN(av) + '</span>';
  }
  function getP(){
    try { if (typeof profile !== "undefined" && profile) return profile; } catch(e){}
    try { return JSON.parse(localStorage.getItem("profile") || "{}") || {}; } catch(e){}
    return {};
  }
  function myUid(){
    var p = getP();
    if (!p.syncId) {
      p.syncId = "SGK-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      try { save("profile", p); } catch(e){}
    }
    return String(p.syncId);
  }
  function rememberDmPeer(uid, name, avatar){
    if (!uid) return;
    try {
      var peers = JSON.parse(localStorage.getItem("sgkDmPeers") || "[]") || [];
      var found = peers.find(function(x){ return x.uid === uid; });
      if (found) { found.name = name || found.name; found.avatar = avatar || found.avatar; }
      else peers.push({ uid: uid, name: name || "Player", avatar: avatar || "G" });
      localStorage.setItem("sgkDmPeers", JSON.stringify(peers.slice(-40)));
    } catch(e){}
  }
  async function markRead(threadKey){
    try {
      await fetch(API_BASE + "/api/chat/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: myUid(), thread: threadKey, at: Date.now() })
      });
    } catch(e){}
  }
  function refreshBadges(){
    try { if (typeof window.sgkRefreshChatBadge === "function") window.sgkRefreshChatBadge(); } catch(e){}
    try { if (typeof window.sgkUpdateChatBadgeV76 === "function") window.sgkUpdateChatBadgeV76(true); } catch(e){}
  }
  function compressImage(file, cb){
    var reader = new FileReader();
    reader.onload = function(){
      var img = new Image();
      img.onload = function(){
        try {
          var maxSide = 720;
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var c = document.createElement("canvas");
          c.width = cw; c.height = ch;
          c.getContext("2d").drawImage(img, 0, 0, cw, ch);
          cb(null, c.toDataURL("image/jpeg", 0.72));
        } catch(e){ cb(e); }
      };
      img.onerror = function(){ cb(new Error("Invalid image")); };
      img.src = reader.result;
    };
    reader.onerror = function(){ cb(new Error("Read error")); };
    reader.readAsDataURL(file);
  }

  window.openChatRoom = function(mode, other){
    if (!other) {
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
      return;
    }
    try { if (typeof stopChatPoll === "function") stopChatPoll(); } catch(e){}
    if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }

    document.body.classList.add("sgk-wa-chat");
    document.body.classList.remove("ai-chat-mode", "robot-mode");
    if (typeof clear === "function") clear("Chat");
    app.replaceChildren();

    var me = myUid();
    var lastSig = "";
    var pendingImg = null;
    var replyTo = null;

    var root = document.createElement("div");
    root.className = "wa-root";

    var header = document.createElement("div");
    header.className = "wa-header";
    var backBtn = document.createElement("button");
    backBtn.className = "wa-back";
    backBtn.textContent = "\u2190";
    backBtn.onclick = function(){
      document.body.classList.remove("sgk-wa-chat");
      if (window.__sgkChatPoll) { clearInterval(window.__sgkChatPoll); window.__sgkChatPoll = null; }
      if (typeof window.chatDmListScreen === "function") window.chatDmListScreen();
    };
    var avEl = document.createElement("div");
    avEl.className = "wa-av";
    avEl.innerHTML = avHtml(other.avatar);
    var titleEl = document.createElement("div");
    titleEl.className = "wa-title";
    titleEl.textContent = other.name || "Player";
    header.append(backBtn, avEl, titleEl);
    root.appendChild(header);

    var previewWrap = document.createElement("div");
    previewWrap.id = "wa-img-preview-wrap";
    root.appendChild(previewWrap);

    var msgBox = document.createElement("div");
    msgBox.className = "wa-messages";
    root.appendChild(msgBox);

    var composerWrap = document.createElement("div");
    composerWrap.className = "wa-composer-wrap";

    var replyBar = document.createElement("div");
    replyBar.className = "wa-reply-bar";
    replyBar.style.display = "none";
    composerWrap.appendChild(replyBar);

    var composer = document.createElement("div");
    composer.className = "wa-composer";

    var fileInp = document.createElement("input");
    fileInp.type = "file";
    fileInp.accept = "image/*";
    fileInp.style.display = "none";
    fileInp.onchange = function(){
      var f = fileInp.files && fileInp.files[0];
      if (!f) return;
      compressImage(f, function(err, dataUrl){
        if (err || !dataUrl) { if (typeof toast === "function") toast("Could not process image"); return; }
        pendingImg = dataUrl;
        renderPreview();
        updateSendBtn();
        fileInp.value = "";
      });
    };

    var pill = document.createElement("div");
    pill.className = "wa-input-pill";

    var picBtn = document.createElement("button");
    picBtn.type = "button";
    picBtn.className = "wa-pill-icon";
    picBtn.innerHTML = ICON_CAM;
    picBtn.title = "Send Picture";
    picBtn.onclick = function(){ fileInp.click(); };

    var inp = document.createElement("input");
    inp.id = "chat-inp";
    inp.placeholder = "Message";
    inp.maxLength = 500;

    pill.append(picBtn, inp);

    var sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "wa-send-main";
    sendBtn.innerHTML = ICON_SEND;

    composer.append(pill, sendBtn, fileInp);
    composerWrap.appendChild(composer);
    root.appendChild(composerWrap);
    app.appendChild(root);

    function updateSendBtn(){
      var has = Boolean(inp.value.trim() || pendingImg);
      sendBtn.style.opacity = has ? "1" : "0.55";
    }

    function renderPreview(){
      previewWrap.replaceChildren();
      if (!pendingImg) { inp.placeholder = "Message"; updateSendBtn(); return; }
      inp.placeholder = "Add a caption (optional)...";
      var row = document.createElement("div");
      row.className = "wa-img-preview";
      row.innerHTML = '<img src="' + pendingImg + '" alt="preview"><span style="font-size:12px;color:#8696a0">Photo ready — type a caption or press send</span>';
      var rm = document.createElement("button");
      rm.textContent = "\u2715";
      rm.onclick = function(){ pendingImg = null; renderPreview(); };
      row.appendChild(rm);
      previewWrap.appendChild(row);
      updateSendBtn();
    }

    function renderReplyBar(){
      replyBar.replaceChildren();
      if (!replyTo) { replyBar.style.display = "none"; return; }
      replyBar.style.display = "flex";
      var line = document.createElement("div");
      line.className = "rb-line";
      line.innerHTML = '<strong>' + escN(replyTo.name || "Replying") + '</strong>' +
        escN(replyTo.isImage ? "Photo" : (replyTo.text || ""));
      var close = document.createElement("button");
      close.className = "rb-close";
      close.textContent = "\u2715";
      close.onclick = function(){ replyTo = null; renderReplyBar(); };
      replyBar.append(line, close);
    }

    function setReplyTo(m){
      replyTo = {
        name: m.name || other.name || "Player",
        text: m.text || "",
        isImage: Boolean(m.image)
      };
      renderReplyBar();
      inp.focus();
    }

    async function doSend(){
      var text = inp.value.trim();
      var img = pendingImg;
      if (!text && !img) return;
      inp.value = "";
      pendingImg = null;
      renderPreview();
      var p = getP();
      var payload = {
        uid: me, to: other.uid,
        name: p.name || "Guest",
        avatar: p.avatarPhoto || p.avatar || "G",
        text: text,
        image: img || undefined
      };
      if (replyTo) payload.replyTo = replyTo;
      replyTo = null;
      renderReplyBar();
      try {
        await fetch(API_BASE + "/api/chat/dm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        rememberDmPeer(other.uid, other.name, other.avatar);
        lastSig = "";
        await loadMessages(true);
        refreshBadges();
      } catch(e) {
        if (typeof toast === "function") toast("Send failed - check internet");
      }
    }

    sendBtn.onclick = doSend;
    inp.addEventListener("input", updateSendBtn);
    inp.addEventListener("keydown", function(ev){
      if (ev.key === "Enter") { ev.preventDefault(); doSend(); }
    });

    async function loadMessages(scrollBottom){
      try {
        var r = await fetch(API_BASE + "/api/chat/dm?uid=" + encodeURIComponent(me) + "&other=" + encodeURIComponent(other.uid) + "&ts=" + Date.now(), { cache: "no-store" });
        var d = await r.json();
        var msgs = (d && d.messages) || [];
        // Filter out any voice note messages completely
        msgs = msgs.filter(function(m){ return m && !m.voiceId; });
        var sig = msgs.map(function(m){ return (m.at||0) + ":" + (m.uid||"") + ":" + (m.text||"") + ":" + (m.image ? m.image.slice(0, 40) : "") + ":" + (m.editedAt || ""); }).join("|");
        if (sig === lastSig && !scrollBottom) return;
        lastSig = sig;

        msgBox.replaceChildren();
        if (!msgs.length) {
          var em = document.createElement("div");
          em.className = "wa-empty";
          em.textContent = "No messages yet. Say hello!";
          msgBox.appendChild(em);
        } else {
          var lastOtherName = null;
          msgs.forEach(function(m, idx){
            var mine = String(m.uid || "") === String(me);
            var rowEl = document.createElement("div");
            rowEl.className = "wa-row " + (mine ? "me" : "other");

            var arrow = document.createElement("div");
            arrow.className = "wa-swipe-arrow";
            arrow.textContent = "\u21A9";
            rowEl.appendChild(arrow);

            var bub = document.createElement("div");
            bub.className = "wa-bubble";

            if (!mine) {
              var senderName = m.name || other.name || "Player";
              if (senderName !== lastOtherName) {
                var nm = document.createElement("div");
                nm.className = "wa-name";
                nm.textContent = senderName;
                bub.appendChild(nm);
                lastOtherName = senderName;
              }
            } else {
              lastOtherName = null;
            }

            if (m.forwarded) {
              var fwd = document.createElement("div");
              fwd.className = "wa-forwarded";
              fwd.textContent = "Forwarded";
              bub.appendChild(fwd);
            }

            if (m.replyTo) {
              var q = document.createElement("div");
              q.className = "wa-reply-quote";
              q.innerHTML = '<strong>' + escN(m.replyTo.name || "Reply") + '</strong>' +
                escN(m.replyTo.isImage ? "Photo" : (m.replyTo.text || ""));
              bub.appendChild(q);
            }

            if (m.image && m.image.indexOf("data:image") === 0) {
              var im = document.createElement("img");
              im.className = "wa-img-in-bubble";
              im.src = m.image;
              im.alt = "photo";
              im.onclick = (function(src, cap, nm){ return function(){
                if (typeof window.sgkOpenImageViewer === "function") window.sgkOpenImageViewer(src, cap, nm);
                else {
                  var w = window.open("", "_blank");
                  if (w) w.document.write('<img src="' + src + '" style="max-width:100%">');
                }
              }; })(m.image, m.text || "", m.name || other.name);
              bub.appendChild(im);
            }

            if (m.text) {
              var tx = document.createElement("div");
              tx.textContent = m.text;
              bub.appendChild(tx);
            }

            var mt = document.createElement("div");
            mt.className = "wa-meta";
            mt.innerHTML = (m.editedAt ? '<span class="wa-edited-tag">edited</span> ' : '') + fmtTime(m.at);
            bub.appendChild(mt);

            rowEl.appendChild(bub);
            msgBox.appendChild(rowEl);
          });
        }
        if (scrollBottom) {
          requestAnimationFrame(function(){ msgBox.scrollTop = msgBox.scrollHeight; });
        }
        await markRead("dm:" + other.uid);
      } catch(e){}
    }

    updateSendBtn();
    renderPreview();
    loadMessages(true);
    window.__sgkChatPoll = setInterval(function(){
      if (!document.body.classList.contains("sgk-wa-chat")) {
        clearInterval(window.__sgkChatPoll);
        window.__sgkChatPoll = null;
        return;
      }
      loadMessages(false);
    }, 2000);

    markRead("dm:" + other.uid);
  };

  window.openPrivateChatWith = function(uid, name, avatar){
    rememberDmPeer(uid, name, avatar);
    markRead("dm:" + uid).then(function(){
      window.openChatRoom("dm", { uid: uid, name: name || "Player", avatar: avatar || "G" });
      refreshBadges();
    });
  };
  try { openPrivateChatWith = window.openPrivateChatWith; } catch(e){}
})();


/* CHAT_NO_MIC_EVERYWHERE_V108 */
(function(){
  if (window.__sgkNoMicEverywhereV108) return;
  window.__sgkNoMicEverywhereV108 = true;
  window.SGK_FEATURE_VERSION = 108;

  var st = document.createElement("style");
  st.id = "sgk-nomic-v108-css";
  st.textContent = `
    #team-rec-btn, #team-rec-status, .team-voice-btn,
    .wa-voice-bubble, .wa-voice-play, .wa-voice-wave, .wa-voice-dur,
    .wa-rec-status, .wa-rec-input { display: none !important; }
  `;
  document.head.appendChild(st);

  // Mic SVG signature path prefix (from v104 ICON_MIC)
  var MIC_SIG = "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z";
  var SEND_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
  var CAM_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';

  function removeVoiceUI(){
    try {
      // 1) Private chat send button: replace mic icon with send arrow
      document.querySelectorAll(".wa-send-main").forEach(function(btn){
        var html = btn.innerHTML || "";
        if (html.indexOf(MIC_SIG) >= 0) {
          btn.innerHTML = SEND_SVG;
          btn.classList.remove("recording");
        }
      });

      // 2) Private chat: if a "cancel recording" cross is showing in the picture button while not recording, restore camera
      document.querySelectorAll(".wa-pill-icon.wa-cancel-rec").forEach(function(b){
        b.classList.remove("wa-cancel-rec");
        b.innerHTML = CAM_SVG;
      });

      // 3) Remove team chat voice buttons and status
      document.querySelectorAll("#team-rec-btn, #team-rec-status, .team-voice-btn").forEach(function(el){ el.remove(); });

      // 4) Remove any voice-note bubbles anywhere
      document.querySelectorAll(".wa-voice-bubble, .wa-voice-play, .wa-voice-wave, .wa-voice-dur").forEach(function(el){ el.remove(); });

      // 5) Remove buttons whose text is Record Voice Note / Attach Audio File
      document.querySelectorAll("button").forEach(function(b){
        var t = (b.textContent || "").trim();
        if (/Record Voice Note|Attach Audio File/i.test(t)) b.remove();
      });
    } catch(e){}
  }

  // Run continuously via observer + interval to catch dynamically rendered chat/team screens
  try {
    new MutationObserver(removeVoiceUI).observe(document.body, { childList: true, subtree: true });
  } catch(e){}
  setInterval(removeVoiceUI, 500);
  document.addEventListener("DOMContentLoaded", removeVoiceUI);
  setTimeout(removeVoiceUI, 150);
  removeVoiceUI();
})();
