import { setServers } from 'node:dns';

import { NestFactory } from '@nestjs/core';

// Importa ValidationPipe para validar los datos que recibe la API
import { ValidationPipe } from '@nestjs/common';

// Importa el módulo principal de la aplicación
import { AppModule } from './app.module';

setServers(['8.8.8.8', '1.1.1.1']);

// Función encargada de iniciar y configurar el servidor
async function bootstrap() {
  // Crea la aplicación utilizando el módulo principal
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Authorization',
  });

  // Configura las validaciones globales para los datos recibidos
  app.useGlobalPipes(
    new ValidationPipe({
      // Elimina las propiedades que no estén definidas en los DTO
      whitelist: true,

      // Permite transformar los datos recibidos según los tipos definidos
      transform: true,
    }),
  );

  // Inicia el servidor en el puerto definido en .env
  // Si no existe esa variable, utiliza el puerto 3000
  await app.listen(process.env.PORT ?? 3001);
}

// Ejecuta la función de inicio de la aplicación
void bootstrap();
