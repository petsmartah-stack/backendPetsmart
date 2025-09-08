import { PrismaClient, Tamaño, TipoCorte } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.servicio.deleteMany();
  const servicios = [
    {
      tipo: TipoCorte.BASICO,
      tamaño: Tamaño.PEQUEÑO,
      precio: 60,
      descripcion:
        "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
    },
    {
      tipo: TipoCorte.BASICO,
      tamaño: Tamaño.MEDIANO,
      precio: 90,
      descripcion:
        "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
    },
    {
      tipo: TipoCorte.BASICO,
      tamaño: Tamaño.GRANDE,
      precio: 150,
      descripcion:
        "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
    },
    {
      tipo: TipoCorte.PREMIUM,
      tamaño: Tamaño.PEQUEÑO,
      precio: 50,
      descripcion:
        "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
    },
    {
      tipo: TipoCorte.PREMIUM,
      tamaño: Tamaño.MEDIANO,
      precio: 110,
      descripcion:
        "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
    },
    {
      tipo: TipoCorte.PREMIUM,
      tamaño: Tamaño.GRANDE,
      precio: 180,
      descripcion:
        "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
    },
    {
      tipo: TipoCorte.PLUSPREMIUM,
      tamaño: Tamaño.PEQUEÑO,
      precio: 100,
      descripcion:
        "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
    },
    {
      tipo: TipoCorte.PLUSPREMIUM,
      tamaño: Tamaño.MEDIANO,
      precio: 130,
      descripcion:
        "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
    },
    {
      tipo: TipoCorte.PLUSPREMIUM,
      tamaño: Tamaño.GRANDE,
      precio: 220,
      descripcion:
        "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
    },
  ];

  await prisma.servicio.createMany({ data: servicios })
  await prisma.extra.deleteMany();

  // Extras
  const extras = [
    { nombre: "Cepillado de dientes", precio: 15, descripcion: null },
    { nombre: "Hidratación de pelaje", precio: 30, descripcion: null },
    { nombre: "Depilación auditiva", precio: 25, descripcion: null },
    { nombre: "Corte de uñas", precio: 15, descripcion: null },
    {
      nombre: "Extracción de glándulas",
      precio: 15,
      descripcion: "Bajo receta veterinaria",
    },
    {
      nombre: "Secado especial",
      precio: 30,
      descripcion: "En caso de perros que no porten sonido",
    },
  ];
  await prisma.extra.createMany({ data: extras });

  const sucursal = [
    { nombre: 'Petshop', telefono: 68548545, direcion: "av.America entre primera circumbalacion" },
    { nombre: 'Petshop 2', telefono: 72240050, direcion: "av.Libertador entre primera circumbalacion" },

  ]

  await prisma.sucursal.createMany({ data: sucursal })
  await prisma.usuario.deleteMany();
  const usuario = [
    { nombre: 'Josh', rol: "ADMIN", usuario: "admin", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: true, telefono: "68548022", idSucursal: 1 },
    { nombre: 'Jose', rol: "CAJERO", usuario: "joseCaja", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: false, telefono: "68858475", idSucursal: 1 },
    { nombre: 'Daniel', rol: "CORTE", usuario: "joseCorte", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: false, telefono: "68858475", idSucursal: 1 }
  ];

  await prisma.usuario.createMany({ data: usuario });

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
