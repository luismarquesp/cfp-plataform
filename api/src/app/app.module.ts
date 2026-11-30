import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CfpModule } from './cfp/cfp.module';
import { EventoModule } from './evento/evento.module';

@Module({
  imports: [CfpModule, EventoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
