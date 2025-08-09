import { Controller, Get, Param, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Controller('facturas')
export class FacturaController {
  constructor(@Inject('RMQ_FACTURACION') private rmqBilling: ClientProxy) {}

  @Get()
  async findAll() {
    return this.rmqBilling.send('listar_facturas', {}).toPromise();
  }

  @Get(':id')
  async findOne(@Param('id') facturaId: string) {
    return this.rmqBilling.send('obtener_factura', facturaId).toPromise();
  }
}


