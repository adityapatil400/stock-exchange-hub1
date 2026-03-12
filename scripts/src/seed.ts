import { db, usersTable, stocksTable, priceHistoryTable } from "@workspace/db";
import bcrypt from "bcryptjs";

const stocks = [
  { symbol: "AAPL", name: "Apple Inc.", currentPrice: 189.46, sector: "Technology", marketCap: 2940000000000, description: "Apple Inc. designs, manufactures, and markets consumer electronics, software, and services." },
  { symbol: "MSFT", name: "Microsoft Corporation", currentPrice: 415.32, sector: "Technology", marketCap: 3080000000000, description: "Microsoft develops and licenses software products, hardware products, and services." },
  { symbol: "GOOGL", name: "Alphabet Inc.", currentPrice: 175.84, sector: "Technology", marketCap: 2180000000000, description: "Alphabet is a holding company whose subsidiaries include Google and other businesses." },
  { symbol: "AMZN", name: "Amazon.com Inc.", currentPrice: 198.12, sector: "Consumer Discretionary", marketCap: 2090000000000, description: "Amazon is an online retailer, cloud services provider, and digital streaming company." },
  { symbol: "NVDA", name: "NVIDIA Corporation", currentPrice: 875.39, sector: "Technology", marketCap: 2160000000000, description: "NVIDIA designs graphics processing units and system-on-chip units for gaming, data centers, and AI." },
  { symbol: "META", name: "Meta Platforms Inc.", currentPrice: 501.68, sector: "Communication Services", marketCap: 1280000000000, description: "Meta builds technologies for social connection including Facebook, Instagram, and WhatsApp." },
  { symbol: "TSLA", name: "Tesla Inc.", currentPrice: 212.19, sector: "Consumer Discretionary", marketCap: 675000000000, description: "Tesla designs and manufactures electric vehicles, battery energy storage, and solar products." },
  { symbol: "BRK", name: "Berkshire Hathaway", currentPrice: 418.50, sector: "Financials", marketCap: 913000000000, description: "Berkshire Hathaway is a conglomerate holding company led by Warren Buffett." },
  { symbol: "JPM", name: "JPMorgan Chase & Co.", currentPrice: 196.81, sector: "Financials", marketCap: 569000000000, description: "JPMorgan Chase is a global financial services firm and banking institution." },
  { symbol: "JNJ", name: "Johnson & Johnson", currentPrice: 152.64, sector: "Healthcare", marketCap: 367000000000, description: "Johnson & Johnson develops medical devices, pharmaceuticals, and consumer goods." },
  { symbol: "V", name: "Visa Inc.", currentPrice: 278.45, sector: "Financials", marketCap: 574000000000, description: "Visa is a global payments technology company facilitating digital currency transactions." },
  { symbol: "WMT", name: "Walmart Inc.", currentPrice: 67.23, sector: "Consumer Staples", marketCap: 543000000000, description: "Walmart operates a chain of hypermarkets, discount department stores, and grocery stores." },
  { symbol: "XOM", name: "Exxon Mobil Corporation", currentPrice: 115.43, sector: "Energy", marketCap: 461000000000, description: "ExxonMobil is an American multinational oil and gas corporation." },
  { symbol: "PG", name: "Procter & Gamble Co.", currentPrice: 164.72, sector: "Consumer Staples", marketCap: 387000000000, description: "P&G provides branded consumer packaged goods to consumers in numerous markets." },
  { symbol: "MA", name: "Mastercard Incorporated", currentPrice: 456.89, sector: "Financials", marketCap: 429000000000, description: "Mastercard is a global technology company in the payments industry." },
  { symbol: "HD", name: "The Home Depot Inc.", currentPrice: 387.54, sector: "Consumer Discretionary", marketCap: 384000000000, description: "Home Depot is the largest home improvement retailer." },
  { symbol: "BAC", name: "Bank of America Corp.", currentPrice: 37.82, sector: "Financials", marketCap: 296000000000, description: "Bank of America provides banking, investing, and financial risk management services." },
  { symbol: "DIS", name: "The Walt Disney Company", currentPrice: 112.38, sector: "Communication Services", marketCap: 205000000000, description: "Disney is an entertainment company that operates theme parks, broadcast networks, and streaming." },
  { symbol: "NFLX", name: "Netflix Inc.", currentPrice: 628.94, sector: "Communication Services", marketCap: 272000000000, description: "Netflix is a streaming entertainment service with a library of TV series, films, and games." },
  { symbol: "PYPL", name: "PayPal Holdings Inc.", currentPrice: 68.47, sector: "Financials", marketCap: 73000000000, description: "PayPal is a digital payments company enabling payments and money transfers online." },
];

function generatePriceHistory(basePrice: number, stockId: number, days: number) {
  const points = [];
  let price = basePrice * 0.85;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);

    const change = (Math.random() - 0.48) * price * 0.025;
    price = Math.max(price + change, basePrice * 0.5);

    if (i === 0) price = basePrice;

    points.push({
      stockId,
      price: Math.round(price * 100) / 100,
      volume: Math.floor(Math.random() * 50000000) + 1000000,
      timestamp: date,
    });
  }
  return points;
}

async function seed() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const existingAdmin = await db.select().from(usersTable).limit(1);
  if (existingAdmin.length === 0) {
    await db.insert(usersTable).values([
      { name: "Admin User", email: "admin@stockez.com", password: adminPassword, role: "admin", balance: 50000 },
      { name: "John Trader", email: "john@example.com", password: userPassword, role: "user", balance: 25000 },
      { name: "Jane Investor", email: "jane@example.com", password: userPassword, role: "user", balance: 15000 },
    ]);
    console.log("Users seeded");
  }

  const existingStocks = await db.select().from(stocksTable).limit(1);
  if (existingStocks.length === 0) {
    for (const stock of stocks) {
      const variation = 1 + (Math.random() - 0.5) * 0.1;
      const prevClose = Math.round(stock.currentPrice * variation * 100) / 100;
      const high52w = Math.round(stock.currentPrice * (1 + Math.random() * 0.3) * 100) / 100;
      const low52w = Math.round(stock.currentPrice * (1 - Math.random() * 0.3) * 100) / 100;
      const volume = Math.floor(Math.random() * 100000000) + 5000000;

      const [inserted] = await db.insert(stocksTable).values({
        symbol: stock.symbol,
        name: stock.name,
        currentPrice: stock.currentPrice,
        previousClose: prevClose,
        high52w,
        low52w,
        volume,
        avgVolume: volume,
        marketCap: stock.marketCap,
        sector: stock.sector,
        description: stock.description,
      }).returning();

      const history = generatePriceHistory(stock.currentPrice, inserted.id, 365);
      for (let i = 0; i < history.length; i += 50) {
        await db.insert(priceHistoryTable).values(history.slice(i, i + 50));
      }
      console.log(`Seeded ${stock.symbol} with ${history.length} price points`);
    }
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(e => {
  console.error(e);
  process.exit(1);
});
