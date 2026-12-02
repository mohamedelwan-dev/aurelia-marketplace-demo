// Seed data for the Aurelia collectibles demo. Stores, people and provenance stories are fictional.
const IMG = n => (window.IMGS[n] || window.IMGS['head']);
const GALLERY = ['aureus1','aureus2','aureus3','silver1','silver2','skel','handwatch','compass','head','pharaoh','angel','painting','fresco','ceramics','chess','mitts','cup','projector','tlr','typewriter','seats'];
const GRADES = ['Fair','Good','Very Good','Very Fine','Extremely Fine','Near Mint','Mint'];
const CATEGORIES = ['Coins','Watches & Instruments','Antiques & Art','Sports','Film & Cinema'];

function seedData(){
  const users = [
    {id:'u1',name:'Admin Aurelia',email:'admin@aurelia.demo',pw:'demo1234',role:'admin',joined:'2026-01-04',active:true},
    {id:'u2',name:'Karim Fouad',email:'numis@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-01-18',active:true},
    {id:'u3',name:'Salma Rashed',email:'chronos@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-02-02',active:true},
    {id:'u4',name:'Adam Naguib',email:'antiqua@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-02-21',active:true},
    {id:'u5',name:'Mariam Sherif',email:'arena@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-03-11',active:true},
    {id:'u6',name:'Tarek Zaki',email:'cinema@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-04-09',active:true},
    {id:'u7',name:'Layla Mansour',email:'customer@aurelia.demo',pw:'demo1234',role:'customer',joined:'2026-03-02',active:true},
    {id:'u8',name:'Omar Hassan',email:'omar@example.com',pw:'demo1234',role:'customer',joined:'2026-03-15',active:true},
    {id:'u9',name:'Nour Adel',email:'nour@example.com',pw:'demo1234',role:'customer',joined:'2026-04-22',active:true},
    {id:'u10',name:'Youssef Khalil',email:'youssef@example.com',pw:'demo1234',role:'customer',joined:'2026-05-30',active:true},
    {id:'u11',name:'Hana Mostafa',email:'hana@example.com',pw:'demo1234',role:'customer',joined:'2026-07-12',active:true},
    {id:'u12',name:'Rami Ashour',email:'rami@example.com',pw:'demo1234',role:'merchant',joined:'2026-11-27',active:true}
  ];
  const stores = [
    {id:'s1',slug:'numismatica-aurum',name:'Numismatica Aurum',tagline:'Ancient and historic coins, graded and certified.',category:'Coins',ownerId:'u2',status:'active',cover:'hero-head',created:'2026-01-20'},
    {id:'s2',slug:'chronos-and-co',name:'Chronos & Co',tagline:'Pocket watches, movements and instruments of measured time.',category:'Watches & Instruments',ownerId:'u3',status:'active',cover:'hero-watch',created:'2026-02-05'},
    {id:'s3',slug:'galerie-antiqua',name:'Galerie Antiqua',tagline:'Antiquities, paintings and objects with a story to tell.',category:'Antiques & Art',ownerId:'u4',status:'active',cover:'pharaoh2',created:'2026-02-24'},
    {id:'s4',slug:'arena-heritage',name:'Arena Heritage',tagline:'Sporting memorabilia from the great games of the past.',category:'Sports',ownerId:'u5',status:'active',cover:'mitts',created:'2026-03-14'},
    {id:'s5',slug:'cinema-vault',name:'Cinéma Vault',tagline:'Cameras, projectors and relics from the golden age of film.',category:'Film & Cinema',ownerId:'u6',status:'active',cover:'projector',created:'2026-04-12'},
    {id:'s6',slug:'rami-heritage',name:'Rami Heritage',tagline:'A new boutique, awaiting approval.',category:'Antiques & Art',ownerId:'u12',status:'pending',cover:'painting',created:'2026-11-28'}
  ];
  const cert = (n, issuer, date) => ({id:'AU-C-' + n, issuer, date});
  const P = (id,storeId,title,price,cat,img,desc,o) => ({id,storeId,title,price,cat,img,desc,status:'active',compare:null,stock:1,unique:true,era:'',condition:'Very Fine',provenance:'',cert:null,...o});
  const products = [
    P('p1','s1','Aureus of Lucius Verus',48500,'Coins','aureus1','Gold aureus struck in Rome in AD 163 under the co-emperor Lucius Verus. Strong portrait, full legend and a warm, even patina. Pierced in antiquity for wear as a pendant.',{era:'Rome, AD 163',condition:'Very Fine',provenance:'Found in Przelewice, Poland, 1912. Private Central European collection 1950 to 2019. Offered at auction in Zurich, 2020. Acquired by the present owner.',cert:cert('20481','Aurelia Numismatic Lab','2026-02-14'),tag:'Museum grade'}),
    P('p2','s1','Augustus Aurei, Lugdunum Pair',62000,'Coins','aureus2','A matched pair of gold aurei of Augustus from the Lugdunum mint, with the laureate head and the galloping horseman reverse. Sharp strike, lustrous fields.',{era:'Lugdunum, 15 BC',condition:'Extremely Fine',provenance:'Bibliothèque numismatique collection, Paris. Sold through a private treaty in 1987. Held in a Swiss family trust until 2024.',cert:cert('20517','Aurelia Numismatic Lab','2026-03-02'),tag:'Rare'}),
    P('p3','s1','Faustina II Aureus',39800,'Coins','aureus3','Gold aureus of Faustina the Younger under Antoninus Pius, AD 147 to 150. A refined portrait with a coiled hairstyle and a deep, buttery gold colour.',{era:'Rome, AD 147 to 150',condition:'Very Fine',provenance:'Gallo-Roman hoard, Tongeren region. Dispersed in the 1960s. Belgian private collection until 2022.',cert:cert('20533','Aurelia Numismatic Lab','2026-03-19')}),
    P('p4','s1','Qajar Silver Qiran, 1830',1450,'Coins','silver2','Silver qiran of Fath Ali Shah Qajar, 1830, with the lion and sun emblem beneath the royal crown. Crisp relief with attractive grey toning.',{era:'Persia, 1830',condition:'Extremely Fine',provenance:'Purchased from a Tehran dealer in the 1970s. Part of a small Persian coinage collection assembled over forty years.',cert:cert('20602','Aurelia Numismatic Lab','2026-04-05'),stock:3,unique:false}),
    P('p5','s1','Nader Shah Silver Rupi, Dagestan',780,'Coins','silver1','Silver rupi struck for Nader Shah at the Dagestan mint. Both sides show a full Persian inscription with a clear mint name.',{era:'Dagestan, c. 1740',condition:'Very Fine',provenance:'From the estate of a Cairo collector. Catalogued in the Tuhfa reference set.',cert:cert('20611','Aurelia Numismatic Lab','2026-04-11'),stock:4,unique:false}),
    P('p6','s2','Skeleton Hunter Pocket Watch',2350,'Watches & Instruments','skel','Open-face pocket watch with a skeletonised dial that shows the gilt movement at work. Roman numerals, blued hands and a heavy brass curb chain.',{era:'c. 1910',condition:'Very Good',provenance:'Bought new in Geneva by a railway engineer, then handed down by descent. Serviced in 2023 with a twelve month warranty.',cert:cert('31044','Chronos Horological Desk','2026-02-20'),tag:'Rare'}),
    P('p7','s2','Automatic Calibre, Exhibition Back',1890,'Watches & Instruments','handwatch','A mid-century automatic wristwatch photographed from the caseback, showing a clean, signed rotor and bridge finishing. Steel case with a leather strap.',{era:'c. 1972',condition:'Near Mint',provenance:'Single owner from new. Original purchase receipt and service record included.',cert:cert('31052','Chronos Horological Desk','2026-03-08'),stock:2,unique:false}),
    P('p8','s2','Brass Pocket Compass',340,'Watches & Instruments','compass','Hinged brass pocket compass with a luminous dial and a steady needle. A classic navigator\'s companion from the age of surveying.',{era:'c. 1925',condition:'Very Good',provenance:'Acquired from a maritime estate sale in Alexandria. Cleaned and recalibrated.',cert:cert('31088','Chronos Horological Desk','2026-04-01'),stock:6,unique:false,tag:'New'}),
    P('p9','s3','Limestone Head of a Ptolemaic Ruler',14800,'Antiques & Art','head','Carved limestone head with large, almond eyes and a calm expression. Traces of original pigment survive near the brow. Mounted on a custom museum stand.',{era:'Ptolemaic period, 3rd century BC',condition:'Very Good',provenance:'Egyptian private collection, acquired before 1970. Export documents and an independent expert opinion are available.',cert:cert('42007','Galerie Antiqua Expertise','2026-01-30'),tag:'Museum grade'}),
    P('p10','s3','Ramesside Pharaoh, Dark Stone Bust',9600,'Antiques & Art','pharaoh','Dark stone bust of a pharaoh in the nemes headdress, in the manner of the Ramesside court. Finely polished surface with a deep, even tone.',{era:'New Kingdom style',condition:'Extremely Fine',provenance:'Formerly in a European embassy collection. Sold by the estate in 2021 with a full dossier.',cert:cert('42015','Galerie Antiqua Expertise','2026-02-12')}),
    P('p11','s3','Winged Victory, Terracotta Figure',4200,'Antiques & Art','angel','A graceful terracotta figure of a winged Victory in flowing drapery, caught mid-flight. Warm clay with light surface burial deposits.',{era:'Hellenistic style',condition:'Good',provenance:'Mediterranean private collection. Documented since the 1960s.',cert:cert('42033','Galerie Antiqua Expertise','2026-03-03')}),
    P('p12','s3','Market Scene, Oil on Canvas',7900,'Antiques & Art','painting','Nineteenth-century oil on canvas of a bustling eastern market under a hazy sky. Atmospheric light and confident figures. Presented in its original gilt frame.',{era:'19th century',condition:'Very Good',provenance:'Private collection, Vienna. Exhibited in Cairo in 1998. Condition report and frame notes are available.',cert:cert('42041','Galerie Antiqua Expertise','2026-03-21'),tag:'Rare'}),
    P('p13','s3','Pompeiian Lararium Fresco Study',3400,'Antiques & Art','fresco','A finely painted study of a household shrine in the Pompeiian manner, with deities in procession beneath a pediment. Warm ochre and red tones.',{era:'19th century, after Pompeii',condition:'Very Good',provenance:'Grand Tour commission, later acquired by a London collector. Inscribed on the reverse.',cert:cert('42052','Galerie Antiqua Expertise','2026-04-02')}),
    P('p14','s3','Ottoman Painted Ceramics, Collection',2150,'Antiques & Art','ceramics','A group of hand-painted Ottoman-style ceramic vessels in red, gold and cobalt, built up over decades by one collector. Each piece signed on the base.',{era:'Early 20th century',condition:'Very Good',provenance:'Istanbul workshop pieces collected between 1950 and 1990. Shown with original dealer tags.',cert:cert('42060','Galerie Antiqua Expertise','2026-04-10'),stock:4,unique:false,compare:2600}),
    P('p15','s3','Boxwood Chess Set, Staunton Pattern',1250,'Antiques & Art','chess','A weighted boxwood and ebony chess set in the Staunton pattern. Every piece turned by hand, with a felted base and a rich, aged finish.',{era:'c. 1930',condition:'Near Mint',provenance:'Cairo chess club, donated after the 1952 season. Complete, thirty-two pieces.',cert:cert('42071','Galerie Antiqua Expertise','2026-04-18')}),
    P('p16','s4','Leather Fielder\'s Gloves, Pair',1780,'Sports','mitts','Two game-used leather fielder\'s gloves from the 1950s, tan and cream, with hand-laced webbing and a worn, honest patina.',{era:'1950s',condition:'Very Good',provenance:'Passed by the original player to a club trainer, then to a private collection. Accompanied by a signed letter from the family.',cert:cert('53012','Arena Heritage Authentication','2026-02-28'),tag:'Rare'}),
    P('p17','s4','Silver Challenge Cup, 1952',2900,'Sports','cup','A silver-plated challenge cup on a turned stem, awarded for the 1952 regional championship. Engraved with the winning side and date.',{era:'1952',condition:'Very Good',provenance:'Kept by the winning club until it closed in 1991. Later in a trophy collection in Alexandria.',cert:cert('53024','Arena Heritage Authentication','2026-03-27')}),
    P('p18','s5','16mm Cinema Projector',1650,'Film & Cinema','projector','A working 16mm projector with a brass lens barrel and a warm lamp glow, once used in a neighbourhood cinema club. Photographed mid-show.',{era:'c. 1955',condition:'Very Good',provenance:'Neighbourhood cinema club, Cairo. Restored in 2022 with a new belt set and a test reel.',cert:cert('64003','Cinéma Vault Authentication','2026-02-09'),tag:'Rare'}),
    P('p19','s5','Twin-Lens Reflex Camera',1150,'Film & Cinema','tlr','A waist-level twin-lens reflex camera with its original strap, seen through the ground-glass finder. Sharp viewing lens and smooth focusing.',{era:'c. 1950',condition:'Near Mint',provenance:'Studio photographer\'s personal camera, then a private collection. Tested with a roll of film in 2024.',cert:cert('64011','Cinéma Vault Authentication','2026-03-12')}),
    P('p20','s5','Screenwriter\'s Typewriter',780,'Film & Cinema','typewriter','A black enamel office typewriter with glass-topped keys and gilt decals, the sort of machine that wrote the scripts of the golden age.',{era:'c. 1930',condition:'Very Good',provenance:'Purchased from a Cairo studio office clearance. Ribbon, platen and carriage freshly serviced.',cert:cert('64024','Cinéma Vault Authentication','2026-03-30')}),
    P('p21','s5','Original Cinema Seats, Row of Four',2400,'Film & Cinema','seats','A row of four original cinema seats in deep red velvet with cast frames, saved from a historic picture palace.',{era:'1960s',condition:'Very Good',provenance:'Salvaged from a downtown cinema during its 2018 renovation. Sold as a set.',cert:cert('64035','Cinéma Vault Authentication','2026-04-14'),tag:'New'})
  ];
  const names = [['u7','Layla Mansour'],['u8','Omar Hassan'],['u9','Nour Adel'],['u10','Youssef Khalil'],['u11','Hana Mostafa']];
  const cities = ['Cairo, Egypt','Dubai, UAE','Alexandria, Egypt','Riyadh, KSA','Giza, Egypt'];
  const statuses = ['delivered','delivered','shipped','processing','delivered','paid','delivered'];
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const multi = products.filter(p => !p.unique), soldUnique = ['p3', 'p11', 'p15', 'p17'];
  const orders = []; const used = new Set();
  const now = new Date();
  for (let i = 0; i < 40; i++) {
    const daysAgo = Math.floor(Math.pow(rnd(), 1.25) * 29);
    const d = new Date(now.getTime() - daysAgo * 864e5 - Math.floor(rnd() * 36e5 * 10));
    const items = [];
    const n = 1 + Math.floor(rnd() * 2);
    for (let k = 0; k < n; k++) {
      let p;
      const su = soldUnique.find(id => !used.has(id));
      if (su && rnd() > .78) { p = prodById(su); used.add(su); } else p = multi[Math.floor(rnd() * multi.length)];
      if (items.find(x => x.pid === p.id)) continue;
      items.push({pid:p.id,storeId:p.storeId,title:p.title,price:p.price,qty:p.unique ? 1 : 1 + (rnd() > .8 ? 1 : 0),img:p.img});
    }
    function prodById(id){ return products.find(x => x.id === id); }
    const c = names[Math.floor(rnd() * names.length)];
    const status = daysAgo > 6 ? (rnd() > .08 ? 'delivered' : 'cancelled') : statuses[Math.floor(rnd() * statuses.length)];
    const sub = items.reduce((s, x) => s + x.price * x.qty, 0);
    orders.push({id:'o' + (i + 1),no:'AU-' + (10240 + i),userId:c[0],customer:c[1],email:c[0] === 'u7' ? 'customer@aurelia.demo' : 'customer@example.com',
      city:cities[Math.floor(rnd() * cities.length)],items,subtotal:sub,shipping:0,total:sub,status,date:d.toISOString()});
  }
  // any one-of-a-kind piece in a live (non-cancelled) order is sold; if its only order was cancelled, put it back on sale
  orders.sort((a, b) => new Date(a.date) - new Date(b.date));
  products.forEach(p => { if (p.unique) { const live = orders.some(o => o.status !== 'cancelled' && o.items.some(i => i.pid === p.id)); if (live) p.stock = 0; } });
  products.forEach(p => { if (!p.unique) { const q = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.items.filter(i => i.pid === p.id).reduce((t, i) => t + i.qty, 0), 0); p.stock = Math.max(1, p.stock - q); } });
  return {version:4,users,stores,products,orders,cart:[],session:null};
}
