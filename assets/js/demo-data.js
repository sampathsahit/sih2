/* ============================================================
   NATPAC_DEMO — SYNTHETIC DEMONSTRATION DATASET
   This data is entirely fabricated for demo purposes.
   It is NOT real NATPAC / Government of Kerala statistics.
   Used to power the analytics pages until a live pipeline
   (mobile app -> backend -> DB) is connected.
   ============================================================ */

const NATPAC_DEMO = (function(){

  const zones = [
    {id:"TVM-R1", name:"Pattom (Residential)", district:"Thiruvananthapuram", lat:8.5245, lng:76.9445, type:"residential"},
    {id:"TVM-C1", name:"Technopark", district:"Thiruvananthapuram", lat:8.5580, lng:76.8810, type:"employment"},
    {id:"TVM-C2", name:"Secretariat / Central Business", district:"Thiruvananthapuram", lat:8.4855, lng:76.9492, type:"commercial"},
    {id:"EKM-R1", name:"Kakkanad (Residential)", district:"Ernakulam", lat:10.0159, lng:76.3419, type:"residential"},
    {id:"EKM-C1", name:"InfoPark", district:"Ernakulam", lat:10.0130, lng:76.3600, type:"employment"},
    {id:"EKM-C2", name:"MG Road / CBD", district:"Ernakulam", lat:9.9720, lng:76.2841, type:"commercial"},
    {id:"EKM-S1", name:"Ernakulam Junction Station", district:"Ernakulam", lat:9.9695, lng:76.2854, type:"transit"},
    {id:"KZD-R1", name:"Mavoor Road (Residential)", district:"Kozhikode", lat:11.2540, lng:75.7900, type:"residential"},
    {id:"KZD-C1", name:"Kozhikode Medical College", district:"Kozhikode", lat:11.2050, lng:75.8100, type:"institutional"},
    {id:"THR-R1", name:"Ollur (Residential)", district:"Thrissur", lat:10.4880, lng:76.2150, type:"residential"},
    {id:"THR-C1", name:"Thrissur Round / CBD", district:"Thrissur", lat:10.5276, lng:76.2144, type:"commercial"},
    {id:"KNR-R1", name:"Thavakkara (Residential)", district:"Kannur", lat:11.8700, lng:75.3720, type:"residential"},
    {id:"KLM-R1", name:"Kadappakada (Residential)", district:"Kollam", lat:8.8850, lng:76.5980, type:"residential"},
    {id:"ALP-R1", name:"Mullakkal (Residential)", district:"Alappuzha", lat:9.4980, lng:76.3390, type:"residential"},
  ];

  const districts = [...new Set(zones.map(z=>z.district))];

  // OD pairs: origin -> destination, trips, modes, purpose, growth
  const odPairs = [
    {o:"TVM-R1",d:"TVM-C1",trips:41800,growth:14.2,purpose:{work:62,edu:9,shop:7,health:4,recreation:10,other:8},
      modes:{bus:19,twoWheeler:34,car:22,walk:6,rail:2,auto:17}},
    {o:"TVM-R1",d:"TVM-C2",trips:22600,growth:6.1,purpose:{work:38,edu:14,shop:22,health:9,recreation:9,other:8},
      modes:{bus:31,twoWheeler:28,car:16,walk:9,rail:1,auto:15}},
    {o:"EKM-R1",d:"EKM-C1",trips:52300,growth:18.7,purpose:{work:71,edu:6,shop:5,health:3,recreation:8,other:7},
      modes:{bus:14,twoWheeler:31,car:29,walk:4,rail:3,auto:19}},
    {o:"EKM-R1",d:"EKM-C2",trips:33900,growth:9.4,purpose:{work:44,edu:12,shop:19,health:6,recreation:11,other:8},
      modes:{bus:27,twoWheeler:24,car:19,walk:7,rail:8,auto:15}},
    {o:"EKM-C2",d:"EKM-S1",trips:28700,growth:5.2,purpose:{work:33,edu:10,shop:11,health:5,recreation:9,other:32},
      modes:{bus:12,twoWheeler:9,car:8,walk:38,rail:4,auto:29}},
    {o:"KZD-R1",d:"KZD-C1",trips:16400,growth:11.0,purpose:{work:20,edu:8,shop:6,health:52,recreation:6,other:8},
      modes:{bus:21,twoWheeler:30,car:18,walk:9,rail:1,auto:21}},
    {o:"THR-R1",d:"THR-C1",trips:19850,growth:4.3,purpose:{work:40,edu:16,shop:20,health:7,recreation:9,other:8},
      modes:{bus:29,twoWheeler:27,car:15,walk:11,rail:2,auto:16}},
    {o:"KNR-R1",d:"TVM-C2",trips:2100,growth:2.0,purpose:{work:20,edu:5,shop:5,health:5,recreation:55,other:10},
      modes:{bus:9,twoWheeler:4,car:12,walk:1,rail:61,auto:13}},
    {o:"KLM-R1",d:"EKM-C2",trips:6700,growth:7.8,purpose:{work:48,edu:10,shop:12,health:6,recreation:14,other:10},
      modes:{bus:33,twoWheeler:12,car:14,walk:2,rail:31,auto:8}},
    {o:"ALP-R1",d:"EKM-C2",trips:8900,growth:8.9,purpose:{work:42,edu:9,shop:14,health:6,recreation:19,other:10},
      modes:{bus:41,twoWheeler:19,car:13,walk:3,rail:12,auto:12}},
  ];

  function zoneName(id){const z=zones.find(z=>z.id===id);return z?z.name:id;}
  function zoneObj(id){return zones.find(z=>z.id===id);}

  // Corridors derived from OD pairs (top demand relations named as corridors)
  const corridors = odPairs.map((p,i)=>{
    const ptShare = p.modes.bus + p.modes.rail;
    const pvShare = p.modes.twoWheeler + p.modes.car;
    const accessGap = p.modes.walk > 30 ? 0.8 : (ptShare < 20 ? 0.7 : 0.35);
    const congestion = Math.min(1, p.trips/55000);
    const demand = Math.min(1, p.trips/55000);
    const growthN = Math.min(1, p.growth/20);
    const ptGap = Math.max(0, 1 - ptShare/45);
    const shiftPotential = Math.min(1, (pvShare/70) * (p.trips/50000));
    const safety = 0.5; // placeholder demo constant
    return {
      id:"COR-"+(i+1).toString().padStart(2,"0"),
      name: zoneName(p.o)+" \u2192 "+zoneName(p.d),
      o:p.o, d:p.d,
      trips:p.trips, growth:p.growth, ptShare, pvShare,
      demand, congestion, accessGap, growthN, ptGap, shiftPotential, safety
    };
  });

  function investmentScore(c, w){
    // weights sum should be ~1 (renormalized just in case)
    const wsum = w.demand+w.growth+w.access+w.congestion+w.ptGap+w.shift+w.safety;
    const norm = x=>x/(wsum||1);
    return (
      c.demand*norm(w.demand) +
      c.growthN*norm(w.growth) +
      c.accessGap*norm(w.access) +
      c.congestion*norm(w.congestion) +
      c.ptGap*norm(w.ptGap) +
      c.shiftPotential*norm(w.shift) +
      c.safety*norm(w.safety)
    );
  }

  // Modal split (state-level, demo)
  const modalSplit = {bus:29,twoWheeler:27,car:18,walk:14,rail:7,auto:5};
  const modalSplitPrev = {bus:26,twoWheeler:28,car:19,walk:14,rail:7,auto:6};

  // Trip purpose (state-level, demo)
  const purposeSplit = {work:44,education:16,shopping:13,health:8,recreation:12,other:7};

  // Peak hour volume (24 values, demo trip volume index)
  const hourlyVolume = [3,2,2,3,6,18,42,86,100,64,48,52,58,55,50,54,63,88,96,58,32,18,9,5];

  // Data quality by district (demo)
  const dataQuality = districts.map((d,i)=>({
    district:d,
    sampleTrips: [18400,26900,9200,7600,4100,5300,4700][i]||4000,
    gpsValidPct: [96,97,91,94,88,90,89][i]||90,
    coverage: ["High","High","Medium","Medium","Low","Low","Low"][i]||"Low"
  }));

  // Schemes for before/after evaluation
  const schemes = [
    {
      id:"SCH-01", name:"Kakkanad IT Corridor Bus Frequency Upgrade", district:"Ernakulam",
      corridor:"Kakkanad (Residential) \u2192 InfoPark", cost:"\u20b94.2 Cr", date:"2025-11-01",
      before:{ptShare:24, avgTravelMin:48, dailyTrips:52300},
      after:{ptShare:31, avgTravelMin:41, dailyTrips:55100}
    },
    {
      id:"SCH-02", name:"Ernakulam Station First-Mile Feeder Autos", district:"Ernakulam",
      corridor:"MG Road / CBD \u2192 Ernakulam Junction Station", cost:"\u20b91.1 Cr", date:"2026-02-15",
      before:{ptShare:16, avgTravelMin:22, dailyTrips:28700},
      after:{ptShare:23, avgTravelMin:17, dailyTrips:30950}
    },
    {
      id:"SCH-03", name:"Technopark Feeder Route Restructuring", district:"Thiruvananthapuram",
      corridor:"Pattom (Residential) \u2192 Technopark", cost:"\u20b92.6 Cr", date:"2025-08-20",
      before:{ptShare:18, avgTravelMin:39, dailyTrips:41800},
      after:{ptShare:22, avgTravelMin:35, dailyTrips:43600}
    },
  ];

  return { zones, districts, odPairs, corridors, investmentScore, modalSplit, modalSplitPrev,
           purposeSplit, hourlyVolume, dataQuality, schemes, zoneName, zoneObj };
})();
