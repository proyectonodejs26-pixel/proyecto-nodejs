import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CajaDiaria } from '../caja-diaria/entities/caja-diaria.entity';
import { MovimientoCajaDiaria } from './entities/movimiento-caja-diaria.entity';
import { CreateMovimientoCajaDiariaDto } from './dto/create-movimiento-caja-diaria.dto';
import { UpdateMovimientoCajaDiariaDto } from './dto/update-movimiento-caja-diaria.dto';

@Injectable()
export class MovimientoCajaDiariaService {
  constructor(
    @InjectModel(MovimientoCajaDiaria.name)
    private readonly movimientoCajaDiariaModel: Model<MovimientoCajaDiaria>,
    @InjectModel(CajaDiaria.name)
    private readonly cajaDiariaModel: Model<CajaDiaria>,
  ) {}

  // Registra un nuevo movimiento en la caja diaria
  async create(createMovimientoCajaDiariaDto: CreateMovimientoCajaDiariaDto) {
    this.validarId(createMovimientoCajaDiariaDto.idCaja);
    const caja = await this.cajaDiariaModel.findById(createMovimientoCajaDiariaDto.idCaja);
    if (!caja) throw new NotFoundException('La caja diaria no existe');
    if (caja.estado !== 'Abierta') {
      throw new BadRequestException('No se pueden registrar movimientos en una caja cerrada');
    }

    const movimiento = await this.movimientoCajaDiariaModel.create(createMovimientoCajaDiariaDto);
    const valor = Number(createMovimientoCajaDiariaDto.valor);
    const tipo = createMovimientoCajaDiariaDto.tipo.toLowerCase();

    if (tipo === 'ingreso') caja.totalIngresos = Number(caja.totalIngresos) + valor;
    if (tipo === 'gasto') caja.totalGastos = Number(caja.totalGastos) + valor;
    caja.saldoFinal = Number(caja.saldoInicial) + Number(caja.totalIngresos) - Number(caja.totalGastos);
    await caja.save();

    return movimiento;
  }

  // Devuelve todos los movimientos de caja diaria
  async findAll() {
    return this.movimientoCajaDiariaModel.find().sort({ fechaHora: -1 });
  }

  // Busca UN movimiento de caja diaria por su _id
  async findOne(id: string) {
    this.validarId(id);
    const movimiento = await this.movimientoCajaDiariaModel.findById(id);
    if (!movimiento) throw new NotFoundException('No existe el movimiento solicitado');
    return movimiento;
  }

  // Cambia los campos enviados y devuelve el movimiento actualizado
  async update(
    id: string,
    dto: UpdateMovimientoCajaDiariaDto,
  ) {
    this.validarId(id);
    const movimiento = await this.movimientoCajaDiariaModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after', runValidators: true,
    });
    if (!movimiento) throw new NotFoundException('No existe el movimiento solicitado');
    return movimiento;
  }

  // Elimina el movimiento y confirma cuál fue
  async remove(id: string) {
    this.validarId(id);
    const movimiento = await this.movimientoCajaDiariaModel.findByIdAndDelete(id);
    if (!movimiento) throw new NotFoundException('No existe el movimiento solicitado');
    return { mensaje: 'Movimiento eliminado', movimiento };
  }

  // Revisa que el id tenga el formato de MongoDB
  private validarId(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException(`"${id}" no es un id válido`);
  }
}
