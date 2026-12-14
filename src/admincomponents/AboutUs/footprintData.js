// Shared footprint data used by both the public map and the admin manager.
// Keeping this outside BusinessFootprintManager avoids circular imports.

// Stable map IDs for the 28 states and 8 union territories.
export const INDIA_STATE_OPTIONS = [
  { id: "andaman-and-nicobar-islands", name: "Andaman and Nicobar Islands", type: "Union Territory" },
  { id: "andhra-pradesh", name: "Andhra Pradesh", type: "State" },
  { id: "arunachal-pradesh", name: "Arunachal Pradesh", type: "State" },
  { id: "assam", name: "Assam", type: "State" },
  { id: "bihar", name: "Bihar", type: "State" },
  { id: "chandigarh", name: "Chandigarh", type: "Union Territory" },
  { id: "chhattisgarh", name: "Chhattisgarh", type: "State" },
  { id: "dadra-and-nagar-haveli-and-daman-and-diu", name: "Dadra and Nagar Haveli and Daman and Diu", type: "Union Territory" },
  { id: "delhi", name: "Delhi", type: "Union Territory" },
  { id: "goa", name: "Goa", type: "State" },
  { id: "gujarat", name: "Gujarat", type: "State" },
  { id: "haryana", name: "Haryana", type: "State" },
  { id: "himachal-pradesh", name: "Himachal Pradesh", type: "State" },
  { id: "jammu-and-kashmir", name: "Jammu and Kashmir", type: "Union Territory" },
  { id: "jharkhand", name: "Jharkhand", type: "State" },
  { id: "karnataka", name: "Karnataka", type: "State" },
  { id: "kerala", name: "Kerala", type: "State" },
  { id: "ladakh", name: "Ladakh", type: "Union Territory" },
  { id: "lakshadweep", name: "Lakshadweep", type: "Union Territory" },
  { id: "madhya-pradesh", name: "Madhya Pradesh", type: "State" },
  { id: "maharashtra", name: "Maharashtra", type: "State" },
  { id: "manipur", name: "Manipur", type: "State" },
  { id: "meghalaya", name: "Meghalaya", type: "State" },
  { id: "mizoram", name: "Mizoram", type: "State" },
  { id: "nagaland", name: "Nagaland", type: "State" },
  { id: "odisha", name: "Odisha", type: "State" },
  { id: "puducherry", name: "Puducherry", type: "Union Territory" },
  { id: "punjab", name: "Punjab", type: "State" },
  { id: "rajasthan", name: "Rajasthan", type: "State" },
  { id: "sikkim", name: "Sikkim", type: "State" },
  { id: "tamil-nadu", name: "Tamil Nadu", type: "State" },
  { id: "telangana", name: "Telangana", type: "State" },
  { id: "tripura", name: "Tripura", type: "State" },
  { id: "uttar-pradesh", name: "Uttar Pradesh", type: "State" },
  { id: "uttarakhand", name: "Uttarakhand", type: "State" },
  { id: "west-bengal", name: "West Bengal", type: "State" },
];

export const normaliseStateName = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");

export const getStateMapIdByName = (name) =>
  INDIA_STATE_OPTIONS.find(
    (state) => normaliseStateName(state.name) === normaliseStateName(name)
  )?.id || "";

export const DEFAULT_OUTLINE =
  "M120 46 L192 38 L244 76 L266 138 L228 206 L176 254 L118 238 L86 184 L94 112 Z";

export const DEFAULT_REGIONS = [
  {
    id: "telangana",
    name: "Telangana",
    mapStateId: "telangana",
    badge: "Head & Corporate Hubs",
    offices: [
      { role: "Head Office", city: "Hyderabad" },
      { role: "Corporate Office", city: "Warangal" },
    ],
    branches: [
      "Warangal",
      "Khammam",
      "Kodada",
      "Mahabubabad",
      "Vikarabad",
      "Nalgonda",
      "Zaheerabad",
    ],
    note: "Strong regional branch coverage driving site coordination, customer support, and project execution.",
    outlinePath:
      "M118 42 L182 36 L225 68 L268 95 L254 148 L216 176 L194 226 L146 244 L102 216 L76 172 L88 116 Z",
    marker: { x: 148, y: 146 },
  },
  {
    id: "andhra-pradesh",
    name: "Andhra Pradesh",
    mapStateId: "andhra-pradesh",
    badge: "State Operations",
    offices: [{ role: "State Head Office", city: "Rajahmundry" }],
    branches: ["Rajahmundry", "Tanuku", "Vijayawada", "Kakinada"],
    note: "Coordinated state hub and branch network serving growing towns and commercial centres.",
    outlinePath:
      "M172 178 L224 152 L268 134 L318 164 L292 218 L242 252 L198 282 L152 276 L132 238 L156 206 Z",
    marker: { x: 238, y: 196 },
  },
  {
    id: "puducherry",
    name: "Puducherry",
    mapStateId: "puducherry",
    badge: "Multi-State Vendor",
    offices: [{ role: "Regional Operations", city: "Puducherry" }],
    branches: ["Puducherry"],
    note: "Extending multi-state vendor capabilities and partner collaboration across regional markets.",
    outlinePath:
      "M136 86 L212 72 L248 118 L226 184 L178 232 L124 218 L104 162 L114 114 Z",
    marker: { x: 184, y: 152 },
  },
];


export const getStateNameById = (id) =>
  INDIA_STATE_OPTIONS.find((state) => state.id === id)?.name || "";
