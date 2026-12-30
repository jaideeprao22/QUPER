// Shared sample content for the tour, residence pages and gallery.
export const photos = {
  sky: ["The tower", "A cedar and glass chalet tower against the deep blue alpine sky", "Architecture"],
  entry: ["The front door", "An avenue of lanterns leading to open doors and a fire in the lounge", "Amenities"],
  tower: ["Evening in the valley", "A tiered glass and cedar residence among snow-covered firs at dusk", "Architecture"],
  suite: ["A room facing south", "Sun falling across the Ridge living room and its wraparound mountain view", "Interiors"],
  spa: ["The mineral pool", "Still water and a valley view through the spa’s full-height windows", "Amenities"],
  facade: ["Cedar and bronze", "An upward view of snow resting along the rounded bronze balconies", "Architecture"],
  dining: ["Breakfast in the Larch", "An oak dining table and folded paper pendant beside the forest", "Interiors"],
  library: ["The fireside library", "A double-height bookcase, log fire and leather seats beside snowy trees", "Amenities"],
  penthouse: ["The Summit bedroom", "A linen bed and a wide view of the high peaks in the evening sun", "Interiors"],
  verbier: ["Above the village", "Red gondolas passing above the roofs of a snowy Swiss village", "Landscape"],
  terrace: ["The last light", "A fire bowl on the high terrace as the valley lights come on below", "Amenities"]
};

export const homes = [
  {
    id: "larch", name: "The Larch", floors: "03–05", image: "dining",
    beds: 2, area: 126, terrace: 22, outlook: "South-east", price: "2,980,000",
    copy: "A room for slow breakfasts, with a deep window seat looking into the firs. Both bedrooms open onto a sheltered terrace that catches the first light."
  },
  {
    id: "ridge", name: "The Ridge", floors: "06–09", image: "suite",
    beds: 3, area: 194, terrace: 38, outlook: "South-west", price: "4,650,000",
    copy: "A stone hearth anchors the corner living room. Glass doors open on two sides, extending the dining room around the balcony and out towards the valley."
  },
  {
    id: "summit", name: "The Summit", floors: "10", image: "penthouse",
    beds: 4, area: 284, terrace: 76, outlook: "Panoramic", price: "7,900,000",
    copy: "Our only full-floor home has its own lift entrance and four quiet suites. Watch the light move along the ridgeline from a continuous private terrace."
  }
];

// Each point is measured as a percentage of the source photograph. The
// renderer follows it through the crop as the visitor moves through the home.
export const stops = [
  {id:"arrival", image:"sky", level:0, name:"The valley", focus:[50,87]},
  {
    id:"entrance", image:"entry", level:0, name:"Entrance", focus:[50,65], note:"24-hour ski valet",
    tags:[[32,76,"Ski valet","amenities.html#services"],[66,65,"Private arrival","location.html#arrival"]]
  },
  {
    id:"library", image:"library", level:1, name:"Lounge", focus:[73,61], note:"Residents’ club",
    tags:[[25,66,"Valley views","location.html"],[54,56,"Library","amenities.html#library"],[83,68,"Stone hearth","amenities.html#library"]]
  },
  {
    id:"pool", image:"spa", level:2, name:"Spa", focus:[62,63], note:"18-metre mineral pool",
    tags:[[37,71,"Mineral pool","amenities.html#spa"],[73,52,"Sun deck","amenities.html#spa"]]
  },
  {
    id:"facade", image:"facade", level:5, name:"Façade", focus:[55,53], note:"18 private homes",
    tags:[[59,48,"Bronze and cedar","architecture.html"]]
  },
  {
    id:"ridge", image:"suite", level:7, name:"Residence", focus:[64,50], note:"194 m² · 3 bedrooms", caption:"Three-bedroom residence",
    tags:[[58,53,"The Ridge","residences.html#ridge"]]
  },
  {
    id:"summit", image:"penthouse", level:10, name:"Panorama", focus:[65,52], note:"284 m² · 4 bedrooms", caption:"Private full-floor penthouse",
    tags:[[71,53,"The Summit","residences.html#summit"]]
  },
  {
    id:"terrace", image:"terrace", level:11, name:"Rooftop", focus:[65,59], note:"Residents’ terrace", caption:"The roof terrace",
    tags:[[39,58,"Valley lights","location.html"],[70,68,"Fire circle","amenities.html#terrace"]]
  },
  {id:"dusk", image:"tower", level:11, name:"Summit level", focus:[76,48]}
];
