import "dotenv/config";
import { db, pool } from "../configs/db.config";
import { users } from "./schema";
import { hashPassword } from "../utils/auth.util";
import logger from "../configs/logger";

type SeedUser = {
  username: string;
  email: string;
  phone: string;
  role: "Super Admin" | "Admin" | "User";
  password: string;
};

const seedUsers: SeedUser[] = [
  {
    username: "superadmin",
    email: "superadmin@example.com",
    phone: "081234567001",
    role: "Super Admin",
    password: "password123",
  },
];

async function seed() {
  try {
    logger.info("Starting user seed...");

    for (const user of seedUsers) {
      const hashedPassword = await hashPassword(user.password);

      await db.insert(users).values({
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
        password: hashedPassword,
      });
    }

    logger.info("User seed completed successfully");
  } catch (error) {
    logger.error(error, "User seed failed");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
