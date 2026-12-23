/**
 * Curated illustrative sample dataset for Mystery Miles.
 * All costs are illustrative planning estimates in INR and do NOT represent live quotes or availability.
 */

export const CURRENCY_CONFIG = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateFromINR: 1, illustrativeNote: 'Base dataset currency (INR)' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateFromINR: 1 / 84, illustrativeNote: 'Illustrative conversion (~₹84 = $1)' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateFromINR: 1 / 91, illustrativeNote: 'Illustrative conversion (~₹91 = €1)' }
};

export const BUDGET_PRESETS_INR = [
  { id: 'ultra_lean', label: '₹8,000 – ₹15,000', amountINR: 15000, hint: 'Short local or sleeper-rail getaway' },
  { id: 'value_sweet', label: '₹15,000 – ₹30,000', amountINR: 30000, hint: 'Balanced 3–5 day rail/bus + cozy stay' },
  { id: 'comfortable', label: '₹30,000 – ₹55,000', amountINR: 55000, hint: 'Wider India reach or group comfort' },
  { id: 'expansive', label: '₹55,000 – ₹90,000', amountINR: 90000, hint: 'Longer duration, flights & boutique stays' },
  { id: 'open_horizon', label: '₹90,000+', amountINR: 120000, hint: 'Multi-region or multi-traveller comfort' }
];

export const ORIGIN_HUBS = [
  { id: 'delhi', label: 'Delhi NCR', region: 'north' },
  { id: 'mumbai', label: 'Mumbai', region: 'west' },
  { id: 'bengaluru', label: 'Bengaluru', region: 'south' },
  { id: 'chennai', label: 'Chennai', region: 'south' },
  { id: 'kolkata', label: 'Kolkata', region: 'east' },
  { id: 'hyderabad', label: 'Hyderabad', region: 'south_central' },
  { id: 'pune', label: 'Pune', region: 'west' },
  { id: 'jaipur', label: 'Jaipur', region: 'north' },
  { id: 'kochi', label: 'Kochi', region: 'south' },
  { id: 'other', label: 'Other Indian City', region: 'pan_india' }
];

export const INTEREST_OPTIONS = [
  { id: 'nature', label: 'Nature' },
  { id: 'mountains', label: 'Mountains' },
  { id: 'beaches', label: 'Beaches' },
  { id: 'forests', label: 'Forests' },
  { id: 'culture', label: 'Culture' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'food', label: 'Food' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'relaxation', label: 'Relaxation' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'local_experiences', label: 'Local Experiences' }
];

export const PACE_OPTIONS = [
  { id: 'relaxed', label: 'Relaxed', description: 'Unrushed mornings, 1–2 highlights/day, plenty of downtime' },
  { id: 'balanced', label: 'Balanced', description: 'Thoughtful mix of exploration and breathing room' },
  { id: 'packed', label: 'Packed', description: 'Early starts, full cultural/outdoor coverage' }
];

export const ACCOMMODATION_TYPE_OPTIONS = [
  { id: 'any', label: 'Open to Best Fit' },
  { id: 'homestay', label: 'Homestay' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'budget_hotel', label: 'Budget Hotel' },
  { id: 'eco_stay', label: 'Boutique / Eco-Stay' }
];

export const DIETARY_OPTIONS = [
  { id: 'no_restrictions', label: 'No Restrictions' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'jain', label: 'Jain' },
  { id: 'halal', label: 'Halal' },
  { id: 'gluten_free', label: 'Gluten-Free' },
  { id: 'street_food', label: 'Local Street Food Explorer' }
];

export const COMFORT_OPTIONS = [
  { id: 'essential', label: 'Essential / Backpacker', description: 'Clean basics, local eateries, public transit' },
  { id: 'comfortable', label: 'Comfortable Mid-Range', description: 'Private rooms, reliable cafés, mix of cab & transit' },
  { id: 'cozy', label: 'Cozy & Curated', description: 'Scenic stays, slower dining, private transfers where helpful' }
];

export const CROWD_OPTIONS = [
  { id: 'quiet', label: 'Quiet', description: 'Calm trails, offbeat corners, low noise' },
  { id: 'moderate', label: 'Moderately Busy', description: 'Lively cafés without overwhelming crowds' },
  { id: 'lively', label: 'Lively', description: 'Bustling markets, social hostels, energetic hubs' }
];

export const COMPANION_OPTIONS = [
  { id: 'solo', label: 'Solo' },
  { id: 'friends', label: 'Friends' },
  { id: 'family', label: 'Family' },
  { id: 'open_community', label: 'Open to Meeting Travellers' }
];

export const ACCESSIBILITY_OPTIONS = [
  { id: 'step_free', label: 'Step-Free / Wheelchair Friendly' },
  { id: 'minimal_trekking', label: 'Minimal Steep Trekking' },
  { id: 'medical_nearby', label: 'Medical Facility Nearby' },
  { id: 'senior_friendly', label: 'Senior-Friendly Pace' },
  { id: 'child_friendly', label: 'Child-Friendly' }
];

export const MONTH_OPTIONS = [
  { id: 'jan', label: 'January', season: 'winter' },
  { id: 'feb', label: 'February', season: 'winter' },
  { id: 'mar', label: 'March', season: 'spring' },
  { id: 'apr', label: 'April', season: 'summer' },
  { id: 'may', label: 'May', season: 'summer' },
  { id: 'jun', label: 'June', season: 'monsoon' },
  { id: 'jul', label: 'July', season: 'monsoon' },
  { id: 'aug', label: 'August', season: 'monsoon' },
  { id: 'sep', label: 'September', season: 'monsoon' },
  { id: 'oct', label: 'October', season: 'autumn' },
  { id: 'nov', label: 'November', season: 'autumn' },
  { id: 'dec', label: 'December', season: 'winter' }
];

export const SEASON_OPTIONS = [
  { id: 'winter', label: 'Winter (Dec–Feb)' },
  { id: 'spring', label: 'Spring (Mar)' },
  { id: 'summer', label: 'Summer (Apr–May)' },
  { id: 'monsoon', label: 'Monsoon (Jun–Sep)' },
  { id: 'autumn', label: 'Autumn (Oct–Nov)' }
];

/**
 * Transit estimates: roundTripPerPersonINR & oneWayHours per origin region.
 */
export const DESTINATIONS = [
  {
    id: 'rishikesh',
    name: 'Rishikesh',
    state: 'Uttarakhand',
    regionTag: 'Himalayan Foothills & Ganga Valley',
    artworkTheme: 'mountains_river',
    coordinates: { lat: 30.0869, lng: 78.2676 },
    summary: 'A riverside Himalayan gateway blending forest trails, calm ghats, cafés, and optional river or trekking adventure.',
    interests: ['nature', 'mountains', 'forests', 'adventure', 'relaxation', 'culture', 'local_experiences', 'food'],
    idealPace: ['relaxed', 'balanced', 'packed'],
    crowdLevel: 'moderate',
    companions: ['solo', 'friends', 'family', 'open_community'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Main Tapovan and Laxman Jhula areas involve gentle inclines and pedestrian bridges; riverfront drives in Rishikesh town are flatter.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (predominantly vegetarian town with wide sattvic & café menus)',
      vegan: 'Good (Tapovan cafés offer plant-milk and whole-food bowls)',
      jain: 'Good (several pure-veg dhabas accommodate Jain preparation on request)',
      halal: 'Limited (most central riverside zones are strictly vegetarian)',
      gluten_free: 'Moderate (rice, millet rotis, and smoothie bowls widely available)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 7,
    seasonProfile: {
      peakMonths: ['feb', 'mar', 'apr', 'oct', 'nov'],
      shoulderMonths: ['sep', 'dec', 'jan'],
      offpeakMonths: ['may', 'jun', 'jul', 'aug'],
      bestWindowLabel: 'October – April (Spring & Post-Monsoon)',
      uncertaintyNote: 'Heavy July–August monsoon rains can suspend river rafting and cause hillside road delays; winter nights (Dec–Jan) drop near 6–9°C.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 550, comfortable: 950, cozy: 1500 },
      activities: { essential: 350, comfortable: 850, cozy: 1400 },
      misc: { essential: 250, comfortable: 400, cozy: 650 }
    },
    transportByRegion: {
      north: { mode: 'Overnight Volvo Bus / Shatabdi Rail + Auto', roundTripPerPersonINR: 1800, oneWayHours: 6, altFlightPerPersonINR: 7800, altHours: 3.5 },
      west: { mode: 'Rail to Haridwar + Cab (or Dehradun Flight)', roundTripPerPersonINR: 5200, oneWayHours: 22, altFlightPerPersonINR: 11800, altHours: 5 },
      south: { mode: 'Flight to Dehradun (DED) + Cab / Rail Combo', roundTripPerPersonINR: 11200, oneWayHours: 6, altRailPerPersonINR: 4800, altRailHours: 36 },
      south_central: { mode: 'Flight to Dehradun (DED) + Cab', roundTripPerPersonINR: 10500, oneWayHours: 5.5, altRailPerPersonINR: 4500, altRailHours: 32 },
      east: { mode: 'Express Rail to Haridwar + Local Cab', roundTripPerPersonINR: 4400, oneWayHours: 24, altFlightPerPersonINR: 10800, altHours: 5 },
      pan_india: { mode: 'Express Rail to Haridwar / Flight via Delhi', roundTripPerPersonINR: 6200, oneWayHours: 16, altFlightPerPersonINR: 10500, altHours: 5.5 }
    },
    activitiesPool: [
      { title: 'Sunrise Walk Along Triveni Ghat & Ganga Aarti', pace: 'relaxed', tags: ['culture', 'relaxation'], accessible: true, note: 'Flat riverside promenade' },
      { title: 'Neer Garh Waterfall Forest Trail', pace: 'balanced', tags: ['nature', 'forests', 'adventure'], accessible: false, note: 'Moderate rocky path' },
      { title: 'Beatles Ashram Heritage Mural Walk', pace: 'relaxed', tags: ['heritage', 'culture', 'nature'], accessible: true, note: 'Quiet shaded campus' },
      { title: 'Ganga River Rafting Stretch (Seasonal)', pace: 'packed', tags: ['adventure', 'nature'], accessible: false, note: 'Oct–May subject to river safety' },
      { title: 'Local Garhwali Thali & Riverside Café Tasting', pace: 'relaxed', tags: ['food', 'local_experiences'], accessible: true, note: 'Ask for millets & local chutneys' },
      { title: 'Kunjapuri Devi Sunrise Ridge View', pace: 'packed', tags: ['mountains', 'nature'], accessible: false, note: 'Early morning cab + steps' }
    ],
    costSavingTips: [
      'Take an overnight AC sleeper bus or Jan Shatabdi train to Haridwar instead of flying into Dehradun.',
      'Stay in Tapovan hostels or riverside guesthouses outside holiday weekends.',
      'Use shared Vikram autos between Ram Jhula, Tapovan, and Rishikesh market.'
    ],
    assumptions: [
      'Transport estimate assumes standard 2AC/3AC rail or semi-sleeper bus booked 2–4 weeks prior (flight option shown separately).',
      'Local shared autos assumed for short hops within Tapovan–Rishikesh.'
    ],
    unavailableData: [
      'Live IRCTC rail/bus seat availability and dynamic surge fares',
      'Real-time river rafting closure notices from local authorities',
      'Verified room availability at specific dates'
    ]
  },
  {
    id: 'puducherry',
    name: 'Puducherry',
    state: 'Puducherry UT',
    regionTag: 'Coromandel Coast & French-Tamil Heritage',
    artworkTheme: 'coastal_heritage',
    coordinates: { lat: 11.9416, lng: 79.8083 },
    summary: 'Tree-lined pastel boulevards, calm coastal promenades, Tamil quarter craft markets, and unhurried café culture.',
    interests: ['beaches', 'heritage', 'culture', 'food', 'relaxation', 'local_experiences'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'moderate',
    companions: ['solo', 'friends', 'family', 'open_community'],
    accessibility: {
      stepFreeFriendly: true,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Flat coastal promenade and grid-layout streets in White Town make walking and wheelchair/stroller navigation relatively smooth.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (South Indian tiffin houses & continental cafés)',
      vegan: 'Very Good (Auroville-area bakeries and organic kitchens)',
      jain: 'Moderate (available in Heritage Town vegetarian restaurants)',
      halal: 'Good (Tamil Muslim biryani & coastal eateries in town)',
      gluten_free: 'Good (rice-based dosas, idiyappam, and coastal grills)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 6,
    seasonProfile: {
      peakMonths: ['nov', 'dec', 'jan', 'feb'],
      shoulderMonths: ['mar', 'aug', 'sep', 'oct'],
      offpeakMonths: ['apr', 'may', 'jun', 'jul'],
      bestWindowLabel: 'November – February (Cool Coastal Breeze)',
      uncertaintyNote: 'Northeast monsoon brings unpredictable heavy showers in Oct–Nov; April–June afternoons can feel humid (34–38°C).'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 650, comfortable: 1100, cozy: 1750 },
      activities: { essential: 300, comfortable: 700, cozy: 1200 },
      misc: { essential: 250, comfortable: 450, cozy: 700 }
    },
    transportByRegion: {
      south: { mode: 'Direct Express Bus / Rail from Chennai or Bengaluru', roundTripPerPersonINR: 1500, oneWayHours: 4.5, altFlightPerPersonINR: 6200, altHours: 2.5 },
      south_central: { mode: 'Overnight Rail / Sleeper Bus via Chennai', roundTripPerPersonINR: 3200, oneWayHours: 14, altFlightPerPersonINR: 8400, altHours: 4.5 },
      west: { mode: 'Flight to Chennai (MAA) + ECR Bus/Cab', roundTripPerPersonINR: 8800, oneWayHours: 6, altRailPerPersonINR: 3800, altRailHours: 25 },
      north: { mode: 'Flight to Chennai (MAA) + Coastal Bus', roundTripPerPersonINR: 10800, oneWayHours: 6.5, altRailPerPersonINR: 4600, altRailHours: 34 },
      east: { mode: 'Flight to Chennai (MAA) + Coastal Bus / Rail', roundTripPerPersonINR: 9400, oneWayHours: 6, altRailPerPersonINR: 4100, altRailHours: 28 },
      pan_india: { mode: 'Rail/Flight via Chennai + ECR Bus', roundTripPerPersonINR: 7600, oneWayHours: 8, altFlightPerPersonINR: 9800, altHours: 6 }
    },
    activitiesPool: [
      { title: 'Morning Stroll on Promenade Beach & Heritage Boulevards', pace: 'relaxed', tags: ['beaches', 'heritage', 'relaxation'], accessible: true, note: 'Vehicle-free morning walk' },
      { title: 'Tamil Quarter Market & Franco-Tamil Architecture Walk', pace: 'balanced', tags: ['culture', 'heritage', 'local_experiences'], accessible: true, note: 'Flat streets, shaded courtyards' },
      { title: 'Auroville Pottery & Earth Architecture Visit', pace: 'balanced', tags: ['local_experiences', 'nature'], accessible: true, note: 'Advance visitor-centre pass recommended' },
      { title: 'Serenity Beach & Coastal Bakery Brunch', pace: 'relaxed', tags: ['beaches', 'food'], accessible: true, note: 'Calm morning sea breeze' },
      { title: 'Chunnambar Backwater & Paradise Beach Boat Ride', pace: 'balanced', tags: ['beaches', 'nature'], accessible: false, note: 'Small jetty step onto boat' }
    ],
    costSavingTips: [
      'Fly or take rail into Chennai and board an East Coast Road (ECR) express bus rather than hiring a private intercity cab.',
      'Rent a bicycle or e-bike in White Town instead of taking autos for short hops.',
      'Mix heritage café meals with classic South Indian tiffin breakfasts.'
    ],
    assumptions: [
      'Southern origin cost assumes direct bus/train from Chennai or Bengaluru.',
      'Auroville community visits assume free/low-cost visitor center entry without paid private workshops.'
    ],
    unavailableData: [
      'Live ECR bus occupancy and weekend holiday surges',
      'Real-time Auroville workshop schedules and entry slots'
    ]
  },
  {
    id: 'hampi',
    name: 'Hampi',
    state: 'Karnataka',
    regionTag: 'Boulder Landscapes & Vijayanagara Ruins',
    artworkTheme: 'heritage_boulders',
    coordinates: { lat: 15.335, lng: 76.46 },
    summary: 'Surreal granite boulder valleys, centuries-old temple architecture, banana plantations, and slow sunset viewpoints.',
    interests: ['heritage', 'culture', 'nature', 'local_experiences', 'adventure', 'relaxation'],
    idealPace: ['balanced', 'packed', 'relaxed'],
    crowdLevel: 'moderate',
    companions: ['solo', 'friends', 'open_community', 'family'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Major temple complexes have stone thresholds and steps, though auto-rickshaws can drop travellers close to main flat courtyards.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (widespread local South Indian & traveller cafés)',
      vegan: 'Moderate (coconut/rice curries and fruit bowls)',
      jain: 'Moderate (available in Hospet town and select cafés)',
      halal: 'Moderate (available primarily in nearby Hospet)',
      gluten_free: 'Good (millet/rice staples widely cooked)'
    },
    recommendedMinDays: 2,
    recommendedMaxDays: 5,
    seasonProfile: {
      peakMonths: ['oct', 'nov', 'dec', 'jan', 'feb'],
      shoulderMonths: ['mar', 'aug', 'sep'],
      offpeakMonths: ['apr', 'may', 'jun', 'jul'],
      bestWindowLabel: 'October – February (Pleasant Boulder Mornings)',
      uncertaintyNote: 'March–May daytime heat regularly exceeds 37–40°C across exposed stone ruins.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 500, comfortable: 850, cozy: 1350 },
      activities: { essential: 300, comfortable: 650, cozy: 1100 },
      misc: { essential: 200, comfortable: 350, cozy: 550 }
    },
    transportByRegion: {
      south: { mode: 'Overnight Rail / Sleeper Bus to Hospet + Auto', roundTripPerPersonINR: 1800, oneWayHours: 7, altFlightPerPersonINR: 7600, altHours: 3.5 },
      west: { mode: 'Overnight Bus / Rail to Hubballi or Hospet', roundTripPerPersonINR: 2600, oneWayHours: 11, altFlightPerPersonINR: 8200, altHours: 4.5 },
      south_central: { mode: 'Overnight Train to Hospet (HPT)', roundTripPerPersonINR: 1900, oneWayHours: 8.5, altFlightPerPersonINR: 7900, altHours: 4 },
      north: { mode: 'Flight to Hubballi/Bengaluru + Overnight Train', roundTripPerPersonINR: 9800, oneWayHours: 9, altRailPerPersonINR: 4200, altRailHours: 32 },
      east: { mode: 'Flight to Hyderabad/Bengaluru + Rail to Hospet', roundTripPerPersonINR: 9500, oneWayHours: 11, altRailPerPersonINR: 4000, altRailHours: 29 },
      pan_india: { mode: 'Rail to Hospet Junction (HPT) + Auto', roundTripPerPersonINR: 4600, oneWayHours: 14, altFlightPerPersonINR: 9200, altHours: 6 }
    },
    activitiesPool: [
      { title: 'Vittala Temple Stone Chariot & Musical Pillars', pace: 'balanced', tags: ['heritage', 'culture'], accessible: true, note: 'Battery shuttle available from parking' },
      { title: 'Tungabhadra Coracle Boat & Riverside Walk', pace: 'relaxed', tags: ['nature', 'local_experiences'], accessible: false, note: 'Water levels vary by season' },
      { title: 'Hemakuta Hill Golden-Hour Panorama', pace: 'relaxed', tags: ['heritage', 'relaxation'], accessible: false, note: 'Gentle stone slope climb' },
      { title: 'Sanapur Bouldering & Village Bicycle Loop', pace: 'packed', tags: ['adventure', 'nature', 'local_experiences'], accessible: false, note: 'Best before 10:30 AM' },
      { title: 'Anegundi Village Craft & Banana Plantation Walk', pace: 'balanced', tags: ['local_experiences', 'culture'], accessible: true, note: 'Quiet rural heritage zone' }
    ],
    costSavingTips: [
      'Book an overnight sleeper train directly to Hospet Junction (HPT) and take a ₹150 shared auto to Hampi.',
      'Rent a bicycle or split a full-day tuk-tuk with fellow travellers.',
      'Stay in family-run homestays in Anegundi or Kamalapur rather than peak resort zones.'
    ],
    assumptions: [
      'ASI monument entry fees included at domestic Indian resident rates; international rates differ.',
      'Assumes shared auto or bicycle rental for local ruins circuit.'
    ],
    unavailableData: [
      'ASI monument ticket revisions or seasonal coracle river restrictions',
      'Live sleeper bus availability on long weekends'
    ]
  },
  {
    id: 'munnar',
    name: 'Munnar',
    state: 'Kerala',
    regionTag: 'Mist-Clad Tea Hills & Shola Forests',
    artworkTheme: 'tea_hills',
    coordinates: { lat: 10.0889, lng: 77.0595 },
    summary: 'Rolling emerald tea estates, cool mountain air, forest viewpoints, and spice-garden homestays ideal for slowing down.',
    interests: ['mountains', 'nature', 'forests', 'relaxation', 'wildlife', 'food', 'local_experiences'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'quiet',
    companions: ['family', 'friends', 'solo'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Most scenic tea-estate viewpoints are accessible right along winding paved hill roads via car without heavy trekking.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (Kerala sadya, appam & stew, local spice dishes)',
      vegan: 'Good (coconut-milk curries and fresh produce)',
      jain: 'Limited to select town hotels with advance notice',
      halal: 'Good (widespread Kerala Muslim kitchens in Munnar town)',
      gluten_free: 'Very Good (rice-based puttu, appam, and fresh grills)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 6,
    seasonProfile: {
      peakMonths: ['sep', 'oct', 'nov', 'dec', 'jan', 'feb', 'mar'],
      shoulderMonths: ['apr', 'may'],
      offpeakMonths: ['jun', 'jul', 'aug'],
      bestWindowLabel: 'September – March (Crisp Mist & Clear Valleys)',
      uncertaintyNote: 'June–August southwest monsoon brings lush greenery but dense fog and occasional hill-road landslide advisories.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 550, comfortable: 950, cozy: 1500 },
      activities: { essential: 350, comfortable: 750, cozy: 1300 },
      misc: { essential: 250, comfortable: 450, cozy: 650 }
    },
    transportByRegion: {
      south: { mode: 'Overnight Bus / Rail to Aluva + Hill Bus', roundTripPerPersonINR: 2400, oneWayHours: 9, altFlightPerPersonINR: 7600, altHours: 4.5 },
      south_central: { mode: 'Flight/Rail to Kochi (COK) + KSRTC Hill Bus', roundTripPerPersonINR: 4400, oneWayHours: 14, altFlightPerPersonINR: 8200, altHours: 5 },
      west: { mode: 'Flight to Kochi (COK) + Shared Transfer', roundTripPerPersonINR: 8600, oneWayHours: 6, altRailPerPersonINR: 4200, altRailHours: 26 },
      north: { mode: 'Flight to Kochi (COK) + Hill Bus/Cab', roundTripPerPersonINR: 11500, oneWayHours: 7, altRailPerPersonINR: 5200, altRailHours: 42 },
      east: { mode: 'Flight to Kochi (COK) + Hill Transfer', roundTripPerPersonINR: 10800, oneWayHours: 7, altRailPerPersonINR: 4800, altRailHours: 38 },
      pan_india: { mode: 'Rail/Flight to Kochi + KSRTC Hill Bus', roundTripPerPersonINR: 7400, oneWayHours: 12, altFlightPerPersonINR: 9800, altHours: 6 }
    },
    activitiesPool: [
      { title: 'Eravikulam National Park & Nilgiri Tahr Habitat', pace: 'balanced', tags: ['wildlife', 'mountains', 'nature'], accessible: true, note: 'Park shuttle bus to main trail' },
      { title: 'Tea Museum & Guided Estate Leaf Tasting', pace: 'relaxed', tags: ['local_experiences', 'food', 'culture'], accessible: true, note: 'Low physical effort' },
      { title: 'Top Station Valley Mist Overlook', pace: 'relaxed', tags: ['mountains', 'nature', 'relaxation'], accessible: true, note: 'Scenic drive along Kundala Lake' },
      { title: 'Lakshmi Hills Ridge Soft Trek', pace: 'packed', tags: ['mountains', 'adventure', 'nature'], accessible: false, note: '3–4 hour undulating trail' },
      { title: 'Spice Garden & Cardamom Farm Walk', pace: 'relaxed', tags: ['forests', 'local_experiences', 'food'], accessible: true, note: 'Great for families & seniors' }
    ],
    costSavingTips: [
      'Take the KSRTC hill bus from Kochi/Aluva instead of a ₹3,500+ one-way private cab.',
      'Stay in Chinnakanal or Suryanelli homestays rather than central luxury tea resorts.',
      'Explore tea trails on foot or via shared local jeeps.'
    ],
    assumptions: [
      'Eravikulam park entry calculated on standard shuttle pass; park closes briefly during Feb–Mar calving season.',
      'Assumes 2-wheeler/shared cab or KSRTC bus for local hill sightseeing.'
    ],
    unavailableData: [
      'Exact Eravikulam calving-season closure dates for the chosen year',
      'Monsoon road conditions on NH-85'
    ]
  },
  {
    id: 'gokarna',
    name: 'Gokarna',
    state: 'Karnataka',
    regionTag: 'Quiet Coves & Coastal Headlands',
    artworkTheme: 'coastal_coves',
    coordinates: { lat: 14.5479, lng: 74.3188 },
    summary: 'Unspoiled crescent coves, cliffside coastal trails, laid-back shacks, and quiet sunsets without mega-resort bustle.',
    interests: ['beaches', 'nature', 'relaxation', 'adventure', 'local_experiences', 'food'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'quiet',
    companions: ['solo', 'friends', 'open_community'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: false,
      medicalNearby: false,
      seniorFriendly: false,
      childFriendly: true,
      notes: 'Beach-to-beach trails involve rocky cliff paths and uneven steps; Kudle and Main Beach have flatter road access.'
    },
    dietarySupport: {
      vegetarian: 'Good (coastal veg thalis and shack cafés)',
      vegan: 'Moderate (fresh fruit, coconut curries)',
      jain: 'Limited (basic veg options in town)',
      halal: 'Moderate (limited outside town center)',
      gluten_free: 'Good (grilled seafood/veg and rice plates)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 5,
    seasonProfile: {
      peakMonths: ['nov', 'dec', 'jan', 'feb'],
      shoulderMonths: ['oct', 'mar'],
      offpeakMonths: ['apr', 'may', 'jun', 'jul', 'aug', 'sep'],
      bestWindowLabel: 'November – February (Calm Sea & Breezy Evenings)',
      uncertaintyNote: 'June–September monsoon closes most beach shacks and makes headland cliff paths slippery.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 550, comfortable: 950, cozy: 1450 },
      activities: { essential: 250, comfortable: 600, cozy: 1050 },
      misc: { essential: 200, comfortable: 350, cozy: 550 }
    },
    transportByRegion: {
      south: { mode: 'Overnight Bus / Train to Gokarna Road', roundTripPerPersonINR: 2000, oneWayHours: 9.5, altFlightPerPersonINR: 8200, altHours: 4.5 },
      west: { mode: 'Konkan Railway Train to Gokarna Road / Kumta', roundTripPerPersonINR: 1900, oneWayHours: 10, altFlightPerPersonINR: 8400, altHours: 4 },
      south_central: { mode: 'Overnight Bus via Hubballi', roundTripPerPersonINR: 2800, oneWayHours: 12, altFlightPerPersonINR: 8800, altHours: 4.5 },
      north: { mode: 'Flight to Goa (GOI/GOX) + Coastal Bus/Train', roundTripPerPersonINR: 9600, oneWayHours: 6.5, altRailPerPersonINR: 4400, altRailHours: 30 },
      east: { mode: 'Flight to Goa/Bengaluru + Overnight Train', roundTripPerPersonINR: 10200, oneWayHours: 9, altRailPerPersonINR: 4600, altRailHours: 34 },
      pan_india: { mode: 'Rail to Gokarna Road / Bus via Goa', roundTripPerPersonINR: 5600, oneWayHours: 15, altFlightPerPersonINR: 9600, altHours: 6 }
    },
    activitiesPool: [
      { title: 'Kudle to Om & Half-Moon Cliff Trail', pace: 'balanced', tags: ['beaches', 'adventure', 'nature'], accessible: false, note: 'Wear sturdy sandals; coastal trail' },
      { title: 'Quiet Sunset & Stargazing on Paradise Beach', pace: 'relaxed', tags: ['beaches', 'relaxation'], accessible: false, note: 'Reachable via boat or trail' },
      { title: 'Yana Caves & Vibhooti Falls Day Excursion', pace: 'packed', tags: ['forests', 'nature', 'adventure'], accessible: false, note: 'Forest drive + stone steps' },
      { title: 'Coastal Banana-Leaf Fish/Veg Thali & Town Walk', pace: 'relaxed', tags: ['food', 'culture', 'local_experiences'], accessible: true, note: 'Flat market streets' }
    ],
    costSavingTips: [
      'Take Konkan Railway from Mumbai/Goa or overnight KSRTC sleeper from Bengaluru instead of flying into Goa.',
      'Stay near Kudle/Gokarna town homestays and walk between beaches instead of booking boat transfers each way.'
    ],
    assumptions: [
      'Shack dining costs vary between off-peak weekdays and December New Year weeks.',
      'Nearest tertiary hospital is in Karwar/Manipal (~1–2.5 hrs away).'
    ],
    unavailableData: [
      'Live Konkan Railway waitlist confirmation',
      'Seasonal beach shack opening dates after monsoon'
    ]
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    state: 'Rajasthan',
    regionTag: 'Lake Palaces, Aravalli Hills & Craft Alleys',
    artworkTheme: 'lake_palaces',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    summary: 'Calm shimmering lakes framed by Aravalli hills, historic havelis, miniature-painting studios, and rooftop culinary culture.',
    interests: ['heritage', 'culture', 'food', 'relaxation', 'local_experiences', 'nature'],
    idealPace: ['relaxed', 'balanced', 'packed'],
    crowdLevel: 'lively',
    companions: ['family', 'friends', 'solo', 'open_community'],
    accessibility: {
      stepFreeFriendly: true,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Lakeside promenades, Ambrai Ghat approaches, and major heritage hotels offer good vehicle drop-offs and elevator/ground access.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (Rajasthani thalis, dal baati churma, rooftop cafés)',
      vegan: 'Good (lentil & millet-based Mewari dishes without ghee on request)',
      jain: 'Excellent (deeply Jain-friendly kitchens across the old city)',
      halal: 'Good (several Mughlai & Mewari kitchens)',
      gluten_free: 'Good (makki ki roti, bajra dishes, rice curries)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 5,
    seasonProfile: {
      peakMonths: ['oct', 'nov', 'dec', 'jan', 'feb', 'mar'],
      shoulderMonths: ['aug', 'sep'],
      offpeakMonths: ['apr', 'may', 'jun', 'jul'],
      bestWindowLabel: 'October – March (Crisp Lake Evenings)',
      uncertaintyNote: 'April–June daytime temperatures frequently cross 39–42°C; August–September monsoon turns lakes full and hills green.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 600, comfortable: 1050, cozy: 1800 },
      activities: { essential: 400, comfortable: 850, cozy: 1500 },
      misc: { essential: 250, comfortable: 450, cozy: 750 }
    },
    transportByRegion: {
      north: { mode: 'Overnight Mewar/Chetak Express Rail or Sleeper Bus', roundTripPerPersonINR: 1900, oneWayHours: 11, altFlightPerPersonINR: 7600, altHours: 3.5 },
      west: { mode: 'Overnight Bus / Express Train to Udaipur City', roundTripPerPersonINR: 2200, oneWayHours: 12, altFlightPerPersonINR: 7800, altHours: 3.5 },
      south: { mode: 'Flight to Udaipur (UDR) + City Cab', roundTripPerPersonINR: 10200, oneWayHours: 5, altRailPerPersonINR: 4400, altRailHours: 30 },
      south_central: { mode: 'Flight to Udaipur (UDR)', roundTripPerPersonINR: 9400, oneWayHours: 4.5, altRailPerPersonINR: 4000, altRailHours: 28 },
      east: { mode: 'Flight to Udaipur (via Delhi/Mumbai) or Rail', roundTripPerPersonINR: 10500, oneWayHours: 6, altRailPerPersonINR: 4300, altRailHours: 30 },
      pan_india: { mode: 'Rail to Udaipur City (UDZ) / Flight to UDR', roundTripPerPersonINR: 5800, oneWayHours: 14, altFlightPerPersonINR: 9200, altHours: 5 }
    },
    activitiesPool: [
      { title: 'Lake Pichola Evening Walk & Ambrai Ghat Views', pace: 'relaxed', tags: ['heritage', 'relaxation'], accessible: true, note: 'Flat riverside ghat approach' },
      { title: 'City Palace Courtyard & Museum Circuit', pace: 'balanced', tags: ['heritage', 'culture'], accessible: true, note: 'Some palace stairs; ramps at entry' },
      { title: 'Old City Miniature Art & Spice Bazaar Walk', pace: 'balanced', tags: ['local_experiences', 'culture', 'food'], accessible: true, note: 'Narrow lanes best explored by foot/auto' },
      { title: 'Sajjangarh Monsoon Palace Sunset Hill Drive', pace: 'relaxed', tags: ['nature', 'mountains'], accessible: true, note: 'Shuttle drives right up to terrace' },
      { title: 'Fateh Sagar Morning Cycle & Kulhad Chai', pace: 'packed', tags: ['food', 'nature', 'local_experiences'], accessible: true, note: 'Dedicated lakeside road' }
    ],
    costSavingTips: [
      'Choose an overnight AC 3-tier train from Delhi/Jaipur/Mumbai instead of peak-season flights.',
      'Stay in family-run haveli guesthouses in Lal Ghat or Hanuman Ghat within walking distance of major sights.',
      'Eat authentic Mewari thalis in local old-city eateries alongside one scenic rooftop dinner.'
    ],
    assumptions: [
      'Palace & museum fees budgeted at standard domestic visitor rates.',
      'Peak winter weekends (Dec–Jan) carry higher stay rates than shoulder months.'
    ],
    unavailableData: [
      'Live Lake Pichola boat schedule changes due to seasonal water levels',
      'Wedding-season hotel tariff spikes'
    ]
  },
  {
    id: 'jibhi',
    name: 'Jibhi & Tirthan Valley',
    state: 'Himachal Pradesh',
    regionTag: 'Pine Forests, Wooden Hamlets & Mountain Streams',
    artworkTheme: 'alpine_forest',
    coordinates: { lat: 31.635, lng: 77.345 },
    summary: 'Quiet cedar valleys, traditional Kath-Kuni wooden homestays, crystal trout streams, and serene forest walks.',
    interests: ['mountains', 'forests', 'nature', 'quiet', 'relaxation', 'local_experiences', 'wildlife'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'quiet',
    companions: ['solo', 'friends', 'family', 'open_community'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: false,
      medicalNearby: false,
      seniorFriendly: false,
      childFriendly: true,
      notes: 'Remote mountain valley with stepped wooden homestays and steep forest footpaths; nearest larger hospital is in Kullu/Mandi.'
    },
    dietarySupport: {
      vegetarian: 'Very Good (Himachali siddu, rajma chawal, home-cooked meals)',
      vegan: 'Moderate (home-style lentil & vegetable meals on request)',
      jain: 'Limited (pre-arrange with homestay host)',
      halal: 'Limited (small rural valley with mostly veg/local trout menus)',
      gluten_free: 'Moderate (rice, corn rotis, local vegetables)'
    },
    recommendedMinDays: 4,
    recommendedMaxDays: 7,
    seasonProfile: {
      peakMonths: ['mar', 'apr', 'may', 'jun', 'oct', 'nov'],
      shoulderMonths: ['sep', 'dec'],
      offpeakMonths: ['jan', 'feb', 'jul', 'aug'],
      bestWindowLabel: 'March – June & October – November',
      uncertaintyNote: 'July–August monsoon carries landslide risk on Mandi–Aut hill roads; Jan–Feb snow may close Jalori Pass.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 500, comfortable: 850, cozy: 1300 },
      activities: { essential: 250, comfortable: 600, cozy: 1050 },
      misc: { essential: 200, comfortable: 350, cozy: 550 }
    },
    transportByRegion: {
      north: { mode: 'Overnight Volvo to Aut Tunnel + Local Cab/Bus', roundTripPerPersonINR: 2800, oneWayHours: 11.5, altFlightPerPersonINR: 11500, altHours: 5.5 },
      west: { mode: 'Flight to Chandigarh/Delhi + Overnight Volvo to Aut', roundTripPerPersonINR: 10400, oneWayHours: 15, altRailPerPersonINR: 5600, altRailHours: 32 },
      south: { mode: 'Flight to Chandigarh (IXC) + Overnight Bus/Cab', roundTripPerPersonINR: 13200, oneWayHours: 11, altRailPerPersonINR: 6200, altRailHours: 42 },
      south_central: { mode: 'Flight to Chandigarh (IXC) + Bus to Aut', roundTripPerPersonINR: 12600, oneWayHours: 11, altRailPerPersonINR: 5800, altRailHours: 38 },
      east: { mode: 'Flight to Delhi/Chandigarh + Overnight Volvo', roundTripPerPersonINR: 11800, oneWayHours: 15, altRailPerPersonINR: 5600, altRailHours: 36 },
      pan_india: { mode: 'Transit via Delhi/Chandigarh + Volvo to Aut', roundTripPerPersonINR: 7800, oneWayHours: 17, altFlightPerPersonINR: 12200, altHours: 11 }
    },
    activitiesPool: [
      { title: 'Tirthan Riverside Walk & Great Himalayan National Park Buffer Trail', pace: 'balanced', tags: ['forests', 'wildlife', 'nature'], accessible: false, note: 'Gentle-to-moderate forest trail' },
      { title: 'Jalori Pass & Serolsar Lake Pine Hike', pace: 'packed', tags: ['mountains', 'adventure', 'forests'], accessible: false, note: '5 km each way; pass weather dependent' },
      { title: 'Chehni Kothi Heritage Tower Village Visit', pace: 'balanced', tags: ['heritage', 'local_experiences', 'culture'], accessible: false, note: 'Uphill village footpath' },
      { title: 'Homestay Siddu Cooking & Porch Stargazing', pace: 'relaxed', tags: ['food', 'relaxation', 'local_experiences'], accessible: true, note: 'Zero transit needed' }
    ],
    costSavingTips: [
      'Take an HRTC bus from Aut Tunnel into Banjar/Jibhi instead of a ₹1,800 private drop.',
      'Choose homestays with home-cooked breakfast and dinner bundles.'
    ],
    assumptions: [
      'Jalori Pass access assumed open only outside peak snow/monsoon closures.',
      'Not recommended for ultra-short 2-day trips from South/West India due to long road transit.'
    ],
    unavailableData: [
      'Live HRTC local bus timings from Aut Tunnel',
      'Real-time snow or landslide road blocks at Jalori Pass'
    ]
  },
  {
    id: 'varkala',
    name: 'Varkala',
    state: 'Kerala',
    regionTag: 'Red Laterite Cliffs & Arabian Sea',
    artworkTheme: 'cliff_beach',
    coordinates: { lat: 8.7379, lng: 76.7163 },
    summary: 'Dramatic red-cliff pathways overlooking the Arabian Sea, quiet backwater lagoons, mindful yoga mornings, and fresh coastal cuisine.',
    interests: ['beaches', 'relaxation', 'food', 'nature', 'culture', 'local_experiences'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'moderate',
    companions: ['solo', 'friends', 'open_community', 'family'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'North Cliff walkway is flat and scenic, though reaching the sandy beach below requires descending cliffside steps.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (coconut curries, cliff cafés, Ayurveda kitchens)',
      vegan: 'Very Good (plant-based café culture on North Cliff)',
      jain: 'Limited (select veg spots in town)',
      halal: 'Good (Malabar & local town kitchens)',
      gluten_free: 'Very Good (rice-flour appam, dosas, grilled produce)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 6,
    seasonProfile: {
      peakMonths: ['nov', 'dec', 'jan', 'feb', 'mar'],
      shoulderMonths: ['oct', 'apr'],
      offpeakMonths: ['may', 'jun', 'jul', 'aug', 'sep'],
      bestWindowLabel: 'November – March (Dry Sunny Cliff Evenings)',
      uncertaintyNote: 'June–September monsoon brings strong surf warnings and frequent swimming bans along the cliff beaches.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 600, comfortable: 1050, cozy: 1650 },
      activities: { essential: 300, comfortable: 700, cozy: 1200 },
      misc: { essential: 250, comfortable: 400, cozy: 650 }
    },
    transportByRegion: {
      south: { mode: 'Direct Train to Varkala Sivagiri (VAK)', roundTripPerPersonINR: 1600, oneWayHours: 8, altFlightPerPersonINR: 7400, altHours: 4 },
      south_central: { mode: 'Train to Varkala / Flight to Trivandrum (TRV)', roundTripPerPersonINR: 3400, oneWayHours: 17, altFlightPerPersonINR: 8200, altHours: 4 },
      west: { mode: 'Flight to Trivandrum (TRV) + 1 hr Train/Cab', roundTripPerPersonINR: 8800, oneWayHours: 5.5, altRailPerPersonINR: 3900, altRailHours: 27 },
      north: { mode: 'Flight to Trivandrum (TRV) + Local Rail', roundTripPerPersonINR: 11400, oneWayHours: 6.5, altRailPerPersonINR: 5200, altRailHours: 42 },
      east: { mode: 'Flight to Trivandrum (TRV) + Local Rail', roundTripPerPersonINR: 10600, oneWayHours: 6.5, altRailPerPersonINR: 4600, altRailHours: 36 },
      pan_india: { mode: 'Rail to VAK or Flight to TRV + Local Train', roundTripPerPersonINR: 7200, oneWayHours: 11, altFlightPerPersonINR: 9800, altHours: 5.5 }
    },
    activitiesPool: [
      { title: 'North Cliff Sunset Promenade & Café Hopping', pace: 'relaxed', tags: ['beaches', 'food', 'relaxation'], accessible: true, note: 'Flat paved cliff path' },
      { title: 'Munroe Island Silent Canoe Backwater Tour', pace: 'relaxed', tags: ['nature', 'local_experiences', 'relaxation'], accessible: true, note: '35 min local train hop' },
      { title: 'Kappil Lake & Sea Strip Morning Drive', pace: 'balanced', tags: ['beaches', 'nature'], accessible: true, note: 'Scenic coastal road' },
      { title: 'Beginner Surf Lesson at Black Sand Beach', pace: 'packed', tags: ['adventure', 'beaches'], accessible: false, note: 'Nov–Mar surf conditions only' }
    ],
    costSavingTips: [
      'Take a local passenger train from Trivandrum airport/city straight to Varkala Sivagiri station (₹30–₹80) instead of a ₹1,500 taxi.',
      'Stay in South Cliff or Janardhanapuram homestays a 10-minute walk back from the cliff edge.'
    ],
    assumptions: [
      'Surf and sea swimming conditions depend on daily coastal lifeguard flags.',
      'Direct rail station VAK connects cleanly with Bengaluru, Chennai, and Kochi.'
    ],
    unavailableData: [
      'Daily surf swell & sea-safety advisories',
      'Live train availability on Kerala coastal routes'
    ]
  },
  {
    id: 'kaziranga_majuli',
    name: 'Kaziranga & Majuli',
    state: 'Assam',
    regionTag: 'Brahmaputra River Island & Rhino Grasslands',
    artworkTheme: 'wildlife_river',
    coordinates: { lat: 26.5775, lng: 93.1711 },
    summary: 'UNESCO grassland sanctuaries, Brahmaputra ferry crossings, bamboo mask-making satras, and deep Assam hospitality.',
    interests: ['wildlife', 'nature', 'culture', 'local_experiences', 'forests', 'heritage'],
    idealPace: ['balanced', 'relaxed'],
    crowdLevel: 'quiet',
    companions: ['family', 'friends', 'solo'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: false,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Jeep safaris and flat Majuli village roads require minimal walking, though river-ferry boarding involves sandbank ramps.'
    },
    dietarySupport: {
      vegetarian: 'Good (Assamese vegetarian thali, bamboo-shoot & lentil dishes)',
      vegan: 'Good (simple steamed rice, local greens, mustard-oil curries)',
      jain: 'Limited (limited outside Guwahati)',
      halal: 'Good (available in Jorhat/Guwahati towns)',
      gluten_free: 'Very Good (rice-centric local cuisine)'
    },
    recommendedMinDays: 4,
    recommendedMaxDays: 7,
    seasonProfile: {
      peakMonths: ['nov', 'dec', 'jan', 'feb', 'mar'],
      shoulderMonths: ['oct', 'apr'],
      offpeakMonths: ['may', 'jun', 'jul', 'aug', 'sep'],
      bestWindowLabel: 'November – March (Park Open & Dry Ferry Crossings)',
      uncertaintyNote: 'Kaziranga National Park typically closes May–October during Brahmaputra floods; exact opening dates vary yearly.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 500, comfortable: 850, cozy: 1350 },
      activities: { essential: 650, comfortable: 1250, cozy: 1900 },
      misc: { essential: 250, comfortable: 400, cozy: 600 }
    },
    transportByRegion: {
      east: { mode: 'Rail / Bus from Guwahati or Kolkata + Ferry', roundTripPerPersonINR: 3400, oneWayHours: 14, altFlightPerPersonINR: 8200, altHours: 4.5 },
      north: { mode: 'Flight to Guwahati/Jorhat + Bus & Ferry', roundTripPerPersonINR: 10800, oneWayHours: 7, altRailPerPersonINR: 4800, altRailHours: 34 },
      west: { mode: 'Flight to Guwahati (GAU) + ASTC Bus', roundTripPerPersonINR: 12200, oneWayHours: 8, altRailPerPersonINR: 5400, altRailHours: 42 },
      south: { mode: 'Flight to Guwahati (GAU) + Highway Bus', roundTripPerPersonINR: 12800, oneWayHours: 8.5, altRailPerPersonINR: 5600, altRailHours: 44 },
      south_central: { mode: 'Flight to Guwahati (GAU) + Bus', roundTripPerPersonINR: 12200, oneWayHours: 8, altRailPerPersonINR: 5400, altRailHours: 40 },
      pan_india: { mode: 'Flight to Guwahati/Jorhat + Bus & Ferry', roundTripPerPersonINR: 10200, oneWayHours: 9, altRailPerPersonINR: 5200, altRailHours: 36 }
    },
    activitiesPool: [
      { title: 'Kaziranga Central / Western Zone Dawn Jeep Safari', pace: 'balanced', tags: ['wildlife', 'nature', 'forests'], accessible: true, note: 'Vehicle-based wildlife viewing' },
      { title: 'Nimati Ghat Ferry Crossing to Majuli Island', pace: 'balanced', tags: ['local_experiences', 'nature'], accessible: false, note: 'Sandbank ferry boarding' },
      { title: 'Samaguri Satra Traditional Mask-Making Workshop', pace: 'relaxed', tags: ['culture', 'heritage', 'local_experiences'], accessible: true, note: 'Meet artisan families' },
      { title: 'Mishing Village Bamboo-Stilt Lunch & Weaving Walk', pace: 'relaxed', tags: ['food', 'local_experiences', 'culture'], accessible: true, note: 'Flat rural lanes' }
    ],
    costSavingTips: [
      'Share a Kaziranga jeep safari with 4–5 other travellers via your homestay or forest gate counter.',
      'Use the public ASTC bus from Guwahati to Kohora and local ferry from Nimati Ghat to Majuli.'
    ],
    assumptions: [
      'Jeep safari cost assumes shared vehicle (4–6 seats); solo private jeep increases activity cost.',
      'Requires at least 4 days to comfortably combine Kaziranga and Majuli.'
    ],
    unavailableData: [
      'Official Kaziranga seasonal gate opening/closing notifications',
      'Daily Brahmaputra ferry timings altered by river sandbar shifts'
    ]
  },
  {
    id: 'coorg',
    name: 'Coorg (Kodagu)',
    state: 'Karnataka',
    regionTag: 'Coffee Estates, Misty Hills & Kodava Hospitality',
    artworkTheme: 'coffee_forest',
    coordinates: { lat: 12.3375, lng: 75.8069 },
    summary: 'Fragrant shade-grown coffee plantations, forest waterfalls, Kodava homestay cooking, and unhurried misty mornings.',
    interests: ['forests', 'nature', 'food', 'relaxation', 'wildlife', 'local_experiences', 'mountains'],
    idealPace: ['relaxed', 'balanced'],
    crowdLevel: 'quiet',
    companions: ['family', 'friends', 'solo'],
    accessibility: {
      stepFreeFriendly: false,
      minimalTrekkingOption: true,
      medicalNearby: true,
      seniorFriendly: true,
      childFriendly: true,
      notes: 'Coffee estate homestays and viewpoints around Madikeri/Kushalnagar are easily reachable by car with gentle walks.'
    },
    dietarySupport: {
      vegetarian: 'Excellent (Kodava bamboo-shoot curries, akki rotti, South Indian)',
      vegan: 'Moderate (coconut/rice staples; check ghee usage)',
      jain: 'Limited (Madikeri town eateries only)',
      halal: 'Good (available in Madikeri/Virajpet)',
      gluten_free: 'Very Good (rice-based akki rotti, kadambuttu, estate coffee)'
    },
    recommendedMinDays: 3,
    recommendedMaxDays: 5,
    seasonProfile: {
      peakMonths: ['oct', 'nov', 'dec', 'jan', 'feb', 'mar'],
      shoulderMonths: ['apr', 'may', 'sep'],
      offpeakMonths: ['jun', 'jul', 'aug'],
      bestWindowLabel: 'October – March (Harvest Season & Mist)',
      uncertaintyNote: 'June–August monsoon brings heavy rain and leeches on forest trails; best suited for cozy indoor coffee-estate stays.'
    },
    dailyCostsPerPersonINR: {
      food: { essential: 550, comfortable: 950, cozy: 1500 },
      activities: { essential: 300, comfortable: 700, cozy: 1200 },
      misc: { essential: 250, comfortable: 400, cozy: 650 }
    },
    transportByRegion: {
      south: { mode: 'Direct KSRTC Sleeper/Airavat Bus from Bengaluru/Mysuru', roundTripPerPersonINR: 1500, oneWayHours: 5.5, altFlightPerPersonINR: 6800, altHours: 3.5 },
      south_central: { mode: 'Overnight Bus / Rail via Bengaluru or Mysuru', roundTripPerPersonINR: 3400, oneWayHours: 14, altFlightPerPersonINR: 8200, altHours: 4.5 },
      west: { mode: 'Flight to Mangaluru/Kannur + Bus or Overnight Bus', roundTripPerPersonINR: 7800, oneWayHours: 6.5, altRailPerPersonINR: 3600, altRailHours: 20 },
      north: { mode: 'Flight to Bengaluru/Kannur + Express Bus', roundTripPerPersonINR: 10800, oneWayHours: 8, altRailPerPersonINR: 4800, altRailHours: 36 },
      east: { mode: 'Flight to Bengaluru (BLR) + KSRTC Bus', roundTripPerPersonINR: 10200, oneWayHours: 8.5, altRailPerPersonINR: 4600, altRailHours: 34 },
      pan_india: { mode: 'Transit via Bengaluru/Mysuru + Hill Bus', roundTripPerPersonINR: 6800, oneWayHours: 11, altFlightPerPersonINR: 9400, altHours: 6 }
    },
    activitiesPool: [
      { title: 'Guided Shade-Grown Coffee & Pepper Plantation Walk', pace: 'relaxed', tags: ['nature', 'forests', 'local_experiences'], accessible: true, note: 'Gentle estate trails' },
      { title: 'Dubare Elephant Camp & Kaveri Riverside Morning', pace: 'balanced', tags: ['wildlife', 'nature'], accessible: true, note: 'Great for families' },
      { title: 'Mandalpatti Ridge Jeep Viewpoint', pace: 'balanced', tags: ['mountains', 'adventure', 'nature'], accessible: false, note: 'Bumpy 4x4 hill road' },
      { title: 'Homestyle Kodava Meal & Raja’s Seat Sunset', pace: 'relaxed', tags: ['food', 'relaxation', 'local_experiences'], accessible: true, note: 'Paved garden promenade' }
    ],
    costSavingTips: [
      'Travel via overnight KSRTC bus from Bengaluru or Mysuru straight into Madikeri/Kushalnagar.',
      'Book an estate homestay with home-cooked breakfast included rather than standalone resort dining.'
    ],
    assumptions: [
      'Local sightseeing assumes shared auto/bus or group cab split among travellers.',
      'Mandalpatti jeep fees split across group when travelling with friends/family.'
    ],
    unavailableData: [
      'Exact Dubare river-crossing water levels by month',
      'Long-weekend bus fare surges from Bengaluru'
    ]
  }
];
