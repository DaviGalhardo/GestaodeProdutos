import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL não foi definida.");

const connection = new URL(databaseUrl);
const adapter = new PrismaMariaDb({
	host: connection.hostname,
	port: Number(connection.port || 3306),
	user: decodeURIComponent(connection.username),
	password: decodeURIComponent(connection.password),
	database: connection.pathname.replace(/^\//, ""),
	connectionLimit: 5,
});
export const prisma = new PrismaClient({ adapter });
