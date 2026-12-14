import { Module } from '@nestjs/common';

// Permite leer las variables de entorno y configura MongoDB
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CajaDiariaModule } from './caja-diaria/caja-diaria.module';
import { CajaGeneralModule } from './caja-general/caja-general.module';
import { CuentaMesaModule } from './cuenta-mesa/cuenta-mesa.module';
import { DetalleConsumoModule } from './detalle-consumo/detalle-consumo.module';
import { MesaModule } from './mesa/mesa.module';
import { MovimientoCajaDiariaModule } from './movimiento-caja-diaria/movimiento-caja-diaria.module';
import { MovimientoCajaGeneralModule } from './movimiento-caja-general/movimiento-caja-general.module';
import { ProductoModule } from './producto/producto.module';
import { UsuarioModule } from './usuario/usuario.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsuarioModule,
    CajaDiariaModule,
    CajaGeneralModule,
    MovimientoCajaDiariaModule,
    MovimientoCajaGeneralModule,
    MesaModule,
    CuentaMesaModule,
    DetalleConsumoModule,
    ProductoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

