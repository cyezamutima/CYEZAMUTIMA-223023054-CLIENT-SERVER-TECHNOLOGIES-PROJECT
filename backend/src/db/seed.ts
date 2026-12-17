import { randomUUID } from 'node:crypto';
import { env } from '../config/env';
import { collections } from './index';
import { hashPassword } from '../utils/password';
import { addDays, todayISO } from '../utils/dates';
import type { PlantingStatus, TaskPriority, TaskStatus, TaskType } from '../types/domain';

interface CropSeed {
  name: string;
  variety: string;
  category: string;
  season: string;
  daysToMaturity: number;
  plantingMethod: string;
  spacing: string;
  sun: string;
  water: string;
  description: string;
}

const CROPS: CropSeed[] = [
  {
    name: 'Maize',
    variety: 'DK 8031',
    category: 'Cereal',
    season: 'Long rains',
    daysToMaturity: 90,
    plantingMethod: 'Direct seed',
    spacing: '75 cm × 25 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Staple cereal for East African farms. Plant at the onset of the long rains on well-drained loam, side-dress with nitrogen at knee height, and harvest when husks turn brown.',
  },
  {
    name: 'Common bean',
    variety: 'Rosecoco',
    category: 'Legume',
    season: 'Short rains',
    daysToMaturity: 65,
    plantingMethod: 'Direct seed',
    spacing: '50 cm × 20 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Nitrogen-fixing legume that fits well between maize rows. Harvest pods while still tender for green beans, or leave to dry for grain.',
  },
  {
    name: 'Kale',
    variety: 'Sukuma wiki',
    category: 'Leafy green',
    season: 'Year-round',
    daysToMaturity: 45,
    plantingMethod: 'Transplant',
    spacing: '60 cm × 45 cm',
    sun: 'Full sun',
    water: 'High',
    description:
      'Fast-growing leafy green harvested leaf by leaf. Keep well watered and pick outer leaves regularly to extend the harvest for months.',
  },
  {
    name: 'Tomato',
    variety: 'Money Maker',
    category: 'Vegetable',
    season: 'Dry season',
    daysToMaturity: 75,
    plantingMethod: 'Transplant',
    spacing: '60 cm × 60 cm',
    sun: 'Full sun',
    water: 'High',
    description:
      'High-value fruiting crop. Stake plants, water consistently to avoid blossom-end rot, and mulch to keep soil moisture even.',
  },
  {
    name: 'Onion',
    variety: 'Red Creole',
    category: 'Vegetable',
    season: 'Dry season',
    daysToMaturity: 120,
    plantingMethod: 'Transplant',
    spacing: '15 cm × 10 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Bulb crop suited to dry-season production. Stop watering once tops begin to fall over so bulbs cure well before storage.',
  },
  {
    name: 'Spinach',
    variety: 'Fordhook Giant',
    category: 'Leafy green',
    season: 'Year-round',
    daysToMaturity: 40,
    plantingMethod: 'Direct seed',
    spacing: '30 cm × 15 cm',
    sun: 'Partial shade',
    water: 'High',
    description:
      'Quick leafy crop ideal for kitchen gardens. Succession-sow every three weeks for a continuous supply of tender leaves.',
  },
  {
    name: 'Carrot',
    variety: 'Nantes',
    category: 'Root & tuber',
    season: 'Short rains',
    daysToMaturity: 75,
    plantingMethod: 'Direct seed',
    spacing: '25 cm × 5 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Root crop needing loose, stone-free soil. Thin seedlings early and keep consistently moist to avoid forked roots.',
  },
  {
    name: 'Cabbage',
    variety: 'Gloria F1',
    category: 'Vegetable',
    season: 'Long rains',
    daysToMaturity: 90,
    plantingMethod: 'Transplant',
    spacing: '60 cm × 45 cm',
    sun: 'Full sun',
    water: 'High',
    description:
      'Cool-season brassica that forms dense heads. Scout for diamondback moth and harvest when heads are firm and tight.',
  },
  {
    name: 'Irish potato',
    variety: 'Shangi',
    category: 'Root & tuber',
    season: 'Long rains',
    daysToMaturity: 100,
    plantingMethod: 'Direct seed',
    spacing: '75 cm × 30 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Highland tuber crop. Earth up ridges as plants grow, and harvest after foliage dies back for well-formed tubers.',
  },
  {
    name: 'Sweet potato',
    variety: 'Kabode',
    category: 'Root & tuber',
    season: 'Short rains',
    daysToMaturity: 120,
    plantingMethod: 'Transplant',
    spacing: '90 cm × 30 cm',
    sun: 'Full sun',
    water: 'Low',
    description:
      'Drought-tolerant vine crop grown from cuttings. Harvest mature roots at 3–4 months; leaves are also edible.',
  },
  {
    name: 'Avocado',
    variety: 'Hass',
    category: 'Fruit',
    season: 'Year-round',
    daysToMaturity: 365,
    plantingMethod: 'Transplant',
    spacing: '8 m × 8 m',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Long-term orchard investment. Needs deep, well-drained soil and protection from strong wind when young. Fruit matures a year after flowering.',
  },
  {
    name: 'Banana',
    variety: 'Grand Nain',
    category: 'Fruit',
    season: 'Year-round',
    daysToMaturity: 300,
    plantingMethod: 'Transplant',
    spacing: '3 m × 3 m',
    sun: 'Full sun',
    water: 'High',
    description:
      'Perennial fruiting plant that rewards heavy mulching and steady moisture. Remove suckers to keep two to three stems per mat.',
  },
  {
    name: 'Sorghum',
    variety: 'Gadam',
    category: 'Cereal',
    season: 'Dry season',
    daysToMaturity: 110,
    plantingMethod: 'Direct seed',
    spacing: '60 cm × 20 cm',
    sun: 'Full sun',
    water: 'Low',
    description:
      'Drought-hardy cereal for marginal rainfall areas. Bird pressure near maturity may require scaring or netting.',
  },
  {
    name: 'Cowpea',
    variety: 'Kunde',
    category: 'Legume',
    season: 'Short rains',
    daysToMaturity: 70,
    plantingMethod: 'Direct seed',
    spacing: '60 cm × 20 cm',
    sun: 'Full sun',
    water: 'Low',
    description:
      'Heat-loving legume providing both leaves and grain. Tolerates poor soils and fixes nitrogen for the next crop.',
  },
  {
    name: 'Chilli',
    variety: 'African Bird’s Eye',
    category: 'Spice',
    season: 'Dry season',
    daysToMaturity: 90,
    plantingMethod: 'Transplant',
    spacing: '60 cm × 45 cm',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Compact, pungent spice crop. Pick red ripe fruits regularly to encourage further flowering; dry surplus for storage.',
  },
  {
    name: 'Coriander',
    variety: 'Local',
    category: 'Herb',
    season: 'Year-round',
    daysToMaturity: 45,
    plantingMethod: 'Direct seed',
    spacing: '20 cm × 10 cm',
    sun: 'Partial shade',
    water: 'Moderate',
    description:
      'Aromatic herb used fresh in salads and stews. Bolt-prone in heat, so sow small batches often and harvest young.',
  },
  {
    name: 'Watermelon',
    variety: 'Sugar Baby',
    category: 'Fruit',
    season: 'Dry season',
    daysToMaturity: 85,
    plantingMethod: 'Direct seed',
    spacing: '2 m × 1 m',
    sun: 'Full sun',
    water: 'Moderate',
    description:
      'Trailing vine that needs space and warmth. Reduce watering as fruit ripens to concentrate sweetness.',
  },
  {
    name: 'Sunflower',
    variety: 'Peredovik',
    category: 'Oilseed',
    season: 'Short rains',
    daysToMaturity: 100,
    plantingMethod: 'Direct seed',
    spacing: '60 cm × 30 cm',
    sun: 'Full sun',
    water: 'Low',
    description:
      'Dual-purpose oilseed and pollinator magnet. Harvest heads when the back turns brown and seeds are plump.',
  },
];

interface CropIds {
  [name: string]: string;
}

const now = (): string => new Date().toISOString();

/**
 * Upsert every catalogue crop by name. Combined with the unique index on
 * `crops.name`, this stays correct even if two server processes start against
 * the same empty database at the same time.
 */
const insertCrops = async (): Promise<CropIds> => {
  const ids: CropIds = {};
  const timestamp = now();

  for (const crop of CROPS) {
    const newId = randomUUID();
    try {
      const result = await collections.crops.updateOne(
        { name: crop.name },
        {
          $set: {
            variety: crop.variety,
            category: crop.category,
            season: crop.season,
            days_to_maturity: crop.daysToMaturity,
            planting_method: crop.plantingMethod,
            spacing: crop.spacing,
            sun_requirement: crop.sun,
            water_requirement: crop.water,
            description: crop.description,
            image_url: null,
            updated_at: timestamp,
          },
          $setOnInsert: { _id: newId, created_at: timestamp },
        },
        { upsert: true },
      );

      ids[crop.name] =
        result.upsertedCount > 0
          ? String(result.upsertedId ?? newId)
          : String((await collections.crops.findOne({ name: crop.name }))?._id ?? newId);
    } catch (error) {
      // Lost an upsert race: reuse the document the other process created.
      const existing = await collections.crops.findOne({ name: crop.name });
      if (!existing) throw error;
      ids[crop.name] = String(existing._id);
    }
  }

  return ids;
};

interface PlantingSeed {
  key: string;
  farm: 'rift' | 'garden';
  crop: string;
  label?: string;
  areaHectares: number;
  plantingDate: string;
  status: PlantingStatus;
  quantity?: number;
  notes?: string;
}

const insertDemoData = async (cropIds: CropIds): Promise<void> => {
  const timestamp = now();
  const today = todayISO();

  const adminId = randomUUID();
  const farmerId = randomUUID();

  await collections.users.insertMany([
    {
      _id: adminId,
      name: 'Mavuno Admin',
      email: 'admin@mavuno.app',
      password_hash: hashPassword('Admin2026!'),
      role: 'admin',
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      _id: farmerId,
      name: 'Amina Wanjiru',
      email: 'amina@mavuno.app',
      password_hash: hashPassword('Mavuno2026!'),
      role: 'user',
      created_at: timestamp,
      updated_at: timestamp,
    },
  ]);

  const riftFarmId = randomUUID();
  const gardenFarmId = randomUUID();
  await collections.farms.insertMany([
    {
      _id: riftFarmId,
      user_id: farmerId,
      name: 'Rift Valley Plot',
      location: 'Nakuru County',
      size_hectares: 1.2,
      soil_type: 'Loam',
      climate_zone: 'Highland (1,800 m)',
      notes: 'Main production plot. Borehole irrigation available; rotate cereals with legumes each season.',
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      _id: gardenFarmId,
      user_id: farmerId,
      name: 'Kitchen Garden',
      location: 'Nairobi — Kileleshwa',
      size_hectares: 0.05,
      soil_type: 'Sandy loam',
      climate_zone: 'Highland (1,700 m)',
      notes: 'Raised beds near the house. Hand-watered every morning; leafy greens for household use.',
      created_at: timestamp,
      updated_at: timestamp,
    },
  ]);

  const plantings: PlantingSeed[] = [
    {
      key: 'maize',
      farm: 'rift',
      crop: 'Maize',
      label: 'Maize block A',
      areaHectares: 0.6,
      plantingDate: addDays(today, -45),
      status: 'growing',
      quantity: 2400,
      notes: 'Side-dressed at knee height. Watch for fall armyworm in the whorl.',
    },
    {
      key: 'tomato',
      farm: 'rift',
      crop: 'Tomato',
      label: 'Tomato tunnel rows',
      areaHectares: 0.15,
      plantingDate: addDays(today, -30),
      status: 'growing',
      quantity: 320,
      notes: 'Staked and mulched. First trusses setting fruit.',
    },
    {
      key: 'kale',
      farm: 'garden',
      crop: 'Kale',
      label: 'Kale bed 1',
      areaHectares: 0.02,
      plantingDate: addDays(today, -60),
      status: 'growing',
      quantity: 40,
      notes: 'Harvest outer leaves twice a week.',
    },
    {
      key: 'beans',
      farm: 'rift',
      crop: 'Common bean',
      label: 'Bean inter-row',
      areaHectares: 0.3,
      plantingDate: addDays(today, -6),
      status: 'planted',
      quantity: 1200,
      notes: 'Intercropped between maize rows for nitrogen fixation.',
    },
    {
      key: 'onions',
      farm: 'garden',
      crop: 'Onion',
      label: 'Onion nursery',
      areaHectares: 0.01,
      plantingDate: addDays(today, 12),
      status: 'planned',
      quantity: 150,
      notes: 'Seedlings hardening off before transplanting into bed 2.',
    },
    {
      key: 'spinach',
      farm: 'garden',
      crop: 'Spinach',
      label: 'Spinach succession A',
      areaHectares: 0.015,
      plantingDate: addDays(today, -95),
      status: 'harvested',
      quantity: 60,
      notes: 'Cleared; bed ready for the next succession sowing.',
    },
    {
      key: 'carrots',
      farm: 'rift',
      crop: 'Carrot',
      label: 'Carrot strip',
      areaHectares: 0.1,
      plantingDate: addDays(today, 25),
      status: 'planned',
      quantity: 800,
      notes: 'Prepare a fine seedbed and thin to 5 cm after emergence.',
    },
    {
      key: 'spinachNext',
      farm: 'garden',
      crop: 'Spinach',
      label: 'Spinach succession B',
      areaHectares: 0.015,
      plantingDate: addDays(today, -25),
      status: 'growing',
      quantity: 80,
      notes: 'Second succession to bridge the gap before the kale slows down.',
    },
    {
      key: 'coriander',
      farm: 'garden',
      crop: 'Coriander',
      label: 'Coriander border',
      areaHectares: 0.008,
      plantingDate: addDays(today, -20),
      status: 'planted',
      quantity: 50,
      notes: 'Sown along the bed edge; keep in partial shade during the hottest hours.',
    },
    {
      key: 'maizePast',
      farm: 'rift',
      crop: 'Maize',
      label: 'Maize block B (2025)',
      areaHectares: 0.5,
      plantingDate: addDays(today, -170),
      status: 'harvested',
      quantity: 2000,
      notes: 'Previous season. Yield down slightly due to late rains.',
    },
    {
      key: 'tomatoPast',
      farm: 'rift',
      crop: 'Tomato',
      label: 'Tomato open field (2025)',
      areaHectares: 0.1,
      plantingDate: addDays(today, -150),
      status: 'harvested',
      quantity: 200,
      notes: 'Open-field trial; tunnel performs better against blight.',
    },
  ];

  const farmIds = { rift: riftFarmId, garden: gardenFarmId };
  const plantingIds: Record<string, string> = {};
  const plantingDocuments = plantings.map((planting) => {
    const id = randomUUID();
    plantingIds[planting.key] = id;
    const cropName = planting.crop;
    const crop = CROPS.find((item) => item.name === cropName);
    if (!crop) throw new Error(`Unknown seed crop: ${cropName}`);
    return {
      _id: id,
      user_id: farmerId,
      farm_id: farmIds[planting.farm],
      crop_id: cropIds[cropName],
      label: planting.label ?? cropName,
      area_hectares: planting.areaHectares,
      planting_date: planting.plantingDate,
      expected_harvest_date: addDays(planting.plantingDate, crop.daysToMaturity),
      quantity: planting.quantity ?? null,
      status: planting.status,
      notes: planting.notes ?? null,
      created_at: timestamp,
      updated_at: timestamp,
    };
  });
  await collections.plantings.insertMany(plantingDocuments);

  const tasks: Array<{
    planting?: string;
    title: string;
    type: TaskType;
    dueDate: string;
    priority: TaskPriority;
    status?: TaskStatus;
    notes?: string;
    completedOffset?: number;
  }> = [
    {
      planting: 'tomato',
      title: 'Deep-water the tomato beds',
      type: 'watering',
      dueDate: today,
      priority: 'high',
      notes: 'Water at the base before 9 am; avoid wetting leaves.',
    },
    {
      planting: 'maize',
      title: 'Side-dress maize with CAN',
      type: 'fertilizing',
      dueDate: addDays(today, -2),
      priority: 'high',
      notes: 'Apply 50 kg/ha in a band 10 cm from each stem.',
    },
    {
      planting: 'beans',
      title: 'Hand-weed the bean rows',
      type: 'weeding',
      dueDate: addDays(today, 3),
      priority: 'medium',
      notes: 'Weed before the beans start closing the canopy.',
    },
    {
      planting: 'kale',
      title: 'Harvest kale outer leaves',
      type: 'other',
      dueDate: addDays(today, -1),
      priority: 'medium',
      notes: 'Pick the lower leaves only and leave the growing tip.',
    },
    {
      planting: 'tomato',
      title: 'Scout tomatoes for blight',
      type: 'pest_control',
      dueDate: addDays(today, 5),
      priority: 'high',
      notes: 'Check lower leaves after the recent humid spell.',
    },
    {
      planting: 'carrots',
      title: 'Thin carrot seedlings',
      type: 'other',
      dueDate: addDays(today, 20),
      priority: 'low',
      notes: 'Leave 5 cm between plants to avoid forked roots.',
    },
    {
      planting: 'kale',
      title: 'Mulch the kitchen garden beds',
      type: 'other',
      dueDate: addDays(today, -5),
      priority: 'low',
      status: 'completed',
      completedOffset: -5,
    },
  ];

  await collections.tasks.insertMany(
    tasks.map((task) => ({
      _id: randomUUID(),
      user_id: farmerId,
      planting_id: task.planting ? plantingIds[task.planting] : null,
      title: task.title,
      type: task.type,
      due_date: task.dueDate,
      priority: task.priority,
      status: task.status ?? 'pending',
      notes: task.notes ?? null,
      completed_at: task.completedOffset !== undefined ? addDays(today, task.completedOffset) : null,
      created_at: timestamp,
      updated_at: timestamp,
    })),
  );

  const harvests: Array<{
    planting: string;
    date: string;
    quantity: number;
    unit: string;
    quality: 'A' | 'B' | 'C';
    notes?: string;
  }> = [
    {
      planting: 'spinach',
      date: addDays(today, -70),
      quantity: 3.5,
      unit: 'kg',
      quality: 'A',
      notes: 'Tender leaves, household use.',
    },
    {
      planting: 'spinach',
      date: addDays(today, -58),
      quantity: 4.2,
      unit: 'kg',
      quality: 'B',
    },
    {
      planting: 'kale',
      date: addDays(today, -40),
      quantity: 5,
      unit: 'kg',
      quality: 'A',
      notes: 'Good leaf size after top dressing.',
    },
    {
      planting: 'kale',
      date: addDays(today, -20),
      quantity: 4.4,
      unit: 'kg',
      quality: 'B',
    },
    {
      planting: 'kale',
      date: addDays(today, -8),
      quantity: 3.8,
      unit: 'kg',
      quality: 'A',
    },
    {
      planting: 'maizePast',
      date: addDays(today, -95),
      quantity: 40,
      unit: 'kg',
      quality: 'B',
      notes: 'Shelled grain; moisture within storage range.',
    },
    {
      planting: 'maizePast',
      date: addDays(today, -88),
      quantity: 25,
      unit: 'kg',
      quality: 'B',
    },
    {
      planting: 'tomatoPast',
      date: addDays(today, -80),
      quantity: 18,
      unit: 'kg',
      quality: 'A',
      notes: 'Sold at the local market.',
    },
    {
      planting: 'tomatoPast',
      date: addDays(today, -72),
      quantity: 12,
      unit: 'kg',
      quality: 'B',
    },
    {
      planting: 'tomato',
      date: addDays(today, -3),
      quantity: 6.5,
      unit: 'kg',
      quality: 'A',
      notes: 'First truss harvest from the tunnel.',
    },
  ];

  await collections.harvests.insertMany(
    harvests.map((harvest) => ({
      _id: randomUUID(),
      user_id: farmerId,
      planting_id: plantingIds[harvest.planting],
      harvest_date: harvest.date,
      quantity: harvest.quantity,
      unit: harvest.unit,
      quality: harvest.quality,
      notes: harvest.notes ?? null,
      created_at: timestamp,
      updated_at: timestamp,
    })),
  );
};

/**
 * Idempotently seeds the crop catalog and a realistic demo workspace.
 * Safe to call on every server start.
 */
export const seedDatabase = async (): Promise<{ seededUsers: boolean; seededCrops: boolean }> => {
  const [cropCount, userCount] = await Promise.all([
    collections.crops.countDocuments(),
    collections.users.countDocuments(),
  ]);

  // Always ensure the catalogue is present; the name upserts make this a no-op
  // when the crops already exist (and safe across concurrent starts).
  const cropIds = await insertCrops();
  const seededCrops = cropCount === 0;

  let seededUsers = false;
  if (env.seedDemoData && userCount === 0) {
    await insertDemoData(cropIds);
    seededUsers = true;
  }

  return { seededUsers, seededCrops };
};
