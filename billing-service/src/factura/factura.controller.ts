import { Controller, Get, Param } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Controller('facturas')
export class FacturaController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  async findAll() {
    const query = `
      SELECT factura_id, cosecha_id, monto_total, pagado, fecha_emision, metodo_pago, codigo_qr
      FROM facturas
      ORDER BY fecha_emision DESC
    `;
    const result = await this.databaseService.query(query);
    return result.rows;
  }

  @Get(':id')
  async findOne(@Param('id') facturaId: string) {
    const query = `
      SELECT factura_id, cosecha_id, monto_total, pagado, fecha_emision, metodo_pago, codigo_qr
      FROM facturas
      WHERE factura_id = $1
    `;
    const result = await this.databaseService.query(query, [facturaId]);
    return result.rows[0] ?? null;
  }
}


