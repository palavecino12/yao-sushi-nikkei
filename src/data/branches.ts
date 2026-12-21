export type Branch = {
  slug: string;
  name: string;
  address: string;
  locality?: string;
  note?: string;
  /** Número en formato internacional para wa.me (sin + ni espacios). */
  whatsapp: string;
  whatsappDisplay: string;
  /** Enlace corto provisto por cada sucursal para abrir Google Maps. */
  mapsUrl: string;
  /** Consulta para el mapa embebido dentro de la app. */
  mapQuery: string;
  services: readonly string[];
};

/** Las 3 sucursales de YAO, en el orden de las historias. Editar acá actualiza pantallas y enlaces. */
export const branches: Branch[] = [
  {
    slug: "juan-b-justo",
    name: "Juan B. Justo",
    address: "Av. Juan B. Justo 459",
    locality: "Ciudad de Mendoza",
    note: "Nuevo local",
    whatsapp: "5492613436003",
    whatsappDisplay: "+54 9 261 343-6003",
    mapsUrl:
      "https://maps.google.com/maps?udm&fvr=1&pvq=Cg0vZy8xMXY5eG05bWpsIhYKEHlhbyBzdXNoaSBuaWtrZWkQAhgDiQF0aKQ7lx7m3w&lqi=ChB5YW8gc3VzaGkgbmlra2VpSJKc08mnuoCACFooEAAQARACGAAYARgCIhB5YW8gc3VzaGkgbmlra2VpKggIAhAAEAEQApIBE2phcGFuZXNlX3Jlc3RhdXJhbnSaASNDaFpEU1VoTk1HOW5TMFZKUTBGblNVTmFOV1EyT0ZGM0VBRfoBBAgAEEo&vet=10CAAQoqAOahcKEwj49obK79KYAxUAAAAAHQAAAAAQCg..i&cs=1&um=1&ie=UTF-8&fb=1&gl=ar&sa=X&ftid=0x967e096299686dcd:0xdfe61e973ba46874",
    mapQuery: "YAO Sushi Nikkei, Av. Juan B. Justo 459, Mendoza, Argentina",
    services: ["Delivery", "Take away"],
  },
  {
    slug: "maipu",
    name: "Maipú",
    address: "Maipú 30",
    locality: "Ciudad de Mendoza",
    whatsapp: "5492616571002",
    whatsappDisplay: "+54 9 261 657-1002",
    mapsUrl:
      "https://maps.google.com/maps?udm&fvr=1&pvq=Cg0vZy8xMXcyeHptNTlsIhYKEHlhbyBzdXNoaSBuaWtrZWkQAhgDiQHAVvdUZGXidQ&lqi=ChB5YW8gc3VzaGkgbmlra2VpSLKqps-Lu4CACFooEAAQARACGAAYARgCIhB5YW8gc3VzaGkgbmlra2VpKggIAhAAEAEQApIBDnN1c2hpX3Rha2Vhd2F5mgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDJ0b1ZtSkdVbk5ZTWxaVFVsaFNORnBWY0ZobFZWcFVVbGh3YzFOSFl4QUL6AQQIABBC&vet=10CAAQoqAOahcKEwj49obK79KYAxUAAAAAHQAAAAAQNA..i&cs=1&um=1&ie=UTF-8&fb=1&gl=ar&sa=X&ftid=0x967e0b000b7f97ed:0x75e2656454f756c0",
    mapQuery: "YAO Sushi Nikkei, Maipú 30, Mendoza, Argentina",
    services: ["Delivery", "Take away"],
  },
  {
    slug: "san-martin-sur",
    name: "San Martín Sur",
    address: "Av. San Martín Sur 880",
    locality: "Godoy Cruz",
    whatsapp: "5492613383333",
    whatsappDisplay: "+54 9 261 338-3333",
    mapsUrl:
      "https://maps.google.com/maps?udm&fvr=1&pvq=Cg0vZy8xMXhjeHNjcWdwIhYKEHlhbyBzdXNoaSBuaWtrZWkQAhgDiQEw7L1hhFcSUg&lqi=ChB5YW8gc3VzaGkgbmlra2VpSNWzl8yvvICACFooEAAQARACGAAYARgCIhB5YW8gc3VzaGkgbmlra2VpKggIAhAAEAEQApIBEGFzaWFuX3Jlc3RhdXJhbnSaAURDaTlEUVVsUlFVTnZaRU5vZEhsalJqbHZUMnBhVjFSV1JURlpNRkpQV2tST2MxUlhhR1psVkdSRFpHNVNkMWd3UlJBQvoBBAgAEEE&vet=10CAAQoqAOahcKEwj49obK79KYAxUAAAAAHQAAAAAQFg..i&cs=1&um=1&ie=UTF-8&fb=1&gl=ar&sa=X&ftid=0x967e0900021b813d:0x5212578461bdec30",
    mapQuery:
      "YAO Sushi Nikkei, Av. San Martín Sur 880, Godoy Cruz, Mendoza, Argentina",
    services: ["Delivery", "Take away"],
  },
];
