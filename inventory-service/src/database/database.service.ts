import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private pool: Pool;

  async onModuleInit() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'inventory_db',
    });

    await this.createTables();
    await this.seedData();
  }

  private async createTables() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS insumos (
        insumo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre_insumo VARCHAR(100) UNIQUE NOT NULL,
        stock INT DEFAULT 0 CHECK (stock >= 0),
        unidad_medida VARCHAR(10) DEFAULT 'kg',
        categoria VARCHAR(30) NOT NULL,
        ultima_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  private async seedData() {
    const checkQuery = 'SELECT COUNT(*) FROM insumos';
    const result = await this.pool.query(checkQuery);
    
    if (parseInt(result.rows[0].count) === 0) {
      await this.pool.query(`
        INSERT INTO insumos (nombre_insumo, stock, categoria) VALUES
        ('Semilla Arroz L-23', 1000, 'Semilla'),
        ('Fertilizante N-PK', 500, 'Fertilizante');
      `);
    }
  }

  async query(text: string, params?: any[]) {
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }
}