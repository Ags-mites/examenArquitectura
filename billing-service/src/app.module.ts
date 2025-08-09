import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseService } from './database/database.service';
import { FacturaService } from './factura/factura.service';
import { FacturaController } from './factura/factura.controller';

@Module({
  imports: [],
  controllers: [AppController, FacturaController],
  providers: [AppService, DatabaseService, FacturaService],
})
export class AppModule {}