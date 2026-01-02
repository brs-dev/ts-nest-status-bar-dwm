import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { BatteryService } from './components/battery/battery.service';
import { DatetimeService } from './components/datetime/datetime.service';
import { HardwareService } from './components/hardware/hardware.service';
import { LangService } from './components/lang/lang.service';
import { NetworkService } from './components/network/network.service';
import { UptimeService } from './components/uptime/uptime.service';
import { VolumeService } from './components/volume/volume.service';
import { Interval } from '@nestjs/schedule';
import { ICONS } from './icons';
import { exec } from 'child_process';

@Injectable()
export class AppService implements OnApplicationBootstrap {
  private elements = Object.seal(new Array(7).fill(' N/A '));

  constructor(
    private readonly batteryService: BatteryService, // 0
    private readonly volumeService: VolumeService, // 1
    private readonly hardwareService: HardwareService, // 2
    private readonly uptimeService: UptimeService, // 3
    private readonly networkService: NetworkService, // 4
    private readonly datetimeService: DatetimeService, // 5
    private readonly langService: LangService, // 6
  ) {}

  private formatOutput(value: string | boolean) {
    if (!value) {
      return 'N/A';
    }

    return value;
  }

  private async handleBatteryService() {
    const value = await this.batteryService.results();
    this.elements[0] = this.formatOutput(value);
  }

  private async handleVolumeService() {
    const value = await this.volumeService.results();
    this.elements[1] = this.formatOutput(value);
  }

  private async handleHardwareService() {
    const value = await this.hardwareService.results();
    this.elements[2] = this.formatOutput(value);
  }

  private async handleUptimeService() {
    const value = await this.uptimeService.results();
    this.elements[3] = this.formatOutput(value);
  }

  @Interval(1000)
  private async handleNetworkService() {
    const value = await this.networkService.results();
    this.elements[4] = this.formatOutput(value);
  }

  private handleDatetimeService() {
    const value = this.datetimeService.results();
    this.elements[5] = this.formatOutput(value);
  }

  private async handleLangService() {
    const value = await this.langService.results();
    this.elements[6] = this.formatOutput(value);
  }

  async onApplicationBootstrap() {
    await Promise.all([
      this.handleBatteryService(),
      this.handleVolumeService(),
      this.handleHardwareService(),
      this.handleUptimeService(),
      this.handleNetworkService(),
      this.handleLangService(),
    ]);

    this.handleDatetimeService();

    const statusBar = this.elements.join(` ${ICONS.verticalLine} `);
    exec(`xsetroot -name "${statusBar}"`);
  }

  @Interval(300)
  async setStatusBar() {
    await Promise.all([
      this.handleBatteryService(),
      this.handleVolumeService(),
      this.handleHardwareService(),
      this.handleUptimeService(),
      // this.handleNetworkService(),
      this.handleLangService(),
    ]);

    this.handleDatetimeService();

    const statusBar = this.elements.join(` ${ICONS.verticalLine} `);
    exec(`xsetroot -name "${statusBar}"`);

    // const used = process.memoryUsage();
    // console.log({
    //   rss: `${Math.round(used.rss / 1024 / 1024)} MB`,
    //   heapTotal: `${Math.round(used.heapTotal / 1024 / 1024)} MB`,
    //   heapUsed: `${Math.round(used.heapUsed / 1024 / 1024)} MB`,
    //   external: `${Math.round(used.external / 1024 / 1024)} MB`,
    //   arrayBuffers: `${Math.round(used.arrayBuffers / 1024 / 1024)} MB`,
    // });
  }
}
