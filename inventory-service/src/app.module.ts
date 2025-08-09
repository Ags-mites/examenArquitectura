import { Module } from '@nestjs/common';
import { DatabaseService } from './database/database.service';
import { InsumoService } from './insumo/insumo.service';

@Module({
  providers: [DatabaseService, InsumoService],
})
export class AppModule {}