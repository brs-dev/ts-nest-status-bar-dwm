import { Injectable } from '@nestjs/common';
import { isNull } from 'lodash';
import { ICONS } from '../../icons';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class HardwareService {
  private async createHardwareField() {
    try {
      const output = (await execAsync('df /dev/nvme0n1p4 -h')).stdout.trim();
      const regexp = /(\d+G)(?=\s+\d+%)/;
      const match = output.match(regexp);

      if (isNull(match)) {
        return false;
      }

      const freeSpace = match[1];
      const icon = ICONS.hardware;

      //  100G
      return `${icon} ${freeSpace}`;
    } catch {
      return false;
    }
  }

  results() {
    return this.createHardwareField();
  }
}
