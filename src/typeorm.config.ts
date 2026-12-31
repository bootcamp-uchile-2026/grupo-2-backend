import { databaseOptions } from './common/config/environment.config';
import { DataSource } from 'typeorm';
import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

export default new DataSource({
  type: 'postgres',
  ...databaseOptions(process.env),

  entities: [isProduction ? 'dist/**/*.entity.js' : 'src/**/*.entity.ts'],

  migrations: [isProduction ? 'dist/database/migrations/*.js' : 'src/database/migrations/*.ts'],

  synchronize: false,
});
