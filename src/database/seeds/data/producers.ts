export const producers = [
  {
    id: 1,
    categoryId: 6,
    firstName: 'Antonia',
    lastName: 'Castillo',
    businessName: 'Origen Textil',
    email: 'origentextil@buenorigen.test',
  },
  {
    id: 2,
    categoryId: 4,
    firstName: 'Isidora',
    lastName: 'Carvajal',
    businessName: 'Casa Viva',
    email: 'casaviva@buenorigen.test',
  },
  {
    id: 3,
    categoryId: 2,
    firstName: 'Andrés',
    lastName: 'Lagos',
    businessName: 'Piel Nativa',
    email: 'pielnativa@buenorigen.test',
  },
  {
    id: 4,
    categoryId: 1,
    firstName: 'José',
    lastName: 'Montecinos',
    businessName: 'La Despensa',
    email: 'ladespensa@buenorigen.test',
  },
  {
    id: 5,
    categoryId: 3,
    firstName: 'Sofía',
    lastName: 'Garrido',
    businessName: 'Huerta Viva',
    email: 'huertaviva@buenorigen.test',
  },
  {
    id: 6,
    categoryId: 5,
    firstName: 'Mariana',
    lastName: 'Castillo',
    businessName: 'Savia y Aromas',
    email: 'saviayaromas@buenorigen.test',
  },
  {
    id: 7,
    categoryId: 7,
    firstName: 'Javier',
    lastName: 'Arriagada',
    businessName: 'Patitas Verdes',
    email: 'patitasverdes@buenorigen.test',
  },
  {
    id: 8,
    categoryId: 8,
    firstName: 'Daniel',
    lastName: 'Sandoval',
    businessName: 'Manos de Tierra',
    email: 'manosdetierra@buenorigen.test',
  },
];

export const producerProfiles: Record<
  number,
  {
    shortDescription: string;
    description: string;
    sustainabilityAttributes: number[];
  }
> = {
  1: {
    shortDescription: 'Moda consciente y diseño textil sustentable.',
    description:
      'Emprendimiento dedicado a la elaboración de prendas y accesorios mediante materiales reciclados y procesos responsables.',
    sustainabilityAttributes: [11],
  },
  2: {
    shortDescription: 'Alternativas conscientes para el cuidado del hogar.',
    description: 'Productos orientados a una limpieza responsable y a la reducción de residuos en el hogar.',
    sustainabilityAttributes: [5],
  },
  3: {
    shortDescription: 'Cuidado personal inspirado en la naturaleza.',
    description: 'Emprendimiento enfocado en productos de cuidado personal y rutinas de consumo responsable.',
    sustainabilityAttributes: [2],
  },
  4: {
    shortDescription: 'Alimentos para una alimentación consciente.',
    description: 'Emprendimiento dedicado a ofrecer productos alimenticios para el consumo cotidiano.',
    sustainabilityAttributes: [11],
  },
  5: {
    shortDescription: 'Naturaleza y espacios verdes en el hogar.',
    description: 'Emprendimiento dedicado a las plantas, el cultivo doméstico y el cuidado de espacios verdes.',
    sustainabilityAttributes: [],
  },
  6: {
    shortDescription: 'Aromas y experiencias de bienestar.',
    description: 'Productos aromáticos para acompañar momentos de descanso y bienestar.',
    sustainabilityAttributes: [],
  },
  7: {
    shortDescription: 'Cuidado responsable de nuestras mascotas.',
    description: 'Productos y accesorios orientados al bienestar y entretención de mascotas.',
    sustainabilityAttributes: [],
  },
  8: {
    shortDescription: 'Diseño artesanal y decoración consciente.',
    description: 'Emprendimiento dedicado a la creación de objetos artesanales y decorativos.',
    sustainabilityAttributes: [11],
  },
};
