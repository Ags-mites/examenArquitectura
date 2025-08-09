import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private pool!: Pool;

  async onModuleInit() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: +(process.env.DB_PORT || 5434),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'billing_db',
    });

    await this.enableExtensions();
    await this.createTables();
  }

  private async enableExtensions() {
    await this.pool.query('CREATE EXTENSION IF NOT EXISTS pgcrypto;');
  }

  private async createTables() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS facturas (
        factura_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        cosecha_id    UUID NOT NULL,
        monto_total   DECIMAL(10,2) CHECK (monto_total >= 0),
        pagado        BOOLEAN DEFAULT FALSE,
        fecha_emision TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        metodo_pago   VARCHAR(30),
        codigo_qr     TEXT
      );
    `);
  }

  async query<T = any>(text: string, params?: any[]) {
    const client = await this.pool.connect();
    try {
      const result = await client.query<T>(text, params);
      return result;
    } finally {
      client.release();
    }
  }
}
