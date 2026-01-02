import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { BatteryService } from './components/battery/battery.service';
import { DatetimeService } from './components/datetime/datetime.service';
import { HardwareService } from './components/hardware/hardware.service';
import { LangService } from './components/lang/lang.service';
import { NetworkService } from './components/network/network.service';
import { UptimeService } from './components/uptime/uptime.service';
import { VolumeService } from './components/volume/volume.service';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [],
  providers: [
    AppService,
    BatteryService,
    DatetimeService,
    HardwareService,
    LangService,
    NetworkService,
    UptimeService,
    VolumeService,
  ],
})
export class AppModule {}
