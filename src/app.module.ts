import { Module } from '@nestjs/common';
import { join } from 'path';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './companies/companies.module';
import { BatchStagesModule } from './batch_stages/batch_stages.module';
import { BatchesModule } from './batches/batches.module';
import { DailyMealsModule } from './daily_meals/daily_meals.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: configService.get<'postgres'>('POSTGRES_TYPE'),
        host: configService.get<string>('POSTGRES_HOST'),
        port: configService.get<number>('POSTGRES_PORT'),
        username: configService.get<string>('POSTGRES_USER'),
        password: configService.get<string>('POSTGRES_PASSWORD'),
        database: configService.get<string>('POSTGRES_DB'),
        ssl:
          configService.get<string>('POSTGRES_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
        autoLoadEntities: true,
        // Schema changes go through migrations. Only enable for quick local experiments.
        synchronize: configService.get<string>('DB_SYNCHRONIZE') === 'true',
        // Apply pending migrations on startup (set DB_MIGRATIONS_RUN=false to disable).
        migrations: [join(__dirname, 'database', 'migrations', '*.{ts,js}')],
        migrationsRun: configService.get<string>('DB_MIGRATIONS_RUN') !== 'false',
        logging: ['error', 'warn', 'migration'],
      }),
    }),
    UsersModule,
    FirebaseModule,
    AuthModule,
    CompaniesModule,
    BatchesModule,
    BatchStagesModule,
    DailyMealsModule
  ],
})
export class AppModule {}
