import { Injectable } from '@nestjs/common';
import { ICONS } from '../../icons';
import { isNull } from 'lodash';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class BatteryService {
  private getIcon(status: string) {
    let icon: string;

    switch (status) {
      case 'Charging':
        icon = ICONS.charging;
        break;
      case 'Discharging':
        icon = ICONS.discharging;
        break;
      case 'Full':
        icon = ICONS.full;
        break;
      default:
        icon = 'N/A';
        break;
    }

    return icon;
  }

  private async creatBatteryField() {
    try {
      const output = (await execAsync('acpi')).stdout.trim();
      const regexp = /[a-zA-z]*\s[0-9]*:\s([a-zA-z]*),\s([0-9]{1,3}%)/;
      const match = output.match(regexp);

      if (isNull(match)) {
        return false;
      }

      const status = match[1];
      const chargeValue = match[2];

      const icon = this.getIcon(status);

      //  100% 
      return `${ICONS.battery} ${chargeValue} ${icon}`;
    } catch {
      return false;
    }
  }

  results() {
    return this.creatBatteryField();
  }
}
