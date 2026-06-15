import { CustomerMemoryRepository }
from "../repositories/customer-memory.repository";

export class CustomerMemoryService {

  private repo =
    new CustomerMemoryRepository();

  async extractAndStore(
    businessId: string,
    customerId: string,
    message: string
  ) {

    const text =
      message.toLowerCase();

    const memories: string[] = [];

    // =================================
    // LOCATION
    // =================================

    const locations = [
      "jakarta",
      "bandung",
      "surabaya",
      "medan",
      "makassar",
      "banda aceh",
      "palembang",
      "yogyakarta"
    ];

    for (const location of locations) {

      if (text.includes(location)) {

        memories.push(
          `Lokasi pelanggan ${location}`
        );

      }

    }

    // =================================
    // PRODUCT INTEREST
    // =================================

    const interests = [
      "produk premium",
      "produk murah",
      "produk bisnis",
      "paket enterprise",
      "langganan bulanan",
      "hosting",
      "website",
      "whatsapp bot"
    ];

    for (const interest of interests) {

      if (text.includes(interest)) {

        memories.push(
          `Tertarik ${interest}`
        );

      }

    }

    // =================================
    // BUYING SIGNAL
    // =================================

    const buyingSignals = [
      "mau beli",
      "ingin beli",
      "pesan sekarang",
      "order sekarang",
      "berapa harganya",
      "kirim invoice"
    ];

    for (const signal of buyingSignals) {

      if (text.includes(signal)) {

        memories.push(
          "Memiliki minat membeli"
        );

        break;
      }

    }

    // =================================
    // DUPLICATE PROTECTION
    // =================================

    const uniqueMemories =
      [...new Set(memories)];

    // =================================
    // SAVE MEMORY
    // =================================

    for (const memory of uniqueMemories) {

      await this.repo.create({
        businessId,
        customerId,
        memory
      });

      console.log(
        "🧠 Memory Saved:",
        memory
      );

    }

    return uniqueMemories;
  }
}
