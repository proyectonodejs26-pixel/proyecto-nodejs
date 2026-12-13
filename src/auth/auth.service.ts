import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHmac, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { Model } from 'mongoose';
import { Usuario } from '../usuario/entities/usuario.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(@InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>) {}

  async login(dto: LoginDto) {
    const usuario = await this.usuarioModel.findOne({ usuario: dto.usuario.trim() });
    if (!usuario || !this.verificarContrasena(dto.contrasena, usuario.contrasena)) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const payload = {
      sub: String(usuario._id),
      usuario: usuario.usuario,
      nombre: usuario.nombre,
      exp: Date.now() + 8 * 60 * 60 * 1000,
    };

    return {
      access_token: this.firmar(payload),
      usuario: { id: String(usuario._id), usuario: usuario.usuario, nombre: usuario.nombre },
    };
  }

  obtenerUsuarioDelToken(authorization?: string) {
    if (!authorization?.startsWith('Bearer ')) return null;
    const token = authorization.slice(7);
    const payload = this.verificarToken(token);
    return payload ? { id: payload.sub, usuario: payload.usuario, nombre: payload.nombre } : null;
  }

  private verificarContrasena(contrasena: string, almacenada: string) {
    if (!almacenada.startsWith('pbkdf2$')) return contrasena === almacenada;
    const [, iteraciones, salt, hash] = almacenada.split('$');
    const calculado = pbkdf2Sync(contrasena, salt, Number(iteraciones), 64, 'sha512').toString('hex');
    const recibido = Buffer.from(hash, 'hex');
    const actual = Buffer.from(calculado, 'hex');
    return recibido.length === actual.length && timingSafeEqual(recibido, actual);
  }

  private firmar(payload: Record<string, any>) {
    const cuerpo = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const firma = createHmac('sha256', this.secreto()).update(cuerpo).digest('base64url');
    return `${cuerpo}.${firma}`;
  }

  private verificarToken(token: string) {
    const [cuerpo, firma] = token.split('.');
    if (!cuerpo || !firma) return null;
    const firmaEsperada = createHmac('sha256', this.secreto()).update(cuerpo).digest('base64url');
    const a = Buffer.from(firma);
    const b = Buffer.from(firmaEsperada);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    try {
      const payload = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
      return payload.exp > Date.now() ? payload : null;
    } catch {
      return null;
    }
  }

  private secreto() {
    return process.env.JWT_SECRET ?? 'los-andes-desarrollo-local';
  }
}
