import { defineConfig } from 'prisma/config';
import 'dotenv/config';

const url = process.env['DATABASE_URL'];

export default defineConfig({
  earlyAccess: true,
  schema: 'prisma/schema.prisma',
  datasource: {
    url,
  },
  migrate: {
    async adapter() {
      const { PrismaPg } = await import('@prisma/adapter-pg');
      return new PrismaPg({ connectionString: url! });
    },
  },
});
