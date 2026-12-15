
import { Module } from '@nestjs/common';

// Configuración de variables de entorno y conexión a MongoDB
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

// Controlador y servicio principal
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Módulos de la aplicación
import { AuthModule } from './auth/auth.module';
import { UsuarioModule } from './usuario/usuario.module';
import { MesaModule } from './mesa/mesa.module';
import { CuentaMesaModule } from './cuenta-mesa/cuenta-mesa.module';
import { DetalleConsumoModule } from './detalle-consumo/detalle-consumo.module';
import { ProductoModule } from './producto/producto.module';
import { CajaDiariaModule } from './caja-diaria/caja-diaria.module';
import { CajaGeneralModule } from './caja-general/caja-general.module';
import { MovimientoCajaDiariaModule } from './movimiento-caja-diaria/movimiento-caja-diaria.module';
import { MovimientoCajaGeneralModule } from './movimiento-caja-general/movimiento-caja-general.module';

@Module({
  imports: [
    // Configuración general
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a MongoDB
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),

    // Módulos funcionales
    AuthModule,
    UsuarioModule,
    MesaModule,
    CuentaMesaModule,
    DetalleConsumoModule,
    ProductoModule,
    CajaDiariaModule,
    CajaGeneralModule,
    MovimientoCajaDiariaModule,
    MovimientoCajaGeneralModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}


