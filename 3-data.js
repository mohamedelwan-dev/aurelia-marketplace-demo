// Seed data for the Aurelia demo. All brands, people and products are fictional.
const IMG = n => window.IMGS[n];
const GALLERY = ['watch-rose','watch-classic','watch-smart','jewel-pearls','jewel-earrings','jewel-bracelet','jewel-ring','fash-suit','fash-yellow','fash-dress','fash-rack','home-chair','home-lamp','home-art','home-living','acc-round','acc-black','acc-bag','acc-pack','acc-sneaker'];

function seedData(){
  const users = [
    {id:'u1',name:'Admin Aurelia',email:'admin@aurelia.demo',pw:'demo1234',role:'admin',joined:'2026-01-04',active:true},
    {id:'u2',name:'Karim Fouad',email:'horloge@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-01-18',active:true},
    {id:'u3',name:'Salma Rashed',email:'eclat@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-02-02',active:true},
    {id:'u4',name:'Adam Naguib',email:'atelier@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-02-21',active:true},
    {id:'u5',name:'Mariam Sherif',email:'casa@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-03-11',active:true},
    {id:'u6',name:'Tarek Zaki',email:'optique@aurelia.demo',pw:'demo1234',role:'merchant',joined:'2026-04-09',active:true},
    {id:'u7',name:'Layla Mansour',email:'customer@aurelia.demo',pw:'demo1234',role:'customer',joined:'2026-03-02',active:true},
    {id:'u8',name:'Omar Hassan',email:'omar@example.com',pw:'demo1234',role:'customer',joined:'2026-03-15',active:true},
    {id:'u9',name:'Nour Adel',email:'nour@example.com',pw:'demo1234',role:'customer',joined:'2026-04-22',active:true},
    {id:'u10',name:'Youssef Khalil',email:'youssef@example.com',pw:'demo1234',role:'customer',joined:'2026-05-30',active:true},
    {id:'u11',name:'Hana Mostafa',email:'hana@example.com',pw:'demo1234',role:'customer',joined:'2026-07-12',active:true},
    {id:'u12',name:'Rami Ashour',email:'rami@example.com',pw:'demo1234',role:'merchant',joined:'2026-11-27',active:true}
  ];
  const stores = [
    {id:'s1',slug:'horloge-maison',name:'Horloge Maison',tagline:'Swiss-inspired timepieces, assembled to last generations.',category:'Watches',ownerId:'u2',status:'active',cover:'watch-rose',created:'2026-01-20'},
    {id:'s2',slug:'eclat-joaillerie',name:'Éclat Joaillerie',tagline:'Fine jewellery for the moments that deserve to be remembered.',category:'Jewellery',ownerId:'u3',status:'active',cover:'jewel-ring',created:'2026-02-05'},
    {id:'s3',slug:'atelier-noir',name:'Atelier Noir',tagline:'Considered tailoring and ready-to-wear, cut with intent.',category:'Fashion',ownerId:'u4',status:'active',cover:'hero-suit',created:'2026-02-24'},
    {id:'s4',slug:'casa-lumiere',name:'Casa Lumière',tagline:'Objects and furniture that make a room feel finished.',category:'Home',ownerId:'u5',status:'active',cover:'hero-living',created:'2026-03-14'},
    {id:'s5',slug:'optique-cuir',name:'Optique & Cuir',tagline:'Eyewear, leather and the small things you carry every day.',category:'Accessories',ownerId:'u6',status:'active',cover:'acc-bag',created:'2026-04-12'},
    {id:'s6',slug:'rami-studio',name:'Rami Studio',tagline:'A new boutique, awaiting approval.',category:'Home',ownerId:'u12',status:'pending',cover:'home-art',created:'2026-11-28'}
  ];
  const P = (id,storeId,title,price,cat,img,desc,stock,extra={}) => ({id,storeId,title,price,cat,img,desc,stock,status:'active',compare:null,...extra});
  const products = [
    P('p1','s1','Rosé Chronograph 38',1280,'Watches','watch-rose','A 38 mm chronograph with a rose-gold case, sapphire crystal and a Milanese-weave strap. Movement visible through the exhibition caseback.',14,{tag:'Bestseller'}),
    P('p2','s1','Classic Leather 36',640,'Watches','watch-classic','Minimal white dial, slim steel case and a hand-stitched taupe leather strap. Water resistant to 50 m.',22),
    P('p4','s1','Halo Smart Edition',390,'Watches','watch-smart','A quiet smartwatch in ceramic white. Seven-day battery, sleep tracking and no notifications you do not want.',31,{compare:450}),
    P('p5','s2','Perle Strand Necklace',920,'Jewellery','jewel-pearls','Hand-knotted cultured pearls with a platinum-plated clasp. Presented in a lacquered box.',9,{tag:'New'}),
    P('p6','s2','Émeraude Drop Earrings',1480,'Jewellery','jewel-earrings','Sapphire-blue crystal drops set in white gold vermeil, made to catch evening light.',5),
    P('p7','s2','Constellation Bracelet',1760,'Jewellery','jewel-bracelet','Diamond-cut links in polished sterling silver with a concealed safety clasp.',8,{tag:'Bestseller'}),
    P('p8','s2','Solitaire Halo Ring',2890,'Jewellery','jewel-ring','A halo-set solitaire with pavé shoulders. Sized to order; complimentary resizing within 60 days.',4),
    P('p9','s3','Navy Check Three-Piece',1190,'Fashion','fash-suit','Italian wool-blend three-piece in a navy window check. Half-canvassed jacket, working cuffs.',12,{tag:'Bestseller'}),
    P('p10','s3','Sunlit Lounge Set',260,'Fashion','fash-yellow','Soft brushed-cotton hoodie and jogger set in saffron. Unisex fit, heavyweight 420 gsm.',40,{compare:320}),
    P('p11','s3','Linen Summer Dress',310,'Fashion','fash-dress','A fluid linen dress with a relaxed waist and a hem that moves. Washed for softness.',18,{tag:'New'}),
    P('p12','s3','The Wardrobe Edit',480,'Fashion','fash-rack','Five essential pieces in neutral tones, curated by our studio. Mix, layer, repeat.',10),
    P('p13','s4','Saffron Lounge Chair',1450,'Home','home-chair','Solid ash frame with a deep velvet seat in warm mustard. Designed for long afternoons.',7,{tag:'Bestseller'}),
    P('p14','s4','Atelier Task Lamp',240,'Home','home-lamp','Powder-coated steel with a weighted base and a fully adjustable arm. Warm 2700K bulb included.',26),
    P('p15','s4','Gallery Print Set',380,'Home','home-art','Six archival giclée prints on cotton rag paper, ready to frame. Edition of 200.',19,{compare:450}),
    P('p16','s4','Linen Modular Sofa',3200,'Home','home-living','A deep three-seat sofa in stone linen with removable, washable covers and a kiln-dried frame.',3,{tag:'Limited'}),
    P('p17','s5','Round Wire Sunglasses',210,'Accessories','acc-round','Slim gold-tone wire frames with bottle-green UV400 lenses. Packed in a leather case.',34),
    P('p18','s5','Wayfarer Noir',180,'Accessories','acc-black','Hand-polished acetate frames in gloss black with polarised lenses.',28,{tag:'Bestseller'}),
    P('p19','s5','Verona Top-Handle Bag',890,'Accessories','acc-bag','Structured vegetable-tanned leather in vermilion with a suede lining and brass hardware.',11,{tag:'New'}),
    P('p20','s5','Commuter Backpack',260,'Accessories','acc-pack','Water-repellent navy canvas, padded laptop sleeve and full-grain leather trims.',24),
    P('p21','s5','Studio Court Sneaker',320,'Accessories','acc-sneaker','Minimal low-top sneaker in black leather with a stitched Margom sole. Made in Portugal.',20)
  ];
  const names = [['u7','Layla Mansour'],['u8','Omar Hassan'],['u9','Nour Adel'],['u10','Youssef Khalil'],['u11','Hana Mostafa']];
  const cities = ['Cairo, Egypt','Dubai, UAE','Alexandria, Egypt','Riyadh, KSA','Giza, Egypt'];
  const statuses = ['delivered','delivered','delivered','shipped','processing','delivered','paid','delivered'];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const orders = [];
  const now = new Date();
  for (let i = 0; i < 46; i++) {
    const daysAgo = Math.floor(Math.pow(rnd(), 1.25) * 29);
    const d = new Date(now.getTime() - daysAgo * 864e5 - Math.floor(rnd()*36e5*10));
    const n = 1 + Math.floor(rnd() * 3);
    const items = [];
    for (let k = 0; k < n; k++) {
      const p = products[Math.floor(rnd() * products.length)];
      if (items.find(x => x.pid === p.id)) continue;
      items.push({pid:p.id,storeId:p.storeId,title:p.title,price:p.price,qty:1 + (rnd() > .8 ? 1 : 0),img:p.img});
    }
    const c = names[Math.floor(rnd() * names.length)];
    const status = daysAgo > 6 ? (rnd() > .08 ? 'delivered' : 'cancelled') : statuses[Math.floor(rnd() * statuses.length)];
    const sub = items.reduce((s, x) => s + x.price * x.qty, 0);
    orders.push({id:'o' + (i + 1),no:'AU-' + (10240 + i),userId:c[0],customer:c[1],email:c[0] === 'u7' ? 'customer@aurelia.demo' : 'customer@example.com',
      city:cities[Math.floor(rnd() * cities.length)],items,subtotal:sub,shipping:sub > 500 ? 0 : 18,total:sub + (sub > 500 ? 0 : 18),status,date:d.toISOString()});
  }
  orders.sort((a, b) => new Date(a.date) - new Date(b.date));
  return {version:3,users,stores,products,orders,cart:[],session:null};
}
