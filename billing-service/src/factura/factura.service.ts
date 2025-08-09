import { Injectable, Logger } from '@nestjs/common';
import { MessagePattern, Ctx, RmqContext, Payload } from '@nestjs/microservices';
import { DatabaseService } from '../database/database.service';

type NuevaCosechaEvent = {
  event_type: 'nueva_cosecha';
  timestamp?: string;
  payload: {
    cosecha_id: string;
    producto: string;
    toneladas: number;
    requiere_insumos?: string[];
  };
};

@Injectable()
export class FacturaService {
  private readonly logger = new Logger(FacturaService.name);

  private readonly PRECIOS: Record<string, number> = {
    'Arroz Oro': 120,
    'Café Premium': 300,
    'Cafe Premium': 300, 
  };

  constructor(private readonly db: DatabaseService) {}

  @MessagePattern('nueva_cosecha')
  async onNuevaCosecha(@Payload() data: NuevaCosechaEvent, @Ctx() ctx: RmqContext) {
    const channel = ctx.getChannelRef();
    const msg = ctx.getMessage();

    try {
      if (!data?.payload?.cosecha_id) {
        this.logger.warn('Evento sin cosecha_id. Se descarta.');
        channel.ack(msg);
        return;
      }

      const { cosecha_id, producto, toneladas } = data.payload;

      // 1) Calcular monto
      const unit = this.PRECIOS[producto] ?? 100;
      const monto = Number((toneladas * unit).toFixed(2));

      // 2) Insertar factura
      const insert = await this.db.query<{ factura_id: string }>(
        `INSERT INTO facturas (cosecha_id, monto_total)
         VALUES ($1, $2)
         RETURNING factura_id`,
        [cosecha_id, monto],
      );
      const factura_id = insert.rows[0].factura_id;
      this.logger.log(`Factura ${factura_id} creada (cosecha ${cosecha_id}) monto=${monto}`);

      // 3) Notificar al central-service (PUT /cosechas/:id/estado)
      // Deshabilitado temporalmente para validar únicamente colas RabbitMQ
      // const base = process.env.CENTRAL_SERVICE_URL || 'http://localhost:3000';
      // try {
      //   const resp = await fetch(`${base}/cosechas/${cosecha_id}/estado`, {
      //     method: 'PUT',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify({ estado: 'FACTURADA', factura_id }),
      //   });
      //   if (!resp.ok) {
      //     const body = await resp.text();
      //     this.logger.error(`Central respondió ${resp.status}: ${body}`);
      //   } else {
      //     this.logger.log(`Central actualizado para cosecha ${cosecha_id}`);
      //   }
      // } catch (e: any) {
      //   this.logger.error(`Error notificando a Central: ${e?.message || e}`);
      // }

      channel.ack(msg);
      return { ok: true, factura_id, monto };
    } catch (err) {
      this.logger.error(`Error procesando evento: ${err}`);
      // Requeue prudente (si el error fue transitorio)
      channel.nack(msg, false, true);
    }
  }

  @MessagePattern('listar_facturas')
  async onListarFacturas() {
    const query = `
      SELECT factura_id, cosecha_id, monto_total, pagado, fecha_emision, metodo_pago, codigo_qr
      FROM facturas
      ORDER BY fecha_emision DESC
    `;
    const result = await this.db.query(query);
    return result.rows;
  }

  @MessagePattern('obtener_factura')
  async onObtenerFactura(@Payload() facturaId: string) {
    const query = `
      SELECT factura_id, cosecha_id, monto_total, pagado, fecha_emision, metodo_pago, codigo_qr
      FROM facturas
      WHERE factura_id = $1
    `;
    const result = await this.db.query(query, [facturaId]);
    return result.rows[0] ?? null;
  }
}
