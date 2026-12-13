import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CajaDiaria } from './entities/caja-diaria.entity';
import { CreateCajaDiariaDto } from './dto/create-caja-diaria.dto';
import { UpdateCajaDiariaDto } from './dto/update-caja-diaria.dto';

@Injectable()
export class CajaDiariaService {
  constructor(
    @InjectModel(CajaDiaria.name)
    private readonly cajaDiariaModel: Model<CajaDiaria>,
  ) {}

  // Registra una nueva caja diaria
  async create(createCajaDiariaDto: CreateCajaDiariaDto) {
    const cajaAbierta = await this.cajaDiariaModel.findOne({ estado: 'Abierta' });
    if (cajaAbierta) {
      throw new BadRequestException('Ya existe una caja diaria abierta');
    }

    const saldoInicial = Number(createCajaDiariaDto.saldoInicial ?? 0);
    return this.cajaDiariaModel.create({
      ...createCajaDiariaDto,
      saldoInicial,
      totalIngresos: 0,
      totalGastos: 0,
      saldoFinal: saldoInicial,
      estado: 'Abierta',
    });
  }

  // Devuelve todas las cajas diarias
  async findAll() {
    return this.cajaDiariaModel.find().sort({ fecha: -1 });
  }

  // Busca UNA caja diaria por su _id
  async findOne(id: string) {
    this.validarId(id);
    const cajaDiaria = await this.cajaDiariaModel.findById(id);
    if (!cajaDiaria) {
      throw new NotFoundException(`No existe una caja diaria con el id ${id}`);
    }
    return cajaDiaria;
  }

  // Cambia los campos enviados y devuelve la caja diaria actualizada
  async update(id: string, updateCajaDiariaDto: UpdateCajaDiariaDto) {
    this.validarId(id);
    const actual = await this.cajaDiariaModel.findById(id);
    if (!actual) {
      throw new NotFoundException(`No existe una caja diaria con el id ${id}`);
    }

    const datos = { ...updateCajaDiariaDto } as UpdateCajaDiariaDto & { saldoFinal?: number };
    if (datos.estado === 'Cerrada') {
      datos.saldoFinal =
        Number(actual.saldoInicial) +
        Number(actual.totalIngresos) -
        Number(actual.totalGastos);
    }

    const cajaDiaria = await this.cajaDiariaModel.findByIdAndUpdate(id, datos, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!cajaDiaria) {
      throw new NotFoundException(`No existe una caja diaria con el id ${id}`);
    }
    return cajaDiaria;
  }

  // Elimina la caja diaria y confirma cuál fue
  async remove(id: string) {
    this.validarId(id);
    const cajaDiaria = await this.cajaDiariaModel.findByIdAndDelete(id);
    if (!cajaDiaria) {
      throw new NotFoundException(`No existe una caja diaria con el id ${id}`);
    }
    return { mensaje: 'Caja diaria eliminada', cajaDiaria };
  }

  // Revisa que el id tenga el formato de MongoDB
  private validarId(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`"${id}" no es un id válido`);
    }
  }
}
