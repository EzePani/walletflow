import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEFAULT_CATEGORIES = [
  'Alimentación',
  'Transporte',
  'Vivienda',
  'Servicios',
  'Salud',
  'Educación',
  'Entretenimiento',
  'Ropa',
  'Tecnología',
  'Restaurantes',
  'Viajes',
  'Supermercado',
  'Gimnasio',
  'Suscripciones',
  'Otros',
]

async function main() {
  console.log('Seeding default categories...')

  await prisma.category.deleteMany({ where: { isDefault: true } })

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map(name => ({ name, isDefault: true })),
  })

  console.log(`✓ ${DEFAULT_CATEGORIES.length} default categories seeded`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
