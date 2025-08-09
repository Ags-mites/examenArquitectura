import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { MessagePattern } from '@nestjs/microservices';

@Injectable()
export class InsumoService {
  constructor(private db: DatabaseService) {}

  async findAll() {
    const query = 'SELECT * FROM insumos ORDER BY nombre_insumo';
    const result = await this.db.query(query);
    return result.rows;
  }

  @MessagePattern('nueva_cosecha')
  async handleNuevaCosecha(data: any) {
    console.log('Procesando nueva cosecha:', data);
    
    const { toneladas, producto } = data.payload;
    
    const semillaNecesaria = toneladas * 5; 
    const fertilizanteNecesario = toneladas * 2; 

    await this.db.query(`
      UPDATE insumos 
      SET stock = stock - $1, ultima_actualizacion = CURRENT_TIMESTAMP
      WHERE nombre_insumo = 'Semilla Arroz L-23'
    `, [semillaNecesaria]);

    await this.db.query(`
      UPDATE insumos 
      SET stock = stock - $1, ultima_actualizacion = CURRENT_TIMESTAMP
      WHERE nombre_insumo = 'Fertilizante N-PK'
    `, [fertilizanteNecesario]);

    return { status: 'OK', message: 'Stock actualizado' };
  }
}
