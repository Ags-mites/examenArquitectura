import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DatabaseService } from './database/database.service';
import { AgriculturController } from './agricultor/agricultor.controller';
import { CosechaController } from './cosecha/cosecha.controller';
import { AgriculturService } from './agricultor/agricultor.service';
import { CosechaService } from './cosecha/cosecha.service';
import { FacturaController } from './factura/factura.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RMQ_INVENTARIO',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@localhost:5672'],
          queue: 'cola_inventario',
          queueOptions: { durable: true },
        },
      },
      {
        name: 'RMQ_FACTURACION',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@localhost:5672'],
          queue: 'cola_facturacion',
          queueOptions: { durable: true },
        },
      },
    ]),
  ],
  controllers: [AgriculturController, CosechaController, FacturaController],
  providers: [DatabaseService, AgriculturService, CosechaService],
})
export class AppModule {}