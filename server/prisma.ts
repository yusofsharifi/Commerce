import prismaModule from "@prisma/client";

const { PrismaClient } = prismaModule;
const prisma = new PrismaClient();
export default prisma;
