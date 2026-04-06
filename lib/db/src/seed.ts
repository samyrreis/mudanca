import { db } from "./index";
import { itemsTable } from "./schema/items";
import { budgetTable } from "./schema/budget";

const SEED_ITEMS = [
  // ESSENCIAL
  { nome: "Colchão", categoria: "Essencial", valorPlanejado: "3355", prioridade: "Essencial" },
  { nome: "Geladeira", categoria: "Essencial", valorPlanejado: "3000", prioridade: "Essencial" },
  { nome: "Fogão", categoria: "Essencial", valorPlanejado: "800", prioridade: "Essencial" },
  { nome: "Microondas", categoria: "Essencial", valorPlanejado: "650", prioridade: "Essencial" },
  { nome: "Roupa de cama", categoria: "Essencial", valorPlanejado: "150", prioridade: "Essencial" },
  { nome: "Lençol de elástico", categoria: "Essencial", valorPlanejado: "60", prioridade: "Essencial" },
  { nome: "Travesseiro", categoria: "Essencial", valorPlanejado: "200", prioridade: "Essencial", quantidade: 2 },
  { nome: "Cobertor", categoria: "Essencial", valorPlanejado: "60", prioridade: "Essencial" },
  { nome: "Toalha de banho", categoria: "Essencial", valorPlanejado: "320", prioridade: "Essencial", quantidade: 4 },
  { nome: "Toalha de rosto", categoria: "Essencial", valorPlanejado: "60", prioridade: "Essencial", quantidade: 2 },
  { nome: "Lixeira banheiro e escova de banheiro", categoria: "Essencial", valorPlanejado: "60", prioridade: "Essencial" },
  { nome: "Lixeira cozinha", categoria: "Essencial", valorPlanejado: "120", prioridade: "Essencial" },
  { nome: "Kit panela", categoria: "Essencial", valorPlanejado: "500", prioridade: "Essencial" },
  { nome: "Faca cozinha", categoria: "Essencial", valorPlanejado: "50", prioridade: "Essencial" },
  { nome: "Kit talheres", categoria: "Essencial", valorPlanejado: "70", prioridade: "Essencial" },
  { nome: "Kit copo", categoria: "Essencial", valorPlanejado: "40", prioridade: "Essencial" },
  { nome: "Kit prato", categoria: "Essencial", valorPlanejado: "500", prioridade: "Essencial" },
  { nome: "Tábua de corte", categoria: "Essencial", valorPlanejado: "150", prioridade: "Essencial" },
  { nome: "Bowl de culinária", categoria: "Essencial", valorPlanejado: "100", prioridade: "Essencial" },
  { nome: "Pano de prato", categoria: "Essencial", valorPlanejado: "10", prioridade: "Essencial" },
  { nome: "Pote de armazenar comida", categoria: "Essencial", valorPlanejado: "50", prioridade: "Essencial" },
  { nome: "Escorredor", categoria: "Essencial", valorPlanejado: "90", prioridade: "Essencial" },
  { nome: "Peneira", categoria: "Essencial", valorPlanejado: "16", prioridade: "Essencial" },
  { nome: "Balança", categoria: "Essencial", valorPlanejado: "25", prioridade: "Essencial" },
  { nome: "Tapete de louça", categoria: "Essencial", valorPlanejado: "20", prioridade: "Essencial" },
  { nome: "Kit vassoura, pá e rodo", categoria: "Essencial", valorPlanejado: "80", prioridade: "Essencial" },
  { nome: "Pano de chão", categoria: "Essencial", valorPlanejado: "30", prioridade: "Essencial" },
  { nome: "Balde", categoria: "Essencial", valorPlanejado: "20", prioridade: "Essencial" },
  { nome: "Kit de ferramenta", categoria: "Essencial", valorPlanejado: "50", prioridade: "Essencial" },
  { nome: "Varal", categoria: "Essencial", valorPlanejado: "60", prioridade: "Essencial" },
  { nome: "Filtro de água básico", categoria: "Essencial", valorPlanejado: "100", prioridade: "Essencial" },
  { nome: "Ralador", categoria: "Essencial", valorPlanejado: "12", prioridade: "Essencial" },
  { nome: "Abridor de lata", categoria: "Essencial", valorPlanejado: "18", prioridade: "Essencial" },
  { nome: "Ventilador", categoria: "Essencial", valorPlanejado: "180", prioridade: "Essencial" },
  { nome: "Kit cozinha (amassador de alho, descascador, amassador de batata, espremedor de limão)", categoria: "Essencial", valorPlanejado: "20", prioridade: "Essencial" },
  { nome: "Processador manual", categoria: "Essencial", valorPlanejado: "15", prioridade: "Essencial" },
  { nome: "Kit 10 peças utensílios cozinha", categoria: "Essencial", valorPlanejado: "45", prioridade: "Essencial" },
  { nome: "Coador de café", categoria: "Essencial", valorPlanejado: null, prioridade: "Essencial" },
  { nome: "Sanduicheira", categoria: "Essencial", valorPlanejado: "80", prioridade: "Essencial" },
  { nome: "Caução", categoria: "Essencial", valorPlanejado: "6000", prioridade: "Essencial" },
  // BÁSICO
  { nome: "Cama baú", categoria: "Básico", valorPlanejado: "800", prioridade: "Básico" },
  { nome: "Sofá", categoria: "Básico", valorPlanejado: "1500", prioridade: "Básico" },
  { nome: "Mesa sala + 6 cadeiras", categoria: "Básico", valorPlanejado: "3000", prioridade: "Básico" },
  { nome: "Guarda roupa", categoria: "Básico", valorPlanejado: "1400", prioridade: "Básico" },
  { nome: "TV sala", categoria: "Básico", valorPlanejado: "4500", prioridade: "Básico" },
  { nome: "Cabides", categoria: "Básico", valorPlanejado: "50", prioridade: "Básico" },
  { nome: "Ferro de passar", categoria: "Básico", valorPlanejado: "100", prioridade: "Básico" },
  { nome: "Air fryer", categoria: "Básico", valorPlanejado: "500", prioridade: "Básico" },
  { nome: "Liquidificador", categoria: "Básico", valorPlanejado: "250", prioridade: "Básico" },
  { nome: "Batedeira", categoria: "Básico", valorPlanejado: "300", prioridade: "Básico" },
  { nome: "Forma para bolo", categoria: "Básico", valorPlanejado: "16", prioridade: "Básico" },
  { nome: "Kit 3 assadeiras", categoria: "Básico", valorPlanejado: "50", prioridade: "Básico" },
  { nome: "Jogo americanos", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Kit 3 travessas de vidro", categoria: "Básico", valorPlanejado: "95", prioridade: "Básico" },
  { nome: "Almofadas sofá", categoria: "Básico", valorPlanejado: "80", prioridade: "Básico" },
  { nome: "Tábua de passar", categoria: "Básico", valorPlanejado: "80", prioridade: "Básico" },
  { nome: "Aspirador de pó", categoria: "Básico", valorPlanejado: "170", prioridade: "Básico" },
  { nome: "Mope", categoria: "Básico", valorPlanejado: "130", prioridade: "Básico" },
  { nome: "Cesto de roupa suja", categoria: "Básico", valorPlanejado: "50", prioridade: "Básico" },
  { nome: "Tapete de banheiro", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Kit de banheiro", categoria: "Básico", valorPlanejado: "50", prioridade: "Básico" },
  { nome: "Mixer/processador", categoria: "Básico", valorPlanejado: "170", prioridade: "Básico" },
  { nome: "Panela de pressão", categoria: "Básico", valorPlanejado: "180", prioridade: "Básico" },
  { nome: "Cuscuzeira", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Forma de pizza", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Chaleira elétrica", categoria: "Básico", valorPlanejado: "130", prioridade: "Básico" },
  { nome: "Máquina de lavar", categoria: "Básico", valorPlanejado: "1800", prioridade: "Básico" },
  { nome: "Mesas de escritório", categoria: "Básico", valorPlanejado: "2000", prioridade: "Básico", quantidade: 2 },
  { nome: "Cadeiras de escritório", categoria: "Básico", valorPlanejado: "2400", prioridade: "Básico", quantidade: 2 },
  { nome: "Organizador de Hot Wheels", categoria: "Básico", valorPlanejado: "100", prioridade: "Básico" },
  { nome: "Filtro de água top", categoria: "Básico", valorPlanejado: "600", prioridade: "Básico" },
  { nome: "Cortador de pizza", categoria: "Básico", valorPlanejado: "12", prioridade: "Básico" },
  { nome: "Kit medidor", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Tapete cozinha", categoria: "Básico", valorPlanejado: "30", prioridade: "Básico" },
  { nome: "Panela de arroz elétrica", categoria: "Básico", valorPlanejado: "200", prioridade: "Básico" },
  { nome: "Boleira", categoria: "Básico", valorPlanejado: "60", prioridade: "Básico" },
  { nome: "Cortador de bolo", categoria: "Básico", valorPlanejado: "15", prioridade: "Básico" },
  // LUXO
  { nome: "Mesa de cabeceira", categoria: "Luxo", valorPlanejado: "800", prioridade: "Completo" },
  { nome: "Rack", categoria: "Luxo", valorPlanejado: "1500", prioridade: "Completo" },
  { nome: "TV quarto", categoria: "Luxo", valorPlanejado: "2500", prioridade: "Completo" },
  { nome: "Robô aspirador", categoria: "Luxo", valorPlanejado: "4200", prioridade: "Completo" },
  { nome: "Alexa", categoria: "Luxo", valorPlanejado: "420", prioridade: "Completo" },
  { nome: "Luzes inteligentes", categoria: "Luxo", valorPlanejado: "240", prioridade: "Completo", quantidade: 6 },
  { nome: "Lava louça", categoria: "Luxo", valorPlanejado: "2000", prioridade: "Completo" },
  { nome: "Adega", categoria: "Luxo", valorPlanejado: "700", prioridade: "Completo" },
  { nome: "Blender", categoria: "Luxo", valorPlanejado: "150", prioridade: "Completo" },
  { nome: "Cabeceira", categoria: "Luxo", valorPlanejado: "600", prioridade: "Completo" },
];

export async function autoSeed() {
  try {
    const existing = await db.select().from(itemsTable).limit(1);
    if (existing.length > 0) {
      console.log("Database already seeded, skipping.");
      return;
    }

    console.log("Auto-seeding database...");
    for (const item of SEED_ITEMS) {
      await db.insert(itemsTable).values({
        nome: item.nome,
        categoria: item.categoria,
        valorPlanejado: item.valorPlanejado,
        quantidade: item.quantidade ?? 1,
        prioridade: item.prioridade,
        isDeletable: false,
        comprado: false,
        parcelado: false,
      });
    }

    const budgets = await db.select().from(budgetTable).limit(1);
    if (budgets.length === 0) {
      await db.insert(budgetTable).values({});
    }

    console.log(`Auto-seeded ${SEED_ITEMS.length} items.`);
  } catch (err) {
    console.error("Auto-seed failed:", err);
  }
}
