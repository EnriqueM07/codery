export const projectTypes = {
  web: "Sitios web para negocios",
  landing: "Landing pages",
  catalogo: "Catálogos y tiendas en línea",
  marca: "Dinámicas de marca",
  eventos: "Micrositios para eventos",
  lealtad: "Programas de lealtad",
  mobile: "Apps móviles",
  plataforma: "Plataformas web y portales",
  desktop: "Aplicaciones de escritorio",
  api: "APIs y servicios web",
  migracion: "Migración de sistemas y datos",
  ia: "Inteligencia artificial",
  otro: "Otro tipo de proyecto",
};

export type ProjectType = keyof typeof projectTypes;
