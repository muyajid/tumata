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
  departmentId?: string;
};

const seedUsers: SeedUser[] = [
  {
    username: "admin.rpl",
    email: "adminrpl@example.com",
    phone: "089767565434",
    role: "Admin",
    password: "password123",
    departmentId: "4f0e6c42-b470-401c-9fc4-fc580882216d",
  },
  {
    username: "admin.dg",
    email: "admindg@example.com",
    phone: "085654348765",
    role: "Admin",
    password: "password123",
    departmentId: "5571fee5-c365-4597-8b56-61ef084c2294",
  },
  {
    username: "admin.anim2d",
    email: "adminanim2d@example.com",
    phone: "08564328767",
    role: "Admin",
    password: "password123",
    departmentId: "103459d3-92a3-422b-8381-b0ae67223f67",
  },
  {
    username: "admin.anim3d",
    email: "adminanim3d@example.com",
    phone: "087865458767",
    role: "Admin",
    password: "password123",
    departmentId: "3ba73947-9b31-4a9e-80ef-7cc38a1fafac",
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
        departmentId: user.departmentId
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
