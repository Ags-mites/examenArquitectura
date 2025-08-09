// src/cosecha/cosecha.service.ts
import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CosechaService {
  constructor(
    private db: DatabaseService,
    @Inject('RMQ_INVENTARIO') private invClient: ClientProxy,
    @Inject('RMQ_FACTURACION') private billClient: ClientProxy,
  ) {}

  async create(data: any) {
    const query = `
      INSERT INTO cosechas (agricultor_id, producto, toneladas)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    const result = await this.db.query(query, [
      data.agricultor_id,
      data.producto,
      data.toneladas,
    ]);

    const cosecha = result.rows[0];

    const event = {
      event_type: 'nueva_cosecha',
      payload: {
        cosecha_id: cosecha.cosecha_id,
        producto: cosecha.producto,
        toneladas: cosecha.toneladas,
      },
    };

    this.invClient.emit('nueva_cosecha', event);
    this.billClient.emit('nueva_cosecha', event);
    return cosecha;
  }

  async findAll() {
    const query = `
      SELECT c.*, a.nombre as agricultor_nombre
      FROM cosechas c
      JOIN agricultores a ON c.agricultor_id = a.agricultor_id
      ORDER BY c.creado_en DESC
    `;
    const result = await this.db.query(query);
    return result.rows;
  }

  async updateEstado(id: string, estado: string, factura_id?: string) {
    console.log('Actualizando cosecha:', { id, estado, factura_id });
    const query = `
      UPDATE cosechas 
      SET estado = $2, factura_id = $3
      WHERE cosecha_id = $1
      RETURNING *
    `;
    const result = await this.db.query(query, [id, estado, factura_id]);
    console.log('Resultado actualización:', result.rows[0]);
    return result.rows[0];
  }
}